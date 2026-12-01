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
  const normalized = String(code || '').trim().toUpperCase();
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

function validStateShape(value) {
  return Boolean(
    value &&
    value.version === 1 &&
    typeof value.participantCode === 'string' &&
    STAGES.includes(value.stage) &&
    value.assessment?.pre?.answers &&
    value.assessment?.post?.answers &&
    value.scorecard?.missions &&
    value.firstAnswers &&
    value.finalAnswers &&
    value.missionProgress
  );
}

export function restoreState(serialized) {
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
