'use client';

import { RPE_LABELS } from '@/lib/coach-studio/constants';

export default function RpeScaleInput({
  id,
  label = 'RPE (0–10)',
  hint,
  value,
  onChange,
  compact = false,
}) {
  const numericValue =
    value === null || value === undefined || value === '' ? null : Number(value);

  return (
    <div className="cs-field">
      <div className="cs-field-label">
        <label htmlFor={id}>{label}</label>
        <span className="cs-field-optional">
          {numericValue !== null && Number.isFinite(numericValue)
            ? `${numericValue}/10 · ${RPE_LABELS[Math.round(numericValue)] || ''}`
            : 'Optional'}
        </span>
      </div>

      {compact ? (
        <select
          id={id}
          className="admin-select"
          value={numericValue !== null && Number.isFinite(numericValue) ? String(numericValue) : ''}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        >
          <option value="">Not set</option>
          {Array.from({ length: 11 }, (_, n) => (
            <option key={n} value={n}>
              {n} — {RPE_LABELS[n]}
            </option>
          ))}
        </select>
      ) : (
        <div className="cs-rpe-strip" role="radiogroup" aria-label={label}>
          {Array.from({ length: 11 }, (_, n) => {
            const selected = numericValue === n;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`cs-rpe-btn ${selected ? 'active' : ''}`}
                title={`${n} — ${RPE_LABELS[n]}`}
                onClick={() => onChange(selected ? null : n)}
              >
                {n}
              </button>
            );
          })}
        </div>
      )}

      {hint && <p className="cs-field-hint">{hint}</p>}
    </div>
  );
}
