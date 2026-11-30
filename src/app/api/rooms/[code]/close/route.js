import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Room from '@/models/Room';
import { verifySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(request, { params }) {
  try {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const user = verifySessionToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { code } = await params;
    await connectDB();
    const room = await Room.findOne({ code: code.toUpperCase() });
    if (!room) return NextResponse.json({ error: 'Room not found.' }, { status: 404 });
    if (room.teacherId.toString() !== user.id)
      return NextResponse.json({ error: 'Only the teacher can close the room.' }, { status: 403 });

    room.active = false;
    await room.save();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
