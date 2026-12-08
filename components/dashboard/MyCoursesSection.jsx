'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function MyCoursesSection({
  allCourses = [],
  enrollments = [],
  progressionMap = {},
}) {
  const [activeTab, setActiveTab] = useState('all'); // all | enrolled | in_progress | completed | locked

  // Map of enrolled course IDs/slugs for fast lookup
  const enrolledCourseIdMap = new Map();
  for (const enr of enrollments) {
    const courseId = enr.courseId?.toString() || enr.course?.id || enr.course?._id;
    const slug = enr.courseSlug || enr.course?.slug;
    const progressData = progressionMap[courseId] || progressionMap[slug] || enr.progress || { percent: 0, completedLessons: [] };
    
    enrolledCourseIdMap.set(courseId, {
      enrolled: true,
      enrollment: enr,
      progress: progressData,
    });
    if (slug) {
      enrolledCourseIdMap.set(slug, {
        enrolled: true,
        enrollment: enr,
        progress: progressData,
      });
    }
  }

  // Build composite course list with access state
  const coursesWithAccess = allCourses.map((course) => {
    const idKey = course.id || course._id?.toString();
    const slugKey = course.slug;
    const enrollmentData = enrolledCourseIdMap.get(idKey) || enrolledCourseIdMap.get(slugKey);
    const isEnrolled = Boolean(enrollmentData);
    const progress = enrollmentData?.progress?.percent || 0;
    const isCompleted = isEnrolled && progress === 100;
    const isInProgress = isEnrolled && progress > 0 && progress < 100;
    const isNotStarted = isEnrolled && progress === 0;

    return {
      ...course,
      isEnrolled,
      progress,
      isCompleted,
      isInProgress,
      isNotStarted,
      enrollment: enrollmentData?.enrollment || null,
    };
  });

  // Calculate counts for tab badges
  const enrolledCourses = coursesWithAccess.filter((c) => c.isEnrolled);
  const inProgressCourses = coursesWithAccess.filter((c) => c.isInProgress);
  const completedCourses = coursesWithAccess.filter((c) => c.isCompleted);
  const lockedCourses = coursesWithAccess.filter((c) => !c.isEnrolled);

  // Filter based on active tab
  const displayedCourses = coursesWithAccess.filter((course) => {
    if (activeTab === 'enrolled') return course.isEnrolled;
    if (activeTab === 'in_progress') return course.isInProgress;
    if (activeTab === 'completed') return course.isCompleted;
    if (activeTab === 'locked') return !course.isEnrolled;
    return true; // 'all' tab shows everything
  });

  return (
    <section className="my-courses-section" id="my-courses-dashboard-view">
      <div className="dash-section-header">
        <div>
          <div className="tag" style={{ marginBottom: '6px' }}>Training Programs</div>
          <h2 className="dash-section-title">
            My <span className="accent">Courses</span> &amp; Learning Hub
          </h2>
          <p className="dash-section-desc">
            Access your authorized training programs or explore performance syllabi with locked preview access.
          </p>
        </div>

        {/* Filter Navigation Tabs */}
        <div className="dash-tabs-nav" role="tablist">
          <button
            className={`dash-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
            role="tab"
            aria-selected={activeTab === 'all'}
          >
            All Programs <span className="badge-pill">{coursesWithAccess.length}</span>
          </button>

          <button
            className={`dash-tab-btn ${activeTab === 'enrolled' ? 'active' : ''}`}
            onClick={() => setActiveTab('enrolled')}
            role="tab"
            aria-selected={activeTab === 'enrolled'}
          >
            Enrolled <span className="badge-pill">{enrolledCourses.length}</span>
          </button>

          <button
            className={`dash-tab-btn ${activeTab === 'in_progress' ? 'active' : ''}`}
            onClick={() => setActiveTab('in_progress')}
            role="tab"
            aria-selected={activeTab === 'in_progress'}
          >
            In Progress <span className="badge-pill">{inProgressCourses.length}</span>
          </button>

          <button
            className={`dash-tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
            role="tab"
            aria-selected={activeTab === 'completed'}
          >
            Completed <span className="badge-pill">{completedCourses.length}</span>
          </button>

          <button
            className={`dash-tab-btn ${activeTab === 'locked' ? 'active' : ''}`}
            onClick={() => setActiveTab('locked')}
            role="tab"
            aria-selected={activeTab === 'locked'}
          >
            Locked <span className="badge-pill">{lockedCourses.length}</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {displayedCourses.length === 0 ? (
        <div className="empty-courses-state">
          <div className="empty-state-icon">
            {activeTab === 'locked' ? '🔓' : activeTab === 'completed' ? '🏆' : '📚'}
          </div>
          <h3 className="empty-state-h3">
            {activeTab === 'enrolled'
              ? 'No Enrolled Courses Found'
              : activeTab === 'in_progress'
              ? 'No Courses In Progress'
              : activeTab === 'completed'
              ? 'No Courses Completed Yet'
              : activeTab === 'locked'
              ? 'All Courses Are Unlocked!'
              : 'No Courses Available'}
          </h3>
          <p className="empty-state-desc">
            {activeTab === 'enrolled'
              ? "You haven't enrolled in any training programs yet. Get started immediately with our 100% free foundational courses or explore specialized athletic programs."
              : activeTab === 'in_progress'
              ? 'Complete a lesson in any of your enrolled courses to track active progress here.'
              : activeTab === 'completed'
              ? 'Finish all curriculum lessons in an enrolled course to achieve verified completion.'
              : 'Explore the full Fitnessinfu catalog to enroll or view course details.'}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/courses" className="btn-primary">
              Browse Available Courses
            </Link>
            {activeTab !== 'all' && (
              <button onClick={() => setActiveTab('all')} className="btn-outline">
                Show All Courses
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Course Cards Grid */
        <div className="course-grid-enhanced">
          {displayedCourses.map((course) => {
            const isFree = course.accessType === 'free';
            const isEnrolled = course.isEnrolled;
            const progress = course.progress || 0;
            const isCompleted = course.isCompleted;

            return (
              <div
                className={`dash-course-card ${!isEnrolled ? 'is-locked' : 'is-enrolled'}`}
                key={course.slug}
              >
                {/* Course Thumbnail Container with ~50% image transparency + dark overlay for locked */}
                <div className="course-thumb-container">
                  {/* Background Athletic Image */}
                  <Image
                    src="/image.png"
                    alt={course.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 380px"
                    className="course-thumb-bg"
                  />
                  <div className="course-thumb-gradient" />

                  {/* Badges Bar over thumbnail */}
                  <div className="course-thumb-badges">
                    <span className="thumb-badge thumb-badge-category">
                      {course.badge || course.category}
                    </span>

                    {isEnrolled ? (
                      <span
                        className={`thumb-badge ${
                          isCompleted ? 'thumb-badge-completed' : 'thumb-badge-enrolled'
                        }`}
                      >
                        {isCompleted ? '✓ Completed' : 'Enrolled'}
                      </span>
                    ) : (
                      <span className="thumb-badge thumb-badge-locked">
                        🔒 {isFree ? 'Not Enrolled' : 'Locked'}
                      </span>
                    )}
                  </div>

                  {/* Center Emblem / Icon */}
                  {!isEnrolled ? (
                    /* Locked Overlay Treatment: Prominent centered lock icon */
                    <div className="course-locked-overlay">
                      <div className="course-lock-icon-badge" title="Locked Course">
                        🔒
                      </div>
                      <div className="course-lock-label">
                        {isFree ? 'FREE WITH ENROLLMENT' : 'LOCKED — NOT ENROLLED'}
                      </div>
                    </div>
                  ) : (
                    /* Enrolled course center emblem */
                    <div className="course-thumb-emblem" title={course.title}>
                      {course.icon || '🏋️'}
                    </div>
                  )}
                </div>

                {/* Course Card Details */}
                <div className="dash-course-content">
                  <div>
                    <div className="dash-course-header">
                      <h3 className="dash-course-title">{course.title}</h3>
                      <p className="dash-course-tagline">{course.tagline || course.description?.slice(0, 85) + '...'}</p>
                    </div>

                    <div className="dash-course-meta">
                      <div>
                        Duration: <span>{course.duration || 'Flexible'}</span>
                      </div>
                      <div>
                        Schedule: <span>{course.schedule || 'Self-Paced'}</span>
                      </div>
                    </div>

                    {/* Progress Bar for Enrolled Courses */}
                    {isEnrolled ? (
                      <div className="dash-progress-wrap">
                        <div className="dash-progress-labels">
                          <span>Curriculum Progress</span>
                          <span className="dash-progress-percent">{progress}%</span>
                        </div>
                        <div className="dash-progress-track">
                          <div
                            className={`dash-progress-fill ${isCompleted ? 'is-done' : ''}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      /* Price & Access info for Locked Courses */
                      <div
                        style={{
                          background: 'rgba(11, 21, 40, 0.5)',
                          border: '1px solid var(--border)',
                          padding: '10px 14px',
                          marginBottom: '18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'Barlow Condensed',
                            fontSize: '0.74rem',
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                            color: 'var(--text-dim)',
                          }}
                        >
                          Enrollment Requirement:
                        </span>
                        <span
                          style={{
                            fontFamily: 'Barlow Condensed',
                            fontWeight: '700',
                            fontSize: '0.85rem',
                            color: isFree ? '#34d399' : 'var(--orange-light)',
                          }}
                        >
                          {isFree ? '100% Free' : course.priceFormatted || `₹${course.price?.toLocaleString('en-IN')}`}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="dash-card-actions">
                    {isEnrolled ? (
                      /* Enrolled: Show active CONTINUE LEARNING button */
                      <Link
                        href={`/courses/${course.slug}`}
                        className="btn-continue-learning"
                        id={`continue-course-${course.slug}`}
                      >
                        {isCompleted ? 'Review Course Curriculum →' : 'Continue Learning →'}
                      </Link>
                    ) : (
                      /* Locked: NEVER show continue learning. Show VIEW COURSE button */
                      <>
                        <div className="dash-course-price">
                          {isFree ? 'FREE' : course.priceFormatted || `₹${course.price?.toLocaleString('en-IN')}`}
                          <span>{isFree ? 'Open Enrollment' : 'Tuition'}</span>
                        </div>
                        <Link
                          href={`/courses/${course.slug}`}
                          className="btn-view-course"
                          id={`view-course-${course.slug}`}
                        >
                          View Course →
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
