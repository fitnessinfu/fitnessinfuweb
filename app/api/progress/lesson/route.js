import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { markLessonProgress, getUserCourseLessonProgress } from '@/models/LessonProgress';

export async function GET(request) {
  try {
    const session = await getAuthSession();
    if (!session || !session.id) {
      return NextResponse.json(
        { error: 'Authentication required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    if (!courseId) {
      return NextResponse.json({ error: 'courseId query param required' }, { status: 400 });
    }

    const completedLessons = await getUserCourseLessonProgress(session.id, courseId);

    return NextResponse.json({
      success: true,
      completedLessons,
    });
  } catch (error) {
    console.error('Error fetching lesson progress:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lesson progress.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getAuthSession();
    if (!session || !session.id) {
      return NextResponse.json(
        { error: 'Authentication required to update lesson progress.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || !body.courseId || !body.lessonId) {
      return NextResponse.json(
        { error: 'Course ID and Lesson ID are required.' },
        { status: 400 }
      );
    }

    const { courseId, lessonId, completed = true } = body;

    const result = await markLessonProgress({
      userId: session.id,
      courseId,
      lessonId,
      completed,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('Error updating lesson progress:', error);
    const status = error.message?.includes('Unauthorized') ? 403 : 400;
    return NextResponse.json(
      { error: error.message || 'Failed to update lesson progress.' },
      { status }
    );
  }
}
