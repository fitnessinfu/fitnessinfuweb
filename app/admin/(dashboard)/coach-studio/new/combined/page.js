import { requireAdminSession } from '@/lib/adminAuth';
import SessionEditorClient from '@/components/admin/coach-studio/SessionEditorClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Combined Session Planner | Coach Studio | Fitnessinfu',
};

export default async function NewCombinedSessionPage() {
  const admin = await requireAdminSession('/admin/coach-studio/new/combined');

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Combined Session Planner</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Reorderable S&amp;C, Football Drill &amp; Small-Sided Game sections in one structured session
          </p>
        </div>
      </header>

      <SessionEditorClient
        mode="create"
        sessionType="combined"
        coachName={admin?.name || ''}
      />
    </>
  );
}
