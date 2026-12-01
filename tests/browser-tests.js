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

test('index applies strict static security policy metadata', async () => {
  const html = await (await fetch('/index.html')).text();
  assert(html.includes('http-equiv="Content-Security-Policy"'), 'missing CSP meta');
  for (const directive of ["default-src 'self'", "script-src 'self'", "object-src 'none'", "base-uri 'none'", "frame-src 'none'", "connect-src 'self'"]) {
    assert(html.includes(directive), `missing CSP directive ${directive}`);
  }
  assert(html.includes('name="referrer" content="no-referrer"'), 'missing no-referrer policy');
});

test('stored state validation rejects unsafe or malformed persisted data', async () => {
  const stateModule = await import('/src/state.js');
  const valid = stateModule.createGameState('P01');
  const malicious = {
    ...valid,
    participantCode: '<img src=x onerror=alert(1)>'.repeat(10),
    teachBack: '<script>alert(1)</script>'.repeat(200),
    missionProgress: { completedCheckpoints: ['x'], completedMissions: 'not-array' }
  };
  assertEqual(stateModule.restoreState(JSON.stringify(malicious)), null, 'malformed persisted state accepted');
});

test('stored state validation rejects tampered scorecard values', async () => {
  const stateModule = await import('/src/state.js');
  const valid = stateModule.createGameState('P01');
  valid.scorecard.missions.cota.checkpoints['division-total'].awarded = '<img src=x onerror=alert(1)>';
  assertEqual(stateModule.restoreState(JSON.stringify(valid)), null, 'tampered scorecard accepted');
});

test('stored state validation rejects tampered transient UI feedback', async () => {
  const stateModule = await import('/src/state.js');
  const valid = stateModule.createGameState('P01');
  valid.ui = {
    feedback: {
      missionId: 'cota',
      type: 'success',
      message: 'ok',
      pointsAwarded: '50<img src=x onerror=alert(1)>'
    }
  };
  assertEqual(stateModule.restoreState(JSON.stringify(valid)), null, 'tampered UI feedback accepted');
});

test('source avoids dangerous dynamic code execution primitives', async () => {
  const files = ['main.js', 'state.js', 'ui.js', 'ui-missions.js', 'ui-report.js', 'rules.js', 'results.js', 'scoring.js', 'audio.js', 'answer-visuals.js', 'lina.js'];
  for (const file of files) {
    const source = await (await fetch(`/src/${file}`)).text();
    for (const forbidden of ['eval(', 'new Function', 'document.write', 'outerHTML']) {
      assert(!source.includes(forbidden), `${file} contains ${forbidden}`);
    }
  }
});

test('report renders teach-back as text rather than HTML', async () => {
  const payload = '<img src=x onerror="window.__xss=1"><script>window.__xss=1</script>';
  const harness = await createMissionHarness('report', state => ({ ...state, teachBack: payload }));
  assert(!harness.fixture.querySelector('img[src="x"]'), 'teach-back image injected');
  assert(!harness.fixture.querySelector('script'), 'teach-back script injected');
  assert(!window.__xss, 'teach-back script executed');
  harness.cleanup();
});

test('stored state validation rejects oversized and invalid resume payloads', async () => {
  const stateModule = await import('/src/state.js');
  const valid = stateModule.createGameState('P01');
  const oversized = JSON.stringify({ ...valid, teachBack: 'x'.repeat(120000) });
  assertEqual(stateModule.restoreState(oversized), null, 'oversized persisted state accepted');
  const invalidResume = { ...valid, resumeStage: 'not-a-stage' };
  assertEqual(stateModule.restoreState(JSON.stringify(invalidResume)), null, 'invalid resume stage accepted');
});

test('teach back input is length-limited and rendered escaped', async () => {
  const harness = await createMissionHarness('teach-back');
  const textarea = harness.fixture.querySelector('textarea[name="teach-back"]');
  assertEqual(textarea?.getAttribute('maxlength'), '1000', 'missing teach-back maxlength');
  harness.cleanup();
});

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

test('sound toggle exists with pressed state and changes label', async () => {
  const { createGameState } = await import('/src/state.js');
  const { renderApp, createHandlers } = await import('/src/ui.js');
  const fixture = document.createElement('div');
  document.body.appendChild(fixture);
  let state = createGameState();
  const dispatch = update => {
    state = update(state);
    renderApp(state, fixture, handlers);
  };
  const handlers = createHandlers(dispatch, () => state);
  renderApp(state, fixture, handlers);

  const toggle = fixture.querySelector('.sound-toggle');
  assert(toggle, 'missing sound toggle');
  assert(toggle.hasAttribute('aria-pressed'), 'sound toggle missing aria-pressed');
  const beforePressed = toggle.getAttribute('aria-pressed');
  const beforeLabel = toggle.textContent;
  toggle.click();
  await nextTick();
  const after = fixture.querySelector('.sound-toggle');
  assert(after.getAttribute('aria-pressed') !== beforePressed, 'sound pressed state did not change');
  assert(after.textContent !== beforeLabel, 'sound label did not change');
  fixture.remove();
});

test('audio preference can be disabled and playback fails safe', async () => {
  const audio = await import('/src/audio.js');
  audio.setSoundEnabled(false);
  assertEqual(audio.isSoundEnabled(), false, 'sound preference was not disabled');
  let threw = false;
  try {
    audio.playSound('success');
  } catch {
    threw = true;
  }
  assert(!threw, 'muted playback threw');
  audio.setSoundEnabled(true);
});

test('sound toggle styles exist', async () => {
  const css = await (await fetch('/styles.css')).text();
  assert(css.includes('.sound-toggle'), 'missing sound toggle styles');
});

async function createMissionHarness(stage, customize = state => state) {
  const stateModule = await import('/src/state.js');
  const uiModule = await import('/src/ui.js');
  const fixture = document.createElement('div');
  document.body.appendChild(fixture);
  let state = customize({ ...stateModule.createGameState(), stage });
  let handlers;
  const dispatch = update => {
    state = update(state);
    uiModule.renderApp(state, fixture, handlers);
  };
  handlers = uiModule.createHandlers(dispatch, () => state);
  uiModule.renderApp(state, fixture, handlers);
  return {
    fixture,
    handlers,
    getState: () => state,
    cleanup: () => fixture.remove()
  };
}

function setInput(fixture, name, value) {
  const input = fixture.querySelector(`[name="${name}"]`);
  assert(input, `missing input ${name}`);
  input.value = String(value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

test('sound toggle preserves unsubmitted numeric input values', async () => {
  const harness = await createMissionHarness('mission-carteira');
  const { fixture } = harness;
  setInput(fixture, 'ana', 111);
  setInput(fixture, 'bruno', 222);
  fixture.querySelector('.sound-toggle')?.click();
  await nextTick();
  assertEqual(fixture.querySelector('[name="ana"]')?.value, '111', 'sound toggle cleared Ana input');
  assertEqual(fixture.querySelector('[name="bruno"]')?.value, '222', 'sound toggle cleared Bruno input');
  assertEqual(fixture.querySelector('#wallet-remaining')?.textContent, '667', 'sound toggle left stale wallet remaining balance');
  harness.cleanup();
});

test('carteira operation step stays pending when only the total is correct', async () => {
  const harness = await createMissionHarness('mission-carteira');
  const { fixture } = harness;
  setInput(fixture, 'ana', 150);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 250);
  fixture.querySelector('button[name="submit-wallets"]')?.click();
  const walletStep = [...fixture.querySelectorAll('.operation-step')].find(step => step.textContent.includes('Carteiras'));
  assert(walletStep, 'missing wallet operation step');
  assert(!walletStep.classList.contains('active'), 'wallet step activated without correct investor distribution');
  harness.cleanup();
});

test('partially correct wallet error still shows awarded points', async () => {
  const harness = await createMissionHarness('mission-carteira');
  const { fixture } = harness;
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 250);
  fixture.querySelector('button[name="submit-wallets"]')?.click();
  const points = fixture.querySelector('.feedback.error .point-float');
  assert(points, 'missing floating points for partially correct wallet error');
  assert(points.textContent.includes('+100'), 'partially correct wallet error did not show +100');
  harness.cleanup();
});

test('operation strip exposes completed and pending states to assistive technology', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();
  const active = fixture.querySelector('.operation-step.active .operation-step-status');
  const pending = [...fixture.querySelectorAll('.operation-step:not(.active) .operation-step-status')][0];
  assert(active?.textContent.toLowerCase().includes('conclu'), 'active operation step lacks accessible completed state');
  assert(pending?.textContent.toLowerCase().includes('pendente'), 'pending operation step lacks accessible pending state');
  harness.cleanup();
});

test('question alternatives include visual emoji cards', async () => {
  const assessment = await createMissionHarness('assessment-pre');
  assert(assessment.fixture.querySelector('.option .option-emoji'), 'assessment alternative emoji missing');
  assessment.cleanup();

  const mission = await createMissionHarness('mission-cota');
  assert(mission.fixture.querySelector('.option .option-emoji'), 'mission alternative emoji missing');
  assert(mission.fixture.querySelector('.option-emoji svg')?.getAttribute('style')?.includes('color:'), 'mission alternative icon color missing');
  mission.cleanup();
});

test('quota visual uses a static intuitive ten-group grid', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  assertEqual(fixture.querySelectorAll('.quota-cell').length, 10, 'initial static quota grid missing');
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();
  assertEqual(fixture.querySelectorAll('.quota-cell.owner-ana').length, 1, 'Ana group count');
  assertEqual(fixture.querySelectorAll('.quota-cell.owner-bruno').length, 2, 'Bruno group count');
  assertEqual(fixture.querySelectorAll('.quota-cell.owner-carlos').length, 3, 'Carlos group count');
  assertEqual(fixture.querySelectorAll('.quota-cell.owner-available').length, 4, 'available group count');
  harness.cleanup();
});

test('token option icon looks like a labeled gold coin', async () => {
  const harness = await createMissionHarness('mission-tokenizacao');
  harness.fixture.querySelector('button[name="start-tokenization"]')?.click();
  const icon = harness.fixture.querySelector('[data-choice-id="represent-rights"] .option-emoji svg');
  assert(icon?.textContent.includes('TOKEN'), 'token coin label missing');
  assert(icon?.innerHTML.includes('#f5c54c'), 'token gold coin color missing');
  harness.cleanup();
});

test('tokenization uses an emission conveyor visual', async () => {
  const harness = await createMissionHarness('mission-tokenizacao');
  harness.fixture.querySelector('button[name="start-tokenization"]')?.click();
  assert(harness.fixture.querySelector('.emission-conveyor'), 'emission conveyor missing');
  assert(harness.fixture.querySelector('.quota-chip'), 'incoming quota chips missing');
  assert(harness.fixture.querySelector('.emission-core'), 'emission core missing');
  assert(harness.fixture.querySelector('.emitted-token'), 'emitted tokens missing');
  harness.cleanup();
});

test('quota value alternatives use a green money icon', async () => {
  const harness = await createMissionHarness('mission-cota');
  const icon = harness.fixture.querySelector('[data-choice-id="1000"] .option-emoji svg');
  assertEqual(icon?.getAttribute('aria-label'), 'money', 'quota value icon is not money');
  assert(icon?.getAttribute('style')?.includes('#238f5b'), 'money icon is not green');
  harness.cleanup();
});

test('lina pose changes crossfade instead of cutting abruptly', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  fixture.querySelector('[data-choice-id="100"]')?.click();
  assert(fixture.querySelector('.lina-previous'), 'previous Lina pose missing during transition');
  assert(fixture.querySelector('.lina-current'), 'current Lina pose missing during transition');
  assert(fixture.querySelector('.lina-current')?.src.includes('lina-alerta.png'), 'current Lina pose is not alert pose');
  harness.cleanup();
});

test('mission completion plays the distinct completion sound', async () => {
  const audio = await import('/src/audio.js');
  const originalContext = window.AudioContext;
  window.__capturedFrequencies = [];
  const frequencies = window.__capturedFrequencies;
  class FakeAudioContext {
    constructor() {
      this.currentTime = 0;
      this.state = 'running';
      this.destination = {};
    }
    createOscillator() {
      return {
        type: 'sine',
        frequency: { setValueAtTime: value => window.__capturedFrequencies.push(value) },
        connect() {},
        start() {},
        stop() {}
      };
    }
    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {}
        },
        connect() {}
      };
    }
    resume() { return Promise.resolve(); }
  }
  window.AudioContext = FakeAudioContext;
  audio.setSoundEnabled(true);

  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  frequencies.length = 0;
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();
  assert(frequencies.includes(1318.51), 'mission completion did not use distinct completion sound');
  harness.cleanup();
  window.AudioContext = originalContext;
});

test('invalid wallet distribution does not complete or celebrate the mission', async () => {
  const frequencies = window.__capturedFrequencies || [];
  const harness = await createMissionHarness('mission-carteira');
  const { fixture } = harness;
  const submit = (ana, bruno, carlos) => {
    setInput(fixture, 'ana', ana);
    setInput(fixture, 'bruno', bruno);
    setInput(fixture, 'carlos', carlos);
    fixture.querySelector('button[name="submit-wallets"]')?.click();
  };

  submit(100, 0, 0);
  submit(0, 200, 0);
  submit(0, 0, 300);
  frequencies.length = 0;
  submit(150, 150, 300);

  assert(!harness.getState().missionProgress.completedMissions.includes('carteira'), 'invalid accumulated distribution completed wallet mission');
  assert(!frequencies.includes(1318.51), 'invalid distribution played mission completion sound');

  frequencies.length = 0;
  submit(100, 200, 300);
  assert(harness.getState().missionProgress.completedMissions.includes('carteira'), 'valid distribution did not complete wallet mission');
  assert(frequencies.includes(1318.51), 'valid completion did not play mission completion sound');
  harness.cleanup();
});

test('journey progress renders a visual trail with stage nodes', async () => {
  const harness = await createMissionHarness('mission-cota');
  const nodes = [...harness.fixture.querySelectorAll('.journey-node')];
  assertEqual(nodes.length, 8, 'journey trail node count');
  assert(nodes.some(node => node.classList.contains('current') && node.textContent.toLowerCase().includes('cota')), 'current cota node missing');
  assert(nodes.some(node => node.classList.contains('done')), 'completed trail node missing');
  harness.cleanup();
});

test('visual polish hooks exist for Lina and mission scenes', async () => {
  const cota = await createMissionHarness('mission-cota');
  assert(cota.fixture.querySelector('.quota-cell'), 'missing static quota cell visual');
  cota.cleanup();

  const token = await createMissionHarness('mission-tokenizacao');
  token.fixture.querySelector('button[name="start-tokenization"]')?.click();
  assert(token.fixture.querySelector('.token-beam'), 'missing token emission beam');
  token.cleanup();

  const ledger = await createMissionHarness('mission-registro');
  ledger.fixture.querySelector('button[name="inspect-ledger"]')?.click();
  assert(ledger.fixture.querySelector('.ledger-highlight.ledger-scan'), 'missing ledger scan effect');
  ledger.cleanup();

  const css = await (await fetch('/styles.css')).text();
  assert(css.includes('lina-enter'), 'missing Lina transition animation');
  assert(css.includes('cubic-bezier(0.23, 1, 0.32, 1)'), 'missing open-design easing');
});

test('sound palette exposes mission completion identity', async () => {
  const audio = await import('/src/audio.js');
  assert(typeof audio.getSoundPalette === 'function', 'missing sound palette inspection');
  for (const name of ['click', 'success', 'error', 'tokenize', 'wallet', 'complete']) {
    assert(audio.getSoundPalette().includes(name), `missing sound identity ${name}`);
  }
});

test('journey progress bar reflects current stage and final completion', async () => {
  const missionHarness = await createMissionHarness('mission-cota');
  const progress = missionHarness.fixture.querySelector('.journey-progress[role="progressbar"]');
  assert(progress, 'missing journey progress bar');
  assertEqual(progress.getAttribute('aria-valuemin'), '0', 'journey progress minimum');
  assertEqual(progress.getAttribute('aria-valuemax'), '100', 'journey progress maximum');
  assertEqual(progress.getAttribute('aria-valuenow'), '36', 'mission-cota journey progress');
  assert(progress.textContent.includes('Progresso da jornada'), 'journey progress missing label');
  missionHarness.cleanup();

  const reportHarness = await createMissionHarness('report');
  const finalProgress = reportHarness.fixture.querySelector('.journey-progress[role="progressbar"]');
  assertEqual(finalProgress?.getAttribute('aria-valuenow'), '100', 'report journey progress');
  reportHarness.cleanup();
});

test('home control asks confirmation and preserves the resume point', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 111);
  setInput(fixture, 'bruno', 222);
  const homeButton = fixture.querySelector('button[name="open-home-confirmation"]');
  assert(homeButton, 'missing home control');
  homeButton.click();
  assert(fixture.querySelector('.home-confirmation'), 'missing home confirmation');
  fixture.querySelector('button[name="cancel-home"]')?.click();
  assert(!fixture.querySelector('.home-confirmation'), 'home confirmation did not close');
  assertEqual(harness.getState().stage, 'mission-cota', 'cancel changed the current stage');

  fixture.querySelector('button[name="open-home-confirmation"]')?.click();
  fixture.querySelector('button[name="confirm-home"]')?.click();
  assertEqual(harness.getState().stage, 'welcome', 'confirm did not return to welcome');
  assertEqual(harness.getState().resumeStage, 'mission-cota', 'resume point was not preserved');
  const resumeButton = fixture.querySelector('button[name="continue-saved-game"]');
  assert(resumeButton, 'missing continue saved game control');
  resumeButton.click();
  assertEqual(harness.getState().stage, 'mission-cota', 'continue did not restore mission stage');
  assert(!harness.getState().resumeStage, 'resume point was not cleared');
  assertEqual(fixture.querySelector('[name="ana"]')?.value, '111', 'unsubmitted Ana quota was not preserved');
  assertEqual(fixture.querySelector('[name="bruno"]')?.value, '222', 'unsubmitted Bruno quota was not preserved');
  harness.cleanup();
});

test('validated quota values replace paused drafts after reload', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 111);
  fixture.querySelector('button[name="open-home-confirmation"]')?.click();
  fixture.querySelector('button[name="confirm-home"]')?.click();
  fixture.querySelector('button[name="continue-saved-game"]')?.click();

  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();
  assert(fixture.querySelector('.feedback.success'), 'corrected quota allocation was not accepted');

  const reloaded = await createMissionHarness('mission-cota', () => harness.getState());
  assertEqual(reloaded.fixture.querySelector('[name="ana"]')?.value, '100', 'stale paused draft overrode validated Ana quota');
  assertEqual(reloaded.fixture.querySelector('[name="bruno"]')?.value, '200', 'stale paused draft overrode validated Bruno quota');
  reloaded.cleanup();
  harness.cleanup();
});

test('back control returns one stage and preserves unsubmitted quota draft', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 111);

  const backButton = fixture.querySelector('button[name="go-back-stage"]');
  assert(backButton, 'missing back control');
  backButton.click();
  assertEqual(harness.getState().stage, 'briefing', 'back did not return to briefing');
  assert(harness.getState().resumeDrafts?.['mission-cota']?.some(control => control.key === 'ana' && control.value === '111'), 'quota draft was not saved before going back');

  fixture.querySelector('button[name="accept-mission"]')?.click();
  assertEqual(harness.getState().stage, 'mission-cota', 'accept mission did not return to cota');
  assertEqual(fixture.querySelector('[name="ana"]')?.value, '111', 'quota draft was not restored after returning forward');
  harness.cleanup();
});

test('back control moves through assessment questions before leaving diagnostics', async () => {
  const harness = await createMissionHarness('assessment-pre');
  const { fixture } = harness;
  const answerCurrent = () => fixture.querySelector('[data-option-id]')?.click();

  assert(fixture.textContent.includes('Pergunta 1'), 'initial diagnostic question missing');
  answerCurrent();
  answerCurrent();
  answerCurrent();
  assert(fixture.textContent.includes('Pergunta 4'), 'fourth diagnostic question missing');

  fixture.querySelector('button[name="go-back-stage"]')?.click();
  assertEqual(harness.getState().stage, 'assessment-pre', 'back left diagnostics instead of previous question');
  assert(fixture.textContent.includes('Pergunta 3'), 'back did not return to diagnostic question 3');

  fixture.querySelector('button[name="go-back-stage"]')?.click();
  assert(fixture.textContent.includes('Pergunta 2'), 'back did not return to diagnostic question 2');
  fixture.querySelector('button[name="go-back-stage"]')?.click();
  assert(fixture.textContent.includes('Pergunta 1'), 'back did not return to diagnostic question 1');
  fixture.querySelector('button[name="go-back-stage"]')?.click();
  assertEqual(harness.getState().stage, 'participant-code', 'back from first diagnostic question did not reach participant code');
  harness.cleanup();
});

test('completed initial diagnostic stays locked when reviewed after missions start', async () => {
  const harness = await createMissionHarness('assessment-pre');
  const { fixture } = harness;
  for (let index = 0; index < 5; index += 1) {
    fixture.querySelector('[data-option-id]')?.click();
  }
  fixture.querySelector('button[name="complete-assessment"]')?.click();
  assertEqual(harness.getState().stage, 'briefing', 'completed diagnostic did not reach briefing');

  fixture.querySelector('button[name="go-back-stage"]')?.click();
  assertEqual(harness.getState().stage, 'assessment-pre', 'back from briefing did not review diagnostic');
  fixture.querySelector('button[name="go-back-stage"]')?.click();
  assertEqual(harness.getState().stage, 'participant-code', 'back from completed diagnostic did not leave diagnostics');
  assertEqual(Object.keys(harness.getState().assessment.pre.answers).length, 5, 'completed pre-diagnostic answers were erased');
  harness.cleanup();
});

test('back control is hidden at journey start and review does not duplicate score', async () => {
  const participantHarness = await createMissionHarness('participant-code');
  assert(!participantHarness.fixture.querySelector('button[name="go-back-stage"]'), 'back control visible at participant code');
  participantHarness.cleanup();

  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  const scoreFor = () => Object.values(harness.getState().scorecard.missions.cota.checkpoints).reduce((sum, checkpoint) => sum + checkpoint.awarded, 0);
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  assertEqual(scoreFor(), 50, 'initial correct answer did not score');

  fixture.querySelector('button[name="go-back-stage"]')?.click();
  fixture.querySelector('button[name="accept-mission"]')?.click();
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  assertEqual(scoreFor(), 50, 'reviewing a completed checkpoint duplicated score');
  harness.cleanup();
});

test('returning from report does not resurrect an older teach-back draft', async () => {
  const harness = await createMissionHarness('teach-back');
  const { fixture } = harness;
  harness.handlers.goBack([{ key: 'teach-back', type: 'textarea', value: 'rascunho antigo' }]);
  harness.handlers.advanceStage();
  const textarea = fixture.querySelector('textarea[name="teach-back"]');
  assertEqual(textarea?.value, 'rascunho antigo', 'paused teach-back draft missing before editing');
  textarea.value = 'explicação final nova';
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  fixture.querySelector('button[name="save-teach-back"]')?.click();
  assertEqual(harness.getState().stage, 'report', 'teach-back did not reach report');

  fixture.querySelector('button[name="go-back-stage"]')?.click();
  assertEqual(harness.getState().stage, 'teach-back', 'report back control did not return to teach-back');
  assertEqual(fixture.querySelector('textarea[name="teach-back"]')?.value, 'explicação final nova', 'older teach-back draft replaced the delivered reflection');
  harness.cleanup();
});

test('reviewing a completed checkpoint does not overwrite its final valid answer', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();
  assert(fixture.querySelector('button[name="continue-mission"]'), 'completed cota mission missing continue control');

  fixture.querySelector('[data-choice-id="100"]')?.click();
  assert(fixture.querySelector('.feedback.error'), 'review error feedback missing');
  assertEqual(harness.getState().finalAnswers['cota.division-total']?.choiceId, '1000', 'invalid review overwrote final valid answer');
  assert(fixture.querySelector('button[name="continue-mission"]'), 'invalid review removed mission continuation');
  harness.cleanup();
});

test('cota mission validates allocation and advances after feedback', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;

  for (const name of ['ana', 'bruno', 'carlos', 'available']) {
    assert(fixture.querySelector(`[name="${name}"]`), `missing quota field ${name}`);
  }

  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();
  assert(fixture.querySelector('.feedback.success'), 'missing success feedback');
  fixture.querySelector('button[name="continue-mission"]')?.click();
  assertEqual(harness.getState().stage, 'mission-tokenizacao', 'cota did not advance');
  harness.cleanup();
});

test('cota mission shows floating points after a correct answer', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;

  fixture.querySelector('[data-choice-id="1000"]')?.click();
  const points = fixture.querySelector('.point-float');
  assert(points, 'missing floating points');
  assert(points.textContent.includes('+50'), 'floating points did not show +50');
  harness.cleanup();
});

test('cota mission shows visual guidance for wrong allocation', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 500);
  fixture.querySelector('button[name="submit-quotas"]')?.click();
  const feedback = fixture.querySelector('.feedback.error');
  assert(feedback?.textContent.length > 0, 'missing textual error feedback');
  assert(feedback.querySelector('.feedback-icon'), 'missing visual error icon');
  assert(feedback.textContent.includes('cota') || feedback.textContent.includes('divida'), 'missing corrective guidance');
  const allocationCard = fixture.querySelectorAll('.task-card')[1];
  assert(allocationCard.compareDocumentPosition(feedback) & Node.DOCUMENT_POSITION_FOLLOWING, 'allocation feedback is not positioned after the allocation task');
  harness.cleanup();
});

test('completed mission shows a learning recap', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;

  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();
  const recap = fixture.querySelector('.mission-recap');
  assert(recap, 'missing mission recap');
  assert(recap.textContent.includes('Você aprendeu:'), 'mission recap missing learning label');
  assert(recap.querySelector('.celebration-burst'), 'missing mission completion celebration');
  assert(recap.querySelectorAll('.celebration-burst i').length >= 5, 'missing celebration particles');
  harness.cleanup();
});

test('reduced-motion styles cover floating feedback animation', async () => {
  const css = await (await fetch('/styles.css')).text();
  assert(css.includes('@media (prefers-reduced-motion: reduce)'), 'missing reduced-motion media query');
  assert(css.includes('.point-float'), 'missing floating point animation styles');
});

test('Lina celebrates correct mission feedback and warns on errors', async () => {
  const correctHarness = await createMissionHarness('mission-cota');
  correctHarness.fixture.querySelector('[data-choice-id="1000"]')?.click();
  assert(correctHarness.fixture.querySelector('img.lina')?.src.includes('lina-comemorando.png'), 'Lina did not celebrate correct answer');
  correctHarness.cleanup();

  const errorHarness = await createMissionHarness('mission-cota');
  errorHarness.fixture.querySelector('[data-choice-id="100"]')?.click();
  assert(errorHarness.fixture.querySelector('img.lina')?.src.includes('lina-alerta.png'), 'Lina did not warn on incorrect answer');
  errorHarness.cleanup();
});

test('Lina keeps error pose when a completed mission receives a new wrong answer', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;

  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();
  assert(fixture.querySelector('img.lina')?.src.includes('lina-comemorando.png'), 'Lina did not celebrate mission completion');

  fixture.querySelector('[data-choice-id="100"]')?.click();
  assert(fixture.querySelector('img.lina')?.src.includes('lina-alerta.png'), 'Lina did not return to alert pose after a new error');
  harness.cleanup();
});

test('mission screens show operation progress with active completed stages', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  assert(fixture.querySelector('.operation-strip'), 'missing operation strip');

  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();

  const active = fixture.querySelector('.operation-step.active');
  assert(active, 'missing active operation step');
  assert(active.textContent.includes('Cotas'), 'quota operation step did not activate');
  harness.cleanup();
});

test('cota mission reveals proportional visual segments only after allocation', async () => {
  const harness = await createMissionHarness('mission-cota');
  const { fixture } = harness;
  const initialVisual = fixture.querySelector('.quota-visual');
  assert(initialVisual, 'missing quota visual');
  assertEqual(initialVisual.querySelectorAll('.quota-cell').length, 10, 'initial quota cell count');
  assert(!initialVisual.textContent.includes('Ana:'), 'quota visual revealed Ana answer before allocation');

  fixture.querySelector('[data-choice-id="1000"]')?.click();
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  setInput(fixture, 'available', 400);
  fixture.querySelector('button[name="submit-quotas"]')?.click();

  const visual = fixture.querySelector('.quota-visual');
  assertEqual(visual.querySelectorAll('.quota-cell[class*=owner-]').length, 10, 'allocated quota cell count');
  for (const label of ['Ana', 'Bruno', 'Carlos', 'Disponível']) {
    assert(visual.textContent.includes(label), `missing quota segment ${label}`);
  }
  harness.cleanup();
});

test('tokenizacao mission activates cotas-to-tokens transformation scene', async () => {
  const harness = await createMissionHarness('mission-tokenizacao');
  harness.fixture.querySelector('button[name="start-tokenization"]')?.click();
  const scene = harness.fixture.querySelector('.token-transform.active');
  assert(scene, 'missing active token transformation scene');
  assert(scene.querySelectorAll('.emitted-token').length >= 5, 'missing emitted token visuals');
  harness.cleanup();
});

test('carteira mission shows tokens entering investor wallets', async () => {
  const harness = await createMissionHarness('mission-carteira');
  const { fixture } = harness;
  assert(fixture.querySelector('.wallet-scene'), 'missing wallet scene');
  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  fixture.querySelector('button[name="submit-wallets"]')?.click();
  assert(fixture.querySelectorAll('.wallet-token.active').length >= 3, 'wallet tokens did not activate');
  harness.cleanup();
});

test('registro mission highlights the negative fifty ledger movement', async () => {
  const harness = await createMissionHarness('mission-registro');
  harness.fixture.querySelector('button[name="inspect-ledger"]')?.click();
  const highlight = harness.fixture.querySelector('.ledger-highlight');
  assert(highlight, 'missing highlighted ledger row');
  assert(highlight.textContent.includes('−50'), 'highlighted row does not show -50');
  harness.cleanup();
});

test('risco mission presents events as incident alerts', async () => {
  const harness = await createMissionHarness('mission-risco');
  const badge = harness.fixture.querySelector('.risk-event .incident-badge');
  assert(badge, 'missing incident badge');
  assert(badge.textContent.toLowerCase().includes('incidente') || badge.textContent.toLowerCase().includes('alerta'), 'incident badge missing alert label');
  harness.cleanup();
});

test('tokenizacao mission awards completion and validates token purpose', async () => {
  const harness = await createMissionHarness('mission-tokenizacao');
  const { fixture } = harness;

  fixture.querySelector('button[name="start-tokenization"]')?.click();
  assert(fixture.querySelector('.token-animation.active'), 'token animation did not activate');
  assert(harness.getState().missionProgress.completedCheckpoints.includes('tokenizacao.start-tokenization'), 'tokenization completion missing');

  fixture.querySelector('[data-choice-id="replace-property"]')?.click();
  assert(fixture.querySelector('.feedback.error'), 'missing incorrect token feedback');
  fixture.querySelector('[data-choice-id="represent-rights"]')?.click();
  assert(fixture.querySelector('.feedback.success'), 'missing correct token feedback');
  fixture.querySelector('button[name="continue-mission"]')?.click();
  assertEqual(harness.getState().stage, 'mission-carteira', 'tokenizacao did not advance');
  harness.cleanup();
});

test('carteira mission blocks over-allocation and accepts correct distribution', async () => {
  const harness = await createMissionHarness('mission-carteira');
  const { fixture } = harness;

  for (const name of ['ana', 'bruno', 'carlos']) {
    assert(fixture.querySelector(`input[type="number"][name="${name}"]`), `missing wallet control ${name}`);
  }

  setInput(fixture, 'ana', 400);
  setInput(fixture, 'bruno', 400);
  setInput(fixture, 'carlos', 400);
  fixture.querySelector('button[name="submit-wallets"]')?.click();
  assert(fixture.querySelector('.feedback.error')?.textContent.includes('saldo'), 'missing over-allocation feedback');

  setInput(fixture, 'ana', 100);
  setInput(fixture, 'bruno', 200);
  setInput(fixture, 'carlos', 300);
  fixture.querySelector('button[name="submit-wallets"]')?.click();
  assert(fixture.querySelector('.feedback.success'), 'missing wallet success feedback');
  fixture.querySelector('button[name="continue-mission"]')?.click();
  assertEqual(harness.getState().stage, 'mission-registro', 'carteira did not advance');
  harness.cleanup();
});

test('registro mission displays ledger and validates transfer interpretation', async () => {
  const harness = await createMissionHarness('mission-registro');
  const { fixture } = harness;

  fixture.querySelector('button[name="inspect-ledger"]')?.click();
  const text = fixture.textContent;
  for (const expected of ['1.000', '+200', '−50', '150']) {
    assert(text.includes(expected), `missing ledger value ${expected}`);
  }
  fixture.querySelector('[data-choice-id="transfer"]')?.click();
  assert(fixture.querySelector('.feedback.success'), 'missing ledger success feedback');
  fixture.querySelector('button[name="continue-mission"]')?.click();
  assertEqual(harness.getState().stage, 'mission-risco', 'registro did not advance');
  harness.cleanup();
});

test('risco mission presents three sequential events and advances', async () => {
  const harness = await createMissionHarness('mission-risco');
  const { fixture } = harness;

  assertEqual(fixture.querySelectorAll('.risk-event').length, 1, 'initial risk event count');
  fixture.querySelector('[data-choice-id="communicate"]')?.click();
  assert(fixture.textContent.includes('Falta de compradores'), 'second risk event missing');
  fixture.querySelector('[data-choice-id="explain-liquidity"]')?.click();
  assert(fixture.textContent.includes('Carteira comprometida'), 'third risk event missing');
  fixture.querySelector('[data-choice-id="secure-credentials"]')?.click();
  fixture.querySelector('button[name="continue-mission"]')?.click();
  assertEqual(harness.getState().stage, 'assessment-post', 'risco did not advance');
  harness.cleanup();
});

test('teach-back textarea exists and saving advances toward report', async () => {
  const harness = await createMissionHarness('teach-back');
  const { fixture } = harness;
  const textarea = fixture.querySelector('textarea[name="teach-back"]');
  assert(textarea, 'missing teach-back textarea');
  textarea.value = 'Porque a venda depende de compradores e o retorno depende da operação.';
  fixture.querySelector('button[name="save-teach-back"]')?.click();
  assertEqual(harness.getState().teachBack, textarea.value, 'teach-back not saved');
  assert(harness.getState().missionProgress.completedCheckpoints.includes('risco.risk-reflection'), 'risk reflection missing');
  assertEqual(harness.getState().stage, 'report', 'teach-back did not reach report');
  harness.cleanup();
});

test('missions do not require pointer drag', async () => {
  for (const stage of ['mission-cota', 'mission-tokenizacao', 'mission-carteira', 'mission-registro', 'mission-risco']) {
    const harness = await createMissionHarness(stage);
    assert(!harness.fixture.querySelector('[draggable="true"]'), `drag required in ${stage}`);
    harness.cleanup();
  }
});

test('final report displays score diagnostics concepts export controls and restart', async () => {
  const harness = await createMissionHarness('report', state => ({
    ...state,
    participantCode: 'P07',
    teachBack: 'Token não garante lucro nem venda rápida.',
    assessment: {
      pre: { answers: { 'pre-cota': 'fraction' }, completed: true },
      post: { answers: { 'post-cota': 'hundred' }, completed: true }
    }
  }));
  const { fixture } = harness;

  assert(fixture.querySelector('.total-score'), 'missing total score');
  assert(fixture.textContent.includes('Precisa de mais prática') || fixture.textContent.includes('Em desenvolvimento'), 'missing classification');
  assertEqual(fixture.querySelectorAll('.mission-score').length, 5, 'mission score count');
  assertEqual(fixture.querySelectorAll('.concept-summary').length, 5, 'concept summary count');
  assert(fixture.querySelector('.assessment-comparison'), 'missing assessment comparison');
  assert(fixture.textContent.includes('Token não garante lucro nem venda rápida.'), 'missing teach-back');
  assert(fixture.querySelector('button[name="restart"]')?.textContent.includes('Jogar novamente'), 'missing restart button');
  assert(fixture.querySelector('button[name="copy-result"]'), 'missing copy control');
  assert(fixture.querySelector('button[name="download-result"]'), 'missing download control');
  harness.cleanup();
});

test('final report renders certificate panel and achievement badges', async () => {
  const harness = await createMissionHarness('report');
  const { fixture } = harness;

  assert(fixture.querySelector('.certificate-panel'), 'missing certificate panel');
  assert(fixture.querySelector('.achievement-grid'), 'missing achievement grid');
  assertEqual(fixture.querySelectorAll('.achievement-badge').length, 5, 'achievement badge count');
  assert(fixture.querySelector('button[name="copy-result"]'), 'missing copy control');
  assert(fixture.querySelector('button[name="download-result"]'), 'missing download control');
  assert(fixture.querySelector('button[name="restart"]'), 'missing restart control');
  harness.cleanup();
});

test('copied report payload is valid anonymized JSON', async () => {
  const harness = await createMissionHarness('report', state => ({
    ...state,
    participantCode: 'P07',
    teachBack: 'Depende das condições da operação e de compradores.'
  }));
  const exported = await harness.handlers.copyResult();
  const payload = JSON.parse(exported);
  assertEqual(payload.participantCode, 'P07', 'copied participant code');
  assertEqual(payload.teachBack, 'Depende das condições da operação e de compradores.', 'copied teach-back');
  for (const forbiddenKey of ['name', 'email', 'phone', 'cpf', 'document', 'personalFinance']) {
    assert(!(forbiddenKey in payload), `personal data key copied: ${forbiddenKey}`);
  }
  harness.cleanup();
});

test('restart clears the game and returns to welcome', async () => {
  const harness = await createMissionHarness('report');
  harness.fixture.querySelector('button[name="restart"]')?.click();
  assertEqual(harness.getState().stage, 'welcome', 'restart did not return to welcome');
  harness.cleanup();
});

async function runTests() {
  await nextTick();
  const e2eModule = await import('/tests/e2e-flow.js');
  e2eModule.registerE2ETests({ test, assert, assertEqual, nextTick, createMissionHarness });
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
