'use client';

import { useState } from 'react';
import { Copy, X } from 'lucide-react';
import { getTodayDateInputValue } from '@/lib/coach-studio/constants';

function DuplicateSessionForm({ session, loading, onConfirm, onCancel }) {
  const [sessionName, setSessionName] = useState(
    `${session.sessionName || 'Untitled Session'} (Copy)`
  );
  const [sessionDate, setSessionDate] = useState(getTodayDateInputValue());
  const [participantName, setParticipantName] = useState(session.participantName || '');
  const [teamName, setTeamName] = useState(session.teamName || '');

  const isTeam = session.participantType === 'team';

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm?.({
      sessionName: sessionName.trim() || `${session.sessionName || 'Untitled Session'} (Copy)`,
      sessionDate,
      participantName: participantName.trim(),
      teamName: teamName.trim(),
    });
  };

  return (
    <form className="admin-modal-box" style={{ maxWidth: 500 }} onSubmit={handleSubmit}>
      <div className="admin-modal-header" style={{ padding: '18px 22px', marginBottom: 0 }}>
        <h2 id="cs-dup-title" className="admin-card-title" style={{ fontSize: '1.3rem', gap: 10 }}>
          <Copy size={18} color="#f07c20" />
          Duplicate Session as Draft
        </h2>
        <button
          type="button"
          className="admin-modal-close"
          onClick={onCancel}
          disabled={loading}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>
      </div>

      <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p className="cs-field-hint" style={{ fontSize: '0.84rem' }}>
          Creates a new independent session with its own ID, resets status to <strong>Draft</strong>,
          and keeps the original session untouched.
        </p>

        <div className="cs-field">
          <label className="cs-field-label" htmlFor="dup-name">New Session Name</label>
          <input
            id="dup-name"
            type="text"
            className="admin-input"
            value={sessionName}
            onChange={(e) => setSessionName(e.target.value)}
            required
            maxLength={200}
          />
        </div>

        <div className="cs-grid-2">
          <div className="cs-field">
            <label className="cs-field-label" htmlFor="dup-date">New Session Date</label>
            <input
              id="dup-date"
              type="date"
              className="admin-input"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              required
            />
          </div>

          {isTeam ? (
            <div className="cs-field">
              <label className="cs-field-label" htmlFor="dup-team">Team / Squad</label>
              <input
                id="dup-team"
                type="text"
                className="admin-input"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g. U17 Squad"
                maxLength={200}
              />
            </div>
          ) : (
            <div className="cs-field">
              <label className="cs-field-label" htmlFor="dup-athlete">Athlete / Client</label>
              <input
                id="dup-athlete"
                type="text"
                className="admin-input"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="e.g. Arjun Nair"
                maxLength={200}
              />
            </div>
          )}
        </div>
      </div>

      <div className="admin-modal-actions">
        <button
          type="button"
          className="btn-admin-secondary btn-admin-sm"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </button>
        <button type="submit" className="btn-admin-primary btn-admin-sm" disabled={loading}>
          <Copy size={14} />
          {loading ? 'Duplicating...' : 'Duplicate as Draft'}
        </button>
      </div>
    </form>
  );
}

export default function DuplicateSessionModal({
  open,
  session,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open || !session) return null;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cs-dup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel?.();
      }}
    >
      <DuplicateSessionForm
        key={session.id || session.sessionName || 'dup'}
        session={session}
        loading={loading}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    </div>
  );
}
