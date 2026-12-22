import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { logActivity } from '@/models/ActivityLog';
import { duplicateCoachSession, isValidObjectId } from '@/models/CoachSession';
import { duplicateSessionSchema, formatZodErrors } from '@/lib/coach-studio/schemas';

export async function POST(request, context) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
    }

    let overrides = {};
    const rawText = await request.text().catch(() => '');
    if (rawText) {
      let json = null;
      try {
        json = JSON.parse(rawText);
      } catch {
        return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
      }
      const parsed = duplicateSessionSchema.safeParse(json);
      if (!parsed.success) {
        const { message, fieldErrors } = formatZodErrors(parsed.error);
        return NextResponse.json({ error: message, fieldErrors }, { status: 400 });
      }
      overrides = parsed.data;
    }

    const duplicated = await duplicateCoachSession(id, overrides, auth.admin);
    if (!duplicated) {
      return NextResponse.json({ error: 'Original coaching session not found.' }, { status: 404 });
    }

    await logActivity({
      type: 'admin:coach_session_duplicated',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      targetType: 'coach_session',
      targetId: duplicated.id,
      targetTitle: duplicated.sessionName,
      details: `Duplicated session from ${id} as Draft`,
    });

    return NextResponse.json({ success: true, session: duplicated }, { status: 201 });
  } catch (error) {
    if (error.statusCode === 403) {
      return NextResponse.json({ error: 'Forbidden: You cannot duplicate this session.' }, { status: 403 });
    }
    if (error.message?.includes('athlete')) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Coach Studio duplicate POST error:', error);
    return NextResponse.json({ error: 'Failed to duplicate coaching session.' }, { status: 500 });
  }
}
