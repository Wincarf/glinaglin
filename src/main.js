const app = document.querySelector('#app');

if (app) {
  app.innerHTML = `
    <section class="welcome-card" aria-labelledby="game-title">
      <img src="assets/lina/lina-ola.png" alt="Lina acenando">
      <h1 id="game-title">Glina Glin</h1>
      <p>Simulação educativa fictícia sobre cotas, tokenização, carteiras, registros e riscos.</p>
    </section>
  `;
}
