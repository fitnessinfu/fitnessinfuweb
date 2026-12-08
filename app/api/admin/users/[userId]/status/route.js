import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { setUserStatus } from '@/models/User';
import { logActivity } from '@/models/ActivityLog';

export async function POST(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { userId } = resolvedParams;

    const body = await request.json().catch(() => null);
    if (!body || !body.status) {
      return NextResponse.json({ error: 'Status is required (active or suspended).' }, { status: 400 });
    }

    const { status, reason } = body;
    const result = await setUserStatus(userId, status, {
      adminEmail: auth.admin.email,
      reason,
    });

    await logActivity({
      type: status === 'suspended' ? 'admin:user_suspended' : 'admin:user_reactivated',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      targetType: 'user',
      targetId: userId,
      details: `${status === 'suspended' ? 'Suspended' : 'Reactivated'} user account. Reason: ${reason || 'None provided'}`,
    });

    return NextResponse.json({
      success: true,
      message: `User account successfully ${status === 'suspended' ? 'suspended' : 'reactivated'}.`,
      ...result,
    });
  } catch (error) {
    console.error('User status POST error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update user status.' }, { status: 400 });
  }
}
