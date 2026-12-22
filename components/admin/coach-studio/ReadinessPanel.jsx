'use client';

import { useState } from 'react';
import { Activity, ChevronDown, ChevronRight } from 'lucide-react';
import { READINESS_FIELDS } from '@/lib/coach-studio/constants';
import { getReadinessSummary } from '@/lib/coach-studio/helpers';

export default function ReadinessPanel({ readiness, onChange, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  const current = readiness || {
    sleep: null,
    stress: null,
    energy: null,
    muscleSoreness: null,
    hydration: null,
    comments: '',
  };

  const summary = getReadinessSummary(current);

  const setField = (key, val) => {
    onChange({
      ...current,
      [key]: val,
    });
  };

  return (
    <section className="cs-section-card" aria-labelledby="cs-readiness-heading">
      <div className="cs-section-header">
        <div className="cs-section-header-left">
          <button
            type="button"
            className="cs-section-title-btn"
            onClick={() => setOpen((p) => !p)}
            aria-expanded={open}
          >
            {open ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            <Activity size={18} color="#34d399" />
            <span id="cs-readiness-heading" className="cs-section-title-text">
              Training Readiness
            </span>
          </button>
          <span className="cs-badge cs-badge-fb">1–5 Wellness Scale</span>
        </div>

        <span className="cs-field-optional">
          {summary.count > 0
            ? `${summary.count}/5 rated · Avg ${summary.average}/5`
            : 'Optional pre-session check-in'}
        </span>
      </div>

      {open && (
        <div className="cs-section-body">
          <p className="cs-field-hint">
            Pre-session athlete readiness measures how prepared the athlete feels <em>before</em> training.
            It is kept separate from <strong>Exercise RPE</strong> and <strong>Final Session RPE</strong> (0–10 effort scales).
          </p>

          <div className="cs-readiness-grid">
            {READINESS_FIELDS.map((field) => {
              const value = current[field.key];
              return (
                <div key={field.key} className="cs-readiness-item">
                  <div className="cs-field-label">
                    <span>{field.label}</span>
                    <span className="cs-field-optional">
                      {value ? `${value}/5` : 'Not rated'}
                    </span>
                  </div>

                  <div className="cs-rating-row" role="radiogroup" aria-label={field.label}>
                    {[1, 2, 3, 4, 5].map((score) => {
                      const active = value === score;
                      return (
                        <button
                          key={score}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`cs-rating-btn ${active ? 'active-good' : ''}`}
                          onClick={() => setField(field.key, active ? null : score)}
                          title={`${field.label}: ${score}/5`}
                        >
                          {score}
                        </button>
                      );
                    })}
                  </div>

                  <p className="cs-field-hint" style={{ marginTop: 8 }}>{field.hint}</p>
                </div>
              );
            })}
          </div>

          <div className="cs-field">
            <label className="cs-field-label" htmlFor="readiness-comments">
              Readiness Comments
              <span className="cs-field-optional">Optional</span>
            </label>
            <textarea
              id="readiness-comments"
              className="admin-textarea"
              rows={2}
              value={current.comments || ''}
              onChange={(e) => setField('comments', e.target.value)}
              placeholder="e.g. Athlete reported tight hamstrings from yesterday's match; slight reduction in top-end sprint volume."
              maxLength={1500}
            />
          </div>
        </div>
      )}
    </section>
  );
}
