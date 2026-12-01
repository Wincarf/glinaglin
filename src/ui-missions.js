import { MISSION_CONTENT, TEACH_BACK_PROMPT } from './content.js';
import { getTotalScore } from './scoring.js';
import { linaImage } from './lina.js';
import { emojiForOption } from './answer-visuals.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function keyFor(missionId, checkpointId) {
  return `${missionId}.${checkpointId}`;
}

function isComplete(state, missionId, checkpointId) {
  return state.missionProgress.completedCheckpoints.includes(keyFor(missionId, checkpointId));
}

function feedbackFor(state, missionId = null) {
  const feedback = state.ui?.feedback;
  if (!feedback || (missionId && feedback.missionId !== missionId)) return '';
  const success = feedback.type === 'success';
  const icon = success ? '✓' : '!';
  const points = feedback.pointsAwarded > 0
    ? `<span class="point-float" aria-label="${feedback.pointsAwarded} pontos">+${feedback.pointsAwarded}</span>`
    : '';
  return `<div class="feedback ${escapeHtml(feedback.type)}" aria-live="polite"><span class="feedback-icon" aria-hidden="true">${icon}</span><span class="feedback-text">${escapeHtml(feedback.message)}</span>${points}</div>`;
}

function missionRecap(mission, state, ready = false) {
  const complete = ready || state.missionProgress.completedMissions.includes(mission.id);
  if (!complete) return '';
  const particles = Array.from({ length: 6 }, (_, index) => `<i style="--i:${index}"></i>`).join('');
  return `<section class="mission-recap celebration-pop" aria-live="polite"><span class="celebration-burst" aria-hidden="true">${particles}</span><strong>Você aprendeu:</strong> ${escapeHtml(mission.learning)}</section>`;
}

function resolveLinaPose(mission, state) {
  const feedback = state.ui?.feedback?.missionId === mission.id ? state.ui.feedback : null;
  if (feedback?.type === 'error') {
    return { pose: 'lina-alerta.png', alt: `Lina alertando sobre a missão ${mission.title}` };
  }
  if (feedback?.type === 'success' || state.missionProgress.completedMissions.includes(mission.id)) {
    return { pose: 'lina-comemorando.png', alt: `Lina comemorando a missão ${mission.title}` };
  }
  return { pose: mission.linaPose, alt: `Lina orientando a missão ${mission.title}` };
}

function operationStrip(state) {
  const walletsDistributed = ['wallet-ana', 'wallet-bruno', 'wallet-carlos', 'wallet-total']
    .every(checkpointId => isComplete(state, 'carteira', checkpointId));
  const steps = [
    { label: 'Cotas criadas', active: isComplete(state, 'cota', 'quota-allocation') },
    { label: 'Tokens emitidos', active: isComplete(state, 'tokenizacao', 'start-tokenization') },
    { label: 'Carteiras distribuídas', active: walletsDistributed },
    { label: 'Operação monitorada', active: isComplete(state, 'registro', 'ledger-transfer') || isComplete(state, 'risco', 'risk-security') }
  ];
  return `<div class="operation-strip" aria-label="Progresso visual da operação">${steps.map(step => `<span class="operation-step ${step.active ? 'active' : ''}"><span class="operation-step-icon" aria-hidden="true">${step.active ? '✓' : '○'}</span><span class="operation-step-status visually-hidden">${step.active ? 'concluída' : 'pendente'}</span> ${escapeHtml(step.label)}</span>`).join('')}</div>`;
}

function missionShell(mission, state, body) {
  const lina = resolveLinaPose(mission, state);
  return `
    <section class="game-shell mission-shell">
      <div class="hero-panel">
        ${linaImage(lina.pose, lina.alt)}
      </div>
      <div class="content-panel">
        <div class="mission-topline">
          <span>Missão: ${escapeHtml(mission.concept)}</span>
          <span>${getTotalScore(state.scorecard)} pontos</span>
        </div>
        ${operationStrip(state)}
        <p class="eyebrow">${escapeHtml(mission.character)} apresenta</p>
        <h1>${escapeHtml(mission.title)}</h1>
        <p class="lead">${escapeHtml(mission.briefing)}</p>
        <p class="notice">${escapeHtml(mission.instructions)}</p>
        ${body}
      </div>
    </section>
  `;
}

function choiceButtons(options) {
  return options.map((option, index) => `
    <button class="option" type="button" data-choice-id="${escapeHtml(option.id)}">
      <span class="option-emoji" aria-hidden="true">${emojiForOption(option, index)}</span>
      <span>${escapeHtml(option.text)}</span>
    </button>
  `).join('');
}

function continueButton() {
  return '<button class="primary" type="button" name="continue-mission">Continuar</button>';
}

function bindContinue(container, handlers) {
  container.querySelector('button[name="continue-mission"]')?.addEventListener('click', () => handlers.advanceStage?.());
}

function formatLedgerQuantity(quantity, index) {
  const formatted = Math.abs(quantity).toLocaleString('pt-BR');
  if (index === 0) return formatted;
  return quantity >= 0 ? `+${formatted}` : `−${formatted}`;
}

function quotaVisual(revealAllocation) {
  if (!revealAllocation) {
    const units = Array.from({ length: 10 }, (_, index) => `<span class="quota-unit" style="--i:${index}"></span>`).join('');
    return `
      <section class="quota-visual" aria-label="Bloco visual de R$ 1 milhão dividido em cotas">
        <div class="quota-visual-header"><strong>R$ 1.000.000 fictícios</strong><span>1.000 cotas</span></div>
        <div class="quota-bar quota-units" aria-hidden="true">${units}<span class="quota-shine"></span></div>
        <div class="quota-visual-legend"><span>Cada grupo visual representa 100 cotas. Calcule como distribuí-las na simulação.</span></div>
      </section>
    `;
  }

  const segments = [
    { label: 'Ana', quotas: 100, percent: 10 },
    { label: 'Bruno', quotas: 200, percent: 20 },
    { label: 'Carlos', quotas: 300, percent: 30 },
    { label: 'Disponível', quotas: 400, percent: 40 }
  ];
  return `
    <section class="quota-visual" aria-label="Bloco visual de R$ 1 milhão dividido em cotas">
      <div class="quota-visual-header"><strong>R$ 1.000.000 fictícios</strong><span>1.000 cotas</span></div>
      <div class="quota-bar" aria-hidden="true">
        <span class="quota-shine"></span>${segments.map((segment, index) => `<span class="quota-segment segment-${index}" style="width:${segment.percent}%"><strong>${escapeHtml(segment.label)}</strong><small>${segment.quotas} cotas</small></span>`).join('')}
      </div>
      <div class="quota-visual-legend">${segments.map(segment => `<span>${escapeHtml(segment.label)}: ${segment.quotas} cotas</span>`).join('')}</div>
    </section>
  `;
}

function tokenTransformScene(started) {
  const quotaChips = Array.from({ length: 4 }, (_, index) => `<span class="quota-chip" style="--i:${index}"></span>`).join('');
  const emittedTokens = Array.from({ length: 5 }, (_, index) => `<span class="emitted-token" style="--i:${index}"></span>`).join('');
  return `
    <div class="token-transform emission-conveyor ${started ? 'active' : ''}" aria-hidden="true">
      <span class="transform-endpoint transform-cotas">cotas</span>
      <span class="transform-track conveyor-track">
        <span class="token-beam"></span>
        ${quotaChips}
        <span class="emission-core"><i></i></span>
        ${emittedTokens}
      </span>
      <span class="transform-endpoint transform-tokens">tokens</span>
    </div>
  `;
}

function walletScene(mission, active) {
  const cards = Object.entries(mission.walletTargets).map(([key, target], index) => `
    <div class="wallet-card">
      <strong>${escapeHtml(target.label)}</strong>
      <span>${target.tokens} tokens</span>
      <span class="wallet-token ${active ? 'active' : ''}" style="--i:${index}" aria-hidden="true"></span>
    </div>
  `).join('');
  return `<div class="wallet-scene ${active ? 'active' : ''}" aria-hidden="true">${cards}</div>`;
}

function renderCota(state, container, handlers, mission) {
  const divisionComplete = isComplete(state, 'cota', 'division-total');
  const allocationComplete = isComplete(state, 'cota', 'quota-allocation');
  const saved = state.finalAnswers['cota.quota-allocation']?.values || {};
  const structures = mission.quotaStructures.map(item => `
    <div class="quota-card">
      <strong>Opção ${item.id}</strong>
      <span>${item.quotas.toLocaleString('pt-BR')} cotas</span>
      <span>R$ ${item.value.toLocaleString('pt-BR')} por cota</span>
    </div>
  `).join('');

  const allocationInputs = Object.entries(mission.allocationTargets).map(([key, target]) => `
    <label class="number-field">
      <span>${escapeHtml(target.label)} — investiu R$ ${target.invested.toLocaleString('pt-BR')}</span>
      <input type="number" min="0" step="1" inputmode="numeric" name="${key}" value="${escapeHtml(saved[key] ?? '')}" ${divisionComplete ? '' : 'disabled'} aria-describedby="quota-help">
    </label>
  `).join('');

  const cotaFeedback = feedbackFor(state, 'cota');
  const allocationFeedback = state.ui?.feedback?.checkpointId === 'quota-allocation';

  container.innerHTML = missionShell(mission, state, `
    ${quotaVisual(allocationComplete)}
    <div class="quota-grid">${structures}</div>
    <section class="task-card">
      <h2>1. Confirme o valor da cota</h2>
      <p>${escapeHtml(mission.divisionQuestion.prompt)}</p>
      <div class="options">${choiceButtons(mission.divisionQuestion.options)}</div>
    </section>
    ${allocationFeedback ? '' : cotaFeedback}
    <section class="task-card">
      <h2>2. Distribua as 1.000 cotas</h2>
      <p id="quota-help">Use o cálculo: valor investido ÷ R$ 1.000 por cota.</p>
      <div class="number-grid">${allocationInputs}</div>
      <button class="primary" type="button" name="submit-quotas" ${divisionComplete ? '' : 'disabled'}>Validar distribuição</button>
    </section>
    ${allocationFeedback ? cotaFeedback : ''}
    ${missionRecap(mission, state)}
    ${allocationComplete ? continueButton() : ''}
  `);

  container.querySelectorAll('[data-choice-id]').forEach(button => {
    button.addEventListener('click', () => handlers.submitChoice?.('cota', 'division-total', button.dataset.choiceId));
  });
  container.querySelector('button[name="submit-quotas"]')?.addEventListener('click', () => {
    const values = Object.fromEntries(['ana', 'bruno', 'carlos', 'available'].map(name => [name, container.querySelector(`[name="${name}"]`)?.value]));
    handlers.submitQuotaAllocation?.(values);
  });
  bindContinue(container, handlers);
}

function renderTokenizacao(state, container, handlers, mission) {
  const started = isComplete(state, 'tokenizacao', 'start-tokenization');
  const answered = isComplete(state, 'tokenizacao', 'token-purpose');

  container.innerHTML = missionShell(mission, state, `
    <div class="token-panel ${started ? 'active' : ''}" aria-live="polite">
      <span>1.000 cotas</span>
      <span class="token-arrow" aria-hidden="true">→</span>
      <span>1.000 tokens</span>
    </div>
    ${tokenTransformScene(started)}
    <div class="token-animation ${started ? 'active' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    ${started ? '' : '<button class="primary" type="button" name="start-tokenization">Tokenizar as cotas</button>'}
    ${feedbackFor(state, 'tokenizacao')}
    ${started ? `
      <section class="task-card">
        <h2>Verificação de entendimento</h2>
        <p>${escapeHtml(mission.tokenQuestion.prompt)}</p>
        <div class="options">${choiceButtons(mission.tokenQuestion.options)}</div>
      </section>
    ` : ''}
    ${missionRecap(mission, state)}
    ${answered ? continueButton() : ''}
  `);

  container.querySelector('button[name="start-tokenization"]')?.addEventListener('click', () => handlers.startTokenization?.());
  container.querySelectorAll('[data-choice-id]').forEach(button => {
    button.addEventListener('click', () => handlers.submitChoice?.('tokenizacao', 'token-purpose', button.dataset.choiceId));
  });
  bindContinue(container, handlers);
}

function renderCarteira(state, container, handlers, mission) {
  const complete = ['wallet-ana', 'wallet-bruno', 'wallet-carlos', 'wallet-total'].every(id => isComplete(state, 'carteira', id));
  const saved = state.finalAnswers['carteira.wallet-total']?.values || {};
  const inputs = Object.entries(mission.walletTargets).map(([key, target]) => `
    <label class="number-field">
      <span>${escapeHtml(target.label)}</span>
      <input type="number" min="0" max="1000" step="1" inputmode="numeric" name="${key}" value="${escapeHtml(saved[key] ?? '')}">
    </label>
  `).join('');

  container.innerHTML = missionShell(mission, state, `
    ${walletScene(mission, complete)}
    <section class="task-card">
      <h2>Distribua os tokens</h2>
      <p>Saldo total da simulação: <strong>1.000 tokens</strong>. Restantes para outros investidores: <strong id="wallet-remaining">1.000</strong>.</p>
      <div class="number-grid">${inputs}</div>
      <button class="primary" type="button" name="submit-wallets">Distribuir tokens</button>
    </section>
    ${feedbackFor(state, 'carteira')}
    ${missionRecap(mission, state)}
    ${complete ? continueButton() : ''}
  `);

  const updateRemaining = () => {
    const total = ['ana', 'bruno', 'carlos'].reduce((sum, name) => sum + (Number(container.querySelector(`[name="${name}"]`)?.value) || 0), 0);
    const remaining = container.querySelector('#wallet-remaining');
    if (remaining) remaining.textContent = String(1000 - total);
  };
  container.querySelectorAll('input[type="number"]').forEach(input => input.addEventListener('input', updateRemaining));
  updateRemaining();

  container.querySelector('button[name="submit-wallets"]')?.addEventListener('click', () => {
    const values = Object.fromEntries(['ana', 'bruno', 'carlos'].map(name => [name, container.querySelector(`[name="${name}"]`)?.value]));
    handlers.submitWalletDistribution?.(values);
  });
  bindContinue(container, handlers);
}

function renderRegistro(state, container, handlers, mission) {
  const inspected = isComplete(state, 'registro', 'inspect-ledger');
  const answered = isComplete(state, 'registro', 'ledger-transfer');
  const rows = mission.ledger.map((entry, index) => `
    <tr class="${entry.quantity === -50 ? 'ledger-highlight ledger-scan' : ''}"><td>${escapeHtml(entry.event)}</td><td>${formatLedgerQuantity(entry.quantity, index)}</td></tr>
  `).join('');

  container.innerHTML = missionShell(mission, state, `
    ${inspected ? `
      <table class="ledger-table">
        <caption>Histórico simulado da operação</caption>
        <thead><tr><th>Evento</th><th>Quantidade</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    ` : '<button class="primary" type="button" name="inspect-ledger">Consultar registro</button>'}
    ${feedbackFor(state, 'registro')}
    ${inspected ? `
      <section class="task-card">
        <h2>Investigação</h2>
        <p>${escapeHtml(mission.ledgerQuestion.prompt)}</p>
        <div class="options">${choiceButtons(mission.ledgerQuestion.options)}</div>
      </section>
    ` : ''}
    ${missionRecap(mission, state)}
    ${answered ? continueButton() : ''}
  `);

  container.querySelector('button[name="inspect-ledger"]')?.addEventListener('click', () => handlers.inspectLedger?.());
  container.querySelectorAll('[data-choice-id]').forEach(button => {
    button.addEventListener('click', () => handlers.submitChoice?.('registro', 'ledger-transfer', button.dataset.choiceId));
  });
  bindContinue(container, handlers);
}

function renderRisco(state, container, handlers, mission) {
  const currentEvent = mission.events.find(event => !isComplete(state, 'risco', event.checkpointId));
  const allEventsComplete = !currentEvent;
  const body = currentEvent ? `
    <section class="risk-event task-card">
      <div class="incident-badge"><span aria-hidden="true">!</span> Incidente da operação</div>
      <p class="eyebrow">Evento ${mission.events.indexOf(currentEvent) + 1} de ${mission.events.length}</p>
      <h2>${escapeHtml(currentEvent.title)}</h2>
      <p>${escapeHtml(currentEvent.description)}</p>
      <div class="options">${choiceButtons(currentEvent.options)}</div>
    </section>
  ` : `
    <section class="task-card">
      <h2>Eventos analisados</h2>
      <p>Você respondeu aos três eventos da operação. Agora o diagnóstico final ajudará a verificar o que ficou mais claro.</p>
    </section>
    ${missionRecap(mission, state, true)}
    ${continueButton()}
  `;

  container.innerHTML = missionShell(mission, state, `
    ${feedbackFor(state, 'risco')}
    ${body}
  `);

  if (currentEvent) {
    container.querySelectorAll('[data-choice-id]').forEach(button => {
      button.addEventListener('click', () => handlers.submitChoice?.('risco', currentEvent.checkpointId, button.dataset.choiceId));
    });
  }
  bindContinue(container, handlers);
}

export function renderMission(state, container, handlers) {
  const missionId = state.stage.replace('mission-', '');
  const mission = MISSION_CONTENT.find(item => item.id === missionId);
  if (!mission) return;

  if (missionId === 'cota') renderCota(state, container, handlers, mission);
  if (missionId === 'tokenizacao') renderTokenizacao(state, container, handlers, mission);
  if (missionId === 'carteira') renderCarteira(state, container, handlers, mission);
  if (missionId === 'registro') renderRegistro(state, container, handlers, mission);
  if (missionId === 'risco') renderRisco(state, container, handlers, mission);
}

export function renderTeachBack(state, container, handlers) {
  container.innerHTML = `
    <section class="game-shell mission-shell">
      <div class="hero-panel">
        ${linaImage('lina-pensando.png', 'Lina pensando sobre a explicação')}
      </div>
      <div class="content-panel">
        <p class="eyebrow">Explique com suas palavras</p>
        <h1>Última reflexão</h1>
        <p class="lead">${escapeHtml(TEACH_BACK_PROMPT)}</p>
        ${feedbackFor(state, 'risco')}
        <label class="number-field" for="teach-back-text">
          <span>Sua explicação</span>
          <textarea id="teach-back-text" name="teach-back" rows="5">${escapeHtml(state.teachBack)}</textarea>
        </label>
        <button class="primary" type="button" name="save-teach-back">Concluir e ver relatório</button>
      </div>
    </section>
  `;
  container.querySelector('button[name="save-teach-back"]')?.addEventListener('click', () => {
    handlers.saveTeachBack?.(container.querySelector('textarea[name="teach-back"]')?.value || '');
  });
}
