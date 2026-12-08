import { getPublishedCourses, INITIAL_COURSES } from '@/models/Course';
import { getAuthSession } from '@/lib/auth';
import CoursesClient from './CoursesClient';

export const metadata = {
  title: 'All Courses & Training Programs | Fitnessinfu Performance & Wellness',
  description:
    'Browse our comprehensive athletic development, movement, and wellness courses. Built on the FI7 7 Aspects of Training methodology.',
  keywords:
    'fitness courses Kerala, strength training, athletic development, movement quality, yoga recovery, mudgar Indian clubs',
};

export default async function CoursesPage() {
  let courses = [];
  let session = null;

  try {
    session = await getAuthSession();
  } catch (err) {
    // Session check error handling
  }

  try {
    courses = await getPublishedCourses();
    // If DB is empty, use initial courses
    if (!courses || courses.length === 0) {
      courses = INITIAL_COURSES.map((c, i) => ({ ...c, id: `course-${i}`, _id: `course-${i}` }));
    }
  } catch (dbErr) {
    // If DB is not yet running or configured, display initial sample catalog gracefully
    courses = INITIAL_COURSES.map((c, i) => ({ ...c, id: `course-${i}`, _id: `course-${i}` }));
  }

  return (
    <main className="courses-page">
      <CoursesClient
        initialCourses={courses}
        isAuthenticated={Boolean(session && session.id)}
      />
    </main>
  );
}
