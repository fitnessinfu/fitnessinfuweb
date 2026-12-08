import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, getAdminSession } from '@/lib/adminAuth';
import { logActivity } from '@/models/ActivityLog';

export async function POST(request) {
  try {
    const session = await getAdminSession();
    if (session) {
      await logActivity({
        type: 'auth:admin_logout',
        actorId: session.id,
        actorEmail: session.email,
        actorRole: 'admin',
        details: 'Administrator logged out.',
      });
    }

    const response = NextResponse.json({
      success: true,
      message: 'Logged out successfully.',
    });

    response.cookies.set(ADMIN_COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error('Admin logout error:', error);
    return NextResponse.json({ error: 'Failed to log out.' }, { status: 500 });
  }
}
