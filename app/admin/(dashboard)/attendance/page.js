import { getAttendancePaginated, getAttendanceSummaryStats } from '@/models/Attendance';
import AdminAttendanceClient from './AdminAttendanceClient';

export const metadata = {
  title: 'Attendance Management | Fitnessinfu Admin',
  description: 'Monitor daily attendance check-ins, monthly rates, and athlete consistency.',
};

export default async function AdminAttendancePage({ searchParams }) {
  const resolvedParams = await searchParams;
  const fromDate = resolvedParams?.fromDate || '';
  const toDate = resolvedParams?.toDate || '';
  const search = resolvedParams?.search || '';
  const page = parseInt(resolvedParams?.page, 10) || 1;

  let data = { records: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 1 } };
  let stats = { todayCount: 0, monthCount: 0, totalCount: 0, activeAthletesThisMonth: 0 };

  try {
    const [pRes, sRes] = await Promise.all([
      getAttendancePaginated({ fromDate, toDate, search, page, limit: 20 }),
      getAttendanceSummaryStats(),
    ]);
    data = pRes;
    stats = sRes;
  } catch (err) {
    console.error('Error fetching admin attendance:', err);
  }

  return (
    <AdminAttendanceClient
      initialRecords={data.records}
      initialPagination={data.pagination}
      initialStats={stats}
      initialFilters={{ fromDate, toDate, search }}
    />
  );
}
