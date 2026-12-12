'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminCoursesClient({ initialCourses = [], initialPagination = {}, initialFilters = {} }) {
  const router = useRouter();
  const [courses, setCourses] = useState(initialCourses);
  const [pagination, setPagination] = useState(initialPagination);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, course: null, loading: false });
  const [enrollModal, setEnrollModal] = useState({
    open: false,
    course: null,
    loading: false,
    error: '',
    athletes: [],
    totalEnrolled: 0,
  });

  const fetchCourses = async (newFilters = filters, newPage = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (newFilters.search) params.set('search', newFilters.search);
      if (newFilters.category && newFilters.category !== 'all') params.set('category', newFilters.category);
      if (newFilters.accessType && newFilters.accessType !== 'all') params.set('accessType', newFilters.accessType);
      if (newFilters.published && newFilters.published !== 'all') params.set('published', newFilters.published);
      params.set('page', newPage.toString());

      const res = await fetch(`/api/admin/courses?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setCourses(data.courses);
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error('Failed to filter courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    fetchCourses(updated, 1);
  };

  const handleDeleteClick = (course) => {
    setDeleteModal({ open: true, course, loading: false });
  };

  const handleViewEnrollments = async (course) => {
    setEnrollModal({
      open: true,
      course,
      loading: true,
      error: '',
      athletes: [],
      totalEnrolled: course.enrollmentCount || 0,
    });

    try {
      const res = await fetch(`/api/admin/courses/${course.id}/enrollments`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load enrolled athletes.');
      }

      setEnrollModal((prev) => ({
        ...prev,
        loading: false,
        athletes: data.athletes || [],
        totalEnrolled: data.totalEnrolled ?? (data.athletes?.length || 0),
      }));
    } catch (err) {
      setEnrollModal((prev) => ({
        ...prev,
        loading: false,
        error: err.message || 'Unable to load enrolled athletes.',
      }));
    }
  };

  const confirmDelete = async (permanent = false) => {
    if (!deleteModal.course) return;
    setDeleteModal((prev) => ({ ...prev, loading: true }));

    try {
      const res = await fetch(`/api/admin/courses/${deleteModal.course.id}?permanent=${permanent}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete course.');

      setDeleteModal({ open: false, course: null, loading: false });
      fetchCourses(filters, pagination.page || 1);
      router.refresh();
    } catch (err) {
      alert(err.message || 'Error deleting course.');
      setDeleteModal((prev) => ({ ...prev, loading: false }));
    }
  };

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Course Management</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Curate programs, modules, pricing, and video lessons.
          </p>
        </div>

        <div className="admin-topbar-actions">
          <Link href="/admin/courses/new" className="btn-admin-primary">
            + Create New Course
          </Link>
        </div>
      </header>

      <div className="admin-content">
        {/* Toolbar */}
        <div className="admin-toolbar">
          <div className="admin-toolbar-group">
            <input
              type="text"
              placeholder="Search title, slug, or category..."
              className="admin-input admin-search-input"
              value={filters.search || ''}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />

            <select
              className="admin-select"
              value={filters.category || 'all'}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="Foundation">Foundation</option>
              <option value="Athlete Development">Athlete Development</option>
              <option value="Community">Community</option>
              <option value="Specialized Programs">Specialized Programs</option>
            </select>

            <select
              className="admin-select"
              value={filters.accessType || 'all'}
              onChange={(e) => handleFilterChange('accessType', e.target.value)}
            >
              <option value="all">All Access Types</option>
              <option value="free">Free Courses</option>
              <option value="paid">Paid Courses</option>
            </select>

            <select
              className="admin-select"
              value={filters.published || 'all'}
              onChange={(e) => handleFilterChange('published', e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="true">Published</option>
              <option value="false">Draft</option>
            </select>
          </div>

          <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
            Showing {courses.length} of {pagination.total || 0} courses
          </div>
        </div>

        {/* Table */}
        <div className="admin-card" style={{ padding: 0 }}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Category</th>
                  <th>Access Type</th>
                  <th>Price</th>
                  <th>Curriculum</th>
                  <th>Enrollments</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.5)' }}>
                      {loading ? 'Searching courses...' : 'No courses match your filter criteria.'}
                    </td>
                  </tr>
                ) : (
                  courses.map((c) => (
                    <tr key={c.id}>
                      {/* Course Title & Icon */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ fontSize: '1.6rem' }}>{c.icon || '🏋️'}</span>
                          <div>
                            <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.98rem' }}>{c.title}</div>
                            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', fontFamily: 'monospace' }}>
                              /{c.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td style={{ fontSize: '0.85rem' }}>{c.category || 'General'}</td>

                      {/* Access Type */}
                      <td>
                        <span className={`badge ${c.accessType === 'paid' ? 'badge-paid' : 'badge-free'}`}>
                          {c.accessType === 'paid' ? 'PAID' : 'FREE'}
                        </span>
                      </td>

                      {/* Price */}
                      <td style={{ fontWeight: 600 }}>{c.priceFormatted || 'Free'}</td>

                      {/* Curriculum stats */}
                      <td style={{ fontSize: '0.85rem' }}>
                        <div>{c.lessonCount || 0} Lessons</div>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)' }}>
                          {c.moduleCount || 0} Modules
                        </div>
                      </td>

                      {/* Enrollments */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700, color: 'var(--orange, #f07c20)' }}>
                            {c.enrollmentCount || 0} athletes
                          </span>
                          <button
                            type="button"
                            onClick={() => handleViewEnrollments(c)}
                            className="btn-admin-secondary btn-admin-sm"
                            title="View enrolled athletes and their details"
                          >
                            View Enrolled
                          </button>
                        </div>
                      </td>

                      {/* Status */}
                      <td>
                        {c.archived ? (
                          <span className="badge badge-draft">ARCHIVED</span>
                        ) : (
                          <span className={`badge ${c.published ? 'badge-published' : 'badge-draft'}`}>
                            {c.published ? 'PUBLISHED' : 'DRAFT'}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                          <Link
                            href={`/courses/${c.slug}`}
                            target="_blank"
                            className="btn-admin-secondary btn-admin-sm"
                            title="View Public Course Page"
                          >
                            ↗ View
                          </Link>
                          <Link
                            href={`/admin/courses/${c.id}/lessons`}
                            className="btn-admin-secondary btn-admin-sm"
                            title="Manage Course Curriculum & Lessons"
                          >
                            Curriculum
                          </Link>
                          <Link
                            href={`/admin/courses/${c.id}/edit`}
                            className="btn-admin-primary btn-admin-sm"
                            title="Edit Course Details & Pricing"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDeleteClick(c)}
                            className="btn-admin-danger btn-admin-sm"
                            title="Delete or Archive Course"
                          >
                            Delete
                          </button>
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
                onClick={() => fetchCourses(filters, pagination.page - 1)}
              >
                Previous
              </button>
              <button
                className="btn-admin-secondary btn-admin-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchCourses(filters, pagination.page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Enrolled Athletes Modal */}
      {enrollModal.open && enrollModal.course && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content" style={{ maxWidth: '760px', width: '95%' }}>
            <div className="admin-modal-header">
              <div>
                <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.6rem', color: '#fff', margin: 0 }}>
                  Enrolled Athletes — {enrollModal.course.title}
                </h2>
                <div style={{ fontSize: '0.85rem', color: 'var(--orange, #f07c20)', fontWeight: 600, marginTop: '4px' }}>
                  {enrollModal.loading
                    ? 'Loading enrollments...'
                    : `${enrollModal.totalEnrolled} ${enrollModal.totalEnrolled === 1 ? 'athlete' : 'athletes'} enrolled`}
                </div>
              </div>
              <button
                className="admin-modal-close"
                onClick={() =>
                  setEnrollModal({ open: false, course: null, loading: false, error: '', athletes: [], totalEnrolled: 0 })
                }
              >
                ×
              </button>
            </div>

            {enrollModal.error && (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#fca5a5',
                  padding: '12px',
                  borderRadius: '6px',
                  marginBottom: '16px',
                  fontSize: '0.88rem',
                }}
              >
                {enrollModal.error}
              </div>
            )}

            {enrollModal.loading ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.65)' }}>
                Fetching enrolled athletes...
              </div>
            ) : enrollModal.athletes.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.6)' }}>
                No athletes are enrolled in this program yet.
              </div>
            ) : (
              <div className="admin-table-wrap" style={{ maxHeight: '420px', overflowY: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Athlete</th>
                      <th>Status</th>
                      <th>Progress</th>
                      <th>Enrolled On</th>
                      <th style={{ textAlign: 'right' }}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrollModal.athletes.map((athlete) => (
                      <tr key={athlete.enrollmentId}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#fff' }}>{athlete.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.55)' }}>{athlete.email}</div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              athlete.userStatus === 'suspended' ? 'badge-suspended' : 'badge-active'
                            }`}
                          >
                            {athlete.userStatus === 'suspended' ? 'SUSPENDED' : athlete.enrollmentStatus.toUpperCase()}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.85rem', color: '#fff' }}>
                          {athlete.progressPercent}% ({athlete.completedLessonsCount} lessons)
                        </td>
                        <td style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)' }}>
                          {athlete.enrolledAt ? new Date(athlete.enrolledAt).toLocaleDateString() : '—'}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {athlete.userId ? (
                            <Link
                              href={`/admin/users/${athlete.userId}`}
                              className="btn-admin-primary btn-admin-sm"
                              onClick={() =>
                                setEnrollModal({
                                  open: false,
                                  course: null,
                                  loading: false,
                                  error: '',
                                  athletes: [],
                                  totalEnrolled: 0,
                                })
                              }
                            >
                              View Details
                            </Link>
                          ) : (
                            <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)' }}>Unavailable</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
              <button
                className="btn-admin-secondary"
                onClick={() =>
                  setEnrollModal({ open: false, course: null, loading: false, error: '', athletes: [], totalEnrolled: 0 })
                }
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete / Archive Confirmation Modal */}
      {deleteModal.open && deleteModal.course && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content">
            <div className="admin-modal-header">
              <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.6rem', color: '#fff' }}>
                Course Retention &amp; Deletion
              </h2>
              <button
                className="admin-modal-close"
                onClick={() => setDeleteModal({ open: false, course: null, loading: false })}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <p style={{ color: '#fff', fontSize: '1rem', marginBottom: '12px' }}>
                Action for: <strong>{deleteModal.course.title}</strong>
              </p>

              {deleteModal.course.enrollmentCount > 0 ? (
                <div
                  style={{
                    background: 'rgba(240, 124, 32, 0.15)',
                    border: '1px solid rgba(240, 124, 32, 0.4)',
                    padding: '14px',
                    borderRadius: '6px',
                    fontSize: '0.88rem',
                    color: '#ffc107',
                    lineHeight: 1.6,
                    marginBottom: '16px',
                  }}
                >
                  ⚠️ <strong>Notice:</strong> This course currently has{' '}
                  <strong>{deleteModal.course.enrollmentCount} active athlete enrollments</strong>.
                  <br />
                  To protect athlete purchases and historical progression records, we strongly recommend{' '}
                  <strong>Unpublishing / Archiving</strong> the course.
                </div>
              ) : (
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  This course has 0 active enrollments. You can safely archive or permanently remove it.
                </p>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                className="btn-admin-secondary"
                onClick={() => setDeleteModal({ open: false, course: null, loading: false })}
                disabled={deleteModal.loading}
              >
                Cancel
              </button>

              <button
                className="btn-admin-primary"
                onClick={() => confirmDelete(false)}
                disabled={deleteModal.loading}
              >
                {deleteModal.loading ? 'Saving...' : 'Archive Course (Recommended)'}
              </button>

              <button
                className="btn-admin-danger"
                onClick={() => {
                  if (confirm('Are you ABSOLUTELY certain? Permanent deletion cannot be undone.')) {
                    confirmDelete(true);
                  }
                }}
                disabled={deleteModal.loading}
              >
                Permanent Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
