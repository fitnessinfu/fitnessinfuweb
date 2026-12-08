import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/adminAuth';
import AdminLoginClient from './AdminLoginClient';

export const metadata = {
  title: 'Admin Login | Fitnessinfu Performance & Wellness',
  description: 'Sign in to the Fitnessinfu administrative control panel.',
};

export default async function AdminLoginPage({ searchParams }) {
  const session = await getAdminSession();
  const resolvedSearchParams = await searchParams;
  const redirectTarget = resolvedSearchParams?.redirect || '/admin/dashboard';

  if (session && session.role === 'admin') {
    redirect(redirectTarget);
  }

  return <AdminLoginClient redirectTarget={redirectTarget} />;
}
