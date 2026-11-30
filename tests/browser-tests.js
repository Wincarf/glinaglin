const registeredTests = [];

function test(name, fn) {
  registeredTests.push({ name, fn });
}

function assert(condition, message = 'assertion failed') {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEqual(actual, expected, message = '') {
  if (actual !== expected) {
    throw new Error(`${message || 'values differ'} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

async function nextTick() {
  await new Promise(resolve => setTimeout(resolve, 0));
}

window.GlinaGlinTest = { test, assert, assertEqual, nextTick };

test('app root renders the game title', () => {
  assert(document.querySelector('#app'), 'missing #app');
  assert(document.body.textContent.includes('Glina Glin'), 'missing title');
});

test('lina welcome asset is available', async () => {
  const response = await fetch('/assets/lina/lina-ola.png');
  assert(response.ok, 'lina-ola.png did not load');
});

test('content model covers five concepts with equivalent diagnostics', async () => {
  const { CONCEPTS, ASSESSMENT_QUESTIONS } = await import('/src/content.js');
  assertEqual(CONCEPTS.length, 5, 'concept count');
  assertEqual(new Set(ASSESSMENT_QUESTIONS.pre.map(q => q.concept)).size, 5, 'pre concept count');
  assertEqual(new Set(ASSESSMENT_QUESTIONS.post.map(q => q.concept)).size, 5, 'post concept count');
  assert(ASSESSMENT_QUESTIONS.pre.every(q => q.options.length >= 3), 'pre question without enough options');
  assert(ASSESSMENT_QUESTIONS.post.every(q => q.options.length >= 3), 'post question without enough options');
});

test('assessment questions are complete and not repeated verbatim', async () => {
  const { ASSESSMENT_QUESTIONS } = await import('/src/content.js');
  const preByConcept = Object.fromEntries(ASSESSMENT_QUESTIONS.pre.map(q => [q.concept, q]));
  for (const postQuestion of ASSESSMENT_QUESTIONS.post) {
    const preQuestion = preByConcept[postQuestion.concept];
    assert(preQuestion, `missing pre question for ${postQuestion.concept}`);
    assert(preQuestion.prompt !== postQuestion.prompt, `repeated prompt for ${postQuestion.concept}`);
  }
  for (const question of [...ASSESSMENT_QUESTIONS.pre, ...ASSESSMENT_QUESTIONS.post]) {
    assert(question.correctOptionId, `missing correctOptionId for ${question.id}`);
    assert(question.explanation, `missing explanation for ${question.id}`);
    assert(question.options.some(option => option.id === question.correctOptionId), `correct option absent for ${question.id}`);
  }
});

test('mission content preserves exact simulation values', async () => {
  const { MISSION_CONTENT } = await import('/src/content.js');
  const serialized = JSON.stringify(MISSION_CONTENT);
  for (const expected of ['R$ 1.000.000', '1.000 cotas', 'Ana', '100', 'Bruno', '200', 'Carlos', '300', '400']) {
    assert(serialized.includes(expected), `missing simulation value ${expected}`);
  }
});

test('educational content avoids inappropriate investment promises', async () => {
  const { ASSESSMENT_QUESTIONS, MISSION_CONTENT } = await import('/src/content.js');
  const serialized = JSON.stringify({ ASSESSMENT_QUESTIONS, MISSION_CONTENT }).toLowerCase();
  for (const forbidden of ['lucro garantido', 'retorno garantido', 'venda imediata garantida', 'propriedade automática']) {
    assert(!serialized.includes(forbidden), `forbidden promise found: ${forbidden}`);
  }
});

test('scoring awards checkpoints and classifications correctly', async () => {
  const { MISSION_CONTENT } = await import('/src/content.js');
  const { createScorecard, awardCheckpoint, getTotalScore, getClassification } = await import('/src/scoring.js');

  const firstTry = awardCheckpoint(createScorecard(MISSION_CONTENT), 'tokenizacao', 'token-purpose', {
    correct: true,
    firstAttempt: true
  });
  assertEqual(getTotalScore(firstTry), 150, 'first-try score');

  const corrected = awardCheckpoint(createScorecard(MISSION_CONTENT), 'tokenizacao', 'token-purpose', {
    correct: true,
    firstAttempt: false
  });
  assertEqual(getTotalScore(corrected), 75, 'corrected score');

  const completion = awardCheckpoint(createScorecard(MISSION_CONTENT), 'tokenizacao', 'start-tokenization', {
    correct: true,
    firstAttempt: true,
    completionOnly: true
  });
  assertEqual(getTotalScore(completion), 50, 'completion score');

  assertEqual(getClassification(950), 'Mestre da operação', 'classification 950');
  assertEqual(getClassification(750), 'Estruturador experiente', 'classification 750');
  assertEqual(getClassification(600), 'Em desenvolvimento', 'classification 600');
  assertEqual(getClassification(300), 'Precisa de mais prática', 'classification 300');
});

test('mission rules validate quotas wallets ledger and risk choices', async () => {
  const {
    calculateQuotaCount,
    validateQuotaAllocation,
    validateWalletDistribution,
    validateLedgerChoice,
    validateRiskChoice
  } = await import('/src/rules.js');

  assertEqual(calculateQuotaCount(100000, 1000), 100, 'Ana quota count');
  assertEqual(calculateQuotaCount(200000, 1000), 200, 'Bruno quota count');
  assertEqual(calculateQuotaCount(300000, 1000), 300, 'Carlos quota count');

  assert(validateQuotaAllocation({ ana: 100, bruno: 200, carlos: 300, available: 400 }).valid, 'valid quota allocation rejected');
  assert(validateWalletDistribution({ ana: 100, bruno: 200, carlos: 300 }).valid, 'valid wallet distribution rejected');
  assert(!validateWalletDistribution({ ana: 100, bruno: 250, carlos: 300 }).valid, 'wrong Bruno distribution accepted');
  assert(!validateWalletDistribution({ ana: 100, bruno: 200, carlos: 301 }).valid, 'wrong Carlos distribution accepted');
  assert(!validateWalletDistribution({ ana: 400, bruno: 400, carlos: 400 }).valid, 'over-allocation accepted');

  assert(validateLedgerChoice('transfer'), 'correct ledger choice rejected');
  assert(validateRiskChoice('delay', 'communicate'), 'correct delay choice rejected');
  assert(validateRiskChoice('liquidity', 'explain-liquidity'), 'correct liquidity choice rejected');
  assert(validateRiskChoice('security', 'secure-credentials'), 'correct security choice rejected');
});

test('game state transitions and records learning answers', async () => {
  const {
    createGameState,
    startSession,
    setParticipantCode,
    advanceStage,
    answerAssessment,
    completeAssessment,
    completeCheckpoint,
    serializeState,
    restoreState
  } = await import('/src/state.js');

  const initial = createGameState();
  assertEqual(initial.stage, 'welcome', 'initial stage');

  const started = startSession(initial, '2026-11-30T21:00:00.000Z');
  assertEqual(started.stage, 'participant-code', 'started stage');
  assertEqual(started.startedAt, '2026-11-30T21:00:00.000Z', 'startedAt');

  assertEqual(setParticipantCode(started, '').participantCode, 'P01', 'blank participant code');
  const coded = setParticipantCode(started, 'P07');
  assertEqual(coded.participantCode, 'P07', 'participant code');
  assertEqual(advanceStage(coded).stage, 'assessment-pre', 'assessment pre stage');

  const assessed = answerAssessment(advanceStage(coded), 'pre', 'pre-cota', 'fraction');
  assertEqual(assessed.assessment.pre.answers['pre-cota'], 'fraction', 'pre answer stored');
  assertEqual(completeAssessment(assessed, 'pre').stage, 'briefing', 'briefing stage');

  const checkpointed = completeCheckpoint(assessed, 'cota', 'division-total', {
    correct: true,
    firstAttempt: true
  }, { choiceId: '1000' });
  assert(checkpointed.firstAnswers['cota.division-total'], 'first answer missing');
  assert(checkpointed.finalAnswers['cota.division-total'], 'final answer missing');

  const restored = restoreState(serializeState(checkpointed));
  assertEqual(restored.participantCode, checkpointed.participantCode, 'roundtrip participant');
  assertEqual(restored.stage, checkpointed.stage, 'roundtrip stage');
  assertEqual(restoreState('{broken json'), null, 'corrupted JSON did not return null');
});

test('export payload is anonymized and includes learning record', async () => {
  const { createGameState, startSession, setParticipantCode, answerAssessment, completeCheckpoint } = await import('/src/state.js');
  const { buildExportPayload } = await import('/src/results.js');

  let state = startSession(createGameState(), '2026-11-30T21:00:00.000Z');
  state = setParticipantCode(state, 'P07');
  state = answerAssessment(state, 'pre', 'pre-cota', 'fraction');
  state = completeCheckpoint(state, 'cota', 'division-total', {
    correct: true,
    firstAttempt: true
  }, { choiceId: '1000' });
  state = { ...state, teachBack: 'Token não garante lucro nem comprador.' };

  const payload = buildExportPayload(state);
  assertEqual(payload.participantCode, 'P07', 'export participant code');
  assert('durationSeconds' in payload, 'missing duration');
  assert(payload.assessment?.pre?.answers?.['pre-cota'], 'missing pre answers');
  assert(payload.scoreByMission?.cota !== undefined, 'missing mission score');
  assertEqual(payload.teachBack, 'Token não garante lucro nem comprador.', 'missing teach-back');
  assert(payload.firstAnswers['cota.division-total'], 'missing first answers');
  assert(payload.finalAnswers['cota.division-total'], 'missing final answers');

  for (const forbiddenKey of ['name', 'email', 'phone', 'cpf', 'document', 'personalFinance']) {
    assert(!(forbiddenKey in payload), `personal data key exported: ${forbiddenKey}`);
  }
});

test('ui shell renders welcome accessibly', async () => {
  const { createGameState } = await import('/src/state.js');
  const { renderApp } = await import('/src/ui.js');
  const fixture = document.createElement('div');
  document.body.appendChild(fixture);

  renderApp(createGameState(), fixture, {});
  assert(fixture.querySelector('h1')?.textContent.includes('Glina Glin'), 'missing ui title');
  assert(fixture.querySelector('img[alt*="Lina"]'), 'missing Lina image');
  assert(fixture.querySelector('button[name="start"]'), 'missing start button');
  fixture.remove();
});

test('diagnostic screen shows one accessible question at a time', async () => {
  const { createGameState } = await import('/src/state.js');
  const { renderApp } = await import('/src/ui.js');
  const fixture = document.createElement('div');
  document.body.appendChild(fixture);
  const state = { ...createGameState(), stage: 'assessment-pre' };

  renderApp(state, fixture, {});
  assertEqual(fixture.querySelectorAll('.assessment-question').length, 1, 'visible question count');
  assert(fixture.querySelector('.question-progress')?.textContent.includes('Pergunta 1'), 'missing question progress');
  assert(fixture.querySelectorAll('.assessment-question button').length >= 3, 'missing option buttons');
  assert(fixture.querySelector('.feedback[aria-live]'), 'missing textual live feedback region');
  fixture.remove();
});

test('keyboard focus styling exists', async () => {
  const css = await (await fetch('/styles.css')).text();
  assert(css.includes(':focus-visible'), 'missing :focus-visible rule');
});

async function runTests() {
  await nextTick();
  const failures = [];
  let passed = 0;

  for (const { name, fn } of registeredTests) {
    try {
      await fn();
      passed += 1;
    } catch (error) {
      failures.push({ name, message: error.message });
    }
  }

  const total = registeredTests.length;
  const marker = document.querySelector('#test-results');
  const payload = { passed, total, failures };
  marker.textContent = `TEST_RESULTS ${passed}/${total} ${JSON.stringify(payload)}`;
  document.title = failures.length ? 'FAIL' : 'PASS';
}

runTests();
