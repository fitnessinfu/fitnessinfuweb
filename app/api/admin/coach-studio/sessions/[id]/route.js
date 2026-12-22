import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { logActivity } from '@/models/ActivityLog';
import {
  getCoachSessionById,
  updateCoachSession,
  deleteCoachSession,
  isValidObjectId,
} from '@/models/CoachSession';
import { coachSessionPatchSchema, formatZodErrors } from '@/lib/coach-studio/schemas';

export async function GET(_request, context) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
    }

    const session = await getCoachSessionById(id, auth.admin);
    if (!session) {
      return NextResponse.json({ error: 'Coaching session not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, session });
  } catch (error) {
    if (error.statusCode === 403) {
      return NextResponse.json({ error: 'Forbidden: You do not have access to this session.' }, { status: 403 });
    }
    console.error('Coach Studio session GET by ID error:', error);
    return NextResponse.json({ error: 'Failed to retrieve coaching session.' }, { status: 500 });
  }
}

export async function PATCH(request, context) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const parsed = coachSessionPatchSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return NextResponse.json({ error: message, fieldErrors }, { status: 400 });
    }

    const updated = await updateCoachSession(id, parsed.data, auth.admin);
    if (!updated) {
      return NextResponse.json({ error: 'Coaching session not found.' }, { status: 404 });
    }

    // Avoid spamming activity logs on quiet background autosaves unless explicit
    const isAutosave = request.headers.get('x-autosave') === '1';
    if (!isAutosave) {
      await logActivity({
        type: 'admin:coach_session_updated',
        actorId: auth.admin.id,
        actorEmail: auth.admin.email,
        actorRole: auth.admin.role,
        targetType: 'coach_session',
        targetId: updated.id,
        targetTitle: updated.sessionName || 'Untitled Draft Session',
        details: `Updated ${updated.sessionType} session (${updated.status})`,
      });
    }

    return NextResponse.json({ success: true, session: updated });
  } catch (error) {
    if (error.statusCode === 403) {
      return NextResponse.json({ error: 'Forbidden: You cannot modify this session.' }, { status: 403 });
    }
    if (error.statusCode === 400 || error.message?.includes('athlete')) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Coach Studio session PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update coaching session.' }, { status: 500 });
  }
}

export async function DELETE(_request, context) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
    }

    const result = await deleteCoachSession(id, auth.admin);
    if (!result) {
      return NextResponse.json({ error: 'Coaching session not found.' }, { status: 404 });
    }

    await logActivity({
      type: 'admin:coach_session_deleted',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      targetType: 'coach_session',
      targetId: result.id,
      targetTitle: result.sessionName,
      details: `Deleted ${result.sessionType} session`,
    });

    return NextResponse.json({ success: true, deletedId: result.id });
  } catch (error) {
    if (error.statusCode === 403) {
      return NextResponse.json({ error: 'Forbidden: You cannot delete this session.' }, { status: 403 });
    }
    console.error('Coach Studio session DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete coaching session.' }, { status: 500 });
  }
}
