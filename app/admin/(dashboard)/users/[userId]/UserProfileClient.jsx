'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function UserProfileClient({ initialProfile }) {
  const [profile, setProfile] = useState(initialProfile);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const { user, enrollments = [], attendance = {} } = profile;

  const handleToggleStatus = async () => {
    setLoading(true);
    const targetStatus = user.status === 'suspended' ? 'active' : 'suspended';

    try {
      const res = await fetch(`/api/admin/users/${user.id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus, reason }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update user status.');

      setProfile((prev) => ({
        ...prev,
        user: { ...prev.user, status: targetStatus },
      }));
      setStatusModalOpen(false);
      setReason('');
    } catch (err) {
      alert(err.message || 'Error updating status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '1000px' }}>
      {/* Profile Overview Card */}
      <div
        className="admin-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(240, 124, 32, 0.2)',
              border: '2px solid var(--orange, #f07c20)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
            }}
          >
            👤
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '2rem', color: '#fff', margin: 0 }}>
                {user.name}
              </h2>
              <span className={`badge ${user.status === 'suspended' ? 'badge-suspended' : 'badge-active'}`}>
                {user.status === 'suspended' ? 'SUSPENDED' : 'ACTIVE'}
              </span>
            </div>
            <div style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>
              {user.email} · Role: <span style={{ textTransform: 'uppercase', color: 'var(--orange, #f07c20)' }}>{user.role}</span>
            </div>
          </div>
        </div>

        <div>
          <button
            onClick={() => setStatusModalOpen(true)}
            className={user.status === 'suspended' ? 'btn-admin-primary' : 'btn-admin-danger'}
            style={user.status === 'suspended' ? { background: '#10b981' } : {}}
          >
            {user.status === 'suspended' ? 'Reactivate Account' : 'Suspend Account'}
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span className="stat-icon">🎓</span>
          <div className="stat-value">{enrollments.length}</div>
          <div className="stat-label">Enrolled Programs</div>
        </div>

        <div className="admin-stat-card">
          <span className="stat-icon">📅</span>
          <div className="stat-value">{attendance.totalDays || 0}</div>
          <div className="stat-label">Total Days Attended</div>
        </div>

        <div className="admin-stat-card">
          <span className="stat-icon">⏱</span>
          <div className="stat-value" style={{ fontSize: '1.4rem', paddingTop: '10px' }}>
            {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : 'N/A'}
          </div>
          <div className="stat-label">Joined Platform</div>
        </div>

        <div className="admin-stat-card">
          <span className="stat-icon">⚡</span>
          <div className="stat-value" style={{ fontSize: '1.4rem', paddingTop: '10px' }}>
            {user.lastActivityAt ? new Date(user.lastActivityAt).toLocaleDateString('en-IN') : 'N/A'}
          </div>
          <div className="stat-label">Last Activity</div>
        </div>
      </div>

      {/* Enrolled Courses & Progress */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="admin-card-title">Enrolled Programs &amp; Curriculum Progression</h3>
        </div>

        {enrollments.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', padding: '10px 0' }}>
            Athlete is not currently enrolled in any training courses.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Course Title</th>
                  <th>Type</th>
                  <th>Enrolled On</th>
                  <th>Progress</th>
                  <th>Completed Lessons</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#fff' }}>{e.courseTitle}</div>
                      <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>/{e.courseSlug}</div>
                    </td>
                    <td>
                      <span className={`badge ${e.accessType === 'paid' ? 'badge-paid' : 'badge-free'}`}>
                        {e.accessType}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>
                      {e.enrolledAt ? new Date(e.enrolledAt).toLocaleDateString('en-IN') : 'N/A'}
                    </td>
                    <td style={{ minWidth: '160px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            flex: 1,
                            height: '8px',
                            background: 'rgba(255,255,255,0.1)',
                            borderRadius: '4px',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${e.progressPercent || 0}%`,
                              height: '100%',
                              background: 'var(--orange, #f07c20)',
                              borderRadius: '4px',
                            }}
                          />
                        </div>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>
                          {e.progressPercent || 0}%
                        </span>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>
                      {e.completedLessons} / {e.totalLessons} lessons
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link
                        href={`/courses/${e.courseSlug}`}
                        target="_blank"
                        className="btn-admin-secondary btn-admin-sm"
                      >
                        ↗ Course Page
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attendance History */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h3 className="admin-card-title">Attendance History (Asia/Kolkata)</h3>
        </div>

        {(!attendance.recent || attendance.recent.length === 0) ? (
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', padding: '10px 0' }}>
            No attendance records recorded for this athlete.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date (YYYY-MM-DD)</th>
                  <th>Timestamp</th>
                  <th>Timezone</th>
                </tr>
              </thead>
              <tbody>
                {attendance.recent.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--orange, #f07c20)' }}>
                      {a.attendanceDate}
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)' }}>
                      {a.createdAt ? new Date(a.createdAt).toLocaleString('en-IN') : 'N/A'}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Asia/Kolkata</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Status Modal */}
      {statusModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content">
            <div className="admin-modal-header">
              <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.5rem', color: '#fff' }}>
                {user.status === 'suspended' ? 'Reactivate Athlete Account' : 'Suspend Athlete Account'}
              </h2>
              <button className="admin-modal-close" onClick={() => setStatusModalOpen(false)}>
                ×
              </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <p style={{ color: '#fff', fontSize: '0.92rem', marginBottom: '8px' }}>
                Athlete: <strong>{user.name}</strong> ({user.email})
              </p>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>
                {user.status === 'suspended'
                  ? 'Reactivating will restore course access and enable normal athlete sign-in.'
                  : 'Suspending will prevent user sign in while keeping their progress and enrollments intact.'}
              </p>
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Administrative Reason</label>
              <textarea
                className="admin-textarea"
                style={{ width: '100%' }}
                rows={3}
                placeholder="Compliance reason note for audit logging..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn-admin-secondary" onClick={() => setStatusModalOpen(false)} disabled={loading}>
                Cancel
              </button>
              <button
                className={user.status === 'suspended' ? 'btn-admin-primary' : 'btn-admin-danger'}
                onClick={handleToggleStatus}
                disabled={loading}
              >
                {loading
                  ? 'Saving...'
                  : user.status === 'suspended'
                  ? 'Confirm Reactivation'
                  : 'Confirm Suspension'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
