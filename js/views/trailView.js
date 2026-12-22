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
  getStudyPlan,
  getLevelWorkload,
} from '../data/curriculum.js?v=20261221o';
import { getTutor, pickTutorReaction } from '../data/tutors.js';
import {
  getState,
  setActiveLanguage,
  updateSettings,
  setDailyPlan,
  addXp,
  completeLesson,
  logMistake,
  addVocabToDeck,
  getLevelProgress,
  getDailyMissions,
  claimDailyMissionChest,
} from '../services/storage.js?v=20261221aa';
import {
  downloadChapterAudioPack,
  getChapterOfflineState,
} from '../services/offlineManager.js?v=20261221ab';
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
} from '../services/speech.js?v=20261221ab';
import { aiCheckText } from '../services/supabaseClient.js?v=20261221x';
import { playSfx } from '../services/sfx.js?v=20261221o';
import { getDailyPill } from '../data/audioPills.js?v=20261221o';

let activePlayer = null;
let playerKeyHandler = null;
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
  };
  return map[type] || 'Exercício';
}

export function renderTrailView(root, { showToast, navigate }) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const langName = lang === 'es' ? 'Espanhol' : 'Inglês';
  const langFlag = lang === 'es' ? '🇪🇸' : '🇺🇸';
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
  const estDays = remainingMinutes > 0 ? Math.max(1, Math.ceil((remainingMinutes * 1.45) / activePlan.minutes)) : 0;
  const nextLesson = lessons.find((l) => !state.completedLessons[l.id]) || lessons[0];

  const dailyPill = getDailyPill(lang);
  const pillDone = Boolean(state.completedPills?.[dailyPill.id]);
  const dailyPct = Math.min(100, Math.round(((state.dailyXp || 0) / Math.max(1, state.dailyGoal || 50)) * 100));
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
  const openMistakesCount = (state.mistakesLog || []).filter((m) => !m.resolved && (m.lang || 'en') === lang).length;

  root.innerHTML = `
    <div class="trail-workspace">
      <div class="trail-stage">
        <div class="trail-topbar">
          <div>
            <h1>Trilha de ${langFlag} ${langName}</h1>
            <p class="muted">Evolua passo a passo com o tutor <strong>${escapeHtml(tutor.emoji)} ${escapeHtml(tutor.name)}</strong></p>
          </div>
          <div class="trail-head-badges">
            <span class="trail-stat-chip">${courseStats.chaptersCount} cap</span>
            <span class="trail-stat-chip">${courseStats.lessonsCount} lições</span>
            <span class="trail-stat-chip">${courseStats.exercisesCount} ex</span>
          </div>
        </div>

        <section class="course-switch-grid" aria-label="Escolha o idioma do curso">
          <button class="course-switch-card is-en ${lang === 'en' ? 'active' : ''}" data-trail-lang="en" type="button">
            <span class="cs-flag" aria-hidden="true">🇺🇸</span>
            <div class="cs-body">
              <div class="cs-top">
                <strong>Curso de Inglês</strong>
                ${lang === 'en' ? '<span class="cs-active-pill">ATIVO</span>' : '<span class="cs-open-pill">Trocar →</span>'}
              </div>
              <small>${enStats.chaptersCount} capítulos · ${enStats.lessonsCount} lições · ${enPct}%</small>
              <span class="cs-bar"><i style="width:${enPct}%"></i></span>
            </div>
          </button>
          <button class="course-switch-card is-es ${lang === 'es' ? 'active' : ''}" data-trail-lang="es" type="button">
            <span class="cs-flag" aria-hidden="true">🇪🇸</span>
            <div class="cs-body">
              <div class="cs-top">
                <strong>Curso de Espanhol</strong>
                ${lang === 'es' ? '<span class="cs-active-pill">ATIVO</span>' : '<span class="cs-open-pill">Estudar agora →</span>'}
              </div>
              <small>${esStats.chaptersCount} capítulos · ${esStats.lessonsCount} lições · ${esPct}%</small>
              <span class="cs-bar"><i style="width:${esPct}%"></i></span>
            </div>
          </button>
        </section>

        <div class="levels-pill-bar" role="tablist" aria-label="Níveis de ${langName}">
          ${levels.map((lvl) => {
            const p = getLevelProgress(lvl.id, lang);
            return `
              <button
                class="level-pill-tab ${lvl.id === state.activeLevel ? 'active' : ''}"
                style="--lvl-color:${lvl.color}"
                data-level-id="${lvl.id}"
                type="button"
                role="tab"
                aria-selected="${lvl.id === state.activeLevel}"
              >
                <div class="lpt-head">
                  <span class="lpt-icon">${lvl.icon}</span>
                  <span class="lpt-cefr">${lvl.cefr}</span>
                </div>
                <span class="lpt-text">
                  <strong>${escapeHtml(lvl.name)}</strong>
                  <small>${p.percent}% concluído</small>
                </span>
                <span class="lpt-bar"><i style="width:${p.percent}%"></i></span>
              </button>
            `;
          }).join('')}
        </div>

        <section class="trail-hero-banner" style="--lvl-color:${levelMeta.color}" aria-label="Resumo do nível atual">
          <div class="hero-main">
            <div class="hero-eyebrow">
              <span class="hero-level-pill">${levelMeta.icon} Nível ${levelMeta.order}/5 · ${levelMeta.cefr}</span>
              ${lvlProg.percent === 100 ? `<span class="tag tag-green">✅ Concluído</span>` : ''}
            </div>
            <h2 class="hero-title">${escapeHtml(levelMeta.name)} — ${escapeHtml(levelMeta.certificateTitle)}</h2>
            <div class="hero-chips">
              <span>📚 ${workload.chaptersCount} capítulos</span>
              <span>🎯 ${workload.lessonsCount} lições</span>
              <span>✍️ ${workload.exercisesCount} exercícios</span>
              <span>⏱️ ~${workload.totalMinutes} min</span>
            </div>
            ${
              nextLesson
                ? `<button class="btn hero-cta-btn" id="hero-start-next" type="button">
                    <span>▶</span>
                    <span>${isNextLessonDone ? 'Praticar agora' : `Continuar: ${escapeHtml(nextLesson.title)}`}</span>
                  </button>`
                : ''
            }
          </div>
          <div class="hero-ring-col">
            <div class="hero-ring-wrap">
              <svg viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
                <circle class="hero-ring-bg" cx="40" cy="40" r="${heroR}"></circle>
                <circle
                  class="hero-ring-fill"
                  cx="40"
                  cy="40"
                  r="${heroR}"
                  stroke-dasharray="${heroC.toFixed(2)}"
                  stroke-dashoffset="${heroOffset.toFixed(2)}"
                ></circle>
              </svg>
              <span class="hero-ring-label">${lvlProg.percent}%</span>
            </div>
            <small class="hero-ring-sub">${lvlProg.done}/${lvlProg.total} lições</small>
          </div>
        </section>

        <div class="chapters-stack path-units-stack">
          ${(() => {
            const firstIncompleteCh = chapters.find((c) => {
              const ls = getChapterLessons(c.id, lang);
              return ls.some((l) => !state.completedLessons[l.id]);
            });
            const defaultOpenId = firstIncompleteCh?.id || chapters[chapters.length - 1]?.id || '';
            return chapters
              .map((ch) => {
                const chLessons = getChapterLessons(ch.id, lang);
                const chDone = chLessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
                const chPct = chLessons.length ? Math.round((chDone / chLessons.length) * 100) : 0;
                const chKey = `${lang}:${state.activeLevel}:${ch.id}`;
                const isOpen = chapterOpenState.has(chKey) ? chapterOpenState.get(chKey) : ch.id === defaultOpenId;

                return `
                  <section class="unit-card ${chPct === 100 ? 'completed' : ''} ${isOpen ? 'is-open' : 'is-collapsed'}" style="--lvl-color:${levelMeta.color}">
                    <header class="unit-banner chapter-accordion-toggle" data-toggle-chapter="${ch.id}" role="button" tabindex="0" aria-expanded="${isOpen}">
                      <div class="unit-banner-left">
                        <div class="unit-banner-icon">${ch.icon}</div>
                        <div style="min-width:0;">
                          <div class="unit-banner-kicker">
                            <span>CAPÍTULO ${ch.order}</span>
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
                        <button class="unit-offline-btn" data-offline-chapter="${ch.id}" type="button" title="Baixar áudios deste capítulo para estudar sem internet">⬇️ Offline</button>
                        <button class="unit-practice-btn" data-practice-chapter="${ch.id}" type="button">⚡ Treino</button>
                        <span class="chapter-chevron" aria-hidden="true">
                          <svg class="chapter-chevron-svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                        </span>
                      </div>
                    </header>

                    <div class="roadmap-list" ${isOpen ? '' : 'hidden'}>
                      ${chLessons
                        .map((lesson, idx) => {
                          const done = state.completedLessons[lesson.id];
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
                                  <span class="milestone-icon">${done ? '✅' : lesson.icon}</span>
                                  <span class="milestone-copy">
                                    <span class="milestone-kicker">${lesson.isFinalExam ? 'PROVA FINAL DO NÍVEL' : 'CHECKPOINT DO CAPÍTULO'}</span>
                                    <strong>${escapeHtml(lesson.title)}</strong>
                                    <small>${lesson.exercises.length} exercícios · ~${lesson.durationMin} min · ${done ? `Recorde ${done.bestAccuracy}%` : `+${lesson.xp} XP`}</small>
                                  </span>
                                  <span class="milestone-cta">${done ? 'Revisar →' : isNext ? 'Começar →' : 'Abrir →'}</span>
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
                                  <span class="rm-node-icon">${done ? '✓' : lesson.icon}</span>
                                </button>
                                <span class="roadmap-line-bottom ${isLast ? 'is-empty' : ''} ${done ? 'is-lit' : ''}" aria-hidden="true"></span>
                              </div>
                              <button class="roadmap-card ${done ? 'done' : ''} ${isNext ? 'is-next' : ''}" data-start-lesson="${lesson.id}" type="button">
                                <div class="rm-meta-row">
                                  <span class="rm-lesson-num">Lição ${lesson.order}</span>
                                  ${isNext ? `<span class="rm-next-pill">PRÓXIMA</span>` : ''}
                                  <span class="rm-topic-chip">${escapeHtml(lesson.grammarGuide.title)}</span>
                                  <span class="rm-xp-chip ${done ? 'is-done' : ''}">${done ? `✅ ${done.bestAccuracy}%` : `+${lesson.xp} XP`}</span>
                                </div>
                                <strong class="rm-title">${escapeHtml(lesson.title)}</strong>
                                <div class="rm-foot">
                                  <span class="rm-stats">${lesson.exercises.length} exercícios · ~${lesson.durationMin} min</span>
                                  <span class="rm-cta">${isNext ? 'Começar agora →' : done ? 'Revisar →' : 'Abrir →'}</span>
                                </div>
                              </button>
                            </div>
                          `;
                        })
                        .join('')}
                    </div>
                  </section>
                `;
              })
              .join('');
          })()}
        </div>
      </div>

      <aside class="trail-rail" aria-label="Companheiro de estudo">
        <section class="rail-live-card">
          <div class="rail-live-top">
            <span class="rail-live-badge"><i class="live-dot"></i> 🎙️ Gemini 4 Live · Ao Vivo</span>
            <div class="soundwave-bars" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>
          <h3>Fale ao vivo com a IA</h3>
          <p>Clique e converse em tempo real. Pode falar em português quando travar — ela explica na hora e só corrige erros reais.</p>
          <button class="btn rail-live-btn" id="rail-start-live" type="button">🎙️ Falar Ao Vivo Agora</button>
        </section>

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
              <strong style="display:block;font-size:1.12rem;font-variant-numeric:tabular-nums;">${state.dailyXp || 0} / ${state.dailyGoal || 50} XP</strong>
              <span class="muted" style="font-size:0.78rem;">
                ${
                  estDays > 0
                    ? `Fecha ${escapeHtml(levelMeta.name)} em ~${estDays} dia(s)`
                    : `${escapeHtml(levelMeta.name)} 100% concluído!`
                }
              </span>
            </div>
          </div>

          <div class="rail-next-box">
            <span class="muted" style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">Próxima aula</span>
            <strong>${nextLesson ? escapeHtml(nextLesson.title) : escapeHtml(levelMeta.name)}</strong>
          </div>

          ${
            nextLesson
              ? `<button class="btn btn-primary" id="plan-start-next" type="button" style="width:100%;">▶ ${state.completedLessons[nextLesson.id] ? 'Praticar agora' : 'Continuar próxima aula'}</button>`
              : ''
          }

          <div class="pace-inline rail-pace" role="group" aria-label="Meta diária">
            <span class="pace-label">⏱️</span>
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

          <div class="rail-quick-actions">
            <button class="btn btn-secondary btn-sm" id="btn-infinite-level" type="button">♾️ Treino Infinito</button>
            <button class="btn btn-secondary btn-sm" id="trail-open-placement" type="button">🧭 Nivelamento</button>
          </div>
          <button class="btn btn-secondary btn-sm rail-blitz-btn" id="rail-blitz-review" type="button">
            ⚡ Revisão Relâmpago (2 min)${openMistakesCount ? ` · ${openMistakesCount} erro(s)` : ''}
          </button>
        </section>

        <section class="rail-card rail-missions-card" aria-label="Missões diárias">
          <div class="rail-missions-head">
            <strong>🎯 Missões de Hoje</strong>
            <span class="tag ${missions.allDone ? 'tag-green' : 'tag-gold'}">${missions.completedCount}/${missions.total}</span>
          </div>
          <div class="mission-list">
            ${missions.items
              .map((m) => {
                const mpct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
                return `
                  <button class="mission-row ${m.done ? 'is-done' : ''}" data-mission-tab="${m.actionTab}" type="button">
                    <span class="mission-icon">${m.done ? '✅' : m.icon}</span>
                    <div class="mission-body">
                      <div class="mission-top">
                        <span>${escapeHtml(m.title)}</span>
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
              ? `<div class="mission-claimed-pill">✅ Baú diário resgatado hoje (+${missions.chestReward} XP)</div>`
              : `<button class="btn ${missions.allDone ? 'btn-primary' : 'btn-secondary'} btn-sm" id="rail-claim-missions" type="button" style="width:100%;" ${missions.allDone ? '' : 'disabled'}>
                  ${missions.allDone ? `🎁 Abrir Baú (+${missions.chestReward} XP)` : `Complete ${missions.total - missions.completedCount} para o Baú (+${missions.chestReward} XP)`}
                </button>`
          }
        </section>

        <section class="rail-card rail-pill-card">
          <div class="command-pill-head">
            <span class="command-pill-icon">${dailyPill.icon}</span>
            <div style="min-width:0;flex:1;">
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:2px;">
                <span class="tag tag-gold">🎧 Pílula 1 min</span>
                ${pillDone ? '<span class="tag tag-green">✅ Feita</span>' : '<span class="tag tag-blue">+25 XP</span>'}
              </div>
              <strong style="font-size:0.9rem;">${escapeHtml(dailyPill.title)}</strong>
            </div>
          </div>
          <p class="muted" style="font-size:0.8rem;">${escapeHtml(dailyPill.tipPt)}</p>
          <div class="rail-quick-actions">
            <button class="btn btn-secondary btn-sm" id="trail-open-daily-pill" type="button">${pillDone ? 'Ouvir de novo' : 'Ouvir 1 min →'}</button>
            <button class="btn btn-secondary btn-sm" id="rail-open-league" type="button">🏆 Liga Semanal</button>
          </div>
        </section>
      </aside>
    </div>
  `;

  root.querySelectorAll('[data-trail-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLang = btn.dataset.trailLang;
      if (getState().activeLanguage === nextLang) return;
      setActiveLanguage(nextLang);
      showToast(nextLang === 'es' ? '🇪🇸 Curso de Espanhol ativado!' : '🇺🇸 Curso de Inglês ativado!', 'ok');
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

  root.querySelectorAll('[data-level-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateSettings({ activeLevel: btn.dataset.levelId });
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
          showToast(`Capítulo salvo offline (${res.total} áudios HD prontos)!`, 'ok');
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

function triggerAutoSpeakOnce(key, text, rate = 0.96) {
  if (!activePlayer) return;
  const autoOn = getState().autoSpeak !== false;
  if (!autoOn || !text) return;
  if (activePlayer.autoSpokenKey === key) return;
  activePlayer.autoSpokenKey = key;
  setTimeout(() => {
    if (!activePlayer || activePlayer.autoSpokenKey !== key || activePlayer.isRecording) return;
    speakEnglish(text, { accent: getState().accent, rate });
  }, 140);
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

export function openLessonPlayer(lessonOrId, { showToast, onFinish }) {
  const lesson = typeof lessonOrId === 'string' ? getLessonById(lessonOrId) : lessonOrId;
  if (!lesson) return;
  cleanupActiveAudio(false);

  activePlayer = {
    lesson,
    phase: lesson.isPractice ? 'exercise' : 'grammar', // 'grammar' | 'exercise' | 'summary'
    index: 0,
    correctCount: 0,
    mistakeCount: 0,
    selectedIndex: null,
    wordBankSelected: [],
    selectedBlank: '',
    typedAnswer: '',
    pronResult: null,
    feedbackPronResult: null,
    grammarPronResults: {},
    grammarAudioUrls: {},
    checked: false,
    feedback: null,
    savedVocab: {},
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
    body.innerHTML = `
      <div class="player-wrap">
        <div class="player-top">
          ${renderAudioSwitch(autoOn, false)}
          <span class="muted" style="margin-left:auto;font-size:0.84rem;">${lesson.exercises.length} exercícios</span>
          <button class="icon-btn" id="pl-close" type="button" aria-label="Fechar lição">✕</button>
        </div>

        <h2 style="font-size:1.5rem;">${escapeHtml(lesson.title)}</h2>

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
                        <button class="btn ${isRecThis ? 'btn-rec-active' : 'btn-oddi'} btn-sm" data-rec-grammar="${i}" type="button">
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
            <strong>🔥 Alerta do ${escapeHtml(tutor.name)} (pegadinha de brasileiro):</strong> ${escapeHtml(g.brTrap)}
          </div>
        </div>

        <div class="player-footer">
          <span class="muted">As traduções dos exercícios só aparecem <strong>depois</strong> que você responder!</span>
          <button class="btn btn-primary" id="pl-start-exercises" type="button">Começar exercícios →</button>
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
      cleanupActiveAudio(false);
      activePlayer.phase = 'exercise';
      activePlayer.autoSpokenKey = '';
      renderPlayer();
    });

    const curAccent = getState().accent;
    if (g.examples?.length) {
      g.examples.forEach((eg) => {
        if (eg?.en) prefetchSpeech(eg.en, { accent: curAccent, rate: 0.96 });
      });
      if (autoOn) {
        triggerAutoSpeakOnce(`grammar-${lesson.id}`, g.examples[0].en, 0.95);
      }
    }
    const firstEx = lesson.exercises?.[0];
    if (firstEx) {
      const firstAudio = firstEx.audioText || firstEx.targetPhrase || firstEx.answerEn;
      if (firstAudio) prefetchSpeech(firstAudio, { accent: curAccent, rate: 0.96 });
      if (firstEx.type === 'multiple-choice' && isTargetLanguageOptions(firstEx)) {
        (firstEx.options || []).forEach((opt) => {
          if (opt) prefetchSpeech(opt, { accent: curAccent, rate: 0.96 });
        });
      }
    }
    return;
  }

  if (phase === 'summary') {
    const total = lesson.exercises.length;
    const accuracy = Math.round((activePlayer.correctCount / total) * 100);
    const earnedXp = Math.max(15, Math.round(lesson.xp * (0.6 + 0.4 * (accuracy / 100))));
    body.innerHTML = `
      <div class="player-wrap summary-celebrate" style="text-align:center;align-items:center;padding:34px 28px;position:relative;overflow:hidden;">
        ${accuracy >= 60 ? renderConfettiBurst() : ''}
        <div style="font-size:3.5rem;">${accuracy >= 80 ? '🏆' : '💪'}</div>
        <h2 style="font-size:1.7rem;">Lição Concluída!</h2>
        <p class="muted">${escapeHtml(lesson.title)}</p>

        <div class="score-row" style="width:100%;max-width:440px;">
          <div class="score-box">
            <span class="muted">XP Ganho</span>
            <strong style="color:var(--primary);">+${earnedXp}</strong>
          </div>
          <div class="score-box">
            <span class="muted">Precisão</span>
            <strong>${accuracy}%</strong>
          </div>
        </div>

        <div class="tutor-comment" style="max-width:480px;">
          <strong>${tutor.emoji} ${escapeHtml(tutor.name)}:</strong>
          ${escapeHtml(
            accuracy >= 80
              ? pickTutorReaction(tutor.id, 'correct', state.oddiIntensity, lesson.xp)
              : 'Boa finalização! Os erros dessa lição já foram salvos automaticamente na sua aba de Revisão Inteligente.'
          )}
        </div>

        ${
          activePlayer.mistakeCount > 0
            ? `<span class="tag tag-red">🛠️ ${activePlayer.mistakeCount} erro(s) enviado(s) para Revisão Inteligente</span>`
            : `<span class="tag tag-green">✨ Perfeito! Zero erros nesta lição</span>`
        }

        <div style="display:flex;gap:10px;margin-top:8px;flex-wrap:wrap;justify-content:center;">
          <button class="btn btn-secondary" id="pl-replay" type="button">🔄 Refazer</button>
          <button class="btn btn-primary" id="pl-finish" type="button">Voltar à Trilha →</button>
        </div>
      </div>
    `;

    body.querySelector('#pl-replay')?.addEventListener('click', () => openLessonPlayer(lesson.id, { showToast: activePlayer.showToast, onFinish: activePlayer.onFinish }));
    body.querySelector('#pl-finish')?.addEventListener('click', closeLessonPlayer);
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
          ${ex.words
            .map(
              (word, idx) => `
                <button class="word-tile ${usedSet.has(idx) ? 'used' : ''}" data-wb-add="${idx}" type="button" ${usedSet.has(idx) || activePlayer.checked ? 'disabled' : ''}>
                  ${escapeHtml(word)}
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
  }

  const fb = activePlayer.feedback;
  const feedbackHtml = activePlayer.checked && fb
    ? `
      <div class="feedback-panel ${fb.isCorrect ? 'ok' : 'err'}">
        <div class="feedback-head">
          <span class="feedback-title">${fb.isCorrect ? '✅ Mandou bem!' : '❌ Quase! Veja a correção'}</span>
          ${fb.score !== undefined ? `<span class="tag ${fb.isCorrect ? 'tag-green' : 'tag-red'}">Pronúncia: ${fb.score}%</span>` : ''}
        </div>

        <div class="tutor-comment">
          <strong>${tutor.emoji} ${escapeHtml(tutor.name)}:</strong> ${escapeHtml(fb.tutorComment)}
        </div>

        ${
          fb.issues?.length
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

        <!-- TRADUÇÃO + TREINO DE PRONÚNCIA REVELADOS APÓS O EXERCÍCIO -->
        <div class="translation-reveal">
          <span class="translation-reveal-label">🇧🇷 Tradução &amp; Pronúncia pós-exercício</span>
          <div class="translation-reveal-pt">${escapeHtml(ex.translationPt)}</div>
          <div class="translation-reveal-en" style="flex-direction:column;align-items:flex-start;gap:8px;">
            <div class="clickable-sentence"><strong>${state.activeLanguage === 'es' ? 'ES' : 'EN'}:</strong> ${renderClickableWords(ex.answerEn)}</div>
            <div class="pron-practice-bar">
              <button class="btn btn-secondary btn-sm" id="pl-speak-answer" type="button">🔊 Ouvir pronúncia correta</button>
              <button class="btn btn-secondary btn-sm" id="pl-speak-answer-slow" type="button">🐢 Devagar</button>
              <button class="btn ${activePlayer.isRecording && activePlayer.recordingTarget === 'feedback-practice' ? 'btn-rec-active' : 'btn-oddi'} btn-sm" id="pl-feedback-rec" type="button">
                ${activePlayer.isRecording && activePlayer.recordingTarget === 'feedback-practice' ? '⏹️ Parar gravação' : '🎙️ Gravar e repetir'}
              </button>
              ${
                activePlayer.recordedAudioUrl
                  ? `<button class="btn btn-blue btn-sm" id="pl-play-my-voice-fb" type="button">▶️ Ouvir minha voz</button>`
                  : ''
              }
            </div>
          </div>
          ${
            activePlayer.isRecording && activePlayer.recordingTarget === 'feedback-practice'
              ? `<div class="rec-live-banner"><span class="rec-dot"></span><span>Gravando... repita a frase correta: <strong id="pl-live-transcript">${escapeHtml(activePlayer.liveTranscript ? `"${activePlayer.liveTranscript}"` : 'aguardando sua voz...')}</strong></span></div>`
              : ''
          }
          ${
            activePlayer.feedbackPronResult
              ? `<div class="grammar-pron-result" style="margin-top:4px;">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between;">
                    <span class="tag ${activePlayer.feedbackPronResult.overallScore >= 80 ? 'tag-green' : activePlayer.feedbackPronResult.overallScore >= 55 ? 'tag-gold' : 'tag-red'}">Sua repetição: ${activePlayer.feedbackPronResult.overallScore}%</span>
                    <span class="muted" style="font-size:0.78rem;">Clique numa palavra para ouvir devagar</span>
                  </div>
                  ${renderClickableHeatmap(activePlayer.feedbackPronResult.words)}
                  <div class="muted" style="font-size:0.8rem;">${escapeHtml(activePlayer.feedbackPronResult.tipPt)}</div>
                </div>`
              : ''
          }
          <div class="ipa-text">${escapeHtml(ex.ipa)}</div>
          ${ex.literalNotePt ? `<div class="tag tag-warn" style="align-self:flex-start;">💡 ${escapeHtml(ex.literalNotePt)}</div>` : ''}
          <p class="muted" style="margin-top:4px;font-size:0.86rem;"><strong>Por quê:</strong> ${escapeHtml(ex.explanationPt)}</p>
        </div>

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
    `
    : '';

  body.innerHTML = `
    <div class="player-wrap">
      <div class="player-top">
        <button class="icon-btn" id="pl-close" type="button" aria-label="Fechar lição">✕</button>
        <div class="player-progress"><div class="player-progress-fill" style="width:${progressPct}%"></div></div>
        ${renderAudioSwitch(state.autoSpeak !== false, true)}
        <span class="muted" style="font-weight:700;font-size:0.84rem;">${index + 1}/${lesson.exercises.length}</span>
      </div>

      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <span class="tag tag-blue">${exerciseTypeLabel(ex.type)}</span>
        <span class="tag">${lesson.icon} ${escapeHtml(lesson.title)}</span>
      </div>

      <div class="exercise-prompt">${escapeHtml(ex.promptPt)}</div>

      ${interactionHtml}
      ${feedbackHtml}

      <div class="player-footer">
        <button class="btn btn-secondary btn-sm" id="pl-back-grammar" type="button">📚 Ver guia</button>
        ${
          activePlayer.checked
            ? `<button class="btn btn-primary" id="pl-next" type="button">${index + 1 === lesson.exercises.length ? 'Concluir lição 🎉' : 'Próximo →'}</button>`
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
      const checkBtn = body.querySelector('#pl-check');
      if (checkBtn) checkBtn.disabled = !isExerciseReadyToCheck(ex);
    });
    textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !activePlayer.checked && isExerciseReadyToCheck(ex)) {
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
    triggerAutoSpeakOnce(`ex-done-${lesson.id}-${index}`, ex.answerEn, 0.96);
  } else if (ex.type === 'listening' || ex.type === 'speaking') {
    triggerAutoSpeakOnce(`ex-start-${lesson.id}-${index}`, ex.audioText || ex.targetPhrase, 0.96);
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
  return activePlayer.typedAnswer.trim().length > 0;
}

async function verifyCurrentExercise() {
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

  activePlayer.feedback = { isCorrect, score, issues, tutorComment };
  renderPlayer();
}

function advanceExercise() {
  if (!activePlayer) return;
  cleanupActiveAudio(false);
  const { lesson, index } = activePlayer;
  if (index + 1 >= lesson.exercises.length) {
    const accuracy = Math.round((activePlayer.correctCount / lesson.exercises.length) * 100);
    const earnedXp = Math.max(15, Math.round(lesson.xp * (0.6 + 0.4 * (accuracy / 100))));
    if (lesson.isPractice) {
      addXp(earnedXp, { grammar: 3, vocabulary: 3, listening: 3, speaking: 3 });
    } else {
      completeLesson(lesson.id, accuracy, earnedXp);
    }
    activePlayer.phase = 'summary';
    playSfx('complete', getState().autoSpeak !== false);
    activePlayer.showToast(`+${earnedXp} XP conquistados!`, 'ok');
    renderPlayer();
    return;
  }
  activePlayer.index += 1;
  activePlayer.selectedIndex = null;
  activePlayer.wordBankSelected = [];
  activePlayer.selectedBlank = '';
  activePlayer.typedAnswer = '';
  activePlayer.pronResult = null;
  activePlayer.feedbackPronResult = null;
  activePlayer.checked = false;
  activePlayer.feedback = null;
  activePlayer.savedVocab = {};
  activePlayer.autoSpokenKey = '';
  renderPlayer();
}
