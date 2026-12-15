import { store } from './state.js';
import { renderHeader, attachHeaderEvents } from './components/Header.js';
import { renderSidebar, attachSidebarEvents } from './components/Sidebar.js';
import { renderBoard, attachBoardEvents } from './components/Board.js';
import { renderModals, attachModalEvents } from './components/Modals.js';
import { renderAuth, attachAuthEvents } from './components/Auth.js';

const appEl = document.querySelector('#app');
const modalRootEl = document.querySelector('#modal-root');

function renderApp() {
  const state = store.getState();
  const { view } = state;

  if (view === 'login' || view === 'register') {
    appEl.innerHTML = renderAuth(state);
    attachAuthEvents(appEl);
    modalRootEl.innerHTML = '';
    return;
  }

  appEl.innerHTML = `
    <div class="app-container">
      ${renderSidebar(state)}
      <div class="workspace">
        ${renderHeader(state)}
        ${renderBoard(state)}
      </div>
    </div>
  `;

  attachSidebarEvents(appEl);
  attachHeaderEvents(appEl);
  attachBoardEvents(appEl);

  modalRootEl.innerHTML = renderModals(state);
  attachModalEvents(modalRootEl);
}

renderApp();

store.subscribe(() => {
  renderApp();
});
