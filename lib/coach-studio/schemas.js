import { z } from 'zod';

const optionalTrimmedString = (max = 500) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .optional()
    .default('');

const optionalNullableNumber = (min, max) =>
  z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return null;
      const parsed = Number(val);
      return Number.isFinite(parsed) ? parsed : val;
    },
    z.number().min(min).max(max).nullable().optional().default(null)
  );

const optionalNullableInt = (min, max) =>
  z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return null;
      const parsed = Number(val);
      return Number.isFinite(parsed) ? parsed : val;
    },
    z.number().int().min(min).max(max).nullable().optional().default(null)
  );

export const sessionTypeSchema = z.enum(['strength_conditioning', 'football', 'combined']);
export const sessionStatusSchema = z.enum(['draft', 'planned', 'completed']);
export const participantTypeSchema = z.enum(['individual', 'team', 'sample']);

export const sectionTypeSchema = z.enum([
  'warmup',
  'main',
  'accessory',
  'speed_power_agility',
  'conditioning',
  'cooldown',
  'strength_training',
  'football_drills',
  'small_sided_games',
]);

export const readinessSchema = z.object({
  sleep: optionalNullableInt(1, 5),
  stress: optionalNullableInt(1, 5),
  energy: optionalNullableInt(1, 5),
  muscleSoreness: optionalNullableInt(1, 5),
  hydration: optionalNullableInt(1, 5),
  comments: optionalTrimmedString(1500),
});

/**
 * Strength & Conditioning Exercise Schema
 * Note: exerciseRPE belongs strictly to this individual exercise (0–10),
 * never combined with sessionRPE.
 */
export const strengthExerciseSchema = z.object({
  id: z.string().trim().min(1).max(120),
  exerciseName: optionalTrimmedString(200),
  equipment: optionalTrimmedString(200),
  sets: optionalTrimmedString(60),
  repetitions: optionalTrimmedString(100), // flexible: "8 reps", "8-10 reps", "30 seconds", "20 metres", "AMRAP"
  load: optionalTrimmedString(100),
  intensity: optionalTrimmedString(100),
  exerciseRPE: optionalNullableNumber(0, 10),
  restInterval: optionalTrimmedString(80),
  tempo: optionalTrimmedString(60),
  coachingInstructions: optionalTrimmedString(3000),
  modifications: optionalTrimmedString(2000),
  notes: optionalTrimmedString(2000),
});

/**
 * Football Drill Schema (16 structured coaching fields)
 * Strictly separate from StrengthExercise.
 */
export const footballDrillSchema = z.object({
  id: z.string().trim().min(1).max(120),
  drillName: optionalTrimmedString(200),
  objective: optionalTrimmedString(1500),
  equipment: optionalTrimmedString(500),
  areaDimensions: optionalTrimmedString(120),
  playerCount: optionalTrimmedString(100),
  organisation: optionalTrimmedString(3000),
  setup: optionalTrimmedString(3000),
  executionInstructions: optionalTrimmedString(4000),
  rules: optionalTrimmedString(3000),
  dos: optionalTrimmedString(2500),
  donts: optionalTrimmedString(2500),
  coachingPoints: optionalTrimmedString(3000),
  progression: optionalTrimmedString(2500),
  regression: optionalTrimmedString(2500),
  safetyConsiderations: optionalTrimmedString(2500),
  duration: optionalTrimmedString(80),
  coachObservations: optionalTrimmedString(3000),
});

/**
 * Discriminated Section Schema
 * Guarantees exercise entries and drill entries are never mixed inside the same section.
 */
export const sessionSectionSchema = z
  .object({
    id: z.string().trim().min(1).max(120),
    sectionType: sectionTypeSchema,
    title: z.string().trim().min(1, 'Section title is required.').max(150),
    contentType: z.enum(['exercises', 'drills']),
    order: z.number().int().min(0).max(500),
    exercises: z.array(strengthExerciseSchema).max(100).optional().default([]),
    drills: z.array(footballDrillSchema).max(100).optional().default([]),
  })
  .transform((section) => ({
    ...section,
    // Strictly clear the opposite collection so data integrity is guaranteed
    exercises: section.contentType === 'exercises' ? section.exercises : [],
    drills: section.contentType === 'drills' ? section.drills : [],
  }));

const dateStringSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || /^\d{4}-\d{2}-\d{2}$/.test(val),
    'Session date must be in YYYY-MM-DD format.'
  )
  .optional()
  .default('');

export const coachSessionInputSchema = z
  .object({
    sessionName: z.string().trim().max(200).optional().default(''),
    sessionType: sessionTypeSchema,
    participantType: participantTypeSchema.optional().default('individual'),
    athleteId: z
      .string()
      .trim()
      .max(64)
      .nullable()
      .optional()
      .transform((val) => (val && val.length > 0 ? val : null)),
    athleteEmail: optionalTrimmedString(200),
    participantName: optionalTrimmedString(200),
    teamName: optionalTrimmedString(200),
    sessionDate: dateStringSchema,
    plannedDuration: optionalNullableInt(1, 600),
    actualDuration: optionalNullableInt(1, 600),
    trainingGoal: optionalTrimmedString(500),
    trainingLocation: optionalTrimmedString(250),
    availableEquipment: optionalTrimmedString(1000),
    ageGroup: optionalTrimmedString(100),
    sport: optionalTrimmedString(120),
    playerCount: optionalNullableInt(1, 500),
    coachName: optionalTrimmedString(160),
    status: sessionStatusSchema.optional().default('draft'),
    readiness: readinessSchema.optional().default({
      sleep: null,
      stress: null,
      energy: null,
      muscleSoreness: null,
      hydration: null,
      comments: '',
    }),
    sections: z.array(sessionSectionSchema).max(40).optional().default([]),
    /**
     * Session RPE (0–10): belongs strictly to the entire session,
     * never merged with individual exerciseRPE values.
     */
    sessionRPE: optionalNullableNumber(0, 10),
    coachFeedback: optionalTrimmedString(4000),
    notes: optionalTrimmedString(4000),
  })
  .superRefine((data, ctx) => {
    // Planned / Completed sessions require a descriptive session name.
    // Drafts allow quick autosaving even while typing.
    if (data.status !== 'draft' && (!data.sessionName || data.sessionName.trim().length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sessionName'],
        message: 'Session name must be at least 2 characters before marking as Planned or Completed.',
      });
    }
    if (data.status !== 'draft' && !data.sessionDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sessionDate'],
        message: 'Session date is required before marking as Planned or Completed.',
      });
    }
  });

export const coachSessionPatchSchema = coachSessionInputSchema.safeExtend
  ? z
      .object({
        sessionName: z.string().trim().max(200).optional(),
        sessionType: sessionTypeSchema.optional(),
        participantType: participantTypeSchema.optional(),
        athleteId: z
          .string()
          .trim()
          .max(64)
          .nullable()
          .optional()
          .transform((val) => (val === undefined ? undefined : val && val.length > 0 ? val : null)),
        athleteEmail: z.string().trim().max(200).optional(),
        participantName: z.string().trim().max(200).optional(),
        teamName: z.string().trim().max(200).optional(),
        sessionDate: z
          .string()
          .trim()
          .refine((val) => val === '' || /^\d{4}-\d{2}-\d{2}$/.test(val), 'Invalid date format.')
          .optional(),
        plannedDuration: optionalNullableInt(1, 600).optional(),
        actualDuration: optionalNullableInt(1, 600).optional(),
        trainingGoal: z.string().trim().max(500).optional(),
        trainingLocation: z.string().trim().max(250).optional(),
        availableEquipment: z.string().trim().max(1000).optional(),
        ageGroup: z.string().trim().max(100).optional(),
        sport: z.string().trim().max(120).optional(),
        playerCount: optionalNullableInt(1, 500).optional(),
        coachName: z.string().trim().max(160).optional(),
        status: sessionStatusSchema.optional(),
        readiness: readinessSchema.optional(),
        sections: z.array(sessionSectionSchema).max(40).optional(),
        sessionRPE: optionalNullableNumber(0, 10).optional(),
        coachFeedback: z.string().trim().max(4000).optional(),
        notes: z.string().trim().max(4000).optional(),
      })
  : z.object({
      sessionName: z.string().trim().max(200).optional(),
      sessionType: sessionTypeSchema.optional(),
      participantType: participantTypeSchema.optional(),
      athleteId: z
        .string()
        .trim()
        .max(64)
        .nullable()
        .optional()
        .transform((val) => (val === undefined ? undefined : val && val.length > 0 ? val : null)),
      athleteEmail: z.string().trim().max(200).optional(),
      participantName: z.string().trim().max(200).optional(),
      teamName: z.string().trim().max(200).optional(),
      sessionDate: z
        .string()
        .trim()
        .refine((val) => val === '' || /^\d{4}-\d{2}-\d{2}$/.test(val), 'Invalid date format.')
        .optional(),
      plannedDuration: optionalNullableInt(1, 600).optional(),
      actualDuration: optionalNullableInt(1, 600).optional(),
      trainingGoal: z.string().trim().max(500).optional(),
      trainingLocation: z.string().trim().max(250).optional(),
      availableEquipment: z.string().trim().max(1000).optional(),
      ageGroup: z.string().trim().max(100).optional(),
      sport: z.string().trim().max(120).optional(),
      playerCount: optionalNullableInt(1, 500).optional(),
      coachName: z.string().trim().max(160).optional(),
      status: sessionStatusSchema.optional(),
      readiness: readinessSchema.optional(),
      sections: z.array(sessionSectionSchema).max(40).optional(),
      sessionRPE: optionalNullableNumber(0, 10).optional(),
      coachFeedback: z.string().trim().max(4000).optional(),
      notes: z.string().trim().max(4000).optional(),
    });

export const duplicateSessionSchema = z.object({
  sessionName: z.string().trim().min(1).max(200).optional(),
  sessionDate: z
    .string()
    .trim()
    .refine((val) => val === '' || /^\d{4}-\d{2}-\d{2}$/.test(val), 'Session date must be YYYY-MM-DD.')
    .optional(),
  participantType: participantTypeSchema.optional(),
  athleteId: z
    .string()
    .trim()
    .max(64)
    .nullable()
    .optional()
    .transform((val) => (val === undefined ? undefined : val && val.length > 0 ? val : null)),
  athleteEmail: z.string().trim().max(200).optional(),
  participantName: z.string().trim().max(200).optional(),
  teamName: z.string().trim().max(200).optional(),
});

export function formatZodErrors(error) {
  const issues = error?.issues || [];
  const fieldErrors = {};
  for (const issue of issues) {
    const key = issue.path.join('.') || 'form';
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  const message = issues[0]?.message || 'Validation failed. Please check your inputs.';
  return { message, fieldErrors };
}
