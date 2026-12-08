'use client';

import Link from 'next/link';

export default function ProgressionTracker({ progression = {} }) {
  const {
    overallProgress = 0,
    totalEnrolled = 0,
    completedCount = 0,
    inProgressCount = 0,
    totalLessonsCompleted = 0,
    totalLessonsAvailable = 0,
    courses = [],
    hasNoLessons = false,
  } = progression;

  // SVG circle calculation for circular progress ring
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * (overallProgress / 100));

  return (
    <section className="progression-section" id="user-progression-tracker">
      <div className="dash-section-header">
        <div>
          <div className="tag" style={{ marginBottom: '6px' }}>Curriculum Mastery</div>
          <h2 className="dash-section-title">
            User <span className="accent">Progression</span> &amp; Learning Statistics
          </h2>
          <p className="dash-section-desc">
            Lesson-weighted performance analysis across all your authorized training programs.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', letterSpacing: '1px' }}>
            TOTAL LESSONS COMPLETED: <strong>{totalLessonsCompleted} / {totalLessonsAvailable}</strong>
          </span>
        </div>
      </div>

      <div className="progression-overview-grid">
        {/* Left: Circular Overall Progress Gauge */}
        <div className="overall-progress-card">
          <div
            style={{
              fontFamily: 'Barlow Condensed',
              fontSize: '0.75rem',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: 'var(--text-dim)',
            }}
          >
            Overall Learning Progress
          </div>

          <div className="progress-ring-container">
            <svg className="progress-ring-svg" width="170" height="170">
              <circle
                className="progress-ring-bg"
                cx="85"
                cy="85"
                r={radius}
              />
              <circle
                className="progress-ring-circle"
                cx="85"
                cy="85"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{
                  stroke: overallProgress === 100 ? '#34d399' : 'var(--orange)',
                }}
              />
            </svg>

            <div className="progress-ring-center">
              <div className="progress-ring-val">{overallProgress}%</div>
              <div className="progress-ring-sub">Completed</div>
            </div>
          </div>

          <p className="overall-progress-note">
            {hasNoLessons
              ? 'CONTENT COMING SOON: Lesson curriculum is currently being authored for your enrolled courses.'
              : totalEnrolled === 0
              ? 'Enroll in foundational or athletic courses to initiate your curriculum tracking.'
              : `${totalLessonsCompleted} of ${totalLessonsAvailable} total syllabus lessons verified complete.`}
          </p>
        </div>

        {/* Right: Key Progression Metrics Grid */}
        <div className="progression-metrics-grid">
          <div className="prog-metric-card">
            <div className="prog-metric-title">Enrolled Courses</div>
            <div className="prog-metric-val">{totalEnrolled}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              Authorized training syllabi
            </div>
          </div>

          <div className="prog-metric-card">
            <div className="prog-metric-title">In Progress</div>
            <div className="prog-metric-val val-orange">{inProgressCount}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              Actively completing lessons
            </div>
          </div>

          <div className="prog-metric-card">
            <div className="prog-metric-title">Completed Programs</div>
            <div className="prog-metric-val val-green">{completedCount}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              100% syllabus verified
            </div>
          </div>

          <div className="prog-metric-card">
            <div className="prog-metric-title">Lessons Completed</div>
            <div className="prog-metric-val">
              {totalLessonsCompleted}
              <span style={{ fontSize: '1.4rem', color: 'var(--text-dim)', fontWeight: '400' }}>
                /{totalLessonsAvailable}
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              Individual workout drills
            </div>
          </div>
        </div>
      </div>

      {/* Course-by-course Breakdown */}
      {courses.length > 0 && (
        <div className="progression-courses-list">
          <div
            style={{
              fontFamily: 'Barlow Condensed',
              fontSize: '0.78rem',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: 'var(--text-dim)',
              marginTop: '10px',
            }}
          >
            Curriculum Status by Course
          </div>

          {courses.map((course) => {
            const isCompleted = course.percent === 100;

            return (
              <div className="prog-course-row" key={course.courseId}>
                <div className="prog-course-info">
                  <span className="prog-course-icon">{course.icon || '🏋️'}</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="prog-course-category">{course.category}</span>
                      <span className={`prog-course-status-pill status-${course.status}`}>
                        {course.status === 'completed'
                          ? '✓ Completed'
                          : course.status === 'in_progress'
                          ? 'In Progress'
                          : 'Enrolled'}
                      </span>
                    </div>
                    <h4 className="prog-course-name">{course.title}</h4>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.76rem',
                      fontFamily: 'Barlow Condensed',
                      letterSpacing: '1px',
                      color: 'var(--text-dim)',
                      marginBottom: '6px',
                    }}
                  >
                    <span>
                      {course.hasLessons
                        ? `${course.completedCount} / ${course.totalLessons} Lessons Completed`
                        : 'CONTENT COMING SOON'}
                    </span>
                    <strong style={{ color: isCompleted ? '#34d399' : 'var(--orange-light)' }}>
                      {course.percent}%
                    </strong>
                  </div>

                  <div className="dash-progress-track">
                    <div
                      className={`dash-progress-fill ${isCompleted ? 'is-done' : ''}`}
                      style={{ width: `${course.percent}%` }}
                    ></div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="btn-continue-learning"
                    style={{ padding: '8px 16px', fontSize: '0.75rem' }}
                  >
                    {isCompleted ? 'Review →' : 'Continue Training →'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
