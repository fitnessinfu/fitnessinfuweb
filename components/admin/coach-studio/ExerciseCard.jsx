'use client';

import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  ChevronDown,
  ChevronRight,
  Copy,
  Trash2,
} from 'lucide-react';
import RpeScaleInput from './RpeScaleInput';

export default function ExerciseCard({
  exercise,
  index,
  defaultExpanded = false,
  onUpdate,
  onDuplicate,
  onRemove,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: exercise.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const summaryParts = [
    exercise.sets ? `${exercise.sets} sets` : null,
    exercise.repetitions || null,
    exercise.load || null,
    exercise.exerciseRPE !== null && exercise.exerciseRPE !== undefined
      ? `Ex. RPE ${exercise.exerciseRPE}/10`
      : null,
    exercise.restInterval ? `Rest ${exercise.restInterval}` : null,
  ].filter(Boolean);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`cs-item-card ${isDragging ? 'is-dragging' : ''}`}
    >
      <div className="cs-item-header">
        <div className="cs-item-header-left">
          <button
            type="button"
            className="cs-drag-handle"
            {...attributes}
            {...listeners}
            aria-label={`Reorder exercise ${exercise.exerciseName || index + 1}`}
            title="Drag to reorder"
          >
            <GripVertical size={15} />
          </button>

          <span className="cs-item-index">{index + 1}</span>

          <button
            type="button"
            className="cs-item-summary"
            onClick={() => setExpanded((p) => !p)}
            aria-expanded={expanded}
          >
            <span className="cs-item-title">
              {exercise.exerciseName || 'New Exercise (click to edit)'}
            </span>
            <span className="cs-item-meta">
              {summaryParts.length > 0
                ? summaryParts.join(' · ')
                : 'No sets/reps entered yet'}
            </span>
          </button>
        </div>

        <div className="cs-row-actions">
          <button
            type="button"
            className="cs-icon-btn"
            onClick={() => setExpanded((p) => !p)}
            title={expanded ? 'Collapse exercise' : 'Expand exercise'}
            aria-label={expanded ? 'Collapse exercise' : 'Expand exercise'}
          >
            {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
          </button>
          <button
            type="button"
            className="cs-icon-btn"
            onClick={onDuplicate}
            title="Duplicate exercise"
            aria-label="Duplicate exercise"
          >
            <Copy size={14} />
          </button>
          <button
            type="button"
            className="cs-icon-btn cs-icon-btn-danger"
            onClick={onRemove}
            title="Remove exercise"
            aria-label="Remove exercise"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="cs-item-body">
          <div className="cs-grid-2">
            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-name`}>
                Exercise Name
              </label>
              <input
                id={`${exercise.id}-name`}
                type="text"
                className="admin-input"
                value={exercise.exerciseName || ''}
                onChange={(e) => onUpdate({ exerciseName: e.target.value })}
                placeholder="e.g. Back Squat, Romanian Deadlift, Box Jump"
                maxLength={200}
              />
            </div>
            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-equip`}>
                Equipment
                <span className="cs-field-optional">Optional</span>
              </label>
              <input
                id={`${exercise.id}-equip`}
                type="text"
                className="admin-input"
                value={exercise.equipment || ''}
                onChange={(e) => onUpdate({ equipment: e.target.value })}
                placeholder="e.g. Barbell + Rack, Bodyweight, Dumbbells"
                maxLength={200}
              />
            </div>
          </div>

          <div className="cs-grid-4">
            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-sets`}>Sets</label>
              <input
                id={`${exercise.id}-sets`}
                type="text"
                className="admin-input"
                value={exercise.sets || ''}
                onChange={(e) => onUpdate({ sets: e.target.value })}
                placeholder="e.g. 4"
                maxLength={60}
              />
            </div>

            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-reps`}>
                Repetitions / Work
              </label>
              <input
                id={`${exercise.id}-reps`}
                type="text"
                className="admin-input"
                value={exercise.repetitions || ''}
                onChange={(e) => onUpdate({ repetitions: e.target.value })}
                placeholder="e.g. 8–10 reps, 30s, 20m, AMRAP"
                maxLength={100}
              />
            </div>

            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-load`}>
                External Load / BW
              </label>
              <input
                id={`${exercise.id}-load`}
                type="text"
                className="admin-input"
                value={exercise.load || ''}
                onChange={(e) => onUpdate({ load: e.target.value })}
                placeholder="e.g. 60 kg, BW, +10 kg"
                maxLength={100}
              />
            </div>

            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-intensity`}>
                Intensity
              </label>
              <input
                id={`${exercise.id}-intensity`}
                type="text"
                className="admin-input"
                value={exercise.intensity || ''}
                onChange={(e) => onUpdate({ intensity: e.target.value })}
                placeholder="e.g. 75% 1RM, Moderate, Max"
                maxLength={100}
              />
            </div>
          </div>

          <div className="cs-grid-3">
            <RpeScaleInput
              id={`${exercise.id}-rpe`}
              label="Exercise RPE (0–10)"
              hint="Perceived effort for this exercise only (separate from Final Session RPE)."
              value={exercise.exerciseRPE}
              onChange={(val) => onUpdate({ exerciseRPE: val })}
              compact
            />

            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-rest`}>
                Rest Interval
              </label>
              <input
                id={`${exercise.id}-rest`}
                type="text"
                className="admin-input"
                value={exercise.restInterval || ''}
                onChange={(e) => onUpdate({ restInterval: e.target.value })}
                placeholder="e.g. 90 sec, 2–3 min"
                maxLength={80}
              />
            </div>

            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-tempo`}>
                Tempo
                <span className="cs-field-optional">Optional</span>
              </label>
              <input
                id={`${exercise.id}-tempo`}
                type="text"
                className="admin-input"
                value={exercise.tempo || ''}
                onChange={(e) => onUpdate({ tempo: e.target.value })}
                placeholder="e.g. 3-1-1-0"
                maxLength={60}
              />
            </div>
          </div>

          <div className="cs-field">
            <label className="cs-field-label" htmlFor={`${exercise.id}-instr`}>
              Coaching Instructions
              <span className="cs-field-optional">Optional</span>
            </label>
            <textarea
              id={`${exercise.id}-instr`}
              className="admin-textarea"
              rows={2}
              value={exercise.coachingInstructions || ''}
              onChange={(e) => onUpdate({ coachingInstructions: e.target.value })}
              placeholder="Key movement cues, setup position, breathing, and execution tips..."
              maxLength={3000}
            />
          </div>

          <div className="cs-grid-2">
            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-mod`}>
                Modifications / Regressions
                <span className="cs-field-optional">Optional</span>
              </label>
              <textarea
                id={`${exercise.id}-mod`}
                className="admin-textarea"
                rows={2}
                value={exercise.modifications || ''}
                onChange={(e) => onUpdate({ modifications: e.target.value })}
                placeholder="Easier or joint-friendly alternative if needed..."
                maxLength={2000}
              />
            </div>

            <div className="cs-field">
              <label className="cs-field-label" htmlFor={`${exercise.id}-notes`}>
                Exercise Notes
                <span className="cs-field-optional">Optional</span>
              </label>
              <textarea
                id={`${exercise.id}-notes`}
                className="admin-textarea"
                rows={2}
                value={exercise.notes || ''}
                onChange={(e) => onUpdate({ notes: e.target.value })}
                placeholder="Extra coach reminders or target progression..."
                maxLength={2000}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
