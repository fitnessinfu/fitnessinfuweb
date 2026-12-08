import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { findUserById } from '@/models/User';

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session || !session.id) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    // Try to get fresh profile info from DB, or fallback to session payload
    try {
      const user = await findUserById(session.id);
      if (user) {
        return NextResponse.json({
          authenticated: true,
          user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
          },
        });
      }
    } catch (e) {
      // In case DB is temporarily slow or down, session payload is still cryptographically verified
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: session.id,
        name: session.name,
        email: session.email,
        role: session.role || 'user',
      },
    });
  } catch (error) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
}
