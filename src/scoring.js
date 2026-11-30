function cloneScorecard(scorecard) {
  return JSON.parse(JSON.stringify(scorecard));
}

function findCheckpoint(scorecard, missionId, checkpointId) {
  const mission = scorecard.missions?.[missionId];
  const checkpoint = mission?.checkpoints?.[checkpointId];
  if (!checkpoint) {
    throw new Error(`Unknown checkpoint ${missionId}.${checkpointId}`);
  }
  return checkpoint;
}

export function createScorecard(missions) {
  const scorecard = { missions: {} };
  for (const mission of missions) {
    scorecard.missions[mission.id] = { checkpoints: {} };
    for (const checkpoint of mission.checkpoints) {
      scorecard.missions[mission.id].checkpoints[checkpoint.id] = {
        points: checkpoint.points,
        kind: checkpoint.kind,
        awarded: 0,
        completed: false
      };
    }
  }
  return scorecard;
}

export function awardCheckpoint(scorecard, missionId, checkpointId, outcome) {
  const current = findCheckpoint(scorecard, missionId, checkpointId);
  if (current.completed) {
    return scorecard;
  }

  const next = cloneScorecard(scorecard);
  const checkpoint = findCheckpoint(next, missionId, checkpointId);

  if (!outcome.correct) {
    return next;
  }

  checkpoint.completed = true;
  if (outcome.completionOnly || checkpoint.kind === 'completion') {
    checkpoint.awarded = checkpoint.points;
  } else {
    checkpoint.awarded = outcome.firstAttempt ? checkpoint.points : Math.floor(checkpoint.points / 2);
  }
  return next;
}

export function getMissionScore(scorecard, missionId) {
  const mission = scorecard.missions?.[missionId];
  if (!mission) {
    return 0;
  }
  return Object.values(mission.checkpoints).reduce((total, checkpoint) => total + checkpoint.awarded, 0);
}

export function getTotalScore(scorecard) {
  return Object.values(scorecard.missions).reduce(
    (total, mission) => total + Object.values(mission.checkpoints).reduce((sum, checkpoint) => sum + checkpoint.awarded, 0),
    0
  );
}

export function getClassification(totalScore) {
  if (totalScore >= 900) return 'Mestre da operação';
  if (totalScore >= 700) return 'Estruturador experiente';
  if (totalScore >= 500) return 'Em desenvolvimento';
  return 'Precisa de mais prática';
}
