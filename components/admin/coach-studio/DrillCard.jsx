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

const DRILL_GROUPS = [
  { key: 'basic', label: '1. Basic Information' },
  { key: 'org', label: '2. Organisation & Setup' },
  { key: 'exec', label: '3. Execution' },
  { key: 'coaching', label: '4. Coaching Points' },
  { key: 'progressions', label: '5. Progressions & Regressions' },
  { key: 'safety', label: '6. Safety' },
  { key: 'observations', label: '7. Coach Observations' },
];

export default function DrillCard({
  drill,
  index,
  defaultExpanded = false,
  onUpdate,
  onDuplicate,
  onRemove,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [openGroups, setOpenGroups] = useState({
    basic: true,
    org: false,
    exec: false,
    coaching: false,
    progressions: false,
    safety: false,
    observations: false,
  });

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: drill.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const groupCompletion = (key) => {
    switch (key) {
      case 'basic':
        return Boolean(drill.drillName || drill.objective || drill.duration || drill.areaDimensions || drill.playerCount || drill.equipment);
      case 'org':
        return Boolean(drill.organisation || drill.setup);
      case 'exec':
        return Boolean(drill.executionInstructions || drill.rules || drill.dos || drill.donts);
      case 'coaching':
        return Boolean(drill.coachingPoints);
      case 'progressions':
        return Boolean(drill.progression || drill.regression);
      case 'safety':
        return Boolean(drill.safetyConsiderations);
      case 'observations':
        return Boolean(drill.coachObservations);
      default:
        return false;
    }
  };

  const summaryParts = [
    drill.duration || null,
    drill.areaDimensions || null,
    drill.playerCount ? `${drill.playerCount} players` : null,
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
            aria-label={`Reorder drill ${drill.drillName || index + 1}`}
            title="Drag to reorder"
          >
            <GripVertical size={15} />
          </button>

          <span className="cs-item-index cs-item-index-drill">D{index + 1}</span>

          <button
            type="button"
            className="cs-item-summary"
            onClick={() => setExpanded((p) => !p)}
            aria-expanded={expanded}
          >
            <span className="cs-item-title">
              {drill.drillName || 'New Football Drill (click to edit)'}
            </span>
            <span className="cs-item-meta">
              {summaryParts.length > 0
                ? summaryParts.join(' · ')
                : drill.objective || 'Open to fill drill details'}
            </span>
          </button>
        </div>

        <div className="cs-row-actions">
          <button
            type="button"
            className="cs-icon-btn"
            onClick={() => setExpanded((p) => !p)}
            title={expanded ? 'Collapse drill' : 'Expand drill'}
            aria-label={expanded ? 'Collapse drill' : 'Expand drill'}
          >
            {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
          </button>
          <button
            type="button"
            className="cs-icon-btn"
            onClick={onDuplicate}
            title="Duplicate drill"
            aria-label="Duplicate drill"
          >
            <Copy size={14} />
          </button>
          <button
            type="button"
            className="cs-icon-btn cs-icon-btn-danger"
            onClick={onRemove}
            title="Delete drill"
            aria-label="Delete drill"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="cs-item-body">
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              style={{ fontSize: '0.7rem', padding: '4px 10px' }}
              onClick={() =>
                setOpenGroups({
                  basic: true,
                  org: true,
                  exec: true,
                  coaching: true,
                  progressions: true,
                  safety: true,
                  observations: true,
                })
              }
            >
              Expand All Groups
            </button>
            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              style={{ fontSize: '0.7rem', padding: '4px 10px' }}
              onClick={() =>
                setOpenGroups({
                  basic: true,
                  org: false,
                  exec: false,
                  coaching: false,
                  progressions: false,
                  safety: false,
                  observations: false,
                })
              }
            >
              Collapse Optional
            </button>
          </div>

          {DRILL_GROUPS.map((group) => {
            const isOpen = openGroups[group.key];
            const filled = groupCompletion(group.key);
            return (
              <div key={group.key} className="cs-drill-group">
                <button
                  type="button"
                  className="cs-drill-group-toggle"
                  onClick={() => toggleGroup(group.key)}
                  aria-expanded={isOpen}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    {group.label}
                  </span>
                  <span
                    className="cs-field-optional"
                    style={{ color: filled ? '#34d399' : 'rgba(255,255,255,0.4)' }}
                  >
                    {filled ? 'Has content' : 'Optional'}
                  </span>
                </button>

                {isOpen && (
                  <div className="cs-drill-group-body">
                    {group.key === 'basic' && (
                      <>
                        <div className="cs-grid-2">
                          <div className="cs-field">
                            <label className="cs-field-label" htmlFor={`${drill.id}-name`}>
                              Drill Name
                            </label>
                            <input
                              id={`${drill.id}-name`}
                              type="text"
                              className="admin-input"
                              value={drill.drillName || ''}
                              onChange={(e) => onUpdate({ drillName: e.target.value })}
                              placeholder="e.g. 4v2 Directional Rondo"
                              maxLength={200}
                            />
                          </div>

                          <div className="cs-field">
                            <label className="cs-field-label" htmlFor={`${drill.id}-duration`}>
                              Duration
                            </label>
                            <input
                              id={`${drill.id}-duration`}
                              type="text"
                              className="admin-input"
                              value={drill.duration || ''}
                              onChange={(e) => onUpdate({ duration: e.target.value })}
                              placeholder="e.g. 15 min (3 × 4 min, 1 min rest)"
                              maxLength={80}
                            />
                          </div>
                        </div>

                        <div className="cs-field">
                          <label className="cs-field-label" htmlFor={`${drill.id}-obj`}>
                            Objective
                          </label>
                          <textarea
                            id={`${drill.id}-obj`}
                            className="admin-textarea"
                            rows={2}
                            value={drill.objective || ''}
                            onChange={(e) => onUpdate({ objective: e.target.value })}
                            placeholder="What tactical, technical, or physical outcome should players achieve?"
                            maxLength={1500}
                          />
                        </div>

                        <div className="cs-grid-3">
                          <div className="cs-field">
                            <label className="cs-field-label" htmlFor={`${drill.id}-area`}>
                              Area Dimensions
                            </label>
                            <input
                              id={`${drill.id}-area`}
                              type="text"
                              className="admin-input"
                              value={drill.areaDimensions || ''}
                              onChange={(e) => onUpdate({ areaDimensions: e.target.value })}
                              placeholder="e.g. 15m × 20m"
                              maxLength={120}
                            />
                          </div>

                          <div className="cs-field">
                            <label className="cs-field-label" htmlFor={`${drill.id}-players`}>
                              Number of Players
                            </label>
                            <input
                              id={`${drill.id}-players`}
                              type="text"
                              className="admin-input"
                              value={drill.playerCount || ''}
                              onChange={(e) => onUpdate({ playerCount: e.target.value })}
                              placeholder="e.g. 12 (2 groups of 6)"
                              maxLength={100}
                            />
                          </div>

                          <div className="cs-field">
                            <label className="cs-field-label" htmlFor={`${drill.id}-equip`}>
                              Equipment
                            </label>
                            <input
                              id={`${drill.id}-equip`}
                              type="text"
                              className="admin-input"
                              value={drill.equipment || ''}
                              onChange={(e) => onUpdate({ equipment: e.target.value })}
                              placeholder="e.g. 8 cones, 4 balls, 2 bibs"
                              maxLength={500}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {group.key === 'org' && (
                      <div className="cs-grid-2">
                        <div className="cs-field">
                          <label className="cs-field-label" htmlFor={`${drill.id}-org`}>
                            Organisation
                          </label>
                          <textarea
                            id={`${drill.id}-org`}
                            className="admin-textarea"
                            rows={3}
                            value={drill.organisation || ''}
                            onChange={(e) => onUpdate({ organisation: e.target.value })}
                            placeholder="How players are grouped, team colours, rotation order, and work:rest blocks..."
                            maxLength={3000}
                          />
                        </div>

                        <div className="cs-field">
                          <label className="cs-field-label" htmlFor={`${drill.id}-setup`}>
                            Setup
                          </label>
                          <textarea
                            id={`${drill.id}-setup`}
                            className="admin-textarea"
                            rows={3}
                            value={drill.setup || ''}
                            onChange={(e) => onUpdate({ setup: e.target.value })}
                            placeholder="Cone placement, goal positions, spare ball locations, and starting positions..."
                            maxLength={3000}
                          />
                        </div>
                      </div>
                    )}

                    {group.key === 'exec' && (
                      <>
                        <div className="cs-field">
                          <label className="cs-field-label" htmlFor={`${drill.id}-exec`}>
                            Execution Instructions
                          </label>
                          <textarea
                            id={`${drill.id}-exec`}
                            className="admin-textarea"
                            rows={3}
                            value={drill.executionInstructions || ''}
                            onChange={(e) => onUpdate({ executionInstructions: e.target.value })}
                            placeholder="Step-by-step description of how the drill flows from start to restart..."
                            maxLength={4000}
                          />
                        </div>

                        <div className="cs-field">
                          <label className="cs-field-label" htmlFor={`${drill.id}-rules`}>
                            Rules
                          </label>
                          <textarea
                            id={`${drill.id}-rules`}
                            className="admin-textarea"
                            rows={2}
                            value={drill.rules || ''}
                            onChange={(e) => onUpdate({ rules: e.target.value })}
                            placeholder="Touch limits, scoring conditions, out-of-bounds restarts, defender swaps..."
                            maxLength={3000}
                          />
                        </div>

                        <div className="cs-grid-2">
                          <div className="cs-field">
                            <label className="cs-field-label" htmlFor={`${drill.id}-dos`} style={{ color: '#34d399' }}>
                              Do&apos;s
                            </label>
                            <textarea
                              id={`${drill.id}-dos`}
                              className="admin-textarea"
                              rows={2}
                              value={drill.dos || ''}
                              onChange={(e) => onUpdate({ dos: e.target.value })}
                              placeholder="e.g. Scan before receiving; keep body open to both lanes..."
                              maxLength={2500}
                            />
                          </div>

                          <div className="cs-field">
                            <label className="cs-field-label" htmlFor={`${drill.id}-donts`} style={{ color: '#f87171' }}>
                              Don&apos;ts
                            </label>
                            <textarea
                              id={`${drill.id}-donts`}
                              className="admin-textarea"
                              rows={2}
                              value={drill.donts || ''}
                              onChange={(e) => onUpdate({ donts: e.target.value })}
                              placeholder="e.g. Don't stand square to the passer; avoid forcing blind passes..."
                              maxLength={2500}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {group.key === 'coaching' && (
                      <div className="cs-field">
                        <label className="cs-field-label" htmlFor={`${drill.id}-cp`}>
                          Coaching Points
                        </label>
                        <textarea
                          id={`${drill.id}-cp`}
                          className="admin-textarea"
                          rows={3}
                          value={drill.coachingPoints || ''}
                          onChange={(e) => onUpdate({ coachingPoints: e.target.value })}
                          placeholder="Key technical, tactical, and communication cues to reinforce..."
                          maxLength={3000}
                        />
                      </div>
                    )}

                    {group.key === 'progressions' && (
                      <div className="cs-grid-2">
                        <div className="cs-field">
                          <label className="cs-field-label" htmlFor={`${drill.id}-prog`}>
                            Progression (Increase Challenge)
                          </label>
                          <textarea
                            id={`${drill.id}-prog`}
                            className="admin-textarea"
                            rows={2}
                            value={drill.progression || ''}
                            onChange={(e) => onUpdate({ progression: e.target.value })}
                            placeholder="e.g. Reduce area size, limit to 2 touches, add an extra defender..."
                            maxLength={2500}
                          />
                        </div>

                        <div className="cs-field">
                          <label className="cs-field-label" htmlFor={`${drill.id}-reg`}>
                            Regression (Simplify)
                          </label>
                          <textarea
                            id={`${drill.id}-reg`}
                            className="admin-textarea"
                            rows={2}
                            value={drill.regression || ''}
                            onChange={(e) => onUpdate({ regression: e.target.value })}
                            placeholder="e.g. Enlarge playing area, allow unlimited touches, add a neutral player..."
                            maxLength={2500}
                          />
                        </div>
                      </div>
                    )}

                    {group.key === 'safety' && (
                      <div className="cs-field">
                        <label className="cs-field-label" htmlFor={`${drill.id}-safety`}>
                          Safety Considerations
                        </label>
                        <textarea
                          id={`${drill.id}-safety`}
                          className="admin-textarea"
                          rows={2}
                          value={drill.safetyConsiderations || ''}
                          onChange={(e) => onUpdate({ safetyConsiderations: e.target.value })}
                          placeholder="Pitch inspection, cone spacing, hydration breaks, collision zones, footwear..."
                          maxLength={2500}
                        />
                      </div>
                    )}

                    {group.key === 'observations' && (
                      <div className="cs-field">
                        <label className="cs-field-label" htmlFor={`${drill.id}-obs`}>
                          Coach Observations
                        </label>
                        <textarea
                          id={`${drill.id}-obs`}
                          className="admin-textarea"
                          rows={2}
                          value={drill.coachObservations || ''}
                          onChange={(e) => onUpdate({ coachObservations: e.target.value })}
                          placeholder="Post-drill reflections, player reactions, or notes for the next session..."
                          maxLength={3000}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
