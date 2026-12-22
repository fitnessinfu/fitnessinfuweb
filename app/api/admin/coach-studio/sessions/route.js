import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { logActivity } from '@/models/ActivityLog';
import {
  createCoachSession,
  getCoachSessionsPaginated,
} from '@/models/CoachSession';
import { coachSessionInputSchema, formatZodErrors } from '@/lib/coach-studio/schemas';

export async function GET(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const data = await getCoachSessionsPaginated(
      {
        search: searchParams.get('search') || '',
        sessionType: searchParams.get('sessionType') || 'all',
        status: searchParams.get('status') || 'all',
        dateFrom: searchParams.get('dateFrom') || '',
        dateTo: searchParams.get('dateTo') || '',
        sort: searchParams.get('sort') || 'updatedAt',
        order: searchParams.get('order') || 'desc',
        page: searchParams.get('page') || 1,
        limit: searchParams.get('limit') || 10,
      },
      auth.admin
    );

    return NextResponse.json({ success: true, ...data });
  } catch (error) {
    console.error('Coach Studio sessions GET error:', error);
    return NextResponse.json(
      { error: 'Failed to load coaching sessions.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const parsed = coachSessionInputSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return NextResponse.json({ error: message, fieldErrors }, { status: 400 });
    }

    const created = await createCoachSession(parsed.data, auth.admin);

    await logActivity({
      type: 'admin:coach_session_created',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      targetType: 'coach_session',
      targetId: created.id,
      targetTitle: created.sessionName || 'Untitled Draft Session',
      details: `Created ${created.sessionType} session (${created.status})`,
    });

    return NextResponse.json({ success: true, session: created }, { status: 201 });
  } catch (error) {
    console.error('Coach Studio session POST error:', error);
    const status = error.statusCode || (error.message?.includes('athlete') ? 400 : 500);
    return NextResponse.json(
      { error: status >= 500 ? 'Failed to create coaching session.' : error.message },
      { status }
    );
  }
}
