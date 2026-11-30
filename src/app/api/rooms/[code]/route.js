import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Room from '@/models/Room';

export async function GET(_request, { params }) {
  try {
    const { code } = await params;
    await connectDB();
    const room = await Room.findOne({ code: code.toUpperCase() });
    if (!room) return NextResponse.json({ error: 'Room not found.' }, { status: 404 });
    return NextResponse.json({
      room: {
        code: room.code,
        teacherName: room.teacherName,
        active: room.active,
        studentCount: room.studentCount,
        createdAt: room.createdAt,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
