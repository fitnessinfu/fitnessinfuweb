import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { getAdminDashboardStats } from '@/models/AdminStats';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const stats = await getAdminDashboardStats();
    return NextResponse.json({ success: true, ...stats });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve admin dashboard statistics.' },
      { status: 500 }
    );
  }
}
