import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { getActivityLogsPaginated } from '@/models/ActivityLog';

export async function GET(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';
    const page = searchParams.get('page') || 1;
    const limit = searchParams.get('limit') || 20;

    const data = await getActivityLogsPaginated({ type, page, limit });
    return NextResponse.json({ success: true, ...data });
  } catch (error) {
    console.error('Activity logs GET error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve activity logs.' },
      { status: 500 }
    );
  }
}
