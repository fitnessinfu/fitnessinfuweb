import { getActivityLogsPaginated } from '@/models/ActivityLog';
import AdminActivityClient from './AdminActivityClient';

export const metadata = {
  title: 'Activity & Audit Logs | Fitnessinfu Admin',
  description: 'Real-time platform activity feed, authentication history, and administrative audit trail.',
};

export default async function AdminActivityPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const type = resolvedParams?.type || 'all';
  const page = parseInt(resolvedParams?.page, 10) || 1;

  let data = { logs: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 1 } };
  try {
    data = await getActivityLogsPaginated({ type, page, limit: 20 });
  } catch (err) {
    console.error('Error fetching activity logs:', err);
  }

  return (
    <AdminActivityClient
      initialLogs={data.logs}
      initialPagination={data.pagination}
      initialType={type}
    />
  );
}
