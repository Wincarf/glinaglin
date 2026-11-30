# Glina Glin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir o MVP jogável do Glina Glin, um web app educativo estático que ensina cota, tokenização, carteira, registro e risco em até 15 minutos.

**Architecture:** Aplicação de página única em HTML, CSS e JavaScript modular, sem backend nem etapa de build. A lógica educativa fica em módulos puros e testáveis; a interface renderiza o estado central e usa as imagens da Lina como guia visual. Testes automatizados rodam no Chrome headless por um pequeno harness Python, evitando dependências externas.

**Tech Stack:** HTML5, CSS3, JavaScript ES modules, Chrome headless, Python 3 stdlib para o runner de testes.

**Spec:** `docs/2026-11-30-glina-glin-design.md`

## Global Constraints

- Nome do jogo: **Glina Glin**.
- Formato: web app estático, sem backend obrigatório e sem dependência externa de runtime.
- Público: adultos iniciantes; linguagem simples em português brasileiro.
- Duração-alvo total: 15 minutos, sem cronômetro eliminatório.
- Todo dinheiro, ativo, token, carteira, registro e personagem é fictício.
- Não conectar blockchain, carteiras reais ou serviços financeiros.
- Não pedir nome, contato, cadastro ou informação financeira pessoal.
- Não prometer lucro, liquidez, segurança ou propriedade jurídica.
- Não comunicar acerto/erro somente por cor.
- Não exigir arrastar; controles acessíveis são obrigatórios.
- Manter proporções e cores das imagens da Lina.
- Funcionar em desktop e celular, sem áudio, com texto ampliado e navegação por teclado.

## Review Focus

1. **Distribuição acima do saldo:** a carteira nunca pode aceitar mais tokens do que o saldo disponível; testar em Task 3 e Task 6.
2. **Pre/pós diagnóstico inconsistente:** cada conceito precisa ter uma pergunta inicial e uma final equivalente, sem repetir enunciado; testar em Task 2.
3. **Exportação com dado pessoal:** o relatório exportado só pode conter código anônimo e dados da simulação; testar em Task 4 e Task 7.
4. **Mobile/keyboard inacessível:** controles precisam ser botões/campos reais, com foco visível e sem depender de arrastar; testar em Task 5, Task 6 e Task 8.
5. **Mensagens financeiras ambíguas:** textos não podem sugerir lucro garantido, liquidez garantida ou propriedade automática; testar em Task 2 e revisar em Task 9.

---

### Task 1: Project skeleton, Lina assets, and browser test harness

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `src/main.js`
- Create: `tests/index.html`
- Create: `tests/browser-tests.js`
- Create: `tests/run_browser_tests.py`
- Create: `assets/lina/*.png` extracted from the supplied kit
- Create: `.gitignore`

**Interfaces:**
- Consumes: user-supplied zip at `/home/ubuntu/attachments/e06df3e8-7c17-4b37-8c05-8446cf44e8ae/Lina_kit_Hacklab_Glina.zip`.
- Produces: `python3 tests/run_browser_tests.py` command; `window.GlinaGlinTest` test registration API in browser tests; skeletal app root at `#app`.

- [ ] **Step 1: Write the failing smoke tests**

In `tests/browser-tests.js`, define tests equivalent to:

```js
test('app root renders the game title', () => {
  assert(document.querySelector('#app'), 'missing #app');
  assert(document.body.textContent.includes('Glina Glin'), 'missing title');
});

test('lina welcome asset is available', async () => {
  const response = await fetch('/assets/lina/lina-ola.png');
  assert(response.ok, 'lina-ola.png did not load');
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because `index.html`, app content, and assets do not exist.

- [ ] **Step 3: Create the static app skeleton**

Create `index.html` with a semantic `<main id="app">`, Portuguese `lang="pt-BR"`, viewport meta tag, linked `styles.css`, and module script `src/main.js`. Render a minimal welcome state containing `Glina Glin`, a short simulation disclaimer, and an image slot for Lina.

- [ ] **Step 4: Extract the Lina kit**

Extract all PNG files from `Lina/` in the supplied zip into `assets/lina/` without renaming or editing them.

- [ ] **Step 5: Implement the browser test runner**

Implement `tests/run_browser_tests.py` using only Python stdlib: start a temporary local HTTP server at the project root, run `google-chrome --headless=new --disable-gpu --no-sandbox --dump-dom http://127.0.0.1:<port>/tests/index.html`, parse the test result marker written by `tests/browser-tests.js`, print `PASS n/n` or failure details, and exit nonzero on failure.

- [ ] **Step 6: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: `PASS 2/2`

- [ ] **Step 7: Initialize git and commit**

```bash
git init
git add index.html styles.css src tests assets .gitignore docs
git commit -m "chore: scaffold Glina Glin static app"
```

---

### Task 2: Educational content model and equivalent diagnostics

**Files:**
- Create: `src/content.js`
- Modify: `tests/browser-tests.js`

**Interfaces:**
- Consumes: nothing from runtime yet.
- Produces:

```js
export const CONCEPTS = ['cota', 'tokenizacao', 'carteira', 'registro', 'risco'];
export const ASSESSMENT_QUESTIONS = {
  pre: Array<AssessmentQuestion>,
  post: Array<AssessmentQuestion>
};
export const MISSION_CONTENT = Array<MissionContent>;
```

`AssessmentQuestion` shape: `{ id, concept, prompt, options: [{ id, text }], correctOptionId, explanation }`.

`MissionContent` shape: `{ id, concept, title, briefing, checkpoints: [{ id, points, kind }] }`.

- [ ] **Step 1: Write failing content tests**

Add tests asserting:

```js
assert(CONCEPTS.length === 5);
assert(new Set(ASSESSMENT_QUESTIONS.pre.map(q => q.concept)).size === 5);
assert(new Set(ASSESSMENT_QUESTIONS.post.map(q => q.concept)).size === 5);
assert(ASSESSMENT_QUESTIONS.pre.every(q => q.options.length >= 3));
assert(ASSESSMENT_QUESTIONS.post.every(q => q.options.length >= 3));
```

Also assert that pre/post prompts for the same concept are not identical, that every question has `correctOptionId` and `explanation`, and that content contains the exact simulation values R$ 1.000.000, 1.000 cotas, Ana 100, Bruno 200, Carlos 300 and saldo disponível 400.

Add a forbidden-copy test scanning educational content for phrases equivalent to `lucro garantido`, `retorno garantido`, `venda imediata garantida`, and `propriedade automática`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because `src/content.js` does not exist.

- [ ] **Step 3: Implement `src/content.js`**

Write the complete Portuguese content model using the approved design and GDD: five pre questions, five equivalent post questions, mission briefings, answer options, feedback, explanations, simulation disclaimers, and exact numeric values. Include the currency/registro question inspired by the guide in either pre or post, with an equivalent conceptual question in the other version.

Pin these mission checkpoint ids and points:

```js
cota: [
  { id: 'division-total', points: 50, kind: 'accuracy' },
  { id: 'quota-allocation', points: 150, kind: 'accuracy' }
],
tokenizacao: [
  { id: 'start-tokenization', points: 50, kind: 'completion' },
  { id: 'token-purpose', points: 150, kind: 'accuracy' }
],
carteira: [
  { id: 'wallet-ana', points: 50, kind: 'accuracy' },
  { id: 'wallet-bruno', points: 50, kind: 'accuracy' },
  { id: 'wallet-carlos', points: 50, kind: 'accuracy' },
  { id: 'wallet-total', points: 50, kind: 'accuracy' }
],
registro: [
  { id: 'inspect-ledger', points: 50, kind: 'completion' },
  { id: 'ledger-transfer', points: 150, kind: 'accuracy' }
],
risco: [
  { id: 'risk-delay', points: 60, kind: 'accuracy' },
  { id: 'risk-liquidity', points: 60, kind: 'accuracy' },
  { id: 'risk-security', points: 60, kind: 'accuracy' },
  { id: 'risk-reflection', points: 20, kind: 'completion' }
]
```

For mission `cota`, checkpoint `division-total` is an accuracy checkpoint with this exact correct fact: quando R$ 1.000.000 é dividido em 1.000 cotas, cada cota vale R$ 1.000. The initial comparison of 100/500/1.000 quota structures is explanatory and is not scored as a wrong/right choice because all three are mathematically valid.

- [ ] **Step 4: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS for all existing tests.

- [ ] **Step 5: Commit**

```bash
git add src/content.js tests/browser-tests.js
git commit -m "feat: add educational content model"
```

---

### Task 3: Scoring and mission validation rules

**Files:**
- Create: `src/scoring.js`
- Create: `src/rules.js`
- Modify: `tests/browser-tests.js`

**Interfaces:**
- Consumes: `MISSION_CONTENT` from `src/content.js`.
- Produces:

```js
// scoring.js
export function createScorecard(missions): Scorecard;
export function awardCheckpoint(scorecard, missionId, checkpointId, outcome): Scorecard;
export function getMissionScore(scorecard, missionId): number;
export function getTotalScore(scorecard): number;
export function getClassification(totalScore): string;

// rules.js
export function calculateQuotaCount(amountInvested, quotaValue): number;
export function validateQuotaAllocation(values): ValidationResult;
export function validateWalletDistribution(values): ValidationResult;
export function validateLedgerChoice(choiceId): boolean;
export function validateRiskChoice(eventId, choiceId): boolean;
```

`outcome` shape: `{ correct: boolean, firstAttempt: boolean, completionOnly?: boolean }`.  
`ValidationResult` shape: `{ valid: boolean, errors: Record<string, string> }`.

- [ ] **Step 1: Write failing scoring tests**

Add tests with these exact expectations:

```js
// first-try correct accuracy checkpoint worth 150
const firstTry = awardCheckpoint(createScorecard(MISSION_CONTENT), 'tokenizacao', 'token-purpose', {
  correct: true,
  firstAttempt: true
});
getTotalScore(firstTry) === 150

// corrected-after-feedback accuracy checkpoint worth 150 awards 75
const corrected = awardCheckpoint(createScorecard(MISSION_CONTENT), 'tokenizacao', 'token-purpose', {
  correct: true,
  firstAttempt: false
});
getTotalScore(corrected) === 75

// completion checkpoint worth 50 awards 50
const completion = awardCheckpoint(createScorecard(MISSION_CONTENT), 'tokenizacao', 'start-tokenization', {
  correct: true,
  firstAttempt: true,
  completionOnly: true
});
getTotalScore(completion) === 50

// totals classify as
getClassification(950) === 'Mestre da operação'
getClassification(750) === 'Estruturador experiente'
getClassification(600) === 'Em desenvolvimento'
getClassification(300) === 'Precisa de mais prática'
```

- [ ] **Step 2: Write failing validation tests**

Add tests with these exact expectations:

```js
calculateQuotaCount(100000, 1000) === 100
calculateQuotaCount(200000, 1000) === 200
calculateQuotaCount(300000, 1000) === 300

validateQuotaAllocation({ ana: 100, bruno: 200, carlos: 300, available: 400 }).valid === true
validateWalletDistribution({ ana: 100, bruno: 200, carlos: 300 }).valid === true
validateWalletDistribution({ ana: 100, bruno: 250, carlos: 300 }).valid === false
validateWalletDistribution({ ana: 100, bruno: 200, carlos: 301 }).valid === false

validateLedgerChoice('transfer') === true
validateRiskChoice('delay', 'communicate') === true
validateRiskChoice('liquidity', 'explain-liquidity') === true
validateRiskChoice('security', 'secure-credentials') === true
```

Include a test proving allocation cannot exceed total available tokens: `validateWalletDistribution({ ana: 400, bruno: 400, carlos: 400 }).valid === false`.

- [ ] **Step 3: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because `src/scoring.js` and `src/rules.js` do not exist.

- [ ] **Step 4: Implement `src/scoring.js`**

Implement immutable scorecard updates. Accuracy checkpoints award full points on first-try correct answers, half points when corrected after feedback, and zero for incorrect answers. Completion checkpoints award full points when completed. Do not award a checkpoint twice. Derive checkpoint metadata from `MISSION_CONTENT`.

- [ ] **Step 5: Implement `src/rules.js`**

Implement pure validation functions using the exact values in the spec: quota value R$ 1.000, Ana 100, Bruno 200, Carlos 300, available remainder 400, total distributed wallets 600 and total supply 1.000.

- [ ] **Step 6: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS for all tests.

- [ ] **Step 7: Commit**

```bash
git add src/scoring.js src/rules.js tests/browser-tests.js
git commit -m "feat: add scoring and mission rules"
```

---

### Task 4: Game state, learning record, persistence, and export model

**Files:**
- Create: `src/state.js`
- Create: `src/results.js`
- Modify: `tests/browser-tests.js`

**Interfaces:**
- Consumes: `createScorecard`, `awardCheckpoint` from `scoring.js`; validation functions from `rules.js`.
- Produces:

```js
// state.js
export function createGameState(participantCode = 'P01'): GameState;
export function startSession(state, isoTimestamp): GameState;
export function setParticipantCode(state, participantCode): GameState;
export function answerAssessment(state, phase, questionId, optionId): GameState;
export function completeAssessment(state, phase): GameState;
export function completeCheckpoint(state, missionId, checkpointId, outcome, answerSnapshot): GameState;
export function advanceStage(state): GameState;
export function serializeState(state): string;
export function restoreState(serialized): GameState | null;
export function resetGame(): GameState;

// results.js
export function buildResultSummary(state): ResultSummary;
export function buildExportPayload(state): ExportPayload;
```

`GameState` must include `participantCode`, `stage`, `assessment.pre.answers`, `assessment.post.answers`, `scorecard`, `firstAnswers`, `finalAnswers`, `teachBack`, timestamps, and mission progress. `ExportPayload` must be a plain JSON object without name, email, phone, document, or financial personal data fields.

Use exactly these stage ids: `'welcome'`, `'participant-code'`, `'assessment-pre'`, `'briefing'`, `'mission-cota'`, `'mission-tokenizacao'`, `'mission-carteira'`, `'mission-registro'`, `'mission-risco'`, `'assessment-post'`, `'teach-back'`, `'report'`.

- [ ] **Step 1: Write failing state tests**

Add tests proving:

```js
createGameState().stage === 'welcome'
startSession(state, '2026-11-30T21:00:00.000Z').stage === 'participant-code'
setParticipantCode(state, '').participantCode === 'P01'
setParticipantCode(state, 'P07').participantCode === 'P07'
advanceStage(setParticipantCode(state, 'P07')).stage === 'assessment-pre'
answerAssessment(state, 'pre', questionId, optionId).assessment.pre.answers[questionId] === optionId
completeAssessment(state, 'pre').stage === 'briefing'
completeCheckpoint(state, 'cota', 'division-total', outcome, snapshot).firstAnswers['cota.division-total']
```

Also test `serializeState`/`restoreState` round trip and corrupted JSON returning `null` rather than throwing.

- [ ] **Step 2: Write failing export tests**

Add tests proving `buildExportPayload(state)` includes participant code, duration, pre/post answers, score by mission, teach-back text, and first/final answers; and does not include keys named `name`, `email`, `phone`, `cpf`, `document`, or `personalFinance`.

- [ ] **Step 3: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because `src/state.js` and `src/results.js` do not exist.

- [ ] **Step 4: Implement `src/state.js`**

Implement immutable state transitions across the exact stage ids listed above. Use localStorage key `glina-glin-state-v1` only through small persistence helpers; pure state functions must remain testable without requiring storage. Restore must validate shape and reject corrupted/incompatible data.

- [ ] **Step 5: Implement `src/results.js`**

Implement result aggregation and export payload. Include ISO timestamps, duration in seconds, concept-level performance, pre/post correctness comparison, teach-back and first/final answer records.

- [ ] **Step 6: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS for all tests.

- [ ] **Step 7: Commit**

```bash
git add src/state.js src/results.js tests/browser-tests.js
git commit -m "feat: add game state and export model"
```

---

### Task 5: Accessible UI shell, welcome, participant code, and diagnostic screens

**Files:**
- Create: `src/ui.js`
- Modify: `src/main.js`
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `tests/browser-tests.js`

**Interfaces:**
- Consumes: state functions from Task 4, content from Task 2.
- Produces:

```js
export function renderApp(state, root, handlers): void;
export function createHandlers(dispatch): UIHandlers;
```

`handlers` must expose at least `startSession`, `setParticipantCode`, `answerAssessment`, `completeAssessment`, `advanceStage`, and `restart`.

- [ ] **Step 1: Write failing UI tests**

Using the browser test harness, render the app in a fixture root and assert:

```js
document.querySelector('main#app')
document.querySelector('h1').textContent.includes('Glina Glin')
document.querySelector('img[alt*="Lina"]')
document.querySelector('button[name="start"]')
```

For the diagnostic screen, assert exactly one question is visible at a time, each option is a real `<button>` or labelled input, progress text names the current question, and feedback is not encoded only by color classes.

Add a keyboard test asserting Tab-focusable controls have visible focus styling represented by a `:focus-visible` rule in `styles.css`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because UI renderer does not exist.

- [ ] **Step 3: Implement the UI shell**

Implement responsive layout, header/panel areas, welcome screen, anonymous participant code screen, and pre-assessment flow. Use Lina poses: `lina-ola.png` for welcome, `lina-explicando.png` for instructions, and `lina-pensando.png` for diagnostic. Include text alternatives and decorative-image handling where appropriate.

- [ ] **Step 4: Implement base accessibility styling**

In `styles.css`, implement mobile-first layout, readable typography, sufficient contrast, focus-visible states, touch targets of at least 44px, reduced-motion media query, and text/icon feedback styles.

- [ ] **Step 5: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS for all tests.

- [ ] **Step 6: Manually inspect desktop and mobile widths**

Run: `python3 -m http.server 8000`  
Open in Chrome and check 360px-wide mobile layout and desktop layout. Expected: no horizontal scrolling, readable text, controls reachable.

- [ ] **Step 7: Commit**

```bash
git add index.html styles.css src/main.js src/ui.js tests/browser-tests.js
git commit -m "feat: add accessible app shell and assessment UI"
```

---

### Task 6: Interactive mission screens

**Files:**
- Create: `src/ui-missions.js`
- Modify: `src/ui.js`
- Modify: `styles.css`
- Modify: `tests/browser-tests.js`

**Interfaces:**
- Consumes: `renderApp` from `ui.js`, rules from `rules.js`, content from `content.js`, state actions from `state.js`.
- Produces:

```js
export function renderMission(state, container, handlers): void;
```

Handlers used by mission UI must exist with these exact names and parameter shapes: `submitChoice(missionId, checkpointId, choiceId)`, `submitQuotaAllocation(values)`, `submitWalletDistribution(values)`, `inspectLedger()`, `startTokenization()`, `saveTeachBack(text)`. UI handlers may compose the pure state, rules, and scoring functions rather than adding mission-specific logic to `state.js`.

- [ ] **Step 1: Write failing mission UI tests**

Add browser tests for each mission proving:

- Cota: fields exist for Ana, Bruno, Carlos and disponível; wrong allocation shows text feedback; correct allocation advances.
- Tokenização: `Tokenizar as cotas` button changes visual state and awards completion; conceptual question validates correct answer.
- Carteira: numeric/stepper controls exist for all three investors; over-allocation is blocked with text feedback; correct 100/200/300 advances.
- Registro: extrato shows 1.000, +200, −50 and saldo 150; correct answer `transfer` advances.
- Risco: three event cards appear sequentially and correct decisions advance.
- Teach-back textarea exists before report.

Include a test proving no mission requires pointer drag: interactive controls are buttons, inputs, selects, or textareas.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because mission renderer does not exist.

- [ ] **Step 3: Implement mission renderers**

Implement one mission at a time in `src/ui-missions.js`, following the exact narrative and numeric requirements in the design. Keep one primary task per screen. Use Lina poses contextually: `lina-prancheta.png` for instructions, `lina-comparando.png` for decisions, `lina-alerta.png` for risk, and `lina-comemorando.png` for success.

- [ ] **Step 4: Implement mission styling and feedback**

Style quota cards, token emission animation, wallet controls, ledger table, risk cards, and feedback messages. Animation must be CSS-only or simple DOM class changes and disabled/reduced under `prefers-reduced-motion`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS for all tests.

- [ ] **Step 6: Manually inspect mobile mission interaction**

Expected: all mission controls fit at 360px width, no drag requirement, numeric input usable by touch, feedback readable without color.

- [ ] **Step 7: Commit**

```bash
git add src/ui-missions.js src/ui.js styles.css tests/browser-tests.js
git commit -m "feat: add interactive learning missions"
```

---

### Task 7: Post-assessment, final report, export, and restart

**Files:**
- Modify: `src/ui.js`
- Create: `src/ui-report.js`
- Modify: `src/main.js`
- Modify: `styles.css`
- Modify: `tests/browser-tests.js`

**Interfaces:**
- Consumes: `buildResultSummary` and `buildExportPayload` from `results.js`.
- Produces:

```js
export function renderReport(state, container, handlers): void;
```

Report handlers: `copyResult`, `downloadResult`, `restart`.

- [ ] **Step 1: Write failing report tests**

Add tests proving the final report displays total score, classification, per-concept performance, pre/post comparison, teach-back text, summaries of all five concepts, a `Jogar novamente` button, and copy/download controls.

Add a test proving downloaded/copied payload is valid JSON and contains no prohibited personal-data keys.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because report renderer does not exist.

- [ ] **Step 3: Implement post-assessment flow**

Render five post questions one at a time, then the teach-back prompt. Store first/final answers and teach-back through the state APIs from Task 4.

- [ ] **Step 4: Implement report screen**

Render score, classification, mission performance, diagnostic comparison, teach-back, concise concept explanations, and restart. Use positive language. Include `lina-comemorando.png` for strong completion and `lina-pensando.png` when more practice is recommended.

- [ ] **Step 5: Implement local export**

Implement copy-to-clipboard and JSON download named `glina-glin-resultado-P01.json` using the participant code. Never send results to a server.

- [ ] **Step 6: Implement restart**

Implement `Jogar novamente`, clearing local state and returning to welcome. Keep no personal data.

- [ ] **Step 7: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS for all tests.

- [ ] **Step 8: Commit**

```bash
git add src/ui.js src/ui-report.js src/main.js styles.css tests/browser-tests.js
git commit -m "feat: add final report and anonymized export"
```

---

### Task 8: Facilitator materials and accessibility polish

**Files:**
- Create: `docs/facilitador/glossario.md`
- Create: `docs/facilitador/cartoes-cenario.md`
- Create: `docs/facilitador/roteiro-teste.md`
- Create: `docs/facilitador/ficha-participante.md`
- Create: `tests/test_docs.py`
- Modify: `styles.css`

**Interfaces:**
- Consumes: approved design and challenge guide.
- Produces: `python3 -m unittest tests/test_docs.py` command.

- [ ] **Step 1: Write failing facilitator-material tests**

Create Python unittest checks that each file exists and contains required sections:

- glossário: termo, explicação, analogia, limite da analogia, fonte for all five concepts;
- cartões: `ativo sobe e dólar cai`, `ativo cai e dólar sobe`, `resgate antes do prazo`, and `simulação`;
- roteiro: antes/depois, tempo, dificuldade, ajuste;
- ficha: código P01, respostas antes/depois, dificuldade observada, ajuste feito.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 -m unittest tests/test_docs.py`  
Expected: FAIL because files do not exist.

- [ ] **Step 3: Write facilitator materials**

Write concise Markdown materials in Portuguese. Use only simulated numbers and explicitly label them as simulation. Include CVM references from the challenge guide where relevant.

- [ ] **Step 4: Polish accessibility CSS**

Check and adjust focus visibility, contrast, zoom behavior, reduced motion, touch target size, line length, and mobile layout. Do not depend on color alone.

- [ ] **Step 5: Run tests to verify they pass**

Run: `python3 -m unittest tests/test_docs.py`  
Expected: PASS.

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add docs/facilitador tests/test_docs.py styles.css
git commit -m "docs: add facilitator materials and accessibility polish"
```

---

### Task 9: End-to-end MVP validation and acceptance checklist

**Files:**
- Create: `tests/e2e-flow.js`
- Modify: `tests/index.html`
- Modify: `tests/browser-tests.js` to import and run `e2e-flow.js`
- Create: `docs/validacao-mvp.md`

**Interfaces:**
- Consumes: complete running application.
- Produces: automated full-flow browser test and filled acceptance checklist.

- [ ] **Step 1: Write the failing end-to-end flow test**

Create a browser flow test that starts at welcome, enters participant code `P01`, answers pre-assessment, completes all five missions with correct final answers, answers post-assessment and teach-back, reaches report, copies/export-builds payload, and restarts. Assert final stage is report before restart and welcome after restart.

- [ ] **Step 2: Run tests to verify the flow initially fails or exposes defects**

Run: `python3 tests/run_browser_tests.py`  
Expected: either PASS if implementation is already correct, or a concrete failure to fix. Fix defects in the smallest relevant module, then rerun.

- [ ] **Step 3: Validate the acceptance checklist**

Create `docs/validacao-mvp.md` and mark each criterion from the design:

- start without external instructions;
- complete five missions;
- interactions work;
- concepts explained during practice;
- errors produce understandable feedback;
- scoring calculated correctly;
- report shows performance;
- teach-back recorded;
- desktop and mobile function;
- complete within 15 minutes;
- no inappropriate promise of return, liquidity or safety;
- Lina appears consistently and without distortion.

- [ ] **Step 4: Perform manual browser validation**

Serve locally with `python3 -m http.server 8000`. Test with keyboard-only navigation, text zoom, no audio, mobile viewport, and reduced motion. Record any observed issue in `docs/validacao-mvp.md` and either fix it or mark it explicitly as a follow-up.

- [ ] **Step 5: Run all validation**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS.

Run: `python3 -m unittest tests/test_docs.py`  
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add tests docs/validacao-mvp.md src index.html styles.css
git commit -m "test: validate Glina Glin MVP end to end"
```
