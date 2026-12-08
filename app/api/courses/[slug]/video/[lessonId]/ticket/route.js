import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { authorizeMediaRequest, createPlaybackTicket } from '@/lib/mediaRegistry';

export async function POST(request, { params }) {
  try {
    const resolvedParams = await params;
    const { slug, lessonId } = resolvedParams;

    // 1. Authenticate user from session
    const session = await getAuthSession();

    // 2. Authorize access
    const authResult = await authorizeMediaRequest({
      session,
      courseSlug: slug,
      lessonId,
    });

    if (!authResult.authorized) {
      return NextResponse.json(
        { error: authResult.error || 'Access denied.' },
        { status: authResult.status || 403 }
      );
    }

    // 3. Issue single-session HMAC signed playback ticket
    const ticket = createPlaybackTicket({
      userId: session?.id || (authResult.isAdmin ? 'admin' : 'preview_guest'),
      courseSlug: slug,
      lessonId,
    });

    return NextResponse.json({
      success: true,
      ticket,
      expiresIn: 14400, // 4 hours in seconds
    });
  } catch (error) {
    console.error('Error generating playback ticket:', error);
    return NextResponse.json(
      { error: 'Failed to issue secure playback ticket.' },
      { status: 500 }
    );
  }
}

export async function GET(request, { params }) {
  // Support GET for direct player pre-fetch if needed
  return POST(request, { params });
}
