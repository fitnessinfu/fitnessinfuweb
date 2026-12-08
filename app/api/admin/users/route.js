import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { getUsersPaginated } from '@/models/User';

export async function GET(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';
    const page = searchParams.get('page') || 1;
    const limit = searchParams.get('limit') || 10;
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') === '1' ? 1 : -1;

    const result = await getUsersPaginated({
      search,
      status,
      page,
      limit,
      sort,
      order,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Admin users GET error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve users list.' },
      { status: 500 }
    );
  }
}
