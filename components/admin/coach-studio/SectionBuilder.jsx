'use client';

import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  ChevronDown,
  ChevronRight,
  Plus,
  Copy,
  Trash2,
  Dumbbell,
  Shield,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  ALL_SECTION_DEFINITIONS,
  createEmptyExercise,
  createEmptyDrill,
  createSectionFromDef,
  generateItemId,
} from '@/lib/coach-studio/constants';
import ExerciseCard from './ExerciseCard';
import DrillCard from './DrillCard';

function SortableSectionPanel({
  section,
  sectionIndex,
  totalSections,
  allowSectionManage,
  newlyAddedId,
  onUpdateSection,
  onMoveSection,
  onDuplicateSection,
  onRemoveSection,
}) {
  const [collapsed, setCollapsed] = useState(false);

  const itemSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id, disabled: !allowSectionManage });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isDrills = section.contentType === 'drills';
  const items = isDrills ? section.drills || [] : section.exercises || [];

  const handleAddItem = () => {
    if (isDrills) {
      const nextDrill = createEmptyDrill();
      onUpdateSection({ ...section, drills: [...items, nextDrill] }, nextDrill.id);
    } else {
      const nextEx = createEmptyExercise();
      onUpdateSection({ ...section, exercises: [...items, nextEx] }, nextEx.id);
    }
    setCollapsed(false);
  };

  const handleUpdateItem = (itemId, patch) => {
    if (isDrills) {
      onUpdateSection({
        ...section,
        drills: items.map((dr) => (dr.id === itemId ? { ...dr, ...patch } : dr)),
      });
    } else {
      onUpdateSection({
        ...section,
        exercises: items.map((ex) => (ex.id === itemId ? { ...ex, ...patch } : ex)),
      });
    }
  };

  const handleDuplicateItem = (itemId) => {
    const idx = items.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const original = items[idx];
    const copy = {
      ...original,
      id: generateItemId(isDrills ? 'dr' : 'ex'),
      ...(isDrills
        ? { drillName: original.drillName ? `${original.drillName} (Copy)` : '' }
        : { exerciseName: original.exerciseName ? `${original.exerciseName} (Copy)` : '' }),
    };
    const next = [...items.slice(0, idx + 1), copy, ...items.slice(idx + 1)];
    onUpdateSection(isDrills ? { ...section, drills: next } : { ...section, exercises: next }, copy.id);
  };

  const handleRemoveItem = (itemId) => {
    const next = items.filter((i) => i.id !== itemId);
    onUpdateSection(isDrills ? { ...section, drills: next } : { ...section, exercises: next });
  };

  const handleItemDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(items, oldIndex, newIndex);
    onUpdateSection(
      isDrills ? { ...section, drills: reordered } : { ...section, exercises: reordered }
    );
  };

  return (
    <section
      ref={setNodeRef}
      style={style}
      className={`cs-section-card ${
        isDrills ? 'cs-section-card-drills' : 'cs-section-card-exercises'
      } ${isDragging ? 'is-dragging' : ''}`}
      aria-label={section.title}
    >
      <div className="cs-section-header">
        <div className="cs-section-header-left">
          {allowSectionManage && (
            <button
              type="button"
              className="cs-drag-handle"
              {...attributes}
              {...listeners}
              aria-label={`Reorder section ${section.title}`}
              title="Drag to reorder section"
            >
              <GripVertical size={16} />
            </button>
          )}

          <button
            type="button"
            className="cs-icon-btn"
            style={{ width: 28, height: 28 }}
            onClick={() => setCollapsed((p) => !p)}
            aria-expanded={!collapsed}
            title={collapsed ? 'Expand section' : 'Collapse section'}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
          </button>

          {isDrills ? (
            <Shield size={17} color="#34d399" style={{ flexShrink: 0 }} />
          ) : (
            <Dumbbell size={17} color="#fb923c" style={{ flexShrink: 0 }} />
          )}

          {allowSectionManage ? (
            <input
              type="text"
              className="cs-section-title-input"
              value={section.title}
              onChange={(e) => onUpdateSection({ ...section, title: e.target.value })}
              aria-label="Section title"
              maxLength={150}
            />
          ) : (
            <span className="cs-section-title-text">
              {sectionIndex + 1}. {section.title}
            </span>
          )}

          <span className={`cs-badge ${isDrills ? 'cs-badge-fb' : 'cs-badge-sc'}`}>
            {isDrills ? 'Football Drills' : 'S&C Exercises'} · {items.length}
          </span>
        </div>

        <div className="cs-row-actions">
          {allowSectionManage && (
            <>
              <button
                type="button"
                className="cs-icon-btn"
                onClick={() => onMoveSection(sectionIndex, sectionIndex - 1)}
                disabled={sectionIndex === 0}
                title="Move section up"
                aria-label="Move section up"
              >
                <ArrowUp size={14} />
              </button>
              <button
                type="button"
                className="cs-icon-btn"
                onClick={() => onMoveSection(sectionIndex, sectionIndex + 1)}
                disabled={sectionIndex === totalSections - 1}
                title="Move section down"
                aria-label="Move section down"
              >
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                className="cs-icon-btn"
                onClick={() => onDuplicateSection(section.id)}
                title="Duplicate section"
                aria-label="Duplicate section"
              >
                <Copy size={14} />
              </button>
              <button
                type="button"
                className="cs-icon-btn cs-icon-btn-danger"
                onClick={() => onRemoveSection(section.id)}
                disabled={totalSections <= 1}
                title="Remove section"
                aria-label="Remove section"
              >
                <Trash2 size={14} />
              </button>
            </>
          )}

          <button
            type="button"
            className="btn-admin-primary btn-admin-sm"
            onClick={handleAddItem}
          >
            <Plus size={14} />
            {isDrills ? 'Add Drill' : 'Add Exercise'}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="cs-section-body">
          {items.length === 0 ? (
            <div className="cs-empty-state" style={{ padding: '22px 16px' }}>
              <p style={{ fontSize: '0.86rem', marginBottom: 10 }}>
                No {isDrills ? 'drills' : 'exercises'} added to <strong>{section.title}</strong> yet.
              </p>
              <button
                type="button"
                className="btn-admin-secondary btn-admin-sm"
                onClick={handleAddItem}
              >
                <Plus size={14} />
                Add First {isDrills ? 'Drill' : 'Exercise'}
              </button>
            </div>
          ) : (
            <DndContext
              sensors={itemSensors}
              collisionDetection={closestCenter}
              onDragEnd={handleItemDragEnd}
            >
              <SortableContext
                items={items.map((item) => item.id)}
                strategy={verticalListSortingStrategy}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {items.map((item, idx) =>
                    isDrills ? (
                      <DrillCard
                        key={item.id}
                        drill={item}
                        index={idx}
                        defaultExpanded={item.id === newlyAddedId || items.length === 1 && !item.drillName}
                        onUpdate={(patch) => handleUpdateItem(item.id, patch)}
                        onDuplicate={() => handleDuplicateItem(item.id)}
                        onRemove={() => handleRemoveItem(item.id)}
                      />
                    ) : (
                      <ExerciseCard
                        key={item.id}
                        exercise={item}
                        index={idx}
                        defaultExpanded={item.id === newlyAddedId || items.length === 1 && !item.exerciseName}
                        onUpdate={(patch) => handleUpdateItem(item.id, patch)}
                        onDuplicate={() => handleDuplicateItem(item.id)}
                        onRemove={() => handleRemoveItem(item.id)}
                      />
                    )
                  )}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      )}
    </section>
  );
}

export default function SectionBuilder({
  sections = [],
  onChange,
  allowSectionManage = false,
}) {
  const [newlyAddedId, setNewlyAddedId] = useState(null);
  const [selectedNewSectionType, setSelectedNewSectionType] = useState('football_drills');

  const sectionSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const reindex = (list) => list.map((sec, idx) => ({ ...sec, order: idx }));

  const handleUpdateSection = (updated, createdItemId = null) => {
    if (createdItemId) setNewlyAddedId(createdItemId);
    onChange(
      reindex(sections.map((s) => (s.id === updated.id ? updated : s)))
    );
  };

  const handleSectionDragEnd = (event) => {
    if (!allowSectionManage) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onChange(reindex(arrayMove(sections, oldIndex, newIndex)));
  };

  const handleMoveSection = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= sections.length) return;
    onChange(reindex(arrayMove(sections, fromIndex, toIndex)));
  };

  const handleDuplicateSection = (sectionId) => {
    const idx = sections.findIndex((s) => s.id === sectionId);
    if (idx === -1) return;
    const original = sections[idx];
    const isDrills = original.contentType === 'drills';
    const copy = {
      ...original,
      id: generateItemId('sec'),
      title: `${original.title} (Copy)`,
      exercises: isDrills
        ? []
        : (original.exercises || []).map((ex) => ({ ...ex, id: generateItemId('ex') })),
      drills: isDrills
        ? (original.drills || []).map((dr) => ({ ...dr, id: generateItemId('dr') }))
        : [],
    };
    const next = [...sections.slice(0, idx + 1), copy, ...sections.slice(idx + 1)];
    onChange(reindex(next));
  };

  const handleRemoveSection = (sectionId) => {
    if (sections.length <= 1) return;
    onChange(reindex(sections.filter((s) => s.id !== sectionId)));
  };

  const handleAddSection = () => {
    const def =
      ALL_SECTION_DEFINITIONS.find((d) => d.sectionType === selectedNewSectionType) ||
      ALL_SECTION_DEFINITIONS[0];
    const newSec = createSectionFromDef(def, sections.length);
    onChange(reindex([...sections, newSec]));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <DndContext
        sensors={sectionSensors}
        collisionDetection={closestCenter}
        onDragEnd={handleSectionDragEnd}
      >
        <SortableContext
          items={sections.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          {sections.map((section, idx) => (
            <SortableSectionPanel
              key={section.id}
              section={section}
              sectionIndex={idx}
              totalSections={sections.length}
              allowSectionManage={allowSectionManage}
              newlyAddedId={newlyAddedId}
              onUpdateSection={handleUpdateSection}
              onMoveSection={handleMoveSection}
              onDuplicateSection={handleDuplicateSection}
              onRemoveSection={handleRemoveSection}
            />
          ))}
        </SortableContext>
      </DndContext>

      {allowSectionManage && (
        <div className="cs-add-section-bar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: '0.92rem', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Add Training Block / Section
            </span>
            <span className="cs-field-hint">
              Strength blocks keep S&amp;C exercise fields; Football &amp; Small-Sided Games keep drill fields.
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <select
              className="admin-select"
              value={selectedNewSectionType}
              onChange={(e) => setSelectedNewSectionType(e.target.value)}
              aria-label="Choose section type to add"
            >
              <optgroup label="S&C Exercise Blocks">
                {ALL_SECTION_DEFINITIONS.filter((d) => d.contentType === 'exercises').map((d) => (
                  <option key={d.sectionType} value={d.sectionType}>
                    {d.title} (Exercises)
                  </option>
                ))}
              </optgroup>
              <optgroup label="Football Drill Blocks">
                {ALL_SECTION_DEFINITIONS.filter((d) => d.contentType === 'drills').map((d) => (
                  <option key={d.sectionType} value={d.sectionType}>
                    {d.title} (Drills)
                  </option>
                ))}
              </optgroup>
            </select>

            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              onClick={handleAddSection}
            >
              <Plus size={14} />
              Add Section
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
