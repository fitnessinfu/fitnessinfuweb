'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Search,
  Eye,
  Pencil,
  Copy,
  FileText,
  Trash2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  SESSION_TYPE_LIST,
  SESSION_STATUS_LIST,
} from '@/lib/coach-studio/constants';
import {
  formatSessionDate,
  formatDateTime,
  getParticipantDisplay,
  getSessionTypeMeta,
  getSessionStatusMeta,
} from '@/lib/coach-studio/helpers';
import ConfirmDialog from './ConfirmDialog';
import DuplicateSessionModal from './DuplicateSessionModal';
import PdfPreviewModal from './PdfPreviewModal';

export default function SessionsTableClient({
  initialSessions = [],
  initialPagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
  defaultLimit = 10,
  showSorting = true,
  heading = 'Sessions',
  onDataChanged,
}) {
  const router = useRouter();
  const [sessions, setSessions] = useState(initialSessions);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    sessionType: 'all',
    status: 'all',
    dateFrom: '',
    dateTo: '',
    sort: 'updatedAt',
    order: 'desc',
  });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [dupTarget, setDupTarget] = useState(null);
  const [duplicating, setDuplicating] = useState(false);
  const [pdfTarget, setPdfTarget] = useState(null);

  const fetchSessions = useCallback(
    async (nextFilters, page = 1) => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (nextFilters.search) params.set('search', nextFilters.search);
        if (nextFilters.sessionType !== 'all') params.set('sessionType', nextFilters.sessionType);
        if (nextFilters.status !== 'all') params.set('status', nextFilters.status);
        if (nextFilters.dateFrom) params.set('dateFrom', nextFilters.dateFrom);
        if (nextFilters.dateTo) params.set('dateTo', nextFilters.dateTo);
        params.set('sort', nextFilters.sort || 'updatedAt');
        params.set('order', nextFilters.order || 'desc');
        params.set('page', String(page));
        params.set('limit', String(defaultLimit));

        const res = await fetch(`/api/admin/coach-studio/sessions?${params.toString()}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to load sessions.');
        }
        setSessions(data.sessions || []);
        setPagination(data.pagination || { page: 1, limit: defaultLimit, total: 0, totalPages: 1 });
      } catch (err) {
        setError(err.message || 'Unable to load sessions.');
      } finally {
        setLoading(false);
      }
    },
    [defaultLimit]
  );

  // Debounce search typing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        const next = { ...filters, search: searchInput };
        setFilters(next);
        fetchSessions(next, 1);
      }
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleFilterChange = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    fetchSessions(next, 1);
  };

  const handleResetFilters = () => {
    const clean = {
      search: '',
      sessionType: 'all',
      status: 'all',
      dateFrom: '',
      dateTo: '',
      sort: 'updatedAt',
      order: 'desc',
    };
    setSearchInput('');
    setFilters(clean);
    fetchSessions(clean, 1);
  };

  const handleDuplicateConfirm = async (overrides) => {
    if (!dupTarget) return;
    setDuplicating(true);
    try {
      const res = await fetch(`/api/admin/coach-studio/sessions/${dupTarget.id}/duplicate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(overrides),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to duplicate session.');
      }
      setDupTarget(null);
      toast.success('Session duplicated as Draft.');
      await fetchSessions(filters, 1);
      onDataChanged?.();
      router.push(`/admin/coach-studio/sessions/${data.session.id}/edit`);
    } catch (err) {
      toast.error(err.message || 'Failed to duplicate session.');
    } finally {
      setDuplicating(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/coach-studio/sessions/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete session.');
      }
      toast.success('Coaching session deleted.');
      setDeleteTarget(null);
      const nextPage =
        sessions.length === 1 && pagination.page > 1 ? pagination.page - 1 : pagination.page;
      await fetchSessions(filters, nextPage);
      onDataChanged?.();
    } catch (err) {
      toast.error(err.message || 'Failed to delete session.');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.sessionType !== 'all' ||
      filters.status !== 'all' ||
      filters.dateFrom ||
      filters.dateTo
  );

  return (
    <div className="admin-card">
      <div className="admin-card-header" style={{ flexWrap: 'wrap', gap: 12 }}>
        <h2 className="admin-card-title">
          {heading}
          <span
            className="cs-badge cs-status-draft"
            style={{ marginLeft: 6, fontSize: '0.72rem' }}
          >
            {pagination.total}
          </span>
        </h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              onClick={handleResetFilters}
            >
              <RotateCcw size={13} />
              Reset
            </button>
          )}
          <Link href="/admin/coach-studio/new" className="btn-admin-primary btn-admin-sm">
            <Plus size={14} />
            New Session
          </Link>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="admin-toolbar" style={{ marginBottom: 18 }}>
        <div className="admin-toolbar-group" style={{ flex: 1 }}>
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'rgba(255,255,255,0.45)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              className="admin-input"
              style={{ width: '100%', paddingLeft: 34 }}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search session, athlete, or team..."
              aria-label="Search coaching sessions"
            />
          </div>

          <select
            className="admin-select"
            value={filters.sessionType}
            onChange={(e) => handleFilterChange('sessionType', e.target.value)}
            aria-label="Filter by session type"
          >
            <option value="all">All Types</option>
            {SESSION_TYPE_LIST.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <select
            className="admin-select"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            {SESSION_STATUS_LIST.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="admin-input"
            value={filters.dateFrom}
            onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
            aria-label="Filter from date"
            title="From date"
          />

          <input
            type="date"
            className="admin-input"
            value={filters.dateTo}
            onChange={(e) => handleFilterChange('dateTo', e.target.value)}
            aria-label="Filter to date"
            title="To date"
          />

          {showSorting && (
            <select
              className="admin-select"
              value={`${filters.sort}:${filters.order}`}
              onChange={(e) => {
                const [sort, order] = e.target.value.split(':');
                const next = { ...filters, sort, order };
                setFilters(next);
                fetchSessions(next, 1);
              }}
              aria-label="Sort sessions"
            >
              <option value="updatedAt:desc">Recently Modified</option>
              <option value="sessionDate:desc">Session Date (Newest)</option>
              <option value="sessionDate:asc">Session Date (Oldest)</option>
              <option value="sessionName:asc">Name (A–Z)</option>
              <option value="status:asc">Status</option>
            </select>
          )}
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 6,
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#fca5a5',
            fontSize: '0.88rem',
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="cs-skeleton" style={{ height: 54 }} />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="cs-empty-state">
          <div className="cs-empty-title">
            {hasActiveFilters ? 'No matching sessions found' : 'No coaching sessions yet'}
          </div>
          <p style={{ fontSize: '0.88rem', marginBottom: 16 }}>
            {hasActiveFilters
              ? 'Try clearing your search or adjusting the date, type, or status filters.'
              : 'Create your first Strength & Conditioning, Football, or Combined session plan to get started.'}
          </p>
          {hasActiveFilters ? (
            <button type="button" className="btn-admin-secondary btn-admin-sm" onClick={handleResetFilters}>
              Clear Filters
            </button>
          ) : (
            <Link href="/admin/coach-studio/new" className="btn-admin-primary btn-admin-sm">
              <Plus size={14} />
              Create Your First Session
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="admin-table-wrap cs-desktop-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Session Name</th>
                  <th>Client / Team</th>
                  <th>Type</th>
                  <th>Session Date</th>
                  <th>Coach</th>
                  <th>Status</th>
                  <th>Last Modified</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => {
                  const typeMeta = getSessionTypeMeta(s.sessionType);
                  const statusMeta = getSessionStatusMeta(s.status);
                  const participant = getParticipantDisplay(s);
                  return (
                    <tr key={s.id}>
                      <td>
                        <Link
                          href={`/admin/coach-studio/sessions/${s.id}`}
                          style={{
                            color: '#ffffff',
                            fontWeight: 600,
                            textDecoration: 'none',
                          }}
                        >
                          {s.sessionName || 'Untitled Draft Session'}
                        </Link>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.48)', marginTop: 2 }}>
                          {s.exerciseCount > 0 ? `${s.exerciseCount} exercises` : ''}
                          {s.exerciseCount > 0 && s.drillCount > 0 ? ' · ' : ''}
                          {s.drillCount > 0 ? `${s.drillCount} drills` : ''}
                          {s.exerciseCount === 0 && s.drillCount === 0 ? 'Empty session' : ''}
                          {s.plannedDuration ? ` · ${s.plannedDuration}m` : ''}
                        </div>
                      </td>
                      <td>{participant}</td>
                      <td>
                        <span className={`cs-badge ${typeMeta.badgeClass}`}>
                          {typeMeta.shortLabel}
                        </span>
                      </td>
                      <td>{formatSessionDate(s.sessionDate)}</td>
                      <td>{s.coachName || 'Coach'}</td>
                      <td>
                        <span className={`cs-badge ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.62)' }}>
                        {formatDateTime(s.updatedAt)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="cs-row-actions">
                          <Link
                            href={`/admin/coach-studio/sessions/${s.id}`}
                            className="cs-icon-btn"
                            title="View Session"
                            aria-label="View Session"
                          >
                            <Eye size={14} />
                          </Link>
                          <Link
                            href={`/admin/coach-studio/sessions/${s.id}/edit`}
                            className="cs-icon-btn"
                            title="Edit Session"
                            aria-label="Edit Session"
                          >
                            <Pencil size={14} />
                          </Link>
                          <button
                            type="button"
                            className="cs-icon-btn"
                            onClick={() => setDupTarget(s)}
                            title="Duplicate Session"
                            aria-label="Duplicate Session"
                          >
                            <Copy size={14} />
                          </button>
                          <button
                            type="button"
                            className="cs-icon-btn"
                            onClick={() => setPdfTarget(s)}
                            title="Export / Preview PDF"
                            aria-label="Export PDF"
                          >
                            <FileText size={14} />
                          </button>
                          <button
                            type="button"
                            className="cs-icon-btn cs-icon-btn-danger"
                            onClick={() => setDeleteTarget(s)}
                            title="Delete Session"
                            aria-label="Delete Session"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="cs-mobile-cards">
            {sessions.map((s) => {
              const typeMeta = getSessionTypeMeta(s.sessionType);
              const statusMeta = getSessionStatusMeta(s.status);
              const participant = getParticipantDisplay(s);
              return (
                <div key={s.id} className="cs-mobile-session-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <Link
                      href={`/admin/coach-studio/sessions/${s.id}`}
                      style={{ color: '#fff', fontWeight: 700, fontSize: '1rem', textDecoration: 'none' }}
                    >
                      {s.sessionName || 'Untitled Draft Session'}
                    </Link>
                    <span className={`cs-badge ${statusMeta.badgeClass}`}>{statusMeta.label}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className={`cs-badge ${typeMeta.badgeClass}`}>{typeMeta.shortLabel}</span>
                    <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.72)' }}>
                      {participant}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.52)' }}>
                    {formatSessionDate(s.sessionDate)} · {s.coachName || 'Coach'} · Updated {formatDateTime(s.updatedAt)}
                  </div>

                  <div className="cs-row-actions" style={{ paddingTop: 4 }}>
                    <Link href={`/admin/coach-studio/sessions/${s.id}`} className="btn-admin-secondary btn-admin-sm">
                      <Eye size={13} /> View
                    </Link>
                    <Link href={`/admin/coach-studio/sessions/${s.id}/edit`} className="btn-admin-secondary btn-admin-sm">
                      <Pencil size={13} /> Edit
                    </Link>
                    <button type="button" className="cs-icon-btn" onClick={() => setDupTarget(s)} aria-label="Duplicate">
                      <Copy size={14} />
                    </button>
                    <button type="button" className="cs-icon-btn" onClick={() => setPdfTarget(s)} aria-label="PDF">
                      <FileText size={14} />
                    </button>
                    <button type="button" className="cs-icon-btn cs-icon-btn-danger" onClick={() => setDeleteTarget(s)} aria-label="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="admin-pagination">
            <span>
              Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong> ·{' '}
              <strong>{pagination.total}</strong> total {pagination.total === 1 ? 'session' : 'sessions'}
            </span>

            <div className="admin-pagination-btns">
              <button
                type="button"
                className="btn-admin-secondary btn-admin-sm"
                disabled={pagination.page <= 1}
                onClick={() => fetchSessions(filters, pagination.page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn-admin-secondary btn-admin-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchSessions(filters, pagination.page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Coaching Session"
        description={`Are you sure you want to permanently delete "${
          deleteTarget?.sessionName || 'Untitled Draft Session'
        }"? This cannot be undone.`}
        confirmLabel="Delete Session"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <DuplicateSessionModal
        open={Boolean(dupTarget)}
        session={dupTarget}
        loading={duplicating}
        onConfirm={handleDuplicateConfirm}
        onCancel={() => setDupTarget(null)}
      />

      <PdfPreviewModal
        open={Boolean(pdfTarget)}
        sessionId={pdfTarget?.id}
        sessionName={pdfTarget?.sessionName}
        onClose={() => setPdfTarget(null)}
      />
    </div>
  );
}
