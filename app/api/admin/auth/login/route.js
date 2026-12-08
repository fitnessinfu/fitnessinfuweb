import { NextResponse } from 'next/server';
import { verifyAdminCredentials, createAdminToken, ADMIN_COOKIE_NAME } from '@/lib/adminAuth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { logActivity } from '@/models/ActivityLog';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin_login:${ip}`, 5, 60 * 1000);

    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many admin login attempts. Please wait 1 minute before trying again.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || !body.email || !body.password) {
      return NextResponse.json(
        { error: 'Administrator email and password are required.' },
        { status: 400 }
      );
    }

    const { email, password, rememberMe } = body;
    const authResult = await verifyAdminCredentials({ email, password });

    if (!authResult.valid) {
      return NextResponse.json(
        { error: authResult.error || 'Invalid administrator credentials.' },
        { status: 401 }
      );
    }

    const admin = authResult.admin;
    const token = await createAdminToken(admin, Boolean(rememberMe));

    // Record activity audit log
    await logActivity({
      type: 'auth:admin_login',
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: 'admin',
      details: 'Administrator successfully logged into admin control panel.',
      ip,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Administrator authenticated successfully.',
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: 'admin',
      },
    });

    const maxAge = rememberMe ? 7 * 24 * 60 * 60 : 24 * 60 * 60; // 7 days or 24 hours

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge,
    });

    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during admin authentication.' },
      { status: 500 }
    );
  }
}
