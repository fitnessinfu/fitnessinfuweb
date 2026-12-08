import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCourseById } from '@/models/Course';
import { enrichCourseWithMedia } from '@/lib/mediaRegistry';
import CourseForm from '@/components/admin/CourseForm';

export const metadata = {
  title: 'Edit Course | Fitnessinfu Admin',
  description: 'Modify training program metadata, pricing, and objectives.',
};

export default async function EditCoursePage({ params }) {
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
            / Edit / {course.title}
          </div>
          <h1 className="admin-topbar-title">Edit Course Details</h1>
        </div>

        <div className="admin-topbar-actions">
          <Link
            href={`/admin/courses/${course.id}/lessons`}
            className="btn-admin-secondary btn-admin-sm"
          >
            Manage Curriculum &amp; Videos →
          </Link>
        </div>
      </header>

      <div className="admin-content">
        <CourseForm initialData={course} isEdit={true} />
      </div>
    </>
  );
}
