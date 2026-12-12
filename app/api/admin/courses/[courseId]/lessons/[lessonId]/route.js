import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApi } from '@/lib/adminAuth';
import { getCourseById, updateCourseLesson, deleteCourseLesson } from '@/models/Course';
import { logActivity } from '@/models/ActivityLog';
import { getCourseMediaDirectory } from '@/lib/mediaRegistry';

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

export async function PUT(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId, lessonId } = resolvedParams;

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Payload is required.' }, { status: 400 });
    }

    const course = await getCourseById(courseId);
    await updateCourseLesson(courseId, lessonId, body);

    try {
      if (course?.slug) {
        revalidatePath(`/courses/${course.slug}`);
      }
      revalidatePath('/courses');
      revalidatePath('/admin/courses');
    } catch (e) {
      // Revalidation in request context
    }

    await logActivity({
      type: 'admin:lesson_updated',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      targetType: 'course',
      targetId: courseId,
      details: `Updated lesson ${lessonId}`,
    });

    return NextResponse.json({ success: true, message: 'Lesson updated successfully.' });
  } catch (error) {
    console.error('Lesson PUT error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update lesson.' }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId, lessonId } = resolvedParams;

    const course = await getCourseById(courseId);
    let targetLessonTitle = lessonId;
    let targetVideoFileName = null;

    if (course && course.modules) {
      for (const mod of course.modules) {
        for (const les of mod.lessons || []) {
          if (les.id === lessonId) {
            targetLessonTitle = les.title;
            targetVideoFileName = les.videoFileName;
            break;
          }
        }
      }
    }

    // Delete lesson from database
    await deleteCourseLesson(courseId, lessonId);

    // Clean up media file from the course folder if not protected and not used by other lessons
    if (course && targetVideoFileName && !PROTECTED_SEED_MEDIA.has(targetVideoFileName)) {
      const courseMediaDir = getCourseMediaDirectory(course.slug, course.title || '');
      const filePath = path.resolve(/*turbopackIgnore: true*/ courseMediaDir, targetVideoFileName);

      // Check other lessons in this course to make sure it's not referenced elsewhere
      let refCount = 0;
      for (const mod of course.modules || []) {
        for (const les of mod.lessons || []) {
          if (les.id !== lessonId && les.videoFileName === targetVideoFileName) {
            refCount++;
          }
        }
      }

      if (refCount === 0 && filePath.startsWith(courseMediaDir) && fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
        try {
          fs.unlinkSync(/*turbopackIgnore: true*/ filePath);
        } catch (unlinkErr) {
          console.warn('Could not clean up deleted lesson video file:', unlinkErr);
        }
      }
    }

    try {
      if (course?.slug) {
        revalidatePath(`/courses/${course.slug}`);
      }
      revalidatePath('/courses');
      revalidatePath('/admin/courses');
    } catch (e) {
      // Revalidation in request context
    }

    await logActivity({
      type: 'admin:lesson_deleted',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      targetType: 'course',
      targetId: courseId,
      details: `Deleted lesson "${targetLessonTitle}" (${lessonId}) from course "${course?.title || courseId}"`,
    });

    return NextResponse.json({
      success: true,
      message: `Lesson "${targetLessonTitle}" deleted successfully.`,
    });
  } catch (error) {
    console.error('Lesson DELETE error:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete lesson.' }, { status: 400 });
  }
}
