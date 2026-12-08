'use client';

import { useState } from 'react';

export default function AttendanceTracker({ initialStats = {} }) {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'info' | 'error', message: string }
  const [viewDate, setViewDate] = useState(() => {
    // Current date in Asia/Kolkata
    const today = stats.todayDate || new Date().toISOString().slice(0, 10);
    const [y, m] = today.split('-').map(Number);
    return new Date(y, m - 1, 1);
  });

  const markedDatesSet = new Set(stats.markedDates || []);
  const todayStr = stats.todayDate || new Date().toISOString().slice(0, 10);
  const isMarkedToday = stats.isMarkedToday || markedDatesSet.has(todayStr);

  const handleMarkAttendance = async () => {
    if (isMarkedToday || loading) return;

    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setStats(data.stats);
        setFeedback({
          type: 'success',
          message: data.alreadyMarked
            ? 'Attendance was already marked for today.'
            : '🎉 Attendance recorded! Daily discipline logged in Asia/Kolkata.',
        });
      } else {
        setFeedback({
          type: 'error',
          message: data.error || 'Failed to mark attendance. Please try again.',
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: 'Network error connecting to attendance service.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Calendar calculations
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth(); // 0-indexed
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const currentMonthName = monthNames[month];

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const totalDaysInMonth = lastDayOfMonth.getDate();

  // Day of week: 0=Sun, 1=Mon, ..., 6=Sat
  // We align with Monday as first column (0 = Mon, ..., 6 = Sun)
  let startDayOfWeek = firstDayOfMonth.getDay() - 1;
  if (startDayOfWeek === -1) startDayOfWeek = 6; // Sunday becomes 6

  const prevMonthLastDay = new Date(year, month, 0).getDate();

  const calendarDays = [];

  // Previous month trailing days
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthLastDay - i;
    const prevDate = new Date(year, month - 1, dayNum);
    const dateStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    calendarDays.push({
      day: dayNum,
      dateStr,
      isOutside: true,
      isAttended: markedDatesSet.has(dateStr),
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
    });
  }

  // Current month days
  for (let day = 1; day <= totalDaysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    calendarDays.push({
      day,
      dateStr,
      isOutside: false,
      isAttended: markedDatesSet.has(dateStr),
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
    });
  }

  // Next month leading days to complete the 7-column grid
  const remainingCells = 7 - (calendarDays.length % 7);
  if (remainingCells < 7) {
    for (let day = 1; day <= remainingCells; day++) {
      const nextDate = new Date(year, month + 1, day);
      const dateStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      calendarDays.push({
        day,
        dateStr,
        isOutside: true,
        isAttended: markedDatesSet.has(dateStr),
        isToday: dateStr === todayStr,
        isFuture: dateStr > todayStr,
      });
    }
  }

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const handleCurrentMonth = () => {
    const [y, m] = todayStr.split('-').map(Number);
    setViewDate(new Date(y, m - 1, 1));
  };

  const isViewingCurrentMonth =
    year === parseInt(todayStr.split('-')[0], 10) &&
    month === parseInt(todayStr.split('-')[1], 10) - 1;

  // Format today's human-readable date in India format
  const todayFormatted = new Date(`${todayStr}T12:00:00+05:30`).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <section className="attendance-section" id="daily-attendance-tracker">
      <div className="dash-section-header">
        <div>
          <div className="tag" style={{ marginBottom: '6px' }}>Training Discipline</div>
          <h2 className="dash-section-title">
            Daily <span className="accent">Attendance</span> Tracking
          </h2>
          <p className="dash-section-desc">
            Standardized to Asia/Kolkata timezone. Log in daily to build and protect your consecutive training streak.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', letterSpacing: '1px' }}>
            TIMEZONE: <strong>ASIA/KOLKATA (IST)</strong>
          </span>
        </div>
      </div>

      {feedback && (
        <div
          className={`auth-alert ${
            feedback.type === 'success' ? 'auth-alert-success' : 'auth-alert-error'
          }`}
          style={{ marginBottom: '20px' }}
        >
          <span>{feedback.message}</span>
          <button
            onClick={() => setFeedback(null)}
            style={{
              background: 'none',
              border: 'none',
              color: 'inherit',
              cursor: 'pointer',
              fontWeight: '700',
              marginLeft: '12px',
            }}
          >
            ✕
          </button>
        </div>
      )}

      <div className="attendance-grid">
        {/* Left Column: Today's Action Card + Key Metrics */}
        <div className="attendance-action-card">
          <div>
            <div className="attendance-action-header">
              <div>
                <div className="attendance-date-badge">Asia/Kolkata Standard Time</div>
                <div className="attendance-date-title">{todayFormatted}</div>
              </div>

              <div
                className={`attendance-status-pill ${
                  isMarkedToday ? 'status-pill-done' : 'status-pill-pending'
                }`}
              >
                {isMarkedToday ? '✓ Attended Today' : '⏳ Not Recorded'}
              </div>
            </div>

            <p style={{ color: 'var(--text)', fontSize: '0.88rem', lineHeight: '1.5' }}>
              {isMarkedToday
                ? "Excellent consistency! Your attendance for today has been registered in the database. Continue your training or review curriculum lessons below."
                : "Mark your presence today to maintain your workout streak and keep your training momentum going."}
            </p>

            {/* Attendance Key Metrics */}
            <div className="attendance-metrics-row">
              <div className="att-metric-box">
                <div className="att-metric-num">{stats.totalDays || 0}</div>
                <div className="att-metric-label">Total Days Logged</div>
              </div>
              <div className="att-metric-box">
                <div className="att-metric-num" style={{ color: 'var(--orange-light)' }}>
                  🔥 {stats.currentStreak || 0}
                </div>
                <div className="att-metric-label">Current Streak</div>
              </div>
              <div className="att-metric-box">
                <div className="att-metric-num" style={{ color: '#34d399' }}>
                  {stats.monthlyCount || 0}
                </div>
                <div className="att-metric-label">This Month ({stats.monthlyRate || 0}%)</div>
              </div>
            </div>
          </div>

          <div>
            {isMarkedToday ? (
              <div className="btn-attendance-marked" id="attendance-already-marked-status">
                <span>✓</span> Attendance Recorded Today
              </div>
            ) : (
              <button
                className="btn-attendance-mark"
                onClick={handleMarkAttendance}
                disabled={loading}
                id="mark-attendance-btn"
              >
                <span>⚡</span>
                {loading ? 'Recording Attendance...' : 'Mark Daily Attendance'}
              </button>
            )}
            <div
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-dim)',
                textAlign: 'center',
                marginTop: '10px',
                letterSpacing: '0.5px',
              }}
            >
              Enforced server-side: One attendance record per user per calendar day.
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Monthly Attendance Calendar */}
        <div className="attendance-calendar-card">
          <div className="calendar-nav-header">
            <div className="calendar-month-title">
              {currentMonthName} <span className="accent">{year}</span>
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={handlePrevMonth}
                className="calendar-nav-btn"
                title="Previous Month"
                aria-label="Previous Month"
              >
                ◀
              </button>
              {!isViewingCurrentMonth && (
                <button
                  onClick={handleCurrentMonth}
                  className="calendar-nav-btn"
                  title="Today's Month"
                >
                  Today
                </button>
              )}
              <button
                onClick={handleNextMonth}
                className="calendar-nav-btn"
                title="Next Month"
                aria-label="Next Month"
              >
                ▶
              </button>
            </div>
          </div>

          {/* Day of Week Headers */}
          <div className="calendar-grid-header">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div className="calendar-day-name" key={day}>
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="calendar-grid-body">
            {calendarDays.map((cell, idx) => {
              let cellClass = 'cal-cell';
              if (cell.isOutside) cellClass += ' cal-cell-outside';
              if (cell.isAttended) cellClass += ' cal-cell-attended';
              if (cell.isToday) cellClass += ' cal-cell-today';
              if (cell.isFuture && !cell.isToday) cellClass += ' cal-cell-future';
              if (!cell.isAttended && !cell.isToday && !cell.isFuture && !cell.isOutside) {
                cellClass += ' cal-cell-neutral';
              }

              return (
                <div
                  className={cellClass}
                  key={idx}
                  title={`${cell.dateStr}${cell.isAttended ? ' (Attended)' : cell.isToday ? ' (Today)' : ''}`}
                >
                  <span>{cell.day}</span>
                </div>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="calendar-legend-bar">
            <div className="legend-item">
              <span className="legend-box legend-box-attended"></span>
              <span>Attended</span>
            </div>
            <div className="legend-item">
              <span className="legend-box legend-box-today"></span>
              <span>Today</span>
            </div>
            <div className="legend-item">
              <span className="legend-box legend-box-neutral"></span>
              <span>Neutral / Rest</span>
            </div>
            <div className="legend-item">
              <span className="legend-box legend-box-future"></span>
              <span>Future</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
