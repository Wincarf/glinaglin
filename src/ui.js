import {
  ASSESSMENT_QUESTIONS,
  SIMULATION_NOTICE
} from './content.js';
import {
  advanceStage as advanceStateStage,
  answerAssessment as answerAssessmentState,
  clearStoredState,
  completeAssessment as completeAssessmentState,
  resetGame,
  setParticipantCode as setParticipantCodeState,
  startSession as startSessionState
} from './state.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function linaImage(pose, alt) {
  return `<img class="lina" src="/assets/lina/${pose}" alt="${escapeHtml(alt)}">`;
}

function shell(content, pose = 'lina-explicando.png', alt = 'Lina orientando a pessoa jogadora') {
  return `
    <section class="game-shell">
      <div class="hero-panel">
        ${linaImage(pose, alt)}
      </div>
      <div class="content-panel">
        ${content}
      </div>
    </section>
  `;
}

function renderWelcome(root, handlers) {
  root.innerHTML = shell(`
    <p class="eyebrow">Simulação educativa fictícia</p>
    <h1>Glina Glin</h1>
    <p class="lead">Aprenda cota, tokenização, carteira, registro e risco organizando uma operação fictícia de investimento imobiliário.</p>
    <p class="notice">${SIMULATION_NOTICE}</p>
    <button class="primary" type="button" name="start">Começar</button>
  `, 'lina-ola.png', 'Lina acenando');
  root.querySelector('button[name="start"]')?.addEventListener('click', () => handlers.startSession?.());
}

function renderParticipantCode(root, state, handlers) {
  root.innerHTML = shell(`
    <p class="eyebrow">Teste de aprendizagem</p>
    <h1>Código do participante</h1>
    <p class="lead">Se esta partida faz parte de um teste, informe apenas o código anônimo, como P01. Não informe nome, contato ou dados financeiros.</p>
    <form class="participant-form">
      <label for="participant-code">Código anônimo</label>
      <input id="participant-code" name="participantCode" autocomplete="off" value="${escapeHtml(state.participantCode)}" maxlength="20">
      <button class="primary" type="submit">Continuar</button>
    </form>
  `, 'lina-prancheta.png', 'Lina segurando uma prancheta');

  root.querySelector('.participant-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const value = root.querySelector('#participant-code')?.value || '';
    handlers.setParticipantCode?.(value);
    handlers.advanceStage?.();
  });
}

function assessmentQuestionsFor(stage) {
  return stage === 'assessment-post' ? ASSESSMENT_QUESTIONS.post : ASSESSMENT_QUESTIONS.pre;
}

function renderAssessment(root, state, handlers, phase) {
  const questions = assessmentQuestionsFor(phase);
  const answers = state.assessment[phase].answers;
  const index = Object.keys(answers).length;
  const finished = index >= questions.length;
  const phaseLabel = phase === 'pre' ? 'Antes de começar' : 'Depois da operação';

  if (finished) {
    root.innerHTML = shell(`
      <p class="eyebrow">${phaseLabel}</p>
      <h1>Respostas registradas</h1>
      <p class="lead">Obrigado. Estas respostas serão comparadas no relatório final para observar a evolução da compreensão.</p>
      <div class="feedback" aria-live="polite">Nenhuma resposta elimina você da experiência.</div>
      <button class="primary" type="button" name="complete-assessment">Continuar</button>
    `, 'lina-pensando.png', 'Lina pensando');
    root.querySelector('button[name="complete-assessment"]')?.addEventListener('click', () => handlers.completeAssessment?.(phase));
    return;
  }

  const question = questions[index];
  const options = question.options.map(option => `
    <button class="option" type="button" data-option-id="${escapeHtml(option.id)}">
      <span class="option-marker" aria-hidden="true">${escapeHtml(option.id.slice(0, 1).toUpperCase())}</span>
      <span>${escapeHtml(option.text)}</span>
    </button>
  `).join('');

  root.innerHTML = shell(`
    <p class="eyebrow">${phaseLabel}</p>
    <p class="question-progress">Pergunta ${index + 1} de ${questions.length}</p>
    <section class="assessment-question" aria-labelledby="question-title">
      <h1 id="question-title">${escapeHtml(question.prompt)}</h1>
      <div class="options">${options}</div>
    </section>
    <div class="feedback" aria-live="polite">Escolha a alternativa mais próxima do que você entende. Não é uma prova eliminatória.</div>
  `, 'lina-pensando.png', 'Lina pensando');

  root.querySelectorAll('[data-option-id]').forEach(button => {
    button.addEventListener('click', () => handlers.answerAssessment?.(phase, question.id, button.dataset.optionId));
  });
}

function renderBriefing(root, handlers) {
  root.innerHTML = shell(`
    <p class="eyebrow">A proposta</p>
    <h1>Edifício Aurora</h1>
    <blockquote>“Precisamos captar R$ 1 milhão para concluir o Edifício Aurora. Quero que você estruture essa operação usando ativos digitais. Podemos contar com você?”</blockquote>
    <p class="speaker">Marina, diretora da Construtora Horizonte</p>
    <ul class="mission-list" aria-label="Etapas da missão">
      <li>Cota</li><li>Tokenização</li><li>Carteira</li><li>Registro</li><li>Risco</li>
    </ul>
    <button class="primary" type="button" name="accept-mission">Aceitar missão</button>
  `, 'lina-explicando.png', 'Lina explicando a missão');
  root.querySelector('button[name="accept-mission"]')?.addEventListener('click', () => handlers.advanceStage?.());
}

function renderPlaceholder(root, state) {
  root.innerHTML = shell(`
    <p class="eyebrow">Em construção</p>
    <h1>${escapeHtml(state.stage)}</h1>
    <p class="lead">Esta etapa será implementada em seguida.</p>
  `, 'lina-bracos-cruzados.png', 'Lina confiante');
}

export function renderApp(state, root, handlers) {
  if (!root) return;

  if (state.stage === 'welcome') {
    renderWelcome(root, handlers);
  } else if (state.stage === 'participant-code') {
    renderParticipantCode(root, state, handlers);
  } else if (state.stage === 'assessment-pre') {
    renderAssessment(root, state, handlers, 'pre');
  } else if (state.stage === 'assessment-post') {
    renderAssessment(root, state, handlers, 'post');
  } else if (state.stage === 'briefing') {
    renderBriefing(root, handlers);
  } else {
    renderPlaceholder(root, state);
  }
}

export function createHandlers(dispatch) {
  return {
    startSession() {
      dispatch(state => startSessionState(state, new Date().toISOString()));
    },
    setParticipantCode(code) {
      dispatch(state => setParticipantCodeState(state, code));
    },
    answerAssessment(phase, questionId, optionId) {
      dispatch(state => answerAssessmentState(state, phase, questionId, optionId));
    },
    completeAssessment(phase) {
      dispatch(state => completeAssessmentState(state, phase));
    },
    advanceStage() {
      dispatch(state => advanceStateStage(state));
    },
    restart() {
      clearStoredState();
      dispatch(() => resetGame());
    }
  };
}
