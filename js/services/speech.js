import { resolveStaticAudioPath } from '../data/audioManifest.js?v=20261222m';
import { loadPackAudio } from '../data/audioPacks/index.js?v=20261222m';
import { fetchStorageAudio, parseStaticAudioUrl } from './audioStorage.js?v=20261222m';

/**
 * Utilitários de sanitização, áudio TTS (Estúdio Estático 0ms + Gemini 3.8 Streaming + Navegador + Kokoro Worker),
 * reconhecimento de voz (SpeechRecognition) e avaliação de pronúncia
 * palavra por palavra estilo ELSA Speak — suporte completo a Inglês e Espanhol.
 */

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normalizeText(text) {
  const contractions = [
    [/\bi'm\b/g, 'i am'],
    [/\byou're\b/g, 'you are'],
    [/\bwe're\b/g, 'we are'],
    [/\bthey're\b/g, 'they are'],
    [/\bhe's\b/g, 'he is'],
    [/\bshe's\b/g, 'she is'],
    [/\bit's\b/g, 'it is'],
    [/\bdon't\b/g, 'do not'],
    [/\bdoesn't\b/g, 'does not'],
    [/\bdidn't\b/g, 'did not'],
    [/\bcan't\b/g, 'cannot'],
    [/\bwon't\b/g, 'will not'],
    [/\bi'll\b/g, 'i will'],
    [/\bi'd\b/g, 'i would'],
    [/\bi've\b/g, 'i have'],
    [/\bgonna\b/g, 'going to'],
    [/\bwanna\b/g, 'want to'],
    [/\bgotta\b/g, 'got to'],
    [/\blet's\b/g, 'let us'],
  ];

  let s = String(text || '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[¿¡]/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  for (const [rx, rep] of contractions) {
    s = s.replace(rx, rep);
  }

  return s
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isSameAnswer(userText, targetText) {
  return normalizeText(userText) === normalizeText(targetText);
}

export function isSameEnglishAnswer(userText, targetText) {
  return isSameAnswer(userText, targetText);
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function wordSimilarity(a, b) {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  const dist = levenshtein(a, b);
  return Math.max(0, 1 - dist / Math.max(a.length, b.length));
}

function phoneticSkeleton(word) {
  return String(word || '')
    .toLowerCase()
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/ck/g, 'k')
    .replace(/qu/g, 'k')
    .replace(/d/g, 't')
    .replace(/v/g, 'f')
    .replace(/z/g, 's')
    .replace(/(.)\1+/g, '$1');
}

export function scorePronunciation(targetPhrase, spokenTranscript) {
  const rawTargets = String(targetPhrase || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const spokenNorm = normalizeText(spokenTranscript);
  const spokenWords = spokenNorm ? spokenNorm.split(' ') : [];

  if (spokenWords.length === 0) {
    return {
      overallScore: 0,
      fluencyScore: 0,
      words: rawTargets.map((w) => ({
        target: w,
        spoken: '',
        status: 'missing',
        similarity: 0,
      })),
      tipPt: 'Não captamos sua fala. Tente falar mais perto do microfone ou compare por texto.',
    };
  }

  const m = rawTargets.length;
  const n = spokenWords.length;
  const cleanTargets = rawTargets.map((raw) => normalizeText(raw).replace(/\s+/g, ''));
  const skelTargets = cleanTargets.map(phoneticSkeleton);
  const skelSpoken = spokenWords.map(phoneticSkeleton);

  // Alinhamento monotônico Needleman-Wunsch (impede trocas cruzadas tipo "the" <-> "time")
  const GAP_PENALTY = -0.12;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  const move = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0)); // 1=diag, 2=up(target skip), 3=left(spoken extra)

  for (let i = 1; i <= m; i += 1) {
    dp[i][0] = i * GAP_PENALTY;
    move[i][0] = 2;
  }
  for (let j = 1; j <= n; j += 1) {
    dp[0][j] = j * GAP_PENALTY;
    move[0][j] = 3;
  }

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const rawSim = wordSimilarity(cleanTargets[i - 1], spokenWords[j - 1]);
      const phonSim = wordSimilarity(skelTargets[i - 1], skelSpoken[j - 1]);
      const matchVal = rawSim * 0.65 + phonSim * 0.35;
      const diagScore = dp[i - 1][j - 1] + (matchVal - 0.15);
      const upScore = dp[i - 1][j] + GAP_PENALTY;
      const leftScore = dp[i][j - 1] + GAP_PENALTY;

      if (diagScore >= upScore && diagScore >= leftScore) {
        dp[i][j] = diagScore;
        move[i][j] = 1;
      } else if (upScore >= leftScore) {
        dp[i][j] = upScore;
        move[i][j] = 2;
      } else {
        dp[i][j] = leftScore;
        move[i][j] = 3;
      }
    }
  }

  const aligned = new Array(m).fill('');
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    const dir = move[i][j];
    if (i > 0 && j > 0 && dir === 1) {
      aligned[i - 1] = spokenWords[j - 1];
      i -= 1;
      j -= 1;
    } else if (i > 0 && (j === 0 || dir === 2)) {
      aligned[i - 1] = '';
      i -= 1;
    } else {
      j -= 1;
    }
  }

  let totalSim = 0;
  const words = rawTargets.map((raw, idx) => {
    const cleanTarget = cleanTargets[idx];
    const spokenWord = aligned[idx] || '';
    const clamped = spokenWord ? Math.max(0, Math.min(1, wordSimilarity(cleanTarget, spokenWord))) : 0;
    totalSim += clamped;
    const status = clamped >= 0.85 ? 'correct' : clamped >= 0.5 ? 'close' : 'missing';
    return {
      target: raw,
      spoken: spokenWord,
      status,
      similarity: Math.round(clamped * 100),
    };
  });

  const overallScore = rawTargets.length ? Math.round((totalSim / rawTargets.length) * 100) : 0;
  const lengthRatio = Math.min(1, spokenWords.length / Math.max(1, rawTargets.length));
  const fluencyScore = Math.round(overallScore * 0.72 + lengthRatio * 100 * 0.28);

  const missed = words
    .filter((w) => w.status === 'missing')
    .map((w) => w.target.replace(/[¿¡.,!?]/g, '').trim())
    .filter(Boolean);
  const close = words
    .filter((w) => w.status === 'close')
    .map((w) => w.target.replace(/[¿¡.,!?]/g, '').trim())
    .filter(Boolean);

  let tipPt = 'Boa clareza nas palavras avaliadas. Tente manter o ritmo em velocidade normal.';
  if (missed.length > 0) {
    tipPt = `Foque nas palavras em vermelho: ${missed.slice(0, 4).join(', ')}. Ouça no modo devagar e repita!`;
  } else if (close.length > 0) {
    tipPt = `Quase lá! Dê uma polida nas palavras em amarelo: ${close.slice(0, 4).join(', ')}.`;
  }

  return { overallScore, fluencyScore, words, tipPt };
}

// =========================================================
// Síntese de Voz (AudioContext + Gemini 3.8 Flash-Lite TTS + Browser + Kokoro Worker)
// =========================================================
const GEMINI_TTS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const GEMINI_TTS_PRIMARY_MODEL = 'gemini-3.8-flash-lite-tts';
const GEMINI_TTS_FALLBACK_MODEL = 'gemini-3.8-flash-tts';
const TTS_CACHE_LIMIT = 150;

export const GEMINI_TTS_VOICES = [
  { id: 'Sulafat', label: 'Sulafat — Calorosa e natural (padrão)' },
  { id: 'Kore', label: 'Kore — Firme e cristalina' },
  { id: 'Aoede', label: 'Aoede — Suave e conversacional' },
  { id: 'Puck', label: 'Puck — Jovem e animada' },
  { id: 'Charon', label: 'Charon — Masculina informativa' },
  { id: 'Achird', label: 'Achird — Amigável e leve' },
];

export const KOKORO_VOICES = [
  { id: 'af_heart', label: 'Heart (US Feminina · só Inglês)', lang: 'en-US' },
  { id: 'af_bella', label: 'Bella (US Feminina · só Inglês)', lang: 'en-US' },
  { id: 'am_michael', label: 'Michael (US Masculina · só Inglês)', lang: 'en-US' },
  { id: 'bf_emma', label: 'Emma (UK Feminina · só Inglês)', lang: 'en-GB' },
  { id: 'bm_george', label: 'George (UK Masculina · só Inglês)', lang: 'en-GB' },
];

const speechConfig = (globalThis.__fluentiaSpeechConfig = globalThis.__fluentiaSpeechConfig || {
  apiKey: '',
  voiceEngine: 'studio', // 'studio' | 'browser' | 'gemini'
  studioVoice: 'female', // 'female' | 'male'
  geminiVoice: 'Sulafat',
  kokoroVoice: 'af_heart',
  browserVoiceName: '',
});

let kokoroWorker = null;
let kokoroLoadPromise = null;
let kokoroLoadResolve = null;
let kokoroLoadReject = null;
let kokoroState = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
let kokoroProgress = 0;
let kokoroError = '';
let kokoroJobSeq = 0;
const kokoroPendingJobs = new Map();
const voiceStatusListeners = new Set();

let sharedAudioCtx = null;
let activeSourceNode = null;
const activeStreamNodes = new Set();
let activeAudioEl = null;
let activeUtterance = null;
let browserSpeakTimer = null;
let lastSynthCancelAt = 0;
let activeAbort = null;
let speechSeqId = 0;
let cachedVoices = [];
let speechBusy = false;
const speechBusyListeners = new Set();
const browserVoiceListeners = new Set();
const ttsAudioCache = new Map(); // cacheKey -> { kind: 'pcm'|'wav', ... }
const ttsInflight = new Map(); // cacheKey -> Promise<{ ok, entry?, error? }>
const rateLimitedTtsModels = new Map(); // model -> timestamp until cooldown expires
const staticAudioCache = new Map(); // url -> { decoded: AudioBuffer|null, raw: ArrayBuffer|null }
const staticAudioInflight = new Map(); // url -> Promise<{ decoded, raw }|null>
const staticMissCache = new Set(); // urls sem MP3 no servidor (usar pacote embutido)

function pickTtsModelsToTry() {
  const all = [GEMINI_TTS_PRIMARY_MODEL, GEMINI_TTS_FALLBACK_MODEL];
  const now = Date.now();
  const ready = all.filter((m) => (rateLimitedTtsModels.get(m) || 0) <= now);
  return ready.length > 0 ? ready : all;
}

function formatTtsError(status, detail) {
  const msg = String(detail || '');
  if (status === 429 || /rate limit|too_many_requests|quota/i.test(msg)) {
    return 'Limite grátis diário de voz por IA atingido. Troque para "Áudios do curso" para continuar ouvindo sem limite.';
  }
  return `Falha temporária no serviço de voz (HTTP ${status}).`;
}

const MALE_GEMINI_VOICES = new Set(['Charon', 'Fenrir', 'Puck', 'Achird']);

function getStaticAudioUrl(text, accent = 'en-US') {
  return resolveStaticAudioPath(langPrefixOf(accent), text, speechConfig.studioVoice || 'female');
}

async function loadStaticAudioEntry(url) {
  const cached = staticAudioCache.get(url);
  if (cached) {
    if (!cached.decoded && cached.raw && sharedAudioCtx && sharedAudioCtx.state !== 'closed') {
      try {
        cached.decoded = await sharedAudioCtx.decodeAudioData(cached.raw.slice(0));
      } catch {
        // mantém raw para fallback
      }
    }
    return cached;
  }
  if (staticAudioInflight.has(url)) {
    return staticAudioInflight.get(url);
  }
  const p = (async () => {
    try {
      // Preferência: MP3 estático no servidor → pacote embutido da lição
      // (bytes idênticos, só a voz selecionada) → demais motores.
      let raw = null;
      if (!staticMissCache.has(url)) {
        try {
          const res = await fetch(url, { cache: 'force-cache' });
          if (res.ok) raw = await res.arrayBuffer();
          else staticMissCache.add(url);
        } catch {
          staticMissCache.add(url);
        }
      }
      if (!raw || raw.byteLength < 200) {
        const parsed = parseStaticAudioUrl(url);
        raw = parsed ? await loadPackAudio(parsed.folder, parsed.file).catch(() => null) : null;
        // Áudios das fases novas moram no Supabase Storage (bucket público
        // fluentia-audio), no mesmo caminho pasta/hash do manifesto.
        if ((!raw || raw.byteLength < 200) && parsed) {
          raw = await fetchStorageAudio(parsed.folder, parsed.file).catch(() => null);
        }
      }
      if (!raw || raw.byteLength < 200) return null;
      let decoded = null;
      if (sharedAudioCtx && sharedAudioCtx.state !== 'closed') {
        try {
          decoded = await sharedAudioCtx.decodeAudioData(raw.slice(0));
        } catch {
          decoded = null;
        }
      }
      const entry = { decoded, raw };
      staticAudioCache.set(url, entry);
      return entry;
    } catch {
      return null;
    }
  })();
  staticAudioInflight.set(url, p);
  p.finally(() => staticAudioInflight.delete(url));
  return p;
}

async function playStaticStudioAudio(url, clean, { accent, rate, seq, onStart, onEnd, onStatus, onFail }) {
  const lang = langPrefixOf(accent);
  const playbackRate = rate < 0.85 ? 0.78 : 1.0;
  const ctx = unlockAudio();

  try {
    let entry = staticAudioCache.get(url);
    if (!entry) {
      entry = await loadStaticAudioEntry(url);
    }
    if (seq !== speechSeqId) return;
    if (!entry) {
      onFail?.();
      return;
    }
    if (ctx) {
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (!entry.decoded && entry.raw) {
        try {
          entry.decoded = await ctx.decodeAudioData(entry.raw.slice(0));
        } catch {
          entry.decoded = null;
        }
      }
      if (seq !== speechSeqId) return;
      if (entry.decoded) {
        const source = ctx.createBufferSource();
        source.buffer = entry.decoded;
        source.playbackRate.value = playbackRate;
        source.connect(ctx.destination);
        activeSourceNode = source;
        emitSpeechBusy(false);
        onStatus?.({
          engine: 'studio',
          model: 'Voz Estúdio Instantânea',
          voice: lang === 'es' ? 'Espanhol Neural' : 'Inglês Neural',
          error: '',
        });
        onStart?.();
        source.onended = () => {
          if (activeSourceNode === source) activeSourceNode = null;
          if (seq === speechSeqId) onEnd?.();
        };
        source.start(0);
        return;
      }
    }
    if (entry.raw) {
      emitSpeechBusy(false);
      onStatus?.({
        engine: 'studio',
        model: 'Voz Estúdio Instantânea',
        voice: lang === 'es' ? 'Espanhol Neural' : 'Inglês Neural',
        error: '',
      });
      await playAudioBufferData(entry.raw, 'audio/mpeg', {
        playbackRate,
        seq,
        onStart,
        onEnd,
        onFail,
      });
      return;
    }
    onFail?.();
  } catch {
    onFail?.();
  }
}

function emitSpeechBusy(busy) {
  const next = Boolean(busy);
  if (speechBusy === next) return;
  speechBusy = next;
  for (const fn of speechBusyListeners) {
    try {
      fn(next);
    } catch {
      // ignore
    }
  }
}

export function subscribeSpeechBusy(fn) {
  speechBusyListeners.add(fn);
  fn(speechBusy);
  return () => speechBusyListeners.delete(fn);
}

export function unlockAudio() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

if (typeof window !== 'undefined') {
  const onFirstGesture = () => {
    unlockAudio();
  };
  window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
  window.addEventListener('keydown', onFirstGesture, { once: true, passive: true });

  if ('speechSynthesis' in window) {
    const loadVoices = () => {
      cachedVoices = window.speechSynthesis.getVoices() || [];
      for (const fn of browserVoiceListeners) {
        try { fn(cachedVoices); } catch { /* ignore */ }
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

export function subscribeBrowserVoices(fn) {
  browserVoiceListeners.add(fn);
  return () => browserVoiceListeners.delete(fn);
}

function emitVoiceStatus() {
  const snap = getKokoroStatus();
  for (const fn of voiceStatusListeners) {
    try {
      fn(snap);
    } catch {
      // ignore listener errors
    }
  }
}

export function getKokoroStatus() {
  return {
    state: kokoroState,
    progress: kokoroProgress,
    error: kokoroError,
    ready: kokoroState === 'ready' && Boolean(kokoroWorker),
  };
}

export function subscribeVoiceStatus(fn) {
  voiceStatusListeners.add(fn);
  fn(getKokoroStatus());
  return () => voiceStatusListeners.delete(fn);
}

function rejectAllPendingKokoroJobs(reason) {
  for (const [, pending] of kokoroPendingJobs) {
    pending.reject(new Error(reason));
  }
  kokoroPendingJobs.clear();
}

function ensureKokoroWorker() {
  if (kokoroWorker) return kokoroWorker;
  if (typeof Worker === 'undefined') {
    throw new Error('Seu navegador não suporta Web Workers para voz local.');
  }

  const worker = new Worker(new URL('./kokoroWorker.js?v=20261222m', import.meta.url), {
    type: 'module',
  });

  worker.onmessage = (event) => {
    const msg = event?.data;
    if (!msg) return;
    if (msg.type === 'progress') {
      kokoroState = 'loading';
      kokoroProgress = Math.max(kokoroProgress, Math.min(99, Number(msg.progress) || 0));
      emitVoiceStatus();
      return;
    }
    if (msg.type === 'ready') {
      kokoroState = 'ready';
      kokoroProgress = 100;
      kokoroError = '';
      emitVoiceStatus();
      if (kokoroLoadResolve) {
        const res = kokoroLoadResolve;
        kokoroLoadResolve = null;
        kokoroLoadReject = null;
        res(true);
      }
      return;
    }
    if (msg.type === 'error') {
      kokoroState = 'error';
      kokoroError = String(msg.message || 'Erro ao carregar Kokoro-82M.');
      kokoroLoadPromise = null;
      emitVoiceStatus();
      if (kokoroLoadReject) {
        const rej = kokoroLoadReject;
        kokoroLoadResolve = null;
        kokoroLoadReject = null;
        rej(new Error(kokoroError));
      }
      rejectAllPendingKokoroJobs(kokoroError);
      return;
    }
    if (msg.type === 'audio') {
      const pending = kokoroPendingJobs.get(msg.id);
      if (pending) {
        kokoroPendingJobs.delete(msg.id);
        pending.resolve({ buffer: msg.buffer, mimeType: msg.mimeType || 'audio/wav' });
      }
      return;
    }
    if (msg.type === 'gen-skipped') {
      const pending = kokoroPendingJobs.get(msg.id);
      if (pending) {
        kokoroPendingJobs.delete(msg.id);
        pending.resolve(null);
      }
      return;
    }
    if (msg.type === 'gen-error') {
      const pending = kokoroPendingJobs.get(msg.id);
      if (pending) {
        kokoroPendingJobs.delete(msg.id);
        pending.reject(new Error(msg.message || 'Erro ao gerar áudio Kokoro.'));
      }
    }
  };

  worker.onerror = (err) => {
    kokoroState = 'error';
    kokoroError = String(err?.message || 'Falha no worker de voz local.');
    kokoroLoadPromise = null;
    try {
      worker.terminate();
    } catch {
      // ignore
    }
    kokoroWorker = null;
    emitVoiceStatus();
    if (kokoroLoadReject) {
      const rej = kokoroLoadReject;
      kokoroLoadResolve = null;
      kokoroLoadReject = null;
      rej(new Error(kokoroError));
    }
    rejectAllPendingKokoroJobs(kokoroError);
  };

  kokoroWorker = worker;
  return worker;
}

export async function loadKokoroModel(onProgress) {
  if (kokoroState === 'ready' && kokoroWorker) return true;
  if (kokoroLoadPromise) {
    if (onProgress) {
      const unsub = subscribeVoiceStatus((st) => onProgress(st));
      try {
        return await kokoroLoadPromise;
      } finally {
        unsub();
      }
    }
    return kokoroLoadPromise;
  }

  kokoroState = 'loading';
  kokoroProgress = 2;
  kokoroError = '';
  emitVoiceStatus();
  onProgress?.(getKokoroStatus());

  let unsub = null;
  if (onProgress) unsub = subscribeVoiceStatus((st) => onProgress(st));

  kokoroLoadPromise = new Promise((resolve, reject) => {
    kokoroLoadResolve = resolve;
    kokoroLoadReject = reject;
    try {
      const worker = ensureKokoroWorker();
      worker.postMessage({ type: 'load' });
    } catch (err) {
      kokoroState = 'error';
      kokoroError = String(err?.message || 'Worker indisponível.');
      kokoroLoadPromise = null;
      kokoroLoadResolve = null;
      kokoroLoadReject = null;
      emitVoiceStatus();
      reject(err);
    }
  }).finally(() => {
    unsub?.();
  });

  return kokoroLoadPromise;
}

export async function activateKokoroVoice(onProgress) {
  return loadKokoroModel(onProgress);
}

export function configureSpeechEngine(cfg = {}) {
  Object.assign(speechConfig, {
    apiKey: String(cfg.apiKey ?? speechConfig.apiKey ?? '').trim(),
    voiceEngine: ['studio', 'gemini', 'browser'].includes(cfg.voiceEngine)
      ? cfg.voiceEngine
      : (cfg.voiceEngine === 'auto' || cfg.voiceEngine === 'kokoro' ? 'studio' : (speechConfig.voiceEngine || 'studio')),
    studioVoice: cfg.studioVoice === 'male' ? 'male' : (cfg.studioVoice === 'female' ? 'female' : (speechConfig.studioVoice || 'female')),
    geminiVoice: String(cfg.geminiVoice ?? speechConfig.geminiVoice ?? 'Sulafat') || 'Sulafat',
    kokoroVoice: String(cfg.kokoroVoice ?? speechConfig.kokoroVoice ?? 'af_heart') || 'af_heart',
    browserVoiceName: String(cfg.browserVoiceName ?? speechConfig.browserVoiceName ?? ''),
  });
}

export function preloadStudioVoicePreviews(accent = 'en-US') {
  const isEs = langPrefixOf(accent) === 'es';
  const lang = isEs ? 'es' : 'en';
  const phrase = isEs ? '¡Hola! ¿Listo para practicar?' : 'Hi! Ready to practice?';
  const femaleUrl = resolveStaticAudioPath(lang, phrase, 'female');
  const maleUrl = resolveStaticAudioPath(lang, phrase, 'male');
  if (femaleUrl) loadStaticAudioEntry(femaleUrl).catch(() => {});
  if (maleUrl) loadStaticAudioEntry(maleUrl).catch(() => {});
}

function isStaticStudioEngine() {
  return speechConfig.voiceEngine === 'studio' || speechConfig.voiceEngine === 'auto';
}

function langPrefixOf(accent = 'en-US') {
  const s = String(accent || 'en-US').toLowerCase();
  if (s.startsWith('es')) return 'es';
  if (s.startsWith('pt')) return 'pt';
  return 'en';
}

function scoreBrowserVoice(v, accent) {
  const name = String(v?.name || '').toLowerCase();
  const lang = String(v?.lang || '').toLowerCase();
  const target = String(accent || 'en-US').toLowerCase();
  const prefix = langPrefixOf(target);

  let score = 0;
  if (lang === target) score += 45;
  else if (prefix === 'pt' && lang.startsWith('pt-br')) score += 40;
  else if (prefix === 'es' && (lang.startsWith('es-es') || lang.startsWith('es-mx') || lang.startsWith('es-419') || lang.startsWith('es-us'))) score += 25;
  else if (prefix === 'en' && (lang.startsWith('en-us') || lang.startsWith('en-gb'))) score += 22;
  else if (lang.startsWith(prefix)) score += 10;

  // Priorizar vozes neurais / naturais reais (Edge, Chrome, Safari/macOS)
  if (/online\s*\(natural\)|natural|neural/i.test(name)) score += 95;
  if (/google us english|google uk english|google español|google espanol|google português do brasil|google portugues/i.test(name)) score += 72;
  else if (/^google /i.test(name)) score += 58;
  if (/\b(enhanced|premium)\b/i.test(name)) score += 62;
  if (
    /\b(samantha|daniel|ava|allison|karen|serena|oliver|moira|aria|guy|jenny|libby|sonia|ryan|elvira|alvaro|dalia|jorge|paloma|elena|tomas|monica|paulina|francisca|antonio|thalita|luciana|felipe)\b/i.test(name)
  ) {
    score += 32;
  }

  // Preferir gênero escolhido quando em modo studio/auto (ex.: frases fora do manifesto)
  if (prefix !== 'pt' && (speechConfig.voiceEngine === 'studio' || speechConfig.voiceEngine === 'auto')) {
    const wantMale = speechConfig.studioVoice === 'male';
    const maleRx = /\b(guy|ryan|daniel|oliver|george|andrew|christopher|eric|roger|alvaro|jorge|tomas|antonio|felipe|david|mark|male)\b/i;
    const femaleRx = /\b(ava|aria|jenny|samantha|allison|karen|serena|sonia|libby|elvira|dalia|paloma|elena|monica|paulina|francisca|thalita|luciana|zira|hazel|susan|female)\b/i;
    if (wantMale && maleRx.test(name)) score += 45;
    if (!wantMale && femaleRx.test(name)) score += 45;
  }

  // Penalizar vozes robóticas antigas (SAPI5 legado desktop)
  if (
    /microsoft\s+(david|zira|mark|hazel|george|susan|richard|james|linda|heera|helena|sabina|pablo|raul|laura)/i.test(name) &&
    !/natural|online/i.test(name)
  ) {
    score -= 70;
  }
  if (/espeak|festival|desktop/i.test(name) && !/natural|online/i.test(name)) {
    score -= 40;
  }

  return score;
}

export function getRankedVoices(accent = 'en-US') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = cachedVoices.length ? cachedVoices : window.speechSynthesis.getVoices();
  const prefix = langPrefixOf(accent);
  return voices
    .filter((v) => String(v?.lang || '').toLowerCase().startsWith(prefix))
    .map((v) => ({ voice: v, score: scoreBrowserVoice(v, accent) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.voice);
}

export function getRankedEnglishVoices(accent = 'en-US') {
  return getRankedVoices(accent);
}

function pickBestBrowserVoice(accent) {
  const ranked = getRankedVoices(accent);
  if (speechConfig.browserVoiceName) {
    const allVoices = cachedVoices.length
      ? cachedVoices
      : (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : []);
    const exact = allVoices.find((v) => v.name === speechConfig.browserVoiceName);
    if (exact) return exact;
  }
  return ranked[0] || null;
}

export function isKokoroVoiceActive(accent = 'en-US') {
  if (langPrefixOf(accent) !== 'en') return false;
  return speechConfig.voiceEngine === 'kokoro';
}

export function isGeminiVoiceActive() {
  return (
    Boolean(speechConfig.apiKey) &&
    (speechConfig.voiceEngine === 'gemini' || speechConfig.voiceEngine === 'auto')
  );
}

export function isNeuralVoiceReady(accent = 'en-US') {
  return isGeminiVoiceActive() || (langPrefixOf(accent) === 'en' && kokoroState === 'ready');
}

function resolveKokoroVoiceForAccent(accent) {
  const chosen = speechConfig.kokoroVoice || 'af_heart';
  if (accent === 'en-GB' && chosen === 'af_heart') return 'bf_emma';
  if (accent === 'en-US' && chosen === 'bf_emma' && speechConfig.kokoroVoice === '') return 'af_heart';
  return chosen;
}

export function getActiveVoiceSummary(accent = 'en-US') {
  const isEs = langPrefixOf(accent) === 'es';
  if (speechConfig.voiceEngine === 'gemini') {
    if (!speechConfig.apiKey) {
      return 'Adicione sua chave do Google AI Studio acima para usar a voz por IA (ou escolha "Áudios do curso").';
    }
    return `Voz por IA ativa (${speechConfig.geminiVoice}) em ${isEs ? 'Espanhol' : 'Inglês'}.`;
  }
  if (speechConfig.voiceEngine === 'browser') {
    const best = pickBestBrowserVoice(accent);
    return `Voz do navegador: ${best ? best.name : 'padrão do sistema'}.`;
  }
  if (speechConfig.voiceEngine === 'kokoro') {
    return 'Use "Áudios do curso" para reprodução imediata em Inglês e Espanhol.';
  }
  const label = isEs
    ? (speechConfig.studioVoice === 'female' ? 'Dalia (feminina)' : 'Alvaro (masculina)')
    : (speechConfig.studioVoice === 'male' ? 'Andrew (masculina)' : 'Ava (feminina)');
  return `Áudios do curso ativos: ${label}.`;
}

function decodeBase64Bytes(base64) {
  const binStr = atob(base64);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return bytes;
}

function base64ToArrayBuffer(base64) {
  return decodeBase64Bytes(base64).buffer;
}

function pcm16ToFloat32(bytes) {
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const out = new Float32Array(sampleCount);
  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  for (let i = 0; i < sampleCount; i += 1) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

function extractAudioFromInteraction(data) {
  if (data?.output_audio?.data) {
    return { data: data.output_audio.data, mimeType: data.output_audio.mime_type || 'audio/wav' };
  }
  if (Array.isArray(data?.steps)) {
    for (let i = data.steps.length - 1; i >= 0; i -= 1) {
      const step = data.steps[i];
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (let j = step.content.length - 1; j >= 0; j -= 1) {
          const item = step.content[j];
          if (item?.type === 'audio' && item?.data) {
            return { data: item.data, mimeType: item.mime_type || 'audio/wav' };
          }
        }
      }
    }
  }
  return null;
}

function rememberTtsBuffer(cacheKey, entry) {
  if (ttsAudioCache.size >= TTS_CACHE_LIMIT) {
    const oldestKey = ttsAudioCache.keys().next().value;
    ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(cacheKey, entry);
}

export function stopSpeaking() {
  speechSeqId += 1;
  if (browserSpeakTimer) {
    clearTimeout(browserSpeakTimer);
    browserSpeakTimer = null;
  }
  if (activeAbort) {
    try {
      activeAbort.abort();
    } catch {
      // ignore
    }
    activeAbort = null;
  }
  for (const node of activeStreamNodes) {
    try {
      node.onended = null;
      node.stop();
      node.disconnect();
    } catch {
      // ignore
    }
  }
  activeStreamNodes.clear();
  if (activeSourceNode) {
    try {
      activeSourceNode.onended = null;
      activeSourceNode.stop();
      activeSourceNode.disconnect();
    } catch {
      // ignore
    }
    activeSourceNode = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  activeUtterance = null;
  emitSpeechBusy(false);
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      lastSynthCancelAt = Date.now();
    }
  }
}

function speakWithBrowser(clean, { accent, rate, seq, onStart, onEnd, onStatus, fallbackError = '' }) {
  if (seq !== speechSeqId) return false;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStatus?.({ engine: 'browser', model: '', voice: 'indisponível', error: fallbackError });
    onEnd?.();
    return false;
  }

  const synth = window.speechSynthesis;
  if (!cachedVoices.length) {
    cachedVoices = synth.getVoices() || [];
  }

  let preferred = pickBestBrowserVoice(accent);
  let usedCrossLangFallback = false;
  let effectiveLang = accent;
  let effectiveError = fallbackError;

  if (!preferred) {
    const allVoices = synth.getVoices() || cachedVoices || [];
    const isEs = langPrefixOf(accent) === 'es';
    preferred = isEs
      ? (allVoices.find((v) => /^pt/i.test(String(v?.lang || ''))) || allVoices[0] || null)
      : (allVoices[0] || null);
    if (preferred) {
      usedCrossLangFallback = true;
      effectiveLang = preferred.lang || accent;
      if (!effectiveError && isEs) {
        effectiveError =
          'Sem voz de Espanhol instalada no Windows — usando fallback audível. Cole sua chave Gemini em IA & Voz para voz nativa de estúdio!';
      }
    }
  }

  const runSpeak = () => {
    if (seq !== speechSeqId) return;
    try {
      synth.resume();
    } catch {
      // ignore
    }
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = effectiveLang;
    utter.rate = Math.max(0.5, Math.min(1.5, Number(rate) || 1.0));
    utter.pitch = 1.0;
    if (preferred) utter.voice = preferred;
    activeUtterance = utter;

    onStatus?.({
      engine: 'browser',
      model: usedCrossLangFallback ? 'speechSynthesis-fallback' : 'speechSynthesis',
      voice: preferred ? preferred.name : 'padrão do sistema',
      error: effectiveError,
    });

    utter.onstart = () => {
      if (seq === speechSeqId) onStart?.();
    };
    utter.onend = () => {
      if (activeUtterance === utter) activeUtterance = null;
      if (seq === speechSeqId) onEnd?.();
    };
    utter.onerror = () => {
      if (activeUtterance === utter) activeUtterance = null;
      if (seq === speechSeqId) onEnd?.();
    };

    try {
      synth.speak(utter);
    } catch {
      if (activeUtterance === utter) activeUtterance = null;
      if (seq === speechSeqId) onEnd?.();
    }
  };

  // Bug conhecido do Chromium no Windows: chamar cancel() imediatamente antes de speak()
  // (inclusive quando stopSpeaking() acabou de cancelar) pode silenciar o áudio sem intervalo.
  const needsDelay = synth.speaking || synth.pending || Date.now() - lastSynthCancelAt < 90;
  if (needsDelay) {
    if (synth.speaking || synth.pending) {
      synth.cancel();
      lastSynthCancelAt = Date.now();
    }
    browserSpeakTimer = setTimeout(() => {
      browserSpeakTimer = null;
      runSpeak();
    }, 65);
  } else {
    runSpeak();
  }
  return true;
}

async function playAudioBufferData(buffer, mimeType, { playbackRate = 1.0, seq, onStart, onEnd, onFail }) {
  if (seq !== speechSeqId) return;
  const ctx = unlockAudio();
  if (ctx) {
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      const decoded = await ctx.decodeAudioData(buffer.slice(0));
      if (seq !== speechSeqId) return;
      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.playbackRate.value = playbackRate;
      source.connect(ctx.destination);
      activeSourceNode = source;
      onStart?.();
      source.onended = () => {
        if (activeSourceNode === source) activeSourceNode = null;
        if (seq === speechSeqId) onEnd?.();
      };
      source.start(0);
      return;
    } catch {
      // Fallback para <audio>
    }
  }

  try {
    const blob = new Blob([buffer], { type: mimeType || 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.playbackRate = playbackRate;
    activeAudioEl = audio;
    const cleanup = () => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
      if (activeAudioEl === audio) activeAudioEl = null;
    };
    audio.onplay = () => {
      if (seq === speechSeqId) onStart?.();
    };
    audio.onended = () => {
      cleanup();
      if (seq === speechSeqId) onEnd?.();
    };
    audio.onerror = () => {
      cleanup();
      if (seq === speechSeqId) onFail?.();
    };
    audio.play().catch(() => {
      cleanup();
      if (seq === speechSeqId) onFail?.();
    });
  } catch {
    if (seq === speechSeqId) onFail?.();
  }
}

function buildGeminiStyle(accent, slowFlag) {
  if (accent === 'es-ES') {
    return slowFlag === 'slow'
      ? 'warm, patient native Spain Spanish tutor speaking slowly and clearly with natural intonation'
      : 'warm, friendly native Spain Spanish speaker, relaxed and natural everyday conversation';
  }
  if (accent === 'es-MX' || String(accent).startsWith('es')) {
    return slowFlag === 'slow'
      ? 'warm, patient native Latin American Spanish tutor speaking slowly and clearly with natural intonation'
      : 'warm, friendly native Latin American Mexican Spanish speaker, relaxed and natural everyday conversation';
  }
  if (accent === 'en-GB') {
    return slowFlag === 'slow'
      ? 'warm, patient native British English tutor speaking slowly and clearly with natural intonation'
      : 'warm, friendly native British English speaker, relaxed and natural everyday conversation';
  }
  return slowFlag === 'slow'
    ? 'warm, patient native American English tutor speaking slowly and clearly with natural intonation'
    : 'warm, friendly native American English speaker, relaxed and natural everyday conversation';
}

function geminiCacheKey(clean, accent, rate) {
  const voice = speechConfig.geminiVoice || 'Sulafat';
  const slowFlag = rate < 0.85 ? 'slow' : 'normal';
  return `${GEMINI_TTS_PRIMARY_MODEL}|${voice}|${accent}|${slowFlag}|${clean}`;
}

async function playCachedPcm(samples, sampleRate, { playbackRate = 1.0, seq, onStart, onEnd, onFail }) {
  if (seq !== speechSeqId) return;
  const ctx = unlockAudio();
  if (!ctx || !samples?.length) {
    onFail?.();
    return;
  }
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    if (seq !== speechSeqId) return;
    const buffer = ctx.createBuffer(1, samples.length, sampleRate || 24000);
    buffer.getChannelData(0).set(samples);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = playbackRate;
    source.connect(ctx.destination);
    activeSourceNode = source;
    emitSpeechBusy(false);
    onStart?.();
    source.onended = () => {
      if (activeSourceNode === source) activeSourceNode = null;
      if (seq === speechSeqId) onEnd?.();
    };
    source.start(0);
  } catch {
    onFail?.();
  }
}

async function fetchGeminiAudioEntry(clean, accent, rate, externalSignal) {
  const voice = speechConfig.geminiVoice || 'Sulafat';
  const slowFlag = rate < 0.85 ? 'slow' : 'normal';
  const cacheKey = geminiCacheKey(clean, accent, rate);

  const cached = ttsAudioCache.get(cacheKey);
  if (cached) return { ok: true, entry: cached, fromCache: true };

  if (ttsInflight.has(cacheKey)) {
    return ttsInflight.get(cacheKey);
  }

  const style = buildGeminiStyle(accent, slowFlag);
  const modelsToTry = pickTtsModelsToTry();

  const runner = (async () => {
    let lastErrorMsg = '';
    for (let i = 0; i < modelsToTry.length; i += 1) {
      const ttsModel = modelsToTry[i];
      const bgController = new AbortController();
      const timeoutId = setTimeout(() => bgController.abort(), 8000);
      const onExtAbort = () => bgController.abort();
      if (externalSignal) {
        if (externalSignal.aborted) {
          clearTimeout(timeoutId);
          return { ok: false, error: 'Cancelado' };
        }
        externalSignal.addEventListener('abort', onExtAbort, { once: true });
      }
      try {
        const res = await fetch(GEMINI_TTS_ENDPOINT, {
          method: 'POST',
          signal: bgController.signal,
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': speechConfig.apiKey,
          },
          body: JSON.stringify({
            model: ttsModel,
            input: [
              {
                type: 'user_input',
                content: [
                  {
                    type: 'text',
                    text: clean,
                    annotations: [{ type: 'speech_metadata', style }],
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [{ voice }],
            },
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const audioBlock = extractAudioFromInteraction(data);
          if (!audioBlock?.data) {
            lastErrorMsg = 'Resposta de áudio vazia';
            continue;
          }
          const entry = {
            kind: 'wav',
            buffer: base64ToArrayBuffer(audioBlock.data),
            mimeType: audioBlock.mimeType || 'audio/wav',
            model: ttsModel,
          };
          rememberTtsBuffer(cacheKey, entry);
          return { ok: true, entry, fromCache: false };
        }
        const errBody = await res.json().catch(() => ({}));
        const detail = String(errBody?.error?.message || '').slice(0, 120);
        if (res.status === 429) {
          rateLimitedTtsModels.set(ttsModel, Date.now() + 10 * 60 * 1000);
        }
        lastErrorMsg = formatTtsError(res.status, detail);
        if (res.status !== 503 && res.status !== 429) {
          break;
        }
      } catch (err) {
        lastErrorMsg = err?.name === 'AbortError' ? 'Tempo esgotado' : (err?.message || 'Erro de rede');
        break;
      } finally {
        clearTimeout(timeoutId);
        if (externalSignal) externalSignal.removeEventListener('abort', onExtAbort);
      }
    }
    return { ok: false, error: lastErrorMsg || 'Erro no Gemini TTS' };
  })();

  ttsInflight.set(cacheKey, runner);
  runner.finally(() => ttsInflight.delete(cacheKey));
  return runner;
}

export function prefetchSpeech(text, { accent = 'en-US', rate = 1.0 } = {}) {
  const clean = String(text || '').trim();
  if (!clean) return;
  if (isStaticStudioEngine()) {
    const staticUrl = getStaticAudioUrl(clean, accent);
    if (staticUrl) {
      loadStaticAudioEntry(staticUrl).catch(() => {});
      return;
    }
  }
  if (!isGeminiVoiceActive()) return;
  const cacheKey = geminiCacheKey(clean, accent, rate);
  if (ttsAudioCache.has(cacheKey) || ttsInflight.has(cacheKey)) return;
  fetchGeminiAudioEntry(clean, accent, rate, undefined).catch(() => {});
}

async function playGeminiEntry(entry, clean, { accent, rate, playbackRate, voice, seq, onStart, onEnd, onStatus }) {
  onStatus?.({ engine: 'gemini', model: entry.model, voice, error: '' });
  const fallback = () =>
    speakWithBrowser(clean, {
      accent,
      rate,
      seq,
      onStart,
      onEnd,
      onStatus,
      fallbackError: 'Falha ao reproduzir áudio em cache',
    });
  if (entry.kind === 'pcm' && entry.samples) {
    await playCachedPcm(entry.samples, entry.sampleRate || 24000, {
      playbackRate,
      seq,
      onStart,
      onEnd,
      onFail: fallback,
    });
    return;
  }
  emitSpeechBusy(false);
  await playAudioBufferData(entry.buffer, entry.mimeType, {
    playbackRate,
    seq,
    onStart,
    onEnd,
    onFail: fallback,
  });
}

async function streamGeminiTts(clean, { accent, rate, playbackRate, voice, cacheKey, seq, waitForNeural = false, onStart, onEnd, onStatus }) {
  const ctx = unlockAudio();
  const slowFlag = rate < 0.85 ? 'slow' : 'normal';
  const style = buildGeminiStyle(accent, slowFlag);
  const modelsToTry = pickTtsModelsToTry();
  const FIRST_AUDIO_TIMEOUT_MS = waitForNeural ? 9000 : 6500;

  let firstChunkPlayed = false;
  let lastErrorMsg = '';
  const controller = new AbortController();
  activeAbort = controller;
  let timedOut = false;
  const timeoutTimer = setTimeout(() => {
    if (!firstChunkPlayed && seq === speechSeqId) {
      timedOut = true;
      try {
        controller.abort();
      } catch {
        // ignore
      }
    }
  }, FIRST_AUDIO_TIMEOUT_MS);

  const fallbackNow = (reason) => {
    clearTimeout(timeoutTimer);
    if (activeAbort === controller) activeAbort = null;
    emitSpeechBusy(false);
    if (seq !== speechSeqId) return;

    // 1º fallback: nossa Voz Neural de Estúdio (10.474 MP3s · 0ms) em vez do robótico Microsoft Daniel!
    const prefGender = MALE_GEMINI_VOICES.has(voice) ? 'male' : 'female';
    const staticUrl = resolveStaticAudioPath(langPrefixOf(accent), clean, prefGender);
    if (staticUrl) {
      playStaticStudioAudio(staticUrl, clean, {
        accent,
        rate,
        seq,
        onStart,
        onEnd,
        onStatus: (st) =>
          onStatus?.({
            ...st,
            voice: `${st.voice} (${prefGender === 'male' ? 'Masculina' : 'Feminina'})`,
            error: reason,
          }),
        onFail: () => {
          if (seq !== speechSeqId) return;
          speakWithBrowser(clean, {
            accent,
            rate,
            seq,
            onStart,
            onEnd,
            onStatus,
            fallbackError: reason,
          });
        },
      });
      return;
    }

    speakWithBrowser(clean, {
      accent,
      rate,
      seq,
      onStart,
      onEnd,
      onStatus,
      fallbackError: reason,
    });
  };

  try {
    for (let i = 0; i < modelsToTry.length; i += 1) {
      const ttsModel = modelsToTry[i];
      if (seq !== speechSeqId || timedOut) break;

      const res = await fetch(GEMINI_TTS_ENDPOINT, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': speechConfig.apiKey,
        },
        body: JSON.stringify({
          model: ttsModel,
          input: [
            {
              type: 'user_input',
              content: [
                {
                  type: 'text',
                  text: clean,
                  annotations: [{ type: 'speech_metadata', style }],
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [{ voice }],
          },
          stream: Boolean(ctx && typeof ReadableStream !== 'undefined'),
        }),
      });

      if (seq !== speechSeqId) {
        clearTimeout(timeoutTimer);
        if (activeAbort === controller) activeAbort = null;
        return;
      }

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const detail = String(errBody?.error?.message || '').slice(0, 120);
        if (res.status === 429) {
          rateLimitedTtsModels.set(ttsModel, Date.now() + 10 * 60 * 1000);
        }
        lastErrorMsg = formatTtsError(res.status, detail);
        if (res.status !== 503 && res.status !== 429) break;
        continue;
      }

      const contentType = String(res.headers.get('content-type') || '').toLowerCase();
      if (!ctx || !res.body || !contentType.includes('text/event-stream')) {
        // Resposta unary JSON
        clearTimeout(timeoutTimer);
        if (activeAbort === controller) activeAbort = null;
        const data = await res.json();
        const audioBlock = extractAudioFromInteraction(data);
        if (!audioBlock?.data) {
          lastErrorMsg = 'Resposta de áudio vazia';
          continue;
        }
        const entry = {
          kind: 'wav',
          buffer: base64ToArrayBuffer(audioBlock.data),
          mimeType: audioBlock.mimeType || 'audio/wav',
          model: ttsModel,
        };
        rememberTtsBuffer(cacheKey, entry);
        await playGeminiEntry(entry, clean, { accent, rate, playbackRate, voice, seq, onStart, onEnd, onStatus });
        return;
      }

      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let sseBuffer = '';
      let remainderByte = null;
      let nextPlayTime = 0;
      let lastNode = null;
      const allFloatChunks = [];
      let totalSamples = 0;
      let streamDone = false;

      const schedulePcmBase64 = (b64) => {
        if (seq !== speechSeqId) return;
        const rawBytes = decodeBase64Bytes(b64);
        let bytes = rawBytes;
        if (remainderByte !== null) {
          bytes = new Uint8Array(rawBytes.length + 1);
          bytes[0] = remainderByte;
          bytes.set(rawBytes, 1);
          remainderByte = null;
        }
        if (bytes.length % 2 === 1) {
          remainderByte = bytes[bytes.length - 1];
          bytes = bytes.subarray(0, bytes.length - 1);
        }
        if (bytes.length < 2) return;
        const samples = pcm16ToFloat32(bytes);
        if (!samples.length) return;

        allFloatChunks.push(samples);
        totalSamples += samples.length;

        const audioBuf = ctx.createBuffer(1, samples.length, 24000);
        audioBuf.getChannelData(0).set(samples);
        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.playbackRate.value = playbackRate;
        src.connect(ctx.destination);
        activeStreamNodes.add(src);
        lastNode = src;

        const now = ctx.currentTime;
        if (!firstChunkPlayed) {
          firstChunkPlayed = true;
          clearTimeout(timeoutTimer);
          emitSpeechBusy(false);
          onStatus?.({ engine: 'gemini', model: ttsModel, voice, error: '' });
          onStart?.();
          nextPlayTime = now + 0.025;
        } else {
          nextPlayTime = Math.max(now + 0.015, nextPlayTime);
        }

        src.onended = () => {
          activeStreamNodes.delete(src);
          if (streamDone && activeStreamNodes.size === 0 && seq === speechSeqId) {
            onEnd?.();
          }
        };
        src.start(nextPlayTime);
        nextPlayTime += audioBuf.duration / playbackRate;
      };

      const processLine = (line) => {
        if (!line.startsWith('data:')) return;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') return;
        let ev = null;
        try {
          ev = JSON.parse(payload);
        } catch {
          return;
        }
        const evType = ev?.event_type || ev?.type || '';
        if (evType === 'step.delta' && ev?.delta?.type === 'audio' && ev?.delta?.data) {
          schedulePcmBase64(ev.delta.data);
        }
      };

      while (seq === speechSeqId) {
        const { value, done } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });
        let nlIdx = sseBuffer.indexOf('\n');
        while (nlIdx !== -1) {
          const line = sseBuffer.slice(0, nlIdx).trim();
          sseBuffer = sseBuffer.slice(nlIdx + 1);
          processLine(line);
          nlIdx = sseBuffer.indexOf('\n');
        }
      }
      if (sseBuffer.trim()) processLine(sseBuffer.trim());
      streamDone = true;
      clearTimeout(timeoutTimer);
      if (activeAbort === controller) activeAbort = null;

      if (firstChunkPlayed) {
        if (totalSamples > 0) {
          const merged = new Float32Array(totalSamples);
          let offset = 0;
          for (const ch of allFloatChunks) {
            merged.set(ch, offset);
            offset += ch.length;
          }
          rememberTtsBuffer(cacheKey, {
            kind: 'pcm',
            samples: merged,
            sampleRate: 24000,
            model: ttsModel,
          });
        }
        if (activeStreamNodes.size === 0 && seq === speechSeqId) {
          onEnd?.();
        }
        return;
      }
      lastErrorMsg = 'Stream sem áudio';
    }

    fallbackNow(timedOut ? 'Gemini demorou (>3.5s) — usando voz instantânea' : (lastErrorMsg || 'Gemini TTS indisponível'));
  } catch (err) {
    if (timedOut) {
      fallbackNow('Gemini demorou (>3.5s) — usando voz instantânea');
      return;
    }
    if (err?.name === 'AbortError' || seq !== speechSeqId) {
      clearTimeout(timeoutTimer);
      if (activeAbort === controller) activeAbort = null;
      emitSpeechBusy(false);
      return;
    }
    fallbackNow(err?.message || 'Erro de rede ao conectar no Gemini TTS');
  }
}

async function speakWithGeminiTts(clean, { accent, rate, seq, waitForNeural = false, onStart, onEnd, onStatus }) {
  const voice = speechConfig.geminiVoice || 'Sulafat';
  const slowFlag = rate < 0.85 ? 'slow' : 'normal';
  const playbackRate = slowFlag === 'slow' ? 0.88 : 1.0;
  const cacheKey = geminiCacheKey(clean, accent, rate);

  const cached = ttsAudioCache.get(cacheKey);
  if (cached) {
    await playGeminiEntry(cached, clean, { accent, rate, playbackRate, voice, seq, onStart, onEnd, onStatus });
    return;
  }

  emitSpeechBusy(true);

  if (ttsInflight.has(cacheKey)) {
    const inflight = ttsInflight.get(cacheKey);
    const raceResult = await Promise.race([
      inflight,
      new Promise((resolve) => setTimeout(() => resolve({ timedOut: true }), waitForNeural ? 5000 : 3000)),
    ]);
    if (seq !== speechSeqId) return;
    if (raceResult?.ok && raceResult?.entry) {
      await playGeminiEntry(raceResult.entry, clean, { accent, rate, playbackRate, voice, seq, onStart, onEnd, onStatus });
      return;
    }
    if (raceResult?.timedOut) {
      emitSpeechBusy(false);
      speakWithBrowser(clean, {
        accent,
        rate,
        seq,
        onStart,
        onEnd,
        onStatus,
        fallbackError: 'Pré-carregamento demorou — usando voz instantânea',
      });
      return;
    }
  }

  await streamGeminiTts(clean, { accent, rate, playbackRate, voice, cacheKey, seq, waitForNeural, onStart, onEnd, onStatus });
}

function speakWithKokoro(clean, { accent, rate, seq, waitForNeural = false, onStart, onEnd, onStatus }) {
  const voice = resolveKokoroVoiceForAccent(accent);
  const slowFlag = rate < 0.85 ? 'slow' : 'normal';
  const speed = slowFlag === 'slow' ? 0.82 : 1.0;
  const cacheKey = `kokoro|${voice}|${slowFlag}|${clean}`;

  const cached = ttsAudioCache.get(cacheKey);
  if (cached) {
    onStatus?.({ engine: 'kokoro', model: 'Kokoro-82M Offline', voice, error: '' });
    playAudioBufferData(cached.buffer, cached.mimeType, {
      playbackRate: 1.0,
      seq,
      onStart,
      onEnd,
      onFail: () =>
        speakWithBrowser(clean, {
          accent,
          rate,
          seq,
          onStart,
          onEnd,
          onStatus,
          fallbackError: 'Falha ao reproduzir áudio Kokoro em cache',
        }),
    });
    return;
  }

  if (kokoroState !== 'ready' && !waitForNeural) {
    if (kokoroState === 'idle') {
      loadKokoroModel().catch(() => {});
    }
    speakWithBrowser(clean, {
      accent,
      rate,
      seq,
      onStart,
      onEnd,
      onStatus,
      fallbackError: kokoroState === 'loading' ? `Baixando Kokoro (${kokoroProgress}%)...` : '',
    });
    return;
  }

  (async () => {
    try {
      if (seq !== speechSeqId) return;
      if (kokoroState !== 'ready') {
        await loadKokoroModel();
      }
      if (seq !== speechSeqId) return;
      const worker = ensureKokoroWorker();
      const jobId = ++kokoroJobSeq;
      const result = await new Promise((resolve, reject) => {
        kokoroPendingJobs.set(jobId, { resolve, reject });
        worker.postMessage({ type: 'generate', id: jobId, text: clean, voice, speed });
      });
      if (!result || seq !== speechSeqId) return;
      const entry = {
        buffer: result.buffer,
        mimeType: result.mimeType || 'audio/wav',
        model: 'Kokoro-82M Offline',
      };
      rememberTtsBuffer(cacheKey, entry);
      onStatus?.({ engine: 'kokoro', model: 'Kokoro-82M Offline', voice, error: '' });
      playAudioBufferData(entry.buffer, entry.mimeType, {
        playbackRate: 1.0,
        seq,
        onStart,
        onEnd,
        onFail: () =>
          speakWithBrowser(clean, {
            accent,
            rate,
            seq,
            onStart,
            onEnd,
            onStatus,
            fallbackError: 'Navegador bloqueou reprodução do áudio',
          }),
      });
    } catch (err) {
      if (seq !== speechSeqId) return;
      speakWithBrowser(clean, {
        accent,
        rate,
        seq,
        onStart,
        onEnd,
        onStatus,
        fallbackError: String(err?.message || 'Erro ao gerar voz Kokoro-82M'),
      });
    }
  })();
}

export function speakText(text, { accent = 'en-US', rate = 1.0, waitForNeural = false, onStart, onEnd, onStatus } = {}) {
  const clean = String(text || '').trim();
  if (!clean) {
    onEnd?.();
    return false;
  }

  unlockAudio();
  stopSpeaking();
  const seq = speechSeqId;
  const prefix = langPrefixOf(accent);
  const isEs = prefix === 'es';

  if (prefix === 'pt') {
    return speakWithBrowser(clean, { accent: 'pt-BR', rate, seq, onStart, onEnd, onStatus });
  }

  if (speechConfig.voiceEngine === 'browser') {
    return speakWithBrowser(clean, { accent, rate, seq, onStart, onEnd, onStatus });
  }

  // Modo Estúdio Instantânea (0ms): usa MP3 neural pré-gerado quando selecionado (ou em auto)
  if (isStaticStudioEngine()) {
    const staticUrl = getStaticAudioUrl(clean, accent);
    if (staticUrl) {
      playStaticStudioAudio(staticUrl, clean, {
        accent,
        rate,
        seq,
        onStart,
        onEnd,
        onStatus,
        onFail: () => {
          if (seq !== speechSeqId) return;
          if (isGeminiVoiceActive()) {
            speakWithGeminiTts(clean, { accent, rate, seq, waitForNeural, onStart, onEnd, onStatus });
          } else if (prefix === 'en' && kokoroState === 'ready') {
            // Sem MP3 nem pacote: voz neural no aparelho antes da voz do sistema.
            speakWithKokoro(clean, { accent, rate, seq, waitForNeural, onStart, onEnd, onStatus });
          } else {
            if (prefix === 'en' && kokoroState === 'idle') loadKokoroModel().catch(() => {});
            speakWithBrowser(clean, { accent, rate, seq, onStart, onEnd, onStatus });
          }
        },
      });
      return true;
    }
    // Sem áudio estático (frase nova do tutor, palavra clicada fora do manifesto):
    // prefere a voz neural Kokoro no aparelho a cair na voz robótica do sistema.
    if (prefix === 'en' && !isGeminiVoiceActive()) {
      if (kokoroState === 'ready') {
        speakWithKokoro(clean, { accent, rate, seq, waitForNeural, onStart, onEnd, onStatus });
        return true;
      }
      if (kokoroState === 'idle') loadKokoroModel().catch(() => {});
    }
  }

  // Modo Gemini explícito: respeita 100% a voz escolhida pelo usuário (Charon, Sulafat, Kore, etc.)
  if (speechConfig.voiceEngine === 'gemini') {
    if (speechConfig.apiKey) {
      speakWithGeminiTts(clean, { accent, rate, seq, waitForNeural, onStart, onEnd, onStatus });
      return true;
    }
    return speakWithBrowser(clean, {
      accent,
      rate,
      seq,
      onStart,
      onEnd,
      onStatus,
      fallbackError: 'Cole sua chave Gemini acima para usar as 6 vozes ao vivo.',
    });
  }

  // Modo Kokoro explícito: respeita 100% a voz escolhida pelo usuário (só Inglês)
  if (speechConfig.voiceEngine === 'kokoro') {
    if (isEs) {
      if (speechConfig.apiKey) {
        speakWithGeminiTts(clean, { accent, rate, seq, waitForNeural, onStart, onEnd, onStatus });
        return true;
      }
      return speakWithBrowser(clean, { accent, rate, seq, onStart, onEnd, onStatus });
    }
    speakWithKokoro(clean, { accent, rate, seq, waitForNeural, onStart, onEnd, onStatus });
    return true;
  }

  // Modo auto para frases fora do manifesto: palavras curtas tocam 0ms pelo navegador
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  if (wordCount <= 2 && clean.length <= 18 && !ttsAudioCache.has(geminiCacheKey(clean, accent, rate))) {
    return speakWithBrowser(clean, { accent, rate, seq, onStart, onEnd, onStatus });
  }

  if (isGeminiVoiceActive()) {
    speakWithGeminiTts(clean, { accent, rate, seq, waitForNeural, onStart, onEnd, onStatus });
    return true;
  }

  return speakWithBrowser(clean, { accent, rate, seq, onStart, onEnd, onStatus });
}

export const speakEnglish = speakText;

// =========================================================
// Reconhecimento de Voz (STT / Microfone)
// =========================================================
export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startListening({ accent = 'en-US', onInterim, onFinal, onError, onEnd } = {}) {
  if (!isSpeechRecognitionSupported()) {
    onError?.('Seu navegador não suporta reconhecimento de voz nativo. Use Chrome/Edge ou digite sua resposta.');
    return { supported: false, stop: () => {} };
  }

  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new Rec();
  recognition.lang = accent;
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const piece = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += ` ${piece}`;
      } else {
        interim += piece;
      }
    }
    const combined = `${finalTranscript} ${interim}`.trim();
    if (interim) onInterim?.(combined);
    if (finalTranscript.trim()) onFinal?.(finalTranscript.trim());
  };

  recognition.onerror = (event) => {
    const code = event?.error;
    let msg = 'Não foi possível ouvir sua voz. Tente novamente ou digite.';
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      msg = 'Permissão de microfone negada no navegador. Libere o microfone ou digite sua resposta.';
    } else if (code === 'no-speech') {
      msg = 'Nenhuma fala detectada. Clique em gravar e fale um pouco mais perto do microfone.';
    } else if (code === 'network') {
      msg = 'Falha de rede no reconhecimento de voz. Você pode digitar para continuar normalmente.';
    }
    onError?.(msg);
  };

  recognition.onend = () => {
    onEnd?.(finalTranscript.trim());
  };

  try {
    recognition.start();
  } catch {
    onError?.('Não foi possível iniciar o microfone agora.');
  }

  return {
    supported: true,
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
  };
}

// =========================================================
// Gravação de Áudio (MediaRecorder) para "Ouvir minha voz"
// =========================================================
export async function startVoiceRecorder() {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === 'undefined'
  ) {
    return null;
  }

  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    const supportedMime = mimeCandidates.find(
      (m) => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(m)
    );
    const recorder = supportedMime
      ? new MediaRecorder(stream, { mimeType: supportedMime })
      : new MediaRecorder(stream);

    const stopTracks = () => {
      try {
        stream?.getTracks().forEach((t) => t.stop());
      } catch {
        // ignore
      }
    };

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    let settled = false;
    const stop = () =>
      new Promise((resolve) => {
        if (settled) {
          resolve(null);
          return;
        }
        settled = true;
        if (recorder.state === 'inactive') {
          stopTracks();
          resolve(null);
          return;
        }
        recorder.onstop = () => {
          stopTracks();
          if (chunks.length === 0) {
            resolve(null);
            return;
          }
          try {
            const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
            resolve(URL.createObjectURL(blob));
          } catch {
            resolve(null);
          }
        };
        try {
          recorder.stop();
        } catch {
          stopTracks();
          resolve(null);
        }
      });

    const cancel = () => {
      if (settled) return;
      settled = true;
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {
        // ignore
      }
      stopTracks();
    };

    recorder.start();
    return { stop, cancel };
  } catch {
    try {
      stream?.getTracks().forEach((t) => t.stop());
    } catch {
      // ignore
    }
    return null;
  }
}
