import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { getAttendancePaginated, getAttendanceSummaryStats } from '@/models/Attendance';

export async function GET(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const fromDate = searchParams.get('fromDate') || null;
    const toDate = searchParams.get('toDate') || null;
    const search = searchParams.get('search') || '';
    const page = searchParams.get('page') || 1;
    const limit = searchParams.get('limit') || 20;

    const [paginated, stats] = await Promise.all([
      getAttendancePaginated({ fromDate, toDate, search, page, limit }),
      getAttendanceSummaryStats(),
    ]);

    return NextResponse.json({
      success: true,
      ...paginated,
      stats,
    });
  } catch (error) {
    console.error('Admin attendance GET error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve attendance logs.' },
      { status: 500 }
    );
  }
}
