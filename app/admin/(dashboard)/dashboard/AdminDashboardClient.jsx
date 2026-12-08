'use client';

import Link from 'next/link';

export default function AdminDashboardClient({ initialStats }) {
  const metrics = initialStats?.metrics || {
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    totalCourses: 0,
    publishedCourses: 0,
    freeCourses: 0,
    paidCourses: 0,
    totalEnrollments: 0,
    completedEnrollments: 0,
    todayAttendance: 0,
    totalLessons: 0,
    totalVideoAssets: 0,
  };

  const recentUsers = initialStats?.recentUsers || [];
  const recentAttendance = initialStats?.recentAttendance || [];
  const recentEnrollments = initialStats?.recentEnrollments || [];
  const recentCourses = initialStats?.recentCourses || [];

  return (
    <>
      {/* Top Header */}
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Platform Overview</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Real-time performance indicators and operational metrics.
          </p>
        </div>

        <div className="admin-topbar-actions">
          <Link href="/admin/courses/new" className="btn-admin-primary btn-admin-sm">
            + New Course
          </Link>
          <a
            href="/api/admin/attendance/export"
            download
            className="btn-admin-secondary btn-admin-sm"
          >
            📥 Export Attendance
          </a>
        </div>
      </header>

      <div className="admin-content">
        {/* Metric Cards Grid */}
        <div className="admin-stats-grid">
          {/* Total Athletes */}
          <div className="admin-stat-card">
            <span className="stat-icon">👥</span>
            <div className="stat-value">{metrics.totalUsers}</div>
            <div className="stat-label">Registered Athletes</div>
            <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '6px' }}>
              ● {metrics.activeUsers} active in last 30d
            </div>
          </div>

          {/* Today's Attendance */}
          <div className="admin-stat-card">
            <span className="stat-icon">📅</span>
            <div className="stat-value">{metrics.todayAttendance}</div>
            <div className="stat-label">Today&apos;s Attendance</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: '6px' }}>
              Asia/Kolkata timezone
            </div>
          </div>

          {/* Total Enrollments */}
          <div className="admin-stat-card">
            <span className="stat-icon">🎓</span>
            <div className="stat-value">{metrics.totalEnrollments}</div>
            <div className="stat-label">Total Enrollments</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: '6px' }}>
              {metrics.completedEnrollments} completed
            </div>
          </div>

          {/* Published Courses */}
          <div className="admin-stat-card">
            <span className="stat-icon">🏋️</span>
            <div className="stat-value">{metrics.publishedCourses}</div>
            <div className="stat-label">Published Courses</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: '6px' }}>
              {metrics.freeCourses} Free · {metrics.paidCourses} Paid
            </div>
          </div>

          {/* Lesson Records */}
          <div className="admin-stat-card">
            <span className="stat-icon">📖</span>
            <div className="stat-value">{metrics.totalLessons}</div>
            <div className="stat-label">Curriculum Lessons</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: '6px' }}>
              Across {metrics.totalCourses} total programs
            </div>
          </div>

          {/* Video Assets */}
          <div className="admin-stat-card">
            <span className="stat-icon">🎥</span>
            <div className="stat-value">{metrics.totalVideoAssets}</div>
            <div className="stat-label">Protected Video Assets</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: '6px' }}>
              Byte-range stream ready
            </div>
          </div>
        </div>

        {/* Quick Management Shortcuts */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '14px',
            marginBottom: '32px',
          }}
        >
          <Link
            href="/admin/courses"
            className="admin-card"
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              textDecoration: 'none',
              marginBottom: 0,
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>🏋️</span>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>Manage Courses</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--orange, #f07c20)' }}>Curriculum & pricing →</div>
            </div>
          </Link>

          <Link
            href="/admin/users"
            className="admin-card"
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              textDecoration: 'none',
              marginBottom: 0,
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>👥</span>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>Manage Athletes</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--orange, #f07c20)' }}>Profiles & status →</div>
            </div>
          </Link>

          <Link
            href="/admin/attendance"
            className="admin-card"
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              textDecoration: 'none',
              marginBottom: 0,
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>📅</span>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>Attendance Hub</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--orange, #f07c20)' }}>Daily logs & streaks →</div>
            </div>
          </Link>

          <Link
            href="/admin/activity"
            className="admin-card"
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              textDecoration: 'none',
              marginBottom: 0,
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>⚡</span>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>Audit Logs</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--orange, #f07c20)' }}>System events & history →</div>
            </div>
          </Link>
        </div>

        {/* 2-Column Live Feed Grid */}
        <div className="admin-grid-2">
          {/* Recent Registrations */}
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">
                <span>👤</span> Recent Registrations
              </h2>
              <Link href="/admin/users" className="btn-admin-secondary btn-admin-sm">
                View All
              </Link>
            </div>

            {recentUsers.length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>No athletes registered yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Athlete</th>
                      <th>Registered</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsers.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <Link href={`/admin/users/${u.id}`} style={{ fontWeight: 600, color: '#fff' }}>
                            {u.name}
                          </Link>
                          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{u.email}</div>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)' }}>
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                        </td>
                        <td>
                          <span className={`badge ${u.status === 'suspended' ? 'badge-suspended' : 'badge-active'}`}>
                            {u.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Enrollments */}
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">
                <span>🎓</span> Recent Enrollments
              </h2>
              <Link href="/admin/courses" className="btn-admin-secondary btn-admin-sm">
                Courses
              </Link>
            </div>

            {recentEnrollments.length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>No enrollments recorded yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Athlete</th>
                      <th>Program</th>
                      <th>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentEnrollments.map((e) => (
                      <tr key={e.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#fff' }}>{e.userName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{e.userEmail}</div>
                        </td>
                        <td style={{ fontWeight: 600 }}>{e.courseTitle}</td>
                        <td>
                          <span className={`badge ${e.accessType === 'paid' ? 'badge-paid' : 'badge-free'}`}>
                            {e.accessType}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Attendance */}
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">
                <span>📅</span> Recent Attendance
              </h2>
              <Link href="/admin/attendance" className="btn-admin-secondary btn-admin-sm">
                Full Log
              </Link>
            </div>

            {recentAttendance.length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>No attendance recorded recently.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Athlete</th>
                      <th>Date</th>
                      <th>Recorded At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAttendance.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#fff' }}>{a.userName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{a.userEmail}</div>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--orange, #f07c20)' }}>
                          {a.attendanceDate}
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
                          {a.createdAt ? new Date(a.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recently Updated Programs */}
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">
                <span>⚡</span> Recently Updated Programs
              </h2>
              <Link href="/admin/courses" className="btn-admin-secondary btn-admin-sm">
                Catalog
              </Link>
            </div>

            {recentCourses.length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>No programs found.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentCourses.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#fff' }}>{c.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>/{c.slug}</div>
                        </td>
                        <td>{c.priceFormatted || 'Free'}</td>
                        <td>
                          <span className={`badge ${c.published ? 'badge-published' : 'badge-draft'}`}>
                            {c.published ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td>
                          <Link href={`/admin/courses/${c.id}/edit`} className="btn-admin-secondary btn-admin-sm">
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
