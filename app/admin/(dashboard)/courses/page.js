import { getAllAdminCourses } from '@/models/Course';
import AdminCoursesClient from './AdminCoursesClient';

export const metadata = {
  title: 'Course Management | Fitnessinfu Admin',
  description: 'Manage fitness programs, curriculum lessons, and pricing.',
};

export default async function AdminCoursesPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const search = resolvedParams?.search || '';
  const category = resolvedParams?.category || 'all';
  const accessType = resolvedParams?.accessType || 'all';
  const published = resolvedParams?.published || 'all';
  const page = parseInt(resolvedParams?.page, 10) || 1;

  let data = { courses: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } };
  try {
    data = await getAllAdminCourses({
      search,
      category,
      accessType,
      published,
      page,
      limit: 10,
    });
  } catch (err) {
    console.error('Error loading admin courses:', err);
  }

  return (
    <AdminCoursesClient
      initialCourses={data.courses}
      initialPagination={data.pagination}
      initialFilters={{ search, category, accessType, published }}
    />
  );
}
