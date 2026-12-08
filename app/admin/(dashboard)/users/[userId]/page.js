import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getUserDetailedProfile } from '@/models/User';
import UserProfileClient from './UserProfileClient';

export const metadata = {
  title: 'Athlete Profile | Fitnessinfu Admin',
  description: 'Detailed athlete performance, course progression, and attendance breakdown.',
};

export default async function AdminUserProfilePage({ params }) {
  const resolvedParams = await params;
  const { userId } = resolvedParams;

  const profile = await getUserDetailedProfile(userId);
  if (!profile || !profile.user) {
    notFound();
  }

  return (
    <>
      <header className="admin-topbar">
        <div>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>
            <Link href="/admin/users" style={{ color: 'var(--orange, #f07c20)' }}>
              Athletes
            </Link>{' '}
            / {profile.user.name}
          </div>
          <h1 className="admin-topbar-title">{profile.user.name}</h1>
        </div>

        <div className="admin-topbar-actions">
          <Link href="/admin/users" className="btn-admin-secondary btn-admin-sm">
            ← Back to Directory
          </Link>
        </div>
      </header>

      <div className="admin-content">
        <UserProfileClient initialProfile={profile} />
      </div>
    </>
  );
}
