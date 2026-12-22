/**
 * View: Laboratório de Pronúncia estilo ELSA Speak
 * 18 treinos nas 6 dificuldades clássicas de brasileiros, IPA, áudio US/UK
 * (normal e devagar), mapa de calor palavra por palavra e avaliação 0-100%.
 */

import { getPronunciationCategories, getPronunciationDrills } from '../data/scenarios.js?v=20261222h';
import { getLevelMeta } from '../data/curriculum.js?v=20261222h';
import { getTutor, pickTutorReaction } from '../data/tutors.js?v=20261222h';
import { getState, recordPronunciationScore, isExplorationLevel } from '../services/storage.js?v=20261222h';
import { aiPronunciationCoach, buildLocalPronunciationTips } from '../services/supabaseClient.js?v=20261222h';
import {
  escapeHtml,
  scorePronunciation,
  speakText,
  prefetchSpeech,
  startListening,
  startVoiceRecorder,
  isSpeechRecognitionSupported,
} from '../services/speech.js?v=20261222h';
import { iconSvg, langBadge } from '../utils/icons.js?v=20261222h';

let activeLang = 'en';
let activeCategory = 'all';
let activeDrillId = '';
let lastEval = null;
let typedTest = '';
let lastInputSource = 'typed'; // 'voice' | 'typed'
let stopRec = null;
let activeMediaRec = null;
let recordedAudioUrl = null;
let aiCoachState = null;
let shadowingPhase = ''; // '' | 'listening' | 'recording'

function renderMiniRing(score, color, label) {
  const safe = Math.max(0, Math.min(100, Number(score) || 0));
  const r = 27;
  const c = 2 * Math.PI * r;
  const off = c * (1 - safe / 100);
  return `
    <div class="phoneme-gauge">
      <div class="phoneme-ring-wrap">
        <svg viewBox="0 0 68 68" width="68" height="68" aria-hidden="true">
          <circle cx="34" cy="34" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="6"></circle>
          <circle cx="34" cy="34" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"
            stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 34 34)"></circle>
        </svg>
        <span class="phoneme-ring-num" style="color:${color};">${safe}%</span>
      </div>
      <span class="muted" style="font-size:0.78rem;font-weight:700;">${escapeHtml(label)}</span>
    </div>`;
}

function accentLabelFor(accent) {
  if (accent === 'es-MX') return 'América Latina (MX)';
  if (accent === 'es-ES') return 'Espanha (ES)';
  if (accent === 'en-GB') return 'Britânico (UK)';
  return 'Americano (US)';
}

function playRecordedVoice(url, showToast) {
  if (!url) {
    showToast?.('Grave sua voz primeiro para ouvir!', 'warn');
    return;
  }
  try {
    const a = new Audio(url);
    a.play().catch(() => showToast?.('Não foi possível reproduzir sua gravação.', 'warn'));
  } catch {
    showToast?.('Não foi possível reproduzir sua gravação.', 'warn');
  }
}

export function renderPronunciationView(root, { showToast }) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  if (lang !== activeLang) {
    activeLang = lang;
    activeCategory = 'all';
    activeDrillId = '';
    lastEval = null;
    typedTest = '';
    lastInputSource = 'typed';
    if (recordedAudioUrl) {
      try { URL.revokeObjectURL(recordedAudioUrl); } catch { /* ignore */ }
      recordedAudioUrl = null;
    }
  }
  const categories = getPronunciationCategories(lang);
  const drills = getPronunciationDrills(lang);
  const tutor = getTutor(state.activeTutor);

  const filtered = drills.filter(
    (d) => activeCategory === 'all' || d.category === activeCategory
  );
  const drill = filtered.find((d) => d.id === activeDrillId) || filtered[0] || drills[0];
  activeDrillId = drill.id;

  const lvl = getLevelMeta(drill.level, lang);
  const bestScore = state.pronunciationScores[drill.id] || 0;
  const drillEntries = drills.map((d) => state.pronunciationScores[d.id]).filter((s) => typeof s === 'number' && s > 0);
  const avgScore = drillEntries.length ? Math.round(drillEntries.reduce((a, b) => a + b, 0) / drillEntries.length) : 0;
  const heroR = 30;
  const heroC = 2 * Math.PI * heroR;
  const heroOff = heroC * (1 - avgScore / 100);
  prefetchSpeech(drill.phrase, { accent: state.accent });

  root.innerHTML = `
    <section class="view-hero-banner" style="--hero-color:#3b82f6;">
      <div class="hero-main">
        <div class="hero-eyebrow">
          <span class="hero-level-pill" style="--lvl-color:#3b82f6;">${iconSvg('mic', 14)} Laboratório de Pronúncia</span>
          <span class="trail-stat-chip">Sotaque: ${accentLabelFor(state.accent)}</span>
        </div>
        <h1 class="hero-title" style="font-size:1.55rem;">Pronúncia · ${langBadge(lang)} ${lang === 'es' ? 'Espanhol' : 'Inglês'}</h1>
        <p class="muted" style="font-size:0.88rem;max-width:600px;">${
          lang === 'es'
            ? 'Treine RR vibrante, J/G forte, Ñ e LL, B/V/D suaves e ritmo com análise palavra por palavra.'
            : 'Treine TH, R americano, -ED, vogais curtas/longas e ritmo com análise palavra por palavra.'
        }</p>
      </div>
      <div class="hero-ring-col">
        <div class="hero-ring-wrap">
          <svg viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
            <circle class="hero-ring-bg" cx="40" cy="40" r="${heroR}"></circle>
            <circle class="hero-ring-fill" cx="40" cy="40" r="${heroR}" style="stroke:#3b82f6;" stroke-dasharray="${heroC.toFixed(2)}" stroke-dashoffset="${heroOff.toFixed(2)}"></circle>
          </svg>
          <span class="hero-ring-label">${avgScore}%</span>
        </div>
        <small class="hero-ring-sub">${drillEntries.length}/${drills.length} treinos</small>
      </div>
    </section>

    <div class="filter-pills" role="tablist" aria-label="Categorias de pronúncia">
      ${categories.map(
        (cat) => `
        <button class="filter-pill ${activeCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}" type="button">
          ${escapeHtml(cat.label)}
        </button>`
      ).join('')}
    </div>

    <div class="pron-grid">
      <div class="drill-list" aria-label="Lista de treinos">
        ${filtered
          .map((d) => {
            const dBest = state.pronunciationScores[d.id];
            const dLvl = getLevelMeta(d.level, lang);
            return `
              <button class="drill-item ${d.id === drill.id ? 'active' : ''}" data-drill-id="${d.id}" type="button">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                  <span class="tag" style="font-size:0.68rem;">${dLvl.icon} ${dLvl.name}</span>
                  ${dBest ? `<span class="tag tag-green" style="font-size:0.68rem;">Melhor: ${dBest}%</span>` : `<span class="muted" style="font-size:0.7rem;">Novo</span>`}
                </div>
                <strong style="font-size:0.9rem;line-height:1.3;">${escapeHtml(d.phrase)}</strong>
              </button>
            `;
          })
          .join('')}
      </div>

      <section class="card pron-studio">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;gap:8px;align-items:center;">
            <span class="tag tag-blue">${lvl.icon} ${lvl.name} (${lvl.cefr})</span>
            ${bestScore ? `<span class="tag tag-green">Recorde: ${bestScore}%</span>` : ''}
          </div>
          <span class="muted" style="font-size:0.8rem;">Foco: <strong>${drill.focusWords.join(', ')}</strong></span>
        </div>

        <div class="pron-phrase-box">
          <div class="pron-phrase">${escapeHtml(drill.phrase)}</div>
          <div class="ipa-text">${escapeHtml(drill.ipa)}</div>
          <div class="audio-controls-row" style="justify-content:center;margin-top:6px;">
            <button class="btn btn-blue btn-sm" id="pron-play-normal" type="button">${iconSvg('volume', 15)} Ouvir normal</button>
            <button class="btn btn-secondary btn-sm" id="pron-play-slow" type="button">Devagar (0.75x)</button>
            <button class="btn btn-primary btn-sm" id="pron-shadow-btn" type="button">
              ${shadowingPhase === 'listening' ? `${iconSvg('headphones', 15)} Ouvindo...` : shadowingPhase === 'recording' ? `${iconSvg('mic', 15)} Repita agora...` : `${iconSvg('headphones', 15)} Shadowing`}
            </button>
            <button class="btn btn-oddi btn-sm" id="pron-record-btn" type="button">
              ${stopRec ? 'Parar' : isSpeechRecognitionSupported() ? `${iconSvg('mic', 15)} Gravar` : 'Mic indisponível'}
            </button>
            ${
              recordedAudioUrl && !stopRec
                ? `<button class="btn btn-secondary btn-sm" id="pron-play-mine" type="button">${iconSvg('play', 14)} Minha voz</button>
                   <button class="btn btn-secondary btn-sm" id="pron-compare-ab" type="button">${iconSvg('repeat', 14)} Comparar A/B</button>`
                : ''
            }
          </div>
          ${
            shadowingPhase
              ? `<div class="shadow-status-banner ${shadowingPhase}">
                  <span>${shadowingPhase === 'listening' ? 'Ouça a frase modelo — o microfone abre automaticamente ao terminar.' : 'Sua vez: repita no mesmo ritmo.'}</span>
                </div>`
              : ''
          }

          ${
            lastEval
              ? `<div class="word-heatmap">
                  ${lastEval.words
                    .map(
                      (w) =>
                        `<button class="heat-word ${w.status}" data-speak-word="${escapeHtml(w.target.replace(/[¿¡.,!?]/g, ''))}" type="button" title="Clique para ouvir · Similaridade: ${w.similarity}%${w.spoken ? ` (ouvido: ${escapeHtml(w.spoken)})` : ''}">${escapeHtml(w.target)}</button>`
                    )
                    .join('')}
                </div>`
              : ''
          }
        </div>

        <div class="pron-tip-box">
          <strong>Dica para brasileiros:</strong> ${escapeHtml(drill.brTip)}
        </div>

        <form id="pron-manual-form" style="display:flex;gap:10px;flex-wrap:wrap;">
          <input
            id="pron-manual-input"
            class="text-input"
            style="flex:1;min-width:220px;"
            type="text"
            placeholder="Sem microfone? Digite para comparar o texto (treino de escrita, sem XP de pronúncia)..."
            value="${escapeHtml(typedTest)}"
          />
          <button class="btn btn-secondary" type="submit">Comparar texto</button>
        </form>

        ${
          lastEval
            ? `
            <div style="display:flex;flex-direction:column;gap:12px;">
              ${
                lastEval.source === 'typed'
                  ? `<div class="info-banner" style="font-size:0.82rem;"><strong>Treino de escrita (texto digitado)</strong> — comparação de palavras sem nota ou XP de pronúncia. Use o botão <strong>Gravar</strong> para pontuar pronúncia falada.</div>`
                  : ''
              }
              <div class="phoneme-report-card">
                <div class="phoneme-gauges">
                  ${renderMiniRing(
                    lastEval.overallScore,
                    lastEval.overallScore >= 80 ? '#10b981' : lastEval.overallScore >= 60 ? '#f59e0b' : '#f43f5e',
                    lastEval.source === 'typed' ? 'Similaridade do texto' : 'Precisão da fala'
                  )}
                  ${renderMiniRing(lastEval.fluencyScore, '#3b82f6', lastEval.source === 'typed' ? 'Completude' : 'Ritmo')}
                </div>
                <div class="phoneme-word-grid">
                  ${(lastEval.words || [])
                    .map(
                      (w) => `
                      <button class="phoneme-chip ${w.status}" data-speak-word="${escapeHtml(w.target.replace(/[¿¡.,!?]/g, ''))}" type="button" title="Ouvir palavra">
                        <strong>${escapeHtml(w.target)}</strong>
                        <small>${w.similarity}%${w.spoken && w.status !== 'correct' ? ` · ouvido: "${escapeHtml(w.spoken)}"` : !w.spoken ? ' · ausente' : ''}</small>
                      </button>`
                    )
                    .join('')}
                </div>
              </div>

              <div class="tutor-comment">
                <strong>${escapeHtml(tutor.name)}:</strong> ${escapeHtml(lastEval.tutorComment)}
              </div>

              <div class="phonetic-coach-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <strong>Dicas de pronúncia</strong>
                  <button class="btn btn-secondary btn-sm" id="btn-pron-ai-coach" type="button">Dica detalhada (IA)</button>
                </div>
                <ul class="coach-tips-list">
                  ${(aiCoachState?.tips || buildLocalPronunciationTips(drill.phrase, lastEval.words || [], lang))
                    .map((t) => `<li>${escapeHtml(t)}</li>`)
                    .join('')}
                </ul>
                ${aiCoachState?.summary ? `<p class="muted" style="font-size:0.82rem;margin-top:6px;"><em>${escapeHtml(aiCoachState.summary)}</em></p>` : ''}
              </div>

              <div class="translation-reveal">
                <span class="translation-reveal-label">${langBadge('PT')} Tradução da frase</span>
                <div class="translation-reveal-pt">${escapeHtml(drill.translationPt)}</div>
                <p class="muted" style="font-size:0.84rem;">${escapeHtml(lastEval.tipPt)}</p>
              </div>
            </div>
          `
            : `<p class="muted" style="text-align:center;font-size:0.84rem;">Grave sua voz para avaliar pronúncia ou digite acima para comparar o texto.</p>`
        }
      </section>
    </div>
  `;

  root.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      lastEval = null;
      typedTest = '';
      renderPronunciationView(root, { showToast });
    });
  });

  root.querySelectorAll('[data-drill-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeDrillId = btn.dataset.drillId;
      lastEval = null;
      typedTest = '';
      renderPronunciationView(root, { showToast });
    });
  });

  root.querySelector('#pron-play-normal')?.addEventListener('click', () => {
    speakText(drill.phrase, { accent: getState().accent, rate: 1.0 });
  });
  root.querySelector('#pron-play-slow')?.addEventListener('click', () => {
    speakText(drill.phrase, { accent: getState().accent, rate: 0.72 });
  });
  root.querySelector('#pron-play-mine')?.addEventListener('click', () => {
    playRecordedVoice(recordedAudioUrl, showToast);
  });
  root.querySelector('#pron-compare-ab')?.addEventListener('click', () => {
    if (!recordedAudioUrl) return;
    showToast('🔁 Nativo → Sua voz...', 'ok');
    speakText(drill.phrase, {
      accent: getState().accent,
      rate: 0.96,
      onEnd: () => {
        setTimeout(() => playRecordedVoice(recordedAudioUrl, showToast), 260);
      },
    });
  });
  root.querySelector('#pron-shadow-btn')?.addEventListener('click', () => {
    if (!isSpeechRecognitionSupported()) {
      showToast('Seu navegador não suporta microfone nativo para Shadowing. Use Chrome ou Edge!', 'warn');
      return;
    }
    if (shadowingPhase) return;
    shadowingPhase = 'listening';
    renderPronunciationView(root, { showToast });
    speakText(drill.phrase, {
      accent: getState().accent,
      rate: 0.95,
      onEnd: () => {
        if (shadowingPhase !== 'listening') return;
        shadowingPhase = 'recording';
        startVoiceRecorder().then((rec) => {
          if (rec) activeMediaRec = rec;
        }).catch(() => {});
        const session = startListening({
          accent: getState().accent,
          onInterim: (txt) => {
            lastInputSource = 'voice';
            typedTest = txt;
            const inp = root.querySelector('#pron-manual-input');
            if (inp) inp.value = txt;
          },
          onFinal: (txt) => {
            lastInputSource = 'voice';
            typedTest = txt;
            const inp = root.querySelector('#pron-manual-input');
            if (inp) inp.value = txt;
          },
          onError: (msg) => {
            shadowingPhase = '';
            showToast(msg, 'warn');
            renderPronunciationView(root, { showToast });
          },
          onEnd: async () => {
            shadowingPhase = '';
            stopRec = null;
            if (activeMediaRec) {
              const url = await activeMediaRec.stop();
              activeMediaRec = null;
              if (url) {
                if (recordedAudioUrl) {
                  try { URL.revokeObjectURL(recordedAudioUrl); } catch { /* ignore */ }
                }
                recordedAudioUrl = url;
              }
            }
            if (typedTest.trim()) evaluate(typedTest, 'voice');
            else renderPronunciationView(root, { showToast });
          },
        });
        if (session.supported) {
          stopRec = session.stop;
        } else {
          shadowingPhase = '';
        }
        renderPronunciationView(root, { showToast });
      },
    });
  });
  root.querySelectorAll('[data-speak-word]').forEach((btn) => {
    btn.addEventListener('click', () => {
      speakText(btn.dataset.speakWord, { accent: getState().accent, rate: 0.85 });
    });
  });

  const inputEl = root.querySelector('#pron-manual-input');
  inputEl?.addEventListener('input', (e) => {
    lastInputSource = 'typed';
    typedTest = e.target.value;
  });

  const evaluate = (spokenText, source = 'typed') => {
    const clean = spokenText.trim();
    if (!clean) {
      showToast('Fale ou digite a frase antes de comparar.', 'warn');
      return;
    }
    typedTest = clean;
    const isVoice = source === 'voice';
    const result = scorePronunciation(drill.phrase, clean);
    const st = getState();
    const tutorComment = isVoice
      ? result.overallScore >= 85
        ? pickTutorReaction(st.activeTutor, 'pronunciationGood', st.oddiIntensity, result.overallScore)
        : result.overallScore >= 60
          ? pickTutorReaction(st.activeTutor, 'pronunciationMid', st.oddiIntensity, result.overallScore)
          : pickTutorReaction(st.activeTutor, 'pronunciationBad', st.oddiIntensity, result.overallScore)
      : 'Texto comparado. Como foi digitado, não conta como pronúncia nem gera XP de pronúncia — use o microfone para avaliar sua fala.';
    lastEval = { ...result, tutorComment, source };
    aiCoachState = null;
    if (isVoice) {
      const countsForProgress = !isExplorationLevel(drill.level);
      const gained = recordPronunciationScore(drill.id, result.overallScore, { countsForProgress });
      showToast(
        gained > 0
          ? `+${gained} XP · Pronúncia ${result.overallScore}%`
          : countsForProgress ? `Pronúncia avaliada: ${result.overallScore}% (XP já ganho ou limite diário atingido)` : `Pronúncia avaliada: ${result.overallScore}% (exploração livre, sem XP/missão fora da sua trilha)`,
        'ok'
      );
    } else {
      showToast('Comparação de escrita concluída (sem XP de pronúncia).', 'default');
    }
    renderPronunciationView(root, { showToast });
  };

  root.querySelector('#btn-pron-ai-coach')?.addEventListener('click', async (e) => {
    if (!lastEval) return;
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Analisando...';
    try {
      const coach = await aiPronunciationCoach(
        {
          phrase: drill.phrase,
          spoken: typedTest,
          score: lastEval.overallScore,
          wordResults: lastEval.words || [],
          lang,
        },
        getState().geminiConfig
      );
      aiCoachState = coach;
      showToast('Feedback fonético pronto!', 'ok');
      renderPronunciationView(root, { showToast });
    } catch {
      btn.disabled = false;
      btn.textContent = '🤖 Dica detalhada da IA';
    }
  });

  root.querySelector('#pron-manual-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    evaluate(inputEl?.value || '', lastInputSource === 'voice' ? 'voice' : 'typed');
  });

  root.querySelector('#pron-record-btn')?.addEventListener('click', async () => {
    shadowingPhase = '';
    if (stopRec) {
      stopRec();
      stopRec = null;
      if (activeMediaRec) {
        const url = await activeMediaRec.stop();
        activeMediaRec = null;
        if (url) {
          if (recordedAudioUrl) {
            try { URL.revokeObjectURL(recordedAudioUrl); } catch { /* ignore */ }
          }
          recordedAudioUrl = url;
        }
      }
      renderPronunciationView(root, { showToast });
      return;
    }
    startVoiceRecorder().then((rec) => {
      if (rec) activeMediaRec = rec;
    }).catch(() => {});
    const session = startListening({
      accent: getState().accent,
      onInterim: (txt) => {
        lastInputSource = 'voice';
        typedTest = txt;
        if (inputEl) inputEl.value = txt;
      },
      onFinal: (txt) => {
        lastInputSource = 'voice';
        typedTest = txt;
        if (inputEl) inputEl.value = txt;
      },
      onError: (msg) => showToast(msg, 'warn'),
      onEnd: async () => {
        stopRec = null;
        if (activeMediaRec) {
          const url = await activeMediaRec.stop();
          activeMediaRec = null;
          if (url) {
            if (recordedAudioUrl) {
              try { URL.revokeObjectURL(recordedAudioUrl); } catch { /* ignore */ }
            }
            recordedAudioUrl = url;
          }
        }
        if (typedTest.trim()) evaluate(typedTest);
        else renderPronunciationView(root, { showToast });
      },
    });
    if (session.supported) {
      stopRec = session.stop;
      renderPronunciationView(root, { showToast });
    } else if (activeMediaRec) {
      activeMediaRec.cancel();
      activeMediaRec = null;
    }
  });
}
