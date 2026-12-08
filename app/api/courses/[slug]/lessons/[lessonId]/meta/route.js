import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { authorizeMediaRequest, getLessonMediaMeta } from '@/lib/mediaRegistry';

export async function GET(request, { params }) {
  try {
    const resolvedParams = await params;
    const { slug, lessonId } = resolvedParams;

    const session = await getAuthSession();

    // Verify access
    const authResult = await authorizeMediaRequest({
      session,
      courseSlug: slug,
      lessonId,
    });

    if (!authResult.authorized) {
      return NextResponse.json(
        { error: authResult.error || 'Access denied', isAuthorized: false },
        { status: authResult.status || 403 }
      );
    }

    const mediaMeta = getLessonMediaMeta(slug, lessonId, authResult.lesson);

    return NextResponse.json({
      success: true,
      isAuthorized: true,
      isPreview: Boolean(authResult.isPreview),
      ...mediaMeta,
    });
  } catch (error) {
    console.error('Lesson meta error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve lesson metadata.' },
      { status: 500 }
    );
  }
}
