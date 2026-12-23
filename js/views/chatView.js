/**
 * View: Conversação & Fala com IA (com Modo Dante, 8 cenários, correção instantânea,
 * sugestão nativa, microfone e tradução sob demanda).
 */

import { getScenarios } from '../data/scenarios.js?v=20261222m';
import { TUTORS, getTutor } from '../data/tutors.js?v=20261222m';
import { getLevelMeta } from '../data/curriculum.js?v=20261222m';
import {
  getState,
  updateSettings,
  updateGeminiConfig,
  addXp,
  appendChatTurn,
  clearScenarioChat,
  logMistake,
  saveCustomScenario,
  deleteCustomScenario,
  isExplorationLevel,
  fixMojibakeText,
} from '../services/storage.js?v=20261222o';
import {
  escapeHtml,
  speakText,
  stopSpeaking,
  startListening,
  isSpeechRecognitionSupported,
} from '../services/speech.js?v=20261222m';
import { aiChatTurn, aiGenerateCustomScenario } from '../services/supabaseClient.js?v=20261223a';
import {
  GeminiLiveSession,
  GEMINI_LIVE_VOICES,
  buildLiveCoachInstruction,
} from '../services/geminiLiveClient.js?v=20261222m';
import { iconSvg, langBadge } from '../utils/icons.js?v=20261222m';

let chatMode = 'live'; // 'live' (voz ao vivo, 1 clique) | 'text' (Chat texto)
let activeScenarioId = ''; // '' -> resolve automaticamente para Conversa Direta Livre ('free' / 'es-free')
let openTranslations = new Set();
let isSending = false;
let activeRecorder = null;
let lastSuggestions = null;
let callMode = false;
let callListenTimer = null;
let showCustomForm = false;
let showOptionsDrawer = false;
let showLiveConfig = false;
let micLangMode = 'pt'; // 'pt' | 'target' — padrão PT-BR facilita falar português ou "não entendi" de primeira!

let liveSpeechPace = (() => {
  try {
    const saved = localStorage.getItem('fluentia_speech_pace');
    return ['slow', 'normal', 'fast'].includes(saved) ? saved : 'normal';
  } catch {
    return 'normal';
  }
})();

function saveSpeechPace(nextPace) {
  liveSpeechPace = ['slow', 'normal', 'fast'].includes(nextPace) ? nextPace : 'normal';
  try {
    localStorage.setItem('fluentia_speech_pace', liveSpeechPace);
  } catch {
    // ignore
  }
}

// Estado do estúdio de voz ao vivo (bidirecional)
let liveSession = null;
let liveState = 'idle'; // 'idle' | 'connecting' | 'listening' | 'speaking' | 'muted' | 'error'
let liveFocusMode = 'balanced'; // 'balanced' | 'strict' | 'fluent'
let liveScenarioId = 'free';
let liveTranscript = []; // { id, role: 'user' | 'ai', text }
let liveInterimUser = '';
let liveErrorMsg = '';
let liveStartedAt = 0;
let liveTimerInterval = null;
let liveMuted = false;
let liveAiTurnOpen = false;
let liveUserTurns = 0;
let liveAwardedXp = false;
let liveActiveRoot = null;
let liveActiveToast = null;

export function setChatMode(mode) {
  if (mode === 'live' || mode === 'text') {
    chatMode = mode;
  }
}

export function stopLiveVoiceSession({ quiet = false } = {}) {
  if (liveTimerInterval) {
    clearInterval(liveTimerInterval);
    liveTimerInterval = null;
  }
  const hadTurns = liveUserTurns;
  const shouldReward = !liveAwardedXp && hadTurns >= 2;
  const session = liveSession;
  liveSession = null;
  liveMuted = false;
  liveAiTurnOpen = false;
  liveInterimUser = '';
  liveStartedAt = 0;
  if (session) {
    session.stop();
  }
  liveState = 'idle';
  if (shouldReward) {
    liveAwardedXp = true;
    try {
      const gained = isExplorationLevel(getState().activeLevel) ? 0 : addXp(10, { speaking: 2, listening: 1 });
      if (!quiet && liveActiveToast) {
        liveActiveToast(`+${gained} XP pela prática de voz (${hadTurns} falas).`, 'ok');
      }
    } catch {
      // ignore
    }
  }
}

function formatCallDuration(startedAt) {
  if (!startedAt) return '00:00';
  const secs = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function liveStatusCopy(state) {
  switch (state) {
    case 'connecting':
      return { title: 'Conectando chamada de voz...', hint: 'Liberando microfone e áudio em tempo real.' };
    case 'listening':
      return { title: 'Ouvindo você', hint: 'Fale naturalmente — você pode interromper o tutor quando quiser.' };
    case 'speaking':
      return { title: 'Tutor falando', hint: 'Fale a qualquer momento para interromper.' };
    case 'muted':
      return { title: 'Microfone silenciado', hint: 'Reative o microfone para continuar a conversa.' };
    case 'error':
      return { title: 'Ligação interrompida', hint: liveErrorMsg || 'Verifique sua chave e conexão.' };
    default:
      return { title: 'Pronto para conversar ao vivo', hint: 'Conversa por voz em tempo real com correção na hora.' };
  }
}

function updateLiveOrbVisual(mic = 0, ai = 0) {
  const orb = document.getElementById('live-orb');
  if (!orb) return;
  const energy = liveState === 'speaking' ? ai : liveState === 'listening' ? mic : 0;
  const scale = (1 + energy * 0.28).toFixed(3);
  const glow = (0.28 + energy * 0.65).toFixed(3);
  orb.style.setProperty('--orb-scale', scale);
  orb.style.setProperty('--orb-glow', glow);
}

function renderLiveStatusDom() {
  const stage = document.getElementById('live-orb-stage');
  const titleEl = document.getElementById('live-status-text');
  const hintEl = document.getElementById('live-status-hint');
  const errEl = document.getElementById('live-error-box');
  const timerEl = document.getElementById('live-timer');
  const muteBtn = document.getElementById('live-btn-mute');
  const intBtn = document.getElementById('live-btn-interrupt');
  const startBtn = document.getElementById('live-btn-start');
  const slowBtn = document.getElementById('live-btn-slow');
  const stopBtn = document.getElementById('live-btn-stop');
  const configCard = document.getElementById('live-config-card');
  const transcriptCard = document.getElementById('live-transcript-card');
  const studioGrid = document.getElementById('live-studio-grid');
  const sidePanel = document.getElementById('live-side-panel');
  const toggleCfgBtn = document.getElementById('live-toggle-config');
  const paceLabel = document.getElementById('live-transcript-badge');
  const nudgeForm = document.getElementById('live-nudge-form');
  const nudgeInput = document.getElementById('live-nudge-input');
  const nudgeBtn = document.getElementById('live-nudge-btn');

  const copy = liveStatusCopy(liveState);
  const isLiveConnected = Boolean(liveSession) && ['listening', 'speaking', 'muted'].includes(liveState);
  const isConnecting = Boolean(liveSession) && liveState === 'connecting';
  const isActive = isLiveConnected || isConnecting;
  const hasKey = Boolean(getState().geminiConfig?.apiKey);
  const showConfigCard = !isActive && showLiveConfig;
  const showTranscriptCard = isActive || liveTranscript.length > 0;
  const hasSidePanel = showConfigCard || showTranscriptCard;

  if (stage) stage.dataset.state = liveState;
  if (titleEl) titleEl.textContent = copy.title;
  if (hintEl) hintEl.textContent = copy.hint;
  if (errEl) {
    errEl.hidden = !liveErrorMsg;
    errEl.textContent = liveErrorMsg;
  }
  if (timerEl) {
    timerEl.hidden = !isActive;
    timerEl.textContent = formatCallDuration(liveStartedAt);
  }
  if (muteBtn) {
    muteBtn.hidden = !isLiveConnected;
    muteBtn.disabled = !isLiveConnected;
    muteBtn.textContent = liveMuted ? '🎙️ Ativar Mic' : '🔇 Mutar';
    muteBtn.classList.toggle('is-muted', liveMuted);
  }
  if (intBtn) {
    const canInterrupt = isLiveConnected && liveState === 'speaking';
    intBtn.hidden = !canInterrupt;
    intBtn.disabled = !canInterrupt;
  }
  if (stopBtn) {
    stopBtn.hidden = !isActive;
    stopBtn.textContent = isConnecting ? '⏹️ Cancelar' : '⏹️ Encerrar';
  }
  if (startBtn) startBtn.hidden = isActive || !hasKey;
  if (slowBtn) {
    slowBtn.hidden = !hasKey;
    slowBtn.textContent = liveSpeechPace === 'slow' ? '🐢 Devagar: ON' : '🐢 Falar Devagar';
    slowBtn.classList.toggle('is-slow-active', liveSpeechPace === 'slow');
  }
  if (toggleCfgBtn) {
    toggleCfgBtn.hidden = isActive;
    toggleCfgBtn.textContent = showLiveConfig ? '✕ Fechar Ajustes' : '⚙️ Ajustes';
  }
  if (configCard) configCard.hidden = !showConfigCard;
  if (transcriptCard) transcriptCard.hidden = !showTranscriptCard;
  if (sidePanel) sidePanel.hidden = !hasSidePanel;
  if (studioGrid) studioGrid.classList.toggle('is-focused', !hasSidePanel);
  if (paceLabel) paceLabel.textContent = liveSpeechPace === 'slow' ? '🐢 Ritmo devagar' : 'Texto limpo';
  if (nudgeForm) nudgeForm.hidden = !isLiveConnected;
  if (nudgeInput) nudgeInput.disabled = !isLiveConnected;
  if (nudgeBtn) nudgeBtn.disabled = !isLiveConnected;

  document.querySelectorAll('[data-live-lock]').forEach((el) => {
    el.disabled = isActive;
  });
}

function renderLiveTranscriptDom() {
  const box = document.getElementById('live-transcript-box');
  if (!box) return;
  if (liveTranscript.length === 0 && !liveInterimUser) {
    box.innerHTML = `<div class="live-transcript-empty muted">A legenda em tempo real da sua voz e do tutor aparece aqui durante a chamada.</div>`;
    return;
  }
  const items = liveTranscript
    .slice(-40)
    .map((m) => {
      if (m.role === 'ai') {
        return `
          <div class="live-msg ai">
            <span class="live-msg-who">Tutor</span>
            <div class="live-msg-text">${escapeHtml(fixMojibakeText(m.text))}</div>
          </div>`;
      }
      return `
        <div class="live-msg user">
          <span class="live-msg-who">Você</span>
          <div class="live-msg-text">${escapeHtml(fixMojibakeText(m.text))}</div>
        </div>`;
    })
    .join('');
  const interim = liveInterimUser
    ? `<div class="live-msg user is-interim"><span class="live-msg-who">Você (falando...)</span><div class="live-msg-text">${escapeHtml(liveInterimUser)}</div></div>`
    : '';
  box.innerHTML = items + interim;
  box.scrollTop = box.scrollHeight;
}

async function startLiveCall(root, showToast) {
  if (liveSession) return;
  const state = getState();
  const apiKey = String(state.geminiConfig?.apiKey || '').trim();
  if (!apiKey) {
    showToast('Adicione sua chave Google Gemini para iniciar a chamada ao vivo.', 'warn');
    document.getElementById('live-inline-key')?.focus();
    return;
  }

  liveActiveRoot = root;
  liveActiveToast = showToast;
  liveErrorMsg = '';
  liveMuted = false;
  liveAiTurnOpen = false;
  liveInterimUser = '';
  liveUserTurns = 0;
  liveAwardedXp = false;
  liveTranscript = [];
  liveState = 'connecting';
  liveStartedAt = Date.now();

  const lang = state.activeLanguage || 'en';
  const scenarios = getAllScenariosForLang(lang);
  const picked = liveScenarioId === 'free'
    ? { title: 'Conversa Livre', description: 'Prática espontânea do dia a dia' }
    : (scenarios.find((s) => s.id === liveScenarioId) || { title: 'Conversa Livre', description: 'Prática espontânea do dia a dia' });

  const systemInstruction = buildLiveCoachInstruction({
    lang,
    level: state.activeLevel || 'iniciante',
    tutorId: state.activeTutor || 'maya',
    oddiIntensity: state.oddiIntensity || 'raiz',
    scenarioTitle: picked.title,
    scenarioDescription: picked.description,
    focusMode: liveFocusMode,
    speechPace: liveSpeechPace,
  });

  const targetLangName = lang === 'es' ? 'espanhol' : 'inglês';
  const slowOpeningNote = liveSpeechPace === 'slow' ? ' Fale bem devagar e pausado desde a primeira frase.' : '';
  const openingPrompt =
    liveScenarioId === 'free'
      ? `Cumprimente o aluno brevemente em ${targetLangName} (1 ou 2 frases curtas), diga em 1 linha curta que você vai conversar naturalmente e só corrigir erros reais, e faça uma primeira pergunta leve.${slowOpeningNote}`
      : `Inicie o cenário "${picked.title}" falando naturalmente em ${targetLangName} (1 ou 2 frases curtas) com uma pergunta aberta para o aluno responder.${slowOpeningNote}`;

  const session = new GeminiLiveSession({
    apiKey,
    voiceName: state.geminiVoice || 'Sulafat',
    systemInstruction,
    lang,
    openingPrompt,
    onStateChange: (next) => {
      liveState = next;
      renderLiveStatusDom();
      if (next !== 'speaking' && next !== 'listening') updateLiveOrbVisual(0, 0);
    },
    onLevels: ({ mic, ai }) => {
      updateLiveOrbVisual(mic, ai);
    },
    onTranscript: (ev) => {
      if (ev.role === 'turnComplete') {
        liveAiTurnOpen = false;
        return;
      }
      if (ev.role === 'interrupted') {
        liveAiTurnOpen = false;
        return;
      }
      if (ev.role === 'user') {
        const clean = String(ev.text || '').trim();
        if (!clean) return;
        if (ev.interim) {
          liveInterimUser = clean;
        } else {
          liveInterimUser = '';
          liveAiTurnOpen = false;
          const prev = liveTranscript[liveTranscript.length - 1];
          if (prev && prev.role === 'user' && Date.now() - (prev.ts || 0) < 2500) {
            prev.text = `${prev.text} ${clean}`.trim();
            prev.ts = Date.now();
          } else {
            liveTranscript.push({ id: `u-${Date.now()}`, role: 'user', text: clean, ts: Date.now() });
            liveUserTurns += 1;
          }
        }
        renderLiveTranscriptDom();
        return;
      }
      if (ev.role === 'ai') {
        const chunk = String(ev.text || '');
        if (!chunk) return;
        if (liveAiTurnOpen && liveTranscript.length > 0 && liveTranscript[liveTranscript.length - 1].role === 'ai') {
          const prev = liveTranscript[liveTranscript.length - 1];
          prev.text += chunk;
        } else {
          liveAiTurnOpen = true;
          liveTranscript.push({ id: `a-${Date.now()}`, role: 'ai', text: chunk.trimStart(), ts: Date.now() });
        }
        renderLiveTranscriptDom();
      }
    },
    onError: (msg, meta) => {
      if (meta?.nonFatal) {
        showToast(msg, 'warn');
        return;
      }
      liveErrorMsg = msg;
      renderLiveStatusDom();
      showToast(msg, 'warn');
    },
    onClose: () => {
      if (liveSession === session) {
        liveSession = null;
      }
      if (liveTimerInterval) {
        clearInterval(liveTimerInterval);
        liveTimerInterval = null;
      }
      liveMuted = false;
      liveAiTurnOpen = false;
      liveInterimUser = '';
      if (liveState !== 'error') {
        liveState = 'idle';
      }
      updateLiveOrbVisual(0, 0);
      renderLiveStatusDom();
      renderLiveTranscriptDom();
    },
  });

  liveSession = session;
  if (liveTimerInterval) clearInterval(liveTimerInterval);
  liveTimerInterval = setInterval(() => {
    const el = document.getElementById('live-timer');
    if (el) el.textContent = formatCallDuration(liveStartedAt);
  }, 1000);

  renderLiveStatusDom();
  renderLiveTranscriptDom();

  try {
    await session.start();
  } catch (err) {
    liveErrorMsg = err?.message || 'Não foi possível iniciar a chamada ao vivo.';
    liveState = 'error';
    liveSession = null;
    if (liveTimerInterval) {
      clearInterval(liveTimerInterval);
      liveTimerInterval = null;
    }
    session.stop();
    renderLiveStatusDom();
    showToast(liveErrorMsg, 'warn');
  }
}

function stopCallMode() {
  callMode = false;
  if (callListenTimer) {
    clearTimeout(callListenTimer);
    callListenTimer = null;
  }
  stopSpeaking();
  if (activeRecorder) {
    try { activeRecorder.stop(); } catch { /* ignore */ }
    activeRecorder = null;
  }
}

function renderClickableChatWords(text) {
  return String(text || '')
    .split(/(\s+)/)
    .map((tok) => {
      if (!tok.trim()) return tok;
      const clean = tok.replace(/[¿¡.,!?;:"'()—–]/g, '').trim();
      if (!clean) return escapeHtml(tok);
      return `<button class="word-chip-btn chat-word-btn" data-chat-word="${escapeHtml(clean)}" type="button" title="Ouvir palavra">${escapeHtml(tok)}</button>`;
    })
    .join('');
}

function scheduleAutoListen(root, showToast) {
  if (!callMode || isSending || activeRecorder) return;
  if (!document.getElementById('chat-mic')) {
    stopCallMode();
    return;
  }
  if (callListenTimer) clearTimeout(callListenTimer);
  callListenTimer = setTimeout(() => {
    callListenTimer = null;
    if (!callMode || isSending || activeRecorder) return;
    const input = root.querySelector('#chat-input');
    const listenAccent = micLangMode === 'pt' ? 'pt-BR' : getState().accent;
    const session = startListening({
      accent: listenAccent,
      onInterim: (txt) => {
        if (input) input.value = txt;
      },
      onFinal: (txt) => {
        if (input) input.value = txt;
      },
      onError: (msg) => {
        showToast(msg, 'warn');
        stopCallMode();
        if (document.getElementById('chat-call-mode')) renderChatView(root, { showToast });
      },
      onEnd: () => {
        activeRecorder = null;
        const val = input?.value.trim();
        if (val && callMode) sendChatMessage(val, root, showToast);
        else if (document.getElementById('chat-call-mode')) renderChatView(root, { showToast });
      },
    });
    if (session.supported) {
      activeRecorder = session;
      renderChatView(root, { showToast });
    } else {
      stopCallMode();
    }
  }, 350);
}

function getAllScenariosForLang(lang = 'en') {
  const custom = (getState().customScenarios || [])
    .filter((s) => (s.lang || 'en') === lang)
    .map((s) => ({ ...s, description: s.settingPt || s.description || 'Cenário criado por você' }));
  return [...custom, ...getScenarios(lang)];
}

function getScenario(id, lang = 'en') {
  const list = getAllScenariosForLang(lang);
  const freeId = lang === 'es' ? 'es-free' : 'free';
  const picked = id ? list.find((s) => s.id === id) : null;
  return picked || list.find((s) => s.id === freeId) || list[0];
}

function getOpeningTurn(scenario, lang = 'en') {
  if (scenario.id === 'free' || scenario.id === 'es-free') {
    if (lang === 'es') {
      return {
        id: `open-${scenario.id}`,
        role: 'ai',
        text: '¡Hola! Podemos hablar de cualquier tema. Puedes escribir o hablar en portugués cuando quieras — si no entiendes algo, solo di "não entendi" y te explico en portugués.',
        translationPt: 'Oi! Podemos falar de qualquer tema. Pode escrever ou falar em português quando quiser — se não entender algo, é só dizer "não entendi" que eu explico na hora em português.',
        replyLang: 'es',
        autoShowTranslation: true,
        engine: 'local',
      };
    }
    return {
      id: `open-${scenario.id}`,
      role: 'ai',
      text: "Hey! How's your day going? Feel free to talk to me in Portuguese anytime — if you don't understand something, just say 'não entendi' and I'll explain it in Portuguese.",
      translationPt: 'Oi! Como está indo o seu dia? Pode falar comigo em português quando quiser — se não entender algo, é só dizer "não entendi" que eu explico na hora em português.',
      replyLang: 'en',
      autoShowTranslation: true,
      engine: 'local',
    };
  }
  return {
    id: `open-${scenario.id}`,
    role: 'ai',
    text: scenario.openingEn,
    translationPt: scenario.openingPt,
    replyLang: lang,
    autoShowTranslation: true,
    engine: 'local',
  };
}

export function renderChatView(root, { showToast }) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const scenarios = getAllScenariosForLang(lang);
  const scenario = getScenario(activeScenarioId, lang);
  activeScenarioId = scenario.id;
  const tutor = getTutor(state.activeTutor);
  const levelMeta = getLevelMeta(state.activeLevel, lang);
  const langName = lang === 'es' ? 'espanhol' : 'inglês';
  const hasKey = Boolean(state.geminiConfig?.apiKey);

  const modeSwitchHtml = `
    <div class="chat-top-bar">
      <div>
        <h1 class="chat-page-title">Conversa com IA · ${langBadge(lang)} ${lang === 'es' ? 'Espanhol' : 'Inglês'}</h1>
        <p class="muted">Converse em ${langName} ou pergunte em português quando travar — diga <strong>"não entendi"</strong> para receber explicação na hora.</p>
      </div>
      <div class="chat-mode-switch" role="tablist" aria-label="Modo de conversação">
        <button class="chat-mode-btn ${chatMode === 'live' ? 'active' : ''}" data-chat-mode="live" role="tab" aria-selected="${chatMode === 'live'}" type="button">
          ${iconSvg('mic', 15)} Voz ao Vivo
        </button>
        <button class="chat-mode-btn ${chatMode === 'text' ? 'active' : ''}" data-chat-mode="text" role="tab" aria-selected="${chatMode === 'text'}" type="button">
          ${iconSvg('message', 15)} Chat Texto
        </button>
      </div>
    </div>
  `;

  if (chatMode === 'live') {
    const statusCopy = liveStatusCopy(liveState);
    const isLiveConnected = Boolean(liveSession) && ['listening', 'speaking', 'muted'].includes(liveState);
    const isConnecting = Boolean(liveSession) && liveState === 'connecting';
    const isActive = isLiveConnected || isConnecting;
    const canInterrupt = isLiveConnected && liveState === 'speaking';
    const showConfigCard = !isActive && showLiveConfig;
    const showTranscriptCard = isActive || liveTranscript.length > 0;
    const hasSidePanel = showConfigCard || showTranscriptCard;
    const pickedVoice = state.geminiVoice || 'Sulafat';

    root.innerHTML = `
      ${modeSwitchHtml}

      <div class="live-studio-grid ${hasSidePanel ? '' : 'is-focused'}" id="live-studio-grid">
        <section class="live-stage-card" aria-label="Estúdio de voz ao vivo">
          <div class="live-stage-badges">
            <span class="tag tag-green">Conversa por voz em tempo real</span>
            <span class="tag tag-blue">Correção na hora</span>
            <button class="pill-btn" id="live-toggle-config" type="button" ${isActive ? 'hidden' : ''}>${showLiveConfig ? 'Fechar ajustes' : `${iconSvg('sliders', 14)} Ajustes`}</button>
            <span class="live-timer-pill" id="live-timer" ${isActive ? '' : 'hidden'}>${formatCallDuration(liveStartedAt)}</span>
          </div>

          <div class="live-orb-stage" id="live-orb-stage" data-state="${liveState}">
            <div class="live-orb-ring ring-3" aria-hidden="true"></div>
            <div class="live-orb-ring ring-2" aria-hidden="true"></div>
            <div class="live-orb" id="live-orb" role="button" tabindex="0" aria-label="Iniciar chamada ao vivo" style="cursor:pointer;">
              <span class="live-orb-emoji">${tutor.emoji}</span>
            </div>
          </div>

          <div class="live-status-copy">
            <h2 id="live-status-text">${escapeHtml(statusCopy.title)}</h2>
            <p class="muted" id="live-status-hint">${escapeHtml(statusCopy.hint)}</p>
          </div>

          <div id="live-error-box" class="form-feedback err" ${liveErrorMsg ? '' : 'hidden'}>${escapeHtml(liveErrorMsg)}</div>

          <div class="live-controls">
            <button class="btn btn-primary live-cta-btn" id="live-btn-start" type="button" ${isActive || !hasKey ? 'hidden' : ''}>
              🎙️ Falar Ao Vivo
            </button>
            <button class="btn btn-secondary ${liveSpeechPace === 'slow' ? 'is-slow-active' : ''}" id="live-btn-slow" type="button" ${hasKey ? '' : 'hidden'}>
              ${liveSpeechPace === 'slow' ? '🐢 Devagar: ON' : '🐢 Falar Devagar'}
            </button>
            <button class="btn btn-secondary ${liveMuted ? 'is-muted' : ''}" id="live-btn-mute" type="button" ${isLiveConnected ? '' : 'hidden'}>
              ${liveMuted ? '🎙️ Ativar Mic' : '🔇 Mutar'}
            </button>
            <button class="btn btn-secondary" id="live-btn-interrupt" type="button" ${canInterrupt ? '' : 'hidden'}>
              ✋ Interromper IA
            </button>
            <button class="btn btn-oddi" id="live-btn-stop" type="button" ${isActive ? '' : 'hidden'}>
              ${isConnecting ? '⏹️ Cancelar' : '⏹️ Encerrar'}
            </button>
          </div>

          ${
            !hasKey
              ? `
                <form class="live-inline-key-card" id="live-inline-key-form">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                    <strong>Chave do Google AI Studio para voz ao vivo</strong>
                    <span class="tag tag-green">Local no navegador</span>
                  </div>
                  <p class="muted" style="font-size:0.82rem;">Sua chave do Google AI Studio fica salva apenas neste navegador e é enviada diretamente para a API do Google.</p>
                  <div class="live-inline-key-row">
                    <input id="live-inline-key" class="text-input" type="password" placeholder="Cole sua chave do Google AI Studio" autocomplete="off" required />
                    <button class="btn btn-primary btn-sm" type="submit">Salvar e conectar →</button>
                  </div>
                  <label style="display:flex;align-items:center;gap:8px;font-size:0.8rem;color:var(--text-muted);cursor:pointer;">
                    <input id="live-inline-remember" type="checkbox" checked />
                    <span>Lembrar chave neste navegador</span>
                  </label>
                </form>
              `
              : `<div class="live-ready-note">Tutor: <strong>${escapeHtml(tutor.name)}</strong> · Nível: <strong>${escapeHtml(levelMeta.name)} (${escapeHtml(levelMeta.cefr)})</strong> · Voz: <strong>${escapeHtml(pickedVoice)}</strong></div>`
          }
        </section>

        <aside class="live-side-panel" id="live-side-panel" ${hasSidePanel ? '' : 'hidden'}>
          <div class="card live-config-card" id="live-config-card" ${showConfigCard ? '' : 'hidden'}>
            <strong style="font-size:0.9rem;">Configuração da Chamada</strong>
            <div class="live-config-grid">
              <label class="live-field">
                <span>Cenário</span>
                <select id="live-scenario-select" class="text-input" data-live-lock ${isActive ? 'disabled' : ''}>
                  <option value="free" ${liveScenarioId === 'free' ? 'selected' : ''}>🗣️ Conversa Livre</option>
                  ${scenarios
                    .map(
                      (s) =>
                        `<option value="${escapeHtml(s.id)}" ${liveScenarioId === s.id ? 'selected' : ''}>${s.icon} ${escapeHtml(s.title)}</option>`
                    )
                    .join('')}
                </select>
              </label>

              <label class="live-field">
                <span>Foco da Correção</span>
                <select id="live-focus-select" class="text-input" data-live-lock ${isActive ? 'disabled' : ''}>
                  <option value="balanced" ${liveFocusMode === 'balanced' ? 'selected' : ''}>⚖️ Equilibrado (só erros reais)</option>
                  <option value="strict" ${liveFocusMode === 'strict' ? 'selected' : ''}>🎯 Correção rigorosa</option>
                  <option value="fluent" ${liveFocusMode === 'fluent' ? 'selected' : ''}>🌊 Conversa fluida</option>
                </select>
              </label>

              <label class="live-field">
                <span>Voz da conversa ao vivo</span>
                <select id="live-voice-select" class="text-input" data-live-lock ${isActive ? 'disabled' : ''}>
                  ${GEMINI_LIVE_VOICES.map(
                    (v) =>
                      `<option value="${v.id}" ${pickedVoice === v.id ? 'selected' : ''}>${escapeHtml(v.label)} — ${escapeHtml(v.desc)}</option>`
                  ).join('')}
                </select>
              </label>

              <label class="live-field">
                <span>Velocidade da Fala</span>
                <select id="live-pace-select" class="text-input">
                  <option value="normal" ${liveSpeechPace === 'normal' ? 'selected' : ''}>🗣️ Normal (ritmo natural)</option>
                  <option value="slow" ${liveSpeechPace === 'slow' ? 'selected' : ''}>🐢 Devagar (claro e pausado)</option>
                  <option value="fast" ${liveSpeechPace === 'fast' ? 'selected' : ''}>⚡ Rápido (ritmo nativo)</option>
                </select>
              </label>
            </div>

            <div class="tutor-selector-mini">
              ${TUTORS.map(
                (t) => `
                <button
                  class="tutor-mini-btn ${t.id === 'oddi' ? 'oddi' : ''} ${state.activeTutor === t.id ? 'active' : ''}"
                  data-pick-tutor="${t.id}"
                  data-live-lock
                  ${isActive ? 'disabled' : ''}
                  type="button"
                >
                  <span class="drawer-initial" aria-hidden="true">${escapeHtml(t.name.charAt(0))}</span>
                  <span>${escapeHtml(t.name)}</span>
                </button>`
              ).join('')}
            </div>
            ${
              state.activeTutor === 'oddi'
                ? `<div class="oddi-intensity-toggle" role="group" aria-label="Intensidade do Dante">
                    <button class="${state.oddiIntensity === 'leve' ? 'active' : ''}" data-oddi-int="leve" data-live-lock ${isActive ? 'disabled' : ''} type="button">😅 Leve</button>
                    <button class="${state.oddiIntensity !== 'leve' ? 'active' : ''}" data-oddi-int="raiz" data-live-lock ${isActive ? 'disabled' : ''} type="button">🔥 Raiz (Sem Filtro)</button>
                  </div>`
                : ''
            }
          </div>

          <div class="card live-transcript-card" id="live-transcript-card" ${showTranscriptCard ? '' : 'hidden'}>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="font-size:0.9rem;">Legenda ao vivo</strong>
              <span class="tag ${liveSpeechPace === 'slow' ? 'tag-green' : 'tag-blue'}" id="live-transcript-badge">${liveSpeechPace === 'slow' ? '🐢 Ritmo devagar' : 'Texto limpo'}</span>
            </div>
            <div class="live-transcript-box" id="live-transcript-box"></div>
            <form class="live-nudge-form" id="live-nudge-form" ${isLiveConnected ? '' : 'hidden'}>
              <input id="live-nudge-input" class="text-input" type="text" placeholder="Enviar pergunta ou frase por texto durante a chamada..." ${isLiveConnected ? '' : 'disabled'} />
              <button class="btn btn-secondary btn-sm" id="live-nudge-btn" type="submit" ${isLiveConnected ? '' : 'disabled'}>Enviar</button>
            </form>
          </div>
        </aside>
      </div>
    `;

    root.querySelectorAll('[data-chat-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.chatMode;
        if (nextMode === chatMode) return;
        if (nextMode === 'text') stopLiveVoiceSession();
        chatMode = nextMode;
        renderChatView(root, { showToast });
      });
    });

    root.querySelector('#live-toggle-config')?.addEventListener('click', () => {
      showLiveConfig = !showLiveConfig;
      renderChatView(root, { showToast });
    });

    root.querySelector('#live-scenario-select')?.addEventListener('change', (e) => {
      liveScenarioId = e.target.value;
    });
    root.querySelector('#live-focus-select')?.addEventListener('change', (e) => {
      liveFocusMode = e.target.value;
    });
    root.querySelector('#live-voice-select')?.addEventListener('change', (e) => {
      updateSettings({ geminiVoice: e.target.value });
      showToast(`Voz selecionada: ${e.target.value}`, 'ok');
    });
    root.querySelector('#live-pace-select')?.addEventListener('change', (e) => {
      saveSpeechPace(e.target.value);
      renderLiveStatusDom();
      if (liveSession) {
        liveSession.setSpeechPace(liveSpeechPace);
      }
      const label =
        liveSpeechPace === 'slow' ? '🐢 Fala devagar ativada' : liveSpeechPace === 'fast' ? '⚡ Fala rápida ativada' : '🗣️ Ritmo normal ativado';
      showToast(label, 'ok');
    });

    root.querySelectorAll('[data-pick-tutor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateSettings({ activeTutor: btn.dataset.pickTutor });
        renderChatView(root, { showToast });
      });
    });
    root.querySelectorAll('[data-oddi-int]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateSettings({ oddiIntensity: btn.dataset.oddiInt });
        renderChatView(root, { showToast });
      });
    });

    root.querySelector('#live-inline-key-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const key = root.querySelector('#live-inline-key')?.value.trim() || '';
      const rememberInBrowser = Boolean(root.querySelector('#live-inline-remember')?.checked);
      if (!key) return;
      updateGeminiConfig({ apiKey: key, rememberInBrowser });
      showToast('Chave salva neste navegador! Conectando ao vivo...', 'ok');
      renderChatView(root, { showToast });
      startLiveCall(root, showToast);
    });

    const handleOrbAction = () => {
      if (liveSession) return;
      const liveHasKey = Boolean(getState().geminiConfig?.apiKey);
      if (liveHasKey) {
        startLiveCall(root, showToast);
      } else {
        const keyInput = root.querySelector('#live-inline-key');
        if (keyInput) {
          keyInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          keyInput.focus();
        }
        showToast('Cole sua chave Google Gemini abaixo para ativar a chamada ao vivo.', 'warn');
      }
    };
    const orbEl = root.querySelector('#live-orb');
    orbEl?.addEventListener('click', handleOrbAction);
    orbEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOrbAction();
      }
    });

    root.querySelector('#live-btn-start')?.addEventListener('click', () => startLiveCall(root, showToast));
    root.querySelector('#live-btn-slow')?.addEventListener('click', () => {
      saveSpeechPace(liveSpeechPace === 'slow' ? 'normal' : 'slow');
      const paceSel = root.querySelector('#live-pace-select');
      if (paceSel) paceSel.value = liveSpeechPace;
      renderLiveStatusDom();
      if (liveSession) {
        liveSession.setSpeechPace(liveSpeechPace);
      }
      showToast(
        liveSpeechPace === 'slow'
          ? '🐢 Fala devagar ativada!'
          : '🗣️ Velocidade normal ativada!',
        'ok'
      );
    });
    root.querySelector('#live-btn-mute')?.addEventListener('click', () => {
      if (!liveSession) return;
      liveMuted = !liveMuted;
      liveSession.setMuted(liveMuted);
      renderLiveStatusDom();
    });
    root.querySelector('#live-btn-interrupt')?.addEventListener('click', () => {
      liveSession?.interrupt();
      renderLiveStatusDom();
    });
    root.querySelector('#live-btn-stop')?.addEventListener('click', () => {
      stopLiveVoiceSession();
      renderLiveStatusDom();
    });

    root.querySelector('#live-nudge-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = root.querySelector('#live-nudge-input');
      const txt = input?.value.trim() || '';
      if (!txt || !liveSession) return;
      if (liveSession.sendText(txt)) {
        liveTranscript.push({ id: `u-txt-${Date.now()}`, role: 'user', text: txt, ts: Date.now() });
        liveUserTurns += 1;
        liveAiTurnOpen = false;
        input.value = '';
        renderLiveTranscriptDom();
      }
    });

    renderLiveTranscriptDom();
    renderLiveStatusDom();
    return;
  }

  const savedMessages = state.chatHistory[scenario.id] || [];
  const openingTurn = getOpeningTurn(scenario, lang);
  const messages = savedMessages.length ? savedMessages : [openingTurn];
  const isFreeMode = scenario.id === 'free' || scenario.id === 'es-free';
  const targetFlag = lang === 'es' ? (state.accent === 'es-MX' ? 'MX' : 'ES') : (state.accent === 'en-GB' ? 'UK' : 'EN');
  const rawSuggestions = lastSuggestions || (isFreeMode
    ? ['Oi, tudo bem? Hoje trabalhei muito', 'Como fala "quanto custa"?', lang === 'es' ? 'Quiero practicar español hoy' : 'I want to practice English today']
    : scenario.starterSuggestions);
  const suggestions = (rawSuggestions || []).slice(0, 2);

  root.innerHTML = `
    ${modeSwitchHtml}

    <div class="chat-direct-wrap">
      <section class="chat-panel chat-direct-panel" aria-label="Conversa direta">
        <div class="chat-head">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>${isFreeMode ? 'Conversa Direta' : escapeHtml(scenario.title)}</strong>
              <span class="tag ${hasKey ? 'tag-green' : 'tag-warn'}">${hasKey ? 'IA ativa' : 'Adicione sua chave em IA & Voz para correção'}</span>
              <span class="tag tag-blue">${escapeHtml(tutor.name)} · ${escapeHtml(levelMeta.name)} (${escapeHtml(levelMeta.cefr)})</span>
            </div>
            <span class="muted" style="font-size:0.78rem;">Fale em português ou ${langName}. Não entendeu? Diga <strong>"não entendi"</strong> que eu explico em português na hora.</span>
          </div>
          <div class="chat-head-controls">
            <button class="pill-btn ${callMode ? 'call-active' : ''}" id="chat-call-mode" type="button" title="Conversa contínua por voz">${callMode ? '📞 Encerrar' : '📞 Voz'}</button>
            <button class="pill-btn ${liveSpeechPace === 'slow' ? 'call-active' : ''}" id="chat-slow-toggle" type="button" title="Alternar fala devagar">${liveSpeechPace === 'slow' ? '🐢 Devagar: ON' : '🐢 Devagar'}</button>
            <button class="pill-btn ${showOptionsDrawer ? 'call-active' : ''}" id="chat-toggle-drawer" type="button">${showOptionsDrawer ? '✕ Fechar' : '⚙️ Cenários & Tutor'}</button>
            <button class="pill-btn" id="chat-autospeak" type="button" title="Ouvir respostas automaticamente">${state.autoSpeak ? '🔊 Auto: ON' : '🔇 Auto: OFF'}</button>
            <button class="pill-btn" id="chat-clear" type="button" title="Reiniciar conversa">🗑️</button>
          </div>
        </div>

        ${
          showOptionsDrawer
            ? `<div class="chat-options-drawer">
                <div class="drawer-section">
                  <strong>Tutor</strong>
                  <div class="tutor-selector-mini">
                    ${TUTORS.map(
                      (t) => `
                      <button
                        class="tutor-mini-btn ${t.id === 'oddi' ? 'oddi' : ''} ${state.activeTutor === t.id ? 'active' : ''}"
                        data-pick-tutor="${t.id}"
                        type="button"
                      >
                        <span>${t.emoji}</span>
                        <span>${escapeHtml(t.name)}</span>
                      </button>`
                    ).join('')}
                  </div>
                  ${
                    state.activeTutor === 'oddi'
                      ? `<div class="oddi-intensity-toggle" role="group" aria-label="Intensidade do Dante">
                          <button class="${state.oddiIntensity === 'leve' ? 'active' : ''}" data-oddi-int="leve" type="button">😅 Leve</button>
                          <button class="${state.oddiIntensity !== 'leve' ? 'active' : ''}" data-oddi-int="raiz" type="button">🔥 Raiz</button>
                        </div>`
                      : ''
                  }
                </div>

                <div class="drawer-section">
                  <div class="drawer-section-head">
                    <strong>Tema opcional (padrão: conversa livre)</strong>
                    <button class="btn-ghost-sm" id="btn-toggle-custom-sc" type="button">${showCustomForm ? '✕ Fechar' : '✨ Criar tema'}</button>
                  </div>
                  ${
                    showCustomForm
                      ? `<form id="custom-scenario-form" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                          <input id="cs-topic" class="text-input" style="flex:2;min-width:180px;" type="text" placeholder="Ex.: Entrevista remota" required />
                          <input id="cs-role" class="text-input" style="flex:1;min-width:140px;" type="text" placeholder="Papel (opcional)" />
                          <input id="cs-goal" type="hidden" value="" />
                          <button class="btn btn-primary btn-sm" id="cs-submit" type="submit">Criar →</button>
                        </form>`
                      : ''
                  }
                  <div class="drawer-scenario-grid">
                    ${scenarios.map((sc) => `
                      <button class="drawer-sc-chip ${sc.id === scenario.id ? 'active' : ''}" data-scenario="${sc.id}" type="button">
                        <span class="drawer-initial" aria-hidden="true">${escapeHtml((sc.title || '?').charAt(0))}</span>
                        <span>${sc.id === 'free' || sc.id === 'es-free' ? 'Conversa Livre' : escapeHtml(sc.title)}</span>
                        ${sc.isCustom ? `<span data-del-scenario="${sc.id}" role="button" tabindex="0" title="Remover" style="margin-left:4px;opacity:0.75;">✕</span>` : ''}
                      </button>
                    `).join('')}
                  </div>
                </div>
              </div>`
            : ''
        }

        ${
          callMode
            ? `<div class="call-mode-banner"><span class="rec-dot"></span><span><strong>Conversa por voz ativa (${micLangMode === 'pt' ? 'ouvindo PT' : `ouvindo ${targetFlag}`}):</strong> ${activeRecorder ? 'pode falar agora...' : isSending ? 'respondendo...' : 'ouça e fale em seguida!'}</span></div>`
            : ''
        }

        <div class="chat-messages" id="chat-messages">
          ${messages
            .map((m) => {
              if (m.role === 'ai') {
                const isPtReply = m.replyLang === 'pt';
                if (isPtReply) {
                  return `
                    <div class="msg-wrap ai">
                      <div class="msg-bubble">${escapeHtml(fixMojibakeText(m.text))}</div>
                      <div class="msg-actions">
                        <button class="btn-ghost-sm" data-say="${escapeHtml(fixMojibakeText(m.text))}" data-say-lang="pt-BR" data-rate="1" type="button">🔊 Ouvir em PT</button>
                      </div>
                    </div>
                  `;
                }
                const showTr = openTranslations.has(m.id) || Boolean(m.autoShowTranslation) || state.showChatTranslationByDefault;
                return `
                  <div class="msg-wrap ai">
                    <div class="msg-bubble clickable-sentence">${renderClickableChatWords(m.text)}</div>
                    <div class="msg-actions">
                      <button class="btn-ghost-sm" data-say="${escapeHtml(fixMojibakeText(m.text))}" data-rate="1" type="button">🔊 Normal</button>
                      <button class="btn-ghost-sm" data-say="${escapeHtml(fixMojibakeText(m.text))}" data-rate="0.72" type="button">🐢 Devagar</button>
                      ${m.translationPt ? `<button class="btn-ghost-sm" data-toggle-tr="${m.id}" type="button">${langBadge('PT')} ${showTr ? 'Ocultar tradução' : 'Ver tradução'}</button>` : ''}
                    </div>
                    ${showTr && m.translationPt ? `<div class="msg-translation">${escapeHtml(fixMojibakeText(m.translationPt))}</div>` : ''}
                  </div>
                `;
              }

              const corr = m.correction;
              return `
                <div class="msg-wrap user">
                  <div class="msg-bubble">${escapeHtml(fixMojibakeText(m.text))}</div>
                  ${m.ptBridgeTip ? `<div class="pt-bridge-tip">💡 ${escapeHtml(fixMojibakeText(m.ptBridgeTip))}</div>` : ''}
                  ${corr ? renderCorrectionCard(corr, m.tutorId || state.activeTutor) : ''}
                </div>
              `;
            })
            .join('')}
          ${isSending ? `<div class="msg-wrap ai"><div class="msg-bubble muted">Pensando na resposta...</div></div>` : ''}
        </div>

        <div class="chat-suggestions">
          <button class="suggestion-chip quick-confused-chip" id="chat-quick-confused" type="button">❓ Não entendi (explicar em PT)</button>
          ${suggestions
            .map(
              (s) =>
                `<button class="suggestion-chip" data-suggest="${escapeHtml(s)}" type="button">💡 ${escapeHtml(s)}</button>`
            )
            .join('')}
        </div>

        <form class="chat-composer" id="chat-form">
          <button
            class="mic-lang-toggle ${micLangMode === 'pt' ? 'is-pt' : ''}"
            id="chat-mic-lang"
            type="button"
            title="Idioma do microfone (troque entre português e ${langName})"
          >${micLangMode === 'pt' ? 'PT' : targetFlag}</button>
          <button
            class="mic-btn ${activeRecorder ? 'recording' : ''}"
            id="chat-mic"
            type="button"
            title="${isSpeechRecognitionSupported() ? `Falar em ${micLangMode === 'pt' ? 'português' : langName} no microfone` : 'Microfone não suportado neste navegador'}"
            aria-label="Gravar fala"
          >${activeRecorder ? '⏹️' : '🎙️'}</button>
          <input
            id="chat-input"
            type="text"
            placeholder="${micLangMode === 'pt' ? `Escreva ou fale em português (ex.: não entendi, como fala X, oi tudo bem...)` : `Escreva ou fale em ${langName} ou português...`}"
            autocomplete="off"
          />
          <button class="btn btn-primary" id="chat-send" type="submit" ${isSending ? 'disabled' : ''}>Enviar</button>
        </form>
      </section>
    </div>
  `;

  // Auto-scroll para o final
  const scroller = root.querySelector('#chat-messages');
  if (scroller) scroller.scrollTop = scroller.scrollHeight;

  // Bindings
  root.querySelectorAll('[data-chat-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.chatMode;
      if (nextMode === chatMode) return;
      stopCallMode();
      chatMode = nextMode;
      renderChatView(root, { showToast });
    });
  });

  root.querySelectorAll('[data-pick-tutor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateSettings({ activeTutor: btn.dataset.pickTutor });
      renderChatView(root, { showToast });
    });
  });

  root.querySelectorAll('[data-oddi-int]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateSettings({ oddiIntensity: btn.dataset.oddiInt });
      renderChatView(root, { showToast });
    });
  });

  root.querySelector('#chat-toggle-drawer')?.addEventListener('click', () => {
    showOptionsDrawer = !showOptionsDrawer;
    renderChatView(root, { showToast });
  });

  root.querySelector('#chat-slow-toggle')?.addEventListener('click', () => {
    saveSpeechPace(liveSpeechPace === 'slow' ? 'normal' : 'slow');
    showToast(liveSpeechPace === 'slow' ? '🐢 Fala devagar ativada!' : '🗣️ Velocidade normal ativada!', 'ok');
    renderChatView(root, { showToast });
  });

  root.querySelector('#chat-mic-lang')?.addEventListener('click', () => {
    micLangMode = micLangMode === 'pt' ? 'target' : 'pt';
    showToast(micLangMode === 'pt' ? '🎙️ Microfone em Português (BR)' : `🎙️ Microfone em ${langName}`);
    renderChatView(root, { showToast });
  });

  root.querySelector('#chat-quick-confused')?.addEventListener('click', () => {
    if (isSending) return;
    sendChatMessage('Não entendi, pode explicar em português?', root, showToast);
  });

  root.querySelector('#btn-toggle-custom-sc')?.addEventListener('click', () => {
    showCustomForm = !showCustomForm;
    renderChatView(root, { showToast });
  });

  root.querySelector('#custom-scenario-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = root.querySelector('#cs-submit');
    const topic = root.querySelector('#cs-topic')?.value || '';
    const aiRole = root.querySelector('#cs-role')?.value || '';
    const goal = root.querySelector('#cs-goal')?.value || '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Gerando...';
    }
    try {
      const created = await aiGenerateCustomScenario(
        { topic, aiRole, goal, level: getState().activeLevel, lang: getState().activeLanguage || 'en' },
        getState().geminiConfig
      );
      saveCustomScenario(created);
      activeScenarioId = created.id;
      showCustomForm = false;
      lastSuggestions = null;
      showToast(`✨ Cenário "${created.title}" criado!`, 'ok');
      renderChatView(root, { showToast });
    } catch (err) {
      showToast(err.message || 'Erro ao gerar cenário.', 'warn');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Gerar cenário →';
      }
    }
  });

  root.querySelectorAll('[data-del-scenario]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const delId = btn.dataset.delScenario;
      deleteCustomScenario(delId);
      if (activeScenarioId === delId) activeScenarioId = '';
      showToast('Tema removido.');
      renderChatView(root, { showToast });
    });
  });

  root.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (e.target.closest('[data-del-scenario]')) return;
      stopCallMode();
      activeScenarioId = btn.dataset.scenario;
      showOptionsDrawer = false;
      lastSuggestions = null;
      renderChatView(root, { showToast });
    });
  });

  root.querySelector('#chat-call-mode')?.addEventListener('click', () => {
    if (callMode) {
      stopCallMode();
      showToast('Chamada de voz encerrada.');
      renderChatView(root, { showToast });
      return;
    }
    if (!isSpeechRecognitionSupported()) {
      showToast('Seu navegador não suporta microfone nativo. Use Chrome ou Edge!', 'warn');
      return;
    }
    callMode = true;
    updateSettings({ autoSpeak: true });
    showToast('📞 Chamada ativa! Ouça a IA e fale sua resposta.', 'ok');
    renderChatView(root, { showToast });
    const latestAi = [...messages].reverse().find((m) => m.role === 'ai');
    if (latestAi?.text) {
      speakText(latestAi.text, {
        accent: latestAi.replyLang === 'pt' ? 'pt-BR' : getState().accent,
        rate: liveSpeechPace === 'slow' ? 0.74 : 0.96,
        onEnd: () => scheduleAutoListen(root, showToast),
      });
    } else {
      scheduleAutoListen(root, showToast);
    }
  });

  root.querySelectorAll('[data-chat-word]').forEach((btn) => {
    btn.addEventListener('click', () => {
      speakText(btn.dataset.chatWord, { accent: getState().accent, rate: 0.82 });
    });
  });

  root.querySelector('#chat-autospeak')?.addEventListener('click', () => {
    updateSettings({ autoSpeak: !getState().autoSpeak });
    renderChatView(root, { showToast });
  });

  root.querySelector('#chat-clear')?.addEventListener('click', () => {
    stopCallMode();
    clearScenarioChat(scenario.id);
    lastSuggestions = null;
    showToast('Conversa reiniciada.');
    renderChatView(root, { showToast });
  });

  root.querySelectorAll('[data-say]').forEach((btn) => {
    btn.addEventListener('click', () => {
      speakText(btn.dataset.say, {
        accent: btn.dataset.sayLang || getState().accent,
        rate: Number(btn.dataset.rate) || 1,
      });
    });
  });

  root.querySelectorAll('[data-toggle-tr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleTr;
      if (openTranslations.has(id)) openTranslations.delete(id);
      else openTranslations.add(id);
      renderChatView(root, { showToast });
    });
  });

  root.querySelectorAll('[data-suggest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = root.querySelector('#chat-input');
      if (input) {
        input.value = btn.dataset.suggest;
        input.focus();
      }
    });
  });

  root.querySelector('#chat-mic')?.addEventListener('click', () => {
    const input = root.querySelector('#chat-input');
    if (activeRecorder) {
      activeRecorder.stop();
      activeRecorder = null;
      renderChatView(root, { showToast });
      return;
    }
    const listenAccent = micLangMode === 'pt' ? 'pt-BR' : getState().accent;
    const session = startListening({
      accent: listenAccent,
      onInterim: (txt) => {
        if (input) input.value = txt;
      },
      onFinal: (txt) => {
        if (input) input.value = txt;
      },
      onError: (msg) => showToast(msg, 'warn'),
      onEnd: () => {
        activeRecorder = null;
        const val = input?.value.trim();
        if (val) sendChatMessage(val, root, showToast);
        else renderChatView(root, { showToast });
      },
    });
    if (session.supported) {
      activeRecorder = session;
      renderChatView(root, { showToast });
    }
  });

  root.querySelector('#chat-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = root.querySelector('#chat-input');
    const text = input?.value.trim();
    if (!text || isSending) return;
    sendChatMessage(text, root, showToast);
  });
}

function renderCorrectionCard(corr, tutorId) {
  const tutor = getTutor(tutorId);
  const hasErr = Boolean(corr.hasErrors && corr.issues?.length);
  const isAiVerified = corr.engine === 'gemini';
  const showScore = isAiVerified && !corr.legacyUnverified && Number.isFinite(corr.score);
  const showNatural =
    isAiVerified &&
    corr.naturalVersion &&
    corr.naturalVersion.trim().toLowerCase() !== String(corr.original || '').trim().toLowerCase();

  return `
    <div class="correction-card ${hasErr ? 'has-err' : 'perfect'}">
      <div class="corr-head">
        <span class="tag ${hasErr ? 'tag-red' : corr.legacyUnverified || !isAiVerified ? 'tag-warn' : 'tag-green'}">
          ${
            hasErr
              ? `${corr.issues.length} ajuste(s)${showScore ? ` · Nota ${corr.score}%` : ''}`
              : corr.legacyUnverified
                ? 'Análise antiga não concluída · sem nota'
                : isAiVerified
                  ? showScore
                    ? `Sem erros encontrados · Nota ${corr.score}%`
                    : 'Sem erros encontrados'
                  : 'Checagem local sem confirmação da IA · sem nota'
          }
        </span>
        <span class="muted" style="font-size:0.74rem;">Correção ${escapeHtml(tutor.name)}</span>
      </div>

      ${corr.tutorComment ? `<div class="corr-tutor-line">${escapeHtml(fixMojibakeText(corr.tutorComment))}</div>` : ''}

      ${
        hasErr
          ? corr.issues
              .map(
                (iss) => `
                <div class="corr-issue">
                  <span class="tag" style="font-size:0.66rem;margin-bottom:2px;">${escapeHtml(iss.category)}</span><br/>
                  <span class="corr-wrong">${escapeHtml(iss.wrong)}</span> →
                  <span class="corr-fix">${escapeHtml(iss.fix)}</span>
                  <div class="muted" style="font-size:0.8rem;margin-top:2px;">${escapeHtml(fixMojibakeText(iss.explanationPt))}</div>
                </div>`
              )
              .join('')
          : ''
      }

      ${
        hasErr && corr.corrected
          ? `<div style="font-size:0.85rem;"><strong>Corrigida:</strong> ${escapeHtml(corr.corrected)}</div>`
          : ''
      }

      ${
        showNatural
          ? `<div style="font-size:0.84rem;color:var(--accent-blue);"><strong>Forma mais natural:</strong> ${escapeHtml(corr.naturalVersion)}</div>`
          : ''
      }

      ${
        corr.userTranslationPt
          ? `<div style="font-size:0.8rem;" class="muted"><strong>${langBadge('PT')} Tradução:</strong> ${escapeHtml(fixMojibakeText(corr.userTranslationPt))}</div>`
          : ''
      }
    </div>
  `;
}

async function sendChatMessage(text, root, showToast) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const scenario = getScenario(activeScenarioId, lang);
  const currentHistory = state.chatHistory[scenario.id] || [];
  const openingTurn = getOpeningTurn(scenario, lang);
  const fullHistory = currentHistory.length ? currentHistory : [openingTurn];

  isSending = true;
  renderChatView(root, { showToast });

  try {
    const data = await aiChatTurn(
      {
        message: text,
        lang,
        scenarioId: scenario.id,
        scenarioTitle: scenario.title,
        scenarioDescription: scenario.description,
        level: state.activeLevel,
        tutorId: state.activeTutor,
        oddiIntensity: state.oddiIntensity,
        history: fullHistory.slice(-8).map((m) => ({
          role: m.role,
          text: m.text,
          translationPt: m.translationPt || '',
          replyLang: m.replyLang || (m.role === 'ai' ? lang : ''),
        })),
      },
      state.geminiConfig
    );
    if (!data?.ok) throw new Error(data?.error || 'Erro ao processar mensagem.');

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      tutorId: state.activeTutor,
      ptBridgeTip: data.ptBridgeTip || '',
      correction: data.correction || null,
    };
    const aiMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'ai',
      text: data.reply,
      translationPt: data.replyTranslation || '',
      replyLang: data.replyLang || lang,
      autoShowTranslation: Boolean(data.autoShowTranslation),
      engine: data.engine,
    };

    // Capturar erros reais na Revisão Inteligente (nunca quando for indisponível ou explicação em PT)
    if (data.correction?.hasErrors && Array.isArray(data.correction.issues)) {
      for (const iss of data.correction.issues) {
        logMistake({
          wrong: iss.wrong,
          fix: iss.fix,
          explanationPt: iss.explanationPt,
          translationPt: data.correction.userTranslationPt || '',
          source: `Chat IA (${scenario.title})`,
          lang,
        });
      }
    }

    // Garantir que a mensagem de abertura fique no histórico quando é o 1º turno
    const seed = currentHistory.length ? [] : [openingTurn];

    const isValidChatTurn =
      !data.unavailable &&
      data.engine === 'gemini' &&
      data.replyLang !== 'pt' &&
      Boolean(data.correction);
    const canAwardXp =
      isValidChatTurn &&
      !data.correction.hasErrors &&
      !isExplorationLevel(state.activeLevel, state);

    const gained = appendChatTurn(scenario.id, [...seed, userMsg, aiMsg], {
      awardXp: canAwardXp,
      countTurn: isValidChatTurn,
    });
    lastSuggestions = Array.isArray(data.suggestions) ? data.suggestions : null;

    if (data.unavailable) {
      showToast('IA indisponível agora — nenhuma correção ou XP aplicado.', 'warn');
    } else if (data.replyLang === 'pt') {
      showToast('Explicação em português.', 'ok');
    } else if (data.correction?.hasErrors) {
      showToast(`${data.correction.issues.length} ajuste(s) salvo(s) na Revisão (sem XP).`, 'default');
    } else if (gained > 0) {
      showToast(`+${gained} XP · Resposta correta!`, 'ok');
    } else {
      showToast('Resposta registrada (limite diário de XP do chat atingido).', 'default');
    }

    if (callMode || getState().autoSpeak) {
      speakText(data.reply, {
        accent: data.replyLang === 'pt' ? 'pt-BR' : getState().accent,
        rate: liveSpeechPace === 'slow' ? 0.74 : 0.96,
        onEnd: () => {
          if (callMode) scheduleAutoListen(root, showToast);
        },
      });
    }
  } catch (err) {
    showToast(err?.message || 'Erro de conexão com o servidor local.', 'warn');
  } finally {
    isSending = false;
    renderChatView(root, { showToast });
  }
}
