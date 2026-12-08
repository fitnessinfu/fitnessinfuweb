import CourseForm from '@/components/admin/CourseForm';
import Link from 'next/link';

export const metadata = {
  title: 'Add New Course | Fitnessinfu Admin',
  description: 'Create a new training program in the Fitnessinfu course catalog.',
};

export default function NewCoursePage() {
  return (
    <>
      <header className="admin-topbar">
        <div>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>
            <Link href="/admin/courses" style={{ color: 'var(--orange, #f07c20)' }}>
              Courses
            </Link>{' '}
            / New Program
          </div>
          <h1 className="admin-topbar-title">Add New Course</h1>
        </div>
      </header>

      <div className="admin-content">
        <CourseForm isEdit={false} />
      </div>
    </>
  );
}
