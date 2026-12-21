/**
 * Estado global reativo e persistência do FluentIA.
 * Salva em localStorage + backup silencioso no servidor local (/api/progress).
 */

import { LEVELS, LESSONS, getAllVocabItems, getLessonsByLevel } from '../data/curriculum.js';
import { saveCloudProgress } from './supabaseClient.js?v=20261221d';

const STORAGE_PREFIX = 'fluentia_state_v2_';
const THEME_KEY = 'fluentia_theme_v2';
const GEMINI_SESSION_KEY = 'fluentia_gemini_session';
const GEMINI_LOCAL_KEY = 'fluentia_gemini_local_v1';

let activeUserId = null;

function storageKeyFor(userId) {
  return `${STORAGE_PREFIX}${userId || 'guest'}`;
}

function loadGeminiFromSession() {
  try {
    const rawSession = sessionStorage.getItem(GEMINI_SESSION_KEY);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      if (parsed?.apiKey) {
        return {
          apiKey: String(parsed.apiKey),
          model: String(parsed.model || 'gemini-4-hydrogen'),
          rememberInBrowser: parsed.rememberInBrowser !== false,
        };
      }
    }
    const rawLocal = localStorage.getItem(GEMINI_LOCAL_KEY);
    if (rawLocal) {
      const parsed = JSON.parse(rawLocal);
      if (parsed?.apiKey) {
        return {
          apiKey: String(parsed.apiKey),
          model: String(parsed.model || 'gemini-4-hydrogen'),
          rememberInBrowser: true,
        };
      }
    }
    return { apiKey: '', model: 'gemini-4-hydrogen', rememberInBrowser: true };
  } catch {
    return { apiKey: '', model: 'gemini-4-hydrogen', rememberInBrowser: true };
  }
}

function saveGeminiToSession(cfg) {
  try {
    if (!cfg?.apiKey) {
      sessionStorage.removeItem(GEMINI_SESSION_KEY);
      localStorage.removeItem(GEMINI_LOCAL_KEY);
      return;
    }
    const payload = JSON.stringify({
      apiKey: String(cfg.apiKey),
      model: String(cfg.model || 'gemini-4-hydrogen'),
      rememberInBrowser: cfg.rememberInBrowser !== false,
    });
    sessionStorage.setItem(GEMINI_SESSION_KEY, payload);
    if (cfg.rememberInBrowser !== false) {
      localStorage.setItem(GEMINI_LOCAL_KEY, payload);
    } else {
      localStorage.removeItem(GEMINI_LOCAL_KEY);
    }
  } catch {
    // ignore
  }
}

function stripGeminiConfig(obj) {
  const safe = { ...obj };
  delete safe.geminiConfig;
  return safe;
}

function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function saveThemePref(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
  } catch {
    // ignore
  }
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function buildInitialReviewDeck() {
  return getAllVocabItems()
    .slice(0, 12)
    .map((v) => ({
      ...v,
      box: 1,
      nextReview: Date.now(),
      mastered: false,
      reviews: 0,
    }));
}

export function createDefaultState() {
  return {
    userName: 'Estudante',
    activeLevel: 'iniciante',
    activeTutor: 'oddi',
    oddiIntensity: 'raiz',
    accent: 'en-US',
    autoSpeak: true,
    voiceEngine: 'auto',
    geminiVoice: 'Sulafat',
    kokoroVoice: 'af_heart',
    browserVoiceName: '',
    showChatTranslationByDefault: false,
    theme: getSavedTheme(),
    xp: 0,
    dailyXp: 0,
    dailyMinutes: 15,
    dailyGoal: 80,
    dailyDate: todayIso(),
    streak: 1,
    lastStudyDate: todayIso(),
    completedLessons: {},
    pronunciationScores: {},
    skills: {
      grammar: 28,
      vocabulary: 32,
      listening: 24,
      speaking: 20,
      pronunciation: 22,
    },
    reviewDeck: buildInitialReviewDeck(),
    mistakesLog: [],
    chatHistory: {},
    chatTurnsCount: 0,
    reviewedCardsCount: 0,
    placementResult: null,
    geminiConfig: {
      apiKey: '',
      model: 'gemini-4-hydrogen',
    },
  };
}

let state = createDefaultState();
const listeners = new Set();
let backupTimer = null;

function mergeWithDefaults(parsed) {
  const base = createDefaultState();
  const merged = {
    ...base,
    ...parsed,
    skills: { ...base.skills, ...(parsed?.skills || {}) },
    geminiConfig: { ...base.geminiConfig, ...(parsed?.geminiConfig || {}) },
    completedLessons: { ...(parsed?.completedLessons || {}) },
    pronunciationScores: { ...(parsed?.pronunciationScores || {}) },
    chatHistory: { ...(parsed?.chatHistory || {}) },
  };
  if (!Array.isArray(merged.reviewDeck) || merged.reviewDeck.length === 0) {
    merged.reviewDeck = buildInitialReviewDeck();
  }
  if (!Array.isArray(merged.mistakesLog)) {
    merged.mistakesLog = [];
  }
  // Resetar XP diário se virou o dia
  const today = todayIso();
  if (merged.dailyDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yIso = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    if (merged.lastStudyDate !== yIso && merged.lastStudyDate !== today) {
      merged.streak = 1;
    }
    merged.dailyXp = 0;
    merged.dailyDate = today;
  }
  return merged;
}

function loadLocalForUser(userId) {
  try {
    const raw = localStorage.getItem(storageKeyFor(userId));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function initUserSession(user, serverState = null) {
  activeUserId = user?.id || null;
  const localState = activeUserId ? loadLocalForUser(activeUserId) : null;

  // Preferir o estado com mais XP ou existente no servidor
  let chosen = null;
  if (serverState && localState) {
    chosen = (serverState.xp || 0) >= (localState.xp || 0) ? serverState : localState;
    if (!chosen.geminiConfig && localState.geminiConfig) {
      chosen = { ...chosen, geminiConfig: localState.geminiConfig };
    }
  } else {
    chosen = serverState || localState || null;
  }

  state = chosen ? mergeWithDefaults(chosen) : createDefaultState();
  if (user?.name && (!state.userName || state.userName === 'Estudante')) {
    state.userName = user.name;
  }
  state.theme = getSavedTheme();
  // Chave Gemini fica SOMENTE na sessão temporária da aba (nunca gravada em localStorage nem no servidor)
  state.geminiConfig = loadGeminiFromSession();

  try {
    if (activeUserId) {
      localStorage.setItem(storageKeyFor(activeUserId), JSON.stringify(stripGeminiConfig(state)));
    }
  } catch {
    // ignore
  }
  emit();
}

export function clearSessionState() {
  clearTimeout(backupTimer);
  activeUserId = null;
  saveGeminiToSession({ apiKey: '' });
  state = createDefaultState();
  emit();
}

function persist() {
  saveThemePref(state.theme);
  if (!activeUserId) return;

  const safe = stripGeminiConfig(state);
  try {
    localStorage.setItem(storageKeyFor(activeUserId), JSON.stringify(safe));
  } catch {
    // localStorage cheio ou bloqueado
  }

  // Backup silencioso na nuvem (Supabase RLS em GitHub Pages ou /api/progress local; nunca inclui chave Gemini)
  clearTimeout(backupTimer);
  backupTimer = setTimeout(() => {
    if (!activeUserId) return;
    saveCloudProgress(activeUserId, safe).catch(() => {});
  }, 400);
}

function emit() {
  for (const fn of listeners) fn(state);
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setDailyPlan(minutes, dailyXp) {
  state = {
    ...state,
    dailyMinutes: Number(minutes) || 15,
    dailyGoal: Number(dailyXp) || 80,
  };
  persist();
  emit();
}

export function updateSettings(patch) {
  state = { ...state, ...patch };
  persist();
  emit();
}

export function updateGeminiConfig(patch) {
  const nextCfg = { ...state.geminiConfig, ...patch };
  saveGeminiToSession(nextCfg);
  state = {
    ...state,
    geminiConfig: nextCfg,
  };
  emit();
}

export function addXp(amount, skillBoosts = {}) {
  const today = todayIso();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yIso = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  let nextStreak = state.streak;
  if (state.lastStudyDate === yIso) {
    nextStreak += 1;
  } else if (state.lastStudyDate !== today) {
    nextStreak = 1;
  }

  const nextSkills = { ...state.skills };
  for (const [k, delta] of Object.entries(skillBoosts)) {
    if (k in nextSkills) {
      nextSkills[k] = Math.min(100, Math.max(0, Math.round(nextSkills[k] + delta)));
    }
  }

  state = {
    ...state,
    xp: state.xp + amount,
    dailyXp: (state.dailyDate === today ? state.dailyXp : 0) + amount,
    dailyDate: today,
    lastStudyDate: today,
    streak: nextStreak,
    skills: nextSkills,
  };
  persist();
  emit();
}

export function completeLesson(lessonId, accuracy, earnedXp) {
  const prev = state.completedLessons[lessonId];
  state = {
    ...state,
    completedLessons: {
      ...state.completedLessons,
      [lessonId]: {
        bestAccuracy: Math.max(prev?.bestAccuracy || 0, accuracy),
        completions: (prev?.completions || 0) + 1,
        completedAt: Date.now(),
      },
    },
  };
  addXp(earnedXp, {
    grammar: 4,
    vocabulary: 4,
    listening: 3,
    speaking: 3,
  });
}

export function recordPronunciationScore(drillId, score) {
  const prev = state.pronunciationScores[drillId] || 0;
  const improved = score > prev;
  state = {
    ...state,
    pronunciationScores: {
      ...state.pronunciationScores,
      [drillId]: Math.max(prev, score),
    },
  };
  addXp(score >= 80 ? 15 : 8, {
    pronunciation: improved ? 5 : 2,
    speaking: 2,
  });
}

export function addVocabToDeck(item) {
  const key = String(item.term || '').toLowerCase();
  if (!key) return false;
  if (state.reviewDeck.some((v) => v.term.toLowerCase() === key)) return false;
  state = {
    ...state,
    reviewDeck: [
      {
        id: `v-${key.replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
        term: item.term,
        pt: item.pt,
        example: item.example || '',
        level: item.level || state.activeLevel,
        lessonTitle: item.lessonTitle || 'Salvo manualmente',
        box: 1,
        nextReview: Date.now(),
        mastered: false,
        reviews: 0,
      },
      ...state.reviewDeck,
    ],
  };
  persist();
  emit();
  return true;
}

export function reviewCard(cardId, quality) {
  // quality: 'again' | 'good' | 'easy'
  const deck = state.reviewDeck.map((c) => {
    if (c.id !== cardId) return c;
    const nextBox =
      quality === 'again' ? 1 : quality === 'good' ? Math.min(5, c.box + 1) : Math.min(5, c.box + 2);
    const delayHours = nextBox === 1 ? 0 : nextBox === 2 ? 12 : nextBox === 3 ? 48 : nextBox === 4 ? 120 : 240;
    return {
      ...c,
      box: nextBox,
      reviews: (c.reviews || 0) + 1,
      mastered: nextBox >= 4,
      nextReview: Date.now() + delayHours * 3600 * 1000,
    };
  });
  state = {
    ...state,
    reviewDeck: deck,
    reviewedCardsCount: (state.reviewedCardsCount || 0) + 1,
  };
  addXp(quality === 'again' ? 3 : 6, { vocabulary: 2 });
}

export function logMistake({ wrong, fix, explanationPt, translationPt = '', source = 'Lição' }) {
  const normWrong = String(wrong || '').trim().toLowerCase();
  if (!normWrong) return;
  const existing = state.mistakesLog.find((m) => m.wrong.toLowerCase() === normWrong && !m.resolved);
  if (existing) {
    existing.count = (existing.count || 1) + 1;
    existing.timestamp = Date.now();
    persist();
    emit();
    return;
  }
  state = {
    ...state,
    mistakesLog: [
      {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        wrong: String(wrong).trim(),
        fix: String(fix || '').trim(),
        explanationPt: String(explanationPt || '').trim(),
        translationPt: String(translationPt || '').trim(),
        source,
        resolved: false,
        count: 1,
        timestamp: Date.now(),
      },
      ...state.mistakesLog,
    ].slice(0, 80),
  };
  persist();
  emit();
}

export function resolveMistake(mistakeId) {
  state = {
    ...state,
    mistakesLog: state.mistakesLog.map((m) => (m.id === mistakeId ? { ...m, resolved: true } : m)),
  };
  addXp(10, { grammar: 3 });
}

export function appendChatTurn(scenarioId, turnMessages) {
  const prev = state.chatHistory[scenarioId] || [];
  state = {
    ...state,
    chatHistory: {
      ...state.chatHistory,
      [scenarioId]: [...prev, ...turnMessages].slice(-40),
    },
    chatTurnsCount: (state.chatTurnsCount || 0) + 1,
  };
  addXp(12, { speaking: 3, vocabulary: 2, grammar: 1 });
}

export function clearScenarioChat(scenarioId) {
  const next = { ...state.chatHistory };
  delete next[scenarioId];
  state = { ...state, chatHistory: next };
  persist();
  emit();
}

export function setPlacementResult(result) {
  state = {
    ...state,
    placementResult: result,
    activeLevel: result.recommendedLevel,
  };
  persist();
  emit();
}

export function getLevelProgress(levelId) {
  const lessons = getLessonsByLevel(levelId);
  const done = lessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
  const percent = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  return { done, total: lessons.length, percent };
}

export function getGlobalStats() {
  const totalLessons = LESSONS.length;
  const completedCount = Object.keys(state.completedLessons).length;
  const drillsCount = Object.keys(state.pronunciationScores).length;
  const avgPronunciation = drillsCount
    ? Math.round(
        Object.values(state.pronunciationScores).reduce((a, b) => a + b, 0) / drillsCount
      )
    : 0;
  const resolvedMistakes = state.mistakesLog.filter((m) => m.resolved).length;
  const openMistakes = state.mistakesLog.filter((m) => !m.resolved).length;
  const masteredVocab = state.reviewDeck.filter((c) => c.mastered).length;

  return {
    totalLessons,
    completedCount,
    drillsCount,
    avgPronunciation,
    resolvedMistakes,
    openMistakes,
    masteredVocab,
    totalVocab: state.reviewDeck.length,
  };
}

export function getBadges() {
  const stats = getGlobalStats();
  return [
    {
      id: 'first-lesson',
      icon: '🎯',
      title: 'Primeiro Passo',
      desc: 'Concluiu sua 1ª lição na trilha.',
      unlocked: stats.completedCount >= 1,
    },
    {
      id: 'daily-goal',
      icon: '⚡',
      title: 'Meta Batida',
      desc: 'Alcançou a meta diária de XP.',
      unlocked: state.dailyXp >= state.dailyGoal,
    },
    {
      id: 'chat-brave',
      icon: '🔥',
      title: 'Encarou o Oddi',
      desc: 'Trocou mensagens na Conversação IA.',
      unlocked: (state.chatTurnsCount || 0) >= 1,
    },
    {
      id: 'elsa-star',
      icon: '🎙️',
      title: 'Voz Afiada',
      desc: 'Marcou 80%+ em um treino de pronúncia.',
      unlocked: Object.values(state.pronunciationScores).some((s) => s >= 80),
    },
    {
      id: 'mistake-hunter',
      icon: '🛠️',
      title: 'Caçador de Erros',
      desc: 'Corrigiu um erro na Revisão Inteligente.',
      unlocked: stats.resolvedMistakes >= 1,
    },
    {
      id: 'polyglot-path',
      icon: '👑',
      title: 'Nível Completo',
      desc: 'Completou 100% de um dos 5 níveis.',
      unlocked: LEVELS.some((l) => getLevelProgress(l.id).percent === 100),
    },
  ];
}

export function exportProgressJson() {
  const safe = { ...state };
  delete safe.geminiConfig;
  return JSON.stringify(safe, null, 2);
}

export function resetAllProgress() {
  const keepTheme = state.theme;
  const keepGemini = state.geminiConfig;
  state = {
    ...createDefaultState(),
    theme: keepTheme,
    geminiConfig: keepGemini,
  };
  persist();
  emit();
}
