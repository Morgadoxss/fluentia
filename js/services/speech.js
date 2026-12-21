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
// Síntese de Voz (TTS)
// =========================================================
let cachedVoices = [];
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices() || [];
  };
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakEnglish(text, { accent = 'en-US', rate = 1.0, onStart, onEnd } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return false;
  }

  const clean = String(text || '').trim();
  if (!clean) return false;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = accent;
  utter.rate = rate;
  utter.pitch = 1.0;

  const voices = cachedVoices.length ? cachedVoices : window.speechSynthesis.getVoices();
  const exact = voices.filter((v) => v.lang.toLowerCase() === accent.toLowerCase());
  const prefix = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const preferred =
    exact.find((v) => /natural|neural|aria|guy|jenny|google|samantha|daniel/i.test(v.name)) ||
    exact[0] ||
    prefix[0];

  if (preferred) utter.voice = preferred;
  utter.onstart = () => onStart?.();
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utter);
  return true;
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
