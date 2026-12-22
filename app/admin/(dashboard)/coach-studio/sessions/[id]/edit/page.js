import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdminSession } from '@/lib/adminAuth';
import { getCoachSessionById, isValidObjectId } from '@/models/CoachSession';
import { getSessionTypeMeta } from '@/lib/coach-studio/helpers';
import SessionEditorClient from '@/components/admin/coach-studio/SessionEditorClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Edit Session | Coach Studio | Fitnessinfu',
};

export default async function EditCoachSessionPage({ params }) {
  const { id } = await params;
  const admin = await requireAdminSession(`/admin/coach-studio/sessions/${id}/edit`);

  if (!isValidObjectId(id)) {
    notFound();
  }

  let session = null;
  let forbidden = false;
  try {
    session = await getCoachSessionById(id, admin);
  } catch (err) {
    if (err.statusCode === 403) forbidden = true;
    else console.error('Coach Studio edit load error:', err);
  }

  if (forbidden) {
    return (
      <div className="admin-content">
        <div className="admin-card" style={{ textAlign: 'center', padding: 48 }}>
          <h2 className="admin-card-title" style={{ justifyContent: 'center', marginBottom: 10 }}>
            Access Restricted
          </h2>
          <p className="cs-field-hint" style={{ marginBottom: 20 }}>
            You do not have permission to edit this coaching session.
          </p>
          <Link href="/admin/coach-studio" className="btn-admin-primary btn-admin-sm">
            Return to Coach Studio
          </Link>
        </div>
      </div>
    );
  }

  if (!session) {
    notFound();
  }

  const typeMeta = getSessionTypeMeta(session.sessionType);

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Edit {typeMeta.label}</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            {session.sessionName || 'Untitled Draft Session'} · Auto-saved to MongoDB
          </p>
        </div>
      </header>

      <SessionEditorClient
        mode="edit"
        sessionType={session.sessionType}
        initialSession={session}
        coachName={admin?.name || ''}
      />
    </>
  );
}
