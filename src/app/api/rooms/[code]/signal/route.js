import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Room from '@/models/Room';
import Signal from '@/models/Signal';
import { verifySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

const ALLOWED_SIGNALS = ['Question', 'Slow down', 'I understand', 'Repeat', 'Help'];

export async function POST(request, { params }) {
  try {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const user = verifySessionToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { code } = await params;
    const { gesture } = await request.json();
    if (!ALLOWED_SIGNALS.includes(gesture))
      return NextResponse.json({ error: 'Invalid signal.' }, { status: 400 });

    await connectDB();
    const room = await Room.findOne({ code: code.toUpperCase(), active: true });
    if (!room) return NextResponse.json({ error: 'Room not found or closed.' }, { status: 404 });

    await Signal.create({ roomCode: code.toUpperCase(), studentName: user.name, gesture });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
