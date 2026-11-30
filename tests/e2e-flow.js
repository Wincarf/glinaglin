import { getTotalScore } from '/src/scoring.js';

export function registerE2ETests({ test, assert, assertEqual, nextTick, createMissionHarness }) {
  test('complete MVP flow reaches report exports anonymized JSON and restarts', async () => {
    const harness = await createMissionHarness('welcome');
    const { fixture } = harness;
    const click = async selector => {
      const target = fixture.querySelector(selector);
      assert(target, `missing control: ${selector}; stage=${harness.getState().stage}; html=${fixture.textContent.slice(0, 180)}`);
      target.click();
      await nextTick();
    };
    async function chooseAssessment(ids) {
      for (const id of ids) {
        await click(`[data-option-id="${id}"]`);
      }
      await click('button[name="complete-assessment"]');
    }

    async function fill(values) {
      for (const [name, value] of Object.entries(values)) {
        const input = fixture.querySelector(`input[name="${name}"]`);
        assert(input, `missing input: ${name}`);
        input.value = String(value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      await nextTick();
    }

    assertEqual(harness.getState().stage, 'welcome', 'flow did not start at welcome');
    await click('button[name="start"]');
    assertEqual(harness.getState().stage, 'participant-code', 'start did not reach participant code');

    fixture.querySelector('input[name="participantCode"]').value = 'P01';
    await click('button[type="submit"]');
    assertEqual(harness.getState().participantCode, 'P01', 'participant code not stored');
    assertEqual(harness.getState().stage, 'assessment-pre', 'participant code did not reach pre assessment');

    await chooseAssessment(['fraction', 'digital-representation', 'manage-assets', 'track', 'yes-exchange']);
    assertEqual(harness.getState().stage, 'briefing', 'pre assessment did not reach briefing');
    await click('button[name="accept-mission"]');
    assertEqual(harness.getState().stage, 'mission-cota', 'briefing did not reach cota');

    await click('[data-choice-id="1000"]');
    await fill({ ana: 100, bruno: 200, carlos: 300, available: 400 });
    await click('button[name="submit-quotas"]');
    await click('button[name="continue-mission"]');
    assertEqual(harness.getState().stage, 'mission-tokenizacao', 'cota did not advance');

    await click('button[name="start-tokenization"]');
    await click('[data-choice-id="represent-rights"]');
    await click('button[name="continue-mission"]');
    assertEqual(harness.getState().stage, 'mission-carteira', 'tokenizacao did not advance');

    await fill({ ana: 100, bruno: 200, carlos: 300 });
    await click('button[name="submit-wallets"]');
    await click('button[name="continue-mission"]');
    assertEqual(harness.getState().stage, 'mission-registro', 'carteira did not advance');

    await click('button[name="inspect-ledger"]');
    await click('[data-choice-id="transfer"]');
    await click('button[name="continue-mission"]');
    assertEqual(harness.getState().stage, 'mission-risco', 'registro did not advance');

    for (const choiceId of ['communicate', 'explain-liquidity', 'secure-credentials']) {
      await click(`[data-choice-id="${choiceId}"]`);
    }
    await click('button[name="continue-mission"]');
    assertEqual(harness.getState().stage, 'assessment-post', 'risco did not reach post assessment');

    await chooseAssessment(['hundred', 'rights', 'protect', 'transfer', 'liquidity']);
    assertEqual(harness.getState().stage, 'teach-back', 'post assessment did not reach teach-back');

    fixture.querySelector('textarea[name="teach-back"]').value = 'Cota é uma parte da operação. Token é uma representação digital e não garante lucro nem liquidez.';
    await click('button[name="save-teach-back"]');
    assertEqual(harness.getState().stage, 'report', 'teach-back did not reach report');
    assertEqual(getTotalScore(harness.getState().scorecard), 1000, 'perfect flow did not score 1000');

    const exported = await harness.handlers.copyResult();
    const payload = JSON.parse(exported);
    assertEqual(payload.participantCode, 'P01', 'export participant code');
    assert(payload.teachBack.includes('não garante lucro'), 'export missing teach-back');
    assert(fixture.querySelector('button[name="download-result"]'), 'missing download control');

    await click('button[name="restart"]');
    assertEqual(harness.getState().stage, 'welcome', 'restart did not return to welcome');
    harness.cleanup();
  });
}
