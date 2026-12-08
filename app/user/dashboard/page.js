import { redirect } from 'next/navigation';
import { getAuthSession } from '@/lib/auth';
import { getUserEnrollments } from '@/models/Enrollment';
import { getPublishedCourses, INITIAL_COURSES } from '@/models/Course';
import { getUserAttendanceStats } from '@/models/Attendance';
import { getUserProgressionOverview } from '@/models/LessonProgress';
import DashboardClient from './DashboardClient';

export const metadata = {
  title: 'Athlete Dashboard | Fitnessinfu Performance & Wellness',
  description: 'Manage your enrolled training courses, track workout progress, daily attendance, and curriculum progression.',
};

export default async function DashboardPage() {
  const session = await getAuthSession();

  if (!session || !session.id) {
    redirect('/user/login?redirect=/user/dashboard');
  }

  let enrollments = [];
  let allCourses = [];
  let attendanceStats = null;
  let progression = null;

  try {
    enrollments = await getUserEnrollments(session.id);
  } catch (err) {
    console.error('Error fetching enrollments for dashboard:', err);
  }

  try {
    allCourses = await getPublishedCourses();
    if (!allCourses || allCourses.length === 0) {
      allCourses = INITIAL_COURSES.map((c, i) => ({ ...c, id: `course-${i}`, _id: `course-${i}` }));
    }
  } catch (err) {
    console.error('Error fetching catalog courses for dashboard:', err);
    allCourses = INITIAL_COURSES.map((c, i) => ({ ...c, id: `course-${i}`, _id: `course-${i}` }));
  }

  try {
    attendanceStats = await getUserAttendanceStats(session.id);
  } catch (err) {
    console.error('Error fetching attendance stats for dashboard:', err);
  }

  try {
    progression = await getUserProgressionOverview(session.id);
  } catch (err) {
    console.error('Error fetching progression overview for dashboard:', err);
  }

  return (
    <main className="dashboard-page">
      <DashboardClient
        user={session}
        enrollments={enrollments}
        allCourses={allCourses}
        attendanceStats={attendanceStats || {}}
        progression={progression || {}}
      />
    </main>
  );
}
