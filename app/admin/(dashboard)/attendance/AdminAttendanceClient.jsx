'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AdminAttendanceClient({
  initialRecords = [],
  initialPagination = {},
  initialStats = {},
  initialFilters = {},
}) {
  const [records, setRecords] = useState(initialRecords);
  const [pagination, setPagination] = useState(initialPagination);
  const [stats, setStats] = useState(initialStats);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);

  const fetchAttendance = async (newFilters = filters, newPage = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (newFilters.search) params.set('search', newFilters.search);
      if (newFilters.fromDate) params.set('fromDate', newFilters.fromDate);
      if (newFilters.toDate) params.set('toDate', newFilters.toDate);
      params.set('page', newPage.toString());

      const res = await fetch(`/api/admin/attendance?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setRecords(data.records);
        setPagination(data.pagination);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to filter attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    fetchAttendance(updated, 1);
  };

  const handleClearFilters = () => {
    const empty = { search: '', fromDate: '', toDate: '' };
    setFilters(empty);
    fetchAttendance(empty, 1);
  };

  // Build CSV export link with current filters
  const exportUrl = () => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.fromDate) params.set('fromDate', filters.fromDate);
    if (filters.toDate) params.set('toDate', filters.toDate);
    return `/api/admin/attendance/export?${params.toString()}`;
  };

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Attendance &amp; Check-In Hub</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Monitor daily athlete consistency across all training routines (Asia/Kolkata).
          </p>
        </div>

        <div className="admin-topbar-actions">
          <a href={exportUrl()} download className="btn-admin-primary btn-admin-sm">
            📥 Export Attendance (CSV)
          </a>
        </div>
      </header>

      <div className="admin-content">
        {/* Aggregate Stats Row */}
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <span className="stat-icon">🔥</span>
            <div className="stat-value">{stats.todayCount || 0}</div>
            <div className="stat-label">Checked In Today</div>
            <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '6px' }}>
              Date: {stats.todayDate || 'Today'}
            </div>
          </div>

          <div className="admin-stat-card">
            <span className="stat-icon">📅</span>
            <div className="stat-value">{stats.monthCount || 0}</div>
            <div className="stat-label">This Month&apos;s Check-Ins</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: '6px' }}>
              Month: {stats.currentMonth || 'Current'}
            </div>
          </div>

          <div className="admin-stat-card">
            <span className="stat-icon">👥</span>
            <div className="stat-value">{stats.activeAthletesThisMonth || 0}</div>
            <div className="stat-label">Unique Active Athletes</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: '6px' }}>
              Logged attendance this month
            </div>
          </div>

          <div className="admin-stat-card">
            <span className="stat-icon">📈</span>
            <div className="stat-value">{stats.totalCount || 0}</div>
            <div className="stat-label">All-Time Check-Ins</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: '6px' }}>
              Total database records
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="admin-toolbar">
          <div className="admin-toolbar-group">
            <input
              type="text"
              placeholder="Search athlete name or email..."
              className="admin-input admin-search-input"
              value={filters.search || ''}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>From:</span>
              <input
                type="date"
                className="admin-input"
                value={filters.fromDate || ''}
                onChange={(e) => handleFilterChange('fromDate', e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>To:</span>
              <input
                type="date"
                className="admin-input"
                value={filters.toDate || ''}
                onChange={(e) => handleFilterChange('toDate', e.target.value)}
              />
            </div>

            {(filters.search || filters.fromDate || filters.toDate) && (
              <button onClick={handleClearFilters} className="btn-admin-secondary btn-admin-sm">
                Clear Filters
              </button>
            )}
          </div>

          <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
            Showing {records.length} of {pagination.total || 0} attendance records
          </div>
        </div>

        {/* Attendance Log Table */}
        <div className="admin-card" style={{ padding: 0 }}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Athlete Name &amp; Email</th>
                  <th>Attendance Date</th>
                  <th>Check-In Timestamp</th>
                  <th>Timezone</th>
                  <th style={{ textAlign: 'right' }}>Profile</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.5)' }}>
                      {loading ? 'Loading attendance logs...' : 'No attendance records match your filter criteria.'}
                    </td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r.id}>
                      {/* Athlete info */}
                      <td>
                        <Link href={`/admin/users/${r.userId}`} style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem' }}>
                          {r.userName}
                        </Link>
                        <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)' }}>{r.userEmail}</div>
                      </td>

                      {/* Attendance Date */}
                      <td>
                        <span
                          style={{
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            color: 'var(--orange, #f07c20)',
                            fontSize: '0.92rem',
                          }}
                        >
                          {r.attendanceDate}
                        </span>
                      </td>

                      {/* Timestamp */}
                      <td style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)' }}>
                        {r.createdAt ? new Date(r.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'N/A'}
                      </td>

                      {/* Timezone */}
                      <td style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
                        {r.timezone || 'Asia/Kolkata'}
                      </td>

                      {/* Action */}
                      <td style={{ textAlign: 'right' }}>
                        <Link href={`/admin/users/${r.userId}`} className="btn-admin-secondary btn-admin-sm">
                          View Athlete →
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="admin-pagination">
            <div>
              Page {pagination.page} of {pagination.totalPages}
            </div>
            <div className="admin-pagination-btns">
              <button
                className="btn-admin-secondary btn-admin-sm"
                disabled={pagination.page <= 1}
                onClick={() => fetchAttendance(filters, pagination.page - 1)}
              >
                Previous
              </button>
              <button
                className="btn-admin-secondary btn-admin-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchAttendance(filters, pagination.page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
