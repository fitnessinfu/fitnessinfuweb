import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from '@react-pdf/renderer';
import {
  READINESS_FIELDS,
  RPE_LABELS,
} from '@/lib/coach-studio/constants';
import {
  formatSessionDate,
  getParticipantDisplay,
  getSessionTypeMeta,
  getSessionStatusMeta,
} from '@/lib/coach-studio/helpers';

const NAVY = '#0B1528';
const NAVY_MID = '#162848';
const ORANGE = '#F07C20';
const ORANGE_SOFT = '#FFF4EB';
const SLATE = '#334155';
const MUTED = '#64748B';
const BORDER = '#E2E8F0';
const BG_SUBTLE = '#F8FAFC';
const GREEN_BG = '#ECFDF5';
const GREEN_TEXT = '#065F46';
const RED_BG = '#FEF2F2';
const RED_TEXT = '#991B1B';

const styles = StyleSheet.create({
  page: {
    size: 'A4',
    paddingTop: 34,
    paddingBottom: 46,
    paddingHorizontal: 32,
    fontFamily: 'Helvetica',
    fontSize: 8.5,
    color: SLATE,
    backgroundColor: '#FFFFFF',
  },
  // Header banner
  brandHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: NAVY,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 6,
    borderBottomWidth: 3,
    borderBottomColor: ORANGE,
    marginBottom: 14,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 4,
    objectFit: 'cover',
  },
  brandName: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#FFFFFF',
    letterSpacing: 1.2,
  },
  brandOrange: {
    color: ORANGE,
  },
  brandTag: {
    fontSize: 7,
    color: '#CBD5E1',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  brandRight: {
    alignItems: 'flex-end',
  },
  typeBadge: {
    backgroundColor: ORANGE,
    color: '#FFFFFF',
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 3,
  },
  statusBadge: {
    fontSize: 6.5,
    color: '#E2E8F0',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  // Session title & metadata
  titleBlock: {
    marginBottom: 12,
  },
  sessionTitle: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    marginBottom: 3,
  },
  sessionSubtitle: {
    fontSize: 8.5,
    color: MUTED,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 5,
    backgroundColor: BG_SUBTLE,
    padding: 10,
    marginBottom: 14,
  },
  metaItem: {
    width: '25%',
    paddingRight: 8,
    marginBottom: 6,
  },
  metaItemWide: {
    width: '50%',
    paddingRight: 8,
    marginBottom: 4,
  },
  metaLabel: {
    fontSize: 6.5,
    fontFamily: 'Helvetica-Bold',
    color: MUTED,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
  },
  // Section titles
  sectionBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: NAVY_MID,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderLeftWidth: 3.5,
    borderLeftColor: ORANGE,
    borderRadius: 2,
    marginTop: 10,
    marginBottom: 6,
  },
  sectionBannerText: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  sectionBannerMeta: {
    fontSize: 7,
    color: '#CBD5E1',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  subHeading: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    paddingBottom: 3,
    marginBottom: 6,
    marginTop: 4,
  },
  // Readiness grid
  readinessBox: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 5,
    padding: 10,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  readinessRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 4,
  },
  readinessPill: {
    flex: 1,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: BG_SUBTLE,
    borderRadius: 4,
    paddingVertical: 6,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  readinessLabel: {
    fontSize: 6.2,
    fontFamily: 'Helvetica-Bold',
    color: MUTED,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 2,
  },
  readinessScore: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
  },
  readinessNote: {
    fontSize: 7.5,
    color: SLATE,
    marginTop: 4,
    lineHeight: 1.35,
  },
  // Exercise Cards / Table
  exerciseCard: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 4,
    marginBottom: 6,
    overflow: 'hidden',
  },
  exerciseHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: BG_SUBTLE,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  exerciseName: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    flex: 1,
  },
  exerciseIndex: {
    color: ORANGE,
    fontFamily: 'Helvetica-Bold',
    marginRight: 4,
  },
  exerciseEquip: {
    fontSize: 7.2,
    color: MUTED,
    marginLeft: 8,
  },
  metricsStrip: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: BORDER,
    backgroundColor: '#FFFFFF',
  },
  metricCell: {
    flex: 1,
    paddingVertical: 4,
    paddingHorizontal: 5,
    borderRightWidth: 0.5,
    borderRightColor: BORDER,
  },
  metricCellLast: {
    flex: 1,
    paddingVertical: 4,
    paddingHorizontal: 5,
  },
  metricLabel: {
    fontSize: 5.8,
    fontFamily: 'Helvetica-Bold',
    color: MUTED,
    textTransform: 'uppercase',
    marginBottom: 1.5,
  },
  metricVal: {
    fontSize: 7.8,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
  },
  exerciseNotesWrap: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    backgroundColor: '#FFFFFF',
  },
  detailLine: {
    fontSize: 7.5,
    lineHeight: 1.38,
    color: SLATE,
    marginBottom: 2.5,
  },
  detailKey: {
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
  },
  // Drill Cards
  drillCard: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 5,
    marginBottom: 10,
    overflow: 'hidden',
  },
  drillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: ORANGE_SOFT,
    borderBottomWidth: 1,
    borderBottomColor: '#FED7AA',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  drillTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    flex: 1,
  },
  drillDurationTag: {
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    color: ORANGE,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FDBA74',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 3,
    marginLeft: 8,
  },
  drillBody: {
    padding: 9,
  },
  drillQuickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: BG_SUBTLE,
    borderWidth: 0.5,
    borderColor: BORDER,
    borderRadius: 3,
    padding: 6,
    marginBottom: 7,
  },
  drillQuickItem: {
    width: '33.33%',
    paddingRight: 6,
    marginBottom: 2,
  },
  drillFieldBlock: {
    marginBottom: 5.5,
  },
  drillFieldLabel: {
    fontSize: 6.5,
    fontFamily: 'Helvetica-Bold',
    color: NAVY_MID,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 1.5,
  },
  drillFieldText: {
    fontSize: 7.8,
    lineHeight: 1.4,
    color: SLATE,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
    marginBottom: 5,
  },
  colBox: {
    flex: 1,
    borderWidth: 0.6,
    borderColor: BORDER,
    borderRadius: 3,
    padding: 6,
    backgroundColor: BG_SUBTLE,
  },
  colBoxDo: {
    flex: 1,
    borderWidth: 0.6,
    borderColor: '#A7F3D0',
    borderRadius: 3,
    padding: 6,
    backgroundColor: GREEN_BG,
  },
  colBoxDont: {
    flex: 1,
    borderWidth: 0.6,
    borderColor: '#FECACA',
    borderRadius: 3,
    padding: 6,
    backgroundColor: RED_BG,
  },
  safetyBox: {
    borderLeftWidth: 3,
    borderLeftColor: '#DC2626',
    backgroundColor: '#FEF2F2',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 2,
    marginTop: 3,
    marginBottom: 4,
  },
  // Assessment box
  assessmentBox: {
    borderWidth: 1.2,
    borderColor: NAVY,
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 12,
  },
  assessmentHeader: {
    backgroundColor: NAVY,
    paddingVertical: 6,
    paddingHorizontal: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assessmentHeaderText: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  assessmentHeaderNote: {
    fontSize: 6.5,
    color: '#FDBA74',
  },
  assessmentBody: {
    padding: 10,
    backgroundColor: BG_SUBTLE,
  },
  rpeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 6,
  },
  rpeHighlight: {
    backgroundColor: ORANGE_SOFT,
    borderWidth: 1,
    borderColor: ORANGE,
    borderRadius: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    minWidth: 110,
  },
  rpeNumber: {
    fontSize: 15,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
  },
  rpeCaption: {
    fontSize: 6.5,
    fontFamily: 'Helvetica-Bold',
    color: ORANGE,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  emptyNote: {
    fontSize: 7.5,
    color: MUTED,
    fontStyle: 'italic',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  // Running footer
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 32,
    right: 32,
    borderTopWidth: 0.8,
    borderTopColor: BORDER,
    paddingTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 6.8,
    color: MUTED,
  },
  footerBrand: {
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
  },
});

function hasAnyReadiness(readiness) {
  if (!readiness) return false;
  return Boolean(
    readiness.sleep ||
      readiness.stress ||
      readiness.energy ||
      readiness.muscleSoreness ||
      readiness.hydration ||
      (readiness.comments && readiness.comments.trim())
  );
}

function hasAnyAssessment(session) {
  return Boolean(
    session.sessionRPE !== null && session.sessionRPE !== undefined ||
      session.actualDuration !== null && session.actualDuration !== undefined ||
      (session.coachFeedback && session.coachFeedback.trim()) ||
      (session.notes && session.notes.trim())
  );
}

function ExercisePdfCard({ exercise, index }) {
  const hasDetails = Boolean(
    (exercise.coachingInstructions && exercise.coachingInstructions.trim()) ||
      (exercise.modifications && exercise.modifications.trim()) ||
      (exercise.notes && exercise.notes.trim())
  );

  return (
    <View style={styles.exerciseCard} wrap={false}>
      <View style={styles.exerciseHeaderRow}>
        <Text style={styles.exerciseName}>
          <Text style={styles.exerciseIndex}>{index + 1}. </Text>
          {exercise.exerciseName || 'Unnamed Exercise'}
        </Text>
        {exercise.equipment ? (
          <Text style={styles.exerciseEquip}>Equipment: {exercise.equipment}</Text>
        ) : null}
      </View>

      <View style={styles.metricsStrip}>
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Sets</Text>
          <Text style={styles.metricVal}>{exercise.sets || '—'}</Text>
        </View>
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Reps / Work</Text>
          <Text style={styles.metricVal}>{exercise.repetitions || '—'}</Text>
        </View>
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Load</Text>
          <Text style={styles.metricVal}>{exercise.load || '—'}</Text>
        </View>
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Intensity</Text>
          <Text style={styles.metricVal}>{exercise.intensity || '—'}</Text>
        </View>
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Ex. RPE (0–10)</Text>
          <Text style={styles.metricVal}>
            {exercise.exerciseRPE !== null && exercise.exerciseRPE !== undefined
              ? `${exercise.exerciseRPE}/10`
              : '—'}
          </Text>
        </View>
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Rest</Text>
          <Text style={styles.metricVal}>{exercise.restInterval || '—'}</Text>
        </View>
        <View style={styles.metricCellLast}>
          <Text style={styles.metricLabel}>Tempo</Text>
          <Text style={styles.metricVal}>{exercise.tempo || '—'}</Text>
        </View>
      </View>

      {hasDetails && (
        <View style={styles.exerciseNotesWrap}>
          {exercise.coachingInstructions ? (
            <Text style={styles.detailLine}>
              <Text style={styles.detailKey}>Coaching Instructions: </Text>
              {exercise.coachingInstructions}
            </Text>
          ) : null}
          {exercise.modifications ? (
            <Text style={styles.detailLine}>
              <Text style={styles.detailKey}>Modifications: </Text>
              {exercise.modifications}
            </Text>
          ) : null}
          {exercise.notes ? (
            <Text style={styles.detailLine}>
              <Text style={styles.detailKey}>Notes: </Text>
              {exercise.notes}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

function DrillPdfCard({ drill, index }) {
  return (
    <View style={styles.drillCard} wrap={false}>
      <View style={styles.drillHeader}>
        <Text style={styles.drillTitle}>
          <Text style={styles.exerciseIndex}>D{index + 1}. </Text>
          {drill.drillName || 'Unnamed Drill'}
        </Text>
        {drill.duration ? <Text style={styles.drillDurationTag}>{drill.duration}</Text> : null}
      </View>

      <View style={styles.drillBody}>
        {(drill.areaDimensions || drill.playerCount || drill.equipment) ? (
          <View style={styles.drillQuickRow}>
            <View style={styles.drillQuickItem}>
              <Text style={styles.metaLabel}>Area Dimensions</Text>
              <Text style={styles.drillFieldText}>{drill.areaDimensions || '—'}</Text>
            </View>
            <View style={styles.drillQuickItem}>
              <Text style={styles.metaLabel}>Players</Text>
              <Text style={styles.drillFieldText}>{drill.playerCount || '—'}</Text>
            </View>
            <View style={styles.drillQuickItem}>
              <Text style={styles.metaLabel}>Equipment</Text>
              <Text style={styles.drillFieldText}>{drill.equipment || '—'}</Text>
            </View>
          </View>
        ) : null}

        {drill.objective ? (
          <View style={styles.drillFieldBlock}>
            <Text style={styles.drillFieldLabel}>Objective</Text>
            <Text style={styles.drillFieldText}>{drill.objective}</Text>
          </View>
        ) : null}

        {(drill.organisation || drill.setup) ? (
          <View style={styles.twoCol}>
            {drill.organisation ? (
              <View style={styles.colBox}>
                <Text style={styles.drillFieldLabel}>Organisation</Text>
                <Text style={styles.drillFieldText}>{drill.organisation}</Text>
              </View>
            ) : null}
            {drill.setup ? (
              <View style={styles.colBox}>
                <Text style={styles.drillFieldLabel}>Setup</Text>
                <Text style={styles.drillFieldText}>{drill.setup}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {drill.executionInstructions ? (
          <View style={styles.drillFieldBlock}>
            <Text style={styles.drillFieldLabel}>Execution Instructions</Text>
            <Text style={styles.drillFieldText}>{drill.executionInstructions}</Text>
          </View>
        ) : null}

        {drill.rules ? (
          <View style={styles.drillFieldBlock}>
            <Text style={styles.drillFieldLabel}>Rules</Text>
            <Text style={styles.drillFieldText}>{drill.rules}</Text>
          </View>
        ) : null}

        {(drill.dos || drill.donts) ? (
          <View style={styles.twoCol}>
            {drill.dos ? (
              <View style={styles.colBoxDo}>
                <Text style={[styles.drillFieldLabel, { color: GREEN_TEXT }]}>Do&apos;s</Text>
                <Text style={styles.drillFieldText}>{drill.dos}</Text>
              </View>
            ) : null}
            {drill.donts ? (
              <View style={styles.colBoxDont}>
                <Text style={[styles.drillFieldLabel, { color: RED_TEXT }]}>Don&apos;ts</Text>
                <Text style={styles.drillFieldText}>{drill.donts}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {drill.coachingPoints ? (
          <View style={styles.drillFieldBlock}>
            <Text style={styles.drillFieldLabel}>Coaching Points</Text>
            <Text style={styles.drillFieldText}>{drill.coachingPoints}</Text>
          </View>
        ) : null}

        {(drill.progression || drill.regression) ? (
          <View style={styles.twoCol}>
            {drill.progression ? (
              <View style={styles.colBox}>
                <Text style={styles.drillFieldLabel}>Progression (Harder)</Text>
                <Text style={styles.drillFieldText}>{drill.progression}</Text>
              </View>
            ) : null}
            {drill.regression ? (
              <View style={styles.colBox}>
                <Text style={styles.drillFieldLabel}>Regression (Easier)</Text>
                <Text style={styles.drillFieldText}>{drill.regression}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {drill.safetyConsiderations ? (
          <View style={styles.safetyBox}>
            <Text style={[styles.drillFieldLabel, { color: '#991B1B' }]}>Safety Considerations</Text>
            <Text style={styles.drillFieldText}>{drill.safetyConsiderations}</Text>
          </View>
        ) : null}

        {drill.coachObservations ? (
          <View style={styles.drillFieldBlock}>
            <Text style={styles.drillFieldLabel}>Coach Observations</Text>
            <Text style={styles.drillFieldText}>{drill.coachObservations}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export default function CoachSessionPdf({ session, logoDataUri }) {
  const typeMeta = getSessionTypeMeta(session.sessionType);
  const statusMeta = getSessionStatusMeta(session.status);
  const participant = getParticipantDisplay(session);
  const sections = Array.isArray(session.sections) ? session.sections : [];
  const showReadiness = session.sessionType !== 'football' && hasAnyReadiness(session.readiness);
  const showAssessment = hasAnyAssessment(session);

  return (
    <Document
      title={`${session.sessionName || 'Coaching Session'} — Fitnessinfu Coach Studio`}
      author={session.coachName || 'Fitnessinfu'}
      subject={typeMeta.label}
      creator="Fitnessinfu Coach Studio"
    >
      <Page size="A4" style={styles.page}>
        {/* Branded Header */}
        <View style={styles.brandHeader} fixed>
          <View style={styles.brandLeft}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            {logoDataUri ? <Image src={logoDataUri} style={styles.logo} /> : null}
            <View>
              <Text style={styles.brandName}>
                FITNESS<Text style={styles.brandOrange}>INFU</Text>
              </Text>
              <Text style={styles.brandTag}>Coach Studio · Performance Sheet</Text>
            </View>
          </View>
          <View style={styles.brandRight}>
            <Text style={styles.typeBadge}>{typeMeta.label}</Text>
            <Text style={styles.statusBadge}>Status: {statusMeta.label}</Text>
          </View>
        </View>

        {/* Session Title */}
        <View style={styles.titleBlock}>
          <Text style={styles.sessionTitle}>
            {session.sessionName || 'Untitled Coaching Session'}
          </Text>
          {session.trainingGoal ? (
            <Text style={styles.sessionSubtitle}>Goal / Objective: {session.trainingGoal}</Text>
          ) : null}
        </View>

        {/* Metadata Grid */}
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>
              {session.participantType === 'team' ? 'Team / Squad' : 'Athlete / Client'}
            </Text>
            <Text style={styles.metaValue}>{participant}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Coach</Text>
            <Text style={styles.metaValue}>{session.coachName || '—'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Session Date</Text>
            <Text style={styles.metaValue}>{formatSessionDate(session.sessionDate)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Planned Duration</Text>
            <Text style={styles.metaValue}>
              {session.plannedDuration ? `${session.plannedDuration} min` : '—'}
            </Text>
          </View>

          {session.trainingLocation ? (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Location</Text>
              <Text style={styles.metaValue}>{session.trainingLocation}</Text>
            </View>
          ) : null}
          {session.sport ? (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Sport</Text>
              <Text style={styles.metaValue}>{session.sport}</Text>
            </View>
          ) : null}
          {session.ageGroup ? (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Age Group</Text>
              <Text style={styles.metaValue}>{session.ageGroup}</Text>
            </View>
          ) : null}
          {session.playerCount ? (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Player Count</Text>
              <Text style={styles.metaValue}>{session.playerCount}</Text>
            </View>
          ) : null}
          {session.availableEquipment ? (
            <View style={styles.metaItemWide}>
              <Text style={styles.metaLabel}>Available Equipment</Text>
              <Text style={styles.metaValue}>{session.availableEquipment}</Text>
            </View>
          ) : null}
        </View>

        {/* Training Readiness (S&C / Combined — distinct from RPE) */}
        {showReadiness ? (
          <View style={styles.readinessBox} wrap={false}>
            <Text style={styles.subHeading}>
              Pre-Session Training Readiness (1–5 Scale · Separate from Exercise &amp; Session RPE)
            </Text>
            <View style={styles.readinessRow}>
              {READINESS_FIELDS.map((field) => {
                const val = session.readiness?.[field.key];
                return (
                  <View key={field.key} style={styles.readinessPill}>
                    <Text style={styles.readinessLabel}>{field.label}</Text>
                    <Text style={styles.readinessScore}>
                      {val ? `${val}/5` : '—'}
                    </Text>
                  </View>
                );
              })}
            </View>
            {session.readiness?.comments ? (
              <Text style={styles.readinessNote}>
                <Text style={styles.detailKey}>Comments: </Text>
                {session.readiness.comments}
              </Text>
            ) : null}
          </View>
        ) : null}

        {/* Ordered Session Sections (Preserves S&C Exercises and Football Drills separately) */}
        {sections.map((section, secIdx) => {
          const isDrills = section.contentType === 'drills';
          const items = isDrills ? section.drills || [] : section.exercises || [];
          return (
            <View key={section.id || `sec-${secIdx}`}>
              <View style={styles.sectionBanner} wrap={false}>
                <Text style={styles.sectionBannerText}>
                  {secIdx + 1}. {section.title}
                </Text>
                <Text style={styles.sectionBannerMeta}>
                  {isDrills
                    ? `${items.length} ${items.length === 1 ? 'Drill' : 'Drills'}`
                    : `${items.length} ${items.length === 1 ? 'Exercise' : 'Exercises'}`}
                </Text>
              </View>

              {items.length === 0 ? (
                <Text style={styles.emptyNote}>
                  No {isDrills ? 'drills' : 'exercises'} recorded in this section.
                </Text>
              ) : isDrills ? (
                items.map((drill, dIdx) => (
                  <DrillPdfCard key={drill.id || `dr-${dIdx}`} drill={drill} index={dIdx} />
                ))
              ) : (
                items.map((exercise, eIdx) => (
                  <ExercisePdfCard
                    key={exercise.id || `ex-${eIdx}`}
                    exercise={exercise}
                    index={eIdx}
                  />
                ))
              )}
            </View>
          );
        })}

        {/* Final Session Assessment (Session RPE kept separate from Exercise RPE) */}
        {showAssessment ? (
          <View style={styles.assessmentBox} wrap={false}>
            <View style={styles.assessmentHeader}>
              <Text style={styles.assessmentHeaderText}>Final Session Assessment</Text>
              <Text style={styles.assessmentHeaderNote}>
                Overall Session RPE (separate from individual Exercise RPE)
              </Text>
            </View>
            <View style={styles.assessmentBody}>
              <View style={styles.rpeRow}>
                <View style={styles.rpeHighlight}>
                  <Text style={styles.rpeNumber}>
                    {session.sessionRPE !== null && session.sessionRPE !== undefined
                      ? `${session.sessionRPE} / 10`
                      : '—'}
                  </Text>
                  <Text style={styles.rpeCaption}>
                    Session RPE
                    {session.sessionRPE !== null && session.sessionRPE !== undefined
                      ? ` · ${RPE_LABELS[Math.round(session.sessionRPE)] || ''}`
                      : ''}
                  </Text>
                </View>

                <View style={{ flex: 1, justifyContent: 'center' }}>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailKey}>Actual Duration: </Text>
                    {session.actualDuration ? `${session.actualDuration} min` : 'Not recorded'}
                  </Text>
                  {session.coachFeedback ? (
                    <Text style={styles.detailLine}>
                      <Text style={styles.detailKey}>Coach Feedback: </Text>
                      {session.coachFeedback}
                    </Text>
                  ) : null}
                  {session.notes ? (
                    <Text style={styles.detailLine}>
                      <Text style={styles.detailKey}>Session Notes: </Text>
                      {session.notes}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>
          </View>
        ) : null}

        {/* Running Footer */}
        <View style={styles.footer} fixed>
          <Text>
            <Text style={styles.footerBrand}>FITNESSINFU</Text> · Performance &amp; Wellness · Elakamon, Kerala
          </Text>
          <Text>Coach Studio Session Export</Text>
          <Text
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
