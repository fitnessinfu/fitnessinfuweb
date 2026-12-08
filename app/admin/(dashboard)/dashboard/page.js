import { getAdminDashboardStats } from '@/models/AdminStats';
import AdminDashboardClient from './AdminDashboardClient';

export const metadata = {
  title: 'Admin Dashboard | Fitnessinfu Performance & Wellness',
  description: 'Live overview of athletes, training programs, attendance, and enrollments.',
};

export default async function AdminDashboardPage() {
  let stats = null;
  try {
    stats = await getAdminDashboardStats();
  } catch (err) {
    console.error('Error fetching admin dashboard stats:', err);
  }

  return <AdminDashboardClient initialStats={stats} />;
}
