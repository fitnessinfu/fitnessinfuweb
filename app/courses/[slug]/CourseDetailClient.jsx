'use client';

import { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import CustomVideoPlayer from '@/components/player/CustomVideoPlayer';

export default function CourseDetailClient({
  course,
  isAuthenticated = false,
  isEnrolled = false,
  user = null,
  initialCompletedLessons = [],
  lessonMediaMetaMap = {},
}) {
  const router = useRouter();
  const playerSectionRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showPaidNotice, setShowPaidNotice] = useState(false);
  const [completedLessons, setCompletedLessons] = useState(initialCompletedLessons);
  const [updatingLessonId, setUpdatingLessonId] = useState(null);
  const [lockedNoticeLesson, setLockedNoticeLesson] = useState(null);

  const isFree = course.accessType === 'free';

  // Flatten all lessons in module order
  const allLessons = useMemo(() => {
    const list = [];
    if (course.modules && Array.isArray(course.modules)) {
      for (const mod of course.modules) {
        if (mod.lessons && Array.isArray(mod.lessons)) {
          for (const les of mod.lessons) {
            list.push({
              ...les,
              moduleId: mod.id,
              moduleTitle: mod.title,
            });
          }
        }
      }
    }
    return list;
  }, [course.modules]);

  // Initial active lesson: first incomplete lesson for enrolled user, or first preview lesson
  const [activeLessonId, setActiveLessonId] = useState(() => {
    if (allLessons.length === 0) return null;
    if (isEnrolled) {
      const firstIncomplete = allLessons.find((l) => !initialCompletedLessons.includes(l.id));
      return firstIncomplete ? firstIncomplete.id : allLessons[0].id;
    }
    const firstPreview = allLessons.find((l) => l.preview);
    return firstPreview ? firstPreview.id : allLessons[0].id;
  });

  const activeLesson = allLessons.find((l) => l.id === activeLessonId) || allLessons[0] || null;
  const currentLessonIndex = allLessons.findIndex((l) => l.id === activeLesson?.id);
  const hasPreviousLesson = currentLessonIndex > 0;
  const hasNextLesson = currentLessonIndex < allLessons.length - 1;

  // Active lesson authorization
  const canAccessActiveLesson = isEnrolled || Boolean(activeLesson?.preview);

  // Calculate metrics
  const totalLessons = allLessons.length;
  const completedCount = completedLessons.length;
  const progressPercent = totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;

  // Navigation between lessons
  const handleLessonNav = (direction) => {
    if (direction === 'next' && hasNextLesson) {
      const nextLesson = allLessons[currentLessonIndex + 1];
      if (isEnrolled || nextLesson.preview) {
        setActiveLessonId(nextLesson.id);
        setLockedNoticeLesson(null);
      } else {
        setLockedNoticeLesson(nextLesson);
      }
    } else if (direction === 'prev' && hasPreviousLesson) {
      const prevLesson = allLessons[currentLessonIndex - 1];
      if (isEnrolled || prevLesson.preview) {
        setActiveLessonId(prevLesson.id);
        setLockedNoticeLesson(null);
      } else {
        setLockedNoticeLesson(prevLesson);
      }
    }
  };

  // Switch to specific lesson
  const selectLesson = (lesson) => {
    if (isEnrolled || lesson.preview) {
      setActiveLessonId(lesson.id);
      setLockedNoticeLesson(null);
      // Smooth scroll up to player
      playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setLockedNoticeLesson(lesson);
      setShowPaidNotice(!isFree);
    }
  };

  // Toggle lesson completed state
  const handleToggleLesson = async (lessonId) => {
    if (!isEnrolled || updatingLessonId) return;

    const isCurrentlyCompleted = completedLessons.includes(lessonId);
    setUpdatingLessonId(lessonId);

    try {
      const res = await fetch('/api/progress/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: course.id || course._id,
          lessonId,
          completed: !isCurrentlyCompleted,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        if (data.completedLessons) {
          setCompletedLessons(data.completedLessons);
        } else {
          setCompletedLessons((prev) =>
            !isCurrentlyCompleted ? [...prev, lessonId] : prev.filter((id) => id !== lessonId)
          );
        }
      }
    } catch (err) {
      console.error('Error toggling lesson progress:', err);
    } finally {
      setUpdatingLessonId(null);
    }
  };

  // Auto-complete callback when video ends in player
  const handleAutoLessonComplete = async (lessonId) => {
    if (!isEnrolled) return;
    if (completedLessons.includes(lessonId)) return;

    try {
      const res = await fetch('/api/progress/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: course.id || course._id,
          lessonId,
          completed: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.completedLessons) {
        setCompletedLessons(data.completedLessons);
      }
    } catch (err) {
      console.error('Error auto-completing lesson:', err);
    }
  };

  // Free course enrollment action
  const handleEnrollFree = async () => {
    if (!isAuthenticated) {
      router.push(`/user/login?redirect=/courses/${course.slug}`);
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/courses/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: course.id || course._id,
          courseSlug: course.slug,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to complete enrollment.');
        setLoading(false);
        return;
      }

      router.push('/user/dashboard');
      router.refresh();
    } catch (err) {
      setErrorMsg('Unable to connect to server. Please try again.');
      setLoading(false);
    }
  };

  const activeQualities = (activeLesson && lessonMediaMetaMap[activeLesson.id]?.qualities) || ['1080p'];

  return (
    <div className="course-detail-container" style={{ maxWidth: '1180px', margin: '0 auto' }}>
      {/* Breadcrumb */}
      <div style={{ marginBottom: '24px', fontSize: '0.82rem', color: 'var(--text-dim)' }}>
        <Link href="/" className="auth-link">Home</Link> /{' '}
        <Link href="/courses" className="auth-link">Courses</Link> /{' '}
        <span style={{ color: '#fff' }}>{course.title}</span>
      </div>

      {errorMsg && (
        <div className="auth-alert auth-alert-error" style={{ marginBottom: '24px' }}>
          {errorMsg}
        </div>
      )}

      {/* ── 1. INTERACTIVE VIDEO CLASSROOM & PLAYLIST ────────────────── */}
      {allLessons.length > 0 && (
        <section className="classroom-container" ref={playerSectionRef} id="course-video-classroom">
          {/* Active Lesson Header Banner */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              padding: '16px 20px',
              background: 'rgba(13, 27, 53, 0.9)',
              border: '1px solid var(--border)',
              borderBottom: 'none',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span
                  style={{
                    fontFamily: 'Barlow Condensed',
                    fontSize: '0.72rem',
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase',
                    color: 'var(--orange)',
                  }}
                >
                  {activeLesson?.moduleTitle || 'Active Module'}
                </span>
                {activeLesson?.preview && !isEnrolled && (
                  <span
                    style={{
                      background: 'rgba(16, 185, 129, 0.2)',
                      border: '1px solid #10b981',
                      color: '#34d399',
                      fontSize: '0.65rem',
                      padding: '2px 8px',
                      textTransform: 'uppercase',
                      fontWeight: '700',
                    }}
                  >
                    Free Preview
                  </span>
                )}
                {completedLessons.includes(activeLesson?.id) && (
                  <span
                    style={{
                      background: 'rgba(56, 189, 248, 0.2)',
                      border: '1px solid #38bdf8',
                      color: '#7dd3fc',
                      fontSize: '0.65rem',
                      padding: '2px 8px',
                      textTransform: 'uppercase',
                      fontWeight: '700',
                    }}
                  >
                    ✓ Verified Completed
                  </span>
                )}
              </div>
              <h2
                style={{
                  fontFamily: 'Bebas Neue',
                  fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)',
                  letterSpacing: '0.8px',
                  color: '#fff',
                  lineHeight: '1.1',
                }}
              >
                {activeLesson?.title}
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontFamily: 'Barlow Condensed', letterSpacing: '1px' }}>
                DURATION: <strong>{activeLesson?.duration}</strong>
              </span>
              {isEnrolled && (
                <button
                  className={`lesson-toggle-btn ${completedLessons.includes(activeLesson?.id) ? 'is-completed' : ''}`}
                  onClick={() => handleToggleLesson(activeLesson?.id)}
                  disabled={updatingLessonId === activeLesson?.id}
                >
                  {completedLessons.includes(activeLesson?.id) ? '✓ Completed' : 'Mark Complete'}
                </button>
              )}
            </div>
          </div>

          {/* Locked Notification Bar if user clicked locked lesson */}
          {lockedNoticeLesson && (
            <div
              className="auth-alert"
              style={{
                borderRadius: '0',
                borderLeft: '4px solid var(--orange)',
                background: 'rgba(240, 124, 32, 0.12)',
                color: '#fff',
              }}
            >
              <span>
                🔒 <strong>{lockedNoticeLesson.title}</strong> is part of the protected curriculum. Enroll in{' '}
                <strong>{course.title}</strong> to unlock this lesson and all high-definition video modules.
              </span>
            </div>
          )}

          {/* Classroom Grid: Custom Video Player (Left) + Playlist Sidebar (Right) */}
          <div className="classroom-grid" style={{ marginTop: '0' }}>
            {/* Player Container Column */}
            <div>
              {canAccessActiveLesson ? (
                /* Authorized or Preview Video: Render Custom Video Player */
                <CustomVideoPlayer
                  key={`${course.slug}-${activeLesson?.id}`}
                  courseSlug={course.slug}
                  currentLesson={activeLesson}
                  availableQualities={activeQualities}
                  isEnrolled={isEnrolled}
                  user={user}
                  hasVideo={lessonMediaMetaMap && activeLesson ? lessonMediaMetaMap[activeLesson.id]?.hasVideo !== false : true}
                  hasPreviousLesson={hasPreviousLesson}
                  hasNextLesson={hasNextLesson}
                  onLessonChange={handleLessonNav}
                  onLessonCompleted={handleAutoLessonComplete}
                />
              ) : (
                /* Protected Lesson for non-enrolled user: Render Secure Locked Card */
                <div
                  style={{
                    aspectRatio: '16 / 9',
                    background: 'linear-gradient(135deg, #071120 0%, #0d1b35 100%)',
                    border: '1px solid var(--border-o)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '30px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '3rem', marginBottom: '14px' }}>🔒</div>
                  <h3 style={{ fontFamily: 'Bebas Neue', fontSize: '2.2rem', color: '#fff', letterSpacing: '1px' }}>
                    Curriculum Protected
                  </h3>
                  <p style={{ color: 'var(--text)', fontSize: '0.95rem', maxWidth: '480px', margin: '8px 0 22px' }}>
                    This video lesson is exclusive to enrolled athletes. Join now to gain unrestricted access to full
                    syllabus videos, guided drills, and personal progress tracking.
                  </p>
                  {isFree ? (
                    <button onClick={handleEnrollFree} disabled={loading} className="btn-primary">
                      {loading ? 'Processing...' : 'Enroll Free To Unlock'}
                    </button>
                  ) : (
                    <button onClick={() => setShowPaidNotice(true)} className="btn-primary">
                      Enroll In Program ({course.priceFormatted || `₹${course.price}`})
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Playlist Sidebar */}
            <aside className="playlist-sidebar-card">
              <div className="playlist-header">
                <div>
                  <div className="playlist-title">Course Playlist</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', letterSpacing: '0.5px' }}>
                    {completedCount} of {totalLessons} Lessons Completed ({progressPercent}%)
                  </div>
                </div>
                <div style={{ color: 'var(--orange)', fontFamily: 'Bebas Neue', fontSize: '1.4rem' }}>
                  {progressPercent}%
                </div>
              </div>

              {/* Scrollable Lesson Playlist */}
              <div className="playlist-scroll">
                {allLessons.map((item, idx) => {
                  const isActive = item.id === activeLesson?.id;
                  const isDone = completedLessons.includes(item.id);
                  const isLocked = !isEnrolled && !item.preview;

                  return (
                    <div
                      key={item.id}
                      className={`playlist-item ${isActive ? 'is-active' : ''} ${isLocked ? 'is-locked' : ''}`}
                      onClick={() => selectLesson(item)}
                      title={isLocked ? 'Locked lesson (Enrollment required)' : item.title}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                        <span style={{ fontSize: '0.9rem', flexShrink: 0 }}>
                          {isDone ? '✅' : isLocked ? '🔒' : isActive ? '▶️' : '⚪'}
                        </span>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <div
                            style={{
                              fontSize: '0.82rem',
                              fontWeight: isActive ? '700' : '500',
                              color: isActive ? '#fff' : isLocked ? 'var(--text-dim)' : 'var(--text)',
                              textDecoration: isDone ? 'line-through' : 'none',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {idx + 1}. {item.title}
                          </div>
                          {item.preview && !isEnrolled && (
                            <span style={{ color: '#34d399', fontSize: '0.65rem', textTransform: 'uppercase' }}>
                              Free Preview
                            </span>
                          )}
                          {lessonMediaMetaMap && lessonMediaMetaMap[item.id]?.hasVideo === false && (
                            <span style={{ color: 'var(--text-dim)', fontSize: '0.65rem', marginLeft: '6px' }}>
                              (Video Pending)
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', flexShrink: 0 }}>
                        {item.duration}
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* ── 2. MAIN HEADER & ENROLLMENT SIDEBAR ───────────────────────── */}
      <div className="course-detail-header" style={{ marginTop: '20px' }}>
        <div className="detail-main-info">
          <div className="tag" style={{ color: course.badgeColor || 'var(--orange)' }}>
            {course.badge || course.category}
          </div>
          <h1 className="detail-h1">{course.title}</h1>
          <div className="detail-tagline">{course.tagline}</div>
          <p className="detail-desc">{course.description}</p>

          {/* Quick Meta Row */}
          <div
            style={{
              display: 'flex',
              gap: '24px',
              padding: '18px 24px',
              background: 'rgba(13,27,53,0.7)',
              border: '1px solid var(--border)',
              marginBottom: '36px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--text-dim)' }}>
                Duration
              </div>
              <div style={{ fontWeight: '700', marginTop: '2px' }}>{course.duration || 'Self-Paced'}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--text-dim)' }}>
                Commitment
              </div>
              <div style={{ fontWeight: '700', marginTop: '2px' }}>{course.schedule || 'Flexible'}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--text-dim)' }}>
                Access Type
              </div>
              <div style={{ fontWeight: '700', color: isFree ? '#34d399' : 'var(--orange-light)', marginTop: '2px' }}>
                {isFree ? '100% Free Access' : 'Paid Program'}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Card */}
        <aside className="detail-card-sidebar">
          <div className="sidebar-price-row">
            <div className="sidebar-price-label">Program Tuition</div>
            <div className="sidebar-price-amount">
              {isFree ? 'FREE' : course.priceFormatted || `₹${course.price?.toLocaleString('en-IN')}`}
            </div>
          </div>

          <div className="sidebar-features">
            <div className="sidebar-feature-item">
              <span style={{ color: 'var(--orange)' }}>✓</span> Full access to syllabus &amp; video tutorials
            </div>
            <div className="sidebar-feature-item">
              <span style={{ color: 'var(--orange)' }}>✓</span> Structured weekly progression
            </div>
            <div className="sidebar-feature-item">
              <span style={{ color: 'var(--orange)' }}>✓</span> Multi-quality video streaming (1080p, 720p, 480p)
            </div>
            <div className="sidebar-feature-item">
              <span style={{ color: 'var(--orange)' }}>✓</span> FI7 Performance Tracking dashboard
            </div>
          </div>

          {/* Enrollment CTA Actions */}
          {isEnrolled ? (
            <div>
              <div
                style={{
                  background: 'rgba(16,185,129,0.15)',
                  border: '1px solid #10b981',
                  color: '#6ee7b7',
                  padding: '12px',
                  textAlign: 'center',
                  fontSize: '0.85rem',
                  marginBottom: '14px',
                }}
              >
                ✓ You are enrolled in this course
              </div>

              {/* Progress Track */}
              <div
                style={{
                  background: 'rgba(11,21,40,0.7)',
                  border: '1px solid var(--border)',
                  padding: '14px',
                  marginBottom: '16px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.76rem',
                    fontFamily: 'Barlow Condensed',
                    letterSpacing: '1px',
                    color: 'var(--text-dim)',
                    marginBottom: '8px',
                  }}
                >
                  <span>Curriculum Progress</span>
                  <strong style={{ color: progressPercent === 100 ? '#34d399' : 'var(--orange-light)' }}>
                    {completedCount} / {totalLessons} ({progressPercent}%)
                  </strong>
                </div>

                <div className="dash-progress-track">
                  <div
                    className={`dash-progress-fill ${progressPercent === 100 ? 'is-done' : ''}`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <Link href="/user/dashboard" className="btn-enroll-lg" style={{ display: 'block', textAlign: 'center' }}>
                Go To My Dashboard
              </Link>
            </div>
          ) : isFree ? (
            <button
              className="btn-enroll-lg"
              onClick={handleEnrollFree}
              disabled={loading}
              id="enroll-free-btn"
            >
              {loading
                ? 'Processing Enrollment...'
                : isAuthenticated
                ? 'Enroll Free Now'
                : 'Login To Enroll (Free)'}
            </button>
          ) : (
            <div>
              <button
                className="btn-enroll-lg"
                onClick={() => setShowPaidNotice(true)}
                id="purchase-course-btn"
              >
                Purchase Course
              </button>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-dim)',
                  textAlign: 'center',
                  marginTop: '10px',
                }}
              >
                Direct payment gateway integration launching soon.
              </div>
            </div>
          )}

          {showPaidNotice && (
            <div
              style={{
                marginTop: '18px',
                padding: '16px',
                background: 'rgba(240, 124, 32, 0.12)',
                border: '1px solid var(--border-o)',
                fontSize: '0.85rem',
                lineHeight: '1.5',
              }}
            >
              <div style={{ fontWeight: '700', color: 'var(--orange)', marginBottom: '4px' }}>
                Paid Enrollment Notice
              </div>
              <p style={{ color: 'var(--text)', marginBottom: '10px' }}>
                Online automated checkout is currently under scheduled payment gateway integration. To enroll in{' '}
                <strong>{course.title}</strong>, reserve your slot via our direct WhatsApp desk or book an assessment.
              </p>
              <a
                href={`https://wa.me/917012450410?text=${encodeURIComponent(
                  `Hi Fitnessinfu! I would like to enroll in the paid course: ${course.title} (${course.priceFormatted}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                style={{ display: 'block', textAlign: 'center', fontSize: '0.8rem', padding: '10px' }}
              >
                Message on WhatsApp
              </a>
            </div>
          )}
        </aside>
      </div>

      {/* ── 3. LEARNING OBJECTIVES ──────────────────────────────────── */}
      {course.learningObjectives && course.learningObjectives.length > 0 && (
        <section className="course-syllabus-section">
          <div className="section-headline-bar">What You Will Learn</div>
          <div className="learning-objectives-grid">
            {course.learningObjectives.map((obj, i) => (
              <div className="objective-card" key={i}>
                <span className="objective-check">✓</span>
                <span style={{ fontSize: '0.92rem', lineHeight: '1.5', color: 'var(--text)' }}>
                  {obj}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── 4. COMPLETE MODULES & SYLLABUS ──────────────────────────── */}
      {course.modules && course.modules.length > 0 && (
        <section className="course-syllabus-section" style={{ marginTop: '20px' }}>
          <div className="section-headline-bar">
            <span>Course Modules &amp; Syllabus</span>
            {isEnrolled && (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)', fontWeight: '400' }}>
                Select any lesson to play video or track completion
              </span>
            )}
          </div>

          <div className="modules-accordion">
            {course.modules.map((mod, modIdx) => (
              <div className="module-box" key={mod.id || modIdx}>
                <div className="module-box-header">
                  <div className="module-box-title">{mod.title}</div>
                  <div className="module-box-desc">{mod.description}</div>
                </div>
                <div className="lessons-list">
                  {mod.lessons?.map((lesson, lessIdx) => {
                    const canAccess = isEnrolled || lesson.preview;
                    const isLessonDone = completedLessons.includes(lesson.id);
                    const isActive = lesson.id === activeLesson?.id;
                    const isUpdating = updatingLessonId === lesson.id;

                    return (
                      <div
                        className="lesson-row"
                        key={lesson.id || lessIdx}
                        style={{
                          background: isActive ? 'rgba(240, 124, 32, 0.08)' : undefined,
                          borderColor: isActive ? 'var(--border-o)' : undefined,
                        }}
                      >
                        <div
                          className="lesson-left"
                          style={{ flexGrow: 1, cursor: canAccess ? 'pointer' : 'default' }}
                          onClick={() => selectLesson(lesson)}
                        >
                          <span className="lesson-status-icon">
                            {isEnrolled
                              ? isLessonDone
                                ? '✅'
                                : isActive
                                ? '▶️'
                                : '⚪'
                              : lesson.preview
                              ? '🔓'
                              : '🔒'}
                          </span>
                          <span
                            style={{
                              color: canAccess ? (isActive ? 'var(--orange-light)' : '#fff') : 'var(--text-dim)',
                              textDecoration: isLessonDone ? 'line-through' : 'none',
                              opacity: isLessonDone ? 0.75 : 1,
                              fontWeight: isActive ? '700' : '400',
                            }}
                          >
                            {lesson.title}
                          </span>
                          {lesson.preview && !isEnrolled && (
                            <span className="lesson-preview-tag">Free Preview</span>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <div style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                            {lesson.duration}
                          </div>

                          {/* Interactive Toggle for Enrolled User */}
                          {isEnrolled && (
                            <button
                              className={`lesson-toggle-btn ${isLessonDone ? 'is-completed' : ''}`}
                              onClick={() => handleToggleLesson(lesson.id)}
                              disabled={isUpdating}
                              title={isLessonDone ? 'Mark as incomplete' : 'Mark as complete'}
                            >
                              {isUpdating
                                ? 'Saving...'
                                : isLessonDone
                                ? '✓ Completed'
                                : 'Mark Complete'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
