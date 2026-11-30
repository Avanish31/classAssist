import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { setSessionCookie } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const name = (body?.name || '').trim();
    const email = (body?.email || '').trim().toLowerCase();
    const password = body?.password || '';
    const role = ['teacher', 'student'].includes(body?.role) ? body.role : 'student';

    if (!name) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
    if (!email || !email.includes('@'))
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    if (password.length < 6)
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });

    await connectDB();

    const existing = await User.findOne({ email });
    if (existing)
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await User.create({ name, email, passwordHash, role });

    const sessionUser = { id: created._id.toString(), name: created.name, email: created.email, role: created.role };
    const response = NextResponse.json({ user: sessionUser }, { status: 201 });
    setSessionCookie(response, sessionUser);
    return response;
  } catch (err) {
    console.error('Signup error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create account.' }, { status: 500 });
  }
}
