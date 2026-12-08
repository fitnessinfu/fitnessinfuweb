import { requireAdminSession } from '@/lib/adminAuth';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminAuthenticatedLayout({ children }) {
  const session = await requireAdminSession();

  return (
    <div className="admin-layout">
      <AdminSidebar admin={session} />
      <div className="admin-main">
        {children}
      </div>
    </div>
  );
}
