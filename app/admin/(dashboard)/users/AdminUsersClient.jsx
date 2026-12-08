'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AdminUsersClient({ initialUsers = [], initialPagination = {}, initialFilters = {} }) {
  const [users, setUsers] = useState(initialUsers);
  const [pagination, setPagination] = useState(initialPagination);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);

  // Status modal
  const [statusModal, setStatusModal] = useState({
    open: false,
    user: null,
    targetStatus: 'suspended',
    reason: '',
    loading: false,
  });

  const fetchUsers = async (newFilters = filters, newPage = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (newFilters.search) params.set('search', newFilters.search);
      if (newFilters.status && newFilters.status !== 'all') params.set('status', newFilters.status);
      params.set('page', newPage.toString());

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error('Failed to filter users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    fetchUsers(updated, 1);
  };

  const handleOpenStatusModal = (user, targetStatus) => {
    setStatusModal({
      open: true,
      user,
      targetStatus,
      reason: '',
      loading: false,
    });
  };

  const handleConfirmStatus = async () => {
    if (!statusModal.user) return;
    setStatusModal((prev) => ({ ...prev, loading: true }));

    try {
      const res = await fetch(`/api/admin/users/${statusModal.user.id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: statusModal.targetStatus,
          reason: statusModal.reason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update user status.');

      setStatusModal({ open: false, user: null, targetStatus: 'suspended', reason: '', loading: false });
      fetchUsers(filters, pagination.page || 1);
    } catch (err) {
      alert(err.message || 'Error updating status.');
      setStatusModal((prev) => ({ ...prev, loading: false }));
    }
  };

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Athletes &amp; User Directory</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Monitor accounts, course enrollments, attendance consistency, and access permissions.
          </p>
        </div>
      </header>

      <div className="admin-content">
        {/* Toolbar */}
        <div className="admin-toolbar">
          <div className="admin-toolbar-group">
            <input
              type="text"
              placeholder="Search by athlete name or email..."
              className="admin-input admin-search-input"
              value={filters.search || ''}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />

            <select
              className="admin-select"
              value={filters.status || 'all'}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="all">All Account Statuses</option>
              <option value="active">Active Athletes</option>
              <option value="suspended">Suspended Accounts</option>
            </select>
          </div>

          <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
            Showing {users.length} of {pagination.total || 0} registered users
          </div>
        </div>

        {/* Users Table */}
        <div className="admin-card" style={{ padding: 0 }}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Athlete Name &amp; Email</th>
                  <th>Registered</th>
                  <th>Programs</th>
                  <th>Attendance</th>
                  <th>Last Active</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.5)' }}>
                      {loading ? 'Searching users...' : 'No users match your search criteria.'}
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id}>
                      {/* Name & Email */}
                      <td>
                        <Link href={`/admin/users/${u.id}`} style={{ fontWeight: 600, color: '#fff', fontSize: '0.96rem' }}>
                          {u.name}
                        </Link>
                        <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)' }}>{u.email}</div>
                      </td>

                      {/* Registered */}
                      <td style={{ fontSize: '0.85rem' }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                      </td>

                      {/* Programs Enrolled */}
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--orange, #f07c20)' }}>
                          {u.enrollmentCount} {u.enrollmentCount === 1 ? 'course' : 'courses'}
                        </div>
                      </td>

                      {/* Attendance */}
                      <td style={{ fontSize: '0.85rem' }}>
                        <div>{u.attendanceCount} days logged</div>
                      </td>

                      {/* Last Active */}
                      <td style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)' }}>
                        {u.lastActivityAt ? new Date(u.lastActivityAt).toLocaleDateString('en-IN') : 'N/A'}
                      </td>

                      {/* Status */}
                      <td>
                        <span className={`badge ${u.status === 'suspended' ? 'badge-suspended' : 'badge-active'}`}>
                          {u.status === 'suspended' ? 'SUSPENDED' : 'ACTIVE'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                          <Link href={`/admin/users/${u.id}`} className="btn-admin-secondary btn-admin-sm">
                            View Profile
                          </Link>

                          {u.status === 'suspended' ? (
                            <button
                              onClick={() => handleOpenStatusModal(u, 'active')}
                              className="btn-admin-primary btn-admin-sm"
                              style={{ background: '#10b981' }}
                            >
                              Reactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => handleOpenStatusModal(u, 'suspended')}
                              className="btn-admin-danger btn-admin-sm"
                            >
                              Suspend
                            </button>
                          )}
                        </div>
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
                onClick={() => fetchUsers(filters, pagination.page - 1)}
              >
                Previous
              </button>
              <button
                className="btn-admin-secondary btn-admin-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchUsers(filters, pagination.page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Suspend / Reactivate Modal */}
      {statusModal.open && statusModal.user && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content">
            <div className="admin-modal-header">
              <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.5rem', color: '#fff' }}>
                {statusModal.targetStatus === 'suspended' ? 'Suspend Athlete Account' : 'Reactivate Athlete Account'}
              </h2>
              <button
                className="admin-modal-close"
                onClick={() => setStatusModal({ open: false, user: null, targetStatus: 'suspended', reason: '', loading: false })}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <p style={{ color: '#fff', fontSize: '0.95rem', marginBottom: '8px' }}>
                Athlete: <strong>{statusModal.user.name}</strong> ({statusModal.user.email})
              </p>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                {statusModal.targetStatus === 'suspended'
                  ? 'Suspending this account will block the athlete from signing in and accessing enrolled training programs. Existing progress and enrollment records will be securely preserved.'
                  : 'Reactivating this account will restore full athlete sign-in access and enrolled course permissions.'}
              </p>
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Administrative Reason / Notes</label>
              <textarea
                className="admin-textarea"
                style={{ width: '100%' }}
                rows={3}
                placeholder="Document reason for account modification for compliance audit logs."
                value={statusModal.reason}
                onChange={(e) => setStatusModal((p) => ({ ...p, reason: e.target.value }))}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                className="btn-admin-secondary"
                onClick={() => setStatusModal({ open: false, user: null, targetStatus: 'suspended', reason: '', loading: false })}
                disabled={statusModal.loading}
              >
                Cancel
              </button>
              <button
                className={statusModal.targetStatus === 'suspended' ? 'btn-admin-danger' : 'btn-admin-primary'}
                onClick={handleConfirmStatus}
                disabled={statusModal.loading}
              >
                {statusModal.loading
                  ? 'Saving...'
                  : statusModal.targetStatus === 'suspended'
                  ? 'Confirm Suspension'
                  : 'Reactivate Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
