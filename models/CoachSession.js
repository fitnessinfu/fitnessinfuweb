import { ObjectId } from 'mongodb';
import { getDatabase } from '@/lib/mongodb';
import { generateItemId, getTodayDateInputValue } from '@/lib/coach-studio/constants';
import {
  escapeRegex,
  getStartOfCurrentWeekISO,
  getEndOfCurrentWeekISO,
} from '@/lib/coach-studio/helpers';

const COLLECTION_NAME = 'coachSessions';
const MAX_DOC_BYTES = 12 * 1024 * 1024; // Safety margin below MongoDB 16 MB document limit

let indexesCreated = false;

export async function getCoachSessionsCollection() {
  const db = await getDatabase();
  const collection = db.collection(COLLECTION_NAME);

  if (!indexesCreated) {
    try {
      await Promise.all([
        collection.createIndex({ coachId: 1, updatedAt: -1 }),
        collection.createIndex({ sessionType: 1, status: 1, sessionDate: -1 }),
        collection.createIndex({ status: 1, updatedAt: -1 }),
        collection.createIndex({ sessionDate: -1, updatedAt: -1 }),
        collection.createIndex({ athleteId: 1 }),
      ]);
      indexesCreated = true;
    } catch {
      // Index may already exist or be verified on reconnect
    }
  }

  return collection;
}

export function isValidObjectId(id) {
  return typeof id === 'string' && ObjectId.isValid(id) && new ObjectId(id).toString() === id;
}

/**
 * Checks whether the current authenticated user is authorized to access a session.
 * Admins have full access; non-admin coach roles (future expansion) are restricted to their own coachId.
 */
export function canAccessCoachSession(session, actor) {
  if (!session || !actor) return false;
  if (actor.role === 'admin') return true;
  return Boolean(session.coachId && actor.id && session.coachId === String(actor.id));
}

function assertSafeDocumentSize(payload) {
  const bytes = Buffer.byteLength(JSON.stringify(payload), 'utf8');
  if (bytes > MAX_DOC_BYTES) {
    throw new Error('Session payload is too large to save safely. Please split into multiple sessions.');
  }
}

function normalizeSections(sections = []) {
  return sections.map((section, idx) => ({
    id: section.id || generateItemId('sec'),
    sectionType: section.sectionType,
    title: section.title,
    contentType: section.contentType,
    order: idx,
    exercises:
      section.contentType === 'exercises' && Array.isArray(section.exercises)
        ? section.exercises.map((ex) => ({
            id: ex.id || generateItemId('ex'),
            exerciseName: ex.exerciseName || '',
            equipment: ex.equipment || '',
            sets: ex.sets || '',
            repetitions: ex.repetitions || '',
            load: ex.load || '',
            intensity: ex.intensity || '',
            exerciseRPE:
              typeof ex.exerciseRPE === 'number' && Number.isFinite(ex.exerciseRPE)
                ? ex.exerciseRPE
                : null,
            restInterval: ex.restInterval || '',
            tempo: ex.tempo || '',
            coachingInstructions: ex.coachingInstructions || '',
            modifications: ex.modifications || '',
            notes: ex.notes || '',
          }))
        : [],
    drills:
      section.contentType === 'drills' && Array.isArray(section.drills)
        ? section.drills.map((dr) => ({
            id: dr.id || generateItemId('dr'),
            drillName: dr.drillName || '',
            objective: dr.objective || '',
            equipment: dr.equipment || '',
            areaDimensions: dr.areaDimensions || '',
            playerCount: dr.playerCount || '',
            organisation: dr.organisation || '',
            setup: dr.setup || '',
            executionInstructions: dr.executionInstructions || '',
            rules: dr.rules || '',
            dos: dr.dos || '',
            donts: dr.donts || '',
            coachingPoints: dr.coachingPoints || '',
            progression: dr.progression || '',
            regression: dr.regression || '',
            safetyConsiderations: dr.safetyConsiderations || '',
            duration: dr.duration || '',
            coachObservations: dr.coachObservations || '',
          }))
        : [],
  }));
}

function formatSession(doc) {
  if (!doc) return null;
  const id = doc._id.toString();
  return {
    _id: id,
    id,
    sessionName: doc.sessionName || '',
    sessionType: doc.sessionType,
    coachId: doc.coachId || null,
    coachEmail: doc.coachEmail || null,
    coachName: doc.coachName || '',
    participantType: doc.participantType || 'individual',
    athleteId: doc.athleteId ? doc.athleteId.toString() : null,
    athleteEmail: doc.athleteEmail || '',
    participantName: doc.participantName || '',
    teamName: doc.teamName || '',
    sessionDate: doc.sessionDate || '',
    plannedDuration: doc.plannedDuration ?? null,
    actualDuration: doc.actualDuration ?? null,
    trainingGoal: doc.trainingGoal || '',
    trainingLocation: doc.trainingLocation || '',
    availableEquipment: doc.availableEquipment || '',
    ageGroup: doc.ageGroup || '',
    sport: doc.sport || '',
    playerCount: doc.playerCount ?? null,
    status: doc.status || 'draft',
    readiness: {
      sleep: doc.readiness?.sleep ?? null,
      stress: doc.readiness?.stress ?? null,
      energy: doc.readiness?.energy ?? null,
      muscleSoreness: doc.readiness?.muscleSoreness ?? null,
      hydration: doc.readiness?.hydration ?? null,
      comments: doc.readiness?.comments || '',
    },
    sections: Array.isArray(doc.sections) ? doc.sections : [],
    sessionRPE: doc.sessionRPE ?? null,
    coachFeedback: doc.coachFeedback || '',
    notes: doc.notes || '',
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}

function formatSessionSummary(doc) {
  const sections = Array.isArray(doc.sections) ? doc.sections : [];
  let exerciseCount = 0;
  let drillCount = 0;
  for (const s of sections) {
    if (s.contentType === 'exercises') exerciseCount += Array.isArray(s.exercises) ? s.exercises.length : 0;
    if (s.contentType === 'drills') drillCount += Array.isArray(s.drills) ? s.drills.length : 0;
  }

  const id = doc._id.toString();
  return {
    id,
    _id: id,
    sessionName: doc.sessionName || 'Untitled Draft Session',
    sessionType: doc.sessionType,
    coachId: doc.coachId || null,
    coachName: doc.coachName || 'Coach',
    participantType: doc.participantType || 'individual',
    athleteId: doc.athleteId ? doc.athleteId.toString() : null,
    participantName: doc.participantName || '',
    teamName: doc.teamName || '',
    sessionDate: doc.sessionDate || '',
    plannedDuration: doc.plannedDuration ?? null,
    actualDuration: doc.actualDuration ?? null,
    trainingGoal: doc.trainingGoal || '',
    status: doc.status || 'draft',
    sessionRPE: doc.sessionRPE ?? null,
    sectionCount: sections.length,
    exerciseCount,
    drillCount,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}

async function resolveAthleteLink(athleteId, fallbackName = '', fallbackEmail = '') {
  if (!athleteId) {
    return { athleteId: null, participantName: fallbackName, athleteEmail: fallbackEmail };
  }
  if (!isValidObjectId(athleteId)) {
    throw new Error('Selected athlete ID is invalid.');
  }
  const db = await getDatabase();
  const user = await db.collection('users').findOne(
    { _id: new ObjectId(athleteId) },
    { projection: { name: 1, email: 1 } }
  );
  if (!user) {
    throw new Error('Selected athlete profile was not found.');
  }
  return {
    athleteId: user._id,
    participantName: fallbackName || user.name || '',
    athleteEmail: user.email || fallbackEmail || '',
  };
}

/**
 * Create a new Coach Studio session document in MongoDB.
 */
export async function createCoachSession(data, actor) {
  if (!actor || !actor.id) {
    throw new Error('Authenticated coach identity is required.');
  }

  const collection = await getCoachSessionsCollection();
  const athleteLink = await resolveAthleteLink(
    data.participantType === 'individual' ? data.athleteId : null,
    data.participantName,
    data.athleteEmail
  );

  const now = new Date();
  const normalizedSections = normalizeSections(data.sections);

  const doc = {
    sessionName: data.sessionName || '',
    sessionType: data.sessionType,
    coachId: String(actor.id),
    coachEmail: actor.email || null,
    coachName: data.coachName || actor.name || 'Coach',
    participantType: data.participantType || 'individual',
    athleteId: athleteLink.athleteId,
    athleteEmail: athleteLink.athleteEmail,
    participantName: athleteLink.participantName,
    teamName: data.teamName || '',
    sessionDate: data.sessionDate || getTodayDateInputValue(),
    plannedDuration: data.plannedDuration ?? null,
    actualDuration: data.actualDuration ?? null,
    trainingGoal: data.trainingGoal || '',
    trainingLocation: data.trainingLocation || '',
    availableEquipment: data.availableEquipment || '',
    ageGroup: data.ageGroup || '',
    sport: data.sport || '',
    playerCount: data.playerCount ?? null,
    status: data.status || 'draft',
    readiness: {
      sleep: data.readiness?.sleep ?? null,
      stress: data.readiness?.stress ?? null,
      energy: data.readiness?.energy ?? null,
      muscleSoreness: data.readiness?.muscleSoreness ?? null,
      hydration: data.readiness?.hydration ?? null,
      comments: data.readiness?.comments || '',
    },
    sections: normalizedSections,
    sessionRPE: data.sessionRPE ?? null,
    coachFeedback: data.coachFeedback || '',
    notes: data.notes || '',
    createdAt: now,
    updatedAt: now,
  };

  assertSafeDocumentSize(doc);

  const result = await collection.insertOne(doc);
  return formatSession({ ...doc, _id: result.insertedId });
}

/**
 * Retrieve a single session by ID with ownership check.
 */
export async function getCoachSessionById(id, actor) {
  if (!isValidObjectId(id)) return null;
  const collection = await getCoachSessionsCollection();
  const doc = await collection.findOne({ _id: new ObjectId(id) });
  if (!doc) return null;
  if (!canAccessCoachSession(doc, actor)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }
  return formatSession(doc);
}

/**
 * Atomically update a session document while protecting immutable metadata.
 */
export async function updateCoachSession(id, data, actor) {
  if (!isValidObjectId(id)) return null;
  const collection = await getCoachSessionsCollection();
  const objectId = new ObjectId(id);

  const existing = await collection.findOne({ _id: objectId });
  if (!existing) return null;
  if (!canAccessCoachSession(existing, actor)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  const nextStatus = data.status ?? existing.status ?? 'draft';
  const nextName = data.sessionName !== undefined ? data.sessionName : existing.sessionName;
  const nextDate = data.sessionDate !== undefined ? data.sessionDate : existing.sessionDate;

  if (nextStatus !== 'draft' && (!nextName || nextName.trim().length < 2)) {
    const err = new Error('Session name must be at least 2 characters before marking as Planned or Completed.');
    err.statusCode = 400;
    throw err;
  }
  if (nextStatus !== 'draft' && !nextDate) {
    const err = new Error('Session date is required before marking as Planned or Completed.');
    err.statusCode = 400;
    throw err;
  }

  const updateFields = {
    updatedAt: new Date(),
  };

  const directKeys = [
    'sessionName',
    'sessionType',
    'participantType',
    'participantName',
    'teamName',
    'sessionDate',
    'plannedDuration',
    'actualDuration',
    'trainingGoal',
    'trainingLocation',
    'availableEquipment',
    'ageGroup',
    'sport',
    'playerCount',
    'coachName',
    'status',
    'sessionRPE',
    'coachFeedback',
    'notes',
  ];

  for (const key of directKeys) {
    if (data[key] !== undefined) {
      updateFields[key] = data[key];
    }
  }

  if (data.athleteId !== undefined || data.participantType !== undefined) {
    const targetParticipantType = data.participantType ?? existing.participantType;
    const rawAthleteId =
      targetParticipantType === 'individual'
        ? data.athleteId !== undefined
          ? data.athleteId
          : existing.athleteId
            ? existing.athleteId.toString()
            : null
        : null;

    const athleteLink = await resolveAthleteLink(
      rawAthleteId,
      data.participantName !== undefined ? data.participantName : existing.participantName,
      data.athleteEmail !== undefined ? data.athleteEmail : existing.athleteEmail
    );
    updateFields.athleteId = athleteLink.athleteId;
    updateFields.athleteEmail = athleteLink.athleteEmail;
    if (data.participantName === undefined && athleteLink.participantName) {
      updateFields.participantName = athleteLink.participantName;
    }
  }

  if (data.readiness !== undefined) {
    updateFields.readiness = {
      sleep: data.readiness.sleep ?? null,
      stress: data.readiness.stress ?? null,
      energy: data.readiness.energy ?? null,
      muscleSoreness: data.readiness.muscleSoreness ?? null,
      hydration: data.readiness.hydration ?? null,
      comments: data.readiness.comments || '',
    };
  }

  if (data.sections !== undefined) {
    updateFields.sections = normalizeSections(data.sections);
  }

  assertSafeDocumentSize({ ...existing, ...updateFields });

  const updated = await collection.findOneAndUpdate(
    { _id: objectId },
    { $set: updateFields },
    { returnDocument: 'after' }
  );

  return formatSession(updated);
}

/**
 * Duplicate a session as a new Draft with freshly generated subdocument IDs.
 */
export async function duplicateCoachSession(id, overrides = {}, actor) {
  if (!isValidObjectId(id)) return null;
  const collection = await getCoachSessionsCollection();
  const original = await collection.findOne({ _id: new ObjectId(id) });
  if (!original) return null;
  if (!canAccessCoachSession(original, actor)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  const now = new Date();
  const copiedSections = (Array.isArray(original.sections) ? original.sections : []).map((sec, sIdx) => ({
    ...sec,
    id: generateItemId('sec'),
    order: sIdx,
    exercises:
      sec.contentType === 'exercises' && Array.isArray(sec.exercises)
        ? sec.exercises.map((ex) => ({ ...ex, id: generateItemId('ex') }))
        : [],
    drills:
      sec.contentType === 'drills' && Array.isArray(sec.drills)
        ? sec.drills.map((dr) => ({ ...dr, id: generateItemId('dr') }))
        : [],
  }));

  const targetParticipantType = overrides.participantType || original.participantType || 'individual';
  const rawAthleteId =
    targetParticipantType === 'individual'
      ? overrides.athleteId !== undefined
        ? overrides.athleteId
        : original.athleteId
          ? original.athleteId.toString()
          : null
      : null;

  const athleteLink = await resolveAthleteLink(
    rawAthleteId,
    overrides.participantName !== undefined ? overrides.participantName : original.participantName,
    overrides.athleteEmail !== undefined ? overrides.athleteEmail : original.athleteEmail
  );

  const duplicateName =
    overrides.sessionName ||
    `${original.sessionName || 'Untitled Session'} (Copy)`;

  const newDoc = {
    sessionName: duplicateName,
    sessionType: original.sessionType,
    coachId: String(actor.id),
    coachEmail: actor.email || null,
    coachName: actor.name || original.coachName || 'Coach',
    participantType: targetParticipantType,
    athleteId: athleteLink.athleteId,
    athleteEmail: athleteLink.athleteEmail,
    participantName: athleteLink.participantName,
    teamName: overrides.teamName !== undefined ? overrides.teamName : original.teamName || '',
    sessionDate: overrides.sessionDate || getTodayDateInputValue(),
    plannedDuration: original.plannedDuration ?? null,
    actualDuration: null,
    trainingGoal: original.trainingGoal || '',
    trainingLocation: original.trainingLocation || '',
    availableEquipment: original.availableEquipment || '',
    ageGroup: original.ageGroup || '',
    sport: original.sport || '',
    playerCount: original.playerCount ?? null,
    status: 'draft', // Duplicated sessions always reset to Draft
    readiness: original.readiness
      ? {
          sleep: null,
          stress: null,
          energy: null,
          muscleSoreness: null,
          hydration: null,
          comments: '',
        }
      : {
          sleep: null,
          stress: null,
          energy: null,
          muscleSoreness: null,
          hydration: null,
          comments: '',
        },
    sections: copiedSections,
    sessionRPE: null, // Reset session-specific final assessment for the new run
    coachFeedback: '',
    notes: original.notes || '',
    createdAt: now,
    updatedAt: now,
  };

  assertSafeDocumentSize(newDoc);

  const result = await collection.insertOne(newDoc);
  return formatSession({ ...newDoc, _id: result.insertedId });
}

/**
 * Safely delete a session by ID after ownership check.
 */
export async function deleteCoachSession(id, actor) {
  if (!isValidObjectId(id)) return null;
  const collection = await getCoachSessionsCollection();
  const objectId = new ObjectId(id);

  const existing = await collection.findOne({ _id: objectId });
  if (!existing) return null;
  if (!canAccessCoachSession(existing, actor)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  await collection.deleteOne({ _id: objectId });
  return {
    deleted: true,
    id,
    sessionName: existing.sessionName || 'Untitled Session',
    sessionType: existing.sessionType,
  };
}

/**
 * Server-side paginated, searchable, filterable, sortable session history.
 */
export async function getCoachSessionsPaginated(
  {
    search = '',
    sessionType = 'all',
    status = 'all',
    dateFrom = '',
    dateTo = '',
    sort = 'updatedAt',
    order = 'desc',
    page = 1,
    limit = 10,
  } = {},
  actor
) {
  const collection = await getCoachSessionsCollection();

  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (safePage - 1) * safeLimit;

  const query = {};
  if (actor && actor.role !== 'admin') {
    query.coachId = String(actor.id);
  }

  if (sessionType && sessionType !== 'all' && ['strength_conditioning', 'football', 'combined'].includes(sessionType)) {
    query.sessionType = sessionType;
  }

  if (status && status !== 'all' && ['draft', 'planned', 'completed'].includes(status)) {
    query.status = status;
  }

  if ((dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(dateFrom)) || (dateTo && /^\d{4}-\d{2}-\d{2}$/.test(dateTo))) {
    query.sessionDate = {};
    if (dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(dateFrom)) query.sessionDate.$gte = dateFrom;
    if (dateTo && /^\d{4}-\d{2}-\d{2}$/.test(dateTo)) query.sessionDate.$lte = dateTo;
  }

  if (search && search.trim()) {
    const escaped = escapeRegex(search.trim().slice(0, 100));
    query.$or = [
      { sessionName: { $regex: escaped, $options: 'i' } },
      { participantName: { $regex: escaped, $options: 'i' } },
      { teamName: { $regex: escaped, $options: 'i' } },
      { coachName: { $regex: escaped, $options: 'i' } },
      { trainingGoal: { $regex: escaped, $options: 'i' } },
    ];
  }

  const allowedSorts = {
    updatedAt: 'updatedAt',
    createdAt: 'createdAt',
    sessionDate: 'sessionDate',
    sessionName: 'sessionName',
    status: 'status',
  };
  const sortKey = allowedSorts[sort] || 'updatedAt';
  const sortDir = order === 'asc' || order === 1 ? 1 : -1;

  const [docs, total] = await Promise.all([
    collection
      .find(query)
      .sort({ [sortKey]: sortDir, _id: -1 })
      .skip(skip)
      .limit(safeLimit)
      .toArray(),
    collection.countDocuments(query),
  ]);

  return {
    sessions: docs.map(formatSessionSummary),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

/**
 * Live MongoDB dashboard statistics for Coach Studio Overview.
 */
export async function getCoachStudioStats(actor) {
  const collection = await getCoachSessionsCollection();
  const baseQuery = actor && actor.role !== 'admin' ? { coachId: String(actor.id) } : {};

  const weekStart = getStartOfCurrentWeekISO();
  const weekEnd = getEndOfCurrentWeekISO();

  const [
    totalSessions,
    sessionsThisWeek,
    draftSessions,
    plannedSessions,
    completedSessions,
    scCount,
    footballCount,
    combinedCount,
  ] = await Promise.all([
    collection.countDocuments(baseQuery),
    collection.countDocuments({
      ...baseQuery,
      sessionDate: { $gte: weekStart, $lte: weekEnd },
    }),
    collection.countDocuments({ ...baseQuery, status: 'draft' }),
    collection.countDocuments({ ...baseQuery, status: 'planned' }),
    collection.countDocuments({ ...baseQuery, status: 'completed' }),
    collection.countDocuments({ ...baseQuery, sessionType: 'strength_conditioning' }),
    collection.countDocuments({ ...baseQuery, sessionType: 'football' }),
    collection.countDocuments({ ...baseQuery, sessionType: 'combined' }),
  ]);

  return {
    totalSessions,
    sessionsThisWeek,
    draftSessions,
    plannedSessions,
    completedSessions,
    byType: {
      strength_conditioning: scCount,
      football: footballCount,
      combined: combinedCount,
    },
    weekRange: { start: weekStart, end: weekEnd },
  };
}

/**
 * Safely search existing athlete profiles (users collection) for optional session linking.
 */
export async function searchAthletesForCoach(search = '', limit = 25) {
  const db = await getDatabase();
  const usersColl = db.collection('users');
  const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 25));

  const query = { status: { $ne: 'suspended' } };
  if (search && search.trim()) {
    const escaped = escapeRegex(search.trim().slice(0, 80));
    query.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { email: { $regex: escaped, $options: 'i' } },
    ];
  }

  const users = await usersColl
    .find(query, { projection: { name: 1, email: 1, role: 1 } })
    .sort({ name: 1 })
    .limit(safeLimit)
    .toArray();

  return users.map((u) => ({
    id: u._id.toString(),
    name: u.name || 'Athlete',
    email: u.email || '',
    role: u.role || 'user',
  }));
}
