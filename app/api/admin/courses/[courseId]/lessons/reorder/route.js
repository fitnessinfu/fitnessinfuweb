import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApi } from '@/lib/adminAuth';
import { getCourseById, reorderCourseLessons, reorderCoursePlaylist } from '@/models/Course';

export async function POST(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId } = resolvedParams;

    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.orderedLessonIds)) {
      return NextResponse.json(
        { error: 'orderedLessonIds array is required.' },
        { status: 400 }
      );
    }

    if (body.moduleId) {
      await reorderCourseLessons(courseId, body.moduleId, body.orderedLessonIds);
    } else {
      await reorderCoursePlaylist(courseId, body.orderedLessonIds);
    }

    try {
      const course = await getCourseById(courseId);
      if (course?.slug) {
        revalidatePath(`/courses/${course.slug}`);
      }
      revalidatePath('/courses');
      revalidatePath('/admin/courses');
    } catch (e) {
      // Revalidation in request context
    }

    return NextResponse.json({ success: true, message: 'Lessons reordered successfully.' });
  } catch (error) {
    console.error('Lesson reorder error:', error);
    return NextResponse.json({ error: error.message || 'Failed to reorder lessons.' }, { status: 400 });
  }
}
