/**
 * Efeitos sonoros leves estilo Duolingo via Web Audio API (0ms, zero downloads),
 * com desbloqueio no primeiro toque e fallback PCM WAV para celular.
 */

let sfxCtx = null;
const wavCache = new Map();

const SOUND_SPECS = {
  correct: {
    vibrate: 30,
    notes: [
      { freq: 523.25, overtone: 1046.5, start: 0, dur: 0.14, gain: 0.34, wave: 'triangle' }, // C5
      { freq: 659.25, overtone: 1318.5, start: 0.085, dur: 0.16, gain: 0.35, wave: 'triangle' }, // E5
      { freq: 783.99, overtone: 1567.98, start: 0.17, dur: 0.24, gain: 0.36, wave: 'triangle' }, // G5
    ],
  },
  wrong: {
    vibrate: [55, 35, 70],
    notes: [
      { freq: 220, secondFreq: 164.81, start: 0, dur: 0.16, gain: 0.32, wave: 'sawtooth', lowpass: 950 }, // A3 + E3
      { freq: 174.61, secondFreq: 130.81, start: 0.15, dur: 0.24, gain: 0.32, wave: 'sawtooth', lowpass: 950 }, // F3 + C3
    ],
  },
  complete: {
    vibrate: [40, 30, 60],
    notes: [
      { freq: 523.25, overtone: 1046.5, start: 0, dur: 0.13, gain: 0.34, wave: 'triangle' }, // C5
      { freq: 659.25, overtone: 1318.5, start: 0.1, dur: 0.13, gain: 0.35, wave: 'triangle' }, // E5
      { freq: 783.99, overtone: 1567.98, start: 0.2, dur: 0.15, gain: 0.36, wave: 'triangle' }, // G5
      { freq: 1046.5, overtone: 2093.0, start: 0.31, dur: 0.34, gain: 0.36, wave: 'triangle' }, // C6
    ],
  },
};

function getAudioContextCtor() {
  if (typeof window === 'undefined') return null;
  return window.AudioContext || window.webkitAudioContext || null;
}

function getSfxCtx() {
  const AudioCtx = getAudioContextCtor();
  if (!AudioCtx) return null;
  if (!sfxCtx || sfxCtx.state === 'closed') {
    try {
      sfxCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sfxCtx;
}

function sampleWave(type, phase) {
  const p = phase - Math.floor(phase);
  if (type === 'triangle') return 1 - 4 * Math.abs(p - 0.5);
  if (type === 'sawtooth') {
    // Suavizado com seno para lembrar buzzer quente sem aspereza.
    return (2 * p - 1) * 0.55 + Math.sin(phase * 2 * Math.PI) * 0.45;
  }
  return Math.sin(phase * 2 * Math.PI);
}

function buildWavDataUri(kind) {
  if (wavCache.has(kind)) return wavCache.get(kind);
  const spec = SOUND_SPECS[kind];
  if (!spec) return '';
  const sampleRate = 22050;
  const totalSec = Math.max(...spec.notes.map((n) => n.start + n.dur)) + 0.04;
  const totalSamples = Math.ceil(totalSec * sampleRate);
  const pcm = new Float32Array(totalSamples);

  for (const n of spec.notes) {
    const startIdx = Math.floor(n.start * sampleRate);
    const len = Math.floor(n.dur * sampleRate);
    for (let i = 0; i < len && startIdx + i < totalSamples; i += 1) {
      const t = i / sampleRate;
      const attack = Math.min(1, t / 0.012);
      const release = Math.max(0, 1 - t / n.dur);
      const env = attack * Math.pow(release, 1.35);
      let s = sampleWave(n.wave, n.freq * t) * 0.72;
      if (n.overtone) s += Math.sin(n.overtone * t * 2 * Math.PI) * 0.22;
      if (n.secondFreq) s += sampleWave('triangle', n.secondFreq * t) * 0.38;
      pcm[startIdx + i] += s * n.gain * env;
    }
  }

  const dataLen = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataLen);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataLen, true);

  let maxAbs = 0;
  for (let i = 0; i < totalSamples; i += 1) {
    const a = Math.abs(pcm[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const normScale = maxAbs > 0.001 ? 0.88 / maxAbs : 1;

  let pos = 44;
  for (let i = 0; i < totalSamples; i += 1) {
    const clamped = Math.max(-0.92, Math.min(0.92, pcm[i] * normScale));
    view.setInt16(pos, Math.round(clamped * 32767), true);
    pos += 2;
  }

  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  const uri = `data:audio/wav;base64,${typeof btoa === 'function' ? btoa(binary) : ''}`;
  wavCache.set(kind, uri);
  return uri;
}

const audioElements = new Map();

function ensureAudioSession() {
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession && navigator.audioSession.type !== 'playback') {
      navigator.audioSession.type = 'playback';
    }
  } catch {
    // ignore unsupported audioSession
  }
}

function getAudioEl(kind) {
  if (typeof Audio === 'undefined') return null;
  let el = audioElements.get(kind);
  if (!el) {
    const uri = buildWavDataUri(kind);
    if (!uri) return null;
    el = new Audio(uri);
    el.preload = 'auto';
    el.volume = 1;
    audioElements.set(kind, el);
  }
  return el;
}

function playWebAudioFallback(kind) {
  const ctx = getSfxCtx();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running') scheduleWebAudio(ctx, kind);
        })
        .catch(() => {});
      return;
    }
    scheduleWebAudio(ctx, kind);
  } catch {
    // ignore Web Audio fallback errors
  }
}

function playTone(ctx, dest, freq, startOffset, duration, type = 'triangle', peak = 0.34) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

function scheduleWebAudio(ctx, kind) {
  const spec = SOUND_SPECS[kind];
  if (!spec) return;
  const master = ctx.createGain();
  master.gain.value = 0.95;
  master.connect(ctx.destination);

  for (const n of spec.notes) {
    let dest = master;
    if (n.lowpass && typeof ctx.createBiquadFilter === 'function') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = n.lowpass;
      filter.connect(master);
      dest = filter;
    }
    playTone(ctx, dest, n.freq, n.start, n.dur, n.wave, n.gain);
    if (n.overtone) {
      playTone(ctx, dest, n.overtone, n.start, n.dur * 0.9, 'sine', n.gain * 0.28);
    }
    if (n.secondFreq) {
      playTone(ctx, dest, n.secondFreq, n.start, n.dur, 'triangle', n.gain * 0.55);
    }
  }
}

export function unlockSfx() {
  ensureAudioSession();
  for (const kind of Object.keys(SOUND_SPECS)) {
    const el = getAudioEl(kind);
    if (el && el.readyState === 0) {
      try { el.load(); } catch { /* ignore */ }
    }
  }
  const ctx = getSfxCtx();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (typeof ctx.createBuffer === 'function' && typeof ctx.createBufferSource === 'function') {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    }
  } catch {
    // ignore Web Audio unlock errors
  }
}

export function playSfx(kind, enabled = true) {
  if (!enabled || !SOUND_SPECS[kind]) return;
  ensureAudioSession();
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(SOUND_SPECS[kind].vibrate);
    }
  } catch {
    // ignore vibration errors
  }
  // Toca primeiro via HTML5 <audio> (mesmo canal de mídia das vozes no Android/iOS).
  const el = getAudioEl(kind);
  if (el) {
    try {
      el.currentTime = 0;
      el.volume = 1;
      const promise = el.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => playWebAudioFallback(kind));
      }
      return;
    } catch {
      playWebAudioFallback(kind);
      return;
    }
  }
  playWebAudioFallback(kind);
}
