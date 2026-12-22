'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Dumbbell,
  Shield,
  Layers,
  ArrowRight,
  ClipboardList,
  CalendarDays,
  FileEdit,
  CheckCircle2,
} from 'lucide-react';
import { SESSION_TYPES } from '@/lib/coach-studio/constants';
import SessionsTableClient from './SessionsTableClient';

export default function CoachStudioOverviewClient({
  initialStats,
  initialSessions,
  initialPagination,
}) {
  const [stats, setStats] = useState(
    initialStats || {
      totalSessions: 0,
      sessionsThisWeek: 0,
      draftSessions: 0,
      completedSessions: 0,
    }
  );

  const refreshStats = async () => {
    try {
      const res = await fetch('/api/admin/coach-studio/stats');
      const data = await res.json();
      if (data.success && data.stats) {
        setStats(data.stats);
      }
    } catch {
      // Non-blocking refresh
    }
  };

  return (
    <div className="admin-content">
      {/* Statistics */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="stat-icon" style={{ color: '#f07c20' }}>
            <ClipboardList size={26} />
          </div>
          <div className="stat-value">{stats.totalSessions}</div>
          <div className="stat-label">Total Sessions</div>
          {stats.byType && (
            <div className="stat-badge" style={{ background: 'rgba(240,124,32,0.12)', color: '#fb923c' }}>
              S&amp;C {stats.byType.strength_conditioning} · FB {stats.byType.football} · CB {stats.byType.combined}
            </div>
          )}
        </div>

        <div className="admin-stat-card">
          <div className="stat-icon" style={{ color: '#38bdf8' }}>
            <CalendarDays size={26} />
          </div>
          <div className="stat-value">{stats.sessionsThisWeek}</div>
          <div className="stat-label">Sessions This Week</div>
          {stats.weekRange && (
            <div className="stat-badge" style={{ background: 'rgba(56,189,248,0.12)', color: '#38bdf8' }}>
              {stats.weekRange.start} → {stats.weekRange.end}
            </div>
          )}
        </div>

        <div className="admin-stat-card">
          <div className="stat-icon" style={{ color: '#cbd5e1' }}>
            <FileEdit size={26} />
          </div>
          <div className="stat-value">{stats.draftSessions}</div>
          <div className="stat-label">Draft Sessions</div>
          <div className="stat-badge" style={{ background: 'rgba(148,163,184,0.15)', color: '#cbd5e1' }}>
            Auto-saved to MongoDB
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="stat-icon" style={{ color: '#4ade80' }}>
            <CheckCircle2 size={26} />
          </div>
          <div className="stat-value">{stats.completedSessions}</div>
          <div className="stat-label">Completed Sessions</div>
          <div className="stat-badge" style={{ background: 'rgba(34,197,94,0.12)', color: '#4ade80' }}>
            Ready for review &amp; PDF
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: 12 }}>
        <h2 className="admin-card-title" style={{ marginBottom: 14 }}>
          Create a Coaching Session
        </h2>
        <div className="cs-quick-grid">
          <Link
            href={SESSION_TYPES.strength_conditioning.route}
            className="cs-quick-card cs-quick-card-sc"
          >
            <div className="cs-quick-icon">
              <Dumbbell size={22} />
            </div>
            <div className="cs-quick-title">Strength &amp; Conditioning Planner</div>
            <p className="cs-quick-desc">
              {SESSION_TYPES.strength_conditioning.description}
            </p>
            <span className="cs-quick-cta">
              Start S&amp;C Session <ArrowRight size={14} />
            </span>
          </Link>

          <Link
            href={SESSION_TYPES.football.route}
            className="cs-quick-card cs-quick-card-fb"
          >
            <div className="cs-quick-icon">
              <Shield size={22} />
            </div>
            <div className="cs-quick-title">Football Planner</div>
            <p className="cs-quick-desc">
              {SESSION_TYPES.football.description}
            </p>
            <span className="cs-quick-cta" style={{ color: '#34d399' }}>
              Start Football Session <ArrowRight size={14} />
            </span>
          </Link>

          <Link
            href={SESSION_TYPES.combined.route}
            className="cs-quick-card cs-quick-card-cb"
          >
            <div className="cs-quick-icon">
              <Layers size={22} />
            </div>
            <div className="cs-quick-title">Combined Session Planner</div>
            <p className="cs-quick-desc">
              {SESSION_TYPES.combined.description}
            </p>
            <span className="cs-quick-cta" style={{ color: '#60a5fa' }}>
              Start Combined Session <ArrowRight size={14} />
            </span>
          </Link>
        </div>
      </div>

      {/* Recent Sessions */}
      <SessionsTableClient
        heading="Recent Sessions"
        initialSessions={initialSessions}
        initialPagination={initialPagination}
        defaultLimit={8}
        showSorting={false}
        onDataChanged={refreshStats}
      />
    </div>
  );
}
