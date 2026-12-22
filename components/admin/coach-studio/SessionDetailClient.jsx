'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Pencil,
  Copy,
  FileText,
  Download,
  Printer,
  Trash2,
  Dumbbell,
  Shield,
  Activity,
  ClipboardCheck,
} from 'lucide-react';
import { READINESS_FIELDS, RPE_LABELS } from '@/lib/coach-studio/constants';
import {
  formatSessionDate,
  formatDateTime,
  getParticipantDisplay,
  getSessionTypeMeta,
  getSessionStatusMeta,
} from '@/lib/coach-studio/helpers';
import ConfirmDialog from './ConfirmDialog';
import DuplicateSessionModal from './DuplicateSessionModal';
import PdfPreviewModal from './PdfPreviewModal';

export default function SessionDetailClient({ session }) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dupOpen, setDupOpen] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);

  const typeMeta = getSessionTypeMeta(session.sessionType);
  const statusMeta = getSessionStatusMeta(session.status);
  const participant = getParticipantDisplay(session);
  const sections = Array.isArray(session.sections) ? session.sections : [];

  const hasReadiness =
    session.sessionType !== 'football' &&
    Boolean(
      session.readiness?.sleep ||
        session.readiness?.stress ||
        session.readiness?.energy ||
        session.readiness?.muscleSoreness ||
        session.readiness?.hydration ||
        session.readiness?.comments
    );

  const handleDuplicateConfirm = async (overrides) => {
    setDuplicating(true);
    try {
      const res = await fetch(`/api/admin/coach-studio/sessions/${session.id}/duplicate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(overrides),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to duplicate session.');
      }
      setDupOpen(false);
      toast.success('Duplicated session as Draft.');
      router.push(`/admin/coach-studio/sessions/${data.session.id}/edit`);
    } catch (err) {
      toast.error(err.message || 'Failed to duplicate session.');
    } finally {
      setDuplicating(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/coach-studio/sessions/${session.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete session.');
      }
      toast.success('Coaching session deleted.');
      router.push('/admin/coach-studio/sessions');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to delete session.');
      setDeleting(false);
    }
  };

  return (
    <div className="admin-content">
      <div className="cs-editor-shell">
        {/* Top Nav & Actions */}
        <div
          className="cs-no-print"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <Link
            href="/admin/coach-studio/sessions"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: '#f07c20',
              fontSize: '0.86rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={15} />
            Back to Session History
          </Link>

          <div className="cs-action-group">
            <Link
              href={`/admin/coach-studio/sessions/${session.id}/edit`}
              className="btn-admin-primary btn-admin-sm"
            >
              <Pencil size={14} />
              Edit Session
            </Link>
            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              onClick={() => setDupOpen(true)}
            >
              <Copy size={14} />
              Duplicate
            </button>
            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              onClick={() => setPdfOpen(true)}
            >
              <FileText size={14} />
              Preview PDF
            </button>
            <a
              href={`/api/admin/coach-studio/sessions/${session.id}/pdf?download=1`}
              className="btn-admin-secondary btn-admin-sm"
            >
              <Download size={14} />
              Download PDF
            </a>
            <button
              type="button"
              className="btn-admin-secondary btn-admin-sm"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              Print
            </button>
            <button
              type="button"
              className="btn-admin-danger btn-admin-sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>

        {/* Branded Session Header Card */}
        <div className="cs-detail-header-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Image
                src="/logo.jpeg"
                alt="Fitnessinfu Logo"
                width={48}
                height={48}
                style={{ borderRadius: 6, flexShrink: 0 }}
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className={`cs-badge ${typeMeta.badgeClass}`}>{typeMeta.label}</span>
                  <span className={`cs-badge ${statusMeta.badgeClass}`}>{statusMeta.label}</span>
                </div>
                <h1 className="admin-topbar-title" style={{ fontSize: '2rem', lineHeight: 1.05 }}>
                  {session.sessionName || 'Untitled Coaching Session'}
                </h1>
                {session.trainingGoal && (
                  <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
                    {session.trainingGoal}
                  </p>
                )}
              </div>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', textAlign: 'right' }}>
              <div>Created: {formatDateTime(session.createdAt)}</div>
              <div>Updated: {formatDateTime(session.updatedAt)}</div>
            </div>
          </div>

          <div className="cs-detail-meta-grid">
            <div>
              <div className="cs-detail-meta-label">
                {session.participantType === 'team' ? 'Team / Squad' : 'Client / Athlete'}
              </div>
              <div className="cs-detail-meta-value">{participant}</div>
            </div>
            <div>
              <div className="cs-detail-meta-label">Coach</div>
              <div className="cs-detail-meta-value">{session.coachName || '—'}</div>
            </div>
            <div>
              <div className="cs-detail-meta-label">Session Date</div>
              <div className="cs-detail-meta-value">{formatSessionDate(session.sessionDate)}</div>
            </div>
            <div>
              <div className="cs-detail-meta-label">Planned Duration</div>
              <div className="cs-detail-meta-value">
                {session.plannedDuration ? `${session.plannedDuration} min` : '—'}
              </div>
            </div>
            {session.trainingLocation && (
              <div>
                <div className="cs-detail-meta-label">Location</div>
                <div className="cs-detail-meta-value">{session.trainingLocation}</div>
              </div>
            )}
            {session.sport && (
              <div>
                <div className="cs-detail-meta-label">Sport</div>
                <div className="cs-detail-meta-value">{session.sport}</div>
              </div>
            )}
            {session.ageGroup && (
              <div>
                <div className="cs-detail-meta-label">Age Group</div>
                <div className="cs-detail-meta-value">{session.ageGroup}</div>
              </div>
            )}
            {session.playerCount && (
              <div>
                <div className="cs-detail-meta-label">Players</div>
                <div className="cs-detail-meta-value">{session.playerCount}</div>
              </div>
            )}
            {session.availableEquipment && (
              <div style={{ gridColumn: 'span 2' }}>
                <div className="cs-detail-meta-label">Available Equipment</div>
                <div className="cs-detail-meta-value">{session.availableEquipment}</div>
              </div>
            )}
          </div>
        </div>

        {/* Training Readiness */}
        {hasReadiness && (
          <section className="cs-section-card">
            <div className="cs-section-header">
              <div className="cs-section-header-left">
                <Activity size={18} color="#34d399" />
                <h2 className="cs-section-title-text">Training Readiness</h2>
                <span className="cs-badge cs-badge-fb">1–5 Scale · Separate from RPE</span>
              </div>
            </div>
            <div className="cs-section-body">
              <div className="cs-readiness-grid">
                {READINESS_FIELDS.map((field) => {
                  const val = session.readiness?.[field.key];
                  return (
                    <div key={field.key} className="cs-readiness-item" style={{ textAlign: 'center' }}>
                      <div className="cs-detail-meta-label">{field.label}</div>
                      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2rem', color: val ? '#34d399' : 'rgba(255,255,255,0.3)', marginTop: 4 }}>
                        {val ? `${val} / 5` : '—'}
                      </div>
                    </div>
                  );
                })}
              </div>
              {session.readiness?.comments && (
                <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.55 }}>
                  <strong>Comments:</strong> {session.readiness.comments}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Ordered Sections */}
        {sections.map((section, sIdx) => {
          const isDrills = section.contentType === 'drills';
          const items = isDrills ? section.drills || [] : section.exercises || [];
          return (
            <section
              key={section.id || `sec-${sIdx}`}
              className={`cs-section-card ${
                isDrills ? 'cs-section-card-drills' : 'cs-section-card-exercises'
              }`}
            >
              <div className="cs-section-header">
                <div className="cs-section-header-left">
                  {isDrills ? (
                    <Shield size={18} color="#34d399" />
                  ) : (
                    <Dumbbell size={18} color="#fb923c" />
                  )}
                  <h2 className="cs-section-title-text">
                    {sIdx + 1}. {section.title}
                  </h2>
                  <span className={`cs-badge ${isDrills ? 'cs-badge-fb' : 'cs-badge-sc'}`}>
                    {isDrills ? `${items.length} Drills` : `${items.length} Exercises`}
                  </span>
                </div>
              </div>

              <div className="cs-section-body">
                {items.length === 0 ? (
                  <p className="cs-field-hint">
                    No {isDrills ? 'drills' : 'exercises'} added in this section.
                  </p>
                ) : isDrills ? (
                  items.map((dr, dIdx) => (
                    <div key={dr.id || `dr-${dIdx}`} className="cs-item-card" style={{ padding: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="cs-item-index cs-item-index-drill">D{dIdx + 1}</span>
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                            {dr.drillName || 'Unnamed Drill'}
                          </h3>
                        </div>
                        {dr.duration && <span className="cs-badge cs-badge-fb">{dr.duration}</span>}
                      </div>

                      <div className="cs-grid-3" style={{ marginBottom: 10 }}>
                        {dr.areaDimensions && <div><div className="cs-detail-meta-label">Area</div><div className="cs-detail-meta-value">{dr.areaDimensions}</div></div>}
                        {dr.playerCount && <div><div className="cs-detail-meta-label">Players</div><div className="cs-detail-meta-value">{dr.playerCount}</div></div>}
                        {dr.equipment && <div><div className="cs-detail-meta-label">Equipment</div><div className="cs-detail-meta-value">{dr.equipment}</div></div>}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem', lineHeight: 1.55, color: 'rgba(255,255,255,0.82)' }}>
                        {dr.objective && <p><strong>Objective:</strong> {dr.objective}</p>}
                        {dr.organisation && <p><strong>Organisation:</strong> {dr.organisation}</p>}
                        {dr.setup && <p><strong>Setup:</strong> {dr.setup}</p>}
                        {dr.executionInstructions && <p><strong>Execution:</strong> {dr.executionInstructions}</p>}
                        {dr.rules && <p><strong>Rules:</strong> {dr.rules}</p>}
                        {(dr.dos || dr.donts) && (
                          <div className="cs-grid-2">
                            {dr.dos && <p style={{ padding: 10, borderRadius: 6, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.22)' }}><strong style={{ color: '#34d399' }}>Do&apos;s:</strong> {dr.dos}</p>}
                            {dr.donts && <p style={{ padding: 10, borderRadius: 6, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)' }}><strong style={{ color: '#f87171' }}>Don&apos;ts:</strong> {dr.donts}</p>}
                          </div>
                        )}
                        {dr.coachingPoints && <p><strong>Coaching Points:</strong> {dr.coachingPoints}</p>}
                        {(dr.progression || dr.regression) && (
                          <div className="cs-grid-2">
                            {dr.progression && <p><strong>Progression:</strong> {dr.progression}</p>}
                            {dr.regression && <p><strong>Regression:</strong> {dr.regression}</p>}
                          </div>
                        )}
                        {dr.safetyConsiderations && (
                          <p style={{ padding: 10, borderRadius: 6, background: 'rgba(239,68,68,0.09)', borderLeft: '3px solid #ef4444' }}>
                            <strong>Safety:</strong> {dr.safetyConsiderations}
                          </p>
                        )}
                        {dr.coachObservations && <p><strong>Coach Observations:</strong> {dr.coachObservations}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Exercise</th>
                          <th>Sets</th>
                          <th>Reps / Work</th>
                          <th>Load</th>
                          <th>Intensity</th>
                          <th>Ex. RPE (0–10)</th>
                          <th>Rest</th>
                          <th>Tempo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((ex, eIdx) => (
                          <tr key={ex.id || `ex-${eIdx}`}>
                            <td style={{ fontWeight: 700, color: '#f07c20' }}>{eIdx + 1}</td>
                            <td>
                              <div style={{ fontWeight: 600, color: '#fff' }}>
                                {ex.exerciseName || 'Unnamed Exercise'}
                              </div>
                              {ex.equipment && (
                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>
                                  {ex.equipment}
                                </div>
                              )}
                              {(ex.coachingInstructions || ex.modifications || ex.notes) && (
                                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.68)', marginTop: 4, lineHeight: 1.45 }}>
                                  {ex.coachingInstructions && <div><strong>Cue:</strong> {ex.coachingInstructions}</div>}
                                  {ex.modifications && <div><strong>Mod:</strong> {ex.modifications}</div>}
                                  {ex.notes && <div><strong>Note:</strong> {ex.notes}</div>}
                                </div>
                              )}
                            </td>
                            <td>{ex.sets || '—'}</td>
                            <td>{ex.repetitions || '—'}</td>
                            <td>{ex.load || '—'}</td>
                            <td>{ex.intensity || '—'}</td>
                            <td>
                              {ex.exerciseRPE !== null && ex.exerciseRPE !== undefined
                                ? `${ex.exerciseRPE}/10`
                                : '—'}
                            </td>
                            <td>{ex.restInterval || '—'}</td>
                            <td>{ex.tempo || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          );
        })}

        {/* Final Session Assessment */}
        <section className="cs-section-card">
          <div className="cs-section-header">
            <div className="cs-section-header-left">
              <ClipboardCheck size={18} color="#f07c20" />
              <h2 className="cs-section-title-text">Final Session Assessment</h2>
              <span className="cs-badge cs-badge-sc">Separate from Exercise RPE</span>
            </div>
          </div>
          <div className="cs-section-body">
            <div className="cs-grid-3">
              <div className="cs-readiness-item">
                <div className="cs-detail-meta-label">Session RPE (0–10)</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.2rem', color: '#f07c20', marginTop: 4 }}>
                  {session.sessionRPE !== null && session.sessionRPE !== undefined
                    ? `${session.sessionRPE} / 10`
                    : 'Not recorded'}
                </div>
                {session.sessionRPE !== null && session.sessionRPE !== undefined && (
                  <div className="cs-field-hint">
                    {RPE_LABELS[Math.round(session.sessionRPE)] || ''}
                  </div>
                )}
              </div>

              <div className="cs-readiness-item">
                <div className="cs-detail-meta-label">Actual Duration</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.2rem', color: '#fff', marginTop: 4 }}>
                  {session.actualDuration ? `${session.actualDuration} min` : 'Not recorded'}
                </div>
                <div className="cs-field-hint">
                  Planned: {session.plannedDuration ? `${session.plannedDuration} min` : '—'}
                </div>
              </div>

              <div className="cs-readiness-item">
                <div className="cs-detail-meta-label">Session Status</div>
                <div style={{ marginTop: 10 }}>
                  <span className={`cs-badge ${statusMeta.badgeClass}`} style={{ fontSize: '0.88rem', padding: '6px 14px' }}>
                    {statusMeta.label}
                  </span>
                </div>
              </div>
            </div>

            {session.coachFeedback && (
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>
                <strong>Coach Feedback:</strong> {session.coachFeedback}
              </p>
            )}
            {session.notes && (
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>
                <strong>Session Notes:</strong> {session.notes}
              </p>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Coaching Session"
        description={`Are you sure you want to permanently delete "${
          session.sessionName || 'Untitled Coaching Session'
        }"?`}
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
        sessionId={session.id}
        sessionName={session.sessionName}
        onClose={() => setPdfOpen(false)}
      />
    </div>
  );
}
