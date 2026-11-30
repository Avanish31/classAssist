export const dynamic = 'force-dynamic';

import { connectDB } from '@/lib/mongodb';
import Room from '@/models/Room';
import Caption from '@/models/Caption';
import Signal from '@/models/Signal';
import { verifySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

const encoder = new TextEncoder();

function send(controller, data) {
  try {
    controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
  } catch {}
}

export async function GET(request, { params }) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = verifySessionToken(token);
  if (!user) return new Response('Unauthorized', { status: 401 });

  const { code } = await params;
  const role = request.nextUrl.searchParams.get('role') || 'student';

  await connectDB();
  const room = await Room.findOne({ code: code.toUpperCase() });
  if (!room) return new Response('Room not found', { status: 404 });

  let closed = false;
  request.signal.addEventListener('abort', () => { closed = true; });

  const stream = new ReadableStream({
    async start(controller) {
      send(controller, { type: 'connected', roomCode: room.code, teacherName: room.teacherName, role });

      // Cursor: start from "now" so only new events are sent
      let lastCaptionTime = new Date();
      let lastSignalTime  = new Date();

      while (!closed) {
        // Check if room closed
        const fresh = await Room.findOne({ code: code.toUpperCase() }, { active: 1 }).lean();
        if (!fresh?.active) {
          send(controller, { type: 'room_closed' });
          break;
        }

        if (role === 'student') {
          const captions = await Caption
            .find({ roomCode: code.toUpperCase(), createdAt: { $gt: lastCaptionTime } })
            .sort({ createdAt: 1 })
            .lean();
          for (const c of captions) {
            send(controller, { type: 'caption', text: c.text, createdAt: c.createdAt });
            lastCaptionTime = c.createdAt;
          }
        }

        if (role === 'teacher') {
          const signals = await Signal
            .find({ roomCode: code.toUpperCase(), seen: false, createdAt: { $gt: lastSignalTime } })
            .sort({ createdAt: 1 })
            .lean();
          for (const s of signals) {
            send(controller, { type: 'signal', studentName: s.studentName, gesture: s.gesture, id: s._id.toString(), createdAt: s.createdAt });
            await Signal.findByIdAndUpdate(s._id, { seen: true });
            lastSignalTime = s.createdAt;
          }
        }

        await new Promise((r) => setTimeout(r, 1200));
      }

      try { controller.close(); } catch {}
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
