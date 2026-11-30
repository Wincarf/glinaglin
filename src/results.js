import { ASSESSMENT_QUESTIONS, CONCEPT_SUMMARIES, MISSION_CONTENT } from './content.js';
import { getClassification, getMissionScore, getTotalScore } from './scoring.js';

function timestampSeconds(startedAt, finishedAt) {
  if (!startedAt) return 0;
  const start = Date.parse(startedAt);
  const end = Date.parse(finishedAt || new Date().toISOString());
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return 0;
  return Math.round((end - start) / 1000);
}

function assessmentComparison(state) {
  return ASSESSMENT_QUESTIONS.pre.map(preQuestion => {
    const postQuestion = ASSESSMENT_QUESTIONS.post.find(question => question.concept === preQuestion.concept);
    const preAnswer = state.assessment.pre.answers[preQuestion.id];
    const postAnswer = postQuestion ? state.assessment.post.answers[postQuestion.id] : undefined;
    return {
      concept: preQuestion.concept,
      preCorrect: preAnswer === preQuestion.correctOptionId,
      postCorrect: Boolean(postQuestion && postAnswer === postQuestion.correctOptionId),
      preAnswer,
      postAnswer
    };
  });
}

export function buildResultSummary(state) {
  const totalScore = getTotalScore(state.scorecard);
  const scoreByMission = Object.fromEntries(
    MISSION_CONTENT.map(mission => [mission.id, getMissionScore(state.scorecard, mission.id)])
  );

  return {
    participantCode: state.participantCode,
    totalScore,
    classification: getClassification(totalScore),
    scoreByMission,
    conceptSummaries: CONCEPT_SUMMARIES,
    assessmentComparison: assessmentComparison(state),
    teachBack: state.teachBack,
    startedAt: state.startedAt,
    completedAt: state.completedAt,
    durationSeconds: timestampSeconds(state.startedAt, state.completedAt)
  };
}

export function buildExportPayload(state) {
  const summary = buildResultSummary(state);
  return {
    participantCode: state.participantCode,
    startedAt: state.startedAt,
    completedAt: state.completedAt,
    durationSeconds: summary.durationSeconds,
    assessment: {
      pre: { answers: { ...state.assessment.pre.answers } },
      post: { answers: { ...state.assessment.post.answers } },
      comparison: summary.assessmentComparison
    },
    totalScore: summary.totalScore,
    classification: summary.classification,
    scoreByMission: summary.scoreByMission,
    teachBack: state.teachBack,
    firstAnswers: { ...state.firstAnswers },
    finalAnswers: { ...state.finalAnswers },
    simulationOnly: true
  };
}
