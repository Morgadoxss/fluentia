/**
 * Ponto de entrada principal do FluentIA.
 * Gerencia navegação, HUD superior, tema, seletor de tutor/Oddi,
 * modal opcional Gemini e modais globais.
 */

import { LANGUAGES, STUDY_PLANS, getLevels, getTotalCourseStats } from './data/curriculum.js?v=20261222f';
import { TUTORS, getTutor } from './data/tutors.js?v=20261222f';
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
} from './services/storage.js?v=20261222f';
import {
  authGetCurrentUser,
  authLogin,
  authRegister,
  authLogout,
  authSendEmailCode,
  authVerifyEmailCode,
  loadCloudProgress,
  aiTestGeminiKey,
} from './services/supabaseClient.js?v=20261222f';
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
} from './services/speech.js?v=20261222f';
import { GEMINI_LIVE_VOICES } from './services/geminiLiveClient.js?v=20261222f';
import { renderTrailView, openLessonPlayer } from './views/trailView.js?v=20261222f';
import { renderChatView, setChatMode, stopLiveVoiceSession } from './views/chatView.js?v=20261222f';
import { renderPronunciationView } from './views/pronunciationView.js?v=20261222f';
import { renderReviewView } from './views/reviewView.js?v=20261222f';
import { renderCommunityView, setCommunitySubtab } from './views/communityView.js?v=20261222f';
import { renderProgressView, openPlacementModal } from './views/progressView.js?v=20261222f';
import { isOnline, subscribeOnlineStatus } from './services/offlineManager.js?v=20261222f';
import { syncLeaderboardEntry, lookupBuddyByCode, syncBuddyProfile } from './services/socialService.js?v=20261222f';
import { iconSvg } from './utils/icons.js?v=20261222f';

const GUEST_SESSION_KEY = 'fluentia_guest_active_v1';
let activeTab = 'trail';
let currentUser = null;
const viewRoot = document.getElementById('view-root');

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
  activeTab = tab;
  if (tab === 'social' && opts?.subtab) {
    setCommunitySubtab(opts.subtab);
  }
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
  const ctx = { showToast, navigate };
  if (activeTab === 'trail') renderTrailView(viewRoot, ctx);
  else if (activeTab === 'chat') renderChatView(viewRoot, ctx);
  else if (activeTab === 'pronunciation') renderPronunciationView(viewRoot, ctx);
  else if (activeTab === 'review') renderReviewView(viewRoot, ctx);
  else if (activeTab === 'social') renderCommunityView(viewRoot, ctx);
  else if (activeTab === 'progress') renderProgressView(viewRoot, ctx);
}

function syncHud() {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const activeTheme = state.theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', activeTheme);

  // Idioma ativo
  document.querySelectorAll('[data-switch-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.switchLang === lang);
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
    tutor.id === 'oddi' ? `Oddi · ${state.oddiIntensity === 'leve' ? 'Leve' : 'Sem Filtro'}` : tutor.name;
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
        btn.dataset.modalOddi === 'raiz' ? '🔥 Oddi Raiz ativado!' : '😅 Oddi Leve ativado!',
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

  document.querySelectorAll('[data-switch-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLang = btn.dataset.switchLang;
      if (getState().activeLanguage === nextLang) return;
      stopLiveVoiceSession();
      setActiveLanguage(nextLang);
      const langObj = LANGUAGES.find((l) => l.id === nextLang);
      showToast(`Idioma alterado para ${langObj ? `${langObj.flag} ${langObj.name}` : nextLang}!`, 'ok');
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
    const next = getState().theme === 'light' ? 'dark' : 'light';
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
  const boot = document.getElementById('boot-screen');
  if (boot) boot.hidden = true;
  document.getElementById('auth-screen').hidden = false;
  document.getElementById('app-shell').hidden = true;
  switchAuthTab(tab);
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
                <strong>${p.label}/dia</strong>
                <span class="tag ${p.minutes === 15 ? 'tag-green' : ''}">${escapeHtml(p.tag)}</span>
                <small class="muted">${p.dailyXp} XP · ${escapeHtml(p.desc)}</small>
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
          <p class="muted">Você pode trocar quando quiser. O Oddi é direto e sem filtro — só entra se você escolher.</p>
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
              <span class="cs-code">O</span><strong>Oddi sem filtro</strong>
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

function showAppShell() {
  const boot = document.getElementById('boot-screen');
  if (boot) boot.hidden = true;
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

function switchAuthTab(tab) {
  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    const isAct = btn.dataset.authTab === tab;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', String(isAct));
  });
  document.getElementById('login-form').hidden = tab !== 'login';
  document.getElementById('register-form').hidden = tab !== 'register';
  const otpForm = document.getElementById('otp-form');
  if (otpForm) otpForm.hidden = true;
  document.getElementById('login-feedback').hidden = true;
  document.getElementById('register-feedback').hidden = true;
  const otpFb = document.getElementById('otp-feedback');
  if (otpFb) otpFb.hidden = true;
}

async function enterAuthenticatedSession(user, { migrateGuest = false } = {}) {
  setGuestSessionFlag(false);
  currentUser = user;
  const serverState = await loadCloudProgress(user?.id);
  const { migrated } = initUserSession(user, serverState, { migrateGuest }) || {};
  showAppShell();
  if (migrated) {
    showToast('Seu progresso do teste foi salvo na sua nova conta!', 'ok');
  }
}

function wireAuthEvents() {
  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab));
  });

  document.getElementById('btn-hero-start')?.addEventListener('click', () => {
    switchAuthTab('register');
    const card = document.getElementById('auth-card');
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => document.getElementById('reg-name')?.focus(), 180);
  });

  document.getElementById('btn-switch-login')?.addEventListener('click', () => {
    switchAuthTab('login');
  });

  document.getElementById('btn-guest-signup')?.addEventListener('click', () => {
    stopLiveVoiceSession();
    showAuthScreen('register');
    setTimeout(() => document.getElementById('reg-name')?.focus(), 120);
  });

  document.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePass);
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? 'Ver' : 'Ocultar';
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
      const data = await authLogin(email, password);
      await enterAuthenticatedSession(data.user, { migrateGuest: true });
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
      const data = await authRegister(name, email, password);
      if (data.needsEmailConfirm) {
        fb.hidden = false;
        fb.className = 'form-feedback ok';
        fb.textContent = 'Conta criada! Confirme seu e-mail e entre neste navegador — seu progresso do teste local será migrado automaticamente.';
        return;
      }
      fb.className = 'form-feedback err';
      await enterAuthenticatedSession(data.user, { migrateGuest: true });
      showToast(`Conta criada! Bora evoluir, ${data.user.name.split(' ')[0]}!`, 'ok');
    } catch (err) {
      fb.hidden = false;
      fb.className = 'form-feedback err';
      fb.textContent = err.message || 'Erro ao conectar.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Criar conta e salvar meu progresso';
    }
  });

  document.getElementById('btn-open-otp')?.addEventListener('click', () => {
    document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
    });
    document.getElementById('login-form').hidden = true;
    document.getElementById('register-form').hidden = true;
    document.getElementById('otp-form').hidden = false;
    const loginEmail = document.getElementById('login-email').value.trim();
    if (loginEmail) document.getElementById('otp-email').value = loginEmail;
    document.getElementById('otp-step-verify').hidden = true;
    document.getElementById('otp-feedback').hidden = true;
    document.getElementById('otp-code').value = '';
    document.getElementById('otp-new-password').value = '';
  });

  document.getElementById('btn-back-login')?.addEventListener('click', () => {
    switchAuthTab('login');
  });

  document.getElementById('otp-send-btn')?.addEventListener('click', async () => {
    const emailInput = document.getElementById('otp-email');
    const email = emailInput.value.trim();
    const fb = document.getElementById('otp-feedback');
    const btn = document.getElementById('otp-send-btn');
    fb.hidden = true;

    if (!email || !emailInput.checkValidity()) {
      fb.hidden = false;
      fb.className = 'form-feedback err';
      fb.textContent = 'Informe um endereço de e-mail válido.';
      emailInput.focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Enviando código...';
    try {
      await authSendEmailCode(email);
      document.getElementById('otp-step-verify').hidden = false;
      fb.hidden = false;
      fb.className = 'form-feedback ok';
      fb.textContent = `Código enviado para ${email}! Confira sua caixa de entrada ou spam e digite os dígitos abaixo.`;
      document.getElementById('otp-code').focus();
    } catch (err) {
      fb.hidden = false;
      fb.className = 'form-feedback err';
      fb.textContent = err.message || 'Não foi possível enviar o código.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Reenviar código para meu e-mail';
    }
  });

  document.getElementById('otp-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('otp-email').value.trim();
    const code = document.getElementById('otp-code').value.replace(/\D/g, '');
    const newPassword = document.getElementById('otp-new-password').value;
    const fb = document.getElementById('otp-feedback');
    const btn = document.getElementById('otp-verify-btn');
    fb.hidden = true;

    if (code.length < 6 || code.length > 8) {
      fb.hidden = false;
      fb.className = 'form-feedback err';
      fb.textContent = 'Digite os 6 a 8 dígitos do código recebido no e-mail.';
      document.getElementById('otp-code').focus();
      return;
    }
    if (newPassword.trim().length > 0 && newPassword.trim().length < 8) {
      fb.hidden = false;
      fb.className = 'form-feedback err';
      fb.textContent = 'A nova senha precisa ter pelo menos 8 caracteres.';
      document.getElementById('otp-new-password').focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Verificando...';
    try {
      const data = await authVerifyEmailCode(email, code, newPassword);
      await enterAuthenticatedSession(data.user, { migrateGuest: true });
      showToast(
        data.passwordUpdated
          ? 'Senha atualizada e login realizado!'
          : 'Login realizado com código!',
        'ok'
      );
    } catch (err) {
      fb.hidden = false;
      fb.className = 'form-feedback err';
      fb.textContent = err.message || 'Código inválido ou expirado.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Confirmar código e entrar →';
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
    showAuthScreen('register');
    showToast('Teste apagado. Sua conta e seu progresso real não foram tocados.');
  });

  document.getElementById('btn-logout').addEventListener('click', async () => {
    stopLiveVoiceSession();
    setGuestSessionFlag(false);
    await authLogout();
    currentUser = null;
    clearSessionState();
    document.getElementById('login-password').value = '';
    showAuthScreen('register');
    showToast('Você saiu da sua conta.');
  });
}

async function bootstrap() {
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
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

  const bootParams = new URLSearchParams(window.location.search);
  if (bootParams.get('sandbox') === '1') {
    enterSandboxSession();
    return;
  }
  try {
    const { user } = await authGetCurrentUser();
    if (user) {
      await enterAuthenticatedSession(user, { migrateGuest: isGuestSessionActive() });
      return;
    }
  } catch {
    // continua para tela de login
  }
  if (isGuestSessionActive()) {
    enterGuestSession({ silent: true });
    return;
  }
  showAuthScreen('register');
}

bootstrap();
