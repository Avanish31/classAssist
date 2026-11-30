import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Room from '@/models/Room';
import User from '@/models/User';
import { verifySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(request) {
  try {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const sessionUser = verifySessionToken(token);
    if (!sessionUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();

    const dbUser = await User.findById(sessionUser.id).select('role name');
    const role = dbUser?.role || sessionUser.role;
    if (role !== 'teacher')
      return NextResponse.json({ error: 'Only teachers can create rooms.' }, { status: 403 });

    const teacherName = dbUser?.name || sessionUser.name;

    // Deactivate any existing active room by this teacher
    await Room.updateMany({ teacherId: sessionUser.id, active: true }, { active: false });

    const code = await Room.generateUniqueCode();
    const room = await Room.create({ code, teacherId: sessionUser.id, teacherName });

    return NextResponse.json({ room: { code: room.code, teacherName: room.teacherName } }, { status: 201 });
  } catch (err) {
    console.error('Create room error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create room.' }, { status: 500 });
  }
}
