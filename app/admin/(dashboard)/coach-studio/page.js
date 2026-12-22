import Link from 'next/link';
import { requireAdminSession } from '@/lib/adminAuth';
import { getCoachStudioStats, getCoachSessionsPaginated } from '@/models/CoachSession';
import CoachStudioOverviewClient from '@/components/admin/coach-studio/CoachStudioOverviewClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Coach Studio Overview | Fitnessinfu Admin Console',
};

export default async function CoachStudioPage() {
  const admin = await requireAdminSession('/admin/coach-studio');

  let stats = null;
  let sessionsData = { sessions: [], pagination: { page: 1, limit: 8, total: 0, totalPages: 1 } };

  try {
    [stats, sessionsData] = await Promise.all([
      getCoachStudioStats(admin),
      getCoachSessionsPaginated({ page: 1, limit: 8, sort: 'updatedAt', order: 'desc' }, admin),
    ]);
  } catch (err) {
    console.error('Coach Studio overview load error:', err);
  }

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Coach Studio</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Session planning, drill management &amp; branded PDF exports
          </p>
        </div>
        <div className="admin-topbar-actions">
          <Link href="/admin/coach-studio/sessions" className="btn-admin-secondary btn-admin-sm">
            Session History
          </Link>
          <Link href="/admin/coach-studio/new" className="btn-admin-primary btn-admin-sm">
            + Create Session
          </Link>
        </div>
      </header>

      <CoachStudioOverviewClient
        initialStats={stats}
        initialSessions={sessionsData.sessions}
        initialPagination={sessionsData.pagination}
      />
    </>
  );
}
