/**
 * Efeitos sonoros leves estilo Duolingo via Web Audio API (0ms, zero downloads).
 */

let sfxCtx = null;

function getSfxCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sfxCtx || sfxCtx.state === 'closed') {
    try {
      sfxCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sfxCtx.state === 'suspended') {
    sfxCtx.resume().catch(() => {});
  }
  return sfxCtx;
}

function playTone(ctx, freq, startOffset, duration, type = 'sine', peak = 0.08) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSfx(kind, enabled = true) {
  if (!enabled) return;
  const ctx = getSfxCtx();
  if (!ctx) return;
  try {
    if (kind === 'correct') {
      playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.09);     // C5
      playTone(ctx, 659.25, 0.09, 0.22, 'triangle', 0.09);  // E5
    } else if (kind === 'wrong') {
      playTone(ctx, 220, 0, 0.14, 'sawtooth', 0.045);       // A3
      playTone(ctx, 185, 0.11, 0.22, 'sawtooth', 0.04);     // F#3
    } else if (kind === 'complete') {
      playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.09);     // C5
      playTone(ctx, 659.25, 0.09, 0.14, 'triangle', 0.09);  // E5
      playTone(ctx, 783.99, 0.18, 0.16, 'triangle', 0.09);  // G5
      playTone(ctx, 1046.5, 0.28, 0.36, 'triangle', 0.1);   // C6
    }
  } catch {
    // ignore Web Audio errors
  }
}
