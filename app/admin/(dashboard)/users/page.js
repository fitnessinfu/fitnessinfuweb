import { getUsersPaginated } from '@/models/User';
import AdminUsersClient from './AdminUsersClient';

export const metadata = {
  title: 'Athlete & User Management | Fitnessinfu Admin',
  description: 'Manage registered athletes, enrollments, attendance, and account access status.',
};

export default async function AdminUsersPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const search = resolvedParams?.search || '';
  const status = resolvedParams?.status || 'all';
  const page = parseInt(resolvedParams?.page, 10) || 1;

  let data = { users: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } };
  try {
    data = await getUsersPaginated({ search, status, page, limit: 10 });
  } catch (err) {
    console.error('Error loading admin users:', err);
  }

  return (
    <AdminUsersClient
      initialUsers={data.users}
      initialPagination={data.pagination}
      initialFilters={{ search, status }}
    />
  );
}
