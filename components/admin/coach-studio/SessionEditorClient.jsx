'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Save,
  Copy,
  FileText,
  Printer,
  Trash2,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import {
  createDefaultSessionPayload,
} from '@/lib/coach-studio/constants';
import {
  countSessionContents,
  getSessionTypeMeta,
} from '@/lib/coach-studio/helpers';
import SaveStatusBadge from './SaveStatusBadge';
import SessionInfoForm from './SessionInfoForm';
import ReadinessPanel from './ReadinessPanel';
import SectionBuilder from './SectionBuilder';
import FinalAssessmentPanel from './FinalAssessmentPanel';
import ConfirmDialog from './ConfirmDialog';
import DuplicateSessionModal from './DuplicateSessionModal';
import PdfPreviewModal from './PdfPreviewModal';

const AUTOSAVE_DEBOUNCE_MS = 2500;

export default function SessionEditorClient({
  mode = 'create',
  sessionType = 'strength_conditioning',
  initialSession = null,
  coachName = '',
}) {
  const router = useRouter();
  const isEditInit = mode === 'edit' && Boolean(initialSession?.id);

  const [sessionId, setSessionId] = useState(initialSession?.id || null);
  const [session, setSession] = useState(() =>
    initialSession
      ? {
          ...createDefaultSessionPayload(initialSession.sessionType || sessionType, coachName),
          ...initialSession,
          readiness: {
            ...createDefaultSessionPayload(initialSession.sessionType || sessionType, coachName).readiness,
            ...(initialSession.readiness || {}),
          },
          sections: Array.isArray(initialSession.sections)
            ? initialSession.sections
            : createDefaultSessionPayload(initialSession.sessionType || sessionType, coachName).sections,
        }
      : createDefaultSessionPayload(sessionType, coachName)
  );

  const [saveStatus, setSaveStatus] = useState(isEditInit ? 'saved' : 'idle');
  const [lastSavedAt, setLastSavedAt] = useState(initialSession?.updatedAt || null);
  const [saveError, setSaveError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isDirty, setIsDirty] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dupOpen, setDupOpen] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);

  const sessionRef = useRef(session);
  const sessionIdRef = useRef(sessionId);
  const savingLockRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Warn if leaving with unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const hasMeaningfulContent = useCallback((s) => {
    const counts = countSessionContents(s);
    return Boolean(
      (s.sessionName && s.sessionName.trim().length > 0) ||
        (s.participantName && s.participantName.trim().length > 0) ||
        (s.teamName && s.teamName.trim().length > 0) ||
        (s.trainingGoal && s.trainingGoal.trim().length > 0) ||
        counts.totalItems > 0
    );
  }, []);

  const persistSession = useCallback(
    async ({ overrideStatus = null, isAutosave = false } = {}) => {
      if (savingLockRef.current) return null;

      const current = sessionRef.current;
      const targetStatus = overrideStatus || current.status || 'draft';

      // For quiet autosave on a brand new empty form, skip writing empty junk rows
      if (isAutosave && !sessionIdRef.current && !hasMeaningfulContent(current)) {
        return null;
      }

      // Avoid breaking autosave on a Planned/Completed session whose name was temporarily cleared
      if (isAutosave && targetStatus !== 'draft' && (!current.sessionName || current.sessionName.trim().length < 2)) {
        return null;
      }

      const payload = {
        ...current,
        status: targetStatus,
      };

      // Client-side pre-check for explicit non-draft save
      if (!isAutosave && targetStatus !== 'draft') {
        const errs = {};
        if (!payload.sessionName || payload.sessionName.trim().length < 2) {
          errs.sessionName = 'Please enter a session name (at least 2 characters).';
        }
        if (!payload.sessionDate) {
          errs.sessionDate = 'Please select a session date.';
        }
        if (Object.keys(errs).length > 0) {
          setFieldErrors(errs);
          toast.error('Please fill in the required fields before saving.');
          return null;
        }
      }

      savingLockRef.current = true;
      setSaveStatus('saving');
      setSaveError('');
      if (!isAutosave) setFieldErrors({});

      try {
        const existingId = sessionIdRef.current;
        const url = existingId
          ? `/api/admin/coach-studio/sessions/${existingId}`
          : '/api/admin/coach-studio/sessions';
        const method = existingId ? 'PATCH' : 'POST';

        const res = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            ...(isAutosave ? { 'x-autosave': '1' } : {}),
          },
          body: JSON.stringify(payload),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          if (data.fieldErrors) setFieldErrors(data.fieldErrors);
          throw new Error(data.error || 'Could not save coaching session.');
        }

        const saved = data.session;
        if (!mountedRef.current) return saved;

        setSessionId(saved.id);
        sessionIdRef.current = saved.id;
        setLastSavedAt(saved.updatedAt || new Date().toISOString());
        setSaveStatus('saved');
        setIsDirty(false);
        setFieldErrors({});

        if (overrideStatus && saved.status !== current.status) {
          setSession((prev) => ({ ...prev, status: saved.status }));
        }

        // Update URL on first create so browser refresh immediately loads this MongoDB draft
        if (!existingId && typeof window !== 'undefined') {
          window.history.replaceState(null, '', `/admin/coach-studio/sessions/${saved.id}/edit`);
        }

        if (!isAutosave) {
          const label =
            targetStatus === 'draft'
              ? 'Draft saved to database'
              : targetStatus === 'completed'
                ? 'Session saved as Completed'
                : 'Session saved as Planned';
          toast.success(label);
        }

        return saved;
      } catch (err) {
        if (!mountedRef.current) return null;
        setSaveStatus('error');
        setSaveError(err.message || 'Save failed.');
        if (!isAutosave) {
          toast.error(err.message || 'Failed to save session.');
        }
        return null;
      } finally {
        savingLockRef.current = false;
      }
    },
    [hasMeaningfulContent]
  );

  // Debounced autosave effect
  useEffect(() => {
    if (!isDirty) return undefined;
    const timer = setTimeout(() => {
      // Only autosave cleanly as draft if name is missing; otherwise preserve current status
      const current = sessionRef.current;
      const shouldForceDraft = !sessionIdRef.current && (!current.sessionName || current.sessionName.trim().length < 2);
      persistSession({
        overrideStatus: shouldForceDraft ? 'draft' : null,
        isAutosave: true,
      });
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [session, isDirty, persistSession]);

  const updateSession = useCallback((patch) => {
    setSession((prev) => ({ ...prev, ...patch }));
    setIsDirty(true);
    setSaveStatus('unsaved');
    if (patch.sessionName !== undefined) {
      setFieldErrors((prev) => ({ ...prev, sessionName: undefined }));
    }
    if (patch.sessionDate !== undefined) {
      setFieldErrors((prev) => ({ ...prev, sessionDate: undefined }));
    }
  }, []);

  const handleManualSave = async (targetStatus) => {
    await persistSession({ overrideStatus: targetStatus, isAutosave: false });
  };

  const handleOpenPdf = async () => {
    let targetId = sessionId;
    if (!targetId || isDirty) {
      const saved = await persistSession({ isAutosave: false });
      if (!saved) return;
      targetId = saved.id;
    }
    setPdfOpen(true);
  };

  const handleDuplicateConfirm = async (overrides) => {
    if (!sessionId) return;
    setDuplicating(true);
    try {
      const res = await fetch(`/api/admin/coach-studio/sessions/${sessionId}/duplicate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(overrides),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to duplicate session.');
      }
      setDupOpen(false);
      toast.success('Duplicated session as a new Draft.');
      router.push(`/admin/coach-studio/sessions/${data.session.id}/edit`);
    } catch (err) {
      toast.error(err.message || 'Could not duplicate session.');
    } finally {
      setDuplicating(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!sessionId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/coach-studio/sessions/${sessionId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete session.');
      }
      setDeleteOpen(false);
      setIsDirty(false);
      toast.success('Coaching session deleted.');
      router.push('/admin/coach-studio/sessions');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to delete session.');
      setDeleting(false);
    }
  };

  const typeMeta = getSessionTypeMeta(session.sessionType);
  const counts = countSessionContents(session);
  const isSC = session.sessionType === 'strength_conditioning';
  const isFootball = session.sessionType === 'football';
  const isCombined = session.sessionType === 'combined';

  return (
    <div className="admin-content">
      <div className="cs-editor-shell">
        {/* Top Context Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Link
              href="/admin/coach-studio"
              className="cs-field-hint"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                color: '#f07c20',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <ArrowLeft size={14} />
              Back to Coach Studio
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className={`cs-badge ${typeMeta.badgeClass}`}>{typeMeta.label}</span>
              <span className="cs-field-hint">
                {counts.sectionCount} {counts.sectionCount === 1 ? 'section' : 'sections'}
                {counts.exerciseCount > 0 ? ` · ${counts.exerciseCount} exercises` : ''}
                {counts.drillCount > 0 ? ` · ${counts.drillCount} drills` : ''}
              </span>
            </div>
          </div>

          <SaveStatusBadge
            status={saveStatus}
            lastSavedAt={lastSavedAt}
            errorMessage={saveError}
          />
        </div>

        {/* Sticky Action Bar */}
        <div className="cs-sticky-action-bar cs-no-print">
          <div className="cs-action-group">
            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              onClick={() => handleManualSave('draft')}
              disabled={saveStatus === 'saving'}
            >
              <Save size={14} />
              Save Draft
            </button>

            <button
              type="button"
              className="btn-admin-primary btn-admin-sm"
              onClick={() =>
                handleManualSave(
                  session.status === 'completed' ? 'completed' : 'planned'
                )
              }
              disabled={saveStatus === 'saving'}
            >
              <CheckCircle2 size={14} />
              {session.status === 'completed' ? 'Save Completed' : 'Save Session'}
            </button>
          </div>

          <div className="cs-action-group">
            {sessionId && (
              <Link
                href={`/admin/coach-studio/sessions/${sessionId}`}
                className="btn-admin-secondary btn-admin-sm"
              >
                <Eye size={14} />
                View
              </Link>
            )}

            {sessionId && (
              <button
                type="button"
                className="btn-admin-secondary btn-admin-sm"
                onClick={() => setDupOpen(true)}
              >
                <Copy size={14} />
                Duplicate
              </button>
            )}

            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              onClick={handleOpenPdf}
              disabled={saveStatus === 'saving'}
            >
              <FileText size={14} />
              Export PDF
            </button>

            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              Print
            </button>

            {sessionId && (
              <button
                type="button"
                className="btn-admin-danger btn-admin-sm"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 size={14} />
                Delete
              </button>
            )}
          </div>
        </div>

        {/* 1. Session Info */}
        <SessionInfoForm
          session={session}
          onChange={updateSession}
          fieldErrors={fieldErrors}
        />

        {/* 2. Training Readiness (S&C and Combined) */}
        {(isSC || isCombined) && (
          <ReadinessPanel
            readiness={session.readiness}
            onChange={(readiness) => updateSession({ readiness })}
            defaultOpen={isSC}
          />
        )}

        {/* 3. Dynamic Section / Exercise / Drill Builder */}
        <SectionBuilder
          sections={session.sections}
          onChange={(sections) => updateSession({ sections })}
          allowSectionManage={isCombined || isFootball}
        />

        {/* 4. Final Session Assessment (Separate Session RPE) */}
        <FinalAssessmentPanel
          session={session}
          onChange={updateSession}
        />

        {/* Bottom Save Reminder */}
        <div
          className="cs-no-print"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            padding: '14px 18px',
            borderRadius: 8,
            background: '#0d1b35',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <SaveStatusBadge
            status={saveStatus}
            lastSavedAt={lastSavedAt}
            errorMessage={saveError}
          />
          <div className="cs-action-group">
            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              onClick={() => handleManualSave('draft')}
              disabled={saveStatus === 'saving'}
            >
              <Save size={14} />
              Save Draft
            </button>
            <button
              type="button"
              className="btn-admin-primary btn-admin-sm"
              onClick={() =>
                handleManualSave(
                  session.status === 'completed' ? 'completed' : 'planned'
                )
              }
              disabled={saveStatus === 'saving'}
            >
              <CheckCircle2 size={14} />
              Save Session
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Coaching Session"
        description={`Are you sure you want to permanently delete "${
          session.sessionName || 'Untitled Draft Session'
        }"? This action cannot be undone.`}
        confirmLabel="Delete Session"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteOpen(false)}
      />

      <DuplicateSessionModal
        open={dupOpen}
        session={session}
        loading={duplicating}
        onConfirm={handleDuplicateConfirm}
        onCancel={() => setDupOpen(false)}
      />

      <PdfPreviewModal
        open={pdfOpen}
        sessionId={sessionId}
        sessionName={session.sessionName}
        onClose={() => setPdfOpen(false)}
      />
    </div>
  );
}
