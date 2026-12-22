import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdminSession } from '@/lib/adminAuth';
import { getCoachSessionById, isValidObjectId } from '@/models/CoachSession';
import SessionDetailClient from '@/components/admin/coach-studio/SessionDetailClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'View Session | Coach Studio | Fitnessinfu',
};

export default async function CoachSessionDetailPage({ params }) {
  const { id } = await params;
  const admin = await requireAdminSession(`/admin/coach-studio/sessions/${id}`);

  if (!isValidObjectId(id)) {
    notFound();
  }

  let session = null;
  let forbidden = false;
  try {
    session = await getCoachSessionById(id, admin);
  } catch (err) {
    if (err.statusCode === 403) forbidden = true;
    else console.error('Coach Studio detail load error:', err);
  }

  if (forbidden) {
    return (
      <div className="admin-content">
        <div className="admin-card" style={{ textAlign: 'center', padding: 48 }}>
          <h2 className="admin-card-title" style={{ justifyContent: 'center', marginBottom: 10 }}>
            Access Restricted
          </h2>
          <p className="cs-field-hint" style={{ marginBottom: 20 }}>
            You do not have permission to view this coaching session.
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

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Session Sheet</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            {session.sessionName || 'Untitled Coaching Session'}
          </p>
        </div>
        <div className="admin-topbar-actions">
          <Link
            href={`/admin/coach-studio/sessions/${session.id}/edit`}
            className="btn-admin-primary btn-admin-sm"
          >
            Edit Session
          </Link>
        </div>
      </header>

      <SessionDetailClient session={session} />
    </>
  );
}
