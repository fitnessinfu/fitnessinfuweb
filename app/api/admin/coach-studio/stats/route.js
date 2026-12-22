import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { getCoachStudioStats } from '@/models/CoachSession';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const stats = await getCoachStudioStats(auth.admin);
    return NextResponse.json({ success: true, stats });
  } catch (error) {
    console.error('Coach Studio stats GET error:', error);
    return NextResponse.json({ error: 'Failed to load Coach Studio statistics.' }, { status: 500 });
  }
}
