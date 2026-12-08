import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getAuthSession } from '@/lib/auth';
import { getUserEnrollments } from '@/models/Enrollment';
import { getPublishedCourses, INITIAL_COURSES } from '@/models/Course';
import { getUserProgressionOverview } from '@/models/LessonProgress';
import MyCoursesSection from '@/components/dashboard/MyCoursesSection';

export const metadata = {
  title: 'My Courses & Enrolled Programs | Fitnessinfu Performance & Wellness',
  description: 'Manage your active training syllabi, progress tracking, and locked course access.',
};

export default async function MyCoursesPage() {
  const session = await getAuthSession();

  if (!session || !session.id) {
    redirect('/user/login?redirect=/user/my-courses');
  }

  let enrollments = [];
  let allCourses = [];
  let progression = null;

  try {
    enrollments = await getUserEnrollments(session.id);
  } catch (err) {
    console.error('Error fetching user enrollments:', err);
  }

  try {
    allCourses = await getPublishedCourses();
    if (!allCourses || allCourses.length === 0) {
      allCourses = INITIAL_COURSES.map((c, i) => ({ ...c, id: `course-${i}`, _id: `course-${i}` }));
    }
  } catch (err) {
    console.error('Error fetching courses:', err);
    allCourses = INITIAL_COURSES.map((c, i) => ({ ...c, id: `course-${i}`, _id: `course-${i}` }));
  }

  try {
    progression = await getUserProgressionOverview(session.id);
  } catch (err) {
    console.error('Error fetching progression overview:', err);
  }

  const progressionMap = {};
  if (progression && progression.courses) {
    progression.courses.forEach((item) => {
      if (item.courseId) progressionMap[item.courseId] = item;
      if (item.slug) progressionMap[item.slug] = item;
    });
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">
        {/* Breadcrumb & Navigation */}
        <div style={{ marginBottom: '24px', fontSize: '0.82rem', color: 'var(--text-dim)' }}>
          <Link href="/" className="auth-link">Home</Link> /{' '}
          <Link href="/user/dashboard" className="auth-link">Dashboard</Link> /{' '}
          <span style={{ color: '#fff' }}>My Courses</span>
        </div>

        <div className="dashboard-topbar">
          <div>
            <div className="tag">Enrolled &amp; Catalog Syllabi</div>
            <h1 className="section-title">
              My Training <span className="accent">Courses</span>
            </h1>
            <p className="section-sub">
              Access your authorized curriculum, track completion rates, and explore locked performance courses.
            </p>
          </div>

          <div className="dashboard-actions-header">
            <Link href="/courses" className="btn-dashboard-secondary">
              + Browse Catalog
            </Link>
            <Link href="/user/dashboard" className="btn-dashboard-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Upgraded MyCoursesSection with Tabs, 50% opacity locked card overlays, and continue learning buttons */}
        <MyCoursesSection
          allCourses={allCourses}
          enrollments={enrollments}
          progressionMap={progressionMap}
        />
      </div>
    </main>
  );
}
