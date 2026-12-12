import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { getCourseById } from '@/models/Course';
import { resolveLessonVideoPath } from '@/lib/mediaRegistry';

export async function GET(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId, lessonId } = resolvedParams;

    const course = await getCourseById(courseId);
    if (!course) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    // Locate target lesson across modules
    let targetLesson = null;
    if (course.modules && Array.isArray(course.modules)) {
      for (const mod of course.modules) {
        if (mod.lessons && Array.isArray(mod.lessons)) {
          const found = mod.lessons.find(
            (l) => l.id.toLowerCase() === lessonId.toLowerCase()
          );
          if (found) {
            targetLesson = found;
            break;
          }
        }
      }
    }

    if (!targetLesson) {
      return NextResponse.json({ error: 'Lesson not found in this course.' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const requestedQuality = searchParams.get('quality');

    const filePath = resolveLessonVideoPath(course.slug, targetLesson.id, requestedQuality, targetLesson, course.title);
    if (!filePath || !fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
      return NextResponse.json(
        { error: 'Video media file not found on server for this lesson.' },
        { status: 404 }
      );
    }

    // Anti-Download Defense: Block direct browser address-bar downloads or "Open in new tab"
    const fetchDest = request.headers.get('sec-fetch-dest');
    const fetchMode = request.headers.get('sec-fetch-mode');
    if (fetchDest === 'document' || fetchMode === 'navigate') {
      return new Response(
        'Direct media streaming outside the Fitnessinfu admin preview player is prohibited.',
        {
          status: 403,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'X-Content-Type-Options': 'nosniff',
          },
        }
      );
    }

    const stat = fs.statSync(/*turbopackIgnore: true*/ filePath);
    const fileSize = stat.size;
    const range = request.headers.get('range');

    const ext = path.extname(filePath).toLowerCase();
    const contentType = ext === '.webm' ? 'video/webm' : 'video/mp4';

    const securityHeaders = {
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      'Content-Disposition': 'inline; filename="stream.bin"',
      'Cache-Control': 'private, no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
    };

    // Require HTTP Byte-Range requests (Blocks full-file scraper downloads)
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

    // Support HTTP Byte-Range requests for scrubbing and seeking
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

    // 3MB streaming chunk for instant scrub responsiveness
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
  } catch (err) {
    console.error('Admin video stream error:', err);
    return NextResponse.json({ error: 'Failed to stream video media.' }, { status: 500 });
  }
}
