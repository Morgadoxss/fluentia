/**
 * Utilitários de sanitização, áudio TTS (Web Speech API),
 * reconhecimento de voz (SpeechRecognition) e avaliação de pronúncia
 * palavra por palavra estilo ELSA Speak.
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
    .trim();

  for (const [rx, rep] of contractions) {
    s = s.replace(rx, rep);
  }

  return s
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isSameEnglishAnswer(userText, targetText) {
  return normalizeText(userText) === normalizeText(targetText);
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
      tipPt: 'Não captamos sua fala. Tente falar mais perto do microfone ou digite para testar.',
    };
  }

  let totalSim = 0;
  let usedIndexes = new Set();
  const words = rawTargets.map((raw, idx) => {
    const cleanTarget = raw.toLowerCase().replace(/[^a-z0-9']/g, '');
    const normTarget = normalizeText(raw);

    // Procurar melhor correspondência próxima no texto falado
    let bestSim = 0;
    let bestWord = '';
    let bestIdx = -1;

    for (let j = 0; j < spokenWords.length; j += 1) {
      if (usedIndexes.has(j)) continue;
      const distPenalty = Math.abs(j - idx) > 3 ? 0.12 : 0;
      const sim = Math.max(
        wordSimilarity(cleanTarget.replace(/[^a-z0-9]/g, ''), spokenWords[j]),
        wordSimilarity(normTarget.replace(/\s+/g, ''), spokenWords[j])
      ) - distPenalty;

      if (sim > bestSim) {
        bestSim = sim;
        bestWord = spokenWords[j];
        bestIdx = j;
      }
    }

    if (bestIdx !== -1 && bestSim >= 0.45) {
      usedIndexes.add(bestIdx);
    }

    const clamped = Math.max(0, Math.min(1, bestSim));
    totalSim += clamped;
    const status = clamped >= 0.85 ? 'correct' : clamped >= 0.55 ? 'close' : 'missing';
    return {
      target: raw,
      spoken: bestWord,
      status,
      similarity: Math.round(clamped * 100),
    };
  });

  const overallScore = rawTargets.length ? Math.round((totalSim / rawTargets.length) * 100) : 0;
  const lengthRatio = Math.min(1, spokenWords.length / Math.max(1, rawTargets.length));
  const fluencyScore = Math.round(overallScore * 0.72 + lengthRatio * 100 * 0.28);

  const missed = words.filter((w) => w.status === 'missing').map((w) => w.target.replace(/[^a-zA-Z'-]/g, ''));
  const close = words.filter((w) => w.status === 'close').map((w) => w.target.replace(/[^a-zA-Z'-]/g, ''));

  let tipPt = 'Pronúncia excelente! Ritmo natural e palavras muito bem articuladas.';
  if (missed.length > 0) {
    tipPt = `Foque nas palavras em vermelho: ${missed.slice(0, 3).join(', ')}. Ouça no modo devagar e repita!`;
  } else if (close.length > 0) {
    tipPt = `Quase perfeito! Dê uma polida nas palavras em amarelo: ${close.slice(0, 3).join(', ')}.`;
  }

  return { overallScore, fluencyScore, words, tipPt };
}

// =========================================================
// Síntese de Voz (Gemini 3.8 Flash TTS Neural + Ranking Neural do Navegador)
// =========================================================
const GEMINI_TTS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const GEMINI_TTS_PRIMARY_MODEL = 'gemini-3.8-flash-tts';
const GEMINI_TTS_FALLBACK_MODEL = 'gemini-3.8-flash-lite-tts';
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
  { id: 'af_heart', label: 'Heart (US Feminina · ultra-natural #1)', lang: 'en-US' },
  { id: 'af_bella', label: 'Bella (US Feminina · calorosa)', lang: 'en-US' },
  { id: 'am_michael', label: 'Michael (US Masculina · natural)', lang: 'en-US' },
  { id: 'bf_emma', label: 'Emma (UK Feminina · britânica natural)', lang: 'en-GB' },
  { id: 'bm_george', label: 'George (UK Masculina · britânica natural)', lang: 'en-GB' },
];

let speechConfig = {
  apiKey: '',
  voiceEngine: 'auto', // 'auto' | 'kokoro' | 'gemini' | 'browser'
  geminiVoice: 'Sulafat',
  kokoroVoice: 'af_heart',
  browserVoiceName: '',
};

let kokoroInstance = null;
let kokoroLoadPromise = null;
let kokoroState = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
let kokoroProgress = 0;
let kokoroError = '';
let kokoroGenChain = Promise.resolve();
const voiceStatusListeners = new Set();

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
    ready: kokoroState === 'ready' && Boolean(kokoroInstance),
  };
}

export function subscribeVoiceStatus(fn) {
  voiceStatusListeners.add(fn);
  fn(getKokoroStatus());
  return () => voiceStatusListeners.delete(fn);
}

async function importKokoroModule() {
  try {
    return await import('https://cdn.jsdelivr.net/npm/kokoro-js/+esm');
  } catch {
    return await import('https://esm.sh/kokoro-js');
  }
}

export async function loadKokoroModel(onProgress) {
  if (kokoroInstance) return kokoroInstance;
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

  const fileProgress = new Map();
  kokoroLoadPromise = (async () => {
    try {
      const mod = await importKokoroModule();
      const KokoroTTS = mod?.KokoroTTS || mod?.default?.KokoroTTS;
      if (!KokoroTTS) throw new Error('Falha ao carregar biblioteca Kokoro-js.');
      const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (info) => {
          if (info && info.file && typeof info.progress === 'number') {
            fileProgress.set(info.file, Math.max(0, Math.min(100, info.progress)));
            const vals = Array.from(fileProgress.values());
            const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
            kokoroProgress = Math.max(kokoroProgress, Math.min(99, avg));
            emitVoiceStatus();
            onProgress?.(getKokoroStatus());
          }
        },
      });
      kokoroInstance = tts;
      kokoroState = 'ready';
      kokoroProgress = 100;
      kokoroError = '';
      emitVoiceStatus();
      onProgress?.(getKokoroStatus());
      return tts;
    } catch (err) {
      kokoroState = 'error';
      kokoroError = String(err?.message || 'Erro ao baixar modelo de voz Kokoro.');
      kokoroLoadPromise = null;
      emitVoiceStatus();
      onProgress?.(getKokoroStatus());
      throw err;
    }
  })();

  return kokoroLoadPromise;
}

export async function activateKokoroVoice(onProgress) {
  return loadKokoroModel(onProgress);
}

let cachedVoices = [];
let activeAudioEl = null;
let activeAbort = null;
let speechSeqId = 0;
const ttsBlobCache = new Map();

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices() || [];
  };
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function configureSpeechEngine(cfg = {}) {
  speechConfig = {
    apiKey: String(cfg.apiKey ?? speechConfig.apiKey ?? '').trim(),
    voiceEngine: ['auto', 'kokoro', 'gemini', 'browser'].includes(cfg.voiceEngine)
      ? cfg.voiceEngine
      : (speechConfig.voiceEngine || 'auto'),
    geminiVoice: String(cfg.geminiVoice ?? speechConfig.geminiVoice ?? 'Sulafat') || 'Sulafat',
    kokoroVoice: String(cfg.kokoroVoice ?? speechConfig.kokoroVoice ?? 'af_heart') || 'af_heart',
    browserVoiceName: String(cfg.browserVoiceName ?? speechConfig.browserVoiceName ?? ''),
  };
}

function scoreBrowserVoice(v, accent) {
  const name = String(v?.name || '').toLowerCase();
  const lang = String(v?.lang || '').toLowerCase();
  const target = String(accent || 'en-US').toLowerCase();

  let score = 0;
  if (lang === target) score += 40;
  else if (lang.startsWith('en-us') || lang.startsWith('en-gb')) score += 20;
  else if (lang.startsWith('en')) score += 8;

  // Priorizar vozes neurais / naturais reais
  if (/online\s*\(natural\)|natural|neural/i.test(name)) score += 90;
  if (/google us english|google uk english/i.test(name)) score += 70;
  else if (/^google /i.test(name)) score += 55;
  if (/\b(enhanced|premium)\b/i.test(name)) score += 60;
  if (/\b(samantha|daniel|ava|allison|karen|serena|oliver|moira|aria|guy|jenny|libby|sonia|ryan)\b/i.test(name)) {
    score += 32;
  }

  // Penalizar fortemente vozes robóticas antigas (SAPI5 legado)
  if (/microsoft\s+(david|zira|mark|hazel|george|susan|richard|james|linda|heera)/i.test(name) && !/natural|online/i.test(name)) {
    score -= 70;
  }
  if (/espeak|festival|desktop/i.test(name) && !/natural|online/i.test(name)) {
    score -= 40;
  }

  return score;
}

export function getRankedEnglishVoices(accent = 'en-US') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = cachedVoices.length ? cachedVoices : window.speechSynthesis.getVoices();
  return voices
    .filter((v) => String(v?.lang || '').toLowerCase().startsWith('en'))
    .map((v) => ({ voice: v, score: scoreBrowserVoice(v, accent) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.voice);
}

function pickBestBrowserVoice(accent) {
  const ranked = getRankedEnglishVoices(accent);
  if (ranked.length === 0) return null;
  if (speechConfig.browserVoiceName) {
    const chosen = ranked.find((v) => v.name === speechConfig.browserVoiceName);
    if (chosen) return chosen;
  }
  return ranked[0];
}

export function isKokoroVoiceActive() {
  if (speechConfig.voiceEngine === 'kokoro') return true;
  if (speechConfig.voiceEngine === 'auto' && !speechConfig.apiKey && kokoroState === 'ready') return true;
  return false;
}

export function isGeminiVoiceActive() {
  return (
    Boolean(speechConfig.apiKey) &&
    (speechConfig.voiceEngine === 'gemini' || speechConfig.voiceEngine === 'auto')
  );
}

export function isNeuralVoiceReady() {
  return isGeminiVoiceActive() || kokoroState === 'ready';
}

function resolveKokoroVoiceForAccent(accent) {
  const chosen = speechConfig.kokoroVoice || 'af_heart';
  if (accent === 'en-GB' && chosen === 'af_heart') return 'bf_emma';
  if (accent === 'en-US' && chosen === 'bf_emma' && speechConfig.kokoroVoice === '') return 'af_heart';
  return chosen;
}

export function getActiveVoiceSummary(accent = 'en-US') {
  if (speechConfig.voiceEngine === 'kokoro') {
    const kv = resolveKokoroVoiceForAccent(accent);
    if (kokoroState === 'ready') {
      return `✨ Voz Humana Grátis ativa (Kokoro-82M · ${kv})`;
    }
    if (kokoroState === 'loading') {
      return `⏳ Baixando Voz Humana Grátis (Kokoro-82M)... ${kokoroProgress}%`;
    }
    if (kokoroState === 'error') {
      return `⚠️ Falha ao carregar Kokoro (${kokoroError}) — usando navegador por enquanto.`;
    }
    return `🎙️ Kokoro-82M selecionado (${kv}) — clique em "▶ Ouvir teste de voz" ou "Voz Humana" no topo para baixar uma única vez.`;
  }
  if (isGeminiVoiceActive()) {
    return `✨ Voz Neural Gemini ativa (${GEMINI_TTS_PRIMARY_MODEL} · ${speechConfig.geminiVoice})`;
  }
  if (speechConfig.voiceEngine === 'auto' && kokoroState === 'ready') {
    const kv = resolveKokoroVoiceForAccent(accent);
    return `✨ Voz Humana Grátis ativa (Kokoro-82M · ${kv})`;
  }
  if (speechConfig.voiceEngine === 'gemini' && !speechConfig.apiKey) {
    return '⚠️ Cole sua chave Gemini acima para ativar a Voz Neural (ou escolha Kokoro-82M grátis!).';
  }
  const best = pickBestBrowserVoice(accent);
  if (best) {
    const isNatural = /natural|neural|google|enhanced|premium/i.test(best.name);
    return `${isNatural ? '🟢' : '🌐'} Navegador: ${best.name} (${best.lang})${isNatural ? '' : ' — clique em "🎙️ Voz Humana" no topo para ativar voz neural grátis!'}`;
  }
  return '🌐 Voz padrão do navegador — clique em "🎙️ Voz Humana" no topo para ativar voz neural grátis!';
}

function base64ToBlob(base64, mimeType = 'audio/wav') {
  const binStr = atob(base64);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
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

function rememberTtsUrl(cacheKey, url) {
  if (ttsBlobCache.size >= TTS_CACHE_LIMIT) {
    const oldestKey = ttsBlobCache.keys().next().value;
    const oldestUrl = ttsBlobCache.get(oldestKey);
    ttsBlobCache.delete(oldestKey);
    try {
      URL.revokeObjectURL(oldestUrl);
    } catch {
      // ignore
    }
  }
  ttsBlobCache.set(cacheKey, url);
}

export function stopSpeaking() {
  speechSeqId += 1;
  if (activeAbort) {
    try {
      activeAbort.abort();
    } catch {
      // ignore
    }
    activeAbort = null;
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
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function speakWithBrowser(clean, { accent, rate, seq, onStart, onEnd, onStatus, fallbackError = '' }) {
  if (seq !== speechSeqId) return false;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStatus?.({ engine: 'browser', model: '', voice: 'indisponível', error: fallbackError });
    onEnd?.();
    return false;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = accent;
  utter.rate = rate;
  utter.pitch = 1.0;

  const preferred = pickBestBrowserVoice(accent);
  if (preferred) utter.voice = preferred;
  onStatus?.({
    engine: 'browser',
    model: 'speechSynthesis',
    voice: preferred ? preferred.name : 'padrão do sistema',
    error: fallbackError,
  });
  utter.onstart = () => {
    if (seq === speechSeqId) onStart?.();
  };
  utter.onend = () => {
    if (seq === speechSeqId) onEnd?.();
  };
  utter.onerror = () => {
    if (seq === speechSeqId) onEnd?.();
  };

  window.speechSynthesis.speak(utter);
  return true;
}

function playAudioUrl(url, { playbackRate = 1.0, seq, onStart, onEnd, onFail }) {
  if (seq !== speechSeqId) return;
  const audio = new Audio(url);
  audio.playbackRate = playbackRate;
  activeAudioEl = audio;
  audio.onplay = () => {
    if (seq === speechSeqId) onStart?.();
  };
  audio.onended = () => {
    if (activeAudioEl === audio) activeAudioEl = null;
    if (seq === speechSeqId) onEnd?.();
  };
  audio.onerror = () => {
    if (activeAudioEl === audio) activeAudioEl = null;
    if (seq === speechSeqId) onFail?.();
  };
  audio.play().catch(() => {
    if (activeAudioEl === audio) activeAudioEl = null;
    if (seq === speechSeqId) onFail?.();
  });
}

async function speakWithGeminiTts(clean, { accent, rate, seq, onStart, onEnd, onStatus }) {
  const voice = speechConfig.geminiVoice || 'Sulafat';
  const slowFlag = rate < 0.85 ? 'slow' : 'normal';
  const cacheKey = `${GEMINI_TTS_PRIMARY_MODEL}|${voice}|${accent}|${slowFlag}|${clean}`;
  const playbackRate = rate < 0.85 ? 0.88 : 1.0;

  const cachedEntry = ttsBlobCache.get(cacheKey);
  if (cachedEntry) {
    const cachedUrl = typeof cachedEntry === 'string' ? cachedEntry : cachedEntry.url;
    const cachedModel = typeof cachedEntry === 'string' ? GEMINI_TTS_PRIMARY_MODEL : cachedEntry.model;
    onStatus?.({ engine: 'gemini', model: cachedModel, voice, error: '' });
    playAudioUrl(cachedUrl, {
      playbackRate,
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
          fallbackError: 'Falha ao reproduzir áudio em cache',
        }),
    });
    return;
  }

  const controller = new AbortController();
  activeAbort = controller;

  const accentStyle =
    accent === 'en-GB'
      ? 'warm, friendly native British English speaker, relaxed and natural everyday conversation'
      : 'warm, friendly native American English speaker, relaxed and natural everyday conversation';
  const style =
    slowFlag === 'slow'
      ? 'warm, patient native English tutor speaking slowly and clearly with natural intonation'
      : accentStyle;

  const modelsToTry = [GEMINI_TTS_PRIMARY_MODEL, GEMINI_TTS_FALLBACK_MODEL];
  let lastErrorMsg = '';

  try {
    for (let i = 0; i < modelsToTry.length; i += 1) {
      const ttsModel = modelsToTry[i];
      if (seq !== speechSeqId) return;
      const res = await fetch(GEMINI_TTS_ENDPOINT, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': speechConfig.apiKey,
        },
        body: JSON.stringify({
          model: ttsModel,
          store: false,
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
      if (seq !== speechSeqId) return;
      if (res.ok) {
        if (activeAbort === controller) activeAbort = null;
        const data = await res.json();
        const audioBlock = extractAudioFromInteraction(data);
        if (!audioBlock?.data) {
          lastErrorMsg = 'Resposta de áudio vazia';
          continue;
        }
        const blob = base64ToBlob(audioBlock.data, audioBlock.mimeType);
        const url = URL.createObjectURL(blob);
        rememberTtsUrl(cacheKey, url);
        onStatus?.({ engine: 'gemini', model: ttsModel, voice, error: '' });
        playAudioUrl(url, {
          playbackRate,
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
        return;
      }
      const errBody = await res.json().catch(() => ({}));
      const detail = String(errBody?.error?.message || '').slice(0, 120);
      lastErrorMsg = `HTTP ${res.status}${detail ? ` — ${detail}` : ''}`;
      if (res.status !== 503 && res.status !== 429) {
        break;
      }
    }
    if (activeAbort === controller) activeAbort = null;
    speakWithBrowser(clean, { accent, rate, seq, onStart, onEnd, onStatus, fallbackError: lastErrorMsg });
  } catch (err) {
    if (activeAbort === controller) activeAbort = null;
    if (err?.name === 'AbortError' || seq !== speechSeqId) return;
    speakWithBrowser(clean, {
      accent,
      rate,
      seq,
      onStart,
      onEnd,
      onStatus,
      fallbackError: err?.message || 'Erro de rede ao conectar no Gemini TTS',
    });
  }
}

function speakWithKokoro(clean, { accent, rate, seq, waitForNeural = false, onStart, onEnd, onStatus }) {
  const voice = resolveKokoroVoiceForAccent(accent);
  const slowFlag = rate < 0.85 ? 'slow' : 'normal';
  const speed = slowFlag === 'slow' ? 0.8 : 1.0;
  const cacheKey = `kokoro|${voice}|${slowFlag}|${clean}`;

  const cachedUrl = ttsBlobCache.get(cacheKey);
  if (cachedUrl) {
    onStatus?.({ engine: 'kokoro', model: 'Kokoro-82M Neural', voice, error: '' });
    playAudioUrl(cachedUrl, {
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

  if (!kokoroInstance && !waitForNeural) {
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
      fallbackError: kokoroState === 'loading' ? `Baixando Voz Humana (${kokoroProgress}%)...` : '',
    });
    return;
  }

  kokoroGenChain = kokoroGenChain
    .then(async () => {
      if (seq !== speechSeqId) return;
      const tts = kokoroInstance || (await loadKokoroModel());
      if (seq !== speechSeqId) return;
      const audio = await tts.generate(clean, { voice, speed });
      if (seq !== speechSeqId) return;
      const blob =
        typeof audio?.toBlob === 'function'
          ? audio.toBlob()
          : new Blob([audio.toWav()], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      rememberTtsUrl(cacheKey, url);
      onStatus?.({ engine: 'kokoro', model: 'Kokoro-82M Neural', voice, error: '' });
      playAudioUrl(url, {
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
    })
    .catch((err) => {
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
    });
}

export function speakEnglish(text, { accent = 'en-US', rate = 1.0, waitForNeural = false, onStart, onEnd, onStatus } = {}) {
  const clean = String(text || '').trim();
  if (!clean) {
    onEnd?.();
    return false;
  }

  stopSpeaking();
  const seq = speechSeqId;

  if (speechConfig.voiceEngine === 'kokoro') {
    speakWithKokoro(clean, { accent, rate, seq, waitForNeural, onStart, onEnd, onStatus });
    return true;
  }

  if (isGeminiVoiceActive()) {
    speakWithGeminiTts(clean, { accent, rate, seq, onStart, onEnd, onStatus });
    return true;
  }

  if (speechConfig.voiceEngine === 'auto' && kokoroState === 'ready') {
    speakWithKokoro(clean, { accent, rate, seq, waitForNeural, onStart, onEnd, onStatus });
    return true;
  }

  return speakWithBrowser(clean, { accent, rate, seq, onStart, onEnd, onStatus });
}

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
