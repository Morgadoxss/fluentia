/**
 * Ponto de entrada principal do FluentIA.
 * Gerencia navegação, HUD superior, tema, seletor de tutor/Dante,
 * modal opcional Gemini e modais globais.
 */

import { LANGUAGES, STUDY_PLANS, getLevels, getTotalCourseStats } from './data/curriculum.js?v=20261223e';
import { TUTORS, getTutor } from './data/tutors.js?v=20261223e';
import {
  getState,
  subscribe,
  setActiveLanguage,
  setDailyPlan,
  updateSettings,
  updateGeminiConfig,
  initUserSession,
  clearSessionState,
  getOpenMistakesCount,
  setBuddyPartner,
  clearSandboxState,
} from './services/storage.js?v=20261223e';
import {
  authGetCurrentUser,
  authLogout,
  authSendEmailCode,
  authVerifyEmailCode,
  loadCloudProgress,
  aiTestGeminiKey,
} from './services/supabaseClient.js?v=20261223e';
import {
  escapeHtml,
  configureSpeechEngine,
  preloadStudioVoicePreviews,
  activateKokoroVoice,
  subscribeVoiceStatus,
  subscribeBrowserVoices,
  getRankedVoices,
  getActiveVoiceSummary,
  speakText,
} from './services/speech.js?v=20261223e';
import { GEMINI_LIVE_VOICES } from './services/geminiLiveClient.js?v=20261223e';
import { renderTrailView, openLessonPlayer } from './views/trailView.js?v=20261224b';
import { renderChatView, setChatMode, stopLiveVoiceSession } from './views/chatView.js?v=20261223e';
import { renderPronunciationView } from './views/pronunciationView.js?v=20261223e';
import { renderReviewView } from './views/reviewView.js?v=20261223e';
import { setCommunitySubtab } from './views/communityView.js?v=20261224b';
import { openPlacementModal } from './views/progressView.js?v=20261223e';
import { renderProfileView, setProfileSection } from './views/profileView.js?v=20261224b';
import { isOnline, subscribeOnlineStatus } from './services/offlineManager.js?v=20261223e';
import { syncLeaderboardEntry, lookupBuddyByCode, syncBuddyProfile } from './services/socialService.js?v=20261223e';
import { unlockSfx } from './services/sfx.js?v=20261224b';
import { iconSvg } from './utils/icons.js?v=20261223e';

const GUEST_SESSION_KEY = 'fluentia_guest_active_v1';
const LAST_USER_KEY = 'fluentia_last_user_v1';
let activeTab = 'trail';
let currentUser = null;
const viewRoot = document.getElementById('view-root');
let deferredInstallPrompt = null;

function saveLastUser(user) {
  if (!user || user.isGuest || user.isSandbox || !user.id) return;
  try {
    localStorage.setItem(LAST_USER_KEY, JSON.stringify({
      id: user.id,
      name: user.name || 'Estudante',
      email: user.email || '',
    }));
  } catch { /* ignore */ }
}

function loadLastUser() {
  try {
    const raw = localStorage.getItem(LAST_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.id ? parsed : null;
  } catch {
    return null;
  }
}

function clearLastUser() {
  try { localStorage.removeItem(LAST_USER_KEY); } catch { /* ignore */ }
}

function isAppInstalled() {
  return (
    Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches) ||
    window.navigator.standalone === true
  );
}

function detectInstallPlatform() {
  const ua = String(window.navigator.userAgent || '');
  const isIos =
    /iphone|ipad|ipod/i.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  if (isIos) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
}

function syncInstallUi() {
  const installed = isAppInstalled();
  const nativeReady = Boolean(deferredInstallPrompt);
  document.querySelectorAll('[data-install-app]').forEach((btn) => {
    btn.hidden = installed;
    btn.classList.toggle('is-native-ready', !installed && nativeReady);
  });
  const profileCard = document.getElementById('profile-install-card');
  if (profileCard) profileCard.hidden = installed;
}

function openInstallModal(selectedPlatform = detectInstallPlatform()) {
  const modal = document.getElementById('install-modal');
  const body = document.getElementById('install-modal-body');
  if (!modal || !body) return;

  const platform = ['android', 'ios', 'desktop'].includes(selectedPlatform) ? selectedPlatform : 'android';
  const stepsByPlatform = {
    android: {
      note: 'No WhatsApp ou Instagram, toque primeiro nos 3 pontinhos e escolha “Abrir no Chrome”.',
      steps: [
        'Abra o FluentIA no <strong>Google Chrome</strong> (ou Edge/Samsung Internet).',
        'Toque no menu <strong>⋮</strong> no canto superior direito do navegador.',
        'Toque em <strong>Instalar aplicativo</strong> (ou <em>Adicionar à tela inicial</em>) e confirme.',
      ],
    },
    ios: {
      note: 'No iPhone, a instalação funciona pelo Safari. Se abriu dentro do WhatsApp, toque em “Abrir no Safari”.',
      steps: [
        'Abra o FluentIA no <strong>Safari</strong>.',
        'Toque no ícone de <strong>Compartilhar</strong> (quadrado com seta pra cima) na barra do navegador.',
        'Role e toque em <strong>Adicionar à Tela de Início</strong> e depois em <strong>Adicionar</strong>.',
      ],
    },
    desktop: {
      note: 'Funciona no Chrome, Edge ou Brave como janela independente.',
      steps: [
        'Clique no ícone de <strong>Instalar</strong> (computador/seta) na barra de endereço do navegador.',
        'Ou abra o menu <strong>⋮</strong> → <strong>Salvar e compartilhar</strong> → <strong>Instalar FluentIA</strong>.',
        'Confirme para abrir o app direto pelo atalho na área de trabalho.',
      ],
    },
  };
  const info = stepsByPlatform[platform];

  body.innerHTML = `
    ${
      deferredInstallPrompt
        ? `<button class="btn btn-primary" id="install-modal-native-btn" type="button" style="width:100%;margin-bottom:12px;">
            ${iconSvg('download', 16)}
            <span>Instalar agora em 1 clique</span>
          </button>`
        : ''
    }
    <div class="install-platform-tabs" role="tablist" aria-label="Escolher aparelho">
      <button class="install-plat-tab ${platform === 'android' ? 'active' : ''}" data-install-plat="android" type="button" role="tab" aria-selected="${platform === 'android'}">Android</button>
      <button class="install-plat-tab ${platform === 'ios' ? 'active' : ''}" data-install-plat="ios" type="button" role="tab" aria-selected="${platform === 'ios'}">iPhone (iOS)</button>
      <button class="install-plat-tab ${platform === 'desktop' ? 'active' : ''}" data-install-plat="desktop" type="button" role="tab" aria-selected="${platform === 'desktop'}">Computador</button>
    </div>
    <p class="install-note muted">${info.note}</p>
    <ol class="install-steps">
      ${info.steps
        .map(
          (step, i) => `
          <li>
            <span class="install-step-num" aria-hidden="true">${i + 1}</span>
            <span>${step}</span>
          </li>`
        )
        .join('')}
    </ol>
  `;

  body.querySelector('#install-modal-native-btn')?.addEventListener('click', async () => {
    modal.hidden = true;
    await triggerAppInstall();
  });
  body.querySelectorAll('[data-install-plat]').forEach((btn) => {
    btn.addEventListener('click', () => openInstallModal(btn.dataset.installPlat));
  });

  modal.hidden = false;
}

async function triggerAppInstall() {
  if (isAppInstalled()) {
    showToast('O FluentIA já está instalado neste aparelho!', 'ok');
    syncInstallUi();
    return;
  }
  if (deferredInstallPrompt) {
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      syncInstallUi();
      if (choice?.outcome === 'accepted') {
        showToast('Instalando o FluentIA na sua tela inicial...', 'ok');
      }
      return;
    } catch {
      syncInstallUi();
    }
  }
  openInstallModal();
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  syncInstallUi();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  syncInstallUi();
  const modal = document.getElementById('install-modal');
  if (modal) modal.hidden = true;
  showToast('FluentIA instalado no seu celular!', 'ok');
});

window.matchMedia?.('(display-mode: standalone)')?.addEventListener?.('change', syncInstallUi);

function setGuestSessionFlag(active) {
  try {
    if (active) localStorage.setItem(GUEST_SESSION_KEY, '1');
    else localStorage.removeItem(GUEST_SESSION_KEY);
  } catch {
    // ignore
  }
}

function isGuestSessionActive() {
  try {
    return localStorage.getItem(GUEST_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function enterSandboxSession() {
  setGuestSessionFlag(false);
  const sandboxUser = { id: 'sandbox_local', name: 'Teste descartável', email: '', isGuest: true, isSandbox: true };
  currentUser = sandboxUser;
  initUserSession(sandboxUser, null);
  showAppShell();
  showToast('Modo de teste descartável ativado. Nada aqui entra no ranking nem mistura com conta real.', 'ok');
}

function enterGuestSession({ silent = false } = {}) {
  setGuestSessionFlag(true);
  const guestUser = { id: 'guest_local', name: 'Visitante', email: '', isGuest: true };
  currentUser = guestUser;
  initUserSession(guestUser, null);
  showAppShell();
  if (!silent) {
    showToast('Modo teste ativado. Seu progresso fica salvo neste navegador.', 'ok');
  }
}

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

function navigate(tab, opts = {}) {
  if (activeTab === 'chat' && tab !== 'chat') {
    stopLiveVoiceSession();
  }
  // Social e Progresso vivem dentro do Perfil; atalhos antigos
  // (navigate('social') / navigate('progress')) abrem a seção certa.
  if (tab === 'social' || tab === 'progress') {
    setProfileSection(tab);
    if (tab === 'social' && opts?.subtab) {
      setCommunitySubtab(opts.subtab);
    }
    tab = 'profile';
  } else if (tab === 'profile' && opts?.section) {
    setProfileSection(opts.section);
    if (opts.section === 'social' && opts?.subtab) {
      setCommunitySubtab(opts.subtab);
    }
  }
  activeTab = tab;
  if (tab === 'chat' && opts?.mode) {
    setChatMode(opts.mode);
  }
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderCurrentView() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === activeTab);
  });
  const ctx = { showToast, navigate };
  if (activeTab === 'trail') renderTrailView(viewRoot, ctx);
  else if (activeTab === 'chat') renderChatView(viewRoot, ctx);
  else if (activeTab === 'pronunciation') renderPronunciationView(viewRoot, ctx);
  else if (activeTab === 'review') renderReviewView(viewRoot, ctx);
  else if (activeTab === 'profile') renderProfileView(viewRoot, ctx);
}

function renderCircularFlagSvg(lang = 'en', accent = '') {
  if (lang === 'es') {
    if (accent === 'es-MX') {
      return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="0" y="0" width="11" height="32" fill="#16a34a"/><rect x="11" y="0" width="10" height="32" fill="#ffffff"/><rect x="21" y="0" width="11" height="32" fill="#dc2626"/><circle cx="16" cy="16" r="2.8" fill="#854d0e"/></svg>';
    }
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="0" y="0" width="32" height="32" fill="#dc2626"/><rect x="0" y="8" width="32" height="16" fill="#facc15"/><circle cx="10" cy="16" r="2.4" fill="#b91c1c" opacity="0.85"/></svg>';
  }
  if (accent === 'en-GB') {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="0" y="0" width="32" height="32" fill="#1e3a8a"/><path d="M0 0L32 32M32 0L0 32" stroke="#ffffff" stroke-width="6"/><path d="M0 0L32 32M32 0L0 32" stroke="#dc2626" stroke-width="2.4"/><path d="M16 0V32M0 16H32" stroke="#ffffff" stroke-width="9"/><path d="M16 0V32M0 16H32" stroke="#dc2626" stroke-width="5"/></svg>';
  }
  return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="0" y="0" width="32" height="32" fill="#ffffff"/><rect x="0" y="0" width="32" height="4" fill="#dc2626"/><rect x="0" y="8" width="32" height="4" fill="#dc2626"/><rect x="0" y="16" width="32" height="4" fill="#dc2626"/><rect x="0" y="24" width="32" height="4" fill="#dc2626"/><rect x="0" y="0" width="16" height="16" fill="#1e3a8a"/><circle cx="4.5" cy="4.5" r="1.1" fill="#ffffff"/><circle cx="10.5" cy="4.5" r="1.1" fill="#ffffff"/><circle cx="7.5" cy="8" r="1.1" fill="#ffffff"/><circle cx="4.5" cy="11.5" r="1.1" fill="#ffffff"/><circle cx="10.5" cy="11.5" r="1.1" fill="#ffffff"/></svg>';
}

let zoomLockBound = false;
function lockAppZoom() {
  if (zoomLockBound) return;
  zoomLockBound = true;
  const prevent = (e) => e.preventDefault();
  document.addEventListener('gesturestart', prevent, { passive: false });
  document.addEventListener('gesturechange', prevent, { passive: false });
  document.addEventListener('gestureend', prevent, { passive: false });
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches.length > 1) e.preventDefault();
    },
    { passive: false }
  );
  let lastTouchEnd = 0;
  document.addEventListener(
    'touchend',
    (e) => {
      const now = Date.now();
      const interactive = e.target?.closest?.('button, a, input, textarea, select, label, [role="button"]');
      if (now - lastTouchEnd <= 300 && !interactive) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );
  document.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) e.preventDefault();
    },
    { passive: false }
  );
}

const THEME_PREVIEW_KEY = 'fluentia_theme_v6_grey';
function syncHud() {
  let state = getState();
  const lang = state.activeLanguage || 'en';
  // Visual Verde-Água Fresco: na primeira abertura desta versão o tema
  // claro do preview vale para todo mundo (a preferência escura antiga
  // não pode esconder o visual novo). Depois, o toggle manda.
  try {
    if (localStorage.getItem(THEME_PREVIEW_KEY) !== '1') {
      localStorage.setItem(THEME_PREVIEW_KEY, '1');
      if (state.theme !== 'light') {
        updateSettings({ theme: 'light' });
        state = getState();
      }
    }
  } catch { /* ignore */ }
  const activeTheme = state.theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', activeTheme);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.setAttribute('content', activeTheme === 'dark' ? '#18181b' : '#f4f4f5');

  // Idioma ativo e bandeira circular estilo Busuu
  document.querySelectorAll('[data-switch-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.switchLang === lang);
  });
  const activeAccent = state.accent || (lang === 'es' ? 'es-ES' : 'en-US');
  const flagEl = document.getElementById('hud-lang-flag');
  if (flagEl) flagEl.innerHTML = renderCircularFlagSvg(lang, activeAccent);
  const codeEl = document.getElementById('hud-lang-code');
  if (codeEl) codeEl.textContent = lang.toUpperCase();
  const enPreview = document.querySelector('[data-flag-preview="en"]');
  if (enPreview) enPreview.innerHTML = renderCircularFlagSvg('en', state.accent === 'en-GB' ? 'en-GB' : lang === 'en' ? 'en-US' : 'en-GB');
  const esPreview = document.querySelector('[data-flag-preview="es"]');
  if (esPreview) esPreview.innerHTML = renderCircularFlagSvg('es', state.accent === 'es-MX' ? 'es-MX' : 'es-ES');
  document.querySelectorAll('[data-pick-accent]').forEach((btn) => {
    const val = btn.dataset.pickAccent;
    const isSelected = lang === 'es' ? val === (state.accent === 'es-MX' ? 'es-MX' : 'es-ES') : val === (state.accent === 'en-GB' ? 'en-GB' : 'en-US');
    btn.classList.toggle('active', isSelected);
  });

  // Nível (sem emoji para nunca cortar "(A1–A2)")
  const select = document.getElementById('top-level-select');
  const levels = getLevels(lang);
  select.innerHTML = levels
    .map((l) => `<option value="${l.id}">${escapeHtml(l.name)} (${escapeHtml(l.cefr)})</option>`)
    .join('');
  select.value = state.activeLevel;

  // Tutor ativo
  const tutor = getTutor(state.activeTutor);
  const topTutorIcon = document.getElementById('top-tutor-icon');
  if (topTutorIcon) topTutorIcon.innerHTML = iconSvg(tutor.id === 'oddi' ? 'flame' : 'user', 14);
  document.getElementById('top-tutor-label').textContent =
    tutor.id === 'oddi' ? `Dante · ${state.oddiIntensity === 'leve' ? 'Leve' : 'Sem Filtro'}` : tutor.name;
  document.getElementById('top-tutor-pill').classList.toggle('oddi-active', tutor.id === 'oddi');

  const sbEmoji = document.getElementById('sidebar-tutor-emoji');
  const sbName = document.getElementById('sidebar-tutor-name');
  const sbMode = document.getElementById('sidebar-tutor-mode');
  if (sbEmoji) sbEmoji.textContent = tutor.emoji;
  if (sbName) sbName.textContent = tutor.name;
  if (sbMode) {
    sbMode.textContent =
      tutor.id === 'oddi' ? (state.oddiIntensity === 'leve' ? 'Modo Leve' : 'Sem Filtro 🔥') : tutor.badge;
  }

  // Estatísticas
  document.getElementById('hud-streak').textContent = String(state.streak || 1);
  document.getElementById('hud-xp').textContent = `${state.xp} XP`;
  const boostPill = document.getElementById('hud-boost-pill');
  if (boostPill) boostPill.hidden = !(Date.now() < (state.xpBoostUntil || 0));
  const dailyPct = Math.min(100, Math.round((state.dailyXp / Math.max(1, state.dailyGoal)) * 100));
  document.getElementById('hud-daily-fill').style.width = `${dailyPct}%`;
  document.getElementById('hud-daily-text').textContent = `${state.dailyXp}/${state.dailyGoal}`;

  // Sotaque (códigos limpos sem emoji de bandeira que quebra no Windows)
  const accentBtn = document.getElementById('btn-accent-toggle');
  if (accentBtn) {
    if (lang === 'es') {
      accentBtn.textContent = state.accent === 'es-MX' ? 'MX' : 'ES';
      accentBtn.title = 'Alternar sotaque Espanha (ES) / América Latina (MX)';
    } else {
      accentBtn.textContent = state.accent === 'en-GB' ? 'UK' : 'US';
      accentBtn.title = 'Alternar sotaque Americano (US) / Britânico (UK)';
    }
  }

  // Status IA & Voz
  const hasGemini = Boolean(state.geminiConfig?.apiKey);
  document.getElementById('ai-status-dot').classList.toggle('online', hasGemini);
  document.getElementById('ai-status-label').textContent = hasGemini ? 'IA ativa' : 'IA & Voz';

  // Sincronizar motor de voz
  configureSpeechEngine({
    apiKey: state.geminiConfig?.apiKey || '',
    voiceEngine: state.voiceEngine || 'studio',
    studioVoice: state.studioVoice || 'female',
    geminiVoice: state.geminiVoice || 'Sulafat',
    kokoroVoice: state.kokoroVoice || 'af_heart',
    browserVoiceName: state.browserVoiceName || '',
  });

  // Usuário logado / visitante
  const uName = currentUser?.name || state.userName || 'Estudante';
  const avatarEl = document.getElementById('hud-user-avatar');
  const nameEl = document.getElementById('hud-user-name');
  const guestSignupBtn = document.getElementById('btn-guest-signup');
  const logoutBtn = document.getElementById('btn-logout');
  if (avatarEl) avatarEl.textContent = uName.charAt(0).toUpperCase();
  if (nameEl) nameEl.textContent = uName.split(' ')[0];
  if (guestSignupBtn) guestSignupBtn.hidden = !currentUser?.isGuest || Boolean(currentUser?.isSandbox);
  const sandboxBanner = document.getElementById('sandbox-banner');
  if (sandboxBanner) sandboxBanner.hidden = !currentUser?.isSandbox;
  if (logoutBtn) logoutBtn.hidden = Boolean(currentUser?.isGuest);

  const popUserName = document.getElementById('pop-user-name');
  const popUserStats = document.getElementById('pop-user-stats');
  const popAccentLabel = document.getElementById('pop-accent-label');
  const popGuestSignup = document.getElementById('pop-guest-signup');
  const popLogout = document.getElementById('pop-logout');
  if (popUserName) popUserName.textContent = uName;
  if (popUserStats) popUserStats.textContent = `${state.xp || 0} XP · ${state.dailyXp || 0}/${state.dailyGoal || 80} hoje`;
  if (popAccentLabel) popAccentLabel.textContent = lang === 'es' ? (state.accent === 'es-MX' ? 'MX' : 'ES') : (state.accent === 'en-GB' ? 'UK' : 'US');
  if (popGuestSignup) popGuestSignup.hidden = !currentUser?.isGuest || Boolean(currentUser?.isSandbox);
  if (popLogout) popLogout.hidden = Boolean(currentUser?.isGuest);

  // Tema (ícones SVG limpos)
  const themeMarkup = iconSvg(activeTheme === 'dark' ? 'sun' : 'moon', 15);
  const themeBtn = document.getElementById('btn-theme-toggle');
  const authThemeBtn = document.getElementById('btn-auth-theme-toggle');
  if (themeBtn) themeBtn.innerHTML = themeMarkup;
  if (authThemeBtn) authThemeBtn.innerHTML = themeMarkup;

  // Badge de erros abertos (mesma fonte única de verdade da Revisão e Trilha)
  const openMistakes = getOpenMistakesCount(lang, state);
  const badge = document.getElementById('nav-mistakes-badge');
  badge.hidden = openMistakes === 0;
  badge.textContent = String(openMistakes);
  syncInstallUi();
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
            <span class="tutor-initial" aria-hidden="true">${escapeHtml(t.name.charAt(0))}</span>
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
            <strong style="font-size:0.86rem;">Intensidade das broncas do Dante:</strong>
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
      updateSettings({ activeTutor: btn.dataset.modalTutor, tutorStyleChosen: true });
      const chosen = getTutor(btn.dataset.modalTutor);
      showToast(`Tutor alterado para ${chosen.name}!`, 'ok');
      openTutorModal();
      renderCurrentView();
    });
  });

  grid.querySelectorAll('[data-modal-oddi]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateSettings({ oddiIntensity: btn.dataset.modalOddi });
      showToast(
        btn.dataset.modalOddi === 'raiz' ? '🔥 Dante Raiz ativado!' : '😅 Dante Leve ativado!',
        'ok'
      );
      openTutorModal();
      renderCurrentView();
    });
  });

  modal.hidden = false;
}

function syncVoiceGroupsVisibility() {
  const mode = document.getElementById('voice-engine-select')?.value || 'studio';
  const gStudio = document.getElementById('voice-group-studio');
  const gBrowser = document.getElementById('voice-group-browser');
  const gGemini = document.getElementById('voice-group-gemini');
  const liveRow = document.getElementById('live-voice-row');
  if (gStudio) gStudio.hidden = mode !== 'studio';
  if (gBrowser) gBrowser.hidden = mode !== 'browser';
  if (gGemini) gGemini.hidden = mode !== 'gemini';
  if (liveRow) liveRow.hidden = mode === 'gemini';
  document.querySelectorAll('[data-pick-engine]').forEach((btn) => {
    const active = btn.dataset.pickEngine === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

function populateBrowserVoiceOptions() {
  const state = getState();
  const brSel = document.getElementById('browser-voice-select');
  if (!brSel) return;
  const ranked = getRankedVoices(state.accent || 'en-US');
  brSel.innerHTML =
    `<option value="">Automática (melhor voz disponível)</option>` +
    ranked
      .map(
        (v) => `<option value="${escapeHtml(v.name)}">${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`
      )
      .join('');
  brSel.value = state.browserVoiceName || '';
}

function getPickedStudioVoiceFromModal() {
  const maleActive = document.getElementById('pick-studio-male')?.classList.contains('active');
  const femaleActive = document.getElementById('pick-studio-female')?.classList.contains('active');
  if (maleActive) return 'male';
  if (femaleActive) return 'female';
  return getState().studioVoice === 'male' ? 'male' : 'female';
}

function syncStudioVoiceCards(engine, studioVoice) {
  const fBtn = document.getElementById('pick-studio-female');
  const mBtn = document.getElementById('pick-studio-male');
  const isStudio = engine === 'studio';
  if (fBtn) {
    const on = isStudio && studioVoice !== 'male';
    fBtn.classList.toggle('active', on);
    fBtn.setAttribute('aria-checked', String(on));
  }
  if (mBtn) {
    const on = isStudio && studioVoice === 'male';
    mBtn.classList.toggle('active', on);
    mBtn.setAttribute('aria-checked', String(on));
  }
}

function effectiveModalEngine() {
  const raw = getState().voiceEngine || 'studio';
  return ['studio', 'gemini', 'browser'].includes(raw) ? raw : 'studio';
}

// Modal: Configurar Voz & IA
function refreshVoiceNoteFromModal() {
  const state = getState();
  const engine = document.getElementById('voice-engine-select')?.value || effectiveModalEngine();
  const studioVoice = getPickedStudioVoiceFromModal();
  syncVoiceGroupsVisibility();
  syncStudioVoiceCards(engine, studioVoice);
  configureSpeechEngine({
    apiKey: document.getElementById('gemini-key-input')?.value.trim() || '',
    voiceEngine: engine,
    studioVoice,
    geminiVoice: document.getElementById('gemini-voice-select')?.value || 'Sulafat',
    browserVoiceName: document.getElementById('browser-voice-select')?.value || '',
  });
  const note = document.getElementById('voice-active-note');
  if (note) note.textContent = getActiveVoiceSummary(state.accent || 'en-US');
}

function populateVoiceControls() {
  const state = getState();
  const engineSel = document.getElementById('voice-engine-select');
  const gemSel = document.getElementById('gemini-voice-select');
  const liveOnlySel = document.getElementById('live-only-voice-select');
  const effEngine = effectiveModalEngine();
  const stVoice = state.studioVoice === 'male' ? 'male' : 'female';

  if (engineSel) engineSel.value = effEngine;
  syncStudioVoiceCards(effEngine, stVoice);
  const voiceOpts = GEMINI_LIVE_VOICES.map(
    (v) => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.label)} — ${escapeHtml(v.desc)}</option>`
  ).join('');
  if (gemSel) {
    gemSel.innerHTML = voiceOpts;
    gemSel.value = state.geminiVoice || 'Sulafat';
  }
  if (liveOnlySel) {
    liveOnlySel.innerHTML = voiceOpts;
    liveOnlySel.value = state.geminiVoice || 'Sulafat';
  }
  populateBrowserVoiceOptions();
  refreshVoiceNoteFromModal();
}

function openAiModal() {
  const modal = document.getElementById('ai-modal');
  const state = getState();
  document.getElementById('gemini-key-input').value = state.geminiConfig?.apiKey || '';
  const rememberEl = document.getElementById('gemini-remember-input');
  if (rememberEl) rememberEl.checked = state.geminiConfig?.rememberInBrowser !== false;
  document.getElementById('gemini-model-select').value = state.geminiConfig?.model || 'gemini-4-hydrogen';
  const fb = document.getElementById('gemini-test-feedback');
  if (fb) fb.hidden = true;
  const vfb = document.getElementById('voice-test-feedback');
  if (vfb) vfb.hidden = true;
  populateVoiceControls();
  preloadStudioVoicePreviews(state.accent || 'en-US');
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

  document.getElementById('top-tutor-pill')?.addEventListener('click', openTutorModal);
  document.getElementById('btn-switch-tutor')?.addEventListener('click', openTutorModal);
  document.getElementById('tutor-modal-close')?.addEventListener('click', () => {
    document.getElementById('tutor-modal').hidden = true;
  });

  lockAppZoom();
  ['pointerdown', 'touchstart', 'keydown'].forEach((evt) => {
    document.addEventListener(evt, () => unlockSfx(), { once: true, passive: true });
  });

  const langPickerBtn = document.getElementById('btn-lang-picker');
  const langPopover = document.getElementById('lang-picker-popover');
  const userPill = document.getElementById('hud-user-pill');
  const accountPopover = document.getElementById('account-menu-popover');
  const closeHeaderPopovers = () => {
    if (langPopover) langPopover.hidden = true;
    if (accountPopover) accountPopover.hidden = true;
    if (langPickerBtn) langPickerBtn.setAttribute('aria-expanded', 'false');
    if (userPill) userPill.setAttribute('aria-expanded', 'false');
  };

  langPickerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = Boolean(langPopover?.hidden);
    closeHeaderPopovers();
    if (langPopover && willOpen) {
      langPopover.hidden = false;
      langPickerBtn.setAttribute('aria-expanded', 'true');
    }
  });

  const toggleAccountPopover = (e) => {
    if (e.target?.closest?.('#btn-logout, #btn-guest-signup')) return;
    e.stopPropagation();
    const willOpen = Boolean(accountPopover?.hidden);
    closeHeaderPopovers();
    if (accountPopover && willOpen) {
      accountPopover.hidden = false;
      userPill?.setAttribute('aria-expanded', 'true');
    }
  };
  userPill?.addEventListener('click', toggleAccountPopover);
  userPill?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.target?.closest?.('#btn-logout, #btn-guest-signup')) return;
      e.preventDefault();
      toggleAccountPopover(e);
    }
  });

  document.getElementById('pop-open-profile')?.addEventListener('click', () => {
    closeHeaderPopovers();
    navigate('profile');
  });
  document.getElementById('pop-toggle-accent')?.addEventListener('click', () => {
    document.getElementById('btn-accent-toggle')?.click();
  });
  document.getElementById('pop-install-app')?.addEventListener('click', closeHeaderPopovers);
  document.getElementById('pop-guest-signup')?.addEventListener('click', () => {
    closeHeaderPopovers();
    document.getElementById('btn-guest-signup')?.click();
  });
  document.getElementById('pop-logout')?.addEventListener('click', () => {
    closeHeaderPopovers();
    document.getElementById('btn-logout')?.click();
  });

  document.addEventListener('click', (e) => {
    if (!e.target?.closest?.('.app-dock-header')) closeHeaderPopovers();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeHeaderPopovers();
  });

  document.querySelectorAll('[data-switch-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLang = btn.dataset.switchLang;
      closeHeaderPopovers();
      if (getState().activeLanguage === nextLang) return;
      stopLiveVoiceSession();
      setActiveLanguage(nextLang);
      const langObj = LANGUAGES.find((l) => l.id === nextLang);
      showToast(`Idioma alterado para ${langObj ? `${langObj.flag} ${langObj.name}` : nextLang}!`, 'ok');
      renderCurrentView();
    });
  });

  document.querySelectorAll('[data-pick-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextAccent = btn.dataset.pickAccent;
      const targetLang = nextAccent.startsWith('es-') ? 'es' : 'en';
      if (getState().activeLanguage !== targetLang) {
        stopLiveVoiceSession();
        setActiveLanguage(targetLang);
      }
      updateSettings({ accent: nextAccent });
      const labels = {
        'en-US': 'Inglês · Americano (US)',
        'en-GB': 'Inglês · Britânico (UK)',
        'es-ES': 'Espanhol · Espanha (ES)',
        'es-MX': 'Espanhol · América Latina (MX)',
      };
      showToast(`Sotaque alterado para ${labels[nextAccent] || nextAccent}`, 'ok');
      closeHeaderPopovers();
      renderCurrentView();
    });
  });

  document.getElementById('btn-accent-toggle').addEventListener('click', () => {
    const st = getState();
    if (st.activeLanguage === 'es') {
      const next = st.accent === 'es-MX' ? 'es-ES' : 'es-MX';
      updateSettings({ accent: next });
      showToast(`Sotaque alterado para ${next === 'es-MX' ? 'América Latina (MX)' : 'Espanha (ES)'}`);
    } else {
      const next = st.accent === 'en-GB' ? 'en-US' : 'en-GB';
      updateSettings({ accent: next });
      showToast(`Sotaque alterado para ${next === 'en-GB' ? 'Britânico (UK)' : 'Americano (US)'}`);
    }
    if (activeTab === 'pronunciation') renderCurrentView();
  });

  const handleThemeToggle = () => {
    try { localStorage.setItem(THEME_PREVIEW_KEY, '1'); } catch { /* ignore */ }
    const next = getState().theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: next });
  };
  document.getElementById('btn-theme-toggle')?.addEventListener('click', handleThemeToggle);
  document.getElementById('btn-auth-theme-toggle')?.addEventListener('click', handleThemeToggle);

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

  document.addEventListener('fluentia:activate-kokoro', async () => {
    updateSettings({ voiceEngine: 'kokoro' });
    showToast('Baixando Voz Offline (Kokoro-82M) em segundo plano...');
    try {
      await activateKokoroVoice();
      showToast('✨ Voz Offline pronta!', 'ok');
    } catch (err) {
      showToast(`Não foi possível baixar agora: ${err?.message || 'erro'}`, 'warn');
    }
  });

  document.getElementById('btn-save-gemini').addEventListener('click', () => {
    const apiKey = document.getElementById('gemini-key-input').value.trim();
    const rememberInBrowser = Boolean(document.getElementById('gemini-remember-input')?.checked);
    const model = document.getElementById('gemini-model-select').value;
    const voiceEngine = document.getElementById('voice-engine-select')?.value || 'studio';
    const studioVoice = getPickedStudioVoiceFromModal();
    const geminiVoice = document.getElementById('gemini-voice-select')?.value || 'Sulafat';
    const browserVoiceName = document.getElementById('browser-voice-select')?.value || '';
    updateGeminiConfig({ apiKey, model, rememberInBrowser });
    updateSettings({ voiceEngine, studioVoice, geminiVoice, browserVoiceName });
    showToast(
      voiceEngine === 'gemini' && apiKey
        ? `✨ Gemini (${geminiVoice}) ativado!`
        : voiceEngine === 'browser'
          ? '🔊 Voz do navegador salva!'
          : `✅ Voz ${studioVoice === 'male' ? 'Masculina' : 'Feminina'} salva (0ms)!`,
      'ok'
    );
    document.getElementById('ai-modal').hidden = true;
    renderCurrentView();
  });

  document.querySelectorAll('[data-pick-studio-voice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const studioVoice = btn.dataset.pickStudioVoice === 'male' ? 'male' : 'female';
      const engineSel = document.getElementById('voice-engine-select');
      if (engineSel) engineSel.value = 'studio';
      syncStudioVoiceCards('studio', studioVoice);
      updateSettings({ voiceEngine: 'studio', studioVoice });
      refreshVoiceNoteFromModal();
      const st = getState();
      const isEs = (st.activeLanguage || 'en') === 'es';
      const accent = st.accent || (isEs ? 'es-ES' : 'en-US');
      const samplePhrase = isEs ? '¡Hola! ¿Listo para practicar?' : 'Hi! Ready to practice?';
      speakText(samplePhrase, { accent, rate: 0.98 });
    });
  });

  document.querySelectorAll('[data-pick-engine]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextEngine = btn.dataset.pickEngine;
      if (!['studio', 'browser', 'gemini'].includes(nextEngine)) return;
      const engineSel = document.getElementById('voice-engine-select');
      if (engineSel) engineSel.value = nextEngine;
      const vfb = document.getElementById('voice-test-feedback');
      if (vfb) vfb.hidden = true;
      updateSettings({
        voiceEngine: nextEngine,
        studioVoice: getPickedStudioVoiceFromModal(),
      });
      refreshVoiceNoteFromModal();
      if (nextEngine === 'browser') {
        populateBrowserVoiceOptions();
      }
    });
  });

  document.getElementById('live-only-voice-select')?.addEventListener('change', (e) => {
    const v = e.target.value || 'Sulafat';
    const gemSel = document.getElementById('gemini-voice-select');
    if (gemSel) gemSel.value = v;
    updateSettings({ geminiVoice: v });
    showToast(`Voz Ao Vivo: ${v}`, 'ok');
  });

  ['gemini-key-input', 'voice-engine-select', 'gemini-voice-select', 'browser-voice-select'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', () => {
      if (id === 'gemini-key-input') {
        const typedKey = document.getElementById('gemini-key-input')?.value.trim() || '';
        const model = document.getElementById('gemini-model-select')?.value || 'gemini-4-hydrogen';
        const rememberInBrowser = Boolean(document.getElementById('gemini-remember-input')?.checked);
        if (typedKey !== (getState().geminiConfig?.apiKey || '')) {
          updateGeminiConfig({ apiKey: typedKey, model, rememberInBrowser });
        }
      } else {
        const gemVoiceVal = document.getElementById('gemini-voice-select')?.value || 'Sulafat';
        if (id === 'gemini-voice-select') {
          const liveOnlySel = document.getElementById('live-only-voice-select');
          if (liveOnlySel) liveOnlySel.value = gemVoiceVal;
        }
        updateSettings({
          voiceEngine: document.getElementById('voice-engine-select')?.value || 'studio',
          studioVoice: getPickedStudioVoiceFromModal(),
          geminiVoice: gemVoiceVal,
          browserVoiceName: document.getElementById('browser-voice-select')?.value || '',
        });
      }
      refreshVoiceNoteFromModal();
      if (id === 'browser-voice-select') {
        runQuickVoiceTest();
      }
    });
  });
  document.getElementById('gemini-key-input')?.addEventListener('input', refreshVoiceNoteFromModal);

  const runQuickVoiceTest = () => {
    const st = getState();
    const typedKey = document.getElementById('gemini-key-input')?.value.trim() || '';
    const model = document.getElementById('gemini-model-select')?.value || 'gemini-4-hydrogen';
    const rememberInBrowser = Boolean(document.getElementById('gemini-remember-input')?.checked);
    if (typedKey && typedKey !== (st.geminiConfig?.apiKey || '')) {
      updateGeminiConfig({ apiKey: typedKey, model, rememberInBrowser });
    }
    refreshVoiceNoteFromModal();
    const isEs = (st.activeLanguage || 'en') === 'es';
    const accent = st.accent || (isEs ? 'es-ES' : 'en-US');
    const engineChoice = document.getElementById('voice-engine-select')?.value || 'studio';
    const vfb = document.getElementById('voice-test-feedback');
    const samplePhrase = isEs ? '¡Hola! ¿Listo para practicar?' : 'Hi! Ready to practice?';

    if (vfb) {
      vfb.hidden = false;
      vfb.className = 'form-feedback';
      vfb.textContent = engineChoice === 'gemini' && typedKey ? 'Testando voz por IA...' : 'Tocando agora...';
    }

    speakText(samplePhrase, {
      accent,
      rate: 0.98,
      waitForNeural: true,
      onStatus: ({ engine, voice, error }) => {
        if (!vfb) return;
        vfb.hidden = false;
        if (engine === 'studio' && error) {
          vfb.className = 'form-feedback ok';
          vfb.textContent = `${error} — tocando áudio do curso (${voice}).`;
        } else if (engine === 'studio') {
          vfb.className = 'form-feedback ok';
          vfb.textContent = `Áudio do curso tocando (${voice}).`;
        } else if (engine === 'gemini') {
          vfb.className = 'form-feedback ok';
          vfb.textContent = `Voz por IA tocando (${voice}).`;
        } else if (error) {
          vfb.className = 'form-feedback err';
          vfb.textContent = `Voz por IA indisponível — usando navegador (${voice}).`;
        } else {
          vfb.className = 'form-feedback ok';
          vfb.textContent = `Tocando voz do navegador: ${voice}`;
        }
      },
    });
  };

  document.querySelectorAll('[data-quick-voice-test]').forEach((btn) => {
    btn.addEventListener('click', runQuickVoiceTest);
  });

  document.getElementById('btn-test-gemini').addEventListener('click', async () => {
    const apiKey = document.getElementById('gemini-key-input').value.trim();
    const model = document.getElementById('gemini-model-select').value;
    const fb = document.getElementById('gemini-test-feedback');
    fb.hidden = false;
    fb.className = 'form-feedback';
    fb.textContent = 'Testando conexão com o Google Gemini...';
    try {
      const data = await aiTestGeminiKey(apiKey, model);
      if (!data.ok) throw new Error(data.error || 'Chave inválida.');
      fb.className = 'form-feedback ok';
      fb.textContent = data.note
        ? data.note
        : 'Chave válida e conectada.';
    } catch (err) {
      fb.className = 'form-feedback err';
      fb.textContent = err.message || 'Falha ao testar a chave.';
    }
  });

  document.addEventListener('fluentia:open-placement', () => {
    openPlacementModal({ showToast, onDone: renderCurrentView });
  });

  document.getElementById('btn-install-app')?.addEventListener('click', triggerAppInstall);
  document.getElementById('btn-auth-install-app')?.addEventListener('click', triggerAppInstall);
  document.getElementById('install-modal-close')?.addEventListener('click', () => {
    document.getElementById('install-modal').hidden = true;
  });
  document.addEventListener('fluentia:install-app', triggerAppInstall);

  // Fechar modais clicando fora
  ['ai-modal', 'tutor-modal', 'cert-modal', 'install-modal'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      if (e.target.id === id) e.currentTarget.hidden = true;
    });
  });

  // Atalho Esc para fechar modais informativos
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ['ai-modal', 'tutor-modal', 'cert-modal', 'install-modal'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && !el.hidden) el.hidden = true;
      });
    }
  });
}

// Saída suave da tela de loading: desvanece por cima da tela seguinte.
function hideBootScreen() {
  window.__fluentiaBootReady = true;
  const boot = document.getElementById('boot-screen');
  if (!boot || boot.hidden) return;
  boot.classList.add('is-leaving');
  setTimeout(() => { boot.hidden = true; boot.classList.remove('is-leaving'); }, 340);
}

function showAuthScreen() {
  hideBootScreen();
  document.getElementById('auth-screen').hidden = false;
  document.getElementById('app-shell').hidden = true;
  const stepVerify = document.getElementById('otp-step-verify');
  const sendBtn = document.getElementById('otp-send-btn');
  const haveCodeBtn = document.getElementById('otp-have-code-btn');
  const otpFb = document.getElementById('otp-feedback');
  const otpCode = document.getElementById('otp-code');
  if (stepVerify) stepVerify.hidden = true;
  if (sendBtn) {
    sendBtn.hidden = false;
    sendBtn.disabled = false;
    sendBtn.textContent = 'Enviar código no e-mail';
  }
  if (haveCodeBtn) haveCodeBtn.hidden = false;
  if (otpFb) otpFb.hidden = true;
  if (otpCode) otpCode.value = '';
}

function openOnboardingModal() {
  const modal = document.getElementById('onboarding-modal');
  const body = document.getElementById('onboarding-modal-body');
  if (!modal || !body) return;

  let step = 1;
  let pickedLang = getState().activeLanguage || 'en';
  let pickedMinutes = getState().dailyMinutes || 15;
  let pickedTutor = getState().tutorStyleChosen ? getState().activeTutor : 'maya';

  const finish = (openPlacement = false) => {
    setActiveLanguage(pickedLang);
    const plan = STUDY_PLANS.find((p) => p.minutes === pickedMinutes) || STUDY_PLANS[2];
    setDailyPlan(plan.minutes, plan.dailyXp);
    updateSettings({ onboardingDone: true, activeTutor: pickedTutor, tutorStyleChosen: true });
    modal.hidden = true;
    renderCurrentView();
    if (openPlacement) {
      openPlacementModal({ showToast, onDone: renderCurrentView });
    } else {
      showToast(`Tudo pronto! Bora evoluir no ${pickedLang === 'es' ? 'Espanhol' : 'Inglês'}!`, 'ok');
    }
  };

  const renderStep = () => {
    const pct = Math.round((step / 4) * 100);
    if (step === 1) {
      body.innerHTML = `
        <div class="onboard-wrap">
          <div class="onboard-top">
            <span class="tag tag-green">Passo 1 de 4</span>
            <button class="btn-ghost-sm" id="ob-skip" type="button">Pular</button>
          </div>
          <div class="player-progress"><div class="player-progress-fill" style="width:${pct}%"></div></div>
          <h2>Qual idioma você quer destravar primeiro?</h2>
          <p class="muted">Você pode alternar entre Inglês e Espanhol a qualquer momento na barra superior.</p>
          <div class="onboard-grid">
            <button class="onboard-choice ${pickedLang === 'en' ? 'active' : ''}" data-ob-lang="en" type="button">
              <span class="cs-code">EN</span>
              <strong>Inglês</strong>
              <span class="muted">${getTotalCourseStats('en').lessonsCount} lições · ${getTotalCourseStats('en').exercisesCount} exercícios</span>
            </button>
            <button class="onboard-choice ${pickedLang === 'es' ? 'active' : ''}" data-ob-lang="es" type="button">
              <span class="cs-code">ES</span>
              <strong>Espanhol</strong>
              <span class="muted">${getTotalCourseStats('es').lessonsCount} lições · ${getTotalCourseStats('es').exercisesCount} exercícios</span>
            </button>
          </div>
          <div class="modal-actions">
            <button class="btn btn-primary" id="ob-next" type="button">Continuar →</button>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-ob-lang]').forEach((b) => {
        b.addEventListener('click', () => {
          pickedLang = b.dataset.obLang;
          renderStep();
        });
      });
    } else if (step === 2) {
      body.innerHTML = `
        <div class="onboard-wrap">
          <div class="onboard-top">
            <span class="tag tag-blue">Passo 2 de 4</span>
            <button class="btn-ghost-sm" id="ob-skip" type="button">Pular</button>
          </div>
          <div class="player-progress"><div class="player-progress-fill" style="width:${pct}%"></div></div>
          <h2>Quanto tempo por dia cabe na sua rotina?</h2>
          <p class="muted">Constância vence intensidade — você pode ajustar depois quando quiser.</p>
          <div class="onboard-plans">
            ${STUDY_PLANS.map(
              (p) => `
              <button class="onboard-plan ${pickedMinutes === p.minutes ? 'active' : ''}" data-ob-min="${p.minutes}" type="button">
                <div class="ob-plan-head">
                  <div class="ob-plan-title">
                    <strong>${p.label}/dia</strong>
                    <span class="tag ${p.minutes === 15 ? 'tag-green' : ''}">${escapeHtml(p.tag)}</span>
                  </div>
                  <span class="ob-plan-xp">${p.dailyXp} XP/dia</span>
                </div>
                <span class="ob-plan-desc muted">${escapeHtml(p.desc)}</span>
              </button>`
            ).join('')}
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" id="ob-back" type="button">← Voltar</button>
            <button class="btn btn-primary" id="ob-next" type="button">Continuar →</button>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-ob-min]').forEach((b) => {
        b.addEventListener('click', () => {
          pickedMinutes = Number(b.dataset.obMin);
          renderStep();
        });
      });
    } else if (step === 3) {
      body.innerHTML = `
        <div class="onboard-wrap">
          <div class="onboard-top">
            <span class="tag tag-green">Passo 3 de 4</span>
            <button class="btn-ghost-sm" id="ob-skip" type="button">Pular</button>
          </div>
          <div class="player-progress"><div class="player-progress-fill" style="width:100%"></div></div>
          <h2>Como prefere começar sua trilha?</h2>
          <p class="muted">Faça um nivelamento rápido de 5 perguntas ou comece direto do básico sem pressão.</p>
          <div class="onboard-grid">
            <button class="onboard-choice active" id="ob-start-placement" type="button">
              <span class="ob-emoji">🧭</span>
              <strong>Teste de Nivelamento</strong>
              <span class="muted">12 perguntas com áudio · ~3 min</span>
            </button>
            <button class="onboard-choice" id="ob-start-zero" type="button">
              <span class="ob-emoji">🌱</span>
              <strong>Começar do Iniciante</strong>
              <span class="muted">Ir direto para a 1ª aula</span>
            </button>
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" id="ob-back" type="button">← Voltar</button>
            <button class="btn btn-primary" id="ob-next" type="button">Continuar →</button>
          </div>
        </div>
      `;
      body.querySelector('#ob-start-placement')?.addEventListener('click', () => finish(true));
      body.querySelector('#ob-start-zero')?.addEventListener('click', () => finish(false));
    } else {
      body.innerHTML = `
        <div class="onboard-wrap">
          <div class="onboard-top">
            <span class="tag tag-green">Passo 4 de 4</span>
            <button class="btn-ghost-sm" id="ob-skip" type="button">Pular</button>
          </div>
          <div class="player-progress"><div class="player-progress-fill" style="width:100%"></div></div>
          <h2>Qual estilo de tutor combina com você?</h2>
          <p class="muted">Você pode trocar quando quiser. O Dante é direto e sem filtro — só entra se você escolher.</p>
          <div class="onboard-grid onboard-tutor-grid">
            <button class="onboard-choice ${pickedTutor === 'maya' ? 'active' : ''}" data-ob-tutor="maya" type="button">
              <span class="cs-code">M</span><strong>Acolhedora</strong>
              <span class="muted">Maya explica com calma e reforça sua confiança.</span>
            </button>
            <button class="onboard-choice ${pickedTutor === 'marcus' ? 'active' : ''}" data-ob-tutor="marcus" type="button">
              <span class="cs-code">M</span><strong>Direto ao ponto</strong>
              <span class="muted">Marcus foca em precisão, trabalho e carreira.</span>
            </button>
            <button class="onboard-choice ${pickedTutor === 'oddi' ? 'active' : ''}" data-ob-tutor="oddi" type="button">
              <span class="cs-code">D</span><strong>Dante sem filtro</strong>
              <span class="muted">Corrige seus vícios sem passar pano, com bronca bem-humorada.</span>
            </button>
            <button class="onboard-choice ${pickedTutor === 'jake' ? 'active' : ''}" data-ob-tutor="jake" type="button">
              <span class="cs-code">J</span><strong>Descontraído</strong>
              <span class="muted">Jake mostra como a língua soa na vida real.</span>
            </button>
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" id="ob-back" type="button">← Voltar</button>
            <button class="btn btn-primary" id="ob-finish" type="button">Começar</button>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-ob-tutor]').forEach((b) => {
        b.addEventListener('click', () => { pickedTutor = b.dataset.obTutor; renderStep(); });
      });
      body.querySelector('#ob-finish')?.addEventListener('click', () => finish(false));
    }

    body.querySelector('#ob-skip')?.addEventListener('click', () => finish(false));
    body.querySelector('#ob-back')?.addEventListener('click', () => {
      step = Math.max(1, step - 1);
      renderStep();
    });
    body.querySelector('#ob-next')?.addEventListener('click', () => {
      step = Math.min(4, step + 1);
      renderStep();
    });
  };

  modal.hidden = false;
  renderStep();
}

function applyHashDeepLink() {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'social' || hash === 'progress') {
    setProfileSection(hash);
    activeTab = 'profile';
  } else if (hash === 'perfil' || hash === 'profile') {
    activeTab = 'profile';
  }
}

function showAppShell() {
  applyHashDeepLink();
  hideBootScreen();
  document.getElementById('auth-screen').hidden = true;
  document.getElementById('app-shell').hidden = false;
  syncHud();
  renderCurrentView();
  if (!getState().onboardingDone) {
    openOnboardingModal();
  }
  if (!currentUser?.isSandbox) syncLeaderboardEntry(getState()).catch(() => {});
  const params = new URLSearchParams(window.location.search);
  const buddyInvite = params.get('buddy');
  if (!currentUser?.isSandbox && buddyInvite && /^FLU-[A-Z0-9]{4,10}$/i.test(buddyInvite.trim())) {
    const cleanCode = buddyInvite.trim().toUpperCase();
    if (cleanCode !== getState().buddyCode) {
      lookupBuddyByCode(cleanCode, getState())
        .then((partner) => {
          setBuddyPartner(partner);
          syncBuddyProfile(getState()).catch(() => {});
          showToast(`🤝 Dupla conectada com ${partner.name}!`, 'ok');
          params.delete('buddy');
          const nextQs = params.toString();
          window.history.replaceState({}, '', `${window.location.pathname}${nextQs ? `?${nextQs}` : ''}`);
        })
        .catch(() => {});
    }
  }
}

async function enterAuthenticatedSession(user, { migrateGuest = false, skipCloud = false } = {}) {
  setGuestSessionFlag(false);
  saveLastUser(user);
  currentUser = user;
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const serverState = skipCloud || isOffline ? null : await loadCloudProgress(user?.id);
  const { migrated } = initUserSession(user, serverState, { migrateGuest }) || {};
  showAppShell();
  if (migrated) {
    showToast('Seu progresso do teste foi salvo na sua nova conta!', 'ok');
  }
}

function wireAuthEvents() {
  const emailInput = document.getElementById('otp-email');
  const nameInput = document.getElementById('otp-name');
  const codeInput = document.getElementById('otp-code');
  const sendBtn = document.getElementById('otp-send-btn');
  const resendBtn = document.getElementById('otp-resend-btn');
  const haveCodeBtn = document.getElementById('otp-have-code-btn');
  const stepVerify = document.getElementById('otp-step-verify');
  const fb = document.getElementById('otp-feedback');
  const verifyBtn = document.getElementById('otp-verify-btn');

  document.getElementById('btn-hero-start')?.addEventListener('click', () => {
    const card = document.getElementById('auth-card');
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => emailInput?.focus(), 180);
  });

  document.getElementById('btn-guest-signup')?.addEventListener('click', () => {
    stopLiveVoiceSession();
    showAuthScreen();
    setTimeout(() => emailInput?.focus(), 120);
  });

  const handleSendOtpCode = async (triggerBtn) => {
    const email = emailInput?.value.trim() || '';
    const name = nameInput?.value.trim() || '';
    if (fb) fb.hidden = true;

    if (!email || !emailInput?.checkValidity()) {
      if (fb) {
        fb.hidden = false;
        fb.className = 'form-feedback err';
        fb.textContent = 'Informe um endereço de e-mail válido.';
      }
      emailInput?.focus();
      return;
    }

    const originalLabel = triggerBtn?.textContent || '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = 'Enviando código...';
    }
    try {
      await authSendEmailCode(email, { name });
      if (stepVerify) stepVerify.hidden = false;
      if (sendBtn) sendBtn.hidden = true;
      if (haveCodeBtn) haveCodeBtn.hidden = true;
      if (fb) {
        fb.hidden = false;
        fb.className = 'form-feedback ok';
        fb.textContent = `Código enviado para ${email}! Confira sua caixa de entrada ou spam e digite os dígitos abaixo.`;
      }
      codeInput?.focus();
    } catch (err) {
      if (fb) {
        fb.hidden = false;
        fb.className = 'form-feedback err';
        fb.textContent = err.message || 'Não foi possível enviar o código.';
      }
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.textContent = triggerBtn === resendBtn ? 'Não chegou? Reenviar código' : originalLabel || 'Enviar código no e-mail';
      }
    }
  };

  sendBtn?.addEventListener('click', () => handleSendOtpCode(sendBtn));
  resendBtn?.addEventListener('click', () => handleSendOtpCode(resendBtn));

  haveCodeBtn?.addEventListener('click', () => {
    if (stepVerify) stepVerify.hidden = false;
    if (sendBtn) sendBtn.hidden = true;
    if (haveCodeBtn) haveCodeBtn.hidden = true;
    if (fb) fb.hidden = true;
    if (!emailInput?.value.trim()) emailInput?.focus();
    else codeInput?.focus();
  });

  document.getElementById('otp-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (stepVerify?.hidden) {
      await handleSendOtpCode(sendBtn);
      return;
    }

    const email = emailInput?.value.trim() || '';
    const name = nameInput?.value.trim() || '';
    const code = (codeInput?.value || '').replace(/\D/g, '');
    if (fb) fb.hidden = true;

    if (!email || !emailInput?.checkValidity()) {
      if (fb) {
        fb.hidden = false;
        fb.className = 'form-feedback err';
        fb.textContent = 'Informe um endereço de e-mail válido.';
      }
      emailInput?.focus();
      return;
    }
    if (code.length < 6 || code.length > 8) {
      if (fb) {
        fb.hidden = false;
        fb.className = 'form-feedback err';
        fb.textContent = 'Digite os 6 a 8 dígitos do código recebido no e-mail.';
      }
      codeInput?.focus();
      return;
    }

    if (verifyBtn) {
      verifyBtn.disabled = true;
      verifyBtn.textContent = 'Verificando...';
    }
    try {
      const data = await authVerifyEmailCode(email, code, { name });
      await enterAuthenticatedSession(data.user, { migrateGuest: true });
      showToast(`Bem-vindo, ${data.user.name.split(' ')[0]}!`, 'ok');
    } catch (err) {
      if (fb) {
        fb.hidden = false;
        fb.className = 'form-feedback err';
        fb.textContent = err.message || 'Código inválido ou expirado.';
      }
    } finally {
      if (verifyBtn) {
        verifyBtn.disabled = false;
        verifyBtn.textContent = 'Confirmar código e entrar →';
      }
    }
  });

  document.getElementById('btn-guest-mode')?.addEventListener('click', () => {
    enterGuestSession({ silent: false });
  });

  document.getElementById('btn-sandbox-mode')?.addEventListener('click', enterSandboxSession);
  document.getElementById('btn-sandbox-reset')?.addEventListener('click', () => {
    clearSandboxState();
    enterSandboxSession();
    showToast('Teste resetado. Começando do zero, sem tocar em conta real.', 'ok');
  });
  document.getElementById('btn-sandbox-exit')?.addEventListener('click', () => {
    stopLiveVoiceSession();
    clearSandboxState();
    currentUser = null;
    clearSessionState();
    showAuthScreen();
    showToast('Teste apagado. Sua conta e seu progresso real não foram tocados.');
  });

  document.getElementById('btn-logout').addEventListener('click', async () => {
    stopLiveVoiceSession();
    setGuestSessionFlag(false);
    clearLastUser();
    await authLogout();
    currentUser = null;
    clearSessionState();
    if (codeInput) codeInput.value = '';
    showAuthScreen();
    showToast('Você saiu da sua conta.');
  });
}

async function bootstrap() {
  try {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      // Link limpo sempre na versão nova: checa atualização do service
      // worker a cada abertura (sem cache HTTP) e, quando uma versão nova
      // assume, recarrega uma única vez — progresso e sessão ficam salvos.
      let swReloading = false;
      const reloadOnceForUpdate = () => {
        if (swReloading) return;
        try {
          const guard = sessionStorage.getItem('fluentia_sw_reload_at');
          if (guard && Date.now() - Number(guard) < 60000) return;
          sessionStorage.setItem('fluentia_sw_reload_at', String(Date.now()));
        } catch (e) { /* sem sessionStorage, segue com a trava em memória */ }
        swReloading = true;
        window.location.reload();
      };
      const hadController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController) reloadOnceForUpdate();
      });
      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then((registration) => {
          registration.update().catch(() => {});
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
              registration.update().catch(() => {});
            }
          });
        })
        .catch(() => {});
    }
    const updateOfflineBanner = (online) => {
      const el = document.getElementById('offline-banner');
      if (el) el.hidden = online;
    };
    updateOfflineBanner(isOnline());
    subscribeOnlineStatus(updateOfflineBanner);
    document.addEventListener('fluentia:open-practice', (e) => {
      const lesson = e?.detail?.lesson;
      if (lesson) {
        openLessonPlayer(lesson, { showToast, onFinish: () => renderCurrentView() });
      }
    });
    subscribe(syncHud);
    subscribeVoiceStatus(() => {
      const modal = document.getElementById('ai-modal');
      if (modal && !modal.hidden) {
        const note = document.getElementById('voice-active-note');
        if (note) note.textContent = getActiveVoiceSummary(getState().accent || 'en-US');
      }
    });
    subscribeBrowserVoices(() => {
      const modal = document.getElementById('ai-modal');
      if (modal && !modal.hidden) {
        populateBrowserVoiceOptions();
        refreshVoiceNoteFromModal();
      }
    });
    syncHud();
    wireGlobalEvents();
    wireAuthEvents();
    syncInstallUi();

    const bootParams = new URLSearchParams(window.location.search);
    if (bootParams.get('sandbox') === '1') {
      enterSandboxSession();
      return;
    }

    let authResult = { user: null, offline: true };
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      try {
        let authTimer = null;
        authResult = await Promise.race([
          authGetCurrentUser(),
          new Promise((resolve) => {
            authTimer = setTimeout(() => resolve({ user: null, offline: true }), 3000);
          }),
        ]).finally(() => {
          if (authTimer) clearTimeout(authTimer);
        });
      } catch {
        authResult = { user: null, offline: true };
      }
    }

    if (authResult?.user) {
      setGuestSessionFlag(false);
      await enterAuthenticatedSession(authResult.user, { migrateGuest: isGuestSessionActive() });
      return;
    }
    if (authResult?.offline) {
      const cachedUser = loadLastUser();
      if (cachedUser) {
        await enterAuthenticatedSession(cachedUser, { migrateGuest: false, skipCloud: true });
        return;
      }
    } else {
      clearLastUser();
    }

    if (isGuestSessionActive()) {
      enterGuestSession({ silent: true });
      return;
    }
    showAuthScreen();
  } catch (err) {
    console.error('[FluentIA boot]', err);
    showAuthScreen();
  }
}

bootstrap();
