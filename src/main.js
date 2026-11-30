import { createHandlers, renderApp } from './ui.js';
import { createGameState, loadStoredState, saveState } from './state.js';

const root = document.querySelector('#app');
let state = loadStoredState() || createGameState();
let handlers;

function dispatch(update) {
  state = update(state);
  saveState(state);
  renderApp(state, root, handlers);
}

handlers = createHandlers(dispatch, () => state);

if (root) {
  renderApp(state, root, handlers);
}

window.GlinaGlinApp = {
  getState: () => state,
  dispatch,
  handlers
};
