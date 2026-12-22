import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { searchAthletesForCoach } from '@/models/CoachSession';

export async function GET(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const limit = searchParams.get('limit') || 25;
    const athletes = await searchAthletesForCoach(search, limit);
    return NextResponse.json({ success: true, athletes });
  } catch (error) {
    console.error('Coach Studio athletes GET error:', error);
    return NextResponse.json({ error: 'Failed to search athletes.' }, { status: 500 });
  }
}
