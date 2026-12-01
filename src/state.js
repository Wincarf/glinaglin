import { MISSION_CONTENT } from './content.js';
import { createScorecard, awardCheckpoint } from './scoring.js';

export const STORAGE_KEY = 'glina-glin-state-v1';

export const STAGES = [
  'welcome',
  'participant-code',
  'assessment-pre',
  'briefing',
  'mission-cota',
  'mission-tokenizacao',
  'mission-carteira',
  'mission-registro',
  'mission-risco',
  'assessment-post',
  'teach-back',
  'report'
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function nowIso() {
  return new Date().toISOString();
}

function normalizeParticipantCode(code) {
  const normalized = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 20);
  return normalized || 'P01';
}

export function createGameState(participantCode = 'P01') {
  return {
    version: 1,
    participantCode: normalizeParticipantCode(participantCode),
    stage: 'welcome',
    assessment: {
      pre: { answers: {}, completed: false },
      post: { answers: {}, completed: false }
    },
    scorecard: createScorecard(MISSION_CONTENT),
    firstAnswers: {},
    finalAnswers: {},
    attempts: {},
    teachBack: '',
    missionProgress: {
      completedCheckpoints: [],
      completedMissions: []
    },
    startedAt: null,
    updatedAt: null,
    completedAt: null
  };
}

export function startSession(state, isoTimestamp) {
  return {
    ...clone(state),
    stage: 'participant-code',
    startedAt: isoTimestamp,
    updatedAt: isoTimestamp
  };
}

export function setParticipantCode(state, participantCode) {
  const next = clone(state);
  next.participantCode = normalizeParticipantCode(participantCode);
  next.updatedAt = nowIso();
  return next;
}

export function answerAssessment(state, phase, questionId, optionId) {
  if (!['pre', 'post'].includes(phase)) {
    throw new Error(`Unknown assessment phase ${phase}`);
  }
  const next = clone(state);
  next.assessment[phase].answers[questionId] = optionId;
  next.updatedAt = nowIso();
  return next;
}

export function completeAssessment(state, phase) {
  const next = clone(state);
  next.assessment[phase].completed = true;
  next.stage = phase === 'pre' ? 'briefing' : 'teach-back';
  next.updatedAt = nowIso();
  return next;
}

export function completeCheckpoint(state, missionId, checkpointId, outcome, answerSnapshot) {
  const key = `${missionId}.${checkpointId}`;
  const next = clone(state);

  if (!(key in next.firstAnswers)) {
    next.firstAnswers[key] = answerSnapshot;
  }
  const alreadyCompleted = next.missionProgress.completedCheckpoints.includes(key);
  if (!alreadyCompleted) {
    next.finalAnswers[key] = answerSnapshot;
  }
  next.attempts[key] = (next.attempts[key] || 0) + 1;
  next.scorecard = awardCheckpoint(next.scorecard, missionId, checkpointId, outcome);

  if (outcome.correct && !next.missionProgress.completedCheckpoints.includes(key)) {
    next.missionProgress.completedCheckpoints.push(key);
  }

  const mission = MISSION_CONTENT.find(item => item.id === missionId);
  if (mission) {
    const complete = mission.checkpoints.every(checkpoint =>
      next.missionProgress.completedCheckpoints.includes(`${missionId}.${checkpoint.id}`)
    );
    if (complete && !next.missionProgress.completedMissions.includes(missionId)) {
      next.missionProgress.completedMissions.push(missionId);
    }
  }

  next.updatedAt = nowIso();
  return next;
}

export function advanceStage(state) {
  const next = clone(state);
  const index = STAGES.indexOf(next.stage);
  if (index >= 0 && index < STAGES.length - 1) {
    next.stage = STAGES[index + 1];
  }
  if (next.stage === 'report' && !next.completedAt) {
    next.completedAt = nowIso();
  }
  next.updatedAt = nowIso();
  return next;
}

export function serializeState(state) {
  return JSON.stringify(state);
}

function isPlainObject(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isStringRecord(value, maxEntries = 100, maxLength = 200) {
  return isPlainObject(value) &&
    Object.keys(value).length <= maxEntries &&
    Object.entries(value).every(([key, item]) =>
      key.length <= 120 && typeof item === 'string' && item.length <= maxLength
    );
}

function isStringArray(value, maxEntries = 100) {
  return Array.isArray(value) &&
    value.length <= maxEntries &&
    value.every(item => typeof item === 'string' && item.length <= 120);
}

function isAttemptsRecord(value) {
  return isPlainObject(value) &&
    Object.keys(value).length <= 100 &&
    Object.entries(value).every(([key, item]) =>
      key.length <= 120 && Number.isInteger(item) && item >= 0 && item <= 1000
    );
}




function validResumeDrafts(value) {
  if (value === undefined) return true;
  if (!isPlainObject(value) || Object.keys(value).length > 20) return false;
  return Object.entries(value).every(([stage, drafts]) =>
    STAGES.includes(stage) &&
    Array.isArray(drafts) &&
    drafts.length <= 30 &&
    drafts.every(draft =>
      isPlainObject(draft) &&
      typeof draft.key === 'string' && draft.key.length <= 80 &&
      typeof draft.type === 'string' && draft.type.length <= 30 &&
      typeof draft.value === 'string' && draft.value.length <= 1000
    )
  );
}

function validUi(value) {
  if (value === undefined) return true;
  if (!isPlainObject(value)) return false;
  if (value.homeConfirmation !== undefined && typeof value.homeConfirmation !== 'boolean') return false;
  if (value.feedback === undefined || value.feedback === null) return true;
  const feedback = value.feedback;
  return isPlainObject(feedback) &&
    typeof feedback.missionId === 'string' && feedback.missionId.length <= 40 &&
    ['success', 'error'].includes(feedback.type) &&
    typeof feedback.message === 'string' && feedback.message.length <= 500 &&
    (feedback.checkpointId === undefined || (typeof feedback.checkpointId === 'string' && feedback.checkpointId.length <= 80)) &&
    (feedback.pointsAwarded === undefined || (Number.isInteger(feedback.pointsAwarded) && feedback.pointsAwarded >= 0 && feedback.pointsAwarded <= 1000));
}

function validScorecard(scorecard) {
  if (!isPlainObject(scorecard?.missions)) return false;
  const missionIds = Object.keys(scorecard.missions);
  if (missionIds.length !== MISSION_CONTENT.length) return false;
  return MISSION_CONTENT.every(mission => {
    const missionScore = scorecard.missions[mission.id];
    if (!isPlainObject(missionScore?.checkpoints)) return false;
    const checkpointIds = Object.keys(missionScore.checkpoints);
    if (checkpointIds.length !== mission.checkpoints.length) return false;
    return mission.checkpoints.every(checkpoint => {
      const value = missionScore.checkpoints[checkpoint.id];
      return isPlainObject(value) &&
        value.points === checkpoint.points &&
        value.kind === checkpoint.kind &&
        Number.isInteger(value.awarded) &&
        value.awarded >= 0 &&
        value.awarded <= checkpoint.points &&
        typeof value.completed === 'boolean';
    });
  });
}

function validAssessmentPhase(value) {
  return isPlainObject(value) &&
    isStringRecord(value.answers, 20, 80) &&
    typeof value.completed === 'boolean';
}

function validStateShape(value) {
  return Boolean(
    isPlainObject(value) &&
    value.version === 1 &&
    typeof value.participantCode === 'string' &&
    value.participantCode.length <= 20 &&
    STAGES.includes(value.stage) &&
    validAssessmentPhase(value.assessment?.pre) &&
    validAssessmentPhase(value.assessment?.post) &&
    validScorecard(value.scorecard) &&
    isPlainObject(value.firstAnswers) &&
    isPlainObject(value.finalAnswers) &&
    isAttemptsRecord(value.attempts || {}) &&
    typeof value.teachBack === 'string' &&
    value.teachBack.length <= 1000 &&
    isStringArray(value.missionProgress?.completedCheckpoints) &&
    isStringArray(value.missionProgress?.completedMissions, 10) &&
    validUi(value.ui) &&
    (value.resumeStage === undefined || value.resumeStage === null || STAGES.includes(value.resumeStage)) &&
    validResumeDrafts(value.resumeDrafts)
  );
}

export function restoreState(serialized) {
  if (typeof serialized !== 'string' || serialized.length > 100000) return null;
  try {
    const parsed = JSON.parse(serialized);
    return validStateShape(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function resetGame() {
  return createGameState();
}

export function saveState(state) {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, serializeState(state));
  }
}

export function loadStoredState() {
  if (typeof localStorage === 'undefined') return null;
  const serialized = localStorage.getItem(STORAGE_KEY);
  return serialized ? restoreState(serialized) : null;
}

export function clearStoredState() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}
