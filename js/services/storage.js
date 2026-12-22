/**
 * Estado global reativo e persistência do FluentIA.
 * Salva em localStorage + backup silencioso no servidor local (/api/progress).
 */

import {
  getLevels,
  getLessonById,
  getLessons,
  getAllVocabItems,
  getLessonsByLevel,
} from '../data/curriculum.js?v=20261222m';
import { fixMojibakeText, fixMojibakeDeep, sanitizeChatHistory } from '../utils/textFix.js?v=20261222m';
import { saveCloudProgress } from './supabaseClient.js?v=20261222m';
import { getCurrentWeekKey, getLeagueMeta, getNextLeagueId } from './socialService.js?v=20261222m';
import { scheduleReview, getReviewQueue } from './learningEngine.js?v=20261222m';

const STORAGE_PREFIX = 'fluentia_state_v2_';
const THEME_KEY = 'fluentia_theme_v4_preview';
const THEME_GREY_KEY = 'fluentia_theme_v6_grey';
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
    // Visual cinza claro (v20261222o): na primeira abertura desta versão
    // o claro vale para todo mundo, mesmo com escuro salvo no aparelho.
    // A migração roda aqui, antes da criação do estado, para nenhum
    // perfil/sessão reaplicar o escuro depois. Depois, o toggle manda.
    if (localStorage.getItem(THEME_GREY_KEY) !== '1') {
      localStorage.setItem(THEME_GREY_KEY, '1');
      localStorage.setItem(THEME_KEY, 'light');
      localStorage.setItem('fluentia_theme_v5_preview', '1');
      return 'light';
    }
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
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

function buildInitialReviewDeck(lang = 'en') {
  return getAllVocabItems(lang)
    .slice(0, 12)
    .map((v) => ({
      ...v,
      lang,
      box: 1,
      srsStep: 0,
      intervalDays: 1,
      nextReview: Date.now(),
      dueAt: Date.now(),
      mastered: false,
      reviews: 0,
    }));
}

function generateBuddyCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `FLU-${out}`;
}


export { fixMojibakeText, fixMojibakeDeep, sanitizeChatHistory };

export function countChatUserMessages(s) {
  return Object.values(s?.chatHistory || {}).reduce(
    (total, messages) => total + (Array.isArray(messages) ? messages.filter((m) => m?.role === 'user').length : 0),
    0
  );
}

export function isExplorationLevel(levelId, s = state) {
  return Boolean(levelId && s?.trackLevel && levelId !== s.trackLevel);
}

export function createDefaultState() {
  return {
    userName: 'Estudante',
    region: 'Brasil',
    studyFocus: 'trabalho',
    studyDaysPerWeek: 5,
    activeLanguage: 'en',
    activeLevel: 'iniciante',
    trackLevel: 'iniciante',
    explorationCompletions: {},
    activeTutor: 'maya',
    tutorStyleChosen: false,
    oddiIntensity: 'raiz',
    accent: 'en-US',
    accentByLang: { en: 'en-US', es: 'es-ES' },
    autoSpeak: true,
    voiceEngine: 'studio',
    studioVoice: 'female',
    geminiVoice: 'Sulafat',
    kokoroVoice: 'af_heart',
    browserVoiceName: '',
    onboardingDone: false,
    showChatTranslationByDefault: false,
    theme: getSavedTheme(),
    xp: 0,
    weeklyXp: 0,
    weekKey: getCurrentWeekKey(),
    league: 'bronze',
    claimedLeagueWeek: '',
    streakFreezes: 1,
    xpBoostUntil: 0,
    buddyCode: generateBuddyCode(),
    buddyPartner: null,
    buddyRewardWeek: '',
    completedPills: {},
    dailyPillDate: '',
    customScenarios: [],
    localForumPosts: [],
    localForumLikes: {},
    dailyXp: 0,
    dailyMinutes: 15,
    dailyGoal: 80,
    dailyDate: todayIso(),
    dailyStats: {
      date: todayIso(),
      lessons: 0,
      pronDrills: 0,
      reviews: 0,
      chatTurns: 0,
      practiceXpCount: 0,
      chatXpCount: 0,
      flashcardXpCount: 0,
      pronXpCount: 0,
      claimedChest: false,
    },
    streak: 1,
    lastStudyDate: todayIso(),
    completedLessons: {},
    inProgressLessons: {},
    pronunciationScores: {},
    skills: {
      grammar: 0,
      vocabulary: 0,
      listening: 0,
      speaking: 0,
      pronunciation: 0,
    },
    reviewDeck: buildInitialReviewDeck('en'),
    mistakesLog: [],
    chatHistory: {},
    chatTurnsCount: 0,
    reviewedCardsCount: 0,
    placementResult: null,
    exitExamResults: {},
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
    activeLanguage: parsed?.activeLanguage === 'es' ? 'es' : 'en',
    accentByLang: { ...base.accentByLang, ...(parsed?.accentByLang || {}) },
    skills: { ...base.skills, ...(parsed?.skills || {}) },
    geminiConfig: { ...base.geminiConfig, ...(parsed?.geminiConfig || {}) },
    completedLessons: { ...(parsed?.completedLessons || {}) },
    inProgressLessons: { ...(parsed?.inProgressLessons || {}) },
    pronunciationScores: { ...(parsed?.pronunciationScores || {}) },
    chatHistory: sanitizeChatHistory(parsed?.chatHistory || {}),
    explorationCompletions: { ...(parsed?.explorationCompletions || {}) },
    exitExamResults: { ...(parsed?.exitExamResults || {}) },
  };
  if (merged.activeLanguage === 'es' && !String(merged.accent || '').startsWith('es')) {
    merged.accent = merged.accentByLang.es || 'es-ES';
  } else if (merged.activeLanguage === 'en' && !String(merged.accent || '').startsWith('en')) {
    merged.accent = merged.accentByLang.en || 'en-US';
  }
  if (!Array.isArray(merged.reviewDeck) || merged.reviewDeck.length === 0) {
    merged.reviewDeck = buildInitialReviewDeck(merged.activeLanguage);
  }
  merged.reviewDeck = merged.reviewDeck.map((card) => ({
    ...card,
    srsStep: Number.isFinite(Number(card.srsStep)) ? Number(card.srsStep) : Math.max(0, (Number(card.box) || 1) - 1),
    dueAt: Number(card.dueAt ?? card.nextReview) || Date.now(),
    nextReview: Number(card.nextReview ?? card.dueAt) || Date.now(),
  }));
  if (!Array.isArray(merged.mistakesLog)) {
    merged.mistakesLog = [];
  }
  if ((merged.xp || 0) > 0 || Object.keys(merged.completedLessons || {}).length > 0) {
    merged.onboardingDone = true;
    merged.tutorStyleChosen = true;
  }
  if (!merged.trackLevel) {
    merged.trackLevel = merged.placementResult?.recommendedLevel || merged.activeLevel || 'iniciante';
  }
  merged.mistakesLog = fixMojibakeDeep(merged.mistakesLog || []);
  merged.customScenarios = fixMojibakeDeep(merged.customScenarios || []);
  merged.localForumPosts = fixMojibakeDeep(merged.localForumPosts || []);
  merged.studioVoice = merged.studioVoice === 'male' ? 'male' : 'female';
  if (!merged.buddyCode || !/^FLU-[A-Z0-9]{4,10}$/.test(String(merged.buddyCode))) {
    merged.buddyCode = generateBuddyCode();
  }
  if (!Array.isArray(merged.customScenarios)) merged.customScenarios = [];
  if (!Array.isArray(merged.localForumPosts)) merged.localForumPosts = [];
  merged.completedPills = { ...(merged.completedPills || {}) };
  merged.localForumLikes = { ...(merged.localForumLikes || {}) };

  // Rotação semanal de liga
  const thisWeek = getCurrentWeekKey();
  if (merged.weekKey !== thisWeek) {
    const prevLeague = getLeagueMeta(merged.league);
    if ((merged.weeklyXp || 0) >= prevLeague.minPromoXp) {
      merged.league = getNextLeagueId(merged.league);
    }
    merged.weeklyXp = 0;
    merged.weekKey = thisWeek;
  }

  // Resetar XP diário se virou o dia (com proteção de escudo/streakFreeze!)
  const today = todayIso();
  if (!merged.dailyStats || merged.dailyStats.date !== today) {
    merged.dailyStats = {
      date: today,
      lessons: 0,
      pronDrills: 0,
      reviews: 0,
      chatTurns: 0,
      practiceXpCount: 0,
      chatXpCount: 0,
      flashcardXpCount: 0,
      pronXpCount: 0,
      claimedChest: false,
    };
  } else {
    merged.dailyStats = {
      date: today,
      lessons: Math.max(0, Number(merged.dailyStats.lessons) || 0),
      pronDrills: Math.max(0, Number(merged.dailyStats.pronDrills) || 0),
      reviews: Math.max(0, Number(merged.dailyStats.reviews) || 0),
      chatTurns: Math.max(0, Number(merged.dailyStats.chatTurns) || 0),
      practiceXpCount: Math.max(0, Number(merged.dailyStats.practiceXpCount) || 0),
      chatXpCount: Math.max(0, Number(merged.dailyStats.chatXpCount) || 0),
      flashcardXpCount: Math.max(0, Number(merged.dailyStats.flashcardXpCount) || 0),
      pronXpCount: Math.max(0, Number(merged.dailyStats.pronXpCount) || 0),
      claimedChest: Boolean(merged.dailyStats.claimedChest),
    };
  }
  if (merged.dailyDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yIso = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    if (merged.lastStudyDate !== yIso && merged.lastStudyDate !== today) {
      if ((merged.streakFreezes || 0) > 0 && (merged.streak || 1) > 1) {
        merged.streakFreezes = Math.max(0, (merged.streakFreezes || 0) - 1);
        merged.lastStudyDate = yIso;
      } else {
        merged.streak = 1;
      }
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

export function hasMeaningfulProgress(st) {
  if (!st || typeof st !== 'object') return false;
  return (
    (Number(st.xp) || 0) > 0 ||
    Object.keys(st.completedLessons || {}).length > 0 ||
    Object.keys(st.inProgressLessons || {}).length > 0 ||
    Object.keys(st.pronunciationScores || {}).length > 0 ||
    (Array.isArray(st.mistakesLog) && st.mistakesLog.length > 0) ||
    (Number(st.reviewedCardsCount) || 0) > 0 ||
    (Number(st.chatTurnsCount) || 0) > 0
  );
}

export function getGuestLocalState() {
  return loadLocalForUser('guest_local');
}

export function clearGuestLocalState() {
  try {
    localStorage.removeItem(storageKeyFor('guest_local'));
  } catch {
    // ignore
  }
}

export function clearSandboxState() {
  try {
    localStorage.removeItem(storageKeyFor('sandbox_local'));
  } catch {
    // ignore
  }
}

export function initUserSession(user, serverState = null, { migrateGuest = false } = {}) {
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

  let migratedFromGuest = false;
  if (activeUserId && activeUserId !== 'guest_local') {
    const hasAccountProgress = hasMeaningfulProgress(chosen);
    const guestState = getGuestLocalState();
    if (guestState && hasMeaningfulProgress(guestState) && (migrateGuest || !hasAccountProgress)) {
      if (!hasAccountProgress) {
        chosen = {
          ...guestState,
          userName: user?.name || guestState.userName || 'Estudante',
        };
      } else if (migrateGuest) {
        const account = chosen || {};
        chosen = {
          ...guestState,
          ...account,
          userName: user?.name || account.userName || guestState.userName || 'Estudante',
          xp: Math.max(Number(account.xp) || 0, Number(guestState.xp) || 0),
          weeklyXp: Math.max(Number(account.weeklyXp) || 0, Number(guestState.weeklyXp) || 0),
          dailyXp: Math.max(Number(account.dailyXp) || 0, Number(guestState.dailyXp) || 0),
          completedLessons: { ...(guestState.completedLessons || {}), ...(account.completedLessons || {}) },
          inProgressLessons: { ...(guestState.inProgressLessons || {}), ...(account.inProgressLessons || {}) },
          explorationCompletions: { ...(guestState.explorationCompletions || {}), ...(account.explorationCompletions || {}) },
          pronunciationScores: { ...(guestState.pronunciationScores || {}), ...(account.pronunciationScores || {}) },
          chatHistory: { ...(guestState.chatHistory || {}), ...(account.chatHistory || {}) },
          chatTurnsCount: Math.max(Number(account.chatTurnsCount) || 0, Number(guestState.chatTurnsCount) || 0),
          reviewedCardsCount: Math.max(Number(account.reviewedCardsCount) || 0, Number(guestState.reviewedCardsCount) || 0),
          mistakesLog: [...(account.mistakesLog || []), ...(guestState.mistakesLog || [])],
          reviewDeck: (() => {
            const mergedDeck = [];
            const seenCards = new Set();
            for (const card of [...(account.reviewDeck || []), ...(guestState.reviewDeck || [])]) {
              const key = card.id || `${card.lang || 'en'}:${String(card.term || '').toLowerCase()}`;
              if (seenCards.has(key)) continue;
              seenCards.add(key);
              mergedDeck.push(card);
            }
            return mergedDeck;
          })(),
          exitExamResults: { ...(guestState.exitExamResults || {}), ...(account.exitExamResults || {}) },
        };
      }
      migratedFromGuest = Boolean(chosen);
    }
  }

  state = chosen ? mergeWithDefaults(chosen) : createDefaultState();
  if (user?.name && (!state.userName || state.userName === 'Estudante' || state.userName === 'Visitante')) {
    state.userName = user.name;
  }
  state.theme = getSavedTheme();
  // Chave Gemini fica SOMENTE na sessão/localStorage do navegador (nunca gravada no servidor)
  state.geminiConfig = loadGeminiFromSession();
  // Migra engines legados lentos ('kokoro'/'auto') para áudios do curso (0ms, sem download)
  if (state.voiceEngine === 'kokoro' || state.voiceEngine === 'auto') {
    state.voiceEngine = 'studio';
  }

  const safe = stripGeminiConfig(state);
  try {
    if (activeUserId) {
      localStorage.setItem(storageKeyFor(activeUserId), JSON.stringify(safe));
    }
  } catch {
    // ignore
  }
  if (migratedFromGuest && activeUserId && activeUserId !== 'guest_local') {
    clearGuestLocalState();
    saveCloudProgress(activeUserId, safe).catch(() => {});
  }
  emit();
  return { migrated: migratedFromGuest };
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

export function setActiveLanguage(lang) {
  const nextLang = lang === 'es' ? 'es' : 'en';
  const accentByLang = { ...(state.accentByLang || { en: 'en-US', es: 'es-ES' }) };
  const curLang = state.activeLanguage || 'en';
  if (state.accent) accentByLang[curLang] = state.accent;
  const nextAccent =
    nextLang === 'es'
      ? (accentByLang.es && accentByLang.es.startsWith('es') ? accentByLang.es : 'es-ES')
      : (accentByLang.en && accentByLang.en.startsWith('en') ? accentByLang.en : 'en-US');

  let reviewDeck = state.reviewDeck || [];
  const hasDeckForLang = reviewDeck.some((c) => (c.lang || 'en') === nextLang);
  if (!hasDeckForLang) {
    reviewDeck = [...reviewDeck, ...buildInitialReviewDeck(nextLang)];
  }

  state = {
    ...state,
    activeLanguage: nextLang,
    accent: nextAccent,
    accentByLang,
    reviewDeck,
  };
  persist();
  emit();
}

export function updateSettings(patch) {
  const nextPatch = { ...patch };
  if (nextPatch.accent) {
    const lang = String(nextPatch.accent).startsWith('es') ? 'es' : 'en';
    nextPatch.accentByLang = {
      ...(state.accentByLang || { en: 'en-US', es: 'es-ES' }),
      [lang]: nextPatch.accent,
    };
  }
  state = { ...state, ...nextPatch };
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
  const thisWeek = getCurrentWeekKey();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yIso = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  const boosted = Date.now() < (state.xpBoostUntil || 0);
  const earned = Math.max(0, Math.round(amount * (boosted ? 2 : 1)));

  let nextStreak = state.streak;
  let nextFreezes = state.streakFreezes ?? 0;
  if (state.lastStudyDate === yIso) {
    nextStreak += 1;
  } else if (state.lastStudyDate !== today) {
    if (nextFreezes > 0 && nextStreak > 1) {
      nextFreezes -= 1;
    } else {
      nextStreak = 1;
    }
  }

  let nextLeague = state.league || 'bronze';
  let nextWeeklyXp = state.weekKey === thisWeek ? (state.weeklyXp || 0) : 0;
  if (state.weekKey !== thisWeek) {
    const prevLeague = getLeagueMeta(nextLeague);
    if ((state.weeklyXp || 0) >= prevLeague.minPromoXp) {
      nextLeague = getNextLeagueId(nextLeague);
    }
  }
  nextWeeklyXp += earned;

  const nextSkills = { ...state.skills };
  for (const [k, delta] of Object.entries(skillBoosts)) {
    if (k in nextSkills) {
      nextSkills[k] = Math.min(100, Math.max(0, Math.round(nextSkills[k] + delta)));
    }
  }

  state = {
    ...state,
    xp: state.xp + earned,
    weeklyXp: nextWeeklyXp,
    weekKey: thisWeek,
    league: nextLeague,
    streakFreezes: nextFreezes,
    dailyXp: (state.dailyDate === today ? state.dailyXp : 0) + earned,
    dailyDate: today,
    lastStudyDate: today,
    streak: nextStreak,
    skills: nextSkills,
  };
  persist();
  emit();
  return earned;
}

export function setCustomGoals({ dailyMinutes, dailyGoal, studyFocus, studyDaysPerWeek, region }) {
  state = {
    ...state,
    ...(dailyMinutes ? { dailyMinutes: Number(dailyMinutes) } : {}),
    ...(dailyGoal ? { dailyGoal: Math.min(300, Math.max(20, Number(dailyGoal))) } : {}),
    ...(studyFocus ? { studyFocus } : {}),
    ...(studyDaysPerWeek ? { studyDaysPerWeek: Math.min(7, Math.max(1, Number(studyDaysPerWeek))) } : {}),
    ...(region ? { region } : {}),
  };
  persist();
  emit();
}

export function claimWeeklyLeagueReward() {
  const thisWeek = getCurrentWeekKey();
  const meta = getLeagueMeta(state.league);
  if (state.claimedLeagueWeek === thisWeek) return { ok: false, error: 'Prêmio desta semana já resgatado!' };
  if ((state.weeklyXp || 0) < meta.minPromoXp) {
    return { ok: false, error: `Acumule pelo menos ${meta.minPromoXp} XP esta semana para resgatar.` };
  }
  const reward = meta.rewardXp;
  state = {
    ...state,
    claimedLeagueWeek: thisWeek,
    league: getNextLeagueId(state.league),
  };
  addXp(reward);
  return { ok: true, reward, nextLeague: state.league };
}

export function buyShopItem(itemId) {
  if (itemId === 'streak-freeze') {
    const cost = 120;
    if ((state.xp || 0) < cost) return { ok: false, error: `Você precisa de ${cost} XP (saldo: ${state.xp || 0} XP).` };
    if ((state.streakFreezes || 0) >= 3) return { ok: false, error: 'Limite máximo de 3 escudos atingido!' };
    state = { ...state, xp: state.xp - cost, streakFreezes: (state.streakFreezes || 0) + 1 };
    persist();
    emit();
    return { ok: true, message: 'Escudo Congelar Ofensiva adicionado!' };
  }
  if (itemId === 'xp-boost') {
    const cost = 100;
    if ((state.xp || 0) < cost) return { ok: false, error: `Você precisa de ${cost} XP (saldo: ${state.xp || 0} XP).` };
    const base = Math.max(Date.now(), state.xpBoostUntil || 0);
    state = { ...state, xp: state.xp - cost, xpBoostUntil: base + 15 * 60 * 1000 };
    persist();
    emit();
    return { ok: true, message: 'Boost 2x XP ativado por 15 minutos!' };
  }
  return { ok: false, error: 'Item inválido.' };
}

export function completeAudioPill(pillId, score = 100) {
  const today = todayIso();
  const prev = state.completedPills?.[pillId];
  state = {
    ...state,
    dailyPillDate: today,
    completedPills: {
      ...(state.completedPills || {}),
      [pillId]: { at: Date.now(), score: Math.max(prev?.score || 0, score) },
    },
  };
  if (prev || score < 50) {
    persist();
    emit();
    return 0;
  }
  return addXp(20, { listening: 3, vocabulary: 2 });
}

export function saveCustomScenario(scenario) {
  const list = Array.isArray(state.customScenarios) ? state.customScenarios : [];
  state = {
    ...state,
    customScenarios: [scenario, ...list.filter((s) => s.id !== scenario.id)].slice(0, 12),
  };
  persist();
  emit();
}

export function deleteCustomScenario(id) {
  state = {
    ...state,
    customScenarios: (state.customScenarios || []).filter((s) => s.id !== id),
  };
  persist();
  emit();
}

export function setBuddyPartner(partnerObj) {
  state = { ...state, buddyPartner: partnerObj || null };
  persist();
  emit();
}

export function claimBuddyWeeklyBonus() {
  const thisWeek = getCurrentWeekKey();
  if (state.buddyRewardWeek === thisWeek) return { ok: false, error: 'Bônus de dupla já resgatado nesta semana!' };
  const combined = (state.weeklyXp || 0) + (state.buddyPartner?.weeklyXp || 0);
  if (!state.buddyPartner || combined < 400) {
    return { ok: false, error: `Meta da dupla: 400 XP juntos (atual: ${combined} XP).` };
  }
  state = { ...state, buddyRewardWeek: thisWeek };
  const earned = addXp(100);
  return { ok: true, reward: earned };
}

export function saveLocalForumPost(post) {
  state = {
    ...state,
    localForumPosts: [post, ...(state.localForumPosts || [])].slice(0, 30),
  };
  persist();
  emit();
}

export function toggleForumLike(postId) {
  const likes = { ...(state.localForumLikes || {}) };
  likes[postId] = !likes[postId];
  state = { ...state, localForumLikes: likes };
  persist();
  emit();
  return Boolean(likes[postId]);
}

function ensureTodayStats(s) {
  const today = todayIso();
  if (!s.dailyStats || s.dailyStats.date !== today) {
    return {
      date: today,
      lessons: 0,
      pronDrills: 0,
      reviews: 0,
      chatTurns: 0,
      practiceXpCount: 0,
      chatXpCount: 0,
      flashcardXpCount: 0,
      pronXpCount: 0,
      claimedChest: false,
    };
  }
  return {
    date: today,
    lessons: Math.max(0, Number(s.dailyStats.lessons) || 0),
    pronDrills: Math.max(0, Number(s.dailyStats.pronDrills) || 0),
    reviews: Math.max(0, Number(s.dailyStats.reviews) || 0),
    chatTurns: Math.max(0, Number(s.dailyStats.chatTurns) || 0),
    practiceXpCount: Math.max(0, Number(s.dailyStats.practiceXpCount) || 0),
    chatXpCount: Math.max(0, Number(s.dailyStats.chatXpCount) || 0),
    flashcardXpCount: Math.max(0, Number(s.dailyStats.flashcardXpCount) || 0),
    pronXpCount: Math.max(0, Number(s.dailyStats.pronXpCount) || 0),
    claimedChest: Boolean(s.dailyStats.claimedChest),
  };
}

function bumpDailyStat(field, delta = 1) {
  const ds = ensureTodayStats(state);
  ds[field] = Math.max(0, (ds[field] || 0) + delta);
  state = { ...state, dailyStats: ds };
}

export function recordDailyActivity(field, delta = 1) {
  if (!['lessons', 'pronDrills', 'reviews', 'chatTurns'].includes(field)) return;
  bumpDailyStat(field, delta);
  persist();
  emit();
}

export function getOpenMistakes(lang = state.activeLanguage || 'en', s = state) {
  return (s.mistakesLog || []).filter((m) => !m.resolved && (m.lang || 'en') === lang);
}

export function getOpenMistakesCount(lang = state.activeLanguage || 'en', s = state) {
  return getOpenMistakes(lang, s).length;
}

export function getDailyMissions(s = state) {
  const ds = ensureTodayStats(s);
  const items = [
    {
      id: 'mission-lesson',
      icon: 'book',
      title: 'Conclua 1 lição',
      current: Math.min(1, ds.lessons || 0),
      target: 1,
      done: (ds.lessons || 0) >= 1,
      actionTab: 'trail',
    },
    {
      id: 'mission-pron',
      icon: 'mic',
      title: '2 treinos de pronúncia (voz)',
      desc: 'Conta só treino falado no microfone. Comparar texto digitado é escrita e não conta nesta missão.',
      current: Math.min(2, ds.pronDrills || 0),
      target: 2,
      done: (ds.pronDrills || 0) >= 2,
      actionTab: 'pronunciation',
    },
    {
      id: 'mission-practice',
      icon: 'repeat',
      title: '3 revisões ou erros corrigidos',
      current: Math.min(3, ds.reviews || 0),
      target: 3,
      done: (ds.reviews || 0) >= 3,
      actionTab: 'review',
    },
  ];
  const completedCount = items.filter((m) => m.done).length;
  const allDone = completedCount === items.length;
  return {
    items,
    completedCount,
    total: items.length,
    allDone,
    claimed: Boolean(ds.claimedChest),
    chestReward: 40,
  };
}

export function saveLessonProgress(lessonId, progressObj) {
  if (!lessonId || !progressObj) return;
  state = {
    ...state,
    inProgressLessons: {
      ...(state.inProgressLessons || {}),
      [lessonId]: {
        phase: progressObj.phase || 'exercise',
        index: Math.max(0, Number(progressObj.index) || 0),
        correctCount: Math.max(0, Number(progressObj.correctCount) || 0),
        mistakeCount: Math.max(0, Number(progressObj.mistakeCount) || 0),
        updatedAt: Date.now(),
      },
    },
  };
  persist();
  emit();
}

export function getSavedLessonProgress(lessonId) {
  return state.inProgressLessons?.[lessonId] || null;
}

export function clearLessonProgress(lessonId) {
  if (!lessonId || !state.inProgressLessons?.[lessonId]) return;
  const next = { ...(state.inProgressLessons || {}) };
  delete next[lessonId];
  state = { ...state, inProgressLessons: next };
  persist();
  emit();
}

export function completePracticeSession(accuracy, { countsForProgress = true } = {}) {
  if (!countsForProgress || accuracy < 60) return 0;
  const ds = ensureTodayStats(state);
  if ((ds.practiceXpCount || 0) >= 2) {
    return 0;
  }
  bumpDailyStat('practiceXpCount', 1);
  return addXp(15, { grammar: 1, vocabulary: 1 });
}

export function claimDailyMissionChest() {
  const status = getDailyMissions(state);
  if (status.claimed) return { ok: false, error: 'Bônus diário já resgatado hoje.' };
  if (!status.allDone) return { ok: false, error: 'Complete as 3 missões de hoje para resgatar.' };
  const ds = ensureTodayStats(state);
  ds.claimedChest = true;
  state = { ...state, dailyStats: ds };
  const reward = addXp(status.chestReward, { grammar: 1, vocabulary: 1, speaking: 1, pronunciation: 1 });
  return { ok: true, reward };
}

export function completeLesson(lessonId, accuracy, earnedXp, { countsForProgress = null } = {}) {
  const nextInProg = { ...(state.inProgressLessons || {}) };
  delete nextInProg[lessonId];
  const prev = state.completedLessons[lessonId];
  const isFirstCompletion = !prev || (prev.completions || 0) === 0;
  const lesson = getLessonById(lessonId);
  const counts = countsForProgress ?? !isExplorationLevel(lesson?.level, state);
  if (!counts) {
    state = {
      ...state,
      inProgressLessons: nextInProg,
      explorationCompletions: {
        ...(state.explorationCompletions || {}),
        [lessonId]: {
          bestAccuracy: Math.max(state.explorationCompletions?.[lessonId]?.bestAccuracy || 0, accuracy),
          completions: (state.explorationCompletions?.[lessonId]?.completions || 0) + 1,
          completedAt: Date.now(),
          level: lesson?.level || state.activeLevel,
        },
      },
    };
    persist();
    emit();
    return 0;
  }

  if (accuracy < 60 && isFirstCompletion) {
    state = { ...state, inProgressLessons: nextInProg };
    persist();
    emit();
    return 0;
  }

  state = {
    ...state,
    inProgressLessons: nextInProg,
    completedLessons: {
      ...state.completedLessons,
      [lessonId]: {
        bestAccuracy: Math.max(prev?.bestAccuracy || 0, accuracy),
        completions: (prev?.completions || 0) + 1,
        completedAt: Date.now(),
      },
    },
  };

  if (!isFirstCompletion) {
    // Repetir a mesma lição atualiza recorde, mas não farma XP infinito
    persist();
    emit();
    return 0;
  }

  bumpDailyStat('lessons', 1);
  return addXp(Math.max(15, earnedXp), {
    grammar: 3,
    vocabulary: 3,
    listening: 2,
    speaking: 2,
  });
}

export function recordPronunciationScore(drillId, score, { countsForProgress = true } = {}) {
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const prev = state.pronunciationScores[drillId] || 0;
  const improvedEnough = safeScore >= 70 && (prev < 70 || safeScore >= prev + 10);
  if (countsForProgress) bumpDailyStat('pronDrills', 1);
  state = {
    ...state,
    pronunciationScores: {
      ...state.pronunciationScores,
      [drillId]: Math.max(prev, safeScore),
    },
  };

  const ds = ensureTodayStats(state);
  if (countsForProgress && improvedEnough && (ds.pronXpCount || 0) < 2) {
    bumpDailyStat('pronXpCount', 1);
    return addXp(10, {
      pronunciation: 3,
      speaking: 2,
    });
  }
  persist();
  emit();
  return 0;
}

export function addVocabToDeck(item) {
  const key = String(item.term || '').toLowerCase();
  const itemLang = item.lang || state.activeLanguage || 'en';
  if (!key) return false;
  if (state.reviewDeck.some((v) => v.term.toLowerCase() === key && (v.lang || 'en') === itemLang)) return false;
  state = {
    ...state,
    reviewDeck: [
      {
        id: `v-${itemLang}-${key.replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
        term: item.term,
        pt: item.pt,
        example: item.example || '',
        level: item.level || state.activeLevel,
        lessonTitle: item.lessonTitle || 'Salvo manualmente',
        lang: itemLang,
        band: item.band || null,
        box: 1,
        srsStep: 0,
        intervalDays: 1,
        nextReview: Date.now(),
        dueAt: Date.now(),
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
  const target = state.reviewDeck.find((c) => c.id === cardId);
  if (!target) return 0;
  const wasDue = (target.dueAt ?? target.nextReview ?? 0) <= Date.now();
  const deck = state.reviewDeck.map((c) => {
    if (c.id !== cardId) return c;
    // Agenda espaçada 1/3/7/14/30 dias conforme acerto/erro.
    const scheduled = scheduleReview(c, quality, Date.now());
    return {
      ...c,
      ...scheduled,
      reviews: (c.reviews || 0) + 1,
    };
  });
  bumpDailyStat('reviews', 1);
  state = {
    ...state,
    reviewDeck: deck,
    reviewedCardsCount: (state.reviewedCardsCount || 0) + 1,
  };
  const ds = ensureTodayStats(state);
  if (quality !== 'again' && wasDue && (ds.flashcardXpCount || 0) < 8) {
    bumpDailyStat('flashcardXpCount', 1);
    return addXp(3, { vocabulary: 1 });
  }
  persist();
  emit();
  return 0;
}

export function getReviewQueueForLang(lang = state.activeLanguage || 'en', s = state, now = Date.now()) {
  return getReviewQueue(s.reviewDeck || [], { lang, now });
}

export function recordExitExamResult(bandId, report, { lang = state.activeLanguage || 'en' } = {}) {
  if (!bandId || !report) return null;
  const key = `${lang}:${bandId}`;
  const prev = state.exitExamResults?.[key] || null;
  const entry = {
    bandId,
    lang,
    attempts: (prev?.attempts || 0) + 1,
    lastPercent: report.percent,
    bestPercent: Math.max(prev?.bestPercent || 0, report.percent || 0),
    passed: Boolean(prev?.passed || report.passed),
    passPercent: report.passPercent || 70,
    weakSkills: report.weakSkills || [],
    reinforcement: report.reinforcement || [],
    lastAttemptAt: Date.now(),
    passedAt: report.passed ? Date.now() : prev?.passedAt || null,
  };
  state = {
    ...state,
    exitExamResults: { ...(state.exitExamResults || {}), [key]: entry },
  };
  persist();
  emit();
  return entry;
}

export function getExitExamResult(bandId, lang = state.activeLanguage || 'en', s = state) {
  return s.exitExamResults?.[`${lang}:${bandId}`] || null;
}

export function logMistake({ wrong, fix, explanationPt, translationPt = '', source = 'Lição', lang = null }) {
  const normWrong = String(wrong || '').trim().toLowerCase();
  const itemLang = lang || state.activeLanguage || 'en';
  if (!normWrong) return;
  const existing = state.mistakesLog.find(
    (m) => m.wrong.toLowerCase() === normWrong && (m.lang || 'en') === itemLang && !m.resolved
  );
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
        lang: itemLang,
        resolved: false,
        count: 1,
        timestamp: Date.now(),
      },
      ...state.mistakesLog,
    ].slice(0, 120),
  };
  persist();
  emit();
}

export function resolveMistake(mistakeId) {
  const existing = (state.mistakesLog || []).find((m) => m.id === mistakeId);
  if (!existing || existing.resolved) return 0;
  bumpDailyStat('reviews', 1);
  state = {
    ...state,
    mistakesLog: state.mistakesLog.map((m) => (m.id === mistakeId ? { ...m, resolved: true } : m)),
  };
  return addXp(10, { grammar: 2 });
}

export function appendChatTurn(scenarioId, turnMessages, { awardXp = false, countTurn = false } = {}) {
  const prev = state.chatHistory[scenarioId] || [];
  if (countTurn) bumpDailyStat('chatTurns', 1);
  state = {
    ...state,
    chatHistory: {
      ...state.chatHistory,
      [scenarioId]: [...prev, ...turnMessages].slice(-40),
    },
    chatTurnsCount: (state.chatTurnsCount || 0) + (countTurn ? 1 : 0),
  };
  const ds = ensureTodayStats(state);
  if (awardXp && (ds.chatXpCount || 0) < 3) {
    bumpDailyStat('chatXpCount', 1);
    return addXp(5, { speaking: 2 });
  }
  persist();
  emit();
  return 0;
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
    trackLevel: result.recommendedLevel,
  };
  persist();
  emit();
}

export function getLevelProgress(levelId, lang = state.activeLanguage || 'en') {
  const lessons = getLessonsByLevel(levelId, lang);
  const done = lessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
  const percent = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  return { done, total: lessons.length, percent };
}

export function getComputedSkills(lang = state.activeLanguage || 'en', s = state) {
  const stats = getGlobalStats(lang, s);
  const lessonPct = stats.totalLessons ? (stats.completedCount / stats.totalLessons) * 100 : 0;
  const deckMasteredPct = stats.totalVocab ? (stats.masteredVocab / stats.totalVocab) * 100 : 0;
  const resolvedBonus = Math.min(20, stats.resolvedMistakes * 3);
  const pillsCount = Object.keys(s.completedPills || {}).length;
  const chatValid = Math.max(0, Number(s.chatTurnsCount) || 0);
  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));

  return {
    grammar: stats.completedCount === 0 && stats.resolvedMistakes === 0 ? 0 : clamp(lessonPct * 0.8 + resolvedBonus),
    vocabulary: stats.completedCount === 0 && stats.masteredVocab === 0 ? 0 : clamp(lessonPct * 0.55 + deckMasteredPct * 0.45),
    listening: stats.completedCount === 0 && pillsCount === 0 ? 0 : clamp(lessonPct * 0.75 + Math.min(25, pillsCount * 5)),
    speaking: stats.completedCount === 0 && chatValid === 0 && stats.drillsCount === 0
      ? 0
      : clamp(lessonPct * 0.4 + Math.min(35, chatValid * 3) + stats.avgPronunciation * 0.25),
    pronunciation: stats.drillsCount === 0 ? 0 : clamp(stats.avgPronunciation),
  };
}

export function getSkillDetails(lang = state.activeLanguage || 'en', s = state) {
  const values = getComputedSkills(lang, s);
  const stats = getGlobalStats(lang, s);
  const pillsCount = Object.keys(s.completedPills || {}).length;
  const chatValid = Math.max(0, Number(s.chatTurnsCount) || 0);
  return {
    grammar: {
      value: values.grammar,
      hasData: stats.completedCount > 0 || stats.resolvedMistakes > 0,
      basis: `Base: ${stats.completedCount}/${stats.totalLessons} lições concluídas e ${stats.resolvedMistakes} erro(s) resolvido(s).`,
    },
    vocabulary: {
      value: values.vocabulary,
      hasData: stats.completedCount > 0 || stats.masteredVocab > 0,
      basis: `Base: ${stats.completedCount}/${stats.totalLessons} lições e ${stats.masteredVocab}/${stats.totalVocab} palavras dominadas no deck.`,
    },
    listening: {
      value: values.listening,
      hasData: stats.completedCount > 0 || pillsCount > 0,
      basis: `Base: ${stats.completedCount}/${stats.totalLessons} lições e ${pillsCount} pílula(s) de áudio concluída(s).`,
    },
    speaking: {
      value: values.speaking,
      hasData: stats.completedCount > 0 || chatValid > 0 || stats.drillsCount > 0,
      basis: `Base: ${stats.completedCount}/${stats.totalLessons} lições, ${chatValid} turno(s) válido(s) no chat e média de pronúncia ${stats.drillsCount ? `${stats.avgPronunciation}% em ${stats.drillsCount} treino(s)` : 'sem treino falado ainda'}.`,
    },
    pronunciation: {
      value: values.pronunciation,
      hasData: stats.drillsCount > 0,
      basis: stats.drillsCount
        ? `Base: média de ${stats.avgPronunciation}% em ${stats.drillsCount} treino(s) falado(s).`
        : 'Base: nenhum treino falado ainda; texto digitado não entra nesta média.',
    },
  };
}

export function getGlobalStats(lang = state.activeLanguage || 'en', s = state) {
  const langLessons = getLessons(lang);
  const totalLessons = langLessons.length;
  const completedCount = langLessons.filter((l) => Boolean(s.completedLessons[l.id])).length;
  const drillEntries = Object.entries(s.pronunciationScores || {}).filter(([id]) =>
    lang === 'es' ? id.startsWith('es-') : !id.startsWith('es-')
  );
  const drillsCount = drillEntries.length;
  const avgPronunciation = drillsCount
    ? Math.round(drillEntries.reduce((a, [, sc]) => a + sc, 0) / drillsCount)
    : 0;
  const langMistakes = (s.mistakesLog || []).filter((m) => (m.lang || 'en') === lang);
  const resolvedMistakes = langMistakes.filter((m) => m.resolved).length;
  const openMistakes = langMistakes.filter((m) => !m.resolved).length;
  const langDeck = (s.reviewDeck || []).filter((c) => (c.lang || 'en') === lang);
  const masteredVocab = langDeck.filter((c) => c.mastered).length;

  return {
    totalLessons,
    completedCount,
    drillsCount,
    avgPronunciation,
    resolvedMistakes,
    openMistakes,
    masteredVocab,
    totalVocab: langDeck.length,
  };
}

export function getBadges(lang = state.activeLanguage || 'en') {
  const stats = getGlobalStats(lang);
  const levels = getLevels(lang);
  const pillsDone = Object.keys(state.completedPills || {}).length;
  const customCount = (state.customScenarios || []).length;
  const highPronCount = Object.values(state.pronunciationScores || {}).filter((s) => s >= 80).length;
  const maxPron = Math.max(0, ...Object.values(state.pronunciationScores || {}));
  const chatMessages = Math.max(countChatUserMessages(state), Number(state.chatTurnsCount) || 0);
  return [
    { id: 'first-lesson', icon: '🎯', title: 'Primeiro Passo', desc: 'Concluiu sua 1ª lição na trilha.', unlocked: stats.completedCount >= 1, current: Math.min(1, stats.completedCount), target: 1 },
    { id: 'lessons-10', icon: '📘', title: 'Embalou!', desc: 'Completou 10 lições no idioma ativo.', unlocked: stats.completedCount >= 10, current: Math.min(10, stats.completedCount), target: 10 },
    { id: 'lessons-50', icon: '🏅', title: 'Maratonista', desc: 'Completou 50 lições no idioma ativo.', unlocked: stats.completedCount >= 50, current: Math.min(50, stats.completedCount), target: 50 },
    { id: 'daily-goal', icon: '⚡', title: 'Meta Batida', desc: 'Alcançou a meta diária de XP.', unlocked: state.dailyXp >= state.dailyGoal, current: Math.min(state.dailyGoal, state.dailyXp), target: state.dailyGoal },
    { id: 'streak-7', icon: '🔥', title: 'Imparável 7d', desc: 'Manteve 7 dias seguidos de ofensiva.', unlocked: (state.streak || 1) >= 7, current: Math.min(7, state.streak || 1), target: 7 },
    { id: 'xp-1000', icon: '💎', title: 'Milhar de XP', desc: 'Acumulou 1.000 XP totais.', unlocked: (state.xp || 0) >= 1000, current: Math.min(1000, state.xp || 0), target: 1000 },
    { id: 'chat-brave', icon: '💬', title: 'Encarou o Dante', desc: 'Trocou mensagens na Conversação IA.', unlocked: chatMessages >= 1, current: Math.min(1, chatMessages), target: 1 },
    { id: 'chat-10', icon: '🗣️', title: 'Tagarela Bilíngue', desc: 'Enviou 10 turnos no chat com IA.', unlocked: chatMessages >= 10, current: Math.min(10, chatMessages), target: 10 },
    { id: 'elsa-star', icon: '🎙️', title: 'Voz Afiada', desc: 'Marcou 80%+ em um treino de pronúncia.', unlocked: maxPron >= 80, current: Math.min(80, maxPron), target: 80 },
    { id: 'elsa-5', icon: '🎤', title: 'Sotaque Limpo', desc: 'Bateu 80%+ em 5 treinos de pronúncia.', unlocked: highPronCount >= 5, current: Math.min(5, highPronCount), target: 5 },
    { id: 'mistake-hunter', icon: '🛠️', title: 'Caçador de Erros', desc: 'Superou 1 erro na Revisão Inteligente.', unlocked: stats.resolvedMistakes >= 1, current: Math.min(1, stats.resolvedMistakes), target: 1 },
    { id: 'first-pill', icon: '🎧', title: 'Pílula Diária', desc: 'Completou sua 1ª pílula de áudio 1 min.', unlocked: pillsDone >= 1, current: Math.min(1, pillsDone), target: 1 },
    { id: 'creator', icon: '✨', title: 'Roteirista IA', desc: 'Criou um cenário livre na Conversação IA.', unlocked: customCount >= 1, current: Math.min(1, customCount), target: 1 },
    { id: 'polyglot-path', icon: '👑', title: 'Nível Completo', desc: 'Completou 100% de um dos 5 níveis.', unlocked: levels.some((l) => getLevelProgress(l.id, lang).percent === 100), current: Math.max(0, ...levels.map((l) => getLevelProgress(l.id, lang).percent)), target: 100 },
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
