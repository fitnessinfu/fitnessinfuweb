import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { getUserProgressionOverview } from '@/models/LessonProgress';

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session || !session.id) {
      return NextResponse.json(
        { error: 'Authentication required to view progression.' },
        { status: 401 }
      );
    }

    const progression = await getUserProgressionOverview(session.id);

    return NextResponse.json({
      success: true,
      ...progression,
    });
  } catch (error) {
    console.error('Error fetching user progression:', error);
    return NextResponse.json(
      { error: 'Failed to fetch progression data.' },
      { status: 500 }
    );
  }
}
