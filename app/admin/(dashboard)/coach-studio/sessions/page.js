import Link from 'next/link';
import { requireAdminSession } from '@/lib/adminAuth';
import { getCoachSessionsPaginated } from '@/models/CoachSession';
import SessionsTableClient from '@/components/admin/coach-studio/SessionsTableClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Session History | Coach Studio | Fitnessinfu',
};

export default async function CoachSessionHistoryPage() {
  const admin = await requireAdminSession('/admin/coach-studio/sessions');

  let data = { sessions: [], pagination: { page: 1, limit: 12, total: 0, totalPages: 1 } };
  try {
    data = await getCoachSessionsPaginated(
      { page: 1, limit: 12, sort: 'updatedAt', order: 'desc' },
      admin
    );
  } catch (err) {
    console.error('Coach Studio history load error:', err);
  }

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Session History</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Search, filter, sort, duplicate, export PDF, or manage saved coaching sessions
          </p>
        </div>
        <div className="admin-topbar-actions">
          <Link href="/admin/coach-studio/new" className="btn-admin-primary btn-admin-sm">
            + Create Session
          </Link>
        </div>
      </header>

      <div className="admin-content">
        <SessionsTableClient
          heading="All Coaching Sessions"
          initialSessions={data.sessions}
          initialPagination={data.pagination}
          defaultLimit={12}
          showSorting
        />
      </div>
    </>
  );
}
