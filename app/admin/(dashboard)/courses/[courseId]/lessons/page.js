import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCourseById } from '@/models/Course';
import { enrichCourseWithMedia } from '@/lib/mediaRegistry';
import CoursePlaylistManager from '@/components/admin/CoursePlaylistManager';
import CurriculumClient from './CurriculumClient';

export const metadata = {
  title: 'Manage Curriculum & Lessons | Fitnessinfu Admin',
  description: 'Manage course modules, video lessons, and curriculum ordering.',
};

export default async function CourseLessonsPage({ params }) {
  const resolvedParams = await params;
  const { courseId } = resolvedParams;

  const rawCourse = await getCourseById(courseId);
  if (!rawCourse) {
    notFound();
  }

  const course = enrichCourseWithMedia(rawCourse);

  return (
    <>
      <header className="admin-topbar">
        <div>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>
            <Link href="/admin/courses" style={{ color: 'var(--orange, #f07c20)' }}>
              Courses
            </Link>{' '}
            / Curriculum / {course.title}
          </div>
          <h1 className="admin-topbar-title">Curriculum &amp; Video Management</h1>
        </div>

        <div className="admin-topbar-actions">
          <Link
            href={`/admin/courses/${course.id}/edit`}
            className="btn-admin-secondary btn-admin-sm"
          >
            ← Course Details
          </Link>
          <Link
            href={`/courses/${course.slug}`}
            target="_blank"
            className="btn-admin-secondary btn-admin-sm"
          >
            ↗ Student Player
          </Link>
        </div>
      </header>

      <div className="admin-content">
        <CoursePlaylistManager
          courseId={course.id}
          courseSlug={course.slug}
          courseTitle={course.title}
          initialModules={course.modules || []}
        />
        <div style={{ marginTop: '36px' }}>
          <CurriculumClient course={course} />
        </div>
      </div>
    </>
  );
}
