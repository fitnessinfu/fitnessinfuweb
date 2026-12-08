import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';

export async function GET() {
  const session = await getAdminSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    admin: {
      id: session.id,
      email: session.email,
      name: session.name,
      role: 'admin',
    },
  });
}
