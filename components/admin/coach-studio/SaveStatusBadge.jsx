'use client';

import { CheckCircle2, CloudOff, Loader2, Clock } from 'lucide-react';

export default function SaveStatusBadge({ status, lastSavedAt, errorMessage }) {
  if (status === 'saving') {
    return (
      <span className="cs-save-pill cs-save-saving" aria-live="polite">
        <Loader2 size={14} className="animate-spin" style={{ animation: 'csSpin 1s linear infinite' }} />
        Saving...
        <style jsx>{`@keyframes csSpin { to { transform: rotate(360deg); } }`}</style>
      </span>
    );
  }

  if (status === 'error') {
    return (
      <span
        className="cs-save-pill cs-save-error"
        role="alert"
        title={errorMessage || 'Save failed. Please retry.'}
      >
        <CloudOff size={14} />
        Save Failed
      </span>
    );
  }

  if (status === 'unsaved') {
    return (
      <span className="cs-save-pill cs-save-unsaved" aria-live="polite">
        <Clock size={14} />
        Unsaved Changes
      </span>
    );
  }

  if (status === 'saved') {
    const timeLabel = lastSavedAt
      ? new Intl.DateTimeFormat('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date(lastSavedAt))
      : null;
    return (
      <span className="cs-save-pill cs-save-saved" aria-live="polite">
        <CheckCircle2 size={14} />
        Saved{timeLabel ? ` · ${timeLabel}` : ''}
      </span>
    );
  }

  return null;
}
