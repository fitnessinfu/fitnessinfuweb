import { requireAdminSession } from '@/lib/adminAuth';
import SessionEditorClient from '@/components/admin/coach-studio/SessionEditorClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Football Planner | Coach Studio | Fitnessinfu',
};

export default async function NewFootballSessionPage() {
  const admin = await requireAdminSession('/admin/coach-studio/new/football');

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Football Session Planner</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Dynamic drill builder with expandable coaching groups, progressions &amp; safety notes
          </p>
        </div>
      </header>

      <SessionEditorClient
        mode="create"
        sessionType="football"
        coachName={admin?.name || ''}
      />
    </>
  );
}
