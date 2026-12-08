'use client';

import { useState } from 'react';

const EVENT_TYPES = [
  { value: 'all', label: 'All Platform Events' },
  { value: 'admin', label: 'Admin Actions' },
  { value: 'auth', label: 'Authentication' },
  { value: 'course', label: 'Courses & Enrollments' },
  { value: 'lesson', label: 'Curriculum & Lessons' },
  { value: 'attendance', label: 'Attendance' },
];

export default function AdminActivityClient({ initialLogs = [], initialPagination = {}, initialType = 'all' }) {
  const [logs, setLogs] = useState(initialLogs);
  const [pagination, setPagination] = useState(initialPagination);
  const [selectedType, setSelectedType] = useState(initialType);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async (type = selectedType, page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (type && type !== 'all') params.set('type', type);
      params.set('page', page.toString());

      const res = await fetch(`/api/admin/activity?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs);
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error('Failed to filter activity logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTypeChange = (type) => {
    setSelectedType(type);
    fetchLogs(type, 1);
  };

  const formatBadge = (type) => {
    if (type.startsWith('admin:')) {
      return <span className="badge badge-paid">{type}</span>;
    }
    if (type.startsWith('auth:')) {
      return <span className="badge badge-published">{type}</span>;
    }
    if (type.startsWith('course:') || type.startsWith('lesson:')) {
      return <span className="badge badge-free">{type}</span>;
    }
    return <span className="badge badge-draft">{type}</span>;
  };

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Platform Activity &amp; Audit Trail</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Chronological audit feed for logins, enrollments, course modifications, and security actions.
          </p>
        </div>

        <div className="admin-topbar-actions">
          <button
            onClick={() => fetchLogs(selectedType, pagination.page || 1)}
            className="btn-admin-secondary btn-admin-sm"
          >
            ↻ Refresh Feed
          </button>
        </div>
      </header>

      <div className="admin-content">
        {/* Filters Toolbar */}
        <div className="admin-toolbar">
          <div className="admin-toolbar-group">
            {EVENT_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => handleTypeChange(t.value)}
                className={`btn-admin-sm ${selectedType === t.value ? 'btn-admin-primary' : 'btn-admin-secondary'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
            Showing {logs.length} of {pagination.total || 0} events
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="admin-card" style={{ padding: 0 }}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Event Type</th>
                  <th>Actor</th>
                  <th>Target / Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.5)' }}>
                      {loading ? 'Retrieving audit logs...' : 'No activity records found for this category.'}
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id}>
                      {/* Timestamp */}
                      <td style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap' }}>
                        {log.createdAt ? new Date(log.createdAt).toLocaleString('en-IN') : 'N/A'}
                      </td>

                      {/* Event Type */}
                      <td>{formatBadge(log.type)}</td>

                      {/* Actor */}
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>
                          {log.actorEmail}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--orange, #f07c20)', textTransform: 'uppercase' }}>
                          {log.actorRole}
                        </div>
                      </td>

                      {/* Target / Details */}
                      <td>
                        <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.88rem' }}>
                          {log.details || log.targetTitle || 'No additional details'}
                        </div>
                        {log.ip && (
                          <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>
                            IP: {log.ip}
                          </div>
                        )}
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
                onClick={() => fetchLogs(selectedType, pagination.page - 1)}
              >
                Previous
              </button>
              <button
                className="btn-admin-secondary btn-admin-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchLogs(selectedType, pagination.page + 1)}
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
