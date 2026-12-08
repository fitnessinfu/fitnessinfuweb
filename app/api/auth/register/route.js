import { NextResponse } from 'next/server';
import { createUser, isValidEmail, isValidPassword } from '@/models/User';
import { verifyAndConsumeOtp } from '@/models/EmailOtp';
import { createSessionToken, sanitizeUser, SESSION_COOKIE_NAME } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`register:${ip}`, 5, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please wait a minute before trying again.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const { name, email, password, confirmPassword, otp } = body;

    if (!name || !email || !password || !confirmPassword) {
      return NextResponse.json(
        { error: 'All fields (Full Name, Email, Password, Confirm Password) are required.' },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return NextResponse.json(
        { error: 'Full name must be at least 2 characters.' },
        { status: 400 }
      );
    }

    if (!isValidEmail(normalizedEmail)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (!isValidPassword(password)) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long and contain at least one letter and one number.' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Passwords do not match. Please re-enter your password.' },
        { status: 400 }
      );
    }

    // 4-digit OTP validation
    const cleanOtp = String(otp || '').trim();
    if (!cleanOtp || !/^\d{4}$/.test(cleanOtp)) {
      return NextResponse.json(
        { error: 'A valid 4-digit verification code is required. Please check your email.' },
        { status: 400 }
      );
    }

    // Atomically verify and consume the OTP
    const otpResult = await verifyAndConsumeOtp({ email: normalizedEmail, otp: cleanOtp });
    if (!otpResult.valid) {
      return NextResponse.json(
        { error: otpResult.error || 'Invalid or expired verification code.' },
        { status: 400 }
      );
    }

    let newUser;
    try {
      newUser = await createUser({ name: cleanName, email: normalizedEmail, password });
    } catch (createErr) {
      return NextResponse.json(
        { error: createErr.message || 'Registration failed.' },
        { status: 400 }
      );
    }

    // Issue session token
    const token = await createSessionToken(newUser, false);
    const sanitized = sanitizeUser(newUser);

    const response = NextResponse.json(
      { success: true, message: 'Email verified and account created successfully!', user: sanitized },
      { status: 201 }
    );

    // Set secure HttpOnly session cookie
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
    });

    return response;
  } catch (error) {
    console.error('Registration route error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during registration. Please try again later.' },
      { status: 500 }
    );
  }
}
