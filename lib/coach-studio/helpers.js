import { SESSION_TYPES, SESSION_STATUSES } from './constants.js';

/**
 * Escapes special regex characters to prevent ReDoS and regex injection in MongoDB queries.
 */
export function escapeRegex(value) {
  if (!value || typeof value !== 'string') return '';
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function formatSessionDate(dateStr) {
  if (!dateStr) return 'Unscheduled';
  try {
    const parts = String(dateStr).split('-');
    if (parts.length === 3) {
      const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(date);
    }
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return String(dateStr);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return String(dateStr);
  }
}

export function formatDateTime(value) {
  if (!value) return '—';
  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    return '—';
  }
}

export function getSessionTypeMeta(sessionType) {
  return SESSION_TYPES[sessionType] || {
    value: sessionType || 'unknown',
    label: sessionType || 'Session',
    shortLabel: 'Session',
    route: '/admin/coach-studio/new',
    description: '',
    badgeClass: 'cs-badge-sc',
  };
}

export function getSessionStatusMeta(status) {
  return SESSION_STATUSES[status] || SESSION_STATUSES.draft;
}

export function getParticipantDisplay(session) {
  if (!session) return '—';
  if (session.participantType === 'sample') {
    return session.participantName || session.teamName || 'Sample Programme';
  }
  if (session.participantType === 'team') {
    return session.teamName || session.participantName || 'Unassigned Team';
  }
  return session.participantName || session.teamName || 'Unassigned Athlete';
}

export function countSessionContents(session) {
  const sections = Array.isArray(session?.sections) ? session.sections : [];
  let exerciseCount = 0;
  let drillCount = 0;
  for (const sec of sections) {
    if (sec.contentType === 'exercises' && Array.isArray(sec.exercises)) {
      exerciseCount += sec.exercises.length;
    } else if (sec.contentType === 'drills' && Array.isArray(sec.drills)) {
      drillCount += sec.drills.length;
    }
  }
  return {
    sectionCount: sections.length,
    exerciseCount,
    drillCount,
    totalItems: exerciseCount + drillCount,
  };
}

export function getReadinessSummary(readiness) {
  if (!readiness) return { count: 0, average: null };
  const values = [
    readiness.sleep,
    readiness.stress,
    readiness.energy,
    readiness.muscleSoreness,
    readiness.hydration,
  ].filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (values.length === 0) return { count: 0, average: null };
  const avg = values.reduce((acc, v) => acc + v, 0) / values.length;
  return { count: values.length, average: Math.round(avg * 10) / 10 };
}

export function getStartOfCurrentWeekDate() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1 = Mon
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() + diffToMonday);
  return monday;
}

export function getStartOfCurrentWeekISO() {
  const monday = getStartOfCurrentWeekDate();
  const yyyy = monday.getFullYear();
  const mm = String(monday.getMonth() + 1).padStart(2, '0');
  const dd = String(monday.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getEndOfCurrentWeekISO() {
  const monday = getStartOfCurrentWeekDate();
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const yyyy = sunday.getFullYear();
  const mm = String(sunday.getMonth() + 1).padStart(2, '0');
  const dd = String(sunday.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function sanitizeFilename(name) {
  const base = String(name || 'coaching-session')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || 'coaching-session';
}
