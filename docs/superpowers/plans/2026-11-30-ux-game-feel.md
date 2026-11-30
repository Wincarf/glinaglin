# UX Game Feel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar feedback sensorial, Lina reativa, visualizações de missão e painel final de conquistas ao Glina Glin sem alterar o conteúdo educativo nem a arquitetura estática.

**Architecture:** Evolução incremental do app de página única em HTML/CSS/JavaScript modular. O estado central continua dirigindo a renderização; efeitos visuais são derivados do estado e preferências de áudio ficam fora do estado da partida, em `localStorage` próprio. Novos módulos pequenos cuidam de áudio e preferências, enquanto os módulos de UI existentes recebem componentes visuais reutilizáveis.

**Tech Stack:** HTML5, CSS3, JavaScript ES modules, Web Audio API, Chrome headless, Python 3 stdlib.

**Spec:** `docs/superpowers/specs/2026-11-30-ux-game-feel-design.md`

## Global Constraints

- Web app estático, sem backend e sem dependências externas de runtime.
- Conteúdo em português brasileiro simples.
- Tudo na operação é fictício; não prometer lucro, liquidez, segurança ou propriedade jurídica automática.
- Feedback nunca depende somente de cor.
- O jogo deve continuar compreensível sem áudio.
- Respeitar `prefers-reduced-motion`.
- Preservar navegação por teclado, foco visível e controles acessíveis.
- Não exigir arrastar.
- Manter proporções e cores das imagens da Lina.

## Review Focus

1. **Áudio indisponível ou bloqueado pelo navegador:** chamadas de som devem falhar silenciosamente sem quebrar o jogo; testar em Task 2.
2. **Feedback visual sem som:** acerto/erro e pontos devem continuar visíveis com som desligado; testar em Task 1 e Task 2.
3. **Movimento reduzido:** animações novas devem ser neutralizadas por `prefers-reduced-motion`; testar em Task 1 e Task 4.
4. **Estado salvo antigo:** partidas salvas no formato atual devem continuar carregando sem exigir migração; testar em Task 1.
5. **Mobile estreito:** novos indicadores, extrato e painel de conquistas devem quebrar linha sem esconder ação principal; testar em Task 6.

---

### Task 1: Feedback visual, pontos flutuantes e resumo de aprendizagem

**Files:**
- Modify: `src/ui.js`
- Modify: `src/ui-missions.js`
- Modify: `styles.css`
- Test: `tests/browser-tests.js`

**Interfaces:**
- Consumes: `completeCheckpoint(state, missionId, checkpointId, outcome, answerSnapshot)` e `getTotalScore(scorecard)` existentes.
- Produces: `state.ui.feedback` passa a poder conter `pointsAwarded: number`; `feedbackFor(state, missionId)` renderiza `.point-float` quando `pointsAwarded > 0`; `missionRecap(mission)` renderiza bloco `.mission-recap` com “Você aprendeu: …”.

- [ ] **Step 1: Write the failing tests**

Add browser tests asserting:
- a correct first answer in `mission-cota` renders `.point-float` containing `+50`;
- an incorrect allocation renders `.feedback.error` with visible guidance and an error icon/text;
- a completed mission renders `.mission-recap` containing `Você aprendeu:`;
- CSS contains reduced-motion handling for `.point-float` or global animation reduction.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because `.point-float` and `.mission-recap` do not exist.

- [ ] **Step 3: Implement points and recap rendering**

In `src/ui.js`, compute score delta around checkpoint completion in `completeWithFeedback` and include `pointsAwarded` in `state.ui.feedback`; extend `withFeedback` to accept an optional extra object. In `src/ui-missions.js`, render `.point-float` inside feedback and add mission recap sections when a mission is complete. In `src/ui-missions.js`/`styles.css`, add accessible visual error cues and mission-completion celebration classes.

- [ ] **Step 4: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS, including prior 25 tests and the new checks.

- [ ] **Step 5: Commit**

```bash
git add src/ui.js src/ui-missions.js styles.css tests/browser-tests.js
git commit -m "feat: add visual feedback and mission recaps"
```

---

### Task 2: Optional sound system and persistent control

**Files:**
- Create: `src/audio.js`
- Modify: `src/ui.js`
- Modify: `styles.css`
- Test: `tests/browser-tests.js`

**Interfaces:**
- Consumes: handler actions already defined in `createHandlers(dispatch, getState)`.
- Produces:
  - `isSoundEnabled() -> boolean`
  - `setSoundEnabled(enabled: boolean) -> boolean`
  - `toggleSound() -> boolean`
  - `playSound(name: 'click'|'success'|'error'|'tokenize'|'wallet') -> void`
  - UI control `.sound-toggle` with `aria-pressed`.

- [ ] **Step 1: Write the failing tests**

Add browser tests asserting:
- `.sound-toggle` exists on the welcome screen and has `aria-pressed`;
- clicking the toggle changes its state and visible label;
- `setSoundEnabled(false)` persists `false` and `playSound('success')` returns without throwing when Web Audio is unavailable;
- `styles.css` contains `.sound-toggle`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because `src/audio.js` and `.sound-toggle` do not exist.

- [ ] **Step 3: Implement the audio module**

Create `src/audio.js` using lazy `AudioContext` creation, oscillator-based short sounds, a `glina-glin-sound-v1` localStorage preference, and full guards for unavailable/blocked audio. Default to enabled, but never throw if playback is blocked.

- [ ] **Step 4: Integrate sound toggle and event sounds**

Render `.sound-toggle` outside the game shell after every app render; bind it once per render through handlers. Play `click` for button clicks using a delegated root listener, `success`/`error` after outcomes, `tokenize` after tokenization, and `wallet` after correct wallet distribution. Keep all visual feedback unchanged when muted.

- [ ] **Step 5: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/audio.js src/ui.js styles.css tests/browser-tests.js
git commit -m "feat: add optional sound feedback"
```

---

### Task 3: Reactive Lina and operation progress indicators

**Files:**
- Modify: `src/ui-missions.js`
- Modify: `src/ui.js`
- Modify: `styles.css`
- Test: `tests/browser-tests.js`

**Interfaces:**
- Consumes: `state.ui.feedback.type` and `state.missionProgress.completedMissions`.
- Produces: `resolveLinaPose(mission, state) -> { pose, alt }`; operation strip `.operation-strip` with items `.operation-step.active` for cotas, tokens, carteiras and investigação/risco.

- [ ] **Step 1: Write the failing tests**

Add tests asserting:
- after a correct mission answer the mission image source includes `lina-comemorando.png`;
- after an incorrect answer the mission image source includes `lina-alerta.png`;
- mission screens render `.operation-strip`;
- completed operation stages receive `.operation-step.active`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because pose resolution and `.operation-strip` do not exist.

- [ ] **Step 3: Implement reactive pose selection and operation strip**

In `src/ui-missions.js`, choose `lina-comemorando.png` on success and `lina-alerta.png` on error, falling back to each mission’s existing pose. Add an operation strip based on completed checkpoints/missions. Add compact responsive styling and text labels so state is not color-only.

- [ ] **Step 4: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui-missions.js src/ui.js styles.css tests/browser-tests.js
git commit -m "feat: make Lina and operation progress reactive"
```

---

### Task 4: Mission-specific visual scenes

**Files:**
- Modify: `src/ui-missions.js`
- Modify: `styles.css`
- Test: `tests/browser-tests.js`

**Interfaces:**
- Consumes: mission content and checkpoint completion state.
- Produces:
  - `.quota-visual` with four labeled proportional `.quota-segment` elements;
  - `.token-transform` with animated `.token-dot` elements;
  - `.wallet-scene` with investor cards and `.wallet-token` elements;
  - `.ledger-highlight` on the `-50` ledger row;
  - `.incident-badge` inside `.risk-event`.

- [ ] **Step 1: Write the failing tests**

Add tests asserting:
- cota renders `.quota-visual` with segments for Ana, Bruno, Carlos and disponível;
- tokenização renders `.token-transform.active` after starting;
- carteira renders `.wallet-scene` and activates `.wallet-token` after correct distribution;
- registro marks the `-50` row with `.ledger-highlight`;
- risco renders `.incident-badge` in the event card.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because the new visual scene elements do not exist.

- [ ] **Step 3: Implement visual scenes**

Update each mission renderer with the visual elements above. Use CSS transforms/opacity for motion and keep all inputs/buttons unchanged. Generate repeated decorative elements from fixed arrays; do not alter validation or content rules.

- [ ] **Step 4: Add responsive and reduced-motion styling**

Extend `styles.css` so scenes fit narrow screens, labels remain visible, and animation is minimized under `prefers-reduced-motion`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/ui-missions.js styles.css tests/browser-tests.js
git commit -m "feat: add mission visual scenes"
```

---

### Task 5: Certificate-style final report

**Files:**
- Modify: `src/ui-report.js`
- Modify: `styles.css`
- Test: `tests/browser-tests.js`

**Interfaces:**
- Consumes: existing `buildResultSummary(state)` and `MISSION_CONTENT`.
- Produces: `.certificate-panel`, `.achievement-grid`, and five `.achievement-badge` entries while preserving `.total-score`, `.mission-score`, `.assessment-comparison`, export controls and restart.

- [ ] **Step 1: Write the failing tests**

Add tests asserting the report renders `.certificate-panel`, `.achievement-grid`, five `.achievement-badge` entries, and retains copy/download/restart controls.

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 tests/run_browser_tests.py`  
Expected: FAIL because certificate elements do not exist.

- [ ] **Step 3: Implement certificate report layout**

Wrap the score and classification in a certificate-like panel, add achievement badges per mission/concept, and retain all existing educational/result information. Use encouraging language and avoid implying real-world certification or investment qualification.

- [ ] **Step 4: Run tests to verify they pass**

Run: `python3 tests/run_browser_tests.py`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui-report.js styles.css tests/browser-tests.js
git commit -m "feat: restyle final report as achievement panel"
```

---

### Task 6: Full validation and mobile/responsive review

**Files:**
- Modify: `styles.css` only if validation exposes layout issues
- Test: `tests/browser-tests.js`
- Test: `tests/mobile-preview.html` if needed

**Interfaces:**
- Consumes: all previous tasks.
- Produces: passing full test suite and final visual verification notes.

- [ ] **Step 1: Run the complete automated suite**

Run:
```bash
python3 tests/run_browser_tests.py
python3 -m unittest tests/test_docs.py
```
Expected: browser suite PASS and unittest OK.

- [ ] **Step 2: Review responsive behavior**

Inspect mobile-width rendering through the existing mobile preview/tests or browser automation. Confirm the sound toggle, operation strip, visual scenes, ledger table and report actions remain usable at narrow width. Fix only concrete layout defects.

- [ ] **Step 3: Commit validation fixes if any**

```bash
git add styles.css tests/browser-tests.js tests/mobile-preview.html 2>/dev/null || true
git commit -m "fix: polish responsive ux feedback" || true
```

- [ ] **Step 4: Final verification**

Run the two test commands again and confirm clean git status except intended commits.
