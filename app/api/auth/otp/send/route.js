import { NextResponse } from 'next/server';
import { findUserByEmail, isValidEmail } from '@/models/User';
import { generateFourDigitOtp, saveOtp } from '@/models/EmailOtp';
import { sendOtpEmail } from '@/lib/email';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const body = await request.json().catch(() => null);

    if (!body || !body.email) {
      return NextResponse.json(
        { error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    const { email, name } = body;
    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    // IP rate limit: max 5 requests per 2 minutes
    const ipRate = checkRateLimit(`otp:ip:${ip}`, 5, 2 * 60 * 1000);
    if (!ipRate.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a minute before requesting another code.' },
        { status: 429 }
      );
    }

    // Email rate limit: max 3 requests per 3 minutes
    const emailRate = checkRateLimit(`otp:email:${normalizedEmail}`, 3, 3 * 60 * 1000);
    if (!emailRate.allowed) {
      return NextResponse.json(
        { error: 'Too many verification codes requested for this email. Please wait a moment before trying again.' },
        { status: 429 }
      );
    }

    // Check if user is already registered
    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email address already exists. Please sign in instead.' },
        { status: 400 }
      );
    }

    // Generate secure 4-digit OTP
    const otp = generateFourDigitOtp();

    // Save hashed OTP in database with 10-minute validity
    await saveOtp({ email: normalizedEmail, otp, ttlMinutes: 10 });

    // Send email (or log to terminal in dev / non-SMTP mode)
    const emailResult = await sendOtpEmail({
      toEmail: normalizedEmail,
      otp,
      name,
    });

    const isDev = process.env.NODE_ENV !== 'production';
    const deliveredViaSmtp = emailResult.mode === 'smtp';

    let userMessage = 'A 4-digit verification code has been sent to your email.';
    if (!deliveredViaSmtp) {
      if (isDev) {
        userMessage = `Verification code generated. (Dev Mode: Test code is ${otp} — check terminal for details).`;
      } else {
        userMessage = 'Verification code requested. Please check your inbox.';
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: userMessage,
        deliveryMode: emailResult.mode,
        expiresInMinutes: 10,
        devCode: isDev && !deliveredViaSmtp ? otp : undefined,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error in send OTP route:', error);
    return NextResponse.json(
      { error: 'Unable to send verification code. Please try again.' },
      { status: 500 }
    );
  }
}
