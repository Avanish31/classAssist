import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Room from '@/models/Room';
import Caption from '@/models/Caption';
import { verifySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(request, { params }) {
  try {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const user = verifySessionToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { code } = await params;
    const { text } = await request.json();
    if (!text?.trim()) return NextResponse.json({ error: 'Caption text is required.' }, { status: 400 });

    await connectDB();
    const room = await Room.findOne({ code: code.toUpperCase(), active: true });
    if (!room) return NextResponse.json({ error: 'Room not found or closed.' }, { status: 404 });
    if (room.teacherId.toString() !== user.id)
      return NextResponse.json({ error: 'Only the teacher can broadcast captions.' }, { status: 403 });

    await Caption.create({ roomCode: code.toUpperCase(), text: text.trim() });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
