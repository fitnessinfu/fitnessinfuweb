'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AttendanceTracker from '@/components/dashboard/AttendanceTracker';
import ProgressionTracker from '@/components/dashboard/ProgressionTracker';
import MyCoursesSection from '@/components/dashboard/MyCoursesSection';

export default function DashboardClient({
  user,
  enrollments = [],
  allCourses = [],
  attendanceStats = {},
  progression = {},
}) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } catch (err) {
      router.push('/');
    }
  };

  // Map progression by course ID and slug for seamless lookup
  const progressionMap = {};
  if (progression && progression.courses) {
    progression.courses.forEach((item) => {
      if (item.courseId) progressionMap[item.courseId] = item;
      if (item.slug) progressionMap[item.slug] = item;
    });
  }

  const completedCount = progression.completedCount || 0;
  const inProgressCount = progression.inProgressCount || 0;
  const overallProgress = progression.overallProgress || 0;
  const streak = attendanceStats.currentStreak || 0;

  return (
    <div className="dashboard-container">
      {/* Top Bar */}
      <div className="dashboard-topbar">
        <div className="dashboard-welcome">
          <div className="tag">Athlete Training Portal</div>
          <h1>
            Welcome Back, <span className="accent">{user.name}</span>
          </h1>
          <p>
            {user.email} · Account Status:{' '}
            <strong style={{ color: '#34d399' }}>Active Athlete Member</strong>
          </p>
        </div>

        <div className="dashboard-actions-header">
          <Link href="/courses" className="btn-dashboard-secondary">
            + Browse Catalog
          </Link>
          <Link href="/user/my-courses" className="btn-dashboard-secondary">
            My Courses ({enrollments.length})
          </Link>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="btn-dashboard-secondary btn-logout"
            id="dashboard-logout-btn"
          >
            {loggingOut ? 'Signing out...' : 'Sign Out'}
          </button>
        </div>
      </div>

      {/* Global Quick Metrics Row */}
      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-box-num">{enrollments.length}</div>
          <div className="stat-box-label">Enrolled Programs</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-num" style={{ color: 'var(--orange-light)' }}>
            🔥 {streak} {streak === 1 ? 'Day' : 'Days'}
          </div>
          <div className="stat-box-label">Attendance Streak</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-num" style={{ color: '#34d399' }}>
            {progression.totalLessonsCompleted || 0}
            <span style={{ fontSize: '1.5rem', color: 'var(--text-dim)', fontWeight: '400' }}>
              /{progression.totalLessonsAvailable || 0}
            </span>
          </div>
          <div className="stat-box-label">Lessons Completed</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-num">
            {overallProgress}%
          </div>
          <div className="stat-box-label">Overall Curriculum Progress</div>
        </div>
      </div>

      {/* 1. Daily Attendance Tracking System */}
      <AttendanceTracker initialStats={attendanceStats} />

      {/* 2. User Progression & Curriculum Mastery */}
      <ProgressionTracker progression={progression} />

      {/* 3. My Courses Section with Tabs and Locked Card Presentation */}
      <MyCoursesSection
        allCourses={allCourses}
        enrollments={enrollments}
        progressionMap={progressionMap}
      />
    </div>
  );
}
