/**
 * View: Trilha Gamificada (5 Níveis + Player de Lição estilo Duolingo/Busuu)
 * Com guia de gramática, 6 tipos de exercício e TRADUÇÃO + CORREÇÃO reveladas
 * SOMENTE APÓS responder cada exercício.
 */

import {
  STUDY_PLANS,
  getLevels,
  getLevelMeta,
  getLessonsByLevel,
  getLessonById,
  getChaptersByLevel,
  getChapterLessons,
  getTotalCourseStats,
  buildChapterPracticeLesson,
  buildLevelInfinitePractice,
  buildWeaknessDrillLesson,
  buildCompleteSkillPractice,
  buildBandExitExamLesson,
  getBandProgress,
  CEFR_BANDS,
  getStudyPlan,
  getLevelWorkload,
} from '../data/curriculum.js?v=20261223e';
import {
  buildCorrectionDiff,
  evaluateChoiceQuestions,
  evaluateOpenResponse,
  scoreDictation,
  scoreExitExam,
  EXIT_EXAM_PASS_PERCENT,
} from '../services/learningEngine.js?v=20261223e';
import { resolveStaticAudioPath } from '../data/audioManifest.js?v=20261223e';
import { getTutor, pickTutorReaction } from '../data/tutors.js?v=20261223e';
import {
  getState,
  setActiveLanguage,
  updateSettings,
  setDailyPlan,
  completeLesson,
  completePracticeSession,
  saveLessonProgress,
  getSavedLessonProgress,
  logMistake,
  addVocabToDeck,
  getLevelProgress,
  getDailyMissions,
  claimDailyMissionChest,
  getOpenMistakesCount,
  isExplorationLevel,
  recordExitExamResult,
  getExitExamResult,
  getReviewQueueForLang,
} from '../services/storage.js?v=20261223e';
import {
  downloadChapterAudioPack,
  getChapterOfflineState,
} from '../services/offlineManager.js?v=20261223e';
import {
  escapeHtml,
  isSameAnswer,
  isSameEnglishAnswer,
  scorePronunciation,
  speakEnglish,
  speakText,
  prefetchSpeech,
  subscribeSpeechBusy,
  stopSpeaking,
  startListening,
  startVoiceRecorder,
  isSpeechRecognitionSupported,
  isNeuralVoiceReady,
} from '../services/speech.js?v=20261223e';
import { aiCheckText } from '../services/supabaseClient.js?v=20261223e';
import { playSfx, unlockSfx } from '../services/sfx.js?v=20261224c';
import { getDailyPill } from '../data/audioPills.js?v=20261223e';
import { iconSvg, langBadge } from '../utils/icons.js?v=20261223e';

function normWordToken(w) {
  return String(w || '')
    .toLowerCase()
    .replace(/[^a-z0-9áéíóúñçãõàâêîôûü']/gi, '')
    .trim();
}

function isSubsequenceInOrder(order, words, answerTokens) {
  if (answerTokens.length < 3) return false;
  let ai = 0;
  for (const idx of order) {
    if (normWordToken(words[idx]) === answerTokens[ai]) {
      ai += 1;
      if (ai === answerTokens.length) return true;
    }
  }
  return false;
}

export function buildShuffledWordOrder(words = [], answerEn = '') {
  const n = Array.isArray(words) ? words.length : 0;
  if (n <= 1) return Array.from({ length: n }, (_, i) => i);
  const identity = Array.from({ length: n }, (_, i) => i);
  const answerTokens = String(answerEn || '')
    .split(/\s+/)
    .map(normWordToken)
    .filter(Boolean);
  const normAnswer = answerTokens.join(' ');

  for (let attempt = 0; attempt < 36; attempt += 1) {
    const arr = [...identity];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const sameIdentity = arr.every((v, i) => v === i);
    if (sameIdentity) continue;
    const prefix = arr
      .slice(0, answerTokens.length)
      .map((i) => normWordToken(words[i]))
      .join(' ');
    if (normAnswer && prefix === normAnswer) continue;
    if (isSubsequenceInOrder(arr, words, answerTokens)) continue;
    return arr;
  }

  return [...identity].reverse();
}

function getWordBankOrder(exIndex, ex) {
  if (!activePlayer) return Array.from({ length: (ex.words || []).length }, (_, i) => i);
  activePlayer.wordBankOrders = activePlayer.wordBankOrders || {};
  if (!Array.isArray(activePlayer.wordBankOrders[exIndex]) || activePlayer.wordBankOrders[exIndex].length !== (ex.words || []).length) {
    activePlayer.wordBankOrders[exIndex] = buildShuffledWordOrder(ex.words || [], ex.answerEn || '');
  }
  return activePlayer.wordBankOrders[exIndex];
}

let activePlayer = null;
let playerKeyHandler = null;
let levelSheetEscHandler = null;
const chapterOpenState = new Map(); // `${lang}:${level}:${ch.id}` -> boolean

function renderConfettiBurst() {
  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  return `<div class="confetti-burst" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => {
    const left = 6 + ((i * 5.2) % 88);
    const delay = (i % 6) * 0.07;
    const color = colors[i % colors.length];
    return `<span class="confetti-piece" style="left:${left}%;background:${color};animation-delay:${delay}s;"></span>`;
  }).join('')}</div>`;
}

function attachPlayerKeyHandler() {
  detachPlayerKeyHandler();
  playerKeyHandler = (e) => {
    if (!activePlayer) {
      detachPlayerKeyHandler();
      return;
    }
    const modal = document.getElementById('lesson-modal');
    if (!modal || modal.hidden) {
      detachPlayerKeyHandler();
      return;
    }
    const tag = (e.target?.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const { lesson, phase, index } = activePlayer;
    if (phase === 'grammar') {
      if (e.key === 'Enter') {
        e.preventDefault();
        cleanupActiveAudio(false);
        activePlayer.phase = 'exercise';
        activePlayer.autoSpokenKey = '';
        renderPlayer();
      } else if (e.key === 'r' || e.key === 'R') {
        const sample = lesson.grammarGuide?.examples?.[0]?.en;
        if (sample) speakText(sample, { accent: getState().accent, rate: 0.96 });
      }
      return;
    }
    if (phase !== 'exercise') return;
    const ex = lesson.exercises[index];
    if (!ex) return;

    if (e.key === 'r' || e.key === 'R') {
      const sample = activePlayer.checked ? ex.answerEn : (ex.audioText || ex.targetPhrase || ex.answerEn);
      if (sample) speakText(sample, { accent: getState().accent, rate: 0.96 });
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (activePlayer.checked) advanceExercise();
      else if (isExerciseReadyToCheck(ex)) verifyCurrentExercise();
      return;
    }
    if (!activePlayer.checked && ex.type === 'multiple-choice' && ['1', '2', '3', '4'].includes(e.key)) {
      const optIdx = Number(e.key) - 1;
      if (optIdx >= 0 && optIdx < (ex.options || []).length) {
        activePlayer.selectedIndex = optIdx;
        if (getState().autoSpeak !== false && isTargetLanguageOptions(ex) && ex.options[optIdx]) {
          speakText(ex.options[optIdx], { accent: getState().accent, rate: 0.96 });
        }
        renderPlayer();
      }
    }
  };
  document.addEventListener('keydown', playerKeyHandler);
}

function detachPlayerKeyHandler() {
  if (playerKeyHandler) {
    document.removeEventListener('keydown', playerKeyHandler);
    playerKeyHandler = null;
  }
}

function isTargetLanguageOptions(ex) {
  return !/significa|quer dizer|achou o show|ele quer dizer/i.test(ex?.promptPt || '');
}

function exerciseTypeLabel(type) {
  const map = {
    'multiple-choice': 'Múltipla escolha',
    'word-bank': 'Montar frase',
    'fill-blank': 'Completar lacuna',
    listening: 'Escuta (Listening)',
    speaking: 'Fala (Speaking)',
    'error-hunt': 'Caça ao erro',
    dialogue: 'Diálogo (ouvir antes de ler)',
    reading: 'Leitura e compreensão',
    dictation: 'Ditado',
    'free-writing': 'Escrita livre',
    'open-speaking': 'Fala espontânea',
  };
  return map[type] || 'Exercício';
}


const LESSON_ART = [
  ['linear-gradient(145deg,#fde68a,#f59e0b)','👋'],['linear-gradient(145deg,#99f6e4,#0d9488)','🌍'],
  ['linear-gradient(145deg,#bfdbfe,#2563eb)','💼'],['linear-gradient(145deg,#ddd6fe,#7c3aed)','🎙️'],
  ['linear-gradient(145deg,#fecdd3,#e11d48)','☕'],['linear-gradient(145deg,#a7f3d0,#059669)','🧭'],
  ['linear-gradient(145deg,#fde68a,#d97706)','✈️'],['linear-gradient(145deg,#bae6fd,#0284c7)','🏠'],
  ['linear-gradient(145deg,#fbcfe8,#db2777)','🎬'],['linear-gradient(145deg,#c7d2fe,#4f46e5)','📚'],
];
function lessonArt(lesson, pct = 0, ringState = '') {
  const seed = String(lesson.id || lesson.title || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const [bg, icon] = LESSON_ART[seed % LESSON_ART.length];
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  // Círculo/anel em volta da imagem, com margem visível entre a imagem
  // e o anel; o anel mostra o progresso da lição em cinza/grafite.
  return `<span class="lesson-art-ring ${ringState}" style="--ring-pct:${clamped}%" aria-hidden="true"><span class="lesson-art" style="background:${bg}">${icon}</span>${ringState === 'is-done' ? '<span class="lesson-art-check">✓</span>' : ''}</span>`;
}
function lessonSeals(lesson) {
  const types = new Set((lesson.exercises || []).map((e) => e.type));
  const seals = [];
  if (types.has('listening') || types.has('dictation') || types.has('dialogue')) seals.push('<span class="lesson-seal seal-blue">🎧 Escuta</span>');
  if (types.has('speaking') || types.has('open-speaking')) seals.push('<span class="lesson-seal seal-green">🗣️ Fala</span>');
  if (types.has('free-writing') || types.has('fill-blank')) seals.push('<span class="lesson-seal seal-green">✍️ Escrita</span>');
  if (types.has('word-bank') || types.has('reading')) seals.push('<span class="lesson-seal seal-amber">🧩 Frases</span>');
  return seals.slice(0, 3).join('');
}

export function renderTrailView(root, { showToast, navigate }) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const langName = lang === 'es' ? 'Espanhol' : 'Inglês';
  const levels = getLevels(lang);
  const levelMeta = getLevelMeta(state.activeLevel, lang);
  const lessons = getLessonsByLevel(state.activeLevel, lang);
  const chapters = getChaptersByLevel(state.activeLevel, lang);
  const courseStats = getTotalCourseStats(lang);
  const lvlProg = getLevelProgress(state.activeLevel, lang);
  const workload = getLevelWorkload(state.activeLevel, lang);
  const activePlan = getStudyPlan(state.dailyMinutes || 15);
  const tutor = getTutor(state.activeTutor);
  const remainingMinutes = lessons
    .filter((l) => !state.completedLessons[l.id])
    .reduce((sum, l) => sum + (l.durationMin || 5), 0);
  const estDays = remainingMinutes > 0 ? Math.max(1, Math.ceil(remainingMinutes / activePlan.minutes)) : 0;
  const exploring = isExplorationLevel(state.activeLevel, state);
  const trackMeta = getLevelMeta(state.trackLevel || state.activeLevel, lang);
  const inProgLesson = lessons.find((l) => {
    const sp = state.inProgressLessons?.[l.id];
    return !state.completedLessons[l.id] && sp && sp.index > 0 && sp.index < l.exercises.length;
  });
  const nextLesson = inProgLesson || lessons.find((l) => !state.completedLessons[l.id]) || lessons[0];
  const nextSavedProg = nextLesson ? state.inProgressLessons?.[nextLesson.id] : null;
  const hasResume = Boolean(nextLesson && !state.completedLessons[nextLesson.id] && nextSavedProg && nextSavedProg.index > 0 && nextSavedProg.index < nextLesson.exercises.length);

  const dailyPill = getDailyPill(lang);
  const pillDone = Boolean(state.completedPills?.[dailyPill.id]);
  const dailyPct = Math.min(100, Math.round(((state.dailyXp || 0) / Math.max(1, state.dailyGoal || 80)) * 100));
  const ringR = 32;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - dailyPct / 100);
  const heroR = 32;
  const heroC = 2 * Math.PI * heroR;
  const heroOffset = heroC * (1 - lvlProg.percent / 100);
  const isNextLessonDone = nextLesson ? Boolean(state.completedLessons[nextLesson.id]) : false;
  const missions = getDailyMissions(state);
  const enStats = getTotalCourseStats('en');
  const esStats = getTotalCourseStats('es');
  const enDone = getLevels('en').reduce((acc, l) => acc + getLevelProgress(l.id, 'en').done, 0);
  const esDone = getLevels('es').reduce((acc, l) => acc + getLevelProgress(l.id, 'es').done, 0);
  const enPct = enStats.lessonsCount ? Math.round((enDone / enStats.lessonsCount) * 100) : 0;
  const esPct = esStats.lessonsCount ? Math.round((esDone / esStats.lessonsCount) * 100) : 0;
  const openMistakesCount = getOpenMistakesCount(lang, state);
  const levelBands = CEFR_BANDS.filter((b) => b.levelId === state.activeLevel);
  const reviewQueue = getReviewQueueForLang(lang, state);

  root.innerHTML = `
    <div class="trail-workspace">
      <div class="trail-stage">
        <div class="busuu-trail-header">
          <div class="busuu-level-row">
            <button
              class="busuu-level-trigger"
              id="trail-level-trigger"
              type="button"
              aria-haspopup="dialog"
              aria-expanded="false"
              aria-controls="trail-level-sheet"
            >
              <span class="busuu-level-name">${escapeHtml(levelMeta.name)}</span>
              ${levelMeta.id === 'nativo' ? '' : `<span class="busuu-level-cefr">${escapeHtml(levelMeta.cefr)}</span>`}
              ${iconSvg('chevronDown', 20, 'busuu-level-chevron')}
            </button>
            <span class="busuu-level-lessons-meta">${lvlProg.done}/${lvlProg.total} lições</span>
          </div>
          <div
            class="busuu-progress-track"
            role="progressbar"
            aria-label="Progresso em ${escapeHtml(levelMeta.name)}"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="${lvlProg.percent}"
          >
            <div class="busuu-progress-bar" style="width:${lvlProg.percent}%;"></div>
            <span class="busuu-progress-pill">${lvlProg.percent}%</span>
          </div>
        </div>

        <div class="busuu-level-sheet-backdrop" id="trail-level-sheet" hidden>
          <div class="busuu-level-sheet" role="dialog" aria-modal="true" aria-labelledby="trail-level-sheet-title">
            <div class="busuu-sheet-handle" aria-hidden="true"></div>
            <div class="busuu-sheet-head">
              <div>
                <h2 id="trail-level-sheet-title">Escolher nível</h2>
                <p class="muted">${escapeHtml(langName)} · Do iniciante ao nativo</p>
              </div>
              <button class="icon-btn" id="trail-level-sheet-close" type="button" aria-label="Fechar">${iconSvg('x', 16)}</button>
            </div>
            <div class="busuu-level-list">
              ${levels
                .map((lvl) => {
                  const isActive = lvl.id === state.activeLevel;
                  const isTrack = lvl.id === (state.trackLevel || state.activeLevel);
                  const prog = getLevelProgress(lvl.id, lang);
                  return `
                    <button
                      class="busuu-level-option ${isActive ? 'active' : ''}"
                      style="--lvl-color:${lvl.color}"
                      data-level-id="${lvl.id}"
                      type="button"
                    >
                      <div class="busuu-level-opt-top">
                        <span class="busuu-level-cefr-badge">${escapeHtml(lvl.cefr)}</span>
                        <div class="busuu-level-opt-title">
                          <strong>${escapeHtml(lvl.name)}</strong>
                          ${isTrack ? '<span class="busuu-track-tag">Sua trilha</span>' : ''}
                        </div>
                        <span class="busuu-level-opt-status">${isActive ? iconSvg('check', 16) : `${prog.percent}%`}</span>
                      </div>
                      <p class="busuu-level-opt-desc">${escapeHtml(lvl.tagline)}</p>
                      <div class="busuu-level-opt-foot">
                        <div class="busuu-level-opt-bar"><span style="width:${prog.percent}%;"></span></div>
                        <span>${prog.done}/${prog.total} lições</span>
                      </div>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>

        ${exploring ? `
          <section class="exploration-banner" aria-label="Exploração livre">
            <span><strong>Exploração livre</strong> — XP conta só em ${escapeHtml(trackMeta.name)}.</span>
            <div class="exploration-actions">
              <button class="btn btn-secondary btn-sm" id="exploration-set-track" type="button">Usar como minha trilha</button>
              <button class="btn btn-primary btn-sm" id="exploration-back" type="button">Voltar para ${escapeHtml(trackMeta.name)}</button>
            </div>
          </section>` : ''}

        <div class="chapters-stack path-units-stack">
          ${chapters
            .map((ch, chIdx) => {
              const chLessons = getChapterLessons(ch.id, lang);
              const chDone = chLessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
              const chPct = chLessons.length ? Math.round((chDone / chLessons.length) * 100) : 0;

              return `
                <section class="unit-card is-open is-continuous ${chPct === 100 ? 'completed' : ''}" style="--lvl-color:${levelMeta.color}">
                  ${
                    chIdx > 0
                      ? `<div class="chapter-transition" aria-hidden="true">
                          <span class="chapter-transition-line"></span>
                          <span class="chapter-transition-pill">Capítulo ${escapeHtml(String(ch.order))}</span>
                          <span class="chapter-transition-line"></span>
                        </div>`
                      : ''
                  }
                  <header class="unit-banner unit-banner-continuous">
                    <div class="unit-banner-left">
                      <div class="unit-banner-icon" aria-hidden="true">${ch.order}</div>
                      <div style="min-width:0;">
                        <div class="unit-banner-kicker">
                          <span>CAPÍTULO ${escapeHtml(String(ch.order))}</span>
                          <span>•</span>
                          <span>${chPct === 100 ? 'CONCLUÍDO' : `${chDone}/${chLessons.length} LIÇÕES`}</span>
                        </div>
                        <h3>${escapeHtml(ch.title)}</h3>
                        <p>${escapeHtml(ch.subtitle)}</p>
                      </div>
                    </div>
                    <div class="unit-banner-right">
                      <div class="unit-ring-chip">
                        <div class="level-mini-bar"><div class="level-mini-fill" style="width:${chPct}%;"></div></div>
                        <span>${chPct}%</span>
                      </div>
                      <button class="unit-offline-btn" data-offline-chapter="${ch.id}" type="button" title="Salvar áudios deste capítulo para uso offline">${iconSvg('download', 13)} Offline</button>
                      <button class="unit-practice-btn" data-practice-chapter="${ch.id}" type="button">Treinar</button>
                    </div>
                  </header>

                  <div class="roadmap-list">
                      ${chLessons
                        .map((lesson, idx) => {
                          const done = state.completedLessons[lesson.id];
                          const savedP = !done ? state.inProgressLessons?.[lesson.id] : null;
                          const inProg = Boolean(savedP && savedP.index > 0 && savedP.index < lesson.exercises.length);
                          const isNext = Boolean(nextLesson && nextLesson.id === lesson.id && !done);
                          const isCp = Boolean(lesson.isCheckpoint || lesson.isFinalExam);
                          const isFirst = idx === 0;
                          const isLast = idx === chLessons.length - 1;
                          const prevDone = idx > 0 ? Boolean(state.completedLessons[chLessons[idx - 1].id]) : false;

                          if (isCp) {
                            return `
                              <div class="roadmap-milestone-row ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''}">
                                <div class="roadmap-rail" aria-hidden="true">
                                  <span class="roadmap-line-top ${isFirst ? 'is-empty' : ''} ${prevDone ? 'is-lit' : ''}"></span>
                                  <span class="roadmap-milestone-dot">${done ? '✓' : '★'}</span>
                                  <span class="roadmap-line-bottom ${isLast ? 'is-empty' : ''} ${done ? 'is-lit' : ''}"></span>
                                </div>
                                <button
                                  class="roadmap-milestone-card ${done ? 'done' : ''} ${isNext ? 'is-next' : ''}"
                                  data-start-lesson="${lesson.id}"
                                  type="button"
                                >
                                  <span class="milestone-icon">${done ? iconSvg('check', 18) : iconSvg('trophy', 18)}</span>
                                  <span class="milestone-copy">
                                    <span class="milestone-kicker">${lesson.isFinalExam ? 'PROVA FINAL DO NÍVEL' : 'CHECKPOINT DO CAPÍTULO'}</span>
                                    <strong>${escapeHtml(lesson.title)}</strong>
                                    <small>${lesson.exercises.length} exercícios · ~${lesson.durationMin} min · ${done ? `Recorde ${done.bestAccuracy}%` : inProg ? `Em andamento (${savedP.index} de ${lesson.exercises.length} concluídos · próximo: exercício ${savedP.index + 1})` : exploring ? 'Exploração · sem XP' : `+${lesson.xp} XP`}</small>
                                  </span>
                                  <span class="milestone-cta">${done ? 'Revisar' : inProg ? 'Retomar' : isNext ? 'Começar' : 'Abrir'}</span>
                                  ${lessonArt(lesson, done ? 100 : inProg ? (savedP.index / lesson.exercises.length) * 100 : isNext ? 100 : 0, done ? 'is-done' : isNext ? 'is-next' : inProg ? 'is-progress' : '')}
                                </button>
                              </div>
                            `;
                          }

                          return `
                            <div class="roadmap-row ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''}">
                              <div class="roadmap-rail">
                                <span class="roadmap-line-top ${isFirst ? 'is-empty' : ''} ${prevDone ? 'is-lit' : ''}" aria-hidden="true"></span>
                                <button
                                  class="roadmap-node ${done ? 'done' : ''} ${isNext ? 'is-next' : ''}"
                                  data-start-lesson="${lesson.id}"
                                  type="button"
                                  aria-label="${escapeHtml(`Lição ${lesson.order}: ${lesson.title}`)}"
                                >
                                  <span class="rm-node-icon">${done ? iconSvg('check', 15) : lesson.order}</span>
                                </button>
                                <span class="roadmap-line-bottom ${isLast ? 'is-empty' : ''} ${done ? 'is-lit' : ''}" aria-hidden="true"></span>
                              </div>
                              <button class="roadmap-card ${done ? 'done' : ''} ${isNext ? 'is-next' : ''}" data-start-lesson="${lesson.id}" type="button">
                                <div class="rm-meta-row">
                                  <span class="rm-lesson-num">Lição ${lesson.order}</span>
                                  ${inProg ? `<span class="rm-next-pill">EM ANDAMENTO · ${savedP.index}/${lesson.exercises.length} concluídos · próximo: ${savedP.index + 1}</span>` : isNext ? `<span class="rm-next-pill">· AGORA</span>` : ''}
                                  <span class="rm-topic-chip">${escapeHtml(lesson.grammarGuide.title)}</span>
                                  <span class="rm-xp-chip ${done ? 'is-done' : ''}">${done ? `${done.bestAccuracy}%` : exploring ? 'Exploração · sem XP' : `+${lesson.xp} XP`}</span>
                                </div>
                                <strong class="rm-title">${escapeHtml(lesson.title)}</strong>
                                <div class="lesson-seals">${lessonSeals(lesson)}</div>
                                <div class="rm-foot">
                                  <span class="rm-stats">${lesson.exercises.length} exercícios · ~${lesson.durationMin} min</span>
                                  <span class="rm-cta">${inProg ? 'Retomar' : isNext ? 'Começar' : done ? 'Revisar' : 'Abrir'}</span>
                                </div>
                                ${lessonArt(lesson, done ? 100 : inProg ? (savedP.index / lesson.exercises.length) * 100 : isNext ? 100 : 0, done ? 'is-done' : isNext ? 'is-next' : inProg ? 'is-progress' : '')}
                              </button>
                            </div>
                          `;
                        })
                        .join('')}
                    </div>
                  </section>
                `;
              })
              .join('')}
        </div>

        <div class="dante-line"><div class="dante-avatar" aria-hidden="true">D</div><div><strong>Dante:</strong> “Depois da lista, revisamos ${openMistakesCount || 3} ${openMistakesCount === 1 ? 'item' : 'itens'} juntos.”</div></div>
        ${nextLesson ? `<button class="btn trail-continue-btn preview-continue" id="hero-start-next" type="button">
            <span class="tcb-play">${iconSvg('play', 16)}</span>
            <span class="tcb-main">${isNextLessonDone ? 'Praticar' : 'Continuar'}: ${escapeHtml(nextLesson.title)}</span>
            <span class="tcb-meta">${lvlProg.percent}%${hasResume ? ` · ex. ${nextSavedProg.index + 1}/${nextLesson.exercises.length}` : ` · ~${nextLesson.durationMin || 5} min`}</span>
          </button>` : ''}

        <details class="card exit-exam-card" aria-label="Faixas, treino completo e prova de saída" style="margin-top:16px;"><summary class="exit-exam-summary">Treino completo e prova de saída</summary>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px;">
            <div>
              <h3 style="margin:0;">Faixas ${levelBands.map((b) => b.id).join(' e ')} · prova de saída</h3>
              <p class="muted" style="font-size:0.84rem;margin-top:4px;max-width:640px;">
                A faixa é concluída com as lições feitas <strong>e</strong> nota mínima de ${EXIT_EXAM_PASS_PERCENT}% na prova cumulativa.
                ${reviewQueue.dueTodayCount ? `Você tem <strong>${reviewQueue.dueTodayCount} revisão(ões) hoje</strong>.` : 'Nenhuma revisão vencendo hoje.'}
              </p>
            </div>
            <button class="btn btn-primary btn-sm" id="btn-skill-practice" type="button">Treino completo</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;margin-top:12px;">
            ${levelBands.map((band) => {
              const bp = getBandProgress(band.id, lang, state.completedLessons);
              const exam = getExitExamResult(band.id, lang, state);
              const bandDone = bp.allLessonsDone && exam?.passed;
              return `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border:1px solid var(--border, rgba(127,127,127,0.25));border-radius:12px;padding:10px 12px;">
                  <div style="min-width:220px;flex:1;">
                    <strong>${escapeHtml(band.label)}</strong>
                    <span class="tag ${bandDone ? 'tag-green' : ''}" style="margin-left:6px;">${bandDone ? 'Concluída' : exam?.passed ? 'Prova OK · faltam lições' : bp.allLessonsDone ? 'Falta a prova' : 'Em andamento'}</span>
                    <div class="muted" style="font-size:0.82rem;margin-top:4px;">
                      ${bp.done}/${bp.total} lições (${bp.percent}%)${exam ? ` · melhor nota ${exam.bestPercent}%` : ' · prova não feita'}
                    </div>
                    <div class="level-mini-bar" style="margin-top:6px;"><div class="level-mini-fill" style="width:${bp.percent}%;"></div></div>
                  </div>
                  <button class="btn btn-secondary btn-sm" data-exit-exam="${band.id}" type="button">${exam ? 'Refazer prova' : 'Fazer prova'} ${band.id}</button>
                </div>`;
            }).join('')}
          </div>
        </details>
      </div>

      <aside class="trail-rail" aria-label="Resumo e ferramentas secundárias">
        <section class="rail-card">
          <div class="rail-goal-row">
            <div class="rail-ring-wrap">
              <svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">
                <circle class="rail-ring-bg" cx="40" cy="40" r="${ringR}"></circle>
                <circle
                  class="rail-ring-fill"
                  cx="40"
                  cy="40"
                  r="${ringR}"
                  stroke-dasharray="${ringC.toFixed(2)}"
                  stroke-dashoffset="${ringOffset.toFixed(2)}"
                ></circle>
              </svg>
              <span class="rail-ring-label">${dailyPct}%</span>
            </div>
            <div style="min-width:0;flex:1;">
              <span class="muted" style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">Meta diária</span>
              <strong style="display:block;font-size:1.12rem;font-variant-numeric:tabular-nums;">${state.dailyXp || 0} / ${state.dailyGoal || 80} XP</strong>
              <span class="muted" style="font-size:0.78rem;">
                ${
                  estDays > 0
                    ? `~${estDays} dia(s) para fechar ${escapeHtml(levelMeta.name)}`
                    : `${escapeHtml(levelMeta.name)} 100% concluído`
                }
              </span>
            </div>
          </div>

        </section>

        <details class="rail-more">
          <summary>Mais: ritmo, missões e ferramentas</summary>
          <div class="rail-more-body">
        <section class="rail-card" aria-label="Ritmo diário">
          <div class="pace-inline rail-pace" role="group" aria-label="Ritmo diário">
            <span class="pace-label">Ritmo</span>
            ${STUDY_PLANS.map(
              (plan) => `
              <button
                class="pace-pill ${activePlan.minutes === plan.minutes ? 'active' : ''}"
                data-plan-min="${plan.minutes}"
                data-plan-xp="${plan.dailyXp}"
                type="button"
              >${plan.minutes}m</button>`
            ).join('')}
          </div>
        </section>
        <section class="rail-card rail-missions-card" aria-label="Missões diárias">
          <div class="rail-missions-head">
            <strong>Missões de hoje</strong>
            <span class="tag ${missions.allDone ? 'tag-green' : ''}">${missions.completedCount} de ${missions.total} concluídas</span>
          </div>
          <div class="mission-list">
            ${missions.items
              .map((m) => {
                const mpct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
                return `
                  <button class="mission-row ${m.done ? 'is-done' : ''}" data-mission-tab="${m.actionTab}" type="button">
                    <span class="mission-icon">${m.done ? iconSvg('check', 14) : iconSvg(m.icon, 14)}</span>
                    <div class="mission-body">
                      <div class="mission-top">
                        <span>${escapeHtml(m.title)}${m.desc ? `<small class="mission-desc">${escapeHtml(m.desc)}</small>` : ''}</span>
                        <small>${m.current}/${m.target}</small>
                      </div>
                      <span class="mission-bar"><i style="width:${mpct}%"></i></span>
                    </div>
                  </button>`;
              })
              .join('')}
          </div>
          ${
            missions.claimed
              ? `<div class="mission-claimed-pill">Bônus diário resgatado (+${missions.chestReward} XP)</div>`
              : `<button class="btn btn-secondary btn-sm" id="rail-claim-missions" type="button" style="width:100%;" ${missions.allDone ? '' : 'disabled'}>
                  ${missions.allDone ? `Resgatar bônus (+${missions.chestReward} XP)` : `Conclua as 3 missões (+${missions.chestReward} XP)`}
                </button>`
          }
        </section>

        <section class="rail-card rail-tools-card" aria-label="Treinos e ferramentas">
          <strong style="font-size:0.9rem;">Treinos &amp; ferramentas</strong>
          <div class="rail-tools-list">
            <button class="rail-tool-link" id="rail-blitz-review" type="button">
              ${iconSvg('repeat', 15)}
              <span>Revisão rápida${openMistakesCount ? ` (${openMistakesCount} erro${openMistakesCount > 1 ? 's' : ''})` : ''}</span>
            </button>
            <button class="rail-tool-link" id="btn-infinite-level" type="button">
              ${iconSvg('target', 15)}
              <span>Treino misto do nível</span>
            </button>
            <button class="rail-tool-link" id="rail-start-live" type="button">
              ${iconSvg('mic', 15)}
              <span>Conversar com IA</span>
            </button>
            <button class="rail-tool-link" id="trail-open-placement" type="button">
              ${iconSvg('compass', 15)}
              <span>Teste de nivelamento</span>
            </button>
            <button class="rail-tool-link" id="trail-open-daily-pill" type="button">
              ${iconSvg('headphones', 15)}
              <span>Pílula 1 min: ${escapeHtml(dailyPill.title)}${pillDone ? ' (feita)' : ''}</span>
            </button>
            <button class="rail-tool-link" id="rail-open-league" type="button">
              ${iconSvg('trophy', 15)}
              <span>Ranking semanal</span>
            </button>
          </div>
        </section>
          </div>
        </details>
      </aside>
    </div>
  `;

  root.querySelectorAll('[data-trail-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLang = btn.dataset.trailLang;
      if (getState().activeLanguage === nextLang) return;
      setActiveLanguage(nextLang);
      showToast(nextLang === 'es' ? 'Curso de Espanhol ativado.' : 'Curso de Inglês ativado.', 'ok');
      renderTrailView(root, { showToast, navigate });
    });
  });

  root.querySelectorAll('[data-toggle-chapter]').forEach((hdr) => {
    const toggle = (e) => {
      if (e.target.closest('[data-practice-chapter]') || e.target.closest('[data-offline-chapter]')) return;
      const chId = hdr.dataset.toggleChapter;
      const chKey = `${lang}:${state.activeLevel}:${chId}`;
      const currentlyOpen = hdr.getAttribute('aria-expanded') === 'true';
      chapterOpenState.set(chKey, !currentlyOpen);
      renderTrailView(root, { showToast, navigate });
    };
    hdr.addEventListener('click', toggle);
    hdr.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle(e);
      }
    });
  });

  root.querySelectorAll('[data-plan-min]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.dataset.planMin);
      const xp = Number(btn.dataset.planXp);
      setDailyPlan(mins, xp);
      showToast(`Plano ajustado para ${mins} min/dia (${xp} XP)!`, 'ok');
      renderTrailView(root, { showToast, navigate });
    });
  });

  const openNextLesson = () => {
    if (nextLesson) {
      openLessonPlayer(nextLesson.id, {
        showToast,
        onFinish: () => renderTrailView(root, { showToast, navigate }),
      });
    }
  };
  root.querySelector('#plan-start-next')?.addEventListener('click', openNextLesson);
  root.querySelector('#hero-start-next')?.addEventListener('click', openNextLesson);

  root.querySelector('#exploration-placement')?.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('fluentia:open-placement'));
  });
  root.querySelector('#exploration-set-track')?.addEventListener('click', () => {
    updateSettings({ trackLevel: state.activeLevel });
    showToast(`${levelMeta.name} agora é sua trilha atual. XP e missões voltam a contar aqui.`, 'ok');
    renderTrailView(root, { showToast, navigate });
  });
  root.querySelector('#exploration-back')?.addEventListener('click', () => {
    updateSettings({ activeLevel: state.trackLevel || 'iniciante' });
    renderTrailView(root, { showToast, navigate });
  });

  if (levelSheetEscHandler) {
    document.removeEventListener('keydown', levelSheetEscHandler);
    levelSheetEscHandler = null;
  }
  const levelTrigger = root.querySelector('#trail-level-trigger');
  const levelSheet = root.querySelector('#trail-level-sheet');
  const closeLevelSheet = () => {
    if (levelSheet) levelSheet.hidden = true;
    if (levelTrigger) levelTrigger.setAttribute('aria-expanded', 'false');
    if (levelSheetEscHandler) {
      document.removeEventListener('keydown', levelSheetEscHandler);
      levelSheetEscHandler = null;
    }
  };
  const openLevelSheet = () => {
    if (!levelSheet) return;
    levelSheet.hidden = false;
    if (levelTrigger) levelTrigger.setAttribute('aria-expanded', 'true');
    if (levelSheetEscHandler) document.removeEventListener('keydown', levelSheetEscHandler);
    levelSheetEscHandler = (e) => {
      if (e.key === 'Escape') closeLevelSheet();
    };
    document.addEventListener('keydown', levelSheetEscHandler);
  };
  levelTrigger?.addEventListener('click', openLevelSheet);
  root.querySelector('#trail-level-sheet-close')?.addEventListener('click', closeLevelSheet);
  levelSheet?.addEventListener('click', (e) => {
    if (e.target === levelSheet) closeLevelSheet();
  });

  root.querySelectorAll('[data-level-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeLevelSheet();
      updateSettings({ activeLevel: btn.dataset.levelId });
      if (btn.dataset.levelId !== (state.trackLevel || state.activeLevel)) {
        showToast('Exploração livre: sem trava, mas XP e missões só contam na sua trilha atual.', 'default');
      }
      renderTrailView(root, { showToast, navigate });
    });
  });

  root.querySelector('#btn-infinite-level')?.addEventListener('click', () => {
    const st = getState();
    const infiniteLesson = buildLevelInfinitePractice(
      state.activeLevel,
      st.mistakesLog,
      st.activeLanguage || 'en'
    );
    if (!infiniteLesson || infiniteLesson.exercises.length === 0) return;
    openLessonPlayer(infiniteLesson, {
      showToast,
      onFinish: () => renderTrailView(root, { showToast, navigate }),
    });
  });

  root.querySelector('#btn-skill-practice')?.addEventListener('click', () => {
    const st = getState();
    const skillLesson = buildCompleteSkillPractice(state.activeLevel, st.activeLanguage || 'en');
    if (!skillLesson || !skillLesson.exercises.length) return;
    openLessonPlayer(skillLesson, {
      showToast,
      onFinish: () => renderTrailView(root, { showToast, navigate }),
    });
  });

  root.querySelectorAll('[data-exit-exam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const st = getState();
      const bandId = btn.dataset.exitExam;
      const bp = getBandProgress(bandId, lang, st.completedLessons);
      if (!bp.allLessonsDone || exploring) {
        const reason = exploring
          ? 'Você está em exploração livre fora da sua trilha atual; a prova não gera XP aqui.'
          : `Ainda faltam ${bp.total - bp.done} lição(ões) da faixa ${bandId}. A nota só conclui a faixa com as lições feitas.`;
        const proceed = window.confirm(`${reason} Quer fazer a prova mesmo assim para medir onde você está?`);
        if (!proceed) return;
      }
      const prev = getExitExamResult(bandId, lang, st);
      const examLesson = buildBandExitExamLesson(bandId, lang, (prev?.attempts || 0) + 1);
      if (!examLesson || !examLesson.exercises.length) return;
      openLessonPlayer(examLesson, {
        showToast,
        onFinish: () => renderTrailView(root, { showToast, navigate }),
      });
    });
  });

  root.querySelectorAll('[data-practice-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const st = getState();
      const practiceLesson = buildChapterPracticeLesson(
        btn.dataset.practiceChapter,
        st.mistakesLog,
        st.activeLanguage || 'en'
      );
      if (!practiceLesson || practiceLesson.exercises.length === 0) return;
      openLessonPlayer(practiceLesson, {
        showToast,
        onFinish: () => renderTrailView(root, { showToast, navigate }),
      });
    });
  });

  root.querySelectorAll('[data-start-lesson]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lesson = getLessonById(btn.dataset.startLesson);
      const isCheckpoint = Boolean(lesson?.isCheckpoint || lesson?.isFinalExam);
      const chapterLessons = lesson ? getChapterLessons(lesson.chapterId, lang) : [];
      const pendingBeforeCheckpoint = chapterLessons.filter(
        (l) => l.id !== lesson.id && !l.isCheckpoint && !l.isFinalExam && !getState().completedLessons[l.id]
      ).length;
      if (isCheckpoint && (exploring || pendingBeforeCheckpoint > 0)) {
        const reason = exploring
          ? 'Você está em exploração livre fora da sua trilha atual.'
          : `Ainda faltam ${pendingBeforeCheckpoint} lição(ões) deste capítulo.`;
        const proceed = window.confirm(
          `${reason} Recomendamos fazer o teste de nivelamento ou concluir as lições antes do checkpoint. Quer abrir mesmo assim?`
        );
        if (!proceed) return;
      }
      openLessonPlayer(btn.dataset.startLesson, {
        showToast,
        onFinish: () => renderTrailView(root, { showToast, navigate }),
      });
    });
  });

  // Verifica estado offline dos capítulos sem bloquear render
  chapters.forEach((ch) => {
    const btn = root.querySelector(`[data-offline-chapter="${ch.id}"]`);
    if (!btn) return;
    getChapterOfflineState(ch.id, lang, getState().studioVoice || 'female')
      .then((st) => {
        if (!btn.isConnected || btn.classList.contains('is-busy')) return;
        if (st.total > 0 && st.ready) {
          btn.classList.add('is-cached');
          btn.textContent = '✅ Offline';
        }
      })
      .catch(() => {});
  });

  root.querySelectorAll('[data-offline-chapter]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (btn.classList.contains('is-busy')) return;
      const chId = btn.dataset.offlineChapter;
      btn.classList.add('is-busy');
      btn.textContent = '⏳ 0%';
      try {
        const res = await downloadChapterAudioPack(
          chId,
          lang,
          getState().studioVoice || 'female',
          (prog) => {
            if (btn.isConnected) btn.textContent = `⏳ ${prog.percent}%`;
          }
        );
        btn.classList.remove('is-busy');
        if (res.total === 0) {
          btn.textContent = '⬇️ Offline';
          showToast('Nenhum áudio estático encontrado neste capítulo.', 'warn');
        } else if (res.failed === 0) {
          btn.classList.add('is-cached');
          btn.textContent = '✅ Offline';
          showToast(`Capítulo salvo offline (${res.total} áudios prontos).`, 'ok');
        } else {
          btn.textContent = '⬇️ Tentar';
          showToast(`${res.done - res.failed}/${res.total} áudios salvos offline.`, 'warn');
        }
      } catch (err) {
        btn.classList.remove('is-busy');
        btn.textContent = '⬇️ Offline';
        showToast(err?.message || 'Erro ao baixar áudios offline.', 'warn');
      }
    });
  });

  root.querySelector('#rail-blitz-review')?.addEventListener('click', () => {
    const st = getState();
    const curLang = st.activeLanguage || 'en';
    const hasOpenMistakes = (st.mistakesLog || []).some((m) => !m.resolved && (m.lang || 'en') === curLang);
    let blitz = hasOpenMistakes ? buildWeaknessDrillLesson(st.mistakesLog, curLang) : null;
    if (!blitz || !blitz.exercises?.length) {
      blitz = buildLevelInfinitePractice(state.activeLevel, st.mistakesLog, curLang);
    }
    if (!blitz || !blitz.exercises?.length) return;
    const trimmed = {
      ...blitz,
      title: 'Revisão Relâmpago (2 min)',
      durationMin: 2,
      xp: 35,
      exercises: blitz.exercises.slice(0, 5),
    };
    openLessonPlayer(trimmed, {
      showToast,
      onFinish: () => renderTrailView(root, { showToast, navigate }),
    });
  });

  root.querySelectorAll('[data-mission-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.missionTab;
      if (targetTab === 'trail') {
        if (nextLesson) {
          openLessonPlayer(nextLesson.id, {
            showToast,
            onFinish: () => renderTrailView(root, { showToast, navigate }),
          });
        }
      } else {
        navigate(targetTab);
      }
    });
  });

  root.querySelector('#rail-claim-missions')?.addEventListener('click', () => {
    const res = claimDailyMissionChest();
    if (res.ok) {
      playSfx('complete', true);
      showToast(`🎁 Baú aberto! +${res.reward} XP bônus!`, 'ok');
      renderTrailView(root, { showToast, navigate });
    } else {
      showToast(res.error, 'warn');
    }
  });

  root.querySelector('#rail-start-live')?.addEventListener('click', () => navigate('chat', { mode: 'live' }));
  root.querySelector('#rail-open-league')?.addEventListener('click', () => navigate('social', { subtab: 'leagues' }));
  root.querySelector('#trail-go-chat')?.addEventListener('click', () => navigate('chat', { mode: 'live' }));
  root.querySelector('#trail-open-daily-pill')?.addEventListener('click', () => navigate('social', { subtab: 'pills' }));
  root.querySelector('#trail-open-placement')?.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('fluentia:open-placement'));
  });
}

// =========================================================
// Player Interativo de Lição
// =========================================================
function renderClickableWords(sentence) {
  return String(sentence || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const clean = word.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '') || word;
      return `<button type="button" class="clickable-word" data-speak-word="${escapeHtml(clean)}" title="Ouvir pronúncia de '${escapeHtml(clean)}'">${escapeHtml(word)}</button>`;
    })
    .join(' ');
}

function renderClickableHeatmap(words) {
  return `<div class="word-heatmap">${words
    .map((w) => {
      const clean = String(w.target || '').replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '') || w.target;
      return `<button type="button" class="heat-word clickable-heat ${w.status}" data-speak-word="${escapeHtml(clean)}" title="Clique para ouvir '${escapeHtml(clean)}' devagar">${escapeHtml(w.target)}</button>`;
    })
    .join('')}</div>`;
}

function revokeUrl(url) {
  if (url) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
}

function cleanupActiveAudio(keepRecordedUrl = false) {
  if (!activePlayer) return;
  if (activePlayer.stopRec) {
    const fn = activePlayer.stopRec;
    activePlayer.stopRec = null;
    fn();
  }
  if (activePlayer.activeRecorder) {
    activePlayer.activeRecorder.cancel();
    activePlayer.activeRecorder = null;
  }
  activePlayer.isRecording = false;
  activePlayer.recordingTarget = '';
  activePlayer.liveTranscript = '';
  stopSpeaking();
  if (!keepRecordedUrl) {
    revokeUrl(activePlayer.recordedAudioUrl);
    activePlayer.recordedAudioUrl = null;
    Object.values(activePlayer.grammarAudioUrls || {}).forEach(revokeUrl);
    activePlayer.grammarAudioUrls = {};
  }
}

function triggerAutoSpeakOnce(key, text, rate = 0.96, delayMs = 140) {
  if (!activePlayer) return;
  const autoOn = getState().autoSpeak !== false;
  if (!autoOn || !text) return;
  if (activePlayer.autoSpokenKey === key) return;
  activePlayer.autoSpokenKey = key;
  setTimeout(() => {
    if (!activePlayer || activePlayer.autoSpokenKey !== key || activePlayer.isRecording) return;
    speakEnglish(text, { accent: getState().accent, rate });
  }, delayMs);
}

function playRecordedBlob(url, showToast) {
  if (!url) {
    showToast?.('Grave sua voz primeiro para ouvir!', 'warn');
    return;
  }
  stopSpeaking();
  try {
    const audio = new Audio(url);
    audio.play().catch(() => showToast?.('Não foi possível reproduzir o áudio gravado.', 'warn'));
  } catch {
    showToast?.('Não foi possível reproduzir o áudio gravado.', 'warn');
  }
}

async function toggleRecordingForTarget(target, targetPhrase, { onTranscript, onScored } = {}) {
  if (!activePlayer) return;
  if (!isSpeechRecognitionSupported()) {
    activePlayer.showToast('Seu navegador não suporta reconhecimento de voz nativo. Use Chrome ou Edge.', 'warn');
    return;
  }

  // Se já está gravando este mesmo alvo, para e processa
  if (activePlayer.isRecording && activePlayer.recordingTarget === target) {
    if (activePlayer.stopRec) {
      const fn = activePlayer.stopRec;
      activePlayer.stopRec = null;
      fn();
    }
    if (activePlayer.activeRecorder) {
      const rec = activePlayer.activeRecorder;
      activePlayer.activeRecorder = null;
      const url = await rec.stop();
      if (url && activePlayer) {
        if (target.startsWith('grammar-')) {
          const gi = Number(target.split('-')[1]);
          revokeUrl(activePlayer.grammarAudioUrls[gi]);
          activePlayer.grammarAudioUrls[gi] = url;
        } else {
          revokeUrl(activePlayer.recordedAudioUrl);
          activePlayer.recordedAudioUrl = url;
        }
      }
    }
    if (activePlayer) {
      activePlayer.isRecording = false;
      activePlayer.recordingTarget = '';
      renderPlayer();
    }
    return;
  }

  // Se estava gravando outro alvo, cancela primeiro
  cleanupActiveAudio(true);
  stopSpeaking();

  activePlayer.isRecording = true;
  activePlayer.recordingTarget = target;
  activePlayer.liveTranscript = '';
  renderPlayer();

  // Inicia gravador real (para "Ouvir minha voz") em paralelo com SpeechRecognition
  const recorderPromise = startVoiceRecorder().then((handle) => {
    if (!activePlayer || !activePlayer.isRecording || activePlayer.recordingTarget !== target) {
      handle?.cancel();
      return null;
    }
    activePlayer.activeRecorder = handle;
    return handle;
  });

  let latestTranscript = '';
  const session = startListening({
    accent: getState().accent,
    onInterim: (txt) => {
      latestTranscript = txt;
      if (!activePlayer) return;
      activePlayer.liveTranscript = txt;
      onTranscript?.(txt);
      const liveEl = document.getElementById('pl-live-transcript');
      if (liveEl) liveEl.textContent = txt ? `"${txt}"` : `Fale a frase em ${getState().activeLanguage === 'es' ? 'espanhol' : 'inglês'} agora...`;
    },
    onFinal: (txt) => {
      latestTranscript = txt;
      if (!activePlayer) return;
      activePlayer.liveTranscript = txt;
      onTranscript?.(txt);
    },
    onError: (msg) => activePlayer?.showToast(msg, 'warn'),
    onEnd: async () => {
      if (!activePlayer) return;
      activePlayer.stopRec = null;
      await recorderPromise;
      if (activePlayer?.activeRecorder) {
        const rec = activePlayer.activeRecorder;
        activePlayer.activeRecorder = null;
        const url = await rec.stop();
        if (url && activePlayer) {
          if (target.startsWith('grammar-')) {
            const gi = Number(target.split('-')[1]);
            revokeUrl(activePlayer.grammarAudioUrls[gi]);
            activePlayer.grammarAudioUrls[gi] = url;
          } else {
            revokeUrl(activePlayer.recordedAudioUrl);
            activePlayer.recordedAudioUrl = url;
          }
        }
      }
      if (!activePlayer) return;
      activePlayer.isRecording = false;
      activePlayer.recordingTarget = '';
      if (latestTranscript.trim() && targetPhrase) {
        const scored = scorePronunciation(targetPhrase, latestTranscript.trim());
        onScored?.(scored, latestTranscript.trim());
      }
      renderPlayer();
    },
  });
  activePlayer.stopRec = session.stop;
}

export function openLessonPlayer(lessonOrId, { showToast, onFinish, forceRestart = false }) {
  const lesson = typeof lessonOrId === 'string' ? getLessonById(lessonOrId) : lessonOrId;
  if (!lesson) return;
  unlockSfx();
  cleanupActiveAudio(false);

  const saved = !lesson.isPractice && !forceRestart ? getSavedLessonProgress(lesson.id) : null;
  const shouldResume = Boolean(saved && saved.index > 0 && saved.index < lesson.exercises.length);

  activePlayer = {
    lesson,
    phase: lesson.isPractice || shouldResume ? 'exercise' : 'grammar', // 'grammar' | 'exercise' | 'summary'
    guideExpanded: false,
    openedGuideFromExercise: false,
    index: shouldResume ? saved.index : 0,
    correctCount: shouldResume ? (saved.correctCount || 0) : 0,
    mistakeCount: shouldResume ? (saved.mistakeCount || 0) : 0,
    selectedIndex: null,
    wordBankSelected: [],
    wordBankOrders: {},
    selectedBlank: '',
    typedAnswer: '',
    questionAnswers: {},
    dialogueRevealed: false,
    openResponseMode: 'voice',
    exerciseResults: [],
    checking: false,
    pronResult: null,
    feedbackPronResult: null,
    grammarPronResults: {},
    grammarAudioUrls: {},
    checked: false,
    feedback: null,
    savedVocab: {},
    lastEarnedXp: 0,
    passedLesson: true,
    autoSpokenKey: '',
    isRecording: false,
    recordingTarget: '',
    liveTranscript: '',
    recordedAudioUrl: null,
    activeRecorder: null,
    stopRec: null,
    showToast,
    onFinish,
  };

  if (shouldResume && showToast) {
    showToast(`Retomando do exercício ${saved.index + 1} de ${lesson.exercises.length}.`, 'ok');
  }

  const modal = document.getElementById('lesson-modal');
  modal.hidden = false;
  attachPlayerKeyHandler();
  if (activePlayer.unsubBusy) activePlayer.unsubBusy();
  activePlayer.unsubBusy = subscribeSpeechBusy((busy) => {
    const pill = document.getElementById('pl-autospeak-toggle');
    if (!pill) return;
    pill.classList.toggle('is-loading', busy);
    const labelEl = pill.querySelector('.audio-switch-label');
    if (!labelEl) return;
    const autoOn = getState().autoSpeak !== false;
    if (busy) {
      labelEl.textContent = 'Áudio...';
    } else if (activePlayer?.phase === 'grammar') {
      labelEl.textContent = autoOn ? 'Áudio automático' : 'Mudo';
    } else {
      labelEl.textContent = autoOn ? 'Som' : 'Mudo';
    }
  });
  renderPlayer();
}

function renderAudioSwitch(autoOn, compact = false) {
  const iconSvg = autoOn
    ? `<svg class="audio-switch-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`
    : `<svg class="audio-switch-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
  const label = compact ? (autoOn ? 'Som' : 'Mudo') : (autoOn ? 'Áudio automático' : 'Mudo');
  return `
    <button
      class="audio-switch-btn ${autoOn ? 'on' : ''} ${compact ? 'compact' : ''}"
      id="pl-autospeak-toggle"
      type="button"
      role="switch"
      aria-checked="${autoOn}"
      title="Ativar ou desativar pronúncia automática"
    >
      ${iconSvg}
      <span class="audio-switch-label">${label}</span>
      <span class="audio-switch-track" aria-hidden="true"><span class="audio-switch-thumb"></span></span>
    </button>`;
}

function closeLessonPlayer() {
  if (activePlayer && !activePlayer.lesson?.isPractice && activePlayer.phase === 'exercise') {
    const nextIdx = activePlayer.checked ? activePlayer.index + 1 : activePlayer.index;
    if (nextIdx > 0 && nextIdx < activePlayer.lesson.exercises.length) {
      saveLessonProgress(activePlayer.lesson.id, {
        phase: 'exercise',
        index: nextIdx,
        correctCount: activePlayer.correctCount,
        mistakeCount: activePlayer.mistakeCount,
      });
    }
  }
  detachPlayerKeyHandler();
  if (activePlayer?.unsubBusy) {
    try { activePlayer.unsubBusy(); } catch { /* ignore */ }
    activePlayer.unsubBusy = null;
  }
  cleanupActiveAudio(false);
  const finish = activePlayer?.onFinish;
  activePlayer = null;
  document.getElementById('lesson-modal').hidden = true;
  if (finish) finish();
}

function renderPlayer() {
  const body = document.getElementById('lesson-modal-body');
  if (!activePlayer) return;
  const { lesson, phase, index } = activePlayer;
  const state = getState();
  const tutor = getTutor(state.activeTutor);

  if (phase === 'grammar') {
    const g = lesson.grammarGuide;
    const autoOn = state.autoSpeak !== false;
    const curAccent = getState().accent;
    const prefetchFirstExercise = () => {
      const firstEx = lesson.exercises?.[0];
      if (!firstEx) return;
      const firstAudio = firstEx.audioText || firstEx.targetPhrase || firstEx.answerEn;
      if (firstAudio) prefetchSpeech(firstAudio, { accent: curAccent, rate: 0.96 });
      if (firstEx.type === 'multiple-choice' && isTargetLanguageOptions(firstEx)) {
        (firstEx.options || []).forEach((opt) => {
          if (opt) prefetchSpeech(opt, { accent: curAccent, rate: 0.96 });
        });
      }
    };

    if (!activePlayer.guideExpanded) {
      body.innerHTML = `
        <div class="player-wrap">
          <div class="player-top">
            ${renderAudioSwitch(autoOn, true)}
            <button class="icon-btn" id="pl-close" type="button" aria-label="Fechar lição" style="margin-left:auto;">${iconSvg('x', 16)}</button>
          </div>

          <div class="lesson-start-stage">
            <span class="lesson-start-eyebrow">${lesson.isPractice ? 'PRÁTICA' : `LIÇÃO ${lesson.order}`} · ${lesson.exercises.length} EXERCÍCIOS · ~${lesson.durationMin || 5} MIN</span>
            <h2>${escapeHtml(lesson.title)}</h2>
            <button class="btn btn-primary lesson-start-cta" id="pl-start-exercises" type="button">Começar exercícios →</button>
            ${
              g
                ? `<button class="btn-link lesson-guide-peek-btn" id="pl-show-guide" type="button">Ver resumo da regra (opcional)</button>`
                : ''
            }
          </div>
        </div>
      `;

      body.querySelector('#pl-close')?.addEventListener('click', closeLessonPlayer);
      body.querySelector('#pl-autospeak-toggle')?.addEventListener('click', () => {
        const next = !(getState().autoSpeak !== false);
        updateSettings({ autoSpeak: next });
        if (!next) stopSpeaking();
        activePlayer?.showToast?.(next ? '🔊 Pronúncia automática ativada!' : '🔇 Pronúncia automática pausada.');
        renderPlayer();
      });
      body.querySelector('#pl-show-guide')?.addEventListener('click', () => {
        activePlayer.guideExpanded = true;
        renderPlayer();
      });
      body.querySelector('#pl-start-exercises')?.addEventListener('click', () => {
        unlockSfx();
        cleanupActiveAudio(false);
        activePlayer.phase = 'exercise';
        activePlayer.autoSpokenKey = '';
        renderPlayer();
      });
      prefetchFirstExercise();
      return;
    }

    body.innerHTML = `
      <div class="player-wrap">
        <div class="player-top">
          ${renderAudioSwitch(autoOn, false)}
          <span class="muted" style="margin-left:auto;font-size:0.84rem;">${lesson.exercises.length} exercícios</span>
          <button class="icon-btn" id="pl-close" type="button" aria-label="Fechar lição">${iconSvg('x', 16)}</button>
        </div>

        <div class="player-body-scroll">
        <h2 style="font-size:1.45rem;">${escapeHtml(lesson.title)}</h2>

        <div class="grammar-guide-card">
          <div>
            <span class="tag tag-green">📚 Regra-chave</span>
            <h3 style="margin-top:8px;">${escapeHtml(g.title)}</h3>
            <p style="margin-top:6px;">${escapeHtml(g.rule)}</p>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            ${g.examples
              .map((ex, i) => {
                const isRecThis = activePlayer.isRecording && activePlayer.recordingTarget === `grammar-${i}`;
                const pronRes = activePlayer.grammarPronResults[i];
                const recUrl = activePlayer.grammarAudioUrls[i];
                return `
                  <div class="grammar-example-wrap">
                    <div class="grammar-example">
                      <div style="min-width:0;flex:1;">
                        <div class="clickable-sentence">${renderClickableWords(ex.en)}</div>
                        <div class="pt">${escapeHtml(ex.pt)}</div>
                      </div>
                      <div class="pron-practice-bar">
                        <button class="btn btn-secondary btn-sm" data-speak-ex="${i}" type="button" title="Ouvir pronúncia correta">🔊 Ouvir</button>
                        <button class="btn btn-secondary btn-sm" data-speak-ex-slow="${i}" type="button" title="Ouvir devagar">🐢</button>
                        <button class="btn ${isRecThis ? 'btn-rec-active' : 'btn-secondary'} btn-sm" data-rec-grammar="${i}" type="button">
                          ${isRecThis ? '⏹️ Parar' : '🎙️ Repetir'}
                        </button>
                        ${recUrl ? `<button class="btn btn-blue btn-sm" data-play-grammar="${i}" type="button">▶️ Minha voz</button>` : ''}
                      </div>
                    </div>
                    ${
                      isRecThis
                        ? `<div class="rec-live-banner"><span class="rec-dot"></span><span>Gravando... fale em ${state.activeLanguage === 'es' ? 'espanhol' : 'inglês'}: <strong id="pl-live-transcript">${escapeHtml(activePlayer.liveTranscript ? `"${activePlayer.liveTranscript}"` : 'aguardando sua voz...')}</strong></span></div>`
                        : ''
                    }
                    ${
                      pronRes
                        ? `<div class="grammar-pron-result">
                            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between;">
                              <span class="tag ${pronRes.overallScore >= 80 ? 'tag-green' : pronRes.overallScore >= 55 ? 'tag-gold' : 'tag-red'}">Pronúncia: ${pronRes.overallScore}%</span>
                              <span class="muted" style="font-size:0.78rem;">Clique em qualquer palavra para ouvir devagar</span>
                            </div>
                            ${renderClickableHeatmap(pronRes.words)}
                            <div class="muted" style="font-size:0.8rem;">${escapeHtml(pronRes.tipPt)}</div>
                          </div>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="br-trap">
            <strong>Alerta do ${escapeHtml(tutor.name)} (pegadinha de brasileiro):</strong> ${escapeHtml(g.brTrap)}
          </div>
        </div>
        </div>

        <div class="player-footer">
          <button class="btn btn-primary lesson-guide-cta-full" id="pl-start-exercises" type="button">${activePlayer.openedGuideFromExercise ? 'Voltar ao exercício →' : 'Começar exercícios →'}</button>
        </div>
      </div>
    `;

    body.querySelector('#pl-close')?.addEventListener('click', closeLessonPlayer);
    body.querySelector('#pl-autospeak-toggle')?.addEventListener('click', () => {
      const next = !(getState().autoSpeak !== false);
      updateSettings({ autoSpeak: next });
      if (!next) {
        stopSpeaking();
      } else if (g.examples?.[0]?.en) {
        speakEnglish(g.examples[0].en, { accent: getState().accent, rate: 0.95 });
      }
      activePlayer?.showToast?.(next ? '🔊 Pronúncia automática ativada!' : '🔇 Pronúncia automática pausada.');
      renderPlayer();
    });
    body.querySelectorAll('[data-speak-word]').forEach((btn) => {
      btn.addEventListener('click', () => {
        speakEnglish(btn.dataset.speakWord, { accent: getState().accent, rate: 0.78 });
      });
    });
    body.querySelectorAll('[data-speak-ex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ex = g.examples[Number(btn.dataset.speakEx)];
        if (ex) speakEnglish(ex.en, { accent: getState().accent, rate: 0.96 });
      });
    });
    body.querySelectorAll('[data-speak-ex-slow]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ex = g.examples[Number(btn.dataset.speakExSlow)];
        if (ex) speakEnglish(ex.en, { accent: getState().accent, rate: 0.72 });
      });
    });
    body.querySelectorAll('[data-rec-grammar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gi = Number(btn.dataset.recGrammar);
        const ex = g.examples[gi];
        if (!ex) return;
        toggleRecordingForTarget(`grammar-${gi}`, ex.en, {
          onScored: (scored) => {
            if (activePlayer) activePlayer.grammarPronResults[gi] = scored;
          },
        });
      });
    });
    body.querySelectorAll('[data-play-grammar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gi = Number(btn.dataset.playGrammar);
        playRecordedBlob(activePlayer.grammarAudioUrls[gi], activePlayer.showToast);
      });
    });
    body.querySelector('#pl-start-exercises')?.addEventListener('click', () => {
      unlockSfx();
      cleanupActiveAudio(false);
      activePlayer.guideExpanded = false;
      activePlayer.openedGuideFromExercise = false;
      activePlayer.phase = 'exercise';
      activePlayer.autoSpokenKey = '';
      renderPlayer();
    });

    if (g.examples?.length) {
      g.examples.forEach((eg) => {
        if (eg?.en) prefetchSpeech(eg.en, { accent: curAccent, rate: 0.96 });
      });
      if (autoOn) {
        triggerAutoSpeakOnce(`grammar-${lesson.id}`, g.examples[0].en, 0.95);
      }
    }
    prefetchFirstExercise();
    return;
  }

  if (phase === 'summary') {
    const total = lesson.exercises.length;
    const accuracy = Math.round((activePlayer.correctCount / total) * 100);
    const earnedXp = Number(activePlayer.lastEarnedXp) || 0;
    const isExitExam = Boolean(lesson.isExitExam);
    const passPercent = isExitExam ? EXIT_EXAM_PASS_PERCENT : 60;
    const passed = accuracy >= passPercent;
    const examReport = isExitExam ? scoreExitExam(activePlayer.exerciseResults || []) : null;
    body.innerHTML = `
      <div class="player-wrap summary-celebrate" style="text-align:center;align-items:center;padding:34px 28px;position:relative;overflow-y:auto;">
        ${passed ? renderConfettiBurst() : ''}
        <div style="font-size:2.4rem;">${iconSvg(passed ? 'trophy' : 'alert', 44)}</div>
        <h2 style="font-size:1.65rem;">${isExitExam ? (passed ? `Prova de saída ${lesson.bandId} aprovada!` : `Prova de saída ${lesson.bandId}: ainda não foi desta vez`) : passed ? 'Lição concluída!' : 'Quase lá — tente novamente'}</h2>
        <p class="muted">${escapeHtml(lesson.title)}</p>

        <div class="score-row" style="width:100%;max-width:440px;">
          <div class="score-box">
            <span class="muted">XP ganho</span>
            <strong style="color:var(--primary);">+${earnedXp}</strong>
          </div>
          <div class="score-box">
            <span class="muted">Precisão</span>
            <strong>${accuracy}%</strong>
          </div>
        </div>

        <div class="tutor-comment" style="max-width:440px;font-size:0.88rem;">
          <strong>${escapeHtml(tutor.name)}:</strong>
          ${escapeHtml(
            !passed
              ? 'Acerte 60% para concluir. Erros salvos na Revisão.'
              : earnedXp === 0
                ? isExplorationLevel(lesson.level) ? 'Exploração concluída (sem XP fora da sua trilha).' : 'Revisão concluída.'
                : activePlayer.mistakeCount > 0
                  ? 'Concluída! Erros salvos na Revisão.'
                  : 'Perfeito — zero erros!'
          )}
        </div>

        ${examReport ? `
          <section class="card" style="width:100%;max-width:560px;text-align:left;">
            <h3 style="margin-top:0;">Relatório da prova ${escapeHtml(lesson.bandId || '')}</h3>
            <p class="muted" style="font-size:0.88rem;">${examReport.correct}/${examReport.total} acertos · nota ${examReport.percent}% · mínima ${examReport.passPercent}%</p>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${examReport.skills.map((sk) => `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:700;">
                    <span>${escapeHtml(sk.skill)}</span><span>${sk.correct}/${sk.total} · ${sk.percent}%</span>
                  </div>
                  <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${sk.percent}%;background:${sk.percent >= examReport.passPercent ? 'var(--primary)' : 'var(--accent-oddi)'};"></div></div>
                </div>`).join('')}
            </div>
            ${examReport.weakSkills.length ? `<p style="margin-top:12px;font-size:0.9rem;"><strong>O que faltou:</strong> ${examReport.weakSkills.map((sk) => escapeHtml(sk.skill)).join(', ')}.</p>` : '<p style="margin-top:12px;font-size:0.9rem;"><strong>Nenhuma habilidade abaixo da mínima.</strong></p>'}
            ${examReport.reinforcement.length ? `
              <p class="muted" style="font-size:0.86rem;margin-top:8px;">Caminho de reforço (lições ligadas aos erros):</p>
              <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
                ${examReport.reinforcement.map((r) => `<button class="btn btn-secondary btn-sm" data-reinforce-lesson="${escapeHtml(r.lessonId)}" type="button" style="justify-content:flex-start;">Reforçar: ${escapeHtml(r.title)} (${escapeHtml(r.skill)})</button>`).join('')}
              </div>` : ''}
          </section>` : ''}

        ${
          activePlayer.mistakeCount > 0
            ? `<span class="tag tag-red">${activePlayer.mistakeCount} erro(s) enviado(s) para Revisão</span>`
            : `<span class="tag tag-green">Zero erros nesta lição</span>`
        }

        <div style="display:flex;gap:10px;margin-top:8px;flex-wrap:wrap;justify-content:center;">
          <button class="btn btn-secondary" id="pl-replay" type="button">Refazer</button>
          <button class="btn btn-primary" id="pl-finish" type="button">Voltar à Trilha →</button>
        </div>
      </div>
    `;

    body.querySelector('#pl-replay')?.addEventListener('click', () =>
      openLessonPlayer(lesson.id, { showToast: activePlayer.showToast, onFinish: activePlayer.onFinish, forceRestart: true })
    );
    body.querySelector('#pl-finish')?.addEventListener('click', closeLessonPlayer);
    body.querySelectorAll('[data-reinforce-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLessonPlayer(btn.dataset.reinforceLesson, {
          showToast: activePlayer.showToast,
          onFinish: activePlayer.onFinish,
        });
      });
    });
    return;
  }

  // ================= FASE: EXERCÍCIO =================
  const ex = lesson.exercises[index];
  const progressPct = Math.round(((index + (activePlayer.checked ? 1 : 0)) / lesson.exercises.length) * 100);
  const canCheck = isExerciseReadyToCheck(ex);

  let interactionHtml = '';
  if (ex.type === 'multiple-choice') {
    const speakOpts = isTargetLanguageOptions(ex);
    interactionHtml = `
      <div class="option-grid">
        ${ex.options
          .map((opt, idx) => {
            let cls = 'option-btn';
            if (activePlayer.checked) {
              if (idx === ex.correctIndex) cls += ' correct';
              else if (idx === activePlayer.selectedIndex) cls += ' wrong';
            } else if (idx === activePlayer.selectedIndex) {
              cls += ' selected';
            }
            return `
              <button class="${cls}" data-opt-idx="${idx}" type="button" ${activePlayer.checked ? 'disabled' : ''}>
                <span class="opt-key">${idx + 1}</span>
                <span>${escapeHtml(opt)}</span>
                ${
                  speakOpts
                    ? `<span class="opt-speak-btn" role="button" tabindex="0" data-speak-opt="${escapeHtml(opt)}" aria-label="Ouvir pronúncia" title="Ouvir pronúncia">🔊</span>`
                    : ''
                }
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  } else if (ex.type === 'word-bank') {
    const usedSet = new Set(activePlayer.wordBankSelected);
    const shuffledOrder = getWordBankOrder(index, ex);
    interactionHtml = `
      <div>
        <div class="word-bank-slot" id="wb-slot">
          ${
            activePlayer.wordBankSelected.length
              ? activePlayer.wordBankSelected
                  .map(
                    (wordIdx, pos) =>
                      `<button class="word-tile" data-wb-remove="${pos}" type="button" ${activePlayer.checked ? 'disabled' : ''}>${escapeHtml(ex.words[wordIdx])}</button>`
                  )
                  .join('')
              : `<span class="muted" style="align-self:center;">Clique nas palavras abaixo para montar a frase em ${state.activeLanguage === 'es' ? 'espanhol' : 'inglês'}...</span>`
          }
        </div>
        <div class="word-bank-pool">
          ${shuffledOrder
            .map(
              (wordIdx) => `
                <button class="word-tile ${usedSet.has(wordIdx) ? 'used' : ''}" data-wb-add="${wordIdx}" type="button" ${usedSet.has(wordIdx) || activePlayer.checked ? 'disabled' : ''}>
                  ${escapeHtml(ex.words[wordIdx])}
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    `;
  } else if (ex.type === 'fill-blank') {
    if (ex.template && Array.isArray(ex.options)) {
      const shown = ex.template.replace(
        '___',
        `<span class="blank-spot">${escapeHtml(activePlayer.selectedBlank || '_____')}</span>`
      );
      interactionHtml = `
        <div class="blank-sentence">${shown}</div>
        <div class="option-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
          ${ex.options
            .map((opt) => {
              let cls = 'option-btn';
              if (activePlayer.checked) {
                if (ex.template.replace('___', opt).toLowerCase() === ex.answerEn.toLowerCase()) cls += ' correct';
                else if (opt === activePlayer.selectedBlank) cls += ' wrong';
              } else if (opt === activePlayer.selectedBlank) {
                cls += ' selected';
              }
              return `<button class="${cls}" data-blank-opt="${escapeHtml(opt)}" type="button" ${activePlayer.checked ? 'disabled' : ''}>${escapeHtml(opt)}</button>`;
            })
            .join('')}
        </div>
      `;
    } else {
      const rawSent = ex.sentenceWithBlank || '';
      const shown = rawSent.replace(
        '___',
        `<span class="blank-spot">${escapeHtml(activePlayer.typedAnswer.trim() || '_____')}</span>`
      );
      interactionHtml = `
        <div class="blank-sentence">${shown}</div>
        <input
          id="pl-text-input"
          class="text-input"
          type="text"
          autocomplete="off"
          placeholder="Digite a palavra que completa a frase..."
          value="${escapeHtml(activePlayer.typedAnswer)}"
          ${activePlayer.checked ? 'disabled' : ''}
        />
      `;
    }
  } else if (ex.type === 'listening') {
    const accentTag =
      state.accent === 'es-MX'
        ? 'MX'
        : state.accent === 'es-ES'
          ? 'ES'
          : state.accent === 'en-GB'
            ? 'UK'
            : 'US';
    interactionHtml = `
      <div class="audio-controls-row">
        <button class="btn btn-blue" id="pl-listen-normal" type="button">🔊 Ouvir normal (${accentTag})</button>
        <button class="btn btn-secondary" id="pl-listen-slow" type="button">🐢 Devagar (0.75x)</button>
      </div>
      <input
        id="pl-text-input"
        class="text-input"
        type="text"
        placeholder="Digite exatamente o que você ouviu em ${state.activeLanguage === 'es' ? 'espanhol' : 'inglês'}..."
        value="${escapeHtml(activePlayer.typedAnswer)}"
        ${activePlayer.checked ? 'disabled' : ''}
      />
      <span class="muted" style="font-size:0.8rem;">A transcrição e a tradução só aparecem depois que você verificar!</span>
    `;
  } else if (ex.type === 'error-hunt') {
    interactionHtml = `
      <div class="wrong-sentence-box">❌ ${escapeHtml(ex.wrongSentence)}</div>
      <input
        id="pl-text-input"
        class="text-input"
        type="text"
        placeholder="Escreva a frase corrigida em ${state.activeLanguage === 'es' ? 'espanhol' : 'inglês'}..."
        value="${escapeHtml(activePlayer.typedAnswer)}"
        ${activePlayer.checked ? 'disabled' : ''}
      />
    `;
  } else if (ex.type === 'speaking') {
    const isRecSpeaking = activePlayer.isRecording && activePlayer.recordingTarget === 'speaking-exercise';
    const heat = activePlayer.pronResult ? renderClickableHeatmap(activePlayer.pronResult.words) : '';
    interactionHtml = `
      <div class="pron-phrase-box">
        <div class="pron-phrase clickable-sentence">${renderClickableWords(ex.targetPhrase)}</div>
        <div class="ipa-text">${escapeHtml(ex.ipa)}</div>
        <div class="audio-controls-row" style="justify-content:center;">
          <button class="btn btn-secondary btn-sm" id="pl-listen-normal" type="button">🔊 Ouvir pronúncia correta</button>
          <button class="btn btn-secondary btn-sm" id="pl-listen-slow" type="button">🐢 Devagar (0.75x)</button>
          <button class="btn ${isRecSpeaking ? 'btn-rec-active' : 'btn-oddi'} btn-sm" id="pl-record-btn" type="button" ${activePlayer.checked ? 'disabled' : ''}>
            ${isRecSpeaking ? '⏹️ Parar gravação' : isSpeechRecognitionSupported() ? '🎙️ Falar agora' : '🎙️ Mic indisponível'}
          </button>
          ${
            activePlayer.recordedAudioUrl && !activePlayer.checked
              ? `<button class="btn btn-blue btn-sm" id="pl-play-my-voice" type="button">▶️ Ouvir minha voz</button>`
              : ''
          }
        </div>
        ${
          isRecSpeaking
            ? `<div class="rec-live-banner"><span class="rec-dot"></span><span>Gravando sua pronúncia... <strong id="pl-live-transcript">${escapeHtml(activePlayer.liveTranscript ? `"${activePlayer.liveTranscript}"` : `fale a frase acima em ${state.activeLanguage === 'es' ? 'espanhol' : 'inglês'}!`)}</strong></span></div>`
            : ''
        }
        ${heat}
        ${activePlayer.pronResult ? `<div class="muted" style="font-size:0.8rem;">Clique em qualquer palavra acima para ouvir devagar.</div>` : ''}
      </div>
      <input
        id="pl-text-input"
        class="text-input"
        type="text"
        placeholder="Sua fala aparece aqui (ou digite a frase em ${state.activeLanguage === 'es' ? 'espanhol' : 'inglês'} para testar)..."
        value="${escapeHtml(activePlayer.typedAnswer)}"
        ${activePlayer.checked ? 'disabled' : ''}
      />
    `;
  } else if (ex.type === 'dialogue' || ex.type === 'reading') {
    const isDialogue = ex.type === 'dialogue';
    const lines = Array.isArray(ex.lines) ? ex.lines : [];
    const audioSourceNote = (text) =>
      resolveStaticAudioPath(state.activeLanguage || 'en', text, state.studioVoice || 'female')
        ? 'Áudio do curso'
        : 'Voz do aparelho (frase nova, ainda sem áudio gravado do curso)';
    const questionsHtml = (ex.questions || [])
      .map((q, qi) => `
        <div class="skill-question">
          <strong>${escapeHtml(q.questionPt)}</strong>
          <div class="option-grid" style="margin-top:8px;">
            ${(q.options || [])
              .map((opt, oi) => {
                let cls = 'option-btn';
                if (activePlayer.checked) {
                  if (oi === q.correctIndex) cls += ' correct';
                  else if (oi === activePlayer.questionAnswers[qi]) cls += ' wrong';
                } else if (oi === activePlayer.questionAnswers[qi]) {
                  cls += ' selected';
                }
                return `<button class="${cls}" data-question-idx="${qi}" data-question-opt="${oi}" type="button" ${activePlayer.checked ? 'disabled' : ''}><span>${escapeHtml(opt)}</span></button>`;
              })
              .join('')}
          </div>
        </div>`)
      .join('');
    interactionHtml = isDialogue
      ? `
      <div class="skill-exercise">
        <div class="audio-controls-row">
          <button class="btn btn-blue" id="pl-dialogue-play" type="button">🔊 Ouvir o diálogo inteiro</button>
          <button class="btn btn-secondary" id="pl-dialogue-play-slow" type="button">🐢 Devagar</button>
          <button class="btn btn-secondary" id="pl-dialogue-reveal" type="button" ${activePlayer.checked ? 'disabled' : ''}>${activePlayer.dialogueRevealed ? 'Ocultar texto' : 'Mostrar texto (depois de ouvir)'}</button>
        </div>
        <span class="muted" style="font-size:0.8rem;">${escapeHtml(audioSourceNote(lines[0]?.text || ''))}. Escute primeiro; o texto é apoio, não muleta.</span>
        ${
          activePlayer.dialogueRevealed || activePlayer.checked
            ? `<div class="dialogue-lines">${lines
                .map(
                  (line) => `<div class="dialogue-line"><strong>${escapeHtml(line.speaker)}:</strong> <span>${escapeHtml(line.text)}</span>${activePlayer.checked && line.translationPt ? `<div class="muted" style="font-size:0.82rem;">${escapeHtml(line.translationPt)}</div>` : ''}</div>`
                )
                .join('')}</div>`
            : '<p class="muted">Texto oculto por enquanto — confie no ouvido.</p>'
        }
        ${questionsHtml}
      </div>`
      : `
      <div class="skill-exercise">
        <div class="reading-passage">${escapeHtml(ex.passage || '')}</div>
        <div class="audio-controls-row">
          <button class="btn btn-secondary btn-sm" id="pl-reading-listen" type="button">🔊 Ouvir o texto</button>
          <span class="muted" style="font-size:0.8rem;">${escapeHtml(audioSourceNote(ex.passage || ''))}</span>
        </div>
        ${questionsHtml}
      </div>`;
  } else if (ex.type === 'dictation') {
    const hasStaticAudio = Boolean(
      resolveStaticAudioPath(state.activeLanguage || 'en', ex.audioText || ex.answerEn, state.studioVoice || 'female')
    );
    interactionHtml = `
      <div class="skill-exercise">
        <div class="audio-controls-row">
          <button class="btn btn-blue" id="pl-listen-normal" type="button">🔊 Ouvir o ditado</button>
          <button class="btn btn-secondary" id="pl-listen-slow" type="button">🐢 Devagar (0.75x)</button>
        </div>
        <span class="muted" style="font-size:0.8rem;">${hasStaticAudio ? 'Áudio do curso.' : 'Voz do aparelho (frase nova, ainda sem áudio gravado do curso).'} Escreva cada palavra que ouvir; a transcrição aparece depois.</span>
        <textarea
          id="pl-text-input"
          class="text-input skill-textarea"
          rows="3"
          placeholder="Escreva exatamente o que você ouviu..."
          ${activePlayer.checked ? 'disabled' : ''}
        >${escapeHtml(activePlayer.typedAnswer)}</textarea>
      </div>`;
  } else if (ex.type === 'free-writing' || ex.type === 'open-speaking') {
    const isSpeaking = ex.type === 'open-speaking';
    const isRecOpen = activePlayer.isRecording && activePlayer.recordingTarget === 'open-speaking';
    const wordCount = activePlayer.typedAnswer.trim() ? activePlayer.typedAnswer.trim().split(/\s+/).length : 0;
    interactionHtml = `
      <div class="skill-exercise">
        ${
          isSpeaking
            ? `<div class="pron-phrase-box">
                <div class="pron-phrase">${escapeHtml(ex.questionEn || '')}</div>
                <div class="muted" style="font-size:0.86rem;">${escapeHtml(ex.questionPt || '')}</div>
                <div class="audio-controls-row" style="justify-content:center;">
                  <button class="btn btn-secondary btn-sm" id="pl-open-question-listen" type="button">🔊 Ouvir a pergunta</button>
                  <button class="btn ${isRecOpen ? 'btn-rec-active' : 'btn-oddi'} btn-sm" id="pl-open-record-btn" type="button" ${activePlayer.checked ? 'disabled' : ''}>
                    ${isRecOpen ? '⏹️ Parar gravação' : isSpeechRecognitionSupported() ? '🎙️ Responder falando' : '🎙️ Mic indisponível neste navegador'}
                  </button>
                </div>
                ${isRecOpen ? `<div class="rec-live-banner"><span class="rec-dot"></span><span>Gravando sua resposta... <strong id="pl-live-transcript">${escapeHtml(activePlayer.liveTranscript ? `"${activePlayer.liveTranscript}"` : 'fale com suas palavras!')}</strong></span></div>` : ''}
              </div>`
            : ''
        }
        <textarea
          id="pl-text-input"
          class="text-input skill-textarea"
          rows="5"
          placeholder="${isSpeaking ? 'Sua fala aparece aqui. Se digitar em vez de falar, conta como escrita (sem XP de pronúncia).' : `Escreva em ${state.activeLanguage === 'es' ? 'espanhol' : 'inglês'}, com suas palavras...`}"
          ${activePlayer.checked ? 'disabled' : ''}
        >${escapeHtml(activePlayer.typedAnswer)}</textarea>
        <span class="muted" style="font-size:0.82rem;">
          ${wordCount}/${ex.minWords || 12} palavras${ex.keywords?.length ? ` · tente usar: ${escapeHtml(ex.keywords.join(', '))}` : ''}
          ${isSpeaking ? ` · modo atual: ${activePlayer.openResponseMode === 'voice' ? 'falado no microfone' : 'digitado (escrita, sem XP de pronúncia)'}` : ''}
        </span>
      </div>`;
  }

  const fb = activePlayer.feedback;
  const showDiffCard =
    Boolean(fb) &&
    !fb.isCorrect &&
    ex.type !== 'free-writing' &&
    ex.type !== 'open-speaking' &&
    ex.type !== 'dialogue' &&
    ex.type !== 'reading';
  const hasFeedbackExtras = Boolean(
    fb?.tutorComment ||
      ex.explanationPt ||
      ex.ipa ||
      ex.literalNotePt ||
      ex.vocab?.length ||
      (showDiffCard && fb?.issues?.length) ||
      ex.answerEn
  );
  const expandMore = Boolean(
    (activePlayer.isRecording && activePlayer.recordingTarget === 'feedback-practice') ||
      activePlayer.feedbackPronResult
  );
  const feedbackHtml = activePlayer.checked && fb
    ? `
      <div class="feedback-panel ${fb.isCorrect ? 'ok' : 'err'}">
        <div class="feedback-head">
          <span class="feedback-title">${fb.isCorrect ? '✅ Acertou!' : '❌ Quase! Veja onde errou'}</span>
          ${fb.score !== undefined && fb.score !== null ? `<span class="tag ${fb.isCorrect ? 'tag-green' : 'tag-red'}">${ex.type === 'dictation' ? 'Palavras' : 'Pronúncia'}: ${fb.score}%</span>` : ''}
          ${fb.engineNote ? `<span class="tag">${escapeHtml(fb.engineNote)}</span>` : ''}
        </div>

        ${showDiffCard ? renderCorrectionDiffCard(ex, fb) : ''}

        ${
          !showDiffCard && fb.issues?.length
            ? `<div style="display:flex;flex-direction:column;gap:6px;">
                ${fb.issues
                  .map(
                    (iss) => `
                    <div class="corr-issue">
                      <span class="corr-wrong">${escapeHtml(iss.wrong)}</span> →
                      <span class="corr-fix">${escapeHtml(iss.fix)}</span>
                      <div class="muted" style="font-size:0.82rem;margin-top:2px;">${escapeHtml(iss.explanationPt)}</div>
                    </div>`
                  )
                  .join('')}
              </div>`
            : ''
        }

        ${
          !showDiffCard && ex.answerEn
            ? `<div class="feedback-sentence-box"><div class="clickable-sentence"><strong>${state.activeLanguage === 'es' ? 'ES' : 'EN'}:</strong> ${renderClickableWords(ex.answerEn)}</div></div>`
            : ''
        }

        <div class="feedback-tr-row">
          <span class="feedback-tr-pt">${escapeHtml(ex.translationPt)}</span>
          <div class="feedback-audio-inline">
            <button class="btn btn-secondary btn-sm" id="pl-speak-answer" type="button" title="Ouvir pronúncia correta" aria-label="Ouvir pronúncia correta">🔊</button>
            <button class="btn btn-secondary btn-sm" id="pl-speak-answer-slow" type="button" title="Ouvir devagar" aria-label="Ouvir devagar">🐢</button>
          </div>
        </div>

        ${
          hasFeedbackExtras
            ? `<details class="feedback-more" ${expandMore ? 'open' : ''}>
                <summary>Ver explicação e praticar</summary>
                <div class="feedback-more-body">
                  ${fb.tutorComment ? `<div class="tutor-comment"><strong>${escapeHtml(tutor.name)}:</strong> ${escapeHtml(fb.tutorComment)}</div>` : ''}
                  ${ex.explanationPt ? `<p class="feedback-why"><strong>Por quê:</strong> ${escapeHtml(ex.explanationPt)}</p>` : ''}
                  <div class="pron-practice-bar">
                    <button class="btn ${activePlayer.isRecording && activePlayer.recordingTarget === 'feedback-practice' ? 'btn-rec-active' : 'btn-secondary'} btn-sm" id="pl-feedback-rec" type="button">
                      ${activePlayer.isRecording && activePlayer.recordingTarget === 'feedback-practice' ? '⏹️ Parar gravação' : '🎙️ Gravar e repetir'}
                    </button>
                    ${
                      activePlayer.recordedAudioUrl
                        ? `<button class="btn btn-blue btn-sm" id="pl-play-my-voice-fb" type="button">▶️ Ouvir minha voz</button>`
                        : ''
                    }
                  </div>
                  ${
                    activePlayer.isRecording && activePlayer.recordingTarget === 'feedback-practice'
                      ? `<div class="rec-live-banner"><span class="rec-dot"></span><span>Gravando... repita a frase correta: <strong id="pl-live-transcript">${escapeHtml(activePlayer.liveTranscript ? `"${activePlayer.liveTranscript}"` : 'aguardando sua voz...')}</strong></span></div>`
                      : ''
                  }
                  ${
                    activePlayer.feedbackPronResult
                      ? `<div class="grammar-pron-result" style="margin-top:2px;">
                          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between;">
                            <span class="tag ${activePlayer.feedbackPronResult.overallScore >= 80 ? 'tag-green' : activePlayer.feedbackPronResult.overallScore >= 55 ? 'tag-gold' : 'tag-red'}">Sua repetição: ${activePlayer.feedbackPronResult.overallScore}%</span>
                            <span class="muted" style="font-size:0.78rem;">Clique numa palavra para ouvir devagar</span>
                          </div>
                          ${renderClickableHeatmap(activePlayer.feedbackPronResult.words)}
                          <div class="muted" style="font-size:0.8rem;">${escapeHtml(activePlayer.feedbackPronResult.tipPt)}</div>
                        </div>`
                      : ''
                  }
                  ${ex.ipa ? `<div class="ipa-text">${escapeHtml(ex.ipa)}</div>` : ''}
                  ${ex.literalNotePt ? `<div class="tag tag-warn" style="align-self:flex-start;">💡 ${escapeHtml(ex.literalNotePt)}</div>` : ''}
                  ${
                    showDiffCard && fb.issues?.length
                      ? `<div style="display:flex;flex-direction:column;gap:6px;">
                          ${fb.issues
                            .map(
                              (iss) => `
                              <div class="corr-issue">
                                <span class="corr-wrong">${escapeHtml(iss.wrong)}</span> →
                                <span class="corr-fix">${escapeHtml(iss.fix)}</span>
                                <div class="muted" style="font-size:0.82rem;margin-top:2px;">${escapeHtml(iss.explanationPt)}</div>
                              </div>`
                            )
                            .join('')}
                        </div>`
                      : ''
                  }
                  ${
                    ex.vocab?.length
                      ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                          ${ex.vocab
                            .map((v, vi) => {
                              const saved = activePlayer.savedVocab[vi];
                              return `<button class="btn btn-secondary btn-sm" data-save-vocab="${vi}" type="button" ${saved ? 'disabled' : ''}>
                                ${saved ? '✅ Salvo' : '➕ Salvar'}: ${escapeHtml(v.term)}
                              </button>`;
                            })
                            .join('')}
                        </div>`
                      : ''
                  }
                </div>
              </details>`
            : ''
        }
      </div>
    `
    : '';

  body.innerHTML = `
    <div class="player-wrap">
      <div class="player-top">
        <button class="icon-btn" id="pl-close" type="button" aria-label="Fechar lição">${iconSvg('x', 16)}</button>
        <div class="player-progress"><div class="player-progress-fill" style="width:${progressPct}%"></div></div>
        ${renderAudioSwitch(state.autoSpeak !== false, true)}
        <span class="muted" style="font-weight:700;font-size:0.84rem;">${index + 1}/${lesson.exercises.length}</span>
      </div>

      <div class="player-body-scroll" id="pl-scroll-body">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="tag tag-blue">${exerciseTypeLabel(ex.type)}</span>
          <span class="tag">${escapeHtml(lesson.title)}</span>
        </div>

        <div class="exercise-prompt">${escapeHtml(ex.promptPt)}</div>

        ${interactionHtml}
        ${feedbackHtml}
      </div>

      <div class="player-footer">
        <button class="btn btn-secondary btn-sm" id="pl-back-grammar" type="button">${iconSvg('book', 14)} Ver guia</button>
        ${
          activePlayer.checked
            ? `<button class="btn btn-primary" id="pl-next" type="button">${index + 1 === lesson.exercises.length ? 'Concluir lição' : 'Próximo →'}</button>`
            : `<button class="btn btn-primary" id="pl-check" type="button" ${canCheck ? '' : 'disabled'}>Verificar resposta</button>`
        }
      </div>
    </div>
  `;

  // Listeners
  body.querySelector('#pl-close')?.addEventListener('click', closeLessonPlayer);
  body.querySelector('#pl-autospeak-toggle')?.addEventListener('click', () => {
    const next = !(getState().autoSpeak !== false);
    updateSettings({ autoSpeak: next });
    if (!next) {
      stopSpeaking();
    } else {
      const sample = activePlayer.checked ? ex.answerEn : (ex.audioText || ex.targetPhrase || ex.answerEn);
      if (sample) speakEnglish(sample, { accent: getState().accent, rate: 0.96 });
    }
    activePlayer?.showToast?.(next ? '🔊 Pronúncia automática ativada!' : '🔇 Pronúncia automática pausada.');
    renderPlayer();
  });
  body.querySelector('#pl-back-grammar')?.addEventListener('click', () => {
    cleanupActiveAudio(false);
    activePlayer.guideExpanded = true;
    activePlayer.openedGuideFromExercise = true;
    activePlayer.phase = 'grammar';
    activePlayer.autoSpokenKey = '';
    renderPlayer();
  });

  body.querySelectorAll('[data-speak-word]').forEach((btn) => {
    btn.addEventListener('click', () => {
      speakEnglish(btn.dataset.speakWord, { accent: getState().accent, rate: 0.78 });
    });
  });

  body.querySelectorAll('[data-speak-opt]').forEach((el) => {
    const playOpt = (e) => {
      e.stopPropagation();
      speakText(el.dataset.speakOpt, { accent: getState().accent, rate: 0.96 });
    };
    el.addEventListener('click', playOpt);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        playOpt(e);
      }
    });
  });

  body.querySelectorAll('[data-opt-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.optIdx);
      activePlayer.selectedIndex = idx;
      if (getState().autoSpeak !== false && isTargetLanguageOptions(ex) && ex.options?.[idx]) {
        speakText(ex.options[idx], { accent: getState().accent, rate: 0.96 });
      }
      renderPlayer();
    });
  });

  body.querySelectorAll('[data-wb-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wordIdx = Number(btn.dataset.wbAdd);
      activePlayer.wordBankSelected.push(wordIdx);
      if (getState().autoSpeak !== false && ex.words?.[wordIdx]) {
        speakText(ex.words[wordIdx], { accent: getState().accent, rate: 0.95 });
      }
      renderPlayer();
    });
  });
  body.querySelectorAll('[data-wb-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePlayer.wordBankSelected.splice(Number(btn.dataset.wbRemove), 1);
      renderPlayer();
    });
  });

  body.querySelectorAll('[data-blank-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePlayer.selectedBlank = btn.dataset.blankOpt;
      if (getState().autoSpeak !== false && btn.dataset.blankOpt) {
        speakText(btn.dataset.blankOpt, { accent: getState().accent, rate: 0.95 });
      }
      renderPlayer();
    });
  });

  const textInput = body.querySelector('#pl-text-input');
  if (textInput) {
    textInput.addEventListener('input', (e) => {
      activePlayer.typedAnswer = e.target.value;
      if (ex.type === 'open-speaking' && !activePlayer.isRecording) {
        activePlayer.openResponseMode = 'typed';
      }
      const checkBtn = body.querySelector('#pl-check');
      if (checkBtn) checkBtn.disabled = !isExerciseReadyToCheck(ex);
    });
    textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && !activePlayer.checked && isExerciseReadyToCheck(ex)) {
        e.preventDefault();
        verifyCurrentExercise();
      }
    });
  }

  body.querySelector('#pl-listen-normal')?.addEventListener('click', () => {
    speakEnglish(ex.audioText || ex.targetPhrase, { accent: getState().accent, rate: 1.0 });
  });
  body.querySelector('#pl-listen-slow')?.addEventListener('click', () => {
    speakEnglish(ex.audioText || ex.targetPhrase, { accent: getState().accent, rate: 0.72 });
  });
  body.querySelector('#pl-speak-answer')?.addEventListener('click', () => {
    speakEnglish(ex.answerEn, { accent: getState().accent, rate: 1.0 });
  });
  body.querySelector('#pl-speak-answer-slow')?.addEventListener('click', () => {
    speakEnglish(ex.answerEn, { accent: getState().accent, rate: 0.72 });
  });

  body.querySelector('#pl-play-my-voice')?.addEventListener('click', () => {
    playRecordedBlob(activePlayer.recordedAudioUrl, activePlayer.showToast);
  });
  body.querySelector('#pl-play-my-voice-fb')?.addEventListener('click', () => {
    playRecordedBlob(activePlayer.recordedAudioUrl, activePlayer.showToast);
  });

  body.querySelector('#pl-record-btn')?.addEventListener('click', () => {
    toggleRecordingForTarget('speaking-exercise', ex.targetPhrase, {
      onTranscript: (txt) => {
        if (!activePlayer) return;
        activePlayer.typedAnswer = txt;
        if (textInput) textInput.value = txt;
        const checkBtn = body.querySelector('#pl-check');
        if (checkBtn) checkBtn.disabled = !isExerciseReadyToCheck(ex);
      },
      onScored: (scored) => {
        if (activePlayer) activePlayer.pronResult = scored;
      },
    });
  });

  body.querySelectorAll('[data-question-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePlayer.questionAnswers[Number(btn.dataset.questionIdx)] = Number(btn.dataset.questionOpt);
      renderPlayer();
    });
  });

  const speakSequence = (texts, rate) => {
    const queue = (texts || []).filter(Boolean);
    const playNext = (i) => {
      if (i >= queue.length || !activePlayer) return;
      speakText(queue[i], {
        accent: getState().accent,
        rate,
        onEnd: () => playNext(i + 1),
      });
    };
    playNext(0);
  };
  body.querySelector('#pl-dialogue-play')?.addEventListener('click', () => {
    speakSequence((ex.lines || []).map((l) => l.text), 0.96);
  });
  body.querySelector('#pl-dialogue-play-slow')?.addEventListener('click', () => {
    speakSequence((ex.lines || []).map((l) => l.text), 0.75);
  });
  body.querySelector('#pl-dialogue-reveal')?.addEventListener('click', () => {
    activePlayer.dialogueRevealed = !activePlayer.dialogueRevealed;
    renderPlayer();
  });
  body.querySelector('#pl-reading-listen')?.addEventListener('click', () => {
    speakText(ex.passage || '', { accent: getState().accent, rate: 0.94 });
  });
  body.querySelector('#pl-open-question-listen')?.addEventListener('click', () => {
    speakText(ex.questionEn || '', { accent: getState().accent, rate: 0.96 });
  });
  body.querySelector('#pl-open-record-btn')?.addEventListener('click', () => {
    activePlayer.openResponseMode = 'voice';
    toggleRecordingForTarget('open-speaking', '', {
      onTranscript: (txt) => {
        if (!activePlayer) return;
        activePlayer.typedAnswer = txt;
        activePlayer.openResponseMode = 'voice';
        const input = body.querySelector('#pl-text-input');
        if (input) input.value = txt;
        const checkBtn = body.querySelector('#pl-check');
        if (checkBtn) checkBtn.disabled = !isExerciseReadyToCheck(ex);
      },
    });
  });

  body.querySelector('#pl-feedback-rec')?.addEventListener('click', () => {
    toggleRecordingForTarget('feedback-practice', ex.answerEn, {
      onScored: (scored) => {
        if (activePlayer) activePlayer.feedbackPronResult = scored;
      },
    });
  });

  // Auto-fala inteligente + pré-carregamento (resposta, opções e próximo exercício = 0ms!)
  const curAccent = getState().accent;
  if (activePlayer.checked && ex.answerEn) {
    triggerAutoSpeakOnce(`ex-done-${lesson.id}-${index}`, ex.answerEn, 0.96, 520);
  } else if (ex.type === 'listening' || ex.type === 'speaking' || ex.type === 'dictation') {
    triggerAutoSpeakOnce(`ex-start-${lesson.id}-${index}`, ex.audioText || ex.targetPhrase, 0.96);
  } else if (ex.type === 'dialogue' && ex.lines?.length) {
    if (getState().autoSpeak !== false && activePlayer.autoSpokenKey !== `ex-start-${lesson.id}-${index}`) {
      activePlayer.autoSpokenKey = `ex-start-${lesson.id}-${index}`;
      setTimeout(() => speakSequence(ex.lines.map((l) => l.text), 0.96), 200);
    }
  }
  if (!activePlayer.checked && ex.answerEn) {
    prefetchSpeech(ex.answerEn, { accent: curAccent, rate: 0.96 });
  }
  if (!activePlayer.checked && ex.type === 'multiple-choice' && isTargetLanguageOptions(ex) && Array.isArray(ex.options)) {
    ex.options.forEach((opt) => {
      if (opt) prefetchSpeech(opt, { accent: curAccent, rate: 0.96 });
    });
  }
  const nextEx = lesson.exercises[index + 1];
  if (nextEx) {
    const nextAudio = nextEx.audioText || nextEx.targetPhrase || nextEx.answerEn;
    if (nextAudio) prefetchSpeech(nextAudio, { accent: curAccent, rate: 0.96 });
    if (nextEx.type === 'multiple-choice' && isTargetLanguageOptions(nextEx)) {
      (nextEx.options || []).forEach((opt) => {
        if (opt) prefetchSpeech(opt, { accent: curAccent, rate: 0.96 });
      });
    }
  }

  body.querySelectorAll('[data-save-vocab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vi = Number(btn.dataset.saveVocab);
      const item = ex.vocab[vi];
      addVocabToDeck({
        ...item,
        level: lesson.level,
        lessonTitle: lesson.title,
        lang: getState().activeLanguage || 'en',
      });
      activePlayer.savedVocab[vi] = true;
      activePlayer.showToast(`"${item.term}" salvo na Revisão Inteligente!`, 'ok');
      renderPlayer();
    });
  });

  body.querySelector('#pl-check')?.addEventListener('click', verifyCurrentExercise);
  body.querySelector('#pl-next')?.addEventListener('click', advanceExercise);
}

function isExerciseReadyToCheck(ex) {
  if (!activePlayer) return false;
  if (ex.type === 'multiple-choice') return activePlayer.selectedIndex !== null;
  if (ex.type === 'word-bank') return activePlayer.wordBankSelected.length > 0;
  if (ex.type === 'fill-blank') {
    return ex.template && Array.isArray(ex.options)
      ? Boolean(activePlayer.selectedBlank)
      : activePlayer.typedAnswer.trim().length > 0;
  }
  if (ex.type === 'dialogue' || ex.type === 'reading') {
    return (ex.questions || []).every((_, qi) => activePlayer.questionAnswers[qi] !== undefined);
  }
  if (ex.type === 'free-writing' || ex.type === 'open-speaking') {
    const words = activePlayer.typedAnswer.trim() ? activePlayer.typedAnswer.trim().split(/\s+/).length : 0;
    return words >= Math.max(4, Math.floor((ex.minWords || 12) / 2));
  }
  return activePlayer.typedAnswer.trim().length > 0;
}

function renderCorrectionDiffCard(ex, fb) {
  const userText = String(fb?.userText || '').trim();
  const expectedText =
    ex.type === 'multiple-choice'
      ? String(ex.options?.[ex.correctIndex] ?? ex.answerEn ?? '').trim()
      : String(ex.targetPhrase || ex.answerEn || '').trim();

  if (!expectedText) return '';

  // Para múltipla escolha, mostra escolha errada vs opção certa lado a lado (sem misturar idiomas se diferirem)
  if (ex.type === 'multiple-choice') {
    const diff = buildCorrectionDiff(userText, expectedText);
    const useTokenDiff =
      userText &&
      diff.userTokens.some((t) => t.status === 'ok') &&
      !diff.isExactMatch;
    return `
      <div class="corr-diff-card">
        <div class="corr-diff-head">
          <span class="corr-diff-title">🔎 Onde você errou</span>
          ${useTokenDiff && diff.summaryPt ? `<span class="corr-diff-summary">${escapeHtml(diff.summaryPt)}</span>` : ''}
        </div>
        <div class="corr-diff-row">
          <span class="corr-diff-label wrong">Sua escolha</span>
          <div class="corr-diff-tokens">
            ${
              useTokenDiff
                ? diff.userTokens
                    .map((t) => `<span class="${t.status === 'wrong' ? 'corr-tok-wrong' : 'corr-tok-ok'}">${escapeHtml(t.text)}</span>`)
                    .join('')
                : `<span class="corr-tok-wrong">${escapeHtml(userText || '(nada selecionado)')}</span>`
            }
          </div>
        </div>
        <div class="corr-diff-row">
          <span class="corr-diff-label correct">Resposta certa</span>
          <div class="corr-diff-tokens">
            ${
              useTokenDiff
                ? diff.targetTokens
                    .map((t) => `<span class="${t.status === 'missing' ? 'corr-tok-missing' : 'corr-tok-ok'}">${escapeHtml(t.text)}</span>`)
                    .join('')
                : `<span class="corr-tok-missing">${escapeHtml(expectedText)}</span>`
            }
          </div>
        </div>
      </div>`;
  }

  const diff = buildCorrectionDiff(userText, expectedText);
  if (diff.isExactMatch && !fb?.issues?.length) return '';

  const userHtml = diff.userTokens.length
    ? diff.userTokens
        .map((t) => `<span class="${t.status === 'wrong' ? 'corr-tok-wrong' : 'corr-tok-ok'}">${escapeHtml(t.text)}</span>`)
        .join('')
    : `<span class="corr-diff-blank">(em branco)</span>`;

  const targetHtml = diff.targetTokens
    .map((t) => `<span class="${t.status === 'missing' ? 'corr-tok-missing' : 'corr-tok-ok'}">${escapeHtml(t.text)}</span>`)
    .join('');

  return `
    <div class="corr-diff-card">
      <div class="corr-diff-head">
        <span class="corr-diff-title">🔎 Onde você errou</span>
        ${diff.summaryPt ? `<span class="corr-diff-summary">${escapeHtml(diff.summaryPt)}</span>` : ''}
      </div>
      <div class="corr-diff-row">
        <span class="corr-diff-label wrong">${ex.type === 'speaking' ? 'Você disse' : 'Você escreveu'}</span>
        <div class="corr-diff-tokens">${userHtml}</div>
      </div>
      <div class="corr-diff-row">
        <span class="corr-diff-label correct">Resposta certa</span>
        <div class="corr-diff-tokens">${targetHtml}</div>
      </div>
    </div>`;
}

async function verifyCurrentExercise() {
  unlockSfx();
  if (!activePlayer) return;
  const { lesson, index } = activePlayer;
  const ex = lesson.exercises[index];
  const state = getState();

  let isCorrect = false;
  let score;
  let userText = '';
  let issues = [];
  let tutorComment = '';

  if (ex.type === 'multiple-choice') {
    isCorrect = activePlayer.selectedIndex === ex.correctIndex;
    userText = ex.options[activePlayer.selectedIndex] || '';
  } else if (ex.type === 'word-bank') {
    userText = activePlayer.wordBankSelected.map((i) => ex.words[i]).join(' ');
    isCorrect = isSameEnglishAnswer(userText, ex.answerEn);
  } else if (ex.type === 'fill-blank') {
    if (ex.template && Array.isArray(ex.options)) {
      userText = ex.template.replace('___', activePlayer.selectedBlank);
      isCorrect = isSameAnswer(userText, ex.answerEn);
    } else {
      const typed = activePlayer.typedAnswer.trim();
      const accepted = Array.isArray(ex.acceptedAnswers) ? ex.acceptedAnswers : [];
      userText = (ex.sentenceWithBlank || '___').replace('___', typed);
      isCorrect =
        isSameAnswer(userText, ex.answerEn) ||
        accepted.some((ans) => isSameAnswer(typed, ans));
    }
  } else if (ex.type === 'listening' || ex.type === 'error-hunt') {
    userText = activePlayer.typedAnswer.trim();
    isCorrect = isSameAnswer(userText, ex.answerEn);
    if (!isCorrect) {
      // Consultar motor de IA para dar feedback preciso dos erros cometidos
      try {
        const data = await aiCheckText(
          {
            text: userText,
            targetSentence: ex.answerEn,
            lang: state.activeLanguage || 'en',
            level: lesson.level,
            tutorId: state.activeTutor,
            oddiIntensity: state.oddiIntensity,
          },
          state.geminiConfig
        );
        if (data?.ok) {
          issues = data.issues || [];
          tutorComment = data.tutorComment || '';
        }
      } catch {
        // segue com feedback padrão
      }
    }
  } else if (ex.type === 'dialogue' || ex.type === 'reading') {
    const answers = (ex.questions || []).map((_, qi) => activePlayer.questionAnswers[qi]);
    const evaluated = evaluateChoiceQuestions(answers, ex.questions || []);
    isCorrect = evaluated.isCorrect;
    userText = evaluated.results
      .map((r, qi) => (r.selectedIndex !== null ? ex.questions[qi]?.options?.[r.selectedIndex] || '' : ''))
      .filter(Boolean)
      .join(' · ');
    tutorComment = isCorrect
      ? ex.type === 'dialogue'
        ? 'Você entendeu o diálogo pelo ouvido. É assim que conversa de verdade funciona.'
        : 'Compreensão de leitura em dia: você entendeu o texto, não só as palavras soltas.'
      : `Você acertou ${evaluated.correct} de ${evaluated.total}. Releia/escute de novo e compare com a tradução abaixo.`;
  } else if (ex.type === 'dictation') {
    userText = activePlayer.typedAnswer.trim();
    const dictation = scoreDictation(userText, ex.answerEn);
    score = dictation.accuracy;
    isCorrect = dictation.accuracy >= 80;
    tutorComment = isCorrect
      ? `Ditado forte: ${dictation.correctWords} de ${dictation.totalWords} palavras certas.`
      : `Você pegou ${dictation.correctWords} de ${dictation.totalWords} palavras. Faltaram: ${dictation.missing.join(', ') || '—'}. Ouça de novo devagar e compare.`;
  } else if (ex.type === 'free-writing' || ex.type === 'open-speaking') {
    userText = activePlayer.typedAnswer.trim();
    const produced = evaluateOpenResponse(userText, { minWords: ex.minWords || 12, keywords: ex.keywords || [] });
    isCorrect = produced.producedEnough;
    score = null;
    let correction = null;
    try {
      correction = await aiCheckText(
        {
          text: userText,
          lang: state.activeLanguage || 'en',
          level: lesson.level,
          tutorId: state.activeTutor,
          oddiIntensity: state.oddiIntensity,
        },
        state.geminiConfig
      );
    } catch {
      correction = null;
    }
    if (correction?.ok) {
      issues = correction.issues || [];
      const engineNote =
        correction.engine === 'gemini'
          ? 'Correção por IA · sem nota inventada'
          : 'Correção do motor local do aparelho · sem nota inventada';
      activePlayer.pendingEngineNote = correction.note ? `${engineNote}. ${correction.note}` : engineNote;
      tutorComment = correction.tutorComment || '';
      if (correction.corrected && correction.hasErrors) {
        tutorComment = `${tutorComment} Versão corrigida: "${correction.corrected}"`.trim();
      }
    } else {
      activePlayer.pendingEngineNote = 'Correção indisponível agora · sem nota inventada';
      tutorComment = 'Não consegui corrigir agora, então não vou inventar nota nem elogio. Sua produção foi registrada; tente a correção de novo depois.';
    }
    if (!produced.meetsLength) {
      tutorComment = `Produção curta demais: ${produced.wordCount}/${produced.minWords} palavras. ${tutorComment}`.trim();
    } else if (produced.missingKeywords.length && !produced.producedEnough) {
      tutorComment = `Faltou usar o vocabulário pedido (${produced.missingKeywords.join(', ')}). ${tutorComment}`.trim();
    } else if (ex.type === 'open-speaking' && activePlayer.openResponseMode === 'typed') {
      tutorComment = `Resposta digitada conta como escrita, sem XP de pronúncia. ${tutorComment}`.trim();
    }
  } else if (ex.type === 'speaking') {
    userText = activePlayer.typedAnswer.trim();
    const pron = scorePronunciation(ex.targetPhrase, userText);
    activePlayer.pronResult = pron;
    score = pron.overallScore;
    isCorrect = pron.overallScore >= 72;
    tutorComment =
      pron.overallScore >= 85
        ? pickTutorReaction(state.activeTutor, 'pronunciationGood', state.oddiIntensity, score)
        : pron.overallScore >= 60
          ? pickTutorReaction(state.activeTutor, 'pronunciationMid', state.oddiIntensity, score)
          : pickTutorReaction(state.activeTutor, 'pronunciationBad', state.oddiIntensity, score);
  }

  if (!tutorComment) {
    tutorComment = pickTutorReaction(
      state.activeTutor,
      isCorrect ? 'correct' : 'wrong',
      state.oddiIntensity,
      index + userText.length
    );
  }

  activePlayer.checked = true;
  if (isCorrect) {
    activePlayer.correctCount += 1;
    playSfx('correct', state.autoSpeak !== false);
  } else {
    activePlayer.mistakeCount += 1;
    playSfx('wrong', state.autoSpeak !== false);
    logMistake({
      wrong: userText || '(em branco)',
      fix: ex.answerEn,
      explanationPt: ex.explanationPt,
      translationPt: ex.translationPt,
      source: `Lição: ${lesson.title}`,
      lang: state.activeLanguage || 'en',
    });
  }

  activePlayer.feedback = {
    isCorrect,
    score,
    issues,
    tutorComment,
    userText,
    engineNote: activePlayer.pendingEngineNote || '',
  };
  activePlayer.pendingEngineNote = '';
  activePlayer.exerciseResults = [
    ...(activePlayer.exerciseResults || []),
    {
      exerciseId: ex.id,
      type: ex.type,
      skill: ex.skill || null,
      sourceLessonId: ex.sourceLessonId || lesson.id,
      sourceLessonTitle: ex.sourceLessonTitle || lesson.title,
      isCorrect,
    },
  ];
  if (!lesson.isPractice && index + 1 < lesson.exercises.length) {
    saveLessonProgress(lesson.id, {
      phase: 'exercise',
      index: index + 1,
      correctCount: activePlayer.correctCount,
      mistakeCount: activePlayer.mistakeCount,
    });
  }
  renderPlayer();
  const scrollBody = document.getElementById('pl-scroll-body');
  if (scrollBody) {
    scrollBody.scrollTop = scrollBody.scrollHeight;
  }
}

function advanceExercise() {
  if (!activePlayer) return;
  cleanupActiveAudio(false);
  const { lesson, index } = activePlayer;
  if (index + 1 >= lesson.exercises.length) {
    const accuracy = Math.round((activePlayer.correctCount / lesson.exercises.length) * 100);
    const targetXp = Math.max(15, Math.round(lesson.xp * (accuracy / 100)));
    let earnedXp = 0;
    if (lesson.isPractice) {
      // Prova de saída só rende XP com aprovação (>= 70%) e na trilha atual.
      const examBlocksXp = lesson.isExitExam && accuracy < EXIT_EXAM_PASS_PERCENT;
      earnedXp = examBlocksXp
        ? 0
        : completePracticeSession(accuracy, { countsForProgress: !isExplorationLevel(lesson.level) });
    } else {
      earnedXp = completeLesson(lesson.id, accuracy, targetXp, { countsForProgress: !isExplorationLevel(lesson.level) });
    }
    activePlayer.lastEarnedXp = earnedXp;
    const passPercent = lesson.isExitExam ? EXIT_EXAM_PASS_PERCENT : 60;
    activePlayer.passedLesson = accuracy >= passPercent;
    if (lesson.isExitExam) {
      const report = scoreExitExam(activePlayer.exerciseResults || []);
      recordExitExamResult(lesson.bandId, report, { lang: getState().activeLanguage || 'en' });
    }
    activePlayer.phase = 'summary';
    playSfx(accuracy >= passPercent ? 'complete' : 'wrong', getState().autoSpeak !== false);
    if (accuracy < passPercent) {
      activePlayer.showToast(
        lesson.isExitExam
          ? `Prova de saída pede ${passPercent}% ou mais. Veja o relatório do que faltou.`
          : 'Acerte pelo menos 60% para concluir e ganhar XP.',
        'warn'
      );
    } else if (earnedXp > 0) {
      activePlayer.showToast(`+${earnedXp} XP conquistados!`, 'ok');
    } else {
      activePlayer.showToast(isExplorationLevel(lesson.level) ? 'Exploração concluída (sem XP fora da sua trilha).' : 'Revisão concluída (sem XP repetido).', 'default');
    }
    renderPlayer();
    return;
  }
  activePlayer.index += 1;
  activePlayer.selectedIndex = null;
  activePlayer.wordBankSelected = [];
  activePlayer.selectedBlank = '';
  activePlayer.typedAnswer = '';
  activePlayer.questionAnswers = {};
  activePlayer.dialogueRevealed = false;
  activePlayer.openResponseMode = 'voice';
  activePlayer.pronResult = null;
  activePlayer.feedbackPronResult = null;
  activePlayer.checked = false;
  activePlayer.feedback = null;
  activePlayer.savedVocab = {};
  activePlayer.autoSpokenKey = '';
  renderPlayer();
}
