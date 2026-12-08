'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CoursesClient({ initialCourses = [], isAuthenticated = false }) {
  const router = useRouter();
  const [filterType, setFilterType] = useState('all'); // all | free | paid
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [enrollingSlug, setEnrollingSlug] = useState(null);
  const [enrollMsg, setEnrollMsg] = useState(null);

  const categories = [
    'all',
    ...Array.from(new Set(initialCourses.map((c) => c.category).filter(Boolean))),
  ];

  const filteredCourses = initialCourses.filter((course) => {
    if (filterType === 'free' && course.accessType !== 'free') return false;
    if (filterType === 'paid' && course.accessType !== 'paid') return false;
    if (selectedCategory !== 'all' && course.category !== selectedCategory) return false;
    return true;
  });

  const handleQuickEnroll = async (course) => {
    if (!isAuthenticated) {
      router.push(`/user/login?redirect=/courses/${course.slug}`);
      return;
    }

    if (course.accessType === 'paid') {
      router.push(`/courses/${course.slug}`);
      return;
    }

    setEnrollingSlug(course.slug);
    setEnrollMsg(null);

    try {
      const res = await fetch('/api/courses/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: course.id || course._id, courseSlug: course.slug }),
      });

      const data = await res.json();

      if (res.ok) {
        setEnrollMsg({
          type: 'success',
          text: data.alreadyEnrolled
            ? `You are already enrolled in "${course.title}". Redirecting to dashboard...`
            : `Successfully enrolled in "${course.title}"! Redirecting...`,
        });
        setTimeout(() => {
          router.push('/user/dashboard');
        }, 1200);
      } else {
        setEnrollMsg({ type: 'error', text: data.error || 'Failed to enroll.' });
      }
    } catch (err) {
      setEnrollMsg({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setEnrollingSlug(null);
    }
  };

  return (
    <div className="courses-container">
      <div className="courses-hero">
        <div className="tag">FI7 Training Catalog</div>
        <h1 className="section-title">
          Evidence-Based <span className="accent">Performance Courses</span>
        </h1>
        <p className="section-sub" style={{ margin: '14px auto 0' }}>
          Explore our structured training programs built on the 7 Aspects of Training framework.
          Master foundational movement, build progressive strength, or train like a competitive athlete.
        </p>
      </div>

      {enrollMsg && (
        <div
          className={`auth-alert ${enrollMsg.type === 'success' ? 'auth-alert-success' : 'auth-alert-error'}`}
          style={{ maxWidth: '700px', margin: '0 auto 30px' }}
        >
          {enrollMsg.text}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="courses-filters">
        <button
          className={`course-filter-btn ${filterType === 'all' && selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => {
            setFilterType('all');
            setSelectedCategory('all');
          }}
        >
          All Programs ({initialCourses.length})
        </button>
        <button
          className={`course-filter-btn ${filterType === 'free' ? 'active' : ''}`}
          onClick={() => setFilterType('free')}
        >
          Free Courses ({initialCourses.filter((c) => c.accessType === 'free').length})
        </button>
        <button
          className={`course-filter-btn ${filterType === 'paid' ? 'active' : ''}`}
          onClick={() => setFilterType('paid')}
        >
          Paid / Premium ({initialCourses.filter((c) => c.accessType === 'paid').length})
        </button>

        {/* Category Pills */}
        {categories
          .filter((cat) => cat !== 'all')
          .map((cat) => (
            <button
              key={cat}
              className={`course-filter-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="empty-courses-state">
          <div className="empty-state-icon">🔍</div>
          <h3 className="empty-state-h3">No Courses Found</h3>
          <p className="empty-state-desc">
            No training courses match your current filter selections. Try selecting &quot;All Programs&quot;.
          </p>
          <button
            className="btn-primary"
            onClick={() => {
              setFilterType('all');
              setSelectedCategory('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="catalog-grid">
          {filteredCourses.map((course) => {
            const isFree = course.accessType === 'free';
            const isEnrolling = enrollingSlug === course.slug;

            return (
              <div className="catalog-card" key={course.slug}>
                <div className="catalog-card-header">
                  <div className="catalog-badge-row">
                    <span
                      className="catalog-tag"
                      style={{
                        background: course.badgeColor ? `${course.badgeColor}22` : 'rgba(240,124,32,0.15)',
                        color: course.badgeColor || 'var(--orange)',
                        border: `1px solid ${course.badgeColor ? `${course.badgeColor}55` : 'var(--border-o)'}`,
                      }}
                    >
                      {course.badge || course.category}
                    </span>
                    <span
                      className={`catalog-access-badge ${
                        isFree ? 'access-badge-free' : 'access-badge-paid'
                      }`}
                    >
                      {isFree ? '100% FREE' : 'PAID'}
                    </span>
                  </div>

                  <h3 className="catalog-card-title">{course.title}</h3>
                  <div className="catalog-card-tagline">{course.tagline}</div>
                </div>

                <div className="catalog-card-body">
                  <p className="catalog-card-desc">{course.description}</p>

                  <div className="catalog-meta-row">
                    <div className="catalog-meta-item">
                      <span>⏱️</span> {course.duration || 'Flexible'}
                    </div>
                    <div className="catalog-meta-item">
                      <span>📅</span> {course.schedule || 'Self-Paced'}
                    </div>
                  </div>
                </div>

                <div className="catalog-card-footer">
                  <div>
                    <div className="catalog-price-val">
                      {isFree ? 'FREE' : course.priceFormatted || `₹${course.price?.toLocaleString('en-IN')}`}
                    </div>
                  </div>

                  <div className="catalog-actions-group">
                    <Link href={`/courses/${course.slug}`} className="btn-card-details">
                      Details
                    </Link>

                    {isFree ? (
                      <button
                        className="btn-card-enroll"
                        onClick={() => handleQuickEnroll(course)}
                        disabled={isEnrolling}
                      >
                        {isEnrolling
                          ? 'Enrolling...'
                          : isAuthenticated
                          ? 'Enroll Free'
                          : 'Login To Enroll'}
                      </button>
                    ) : (
                      <Link href={`/courses/${course.slug}`} className="btn-card-enroll">
                        View Program
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
