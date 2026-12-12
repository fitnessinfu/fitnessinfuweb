import fs from 'fs';
import { Readable } from 'stream';
import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import {
  authorizeMediaRequest,
  resolveLessonVideoPath,
  verifyPlaybackTicket,
} from '@/lib/mediaRegistry';

export async function GET(request, { params }) {
  try {
    const resolvedParams = await params;
    const { slug, lessonId } = resolvedParams;

    // 1. Anti-Download Defense: Block direct browser address-bar downloads or "Open in new tab"
    const fetchDest = request.headers.get('sec-fetch-dest');
    const fetchMode = request.headers.get('sec-fetch-mode');
    if (fetchDest === 'document' || fetchMode === 'navigate') {
      return new Response(
        'Direct media streaming outside the Fitnessinfu player is prohibited. Please view lessons inside the course classroom.',
        {
          status: 403,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'X-Content-Type-Options': 'nosniff',
          },
        }
      );
    }

    // 2. Anti-Scraping Defense: Cross-origin referer verification
    const referer = request.headers.get('referer');
    const host = request.headers.get('host');
    if (referer && host) {
      try {
        const refUrl = new URL(referer);
        if (refUrl.host !== host) {
          return NextResponse.json(
            { error: 'Cross-origin scraping and unauthorized media streaming are prohibited.' },
            { status: 403 }
          );
        }
      } catch (e) {
        return NextResponse.json({ error: 'Invalid media request origin.' }, { status: 403 });
      }
    }

    // 3. Authenticate user from session
    const session = await getAuthSession();

    // 4. Authorize access to this course and lesson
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

    // 5. Playback Security Ticket Validation
    const { searchParams } = new URL(request.url);
    const ticket = searchParams.get('ticket');
    const requestedQuality = searchParams.get('quality');

    // Administrators with valid session have direct preview privilege
    if (!authResult.isAdmin) {
      const ticketResult = verifyPlaybackTicket(ticket, {
        courseSlug: slug,
        lessonId,
        userId: session?.id,
        isAdmin: false,
      });

      if (!ticketResult.valid) {
        return NextResponse.json(
          { error: ticketResult.reason || 'Playback security ticket is required.' },
          { status: 403 }
        );
      }
    }

    // 6. Resolve verified absolute file path
    const filePath = resolveLessonVideoPath(
      slug,
      lessonId,
      requestedQuality,
      authResult.lesson,
      authResult.course?.title
    );
    if (!filePath || !fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
      return NextResponse.json(
        { error: 'Video media file not found for this lesson.' },
        { status: 404 }
      );
    }

    const stat = fs.statSync(/*turbopackIgnore: true*/ filePath);
    const fileSize = stat.size;
    const range = request.headers.get('range');

    // Anti-download and secure media delivery headers
    const securityHeaders = {
      'Content-Type': 'video/mp4',
      'Accept-Ranges': 'bytes',
      'Content-Disposition': 'inline; filename="stream.bin"',
      'Cache-Control': 'private, no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
    };

    // 7. Require HTTP Byte-Range requests for all media streaming (Blocks full-file scraper downloads)
    if (!range) {
      return new Response(
        'Byte-range video streaming required. Full-file scraping or download is prohibited.',
        {
          status: 416,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Accept-Ranges': 'bytes',
            'Content-Range': `bytes */${fileSize}`,
          },
        }
      );
    }

    // 8. Stream requested byte-range chunk
    const parts = range.replace(/bytes=/, '').split('-');
    let start = parseInt(parts[0], 10);
    let end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

    if (isNaN(start)) start = 0;
    if (isNaN(end) || end >= fileSize) end = fileSize - 1;

    if (start > end || start >= fileSize) {
      return new Response(null, {
        status: 416,
        headers: {
          'Content-Range': `bytes */${fileSize}`,
        },
      });
    }

    // Stream in controlled chunks (up to 3MB) for fast buffering without full-file exposure
    const maxChunk = 3 * 1024 * 1024;
    if (end - start > maxChunk) {
      end = start + maxChunk - 1;
    }

    const chunkSize = end - start + 1;
    const nodeStream = fs.createReadStream(/*turbopackIgnore: true*/ filePath, { start, end });
    const webStream = Readable.toWeb(nodeStream);

    return new Response(webStream, {
      status: 206,
      headers: {
        ...securityHeaders,
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Content-Length': String(chunkSize),
      },
    });
  } catch (error) {
    console.error('Secure media streaming error:', error);
    return NextResponse.json(
      { error: 'An error occurred while streaming media.' },
      { status: 500 }
    );
  }
}

