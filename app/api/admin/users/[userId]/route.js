import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { getUserDetailedProfile } from '@/models/User';

export async function GET(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { userId } = resolvedParams;

    const profile = await getUserDetailedProfile(userId);
    if (!profile) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, ...profile });
  } catch (error) {
    console.error('Admin user profile error:', error);
    return NextResponse.json({ error: 'Failed to retrieve user profile.' }, { status: 500 });
  }
}
