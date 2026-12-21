/**
 * View: Conversação & Fala com IA (com Modo Oddi, 8 cenários, correção instantânea,
 * sugestão nativa, microfone e tradução sob demanda).
 */

import { getScenarios } from '../data/scenarios.js?v=20261221n';
import { TUTORS, getTutor } from '../data/tutors.js';
import { getLevelMeta } from '../data/curriculum.js?v=20261221n';
import { getState, updateSettings, appendChatTurn, clearScenarioChat, logMistake, saveCustomScenario, deleteCustomScenario } from '../services/storage.js?v=20261221n';
import {
  escapeHtml,
  speakText,
  stopSpeaking,
  startListening,
  isSpeechRecognitionSupported,
} from '../services/speech.js?v=20261221n';
import { aiChatTurn, aiGenerateCustomScenario } from '../services/supabaseClient.js?v=20261221n';

let activeScenarioId = 'cafe';
let openTranslations = new Set();
let isSending = false;
let activeRecorder = null;
let lastSuggestions = null;
let callMode = false;
let callListenTimer = null;
let showCustomForm = false;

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
    const session = startListening({
      accent: getState().accent,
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
  return list.find((s) => s.id === id) || list[0];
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
  const savedMessages = state.chatHistory[scenario.id] || [];
  const messages = savedMessages.length
    ? savedMessages
    : [
        {
          id: `open-${scenario.id}`,
          role: 'ai',
          text: scenario.openingEn,
          translationPt: scenario.openingPt,
          engine: 'local',
        },
      ];

  const suggestions = lastSuggestions || scenario.starterSuggestions;

  root.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Conversação &amp; Fala com IA (${lang === 'es' ? '🇪🇸 Espanhol' : '🇺🇸 Inglês'})</h1>
        <p>Converse por voz ou texto em 8 cenários reais em ${langName}. A IA corrige cada frase sua, explica em português e o <strong>🔥 Modo Oddi</strong> não deixa passar um único vício!</p>
      </div>
      <span class="tag ${state.geminiConfig?.apiKey ? 'tag-green' : 'tag-warn'}">
        ${state.geminiConfig?.apiKey ? `🤖 Gemini (${escapeHtml(state.geminiConfig.model)})` : `⚡ Motor Local PT-BR → ${lang.toUpperCase()} ativo`}
      </span>
    </div>

    <div class="chat-layout">
      <aside class="scenario-sidebar">
        <div class="card" style="padding:14px;display:flex;flex-direction:column;gap:10px;">
          <strong style="font-size:0.86rem;">Personalidade da IA</strong>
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
              ? `<div class="oddi-intensity-toggle" role="group" aria-label="Intensidade do Oddi">
                  <button class="${state.oddiIntensity === 'leve' ? 'active' : ''}" data-oddi-int="leve" type="button">😅 Leve</button>
                  <button class="${state.oddiIntensity !== 'leve' ? 'active' : ''}" data-oddi-int="raiz" type="button">🔥 Raiz (Sem Filtro)</button>
                </div>`
              : `<span class="muted" style="font-size:0.78rem;">${escapeHtml(tutor.tagline)}</span>`
          }
        </div>

        <div class="scenario-list" aria-label="Cenários de conversação">
          <button class="btn btn-primary btn-sm" id="btn-toggle-custom-sc" type="button" style="width:100%;margin-bottom:6px;">
            ${showCustomForm ? '✕ Fechar criador' : '✨ Criar Cenário Livre (IA)'}
          </button>
          ${
            showCustomForm
              ? `<form id="custom-scenario-form" class="card" style="padding:12px;display:flex;flex-direction:column;gap:8px;margin-bottom:8px;">
                  <strong style="font-size:0.84rem;">Novo cenário personalizado</strong>
                  <input id="cs-topic" class="text-input" type="text" placeholder="Tema (ex.: Negociar salário remoto)" required />
                  <input id="cs-role" class="text-input" type="text" placeholder="Papel da IA (ex.: Recrutador exigente)" />
                  <input id="cs-goal" class="text-input" type="text" placeholder="Seu objetivo (ex.: Defender pretensão salarial)" />
                  <button class="btn btn-primary btn-sm" id="cs-submit" type="submit">Gerar cenário →</button>
                </form>`
              : ''
          }
          ${scenarios.map((sc) => {
            const scLvl = getLevelMeta(sc.level, lang);
            return `
              <div class="scenario-item-wrap">
                <button class="scenario-item ${sc.id === scenario.id ? 'active' : ''}" data-scenario="${sc.id}" type="button">
                  <span class="sc-icon">${sc.icon}</span>
                  <div>
                    <strong>${escapeHtml(sc.title)}</strong>
                    <span>${escapeHtml(sc.description)}</span>
                    <span class="tag ${sc.isCustom ? 'tag-green' : ''}" style="margin-top:5px;font-size:0.68rem;">${sc.isCustom ? '✨ Personalizado' : `${scLvl.icon} ${scLvl.name}`}</span>
                  </div>
                </button>
                ${sc.isCustom ? `<button class="btn-ghost-sm sc-del-btn" data-del-scenario="${sc.id}" type="button" title="Remover cenário">🗑️</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </aside>

      <section class="chat-panel" aria-label="Conversa">
        <div class="chat-head">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>${scenario.icon} ${escapeHtml(scenario.title)}</strong>
              <span class="tag tag-blue">${levelMeta.icon} ${levelMeta.name} (${levelMeta.cefr})</span>
            </div>
            <span class="muted" style="font-size:0.8rem;">Tutor ativo: <strong>${tutor.emoji} ${escapeHtml(tutor.name)}</strong> ${state.activeTutor === 'oddi' ? `(${state.oddiIntensity === 'leve' ? 'Leve' : 'Sem Filtro'})` : ''}</span>
          </div>
          <div class="chat-head-controls">
            <button class="pill-btn ${callMode ? 'call-active' : ''}" id="chat-call-mode" type="button" title="Modo conversa contínua sem precisar clicar">${callMode ? '📞 Encerrar chamada' : '📞 Chamada de Voz'}</button>
            <button class="pill-btn" id="chat-autospeak" type="button">${state.autoSpeak ? '🔊 Auto-ouvir: ON' : '🔇 Auto-ouvir: OFF'}</button>
            <button class="pill-btn" id="chat-clear" type="button">🗑️ Limpar</button>
          </div>
        </div>
        ${
          callMode
            ? `<div class="call-mode-banner"><span class="rec-dot"></span><span><strong>Chamada ativa:</strong> ${activeRecorder ? 'ouvindo você agora...' : isSending ? 'processando resposta...' : 'fale assim que a IA terminar de falar!'}</span></div>`
            : ''
        }

        <div class="chat-messages" id="chat-messages">
          ${messages
            .map((m) => {
              if (m.role === 'ai') {
                const showTr = openTranslations.has(m.id) || state.showChatTranslationByDefault;
                return `
                  <div class="msg-wrap ai">
                    <div class="msg-bubble clickable-sentence">${renderClickableChatWords(m.text)}</div>
                    <div class="msg-actions">
                      <button class="btn-ghost-sm" data-say="${escapeHtml(m.text)}" data-rate="1" type="button">🔊 Normal</button>
                      <button class="btn-ghost-sm" data-say="${escapeHtml(m.text)}" data-rate="0.72" type="button">🐢 Devagar</button>
                      <button class="btn-ghost-sm" data-toggle-tr="${m.id}" type="button">🇧🇷 ${showTr ? 'Ocultar tradução' : 'Ver tradução'}</button>
                    </div>
                    ${showTr && m.translationPt ? `<div class="msg-translation">${escapeHtml(m.translationPt)}</div>` : ''}
                  </div>
                `;
              }

              const corr = m.correction;
              return `
                <div class="msg-wrap user">
                  <div class="msg-bubble">${escapeHtml(m.text)}</div>
                  ${corr ? renderCorrectionCard(corr, m.tutorId || state.activeTutor) : ''}
                </div>
              `;
            })
            .join('')}
          ${isSending ? `<div class="msg-wrap ai"><div class="msg-bubble muted">Digitando resposta e corrigindo sua frase...</div></div>` : ''}
        </div>

        <div class="chat-suggestions">
          ${suggestions
            .slice(0, 3)
            .map(
              (s) =>
                `<button class="suggestion-chip" data-suggest="${escapeHtml(s)}" type="button">💡 ${escapeHtml(s)}</button>`
            )
            .join('')}
        </div>

        <form class="chat-composer" id="chat-form">
          <button
            class="mic-btn ${activeRecorder ? 'recording' : ''}"
            id="chat-mic"
            type="button"
            title="${isSpeechRecognitionSupported() ? 'Falar em inglês no microfone' : 'Microfone não suportado neste navegador'}"
            aria-label="Gravar fala"
          >${activeRecorder ? '⏹️' : '🎙️'}</button>
          <input
            id="chat-input"
            type="text"
            placeholder="${lang === 'es' ? 'Fale no microfone ou escreva em espanhol... (ex: Yo gusto de mucho bueno café)' : 'Fale no microfone ou escreva em inglês... (ex: I have 24 years and I am agree)'}"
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
      if (activeScenarioId === delId) activeScenarioId = 'cafe';
      showToast('Cenário removido.');
      renderChatView(root, { showToast });
    });
  });

  root.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopCallMode();
      activeScenarioId = btn.dataset.scenario;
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
        accent: getState().accent,
        rate: 0.96,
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
      speakText(btn.dataset.say, { accent: getState().accent, rate: Number(btn.dataset.rate) || 1 });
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
    const session = startListening({
      accent: getState().accent,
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
  return `
    <div class="correction-card ${hasErr ? 'has-err' : 'perfect'}">
      <div class="corr-head">
        <span class="tag ${hasErr ? 'tag-red' : 'tag-green'}">
          ${hasErr ? `⚠️ ${corr.issues.length} ajuste(s) · Nota ${corr.score}%` : `✅ Perfeito! Nota ${corr.score}%`}
        </span>
        <span class="muted" style="font-size:0.74rem;">Correção ${tutor.emoji} ${escapeHtml(tutor.name)}</span>
      </div>

      <div class="corr-tutor-line">${escapeHtml(corr.tutorComment)}</div>

      ${
        hasErr
          ? corr.issues
              .map(
                (iss) => `
                <div class="corr-issue">
                  <span class="tag" style="font-size:0.66rem;margin-bottom:2px;">${escapeHtml(iss.category)}</span><br/>
                  <span class="corr-wrong">${escapeHtml(iss.wrong)}</span> →
                  <span class="corr-fix">${escapeHtml(iss.fix)}</span>
                  <div class="muted" style="font-size:0.8rem;margin-top:2px;">${escapeHtml(iss.explanationPt)}</div>
                </div>`
              )
              .join('')
          : ''
      }

      ${
        hasErr
          ? `<div style="font-size:0.85rem;"><strong>✅ Corrigida:</strong> ${escapeHtml(corr.corrected)}</div>`
          : ''
      }

      ${
        corr.naturalVersion && corr.naturalVersion !== corr.original
          ? `<div style="font-size:0.84rem;color:var(--accent-blue);"><strong>🗽 Como um nativo diria:</strong> ${escapeHtml(corr.naturalVersion)}</div>`
          : ''
      }

      ${
        corr.userTranslationPt
          ? `<div style="font-size:0.8rem;" class="muted"><strong>🇧🇷 Tradução:</strong> ${escapeHtml(corr.userTranslationPt)}</div>`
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
        history: currentHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
      },
      state.geminiConfig
    );
    if (!data?.ok) throw new Error(data?.error || 'Erro ao processar mensagem.');

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      tutorId: state.activeTutor,
      correction: data.correction,
    };
    const aiMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'ai',
      text: data.reply,
      translationPt: data.replyTranslation,
      engine: data.engine,
    };

    // Capturar erros reais na Revisão Inteligente
    if (data.correction?.hasErrors && Array.isArray(data.correction.issues)) {
      for (const iss of data.correction.issues) {
        logMistake({
          wrong: iss.wrong,
          fix: iss.fix,
          explanationPt: iss.explanationPt,
          translationPt: data.correction.userTranslationPt || '',
          source: `Chat IA (${scenario.title})`,
        });
      }
    }

    // Garantir que a mensagem de abertura fique no histórico quando é o 1º turno
    const seed = currentHistory.length
      ? []
      : [
          {
            id: `open-${scenario.id}`,
            role: 'ai',
            text: scenario.openingEn,
            translationPt: scenario.openingPt,
            engine: 'local',
          },
        ];

    appendChatTurn(scenario.id, [...seed, userMsg, aiMsg]);
    lastSuggestions = Array.isArray(data.suggestions) ? data.suggestions : null;

    if (data.fallbackReason) {
      showToast('Gemini indisponível — usando Motor Local.', 'warn');
    } else if (data.correction?.hasErrors) {
      showToast(`+12 XP · ${data.correction.issues.length} erro(s) salvo(s) na Revisão!`, 'ok');
    } else {
      showToast('+12 XP · Frase limpa!', 'ok');
    }

    if (callMode || getState().autoSpeak) {
      speakText(data.reply, {
        accent: getState().accent,
        rate: 0.96,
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
