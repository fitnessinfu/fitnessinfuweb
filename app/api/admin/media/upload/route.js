import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import path from 'path';
import fs from 'fs';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { requireAdminApi } from '@/lib/adminAuth';
import {
  getCourseById,
  updateCourseLesson,
  addLessonToModule,
  addModuleToCourse,
  slugify,
} from '@/models/Course';
import { logActivity } from '@/models/ActivityLog';
import { getCourseMediaDirectory } from '@/lib/mediaRegistry';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

const PROTECTED_SEED_MEDIA = new Set([
  'demo-development.mp4',
  'samplevideo1.mp4',
  'samplevideo1_720p.mp4',
  'samplevideo1_480p.mp4',
  'sample2.mp4',
  'sampl3.mp4',
  'secoundcourse sample1.mp4',
  '2ndcourse sample2.mp4',
  '3rdcorse sample1.mp4',
  '3rd coursesample2.mp4',
]);

export async function POST(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  let tempPath = null;

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const mediaType = formData.get('type') || 'thumbnail'; // 'thumbnail' | 'video'
    const courseId = formData.get('courseId');
    const lessonId = formData.get('lessonId');
    const title = formData.get('title');
    const duration = formData.get('duration') || '20 min';
    const preview = formData.get('preview') === 'true' || formData.get('preview') === true;
    let moduleId = formData.get('moduleId');

    let courseSlug = slugify(formData.get('courseSlug') || '');

    // Resolve course slug and title if courseId is available
    let course = null;
    if (courseId) {
      course = await getCourseById(courseId);
      if (course) {
        courseSlug = course.slug;
      }
    }
    if (!courseSlug) courseSlug = 'general';

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No media file provided.' }, { status: 400 });
    }

    const mimeType = file.type || '';
    const originalName = path.basename(file.name || 'upload');
    const ext = path.extname(originalName).toLowerCase() || (mediaType === 'video' ? '.mp4' : '.png');
    const sizeBytes = file.size || 0;

    // 1. Validate file types & sizes
    if (mediaType === 'video') {
      if (!ALLOWED_VIDEO_TYPES.includes(mimeType) && !['.mp4', '.webm', '.mov'].includes(ext)) {
        return NextResponse.json(
          { error: 'Invalid video file format. Supported formats: MP4, WebM, MOV.' },
          { status: 400 }
        );
      }
      const maxVideoMb = parseInt(process.env.MAX_VIDEO_UPLOAD_MB, 10) || 500;
      if (sizeBytes > maxVideoMb * 1024 * 1024) {
        return NextResponse.json(
          { error: `Video size exceeds ${maxVideoMb}MB limit.` },
          { status: 400 }
        );
      }
    } else {
      // Thumbnail or image
      if (!ALLOWED_IMAGE_TYPES.includes(mimeType) && !['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
        return NextResponse.json(
          { error: 'Invalid image file format. Supported formats: JPEG, PNG, WebP.' },
          { status: 400 }
        );
      }
      if (sizeBytes > 10 * 1024 * 1024) {
        return NextResponse.json({ error: 'Image size exceeds 10MB limit.' }, { status: 400 });
      }
    }

    const timestamp = Date.now();

    // 2. Storage destination
    if (mediaType === 'video') {
      // Store directly in the corresponding course's existing media folder (NEVER in an "uploads" folder)
      const courseMediaDir = getCourseMediaDirectory(courseSlug, course?.title || '');
      const safeLessonId = lessonId ? slugify(lessonId) : 'lesson';
      const safeFileName = `${safeLessonId}-${timestamp}${ext}`;

      tempPath = path.resolve(/*turbopackIgnore: true*/ courseMediaDir, `${safeFileName}.part`);
      const targetPath = path.resolve(/*turbopackIgnore: true*/ courseMediaDir, safeFileName);

      // Traversal protection: verify that target path strictly resides within the course directory
      if (!targetPath.startsWith(courseMediaDir)) {
        return NextResponse.json({ error: 'Invalid file path destination.' }, { status: 400 });
      }

      // Stream to tempPath to avoid high memory spikes on large video payloads
      const webStream = file.stream();
      const nodeStream = Readable.fromWeb(webStream);
      const writeStream = fs.createWriteStream(/*turbopackIgnore: true*/ tempPath);
      await pipeline(nodeStream, writeStream);

      // Atomic rename to final destination
      fs.renameSync(/*turbopackIgnore: true*/ tempPath, /*turbopackIgnore: true*/ targetPath);
      tempPath = null;

      // Verify the file exists and is readable
      const stat = fs.statSync(/*turbopackIgnore: true*/ targetPath);
      if (!stat || stat.size === 0) {
        throw new Error('Video file verification failed on disk after write.');
      }

      let createdLesson = null;

      // Case A: Replacing an existing lesson video
      if (courseId && lessonId && course) {
        // Find existing lesson to inspect previous videoFileName
        let oldVideoFileName = null;
        for (const mod of course.modules || []) {
          for (const les of mod.lessons || []) {
            if (les.id === lessonId) {
              oldVideoFileName = les.videoFileName;
              break;
            }
          }
        }

        // Clean up previous file only if it is not a protected seed video and not referenced elsewhere
        if (
          oldVideoFileName &&
          oldVideoFileName !== safeFileName &&
          !PROTECTED_SEED_MEDIA.has(oldVideoFileName)
        ) {
          const oldFilePath = path.resolve(/*turbopackIgnore: true*/ courseMediaDir, oldVideoFileName);
          if (oldFilePath.startsWith(courseMediaDir) && fs.existsSync(/*turbopackIgnore: true*/ oldFilePath)) {
            // Count references in this course
            let refCount = 0;
            for (const mod of course.modules || []) {
              for (const les of mod.lessons || []) {
                if (les.videoFileName === oldVideoFileName) refCount++;
              }
            }
            if (refCount <= 1) {
              try {
                fs.unlinkSync(/*turbopackIgnore: true*/ oldFilePath);
              } catch (unlinkErr) {
                console.warn('Could not remove previous video file:', unlinkErr);
              }
            }
          }
        }

        await updateCourseLesson(courseId, lessonId, {
          videoFileName: safeFileName,
        });

        // Revalidate Next.js cache so students see the update immediately
        try {
          revalidatePath(`/courses/${courseSlug}`);
          revalidatePath('/courses');
          revalidatePath('/admin/courses');
        } catch (e) {
          // Revalidate during request context
        }

        await logActivity({
          type: 'admin:video_replaced',
          actorId: auth.admin.id,
          actorEmail: auth.admin.email,
          actorRole: 'admin',
          targetType: 'course',
          targetId: courseId,
          details: `Replaced video for lesson "${lessonId}" in course "${course.title}" with "${safeFileName}" (${(sizeBytes / (1024 * 1024)).toFixed(1)} MB)`,
        });

        return NextResponse.json({
          success: true,
          message: 'Video replaced successfully.',
          fileName: safeFileName,
          sizeBytes,
          action: 'replaced',
        });
      }

      // Case B: Adding a new lesson with this video
      if (courseId && title) {
        if (!course) {
          course = await getCourseById(courseId);
        }

        // Ensure module exists
        if (!course.modules || course.modules.length === 0) {
          const newMod = await addModuleToCourse(courseId, {
            title: 'Module 1: Course Curriculum',
            description: 'Core instructional drills and syllabus exercises.',
          });
          moduleId = newMod.id;
        } else if (!moduleId) {
          moduleId = course.modules[0].id;
        }

        createdLesson = await addLessonToModule(courseId, moduleId, {
          title: title.trim(),
          duration: duration.trim(),
          preview: Boolean(preview),
          videoFileName: safeFileName,
        });

        // Revalidate Next.js cache so student playlist displays the new lesson immediately
        try {
          revalidatePath(`/courses/${courseSlug}`);
          revalidatePath('/courses');
          revalidatePath('/admin/courses');
        } catch (e) {
          // Revalidate during request context
        }

        await logActivity({
          type: 'admin:lesson_created',
          actorId: auth.admin.id,
          actorEmail: auth.admin.email,
          actorRole: 'admin',
          targetType: 'course',
          targetId: courseId,
          details: `Created new lesson "${title}" with video "${safeFileName}" in course "${course.title}"`,
        });

        return NextResponse.json({
          success: true,
          message: 'Lesson and video uploaded successfully.',
          fileName: safeFileName,
          sizeBytes,
          lesson: createdLesson,
          action: 'created',
        });
      }

      // Standalone video upload
      await logActivity({
        type: 'admin:media_uploaded',
        actorId: auth.admin.id,
        actorEmail: auth.admin.email,
        actorRole: 'admin',
        details: `Uploaded protected lesson video "${safeFileName}" (${(sizeBytes / (1024 * 1024)).toFixed(1)} MB) for course "${courseSlug}"`,
      });

      return NextResponse.json({
        success: true,
        message: 'Protected lesson video uploaded successfully.',
        fileName: safeFileName,
        sizeBytes,
        mediaType: 'video',
      });
    } else {
      // Public thumbnail or course image: save inside public/uploads/courses/
      const safeFileName = `thumb-${courseSlug}-${timestamp}${ext}`;
      const uploadDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), 'public', 'uploads', 'courses');

      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const targetPath = path.resolve(/*turbopackIgnore: true*/ uploadDir, safeFileName);
      if (!targetPath.startsWith(path.resolve(/*turbopackIgnore: true*/ process.cwd(), 'public'))) {
        return NextResponse.json({ error: 'Invalid file path destination.' }, { status: 400 });
      }

      const webStream = file.stream();
      const nodeStream = Readable.fromWeb(webStream);
      const writeStream = fs.createWriteStream(/*turbopackIgnore: true*/ targetPath);
      await pipeline(nodeStream, writeStream);

      const publicUrl = `/uploads/courses/${safeFileName}`;

      await logActivity({
        type: 'admin:media_uploaded',
        actorId: auth.admin.id,
        actorEmail: auth.admin.email,
        actorRole: 'admin',
        details: `Uploaded course thumbnail "${safeFileName}"`,
      });

      return NextResponse.json({
        success: true,
        message: 'Image uploaded successfully.',
        fileUrl: publicUrl,
        fileName: safeFileName,
        mediaType: 'image',
      });
    }
  } catch (error) {
    if (tempPath && fs.existsSync(/*turbopackIgnore: true*/ tempPath)) {
      try {
        fs.unlinkSync(/*turbopackIgnore: true*/ tempPath);
      } catch (cleanErr) {
        // Ignore cleanup error
      }
    }
    console.error('Media upload error:', error);
    return NextResponse.json({ error: error.message || 'Failed to process media upload.' }, { status: 500 });
  }
}
