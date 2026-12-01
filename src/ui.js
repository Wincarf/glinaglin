import {
  ASSESSMENT_QUESTIONS,
  MISSION_CONTENT,
  SIMULATION_NOTICE
} from './content.js';
import { validateQuotaAllocation, validateWalletDistribution } from './rules.js';
import { getTotalScore } from './scoring.js';
import { buildExportPayload } from './results.js';
import { renderMission, renderTeachBack } from './ui-missions.js';
import { renderReport } from './ui-report.js';
import { isSoundEnabled, playSound, toggleSound as toggleSoundPreference } from './audio.js';
import { linaImage } from './lina.js';
import { emojiForOption } from './answer-visuals.js';
import {
  advanceStage as advanceStateStage,
  answerAssessment as answerAssessmentState,
  clearStoredState,
  completeAssessment as completeAssessmentState,
  completeCheckpoint as completeCheckpointState,
  resetGame,
  setParticipantCode as setParticipantCodeState,
  startSession as startSessionState,
  STAGES
} from './state.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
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

function renderWelcome(root, state, handlers) {
  const resumeButton = state.resumeStage
    ? '<button class="secondary" type="button" name="continue-saved-game">Continuar partida</button>'
    : '';
  root.innerHTML = shell(`
    <p class="eyebrow">Simulação educativa fictícia</p>
    <h1>Glina Glin</h1>
    <p class="lead">Aprenda cota, tokenização, carteira, registro e risco organizando uma operação fictícia de investimento imobiliário.</p>
    <p class="notice">${SIMULATION_NOTICE}</p>
    <div class="welcome-actions">
      ${resumeButton}
      <button class="primary" type="button" name="start">${state.resumeStage ? 'Nova partida' : 'Começar'}</button>
    </div>
  `, 'lina-ola.png', 'Lina acenando');
  root.querySelector('button[name="start"]')?.addEventListener('click', () => handlers.startNewGame?.());
  root.querySelector('button[name="continue-saved-game"]')?.addEventListener('click', () => handlers.continueSavedGame?.());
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

function assessmentQuestionsFor(phase) {
  return phase === 'post' ? ASSESSMENT_QUESTIONS.post : ASSESSMENT_QUESTIONS.pre;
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
  const options = question.options.map((option, optionIndex) => `
    <button class="option" type="button" data-option-id="${escapeHtml(option.id)}">
      <span class="option-emoji" aria-hidden="true">${emojiForOption(option, optionIndex)}</span>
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

const STAGE_PROGRESS_LABELS = {
  welcome: 'início',
  'participant-code': 'código do participante',
  'assessment-pre': 'diagnóstico inicial',
  briefing: 'apresentação da operação',
  'mission-cota': 'missão de cota',
  'mission-tokenizacao': 'missão de tokenização',
  'mission-carteira': 'missão de carteira',
  'mission-registro': 'missão de registro',
  'mission-risco': 'missão de risco',
  'assessment-post': 'diagnóstico final',
  'teach-back': 'reflexão final',
  report: 'relatório final'
};

const JOURNEY_NODES = [
  { label: 'Início', stages: ['welcome', 'participant-code'] },
  { label: 'Diagnóstico', stages: ['assessment-pre'] },
  { label: 'Cota', stages: ['briefing', 'mission-cota'] },
  { label: 'Tokens', stages: ['mission-tokenizacao'] },
  { label: 'Carteiras', stages: ['mission-carteira'] },
  { label: 'Registro', stages: ['mission-registro'] },
  { label: 'Risco', stages: ['mission-risco'] },
  { label: 'Final', stages: ['assessment-post', 'teach-back', 'report'] }
];

function journeyProgressMarkup(state) {
  const stageIndex = Math.max(0, STAGES.indexOf(state.stage));
  const percent = Math.round((stageIndex / (STAGES.length - 1)) * 100);
  const label = STAGE_PROGRESS_LABELS[state.stage] || 'etapa atual';
  const currentNodeIndex = Math.max(0, JOURNEY_NODES.findIndex(node => node.stages.includes(state.stage)));
  const nodes = JOURNEY_NODES.map((node, index) => {
    const status = index < currentNodeIndex ? 'done' : index === currentNodeIndex ? 'current' : 'upcoming';
    return `<span class="journey-node ${status}"><i aria-hidden="true"></i><span>${escapeHtml(node.label)}</span></span>`;
  }).join('');
  return `
    <div class="journey-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-valuetext="${percent}% concluído, ${escapeHtml(label)}">
      <div class="journey-progress-copy">
        <span>Progresso da jornada</span>
        <strong>${percent}%</strong>
      </div>
      <div class="journey-progress-track" aria-hidden="true"><span style="width: ${percent}%"></span></div>
      <div class="journey-trail" aria-hidden="true">${nodes}</div>
      <span class="journey-progress-stage">${escapeHtml(label)}</span>
    </div>
  `;
}

function appendJourneyProgress(root, state) {
  root.insertAdjacentHTML('afterbegin', journeyProgressMarkup(state));
}

function appendGlobalControls(root, state, handlers) {
  const enabled = isSoundEnabled();
  const wrapper = document.createElement('div');
  wrapper.className = 'global-controls';
  const backButton = STAGES.indexOf(state.stage) > 1
    ? '<button class="back-button" type="button" name="go-back-stage">Voltar</button>'
    : '';
  const homeButton = state.stage !== 'welcome'
    ? '<button class="home-button" type="button" name="open-home-confirmation">Tela inicial</button>'
    : '';
  const confirmation = state.ui?.homeConfirmation
    ? `<div class="home-confirmation" role="dialog" aria-label="Confirmar retorno à tela inicial">
        <strong>Voltar à tela inicial?</strong>
        <p>Seu progresso ficará salvo e você poderá continuar depois.</p>
        <div class="home-confirmation-actions">
          <button class="secondary" type="button" name="cancel-home">Continuar jogando</button>
          <button class="primary" type="button" name="confirm-home">Voltar ao início</button>
        </div>
      </div>`
    : '';
  wrapper.innerHTML = `
    <div class="control-buttons">
      ${backButton}
      ${homeButton}
      <button class="sound-toggle" type="button" aria-pressed="${enabled}" aria-label="${enabled ? 'Desligar som' : 'Ligar som'}">${enabled ? 'Som ligado' : 'Som desligado'}</button>
    </div>
    ${confirmation}
  `;
  root.appendChild(wrapper);
  wrapper.querySelector('.sound-toggle')?.addEventListener('click', () => handlers.toggleSound?.());
  wrapper.querySelector('button[name="go-back-stage"]')?.addEventListener('click', () => handlers.goBack?.(captureEditableValues(root)));
  wrapper.querySelector('button[name="open-home-confirmation"]')?.addEventListener('click', () => handlers.requestHomeConfirmation?.());
  wrapper.querySelector('button[name="cancel-home"]')?.addEventListener('click', () => handlers.cancelHomeConfirmation?.());
  wrapper.querySelector('button[name="confirm-home"]')?.addEventListener('click', () => handlers.confirmHome?.(captureEditableValues(root)));

  if (!root.dataset.clickSoundBound) {
    root.addEventListener('click', event => {
      const button = event.target.closest?.('button');
      if (button && !button.classList.contains('sound-toggle')) {
        playSound('click');
      }
    });
    root.dataset.clickSoundBound = 'true';
  }
}

function captureEditableValues(root) {
  return [...root.querySelectorAll('input, textarea')]
    .map(control => ({
      key: control.name || control.id,
      type: control.type || control.tagName.toLowerCase(),
      value: control.value
    }))
    .filter(control => control.key);
}

function restoreEditableValues(root, snapshot) {
  const controls = [...root.querySelectorAll('input, textarea')];
  for (const saved of snapshot) {
    const control = controls.find(item => (item.name || item.id) === saved.key && (item.type || item.tagName.toLowerCase()) === saved.type);
    if (control && control.value !== saved.value) {
      control.value = saved.value;
      control.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
}

function draftValuesFromObject(values) {
  return Object.entries(values).map(([key, value]) => ({
    key,
    type: 'number',
    value: String(value ?? '')
  }));
}

function withResumeDraft(state, stage, values) {
  return {
    ...state,
    resumeDrafts: {
      ...(state.resumeDrafts || {}),
      [stage]: draftValuesFromObject(values)
    }
  };
}

function withoutResumeDraft(state, stage) {
  if (!state.resumeDrafts?.[stage]) return state;
  const resumeDrafts = { ...state.resumeDrafts };
  delete resumeDrafts[stage];
  return { ...state, resumeDrafts };
}

export function renderApp(state, root, handlers) {
  if (!root) return;

  const previousStage = root.dataset.renderStage;
  const editableValues = captureEditableValues(root);

  if (state.stage === 'welcome') {
    renderWelcome(root, state, handlers);
  } else if (state.stage === 'participant-code') {
    renderParticipantCode(root, state, handlers);
  } else if (state.stage === 'assessment-pre') {
    renderAssessment(root, state, handlers, 'pre');
  } else if (state.stage === 'assessment-post') {
    renderAssessment(root, state, handlers, 'post');
  } else if (state.stage === 'briefing') {
    renderBriefing(root, handlers);
  } else if (state.stage.startsWith('mission-')) {
    renderMission(state, root, handlers);
  } else if (state.stage === 'teach-back') {
    renderTeachBack(state, root, handlers);
  } else if (state.stage === 'report') {
    renderReport(state, root, handlers);
  } else {
    renderPlaceholder(root, state);
  }

  if (previousStage === state.stage) {
    restoreEditableValues(root, editableValues);
  } else {
    restoreEditableValues(root, state.resumeDrafts?.[state.stage] || []);
  }
  appendJourneyProgress(root, state);
  appendGlobalControls(root, state, handlers);
  root.dataset.renderStage = state.stage;
}

function findChoiceDefinition(missionId, checkpointId) {
  const mission = MISSION_CONTENT.find(item => item.id === missionId);
  if (!mission) return null;
  for (const question of [mission.divisionQuestion, mission.tokenQuestion, mission.ledgerQuestion]) {
    if (question?.checkpointId === checkpointId) {
      return {
        correctOptionId: question.correctOptionId,
        correctMessage: question.feedbackCorrect,
        incorrectMessage: question.feedbackIncorrect
      };
    }
  }
  const event = mission.events?.find(item => item.checkpointId === checkpointId);
  if (event) {
    return {
      correctOptionId: event.correctOptionId,
      correctMessage: event.feedback,
      incorrectMessage: 'Essa não é a resposta mais adequada. Reveja o risco e escolha uma conduta transparente e segura.'
    };
  }
  return null;
}

function withFeedback(state, missionId, type, message, extra = {}) {
  return {
    ...state,
    ui: {
      ...state.ui,
      feedback: { missionId, type, message, ...extra }
    }
  };
}

function clearFeedback(state) {
  return {
    ...state,
    ui: {
      ...state.ui,
      feedback: null
    }
  };
}

function completeWithFeedback(state, missionId, checkpointId, outcome, answerSnapshot, messages) {
  const key = `${missionId}.${checkpointId}`;
  const firstAttempt = !state.attempts[key];
  const scoreBefore = getTotalScore(state.scorecard);
  const next = completeCheckpointState(
    state,
    missionId,
    checkpointId,
    { ...outcome, firstAttempt },
    answerSnapshot
  );
  const pointsAwarded = getTotalScore(next.scorecard) - scoreBefore;
  return withFeedback(
    next,
    missionId,
    outcome.correct ? 'success' : 'error',
    outcome.correct ? messages.correct : messages.incorrect,
    { pointsAwarded, checkpointId }
  );
}

export function createHandlers(dispatch, getState = () => null) {
  function playMissionOutcome(missionId, wasComplete, fallbackSound) {
    const isComplete = Boolean(getState()?.missionProgress.completedMissions.includes(missionId));
    playSound(isComplete && !wasComplete ? 'complete' : fallbackSound);
  }

  return {
    startSession() {
      dispatch(state => startSessionState(state, new Date().toISOString()));
    },
    startNewGame() {
      clearStoredState();
      dispatch(() => startSessionState(resetGame(), new Date().toISOString()));
    },
    continueSavedGame() {
      dispatch(state => {
        if (!state.resumeStage) {
          return startSessionState(resetGame(), new Date().toISOString());
        }
        return {
          ...state,
          stage: state.resumeStage,
          resumeStage: null,
          updatedAt: new Date().toISOString(),
          ui: {
            ...state.ui,
            feedback: null,
            homeConfirmation: false
          }
        };
      });
    },
    goBack(draftValues = []) {
      dispatch(state => {
        const assessmentPhase = state.stage === 'assessment-pre' ? 'pre' : state.stage === 'assessment-post' ? 'post' : null;
        if (assessmentPhase && !state.assessment[assessmentPhase].completed) {
          const questions = assessmentQuestionsFor(assessmentPhase);
          const answeredIds = questions.map(question => question.id).filter(id => state.assessment[assessmentPhase].answers[id]);
          if (answeredIds.length) {
            const answers = { ...state.assessment[assessmentPhase].answers };
            delete answers[answeredIds[answeredIds.length - 1]];
            return {
              ...state,
              assessment: {
                ...state.assessment,
                [assessmentPhase]: {
                  ...state.assessment[assessmentPhase],
                  answers,
                  completed: false
                }
              },
              updatedAt: new Date().toISOString(),
              ui: {
                ...state.ui,
                feedback: null,
                homeConfirmation: false
              }
            };
          }
        }
        const index = STAGES.indexOf(state.stage);
        if (index <= 1) return state;
        return {
          ...state,
          stage: STAGES[index - 1],
          resumeDrafts: {
            ...(state.resumeDrafts || {}),
            ...(draftValues.length ? { [state.stage]: draftValues } : {})
          },
          updatedAt: new Date().toISOString(),
          ui: {
            ...state.ui,
            feedback: null,
            homeConfirmation: false
          }
        };
      });
    },
    requestHomeConfirmation() {
      dispatch(state => ({
        ...state,
        ui: {
          ...state.ui,
          homeConfirmation: true
        }
      }));
    },
    cancelHomeConfirmation() {
      dispatch(state => ({
        ...state,
        ui: {
          ...state.ui,
          homeConfirmation: false
        }
      }));
    },
    confirmHome(draftValues = []) {
      dispatch(state => ({
        ...state,
        stage: 'welcome',
        resumeStage: state.stage === 'welcome' ? state.resumeStage : state.stage,
        resumeDrafts: {
          ...(state.resumeDrafts || {}),
          ...(draftValues.length ? { [state.stage]: draftValues } : {})
        },
        updatedAt: new Date().toISOString(),
        ui: {
          ...state.ui,
          homeConfirmation: false
        }
      }));
    },
    toggleSound() {
      const enabled = toggleSoundPreference();
      if (enabled) playSound('click');
      dispatch(state => ({
        ...state,
        ui: {
          ...state.ui,
          soundEnabled: enabled
        }
      }));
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
      dispatch(state => clearFeedback(advanceStateStage(state)));
    },
    submitChoice(missionId, checkpointId, choiceId) {
      const wasComplete = Boolean(getState()?.missionProgress.completedMissions.includes(missionId));
      let correct = false;
      dispatch(state => {
        const definition = findChoiceDefinition(missionId, checkpointId);
        correct = definition?.correctOptionId === choiceId;
        return completeWithFeedback(
          state,
          missionId,
          checkpointId,
          { correct },
          { choiceId },
          {
            correct: definition?.correctMessage || 'Resposta correta.',
            incorrect: definition?.incorrectMessage || 'Resposta incorreta. Tente novamente.'
          }
        );
      });
      playMissionOutcome(missionId, wasComplete, correct ? 'success' : 'error');
    },
    submitQuotaAllocation(values) {
      const wasComplete = Boolean(getState()?.missionProgress.completedMissions.includes('cota'));
      let valid = false;
      dispatch(state => {
        const validation = validateQuotaAllocation(values);
        valid = validation.valid;
        const incorrect = Object.values(validation.errors).join(' ') || 'Confira as quantidades informadas.';
        const completed = completeWithFeedback(
          state,
          'cota',
          'quota-allocation',
          { correct: validation.valid },
          { values },
          {
            correct: 'Excelente! Você dividiu o investimento em 1.000 cotas e distribuiu as participações corretamente.',
            incorrect
          }
        );
        return withResumeDraft(completed, 'mission-cota', values);
      });
      playMissionOutcome('cota', wasComplete, valid ? 'success' : 'error');
    },
    submitWalletDistribution(values) {
      const wasComplete = Boolean(getState()?.missionProgress.completedMissions.includes('carteira'));
      let valid = false;
      dispatch(state => {
        const validation = validateWalletDistribution(values);
        valid = validation.valid;
        const scoreBefore = getTotalScore(state.scorecard);
        const numeric = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Number(value)]));
        const checkpoints = [
          ['wallet-ana', numeric.ana === 100],
          ['wallet-bruno', numeric.bruno === 200],
          ['wallet-carlos', numeric.carlos === 300],
          ['wallet-total', numeric.ana + numeric.bruno + numeric.carlos === 600]
        ];
        let next = state;
        for (const [checkpointId, correct] of checkpoints) {
          const key = `carteira.${checkpointId}`;
          next = completeCheckpointState(
            next,
            'carteira',
            checkpointId,
            { correct, firstAttempt: !next.attempts[key] },
            { values }
          );
        }
        if (!validation.valid && !wasComplete) {
          next.missionProgress.completedMissions = next.missionProgress.completedMissions.filter(id => id !== 'carteira');
        }
        const incorrect = Object.values(validation.errors).join(' ') || 'Confira as quantidades informadas.';
        return withResumeDraft(withFeedback(
          next,
          'carteira',
          validation.valid ? 'success' : 'error',
          validation.valid ? 'Muito bem! Cada investidor recebeu a quantidade correspondente à sua participação na simulação.' : incorrect,
          { pointsAwarded: getTotalScore(next.scorecard) - scoreBefore }
        ), 'mission-carteira', values);
      });
      playMissionOutcome('carteira', wasComplete, valid ? 'wallet' : 'error');
    },
    inspectLedger() {
      dispatch(state => completeWithFeedback(
        state,
        'registro',
        'inspect-ledger',
        { correct: true, completionOnly: true },
        { inspected: true },
        { correct: 'Registro consultado. Compare as movimentações com o saldo atual de Bruno.', incorrect: '' }
      ));
      playSound('success');
    },
    startTokenization() {
      dispatch(state => completeWithFeedback(
        state,
        'tokenizacao',
        'start-tokenization',
        { correct: true, completionOnly: true },
        { tokenized: true },
        { correct: 'Simulação concluída: 1.000 cotas foram representadas por 1.000 tokens.', incorrect: '' }
      ));
      playSound('tokenize');
    },
    saveTeachBack(text) {
      const wasComplete = Boolean(getState()?.missionProgress.completedMissions.includes('risco'));
      dispatch(state => {
        const trimmed = String(text || '').trim();
        if (!trimmed) {
          return withFeedback(state, 'risco', 'error', 'Escreva pelo menos uma frase curta antes de concluir.');
        }
        const key = 'risco.risk-reflection';
        let next = {
          ...state,
          teachBack: trimmed
        };
        next = completeCheckpointState(
          next,
          'risco',
          'risk-reflection',
          { correct: true, firstAttempt: !next.attempts[key], completionOnly: true },
          { text: trimmed }
        );
        next.stage = 'report';
        next.completedAt = next.completedAt || new Date().toISOString();
        next.updatedAt = new Date().toISOString();
        return clearFeedback(withoutResumeDraft(next, 'teach-back'));
      });
      if (getState()?.stage === 'report') {
        playMissionOutcome('risco', wasComplete, 'success');
      }
    },
    copyResult() {
      const state = getState();
      const json = JSON.stringify(buildExportPayload(state), null, 2);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(json).catch(() => {});
      }
      return json;
    },
    downloadResult() {
      const state = getState();
      const json = JSON.stringify(buildExportPayload(state), null, 2);
      const safeParticipant = String(state.participantCode || 'P01').replace(/[^A-Z0-9_-]/gi, '').slice(0, 20) || 'P01';
      const filename = `glina-glin-resultado-${safeParticipant}.json`;
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
      return { filename, json };
    },
    restart() {
      clearStoredState();
      dispatch(() => resetGame());
    }
  };
}
