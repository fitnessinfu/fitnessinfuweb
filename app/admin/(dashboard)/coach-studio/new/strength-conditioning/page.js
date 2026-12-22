import { requireAdminSession } from '@/lib/adminAuth';
import SessionEditorClient from '@/components/admin/coach-studio/SessionEditorClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Strength & Conditioning Planner | Coach Studio | Fitnessinfu',
};

export default async function NewStrengthConditioningPage() {
  const admin = await requireAdminSession('/admin/coach-studio/new/strength-conditioning');

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Strength &amp; Conditioning Planner</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Readiness check-in, 6 training blocks, flexible reps &amp; separate Exercise/Session RPE
          </p>
        </div>
      </header>

      <SessionEditorClient
        mode="create"
        sessionType="strength_conditioning"
        coachName={admin?.name || ''}
      />
    </>
  );
}
