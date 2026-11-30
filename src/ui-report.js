import { MISSION_CONTENT } from './content.js';
import { buildResultSummary } from './results.js';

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

export function renderReport(state, container, handlers) {
  const summary = buildResultSummary(state);
  const strongResult = summary.totalScore >= 700;
  const pose = strongResult ? 'lina-comemorando.png' : 'lina-pensando.png';
  const poseAlt = strongResult ? 'Lina comemorando o resultado' : 'Lina pensando sobre o resultado';

  const missionRows = MISSION_CONTENT.map(mission => `
    <div class="mission-score">
      <span>${escapeHtml(mission.title)}</span>
      <strong>${summary.scoreByMission[mission.id] || 0}/200</strong>
    </div>
  `).join('');

  const comparisonRows = summary.assessmentComparison.map(item => `
    <tr>
      <td>${escapeHtml(item.concept)}</td>
      <td>${item.preCorrect ? '✓ correta' : '—'}</td>
      <td>${item.postCorrect ? '✓ correta' : '—'}</td>
    </tr>
  `).join('');

  const concepts = Object.entries(summary.conceptSummaries).map(([concept, text]) => `
    <section class="concept-summary">
      <h3>${escapeHtml(concept)}</h3>
      <p>${escapeHtml(text)}</p>
    </section>
  `).join('');

  const achievementBadges = MISSION_CONTENT.map(mission => {
    const score = summary.scoreByMission[mission.id] || 0;
    const earned = score >= 150;
    return `
      <div class="achievement-badge ${earned ? 'earned' : 'pending'}">
        <span class="achievement-icon" aria-hidden="true">${earned ? '★' : '○'}</span>
        <strong>${escapeHtml(mission.concept)}</strong>
        <span>${score}/200 pontos</span>
        <small>${earned ? 'Conceito consolidado' : 'Conceito para revisar'}</small>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <section class="game-shell report-shell">
      <div class="hero-panel">
        ${linaImage(pose, poseAlt)}
      </div>
      <div class="content-panel">
        <p class="eyebrow">Relatório final</p>
        <h1>${strongResult ? 'Operação concluída!' : 'Operação concluída — continue praticando'}</h1>
        <section class="certificate-panel" aria-label="Painel de conquistas da simulação">
          <p class="certificate-kicker">Painel de conquistas da simulação</p>
          <div class="total-score" aria-label="Pontuação total">
            <strong>${summary.totalScore}</strong>
            <span>/ 1.000 pontos</span>
          </div>
          <p class="classification">${escapeHtml(summary.classification)}</p>
          <p class="certificate-note">Registro educativo fictício da experiência Glina Glin; não representa certificação profissional nem recomendação de investimento.</p>
        </section>
        <p class="lead">Você estruturou a operação do Edifício Aurora, criou representações digitais, distribuiu ativos, investigou transações e enfrentou riscos.</p>

        <section class="achievement-grid" aria-label="Conquistas por conceito">
          ${achievementBadges}
        </section>

        <section class="task-card">
          <h2>Desempenho por missão</h2>
          <div class="score-list">${missionRows}</div>
        </section>

        <section class="task-card assessment-comparison">
          <h2>Comparação antes e depois</h2>
          <table>
            <thead><tr><th>Conceito</th><th>Antes</th><th>Depois</th></tr></thead>
            <tbody>${comparisonRows}</tbody>
          </table>
        </section>

        <section class="task-card">
          <h2>Sua explicação</h2>
          <p>${escapeHtml(summary.teachBack || 'Sem resposta registrada.')}</p>
        </section>

        <section class="task-card">
          <h2>Resumo dos cinco conceitos</h2>
          ${concepts}
        </section>

        <div class="report-actions">
          <button class="primary" type="button" name="restart">Jogar novamente</button>
          <button class="secondary" type="button" name="copy-result">Copiar resultado</button>
          <button class="secondary" type="button" name="download-result">Baixar resultado</button>
        </div>
        <div class="feedback" aria-live="polite">O resultado fica apenas neste navegador até você copiar ou baixar o JSON anonimizado.</div>
      </div>
    </section>
  `;

  container.querySelector('button[name="restart"]')?.addEventListener('click', () => handlers.restart?.());
  container.querySelector('button[name="copy-result"]')?.addEventListener('click', async event => {
    await handlers.copyResult?.();
    const feedback = container.querySelector('.feedback');
    if (feedback) feedback.textContent = 'Resultado JSON copiado ou preparado para cópia.';
    event.currentTarget.focus();
  });
  container.querySelector('button[name="download-result"]')?.addEventListener('click', () => handlers.downloadResult?.());
}
