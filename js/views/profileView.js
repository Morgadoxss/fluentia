/**
 * View: Perfil — reúne Progresso e Social em um único item da
 * navegação inferior, sem remover nenhuma funcionalidade.
 */

import { getState } from '../services/storage.js?v=20261223e';
import { escapeHtml } from '../services/speech.js?v=20261223e';
import { iconSvg } from '../utils/icons.js?v=20261223e';
import { renderCommunityView } from './communityView.js?v=20261224b';
import { renderProgressView } from './progressView.js?v=20261223e';

let activeProfileSection = 'progress';

export function setProfileSection(section) {
  if (section === 'progress' || section === 'social') {
    activeProfileSection = section;
  }
}

export function renderProfileView(root, ctx) {
  const state = getState();
  const name = state.userName || state.name || 'Estudante';
  const initial = String(name).trim().charAt(0).toUpperCase() || 'E';

  const isInstalled =
    Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches) ||
    window.navigator.standalone === true;

  root.innerHTML = `
    <section class="profile-shell">
      <div class="profile-head">
        <span class="profile-avatar" aria-hidden="true">${escapeHtml(initial)}</span>
        <div class="profile-head-text">
          <span class="profile-eyebrow">Perfil</span>
          <h1 class="profile-title">${escapeHtml(name)}</h1>
          <p class="profile-subtitle">${state.xp || 0} XP · ${state.streak || 0} dia(s) de sequência</p>
        </div>
      </div>

      <div class="install-app-card" id="profile-install-card" ${isInstalled ? 'hidden' : ''}>
        <div class="install-app-copy">
          <strong>Usar como aplicativo no celular</strong>
          <span>Abre em tela cheia direto da tela inicial, sem precisar de loja.</span>
        </div>
        <button class="btn btn-primary btn-sm" data-install-app type="button">
          ${iconSvg('download', 15)}
          <span>Instalar app</span>
        </button>
      </div>

      <div class="profile-tabs" role="tablist" aria-label="Seções do perfil">
        <button class="profile-tab ${activeProfileSection === 'progress' ? 'active' : ''}" data-profile-section="progress" type="button" role="tab" aria-selected="${activeProfileSection === 'progress'}">
          ${iconSvg('chart', 16)} Progresso
        </button>
        <button class="profile-tab ${activeProfileSection === 'social' ? 'active' : ''}" data-profile-section="social" type="button" role="tab" aria-selected="${activeProfileSection === 'social'}">
          ${iconSvg('trophy', 16)} Social
        </button>
      </div>

      <div id="profile-content"></div>
    </section>
  `;

  root.querySelectorAll('[data-install-app]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('fluentia:install-app'));
    });
  });

  root.querySelectorAll('[data-profile-section]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (activeProfileSection === btn.dataset.profileSection) return;
      activeProfileSection = btn.dataset.profileSection;
      renderProfileView(root, ctx);
    });
  });

  const container = root.querySelector('#profile-content');
  if (activeProfileSection === 'social') renderCommunityView(container, ctx);
  else renderProgressView(container, ctx);
}
