/**
 * View: Laboratório de Pronúncia estilo ELSA Speak
 * 18 treinos nas 6 dificuldades clássicas de brasileiros, IPA, áudio US/UK
 * (normal e devagar), mapa de calor palavra por palavra e avaliação 0-100%.
 */

import { getPronunciationCategories, getPronunciationDrills } from '../data/scenarios.js?v=20261221n';
import { getLevelMeta } from '../data/curriculum.js?v=20261221n';
import { getTutor, pickTutorReaction } from '../data/tutors.js';
import { getState, recordPronunciationScore } from '../services/storage.js?v=20261221n';
import { aiPronunciationCoach, buildLocalPronunciationTips } from '../services/supabaseClient.js?v=20261221n';
import {
  escapeHtml,
  scorePronunciation,
  speakText,
  prefetchSpeech,
  startListening,
  startVoiceRecorder,
  isSpeechRecognitionSupported,
} from '../services/speech.js?v=20261221n';

let activeLang = 'en';
let activeCategory = 'all';
let activeDrillId = '';
let lastEval = null;
let typedTest = '';
let stopRec = null;
let activeMediaRec = null;
let recordedAudioUrl = null;
let aiCoachState = null;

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
  prefetchSpeech(drill.phrase, { accent: state.accent });

  root.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Laboratório de Pronúncia (${lang === 'es' ? '🇪🇸 Espanhol' : '🇺🇸 Inglês'})</h1>
        <p>${
          lang === 'es'
            ? 'Domine os sons que mais entregam o Portunhol (RR vibrante, J/G forte, Ñ & LL, B/V/D suave, Z/C e ritmo natural) com nota palavra por palavra.'
            : 'Domine os sons que mais entregam o sotaque brasileiro (TH, R americano, -ED, vogais curtas/longas, letras mudas e <em>connected speech</em>) com nota palavra por palavra.'
        }</p>
      </div>
      <span class="tag tag-blue">Sotaque ativo: ${accentLabelFor(state.accent)}</span>
    </div>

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
            <button class="btn btn-blue btn-sm" id="pron-play-normal" type="button">🔊 Ouvir normal</button>
            <button class="btn btn-secondary btn-sm" id="pron-play-slow" type="button">🐢 Devagar (0.70x)</button>
            <button class="btn btn-oddi" id="pron-record-btn" type="button">
              ${stopRec ? '⏹️ Parar gravação' : isSpeechRecognitionSupported() ? '🎙️ Gravar minha voz' : '🎙️ Mic indisponível'}
            </button>
            ${
              recordedAudioUrl && !stopRec
                ? `<button class="btn btn-secondary btn-sm" id="pron-play-mine" type="button">▶️ Ouvir minha voz</button>`
                : ''
            }
          </div>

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
          <strong>🎯 Dica para brasileiros:</strong> ${escapeHtml(drill.brTip)}
        </div>

        <form id="pron-manual-form" style="display:flex;gap:10px;flex-wrap:wrap;">
          <input
            id="pron-manual-input"
            class="text-input"
            style="flex:1;min-width:220px;"
            type="text"
            placeholder="Sua fala captada (ou digite aqui para testar o avaliador sem microfone)..."
            value="${escapeHtml(typedTest)}"
          />
          <button class="btn btn-primary" type="submit">Avaliar pronúncia</button>
        </form>

        ${
          lastEval
            ? `
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div class="score-row">
                <div class="score-box">
                  <span class="muted">Precisão geral</span>
                  <strong style="color:${lastEval.overallScore >= 80 ? 'var(--primary)' : lastEval.overallScore >= 60 ? 'var(--warn)' : 'var(--accent-oddi)'}">${lastEval.overallScore}%</strong>
                </div>
                <div class="score-box">
                  <span class="muted">Ritmo &amp; Fluência</span>
                  <strong>${lastEval.fluencyScore}%</strong>
                </div>
              </div>

              <div class="tutor-comment">
                <strong>${tutor.emoji} ${escapeHtml(tutor.name)}:</strong> ${escapeHtml(lastEval.tutorComment)}
              </div>

              <div class="phonetic-coach-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <strong>🧠 Coach Fonético em Tempo Real</strong>
                  <button class="btn btn-secondary btn-sm" id="btn-pron-ai-coach" type="button">🤖 Dica detalhada da IA</button>
                </div>
                <ul class="coach-tips-list">
                  ${(aiCoachState?.tips || buildLocalPronunciationTips(drill.phrase, lastEval.words || [], lang))
                    .map((t) => `<li>${escapeHtml(t)}</li>`)
                    .join('')}
                </ul>
                ${aiCoachState?.summary ? `<p class="muted" style="font-size:0.82rem;margin-top:6px;"><em>${escapeHtml(aiCoachState.summary)} (${aiCoachState.engine === 'gemini' ? 'Gemini IA' : 'Coach Local'})</em></p>` : ''}
              </div>

              <div class="translation-reveal">
                <span class="translation-reveal-label">🇧🇷 Tradução da frase</span>
                <div class="translation-reveal-pt">${escapeHtml(drill.translationPt)}</div>
                <p class="muted" style="font-size:0.84rem;">${escapeHtml(lastEval.tipPt)}</p>
              </div>
            </div>
          `
            : `<p class="muted" style="text-align:center;font-size:0.84rem;">Grave sua voz ou clique em "Avaliar pronúncia" para ver o mapa de calor palavra por palavra e a tradução.</p>`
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
  root.querySelectorAll('[data-speak-word]').forEach((btn) => {
    btn.addEventListener('click', () => {
      speakText(btn.dataset.speakWord, { accent: getState().accent, rate: 0.85 });
    });
  });

  const inputEl = root.querySelector('#pron-manual-input');
  inputEl?.addEventListener('input', (e) => {
    typedTest = e.target.value;
  });

  const evaluate = (spokenText) => {
    const clean = spokenText.trim();
    if (!clean) {
      showToast('Fale ou digite a frase antes de avaliar.', 'warn');
      return;
    }
    typedTest = clean;
    const result = scorePronunciation(drill.phrase, clean);
    const st = getState();
    const tutorComment =
      result.overallScore >= 85
        ? pickTutorReaction(st.activeTutor, 'pronunciationGood', st.oddiIntensity, result.overallScore)
        : result.overallScore >= 60
          ? pickTutorReaction(st.activeTutor, 'pronunciationMid', st.oddiIntensity, result.overallScore)
          : pickTutorReaction(st.activeTutor, 'pronunciationBad', st.oddiIntensity, result.overallScore);
    lastEval = { ...result, tutorComment };
    aiCoachState = null;
    recordPronunciationScore(drill.id, result.overallScore);
    showToast(`+${result.overallScore >= 80 ? 15 : 8} XP · Pronúncia ${result.overallScore}%`, 'ok');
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
    evaluate(inputEl?.value || '');
  });

  root.querySelector('#pron-record-btn')?.addEventListener('click', async () => {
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
        typedTest = txt;
        if (inputEl) inputEl.value = txt;
      },
      onFinal: (txt) => {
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
