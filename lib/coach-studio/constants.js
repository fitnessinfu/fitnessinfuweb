export const SESSION_TYPES = {
  strength_conditioning: {
    value: 'strength_conditioning',
    label: 'Strength & Conditioning',
    shortLabel: 'S&C',
    route: '/admin/coach-studio/new/strength-conditioning',
    description: 'Structured gym or field S&C sessions with readiness tracking, flexible prescriptions, and Exercise RPE.',
    badgeClass: 'cs-badge-sc',
  },
  football: {
    value: 'football',
    label: 'Football Session',
    shortLabel: 'Football',
    route: '/admin/coach-studio/new/football',
    description: 'Dedicated pitch planner with dynamic drills, organisation, coaching points, progressions, and safety notes.',
    badgeClass: 'cs-badge-fb',
  },
  combined: {
    value: 'combined',
    label: 'Combined Session',
    shortLabel: 'Combined',
    route: '/admin/coach-studio/new/combined',
    description: 'Integrated S&C + Football session builder preserving distinct exercise and drill structures in one timeline.',
    badgeClass: 'cs-badge-cb',
  },
};

export const SESSION_TYPE_LIST = Object.values(SESSION_TYPES);

export const SESSION_STATUSES = {
  draft: { value: 'draft', label: 'Draft', badgeClass: 'cs-status-draft' },
  planned: { value: 'planned', label: 'Planned', badgeClass: 'cs-status-planned' },
  completed: { value: 'completed', label: 'Completed', badgeClass: 'cs-status-completed' },
};

export const SESSION_STATUS_LIST = Object.values(SESSION_STATUSES);

export const PARTICIPANT_TYPES = [
  { value: 'individual', label: 'Individual Athlete' },
  { value: 'team', label: 'Team / Squad' },
  { value: 'sample', label: 'Sample Programme (No Athlete Linked)' },
];

export const READINESS_FIELDS = [
  {
    key: 'sleep',
    label: 'Sleep Quality',
    hint: '1 = Very Poor (<4h / broken) · 5 = Optimal (8h+ restful)',
    lowLabel: 'Very Poor',
    highLabel: 'Optimal',
  },
  {
    key: 'stress',
    label: 'Stress Level',
    hint: '1 = Very High Stress · 5 = Calm & Low Stress',
    lowLabel: 'Very High',
    highLabel: 'Low Stress',
  },
  {
    key: 'energy',
    label: 'Energy & Readiness',
    hint: '1 = Exhausted · 5 = Fully Energised',
    lowLabel: 'Exhausted',
    highLabel: 'Energised',
  },
  {
    key: 'muscleSoreness',
    label: 'Muscle Soreness',
    hint: '1 = Severely Sore · 5 = Fresh / No Soreness',
    lowLabel: 'Very Sore',
    highLabel: 'Fresh',
  },
  {
    key: 'hydration',
    label: 'Hydration Status',
    hint: '1 = Dehydrated · 5 = Well Hydrated',
    lowLabel: 'Low',
    highLabel: 'Optimal',
  },
];

export const RPE_LABELS = {
  0: 'Rest',
  1: 'Very Easy',
  2: 'Easy',
  3: 'Moderate',
  4: 'Somewhat Hard',
  5: 'Hard',
  6: 'Hard+',
  7: 'Very Hard',
  8: 'Very Hard+',
  9: 'Near Max',
  10: 'Maximal',
};

export const SC_SECTION_DEFINITIONS = [
  { sectionType: 'warmup', title: 'Warm-up and Activation', contentType: 'exercises' },
  { sectionType: 'main', title: 'Main Exercises', contentType: 'exercises' },
  { sectionType: 'accessory', title: 'Accessory Exercises', contentType: 'exercises' },
  { sectionType: 'speed_power_agility', title: 'Speed / Power / Agility', contentType: 'exercises' },
  { sectionType: 'conditioning', title: 'Conditioning', contentType: 'exercises' },
  { sectionType: 'cooldown', title: 'Cool-down', contentType: 'exercises' },
];

export const COMBINED_SECTION_DEFINITIONS = [
  { sectionType: 'warmup', title: 'Warm-up', contentType: 'exercises' },
  { sectionType: 'strength_training', title: 'Strength Training', contentType: 'exercises' },
  { sectionType: 'speed_power_agility', title: 'Power / Speed / Agility', contentType: 'exercises' },
  { sectionType: 'football_drills', title: 'Football Drills', contentType: 'drills' },
  { sectionType: 'small_sided_games', title: 'Small-Sided Games', contentType: 'drills' },
  { sectionType: 'cooldown', title: 'Cool-down', contentType: 'exercises' },
];

export const ALL_SECTION_DEFINITIONS = [
  { sectionType: 'warmup', title: 'Warm-up', contentType: 'exercises' },
  { sectionType: 'main', title: 'Main Exercises', contentType: 'exercises' },
  { sectionType: 'strength_training', title: 'Strength Training', contentType: 'exercises' },
  { sectionType: 'accessory', title: 'Accessory Exercises', contentType: 'exercises' },
  { sectionType: 'speed_power_agility', title: 'Power / Speed / Agility', contentType: 'exercises' },
  { sectionType: 'conditioning', title: 'Conditioning', contentType: 'exercises' },
  { sectionType: 'football_drills', title: 'Football Drills', contentType: 'drills' },
  { sectionType: 'small_sided_games', title: 'Small-Sided Games', contentType: 'drills' },
  { sectionType: 'cooldown', title: 'Cool-down', contentType: 'exercises' },
];

export const FOOTBALL_SECTION_DEFAULT = {
  sectionType: 'football_drills',
  title: 'Football Drills',
  contentType: 'drills',
};

export function generateItemId(prefix = 'item') {
  if (typeof globalThis !== 'undefined' && globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return `${prefix}_${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createEmptyExercise() {
  return {
    id: generateItemId('ex'),
    exerciseName: '',
    equipment: '',
    sets: '',
    repetitions: '',
    load: '',
    intensity: '',
    exerciseRPE: null,
    restInterval: '',
    tempo: '',
    coachingInstructions: '',
    modifications: '',
    notes: '',
  };
}

export function createEmptyDrill() {
  return {
    id: generateItemId('dr'),
    drillName: '',
    objective: '',
    equipment: '',
    areaDimensions: '',
    playerCount: '',
    organisation: '',
    setup: '',
    executionInstructions: '',
    rules: '',
    dos: '',
    donts: '',
    coachingPoints: '',
    progression: '',
    regression: '',
    safetyConsiderations: '',
    duration: '',
    coachObservations: '',
  };
}

export function createSectionFromDef(def, order = 0) {
  return {
    id: generateItemId('sec'),
    sectionType: def.sectionType,
    title: def.title,
    contentType: def.contentType,
    order,
    exercises: def.contentType === 'exercises' ? [] : [],
    drills: def.contentType === 'drills' ? [] : [],
  };
}

export function createDefaultSections(sessionType) {
  if (sessionType === 'strength_conditioning') {
    return SC_SECTION_DEFINITIONS.map((def, idx) => createSectionFromDef(def, idx));
  }
  if (sessionType === 'football') {
    return [createSectionFromDef(FOOTBALL_SECTION_DEFAULT, 0)];
  }
  if (sessionType === 'combined') {
    return COMBINED_SECTION_DEFINITIONS.map((def, idx) => createSectionFromDef(def, idx));
  }
  return [];
}

export function getTodayDateInputValue() {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function createEmptyReadiness() {
  return {
    sleep: null,
    stress: null,
    energy: null,
    muscleSoreness: null,
    hydration: null,
    comments: '',
  };
}

export function createDefaultSessionPayload(sessionType, coachName = '') {
  return {
    sessionName: '',
    sessionType,
    participantType: sessionType === 'football' ? 'team' : 'individual',
    athleteId: null,
    athleteEmail: '',
    participantName: '',
    teamName: '',
    sessionDate: getTodayDateInputValue(),
    plannedDuration: sessionType === 'football' ? 90 : 60,
    actualDuration: null,
    trainingGoal: '',
    trainingLocation: '',
    availableEquipment: '',
    ageGroup: '',
    sport: sessionType === 'strength_conditioning' ? 'Strength & Conditioning' : 'Football',
    playerCount: null,
    coachName: coachName || '',
    status: 'draft',
    readiness: createEmptyReadiness(),
    sections: createDefaultSections(sessionType),
    sessionRPE: null,
    coachFeedback: '',
    notes: '',
  };
}
