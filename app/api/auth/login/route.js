import { NextResponse } from 'next/server';
import { findUserByEmail } from '@/models/User';
import { verifyPassword, createSessionToken, sanitizeUser, SESSION_COOKIE_NAME } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { logActivity } from '@/models/ActivityLog';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`login:${ip}`, 5, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait 60 seconds before trying again.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const { email, password, rememberMe } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Both email and password are required.' },
        { status: 400 }
      );
    }

    // Look up user
    let user;
    try {
      user = await findUserByEmail(email);
    } catch (dbErr) {
      console.error('Database connection error during login:', dbErr);
      return NextResponse.json(
        { error: 'Unable to connect to authentication service. Please ensure the database is running.' },
        { status: 503 }
      );
    }

    // Prevent timing attacks & do not leak whether account exists
    const isValid = user ? await verifyPassword(password, user.passwordHash) : false;

    if (!user || !isValid) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (user.status === 'suspended') {
      return NextResponse.json(
        { error: 'Your athlete account has been suspended. Please contact coaching administration.' },
        { status: 403 }
      );
    }

    const isRemember = Boolean(rememberMe);
    const token = await createSessionToken(user, isRemember);
    const sanitized = sanitizeUser(user);

    await logActivity({
      type: 'auth:login',
      actorId: user._id,
      actorEmail: user.email,
      actorRole: user.role || 'user',
      details: 'Athlete signed in.',
      ip,
    });

    const response = NextResponse.json(
      { success: true, message: 'Logged in successfully', user: sanitized },
      { status: 200 }
    );

    const maxAge = isRemember ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60;

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge,
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during login. Please try again.' },
      { status: 500 }
    );
  }
}
