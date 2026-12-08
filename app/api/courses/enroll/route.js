import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { enrollUserInFreeCourse } from '@/models/Enrollment';
import { getCourseBySlug, getCourseById } from '@/models/Course';
import { logActivity } from '@/models/ActivityLog';

export async function POST(request) {
  try {
    const session = await getAuthSession();
    if (!session || !session.id) {
      return NextResponse.json(
        { error: 'You must be logged in to enroll in a course.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || (!body.courseId && !body.courseSlug)) {
      return NextResponse.json(
        { error: 'Course identifier is required.' },
        { status: 400 }
      );
    }

    // Look up course to verify its access type
    const course = body.courseId
      ? await getCourseById(body.courseId)
      : await getCourseBySlug(body.courseSlug);

    if (!course) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    if (course.accessType !== 'free') {
      return NextResponse.json(
        {
          error:
            'This is a paid program. Online payment processing is launching soon. Please contact coaching staff directly to reserve your slot.',
          paidRequired: true,
        },
        { status: 403 }
      );
    }

    const result = await enrollUserInFreeCourse({
      userId: session.id,
      courseId: course.id,
      courseSlug: course.slug,
    });

    if (!result.alreadyEnrolled) {
      await logActivity({
        type: 'course:enroll',
        actorId: session.id,
        actorEmail: session.email,
        targetType: 'course',
        targetId: course.id,
        targetTitle: course.title,
        details: `Athlete enrolled in free course "${course.title}".`,
      });
    }

    return NextResponse.json({
      success: true,
      message: result.alreadyEnrolled
        ? 'You are already enrolled in this course.'
        : 'Successfully enrolled in course!',
      alreadyEnrolled: result.alreadyEnrolled,
      course: {
        title: course.title,
        slug: course.slug,
      },
    });
  } catch (error) {
    console.error('Course enrollment error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to enroll in course. Please try again.' },
      { status: 500 }
    );
  }
}
