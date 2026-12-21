/**
 * Ponto de entrada principal do FluentIA.
 * Gerencia navegação, HUD superior, tema, seletor de tutor/Oddi,
 * modal opcional Gemini e modais globais.
 */

import { LEVELS } from './data/curriculum.js';
import { TUTORS, getTutor } from './data/tutors.js';
import {
  getState,
  subscribe,
  updateSettings,
  updateGeminiConfig,
  initUserSession,
  clearSessionState,
} from './services/storage.js';
import { escapeHtml } from './services/speech.js';
import { renderTrailView } from './views/trailView.js';
import { renderChatView } from './views/chatView.js';
import { renderPronunciationView } from './views/pronunciationView.js';
import { renderReviewView } from './views/reviewView.js';
import { renderProgressView, openPlacementModal } from './views/progressView.js';

let activeTab = 'trail';
let currentUser = null;
const viewRoot = document.getElementById('view-root');

function showToast(message, type = 'default') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 3000);
}

function navigate(tab) {
  activeTab = tab;
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderCurrentView() {
  const ctx = { showToast, navigate };
  if (activeTab === 'trail') renderTrailView(viewRoot, ctx);
  else if (activeTab === 'chat') renderChatView(viewRoot, ctx);
  else if (activeTab === 'pronunciation') renderPronunciationView(viewRoot, ctx);
  else if (activeTab === 'review') renderReviewView(viewRoot, ctx);
  else if (activeTab === 'progress') renderProgressView(viewRoot, ctx);
}

function syncHud() {
  const state = getState();
  document.documentElement.setAttribute('data-theme', state.theme || 'light');

  // Nível
  const select = document.getElementById('top-level-select');
  if (select.options.length === 0) {
    select.innerHTML = LEVELS.map(
      (l) => `<option value="${l.id}">${l.icon} ${l.name} (${l.cefr})</option>`
    ).join('');
  }
  select.value = state.activeLevel;

  // Tutor ativo
  const tutor = getTutor(state.activeTutor);
  document.getElementById('top-tutor-emoji').textContent = tutor.emoji;
  document.getElementById('top-tutor-label').textContent =
    tutor.id === 'oddi' ? `Oddi · ${state.oddiIntensity === 'leve' ? 'Leve' : 'Sem Filtro'}` : tutor.name;
  document.getElementById('top-tutor-pill').classList.toggle('oddi-active', tutor.id === 'oddi');

  document.getElementById('sidebar-tutor-emoji').textContent = tutor.emoji;
  document.getElementById('sidebar-tutor-name').textContent = tutor.name;
  document.getElementById('sidebar-tutor-mode').textContent =
    tutor.id === 'oddi' ? (state.oddiIntensity === 'leve' ? 'Modo Leve' : 'Sem Filtro 🔥') : tutor.badge;

  // Estatísticas
  document.getElementById('hud-streak').textContent = String(state.streak || 1);
  document.getElementById('hud-xp').textContent = `${state.xp} XP`;
  const dailyPct = Math.min(100, Math.round((state.dailyXp / Math.max(1, state.dailyGoal)) * 100));
  document.getElementById('hud-daily-fill').style.width = `${dailyPct}%`;
  document.getElementById('hud-daily-text').textContent = `${state.dailyXp}/${state.dailyGoal}`;

  // Sotaque
  document.getElementById('btn-accent-toggle').textContent =
    state.accent === 'en-GB' ? '🌐 UK' : '🌐 US';

  // Status IA
  const hasGemini = Boolean(state.geminiConfig?.apiKey);
  document.getElementById('ai-status-dot').classList.toggle('online', hasGemini);
  document.getElementById('ai-status-label').textContent = hasGemini ? 'Gemini IA' : 'IA Local';

  // Usuário logado
  const uName = currentUser?.name || state.userName || 'Estudante';
  const avatarEl = document.getElementById('hud-user-avatar');
  const nameEl = document.getElementById('hud-user-name');
  if (avatarEl) avatarEl.textContent = uName.charAt(0).toUpperCase();
  if (nameEl) nameEl.textContent = uName.split(' ')[0];

  // Tema
  document.getElementById('btn-theme-toggle').textContent = state.theme === 'dark' ? '☀️' : '🌙';

  // Badge de erros abertos
  const openMistakes = state.mistakesLog.filter((m) => !m.resolved).length;
  const badge = document.getElementById('nav-mistakes-badge');
  badge.hidden = openMistakes === 0;
  badge.textContent = String(openMistakes);
}

// Modal: Selecionar Tutor
function openTutorModal() {
  const modal = document.getElementById('tutor-modal');
  const grid = document.getElementById('tutor-modal-grid');
  const state = getState();

  grid.innerHTML = `
    <div class="tutor-grid">
      ${TUTORS.map(
        (t) => `
        <button class="tutor-pick-card ${t.id === 'oddi' ? 'oddi' : ''} ${state.activeTutor === t.id ? 'active' : ''}" data-modal-tutor="${t.id}" type="button">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:1.8rem;">${t.emoji}</span>
            <span class="tag ${t.id === 'oddi' ? 'tag-red' : ''}">${escapeHtml(t.badge)}</span>
          </div>
          <strong style="font-size:1.05rem;">${escapeHtml(t.name)}</strong>
          <span class="muted" style="font-size:0.82rem;">${escapeHtml(t.description)}</span>
        </button>`
      ).join('')}
    </div>
    ${
      state.activeTutor === 'oddi'
        ? `<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;">
            <strong style="font-size:0.86rem;">Intensidade das broncas do Oddi:</strong>
            <div class="oddi-intensity-toggle">
              <button class="${state.oddiIntensity === 'leve' ? 'active' : ''}" data-modal-oddi="leve" type="button">😅 Leve (sarcasmo tranquilo)</button>
              <button class="${state.oddiIntensity !== 'leve' ? 'active' : ''}" data-modal-oddi="raiz" type="button">🔥 Raiz (Sem Filtro)</button>
            </div>
          </div>`
        : ''
    }
  `;

  grid.querySelectorAll('[data-modal-tutor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateSettings({ activeTutor: btn.dataset.modalTutor });
      const chosen = getTutor(btn.dataset.modalTutor);
      showToast(`Tutor alterado para ${chosen.emoji} ${chosen.name}!`, 'ok');
      openTutorModal();
      renderCurrentView();
    });
  });

  grid.querySelectorAll('[data-modal-oddi]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateSettings({ oddiIntensity: btn.dataset.modalOddi });
      showToast(
        btn.dataset.modalOddi === 'raiz' ? '🔥 Oddi Raiz ativado!' : '😅 Oddi Leve ativado!',
        'ok'
      );
      openTutorModal();
      renderCurrentView();
    });
  });

  modal.hidden = false;
}

// Modal: Configurar IA (Gemini)
function openAiModal() {
  const modal = document.getElementById('ai-modal');
  const state = getState();
  document.getElementById('gemini-key-input').value = state.geminiConfig?.apiKey || '';
  document.getElementById('gemini-model-select').value = state.geminiConfig?.model || 'gemini-4-hydrogen';
  const fb = document.getElementById('gemini-test-feedback');
  fb.hidden = true;
  modal.hidden = false;
}

function wireGlobalEvents() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.tab));
  });

  document.getElementById('top-level-select').addEventListener('change', (e) => {
    updateSettings({ activeLevel: e.target.value });
    renderCurrentView();
  });

  document.getElementById('top-tutor-pill').addEventListener('click', openTutorModal);
  document.getElementById('btn-switch-tutor').addEventListener('click', openTutorModal);
  document.getElementById('tutor-modal-close').addEventListener('click', () => {
    document.getElementById('tutor-modal').hidden = true;
  });

  document.getElementById('btn-accent-toggle').addEventListener('click', () => {
    const next = getState().accent === 'en-GB' ? 'en-US' : 'en-GB';
    updateSettings({ accent: next });
    showToast(`Sotaque alterado para ${next === 'en-GB' ? 'Britânico (UK)' : 'Americano (US)'}`);
    if (activeTab === 'pronunciation') renderCurrentView();
  });

  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const next = getState().theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: next });
  });

  document.getElementById('btn-ai-config').addEventListener('click', openAiModal);
  document.getElementById('ai-modal-close').addEventListener('click', () => {
    document.getElementById('ai-modal').hidden = true;
  });

  document.getElementById('btn-clear-gemini').addEventListener('click', () => {
    updateGeminiConfig({ apiKey: '' });
    document.getElementById('gemini-key-input').value = '';
    showToast('Voltamos para o Modo Local Inteligente.');
    document.getElementById('ai-modal').hidden = true;
    renderCurrentView();
  });

  document.getElementById('btn-save-gemini').addEventListener('click', () => {
    const apiKey = document.getElementById('gemini-key-input').value.trim();
    const model = document.getElementById('gemini-model-select').value;
    updateGeminiConfig({ apiKey, model });
    showToast(apiKey ? `Gemini (${model}) configurado!` : 'Modo Local salvo.', 'ok');
    document.getElementById('ai-modal').hidden = true;
    renderCurrentView();
  });

  document.getElementById('btn-test-gemini').addEventListener('click', async () => {
    const apiKey = document.getElementById('gemini-key-input').value.trim();
    const model = document.getElementById('gemini-model-select').value;
    const fb = document.getElementById('gemini-test-feedback');
    fb.hidden = false;
    fb.className = 'form-feedback';
    fb.textContent = 'Testando conexão com o Google Gemini...';
    try {
      const res = await fetch('/api/ai/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey, model }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Chave inválida.');
      fb.className = 'form-feedback ok';
      fb.textContent = `✅ Chave válida! Modelo ${data.model} respondeu corretamente.`;
    } catch (err) {
      fb.className = 'form-feedback err';
      fb.textContent = `❌ ${err.message || 'Falha ao testar a chave.'}`;
    }
  });

  document.addEventListener('fluentia:open-placement', () => {
    openPlacementModal({ showToast, onDone: renderCurrentView });
  });

  // Fechar modais clicando fora
  ['ai-modal', 'tutor-modal', 'cert-modal'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      if (e.target.id === id) e.currentTarget.hidden = true;
    });
  });

  // Atalho Esc para fechar modais informativos
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ['ai-modal', 'tutor-modal', 'cert-modal'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && !el.hidden) el.hidden = true;
      });
    }
  });
}

function showAuthScreen(tab = 'login') {
  document.getElementById('auth-screen').hidden = false;
  document.getElementById('app-shell').hidden = true;
  switchAuthTab(tab);
}

function showAppShell() {
  document.getElementById('auth-screen').hidden = true;
  document.getElementById('app-shell').hidden = false;
  syncHud();
  renderCurrentView();
}

function switchAuthTab(tab) {
  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    const isAct = btn.dataset.authTab === tab;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', String(isAct));
  });
  document.getElementById('login-form').hidden = tab !== 'login';
  document.getElementById('register-form').hidden = tab !== 'register';
  document.getElementById('login-feedback').hidden = true;
  document.getElementById('register-feedback').hidden = true;
}

async function enterAuthenticatedSession(user) {
  currentUser = user;
  let serverState = null;
  try {
    const res = await fetch('/api/progress');
    if (res.ok) {
      const data = await res.json();
      serverState = data?.state || null;
    }
  } catch {
    // continua com localStorage do usuário se falhar
  }
  initUserSession(user, serverState);
  showAppShell();
}

function wireAuthEvents() {
  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab));
  });

  document.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePass);
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? '👁️' : '🙈';
    });
  });

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const fb = document.getElementById('login-feedback');
    const btn = document.getElementById('login-submit');
    fb.hidden = true;
    btn.disabled = true;
    btn.textContent = 'Entrando...';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Falha ao entrar.');
      await enterAuthenticatedSession(data.user);
      showToast(`Bem-vindo de volta, ${data.user.name.split(' ')[0]}!`, 'ok');
    } catch (err) {
      fb.hidden = false;
      fb.textContent = err.message || 'Erro ao conectar.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Entrar no FluentIA';
    }
  });

  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    const fb = document.getElementById('register-feedback');
    const btn = document.getElementById('reg-submit');
    fb.hidden = true;

    if (password !== confirm) {
      fb.hidden = false;
      fb.textContent = 'As senhas não conferem. Digite exatamente a mesma senha.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Criando conta...';
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Falha ao criar conta.');
      await enterAuthenticatedSession(data.user);
      showToast(`Conta criada! Bora evoluir, ${data.user.name.split(' ')[0]}!`, 'ok');
    } catch (err) {
      fb.hidden = false;
      fb.textContent = err.message || 'Erro ao conectar.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Criar conta e começar →';
    }
  });

  document.getElementById('btn-logout').addEventListener('click', async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    currentUser = null;
    clearSessionState();
    document.getElementById('login-password').value = '';
    showAuthScreen('login');
    showToast('Você saiu da sua conta.');
  });
}

async function bootstrap() {
  subscribe(syncHud);
  syncHud();
  wireGlobalEvents();
  wireAuthEvents();

  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (data?.authenticated && data.user) {
      await enterAuthenticatedSession(data.user);
      return;
    }
  } catch {
    // continua para tela de login
  }
  showAuthScreen('login');
}

bootstrap();
