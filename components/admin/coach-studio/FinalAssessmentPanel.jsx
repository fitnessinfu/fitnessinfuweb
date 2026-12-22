'use client';

import { ClipboardCheck, Info } from 'lucide-react';
import RpeScaleInput from './RpeScaleInput';

export default function FinalAssessmentPanel({ session, onChange }) {
  return (
    <section className="cs-section-card" aria-labelledby="cs-final-assessment-heading">
      <div className="cs-section-header">
        <div className="cs-section-header-left">
          <ClipboardCheck size={18} color="#f07c20" />
          <h2 id="cs-final-assessment-heading" className="cs-section-title-text">
            Final Session Assessment
          </h2>
          <span className="cs-badge cs-badge-sc">Post-Session</span>
        </div>
      </div>

      <div className="cs-section-body">
        <div className="cs-rpe-callout">
          <Info size={16} color="#f07c20" style={{ flexShrink: 0 }} />
          <span>
            <strong>Session RPE</strong> captures the overall effort of the <em>entire training session</em> and is stored separately from each individual exercise&apos;s <strong>Exercise RPE</strong>.
          </span>
        </div>

        <div className="cs-grid-2" style={{ alignItems: 'start' }}>
          <RpeScaleInput
            id="session-rpe"
            label="Final Session RPE (0–10)"
            hint="Click a rating to select; click again to clear. Typically collected 15–30 minutes after training."
            value={session.sessionRPE}
            onChange={(val) => onChange({ sessionRPE: val })}
          />

          <div className="cs-field">
            <label className="cs-field-label" htmlFor="actual-duration">
              Actual Duration (minutes)
              <span className="cs-field-optional">Planned: {session.plannedDuration || '—'} min</span>
            </label>
            <input
              id="actual-duration"
              type="number"
              min={1}
              max={600}
              className="admin-input"
              value={session.actualDuration ?? ''}
              onChange={(e) =>
                onChange({
                  actualDuration: e.target.value === '' ? null : Number(e.target.value),
                })
              }
              placeholder="e.g. 65"
            />
            <p className="cs-field-hint">
              Record how long the session actually ran (used later for session-load calculations).
            </p>
          </div>
        </div>

        <div className="cs-grid-2">
          <div className="cs-field">
            <label className="cs-field-label" htmlFor="coach-feedback">
              Coach Feedback
              <span className="cs-field-optional">Optional</span>
            </label>
            <textarea
              id="coach-feedback"
              className="admin-textarea"
              rows={3}
              value={session.coachFeedback || ''}
              onChange={(e) => onChange({ coachFeedback: e.target.value })}
              placeholder="Key takeaways on athlete execution, intensity management, or areas to progress next session..."
              maxLength={4000}
            />
          </div>

          <div className="cs-field">
            <label className="cs-field-label" htmlFor="session-notes">
              General Session Notes
              <span className="cs-field-optional">Optional</span>
            </label>
            <textarea
              id="session-notes"
              className="admin-textarea"
              rows={3}
              value={session.notes || ''}
              onChange={(e) => onChange({ notes: e.target.value })}
              placeholder="Logistics, weather, equipment adjustments, or follow-up reminders..."
              maxLength={4000}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
