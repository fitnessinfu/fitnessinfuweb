import { notFound } from 'next/navigation';
import { getCourseBySlug, INITIAL_COURSES } from '@/models/Course';
import { getAuthSession } from '@/lib/auth';
import { isUserEnrolled } from '@/models/Enrollment';
import { getUserCourseLessonProgress } from '@/models/LessonProgress';
import { getLessonMediaMeta } from '@/lib/mediaRegistry';
import CourseDetailClient from './CourseDetailClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  let course = null;

  try {
    course = await getCourseBySlug(slug);
  } catch (err) {
    // DB offline fallback
  }

  if (!course) {
    course = INITIAL_COURSES.find((c) => c.slug === slug);
  }

  if (!course) {
    return { title: 'Course Not Found | Fitnessinfu' };
  }

  return {
    title: `${course.title} | Fitnessinfu Performance & Wellness`,
    description: course.description,
  };
}

export default async function CourseDetailPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  let course = null;
  let session = null;
  let enrolled = false;
  let completedLessons = [];

  try {
    session = await getAuthSession();
  } catch (err) {
    // Session check error handling
  }

  try {
    course = await getCourseBySlug(slug);
  } catch (err) {
    // Fallback if DB not configured yet
  }

  if (!course) {
    const fallbackCourse = INITIAL_COURSES.find((c) => c.slug === slug);
    if (fallbackCourse) {
      course = {
        ...fallbackCourse,
        id: fallbackCourse.slug,
        _id: fallbackCourse.slug,
      };
    }
  }

  if (!course) {
    notFound();
  }

  if (session && session.id) {
    try {
      enrolled = await isUserEnrolled(session.id, course.id || course._id);
      if (enrolled) {
        completedLessons = await getUserCourseLessonProgress(session.id, course.id || course._id);
      }
    } catch (err) {
      // Enrollment check fallback
    }
  }

  const lessonMediaMetaMap = {};
  if (course.modules) {
    for (const mod of course.modules) {
      if (mod.lessons) {
        for (const l of mod.lessons) {
          lessonMediaMetaMap[l.id] = getLessonMediaMeta(slug, l.id, l);
        }
      }
    }
  }

  return (
    <main className="course-detail-page">
      <CourseDetailClient
        course={course}
        isAuthenticated={Boolean(session && session.id)}
        isEnrolled={enrolled}
        user={session}
        initialCompletedLessons={completedLessons}
        lessonMediaMetaMap={lessonMediaMetaMap}
      />
    </main>
  );
}
