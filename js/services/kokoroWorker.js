/**
 * Dedicated Web Worker for Kokoro-82M ONNX TTS so WASM inference
 * NEVER blocks or freezes the main browser UI thread.
 */

let ttsInstance = null;
let loadPromise = null;
let isGenerating = false;
let pendingJob = null;

async function importKokoro() {
  try {
    return await import('https://cdn.jsdelivr.net/npm/kokoro-js/+esm');
  } catch {
    return await import('https://esm.sh/kokoro-js');
  }
}

async function ensureLoaded() {
  if (ttsInstance) return ttsInstance;
  if (loadPromise) return loadPromise;

  const fileProgress = new Map();
  let maxPct = 2;

  loadPromise = (async () => {
    try {
      self.postMessage({ type: 'progress', progress: maxPct });
      const mod = await importKokoro();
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
            maxPct = Math.max(maxPct, Math.min(99, avg));
            self.postMessage({ type: 'progress', progress: maxPct });
          }
        },
      });
      ttsInstance = tts;
      self.postMessage({ type: 'progress', progress: 100 });
      self.postMessage({ type: 'ready' });
      return tts;
    } catch (err) {
      loadPromise = null;
      const message = String(err?.message || 'Erro ao carregar modelo de voz Kokoro.');
      self.postMessage({ type: 'error', message });
      throw err;
    }
  })();

  return loadPromise;
}

async function toWavArrayBuffer(audio) {
  if (typeof audio?.toWav === 'function') {
    const wav = audio.toWav();
    if (wav instanceof ArrayBuffer) return wav;
    if (ArrayBuffer.isView(wav)) {
      return wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength);
    }
  }
  if (typeof audio?.toBlob === 'function') {
    const blob = audio.toBlob();
    return await blob.arrayBuffer();
  }
  throw new Error('Formato de áudio inválido retornado pelo Kokoro.');
}

async function runNextJob() {
  if (isGenerating || !pendingJob) return;
  const job = pendingJob;
  pendingJob = null;
  isGenerating = true;

  try {
    const tts = await ensureLoaded();
    const audio = await tts.generate(job.text, {
      voice: job.voice,
      speed: job.speed,
    });
    const buffer = await toWavArrayBuffer(audio);
    self.postMessage({ type: 'audio', id: job.id, buffer, mimeType: 'audio/wav' }, [buffer]);
  } catch (err) {
    self.postMessage({
      type: 'gen-error',
      id: job.id,
      message: String(err?.message || 'Erro ao gerar áudio Kokoro.'),
    });
  } finally {
    isGenerating = false;
    if (pendingJob) {
      runNextJob();
    }
  }
}

self.onmessage = (event) => {
  const msg = event?.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'load') {
    ensureLoaded().catch(() => {});
    return;
  }

  if (msg.type === 'generate') {
    // Se já houver um job aguardando, descarta o antigo (zero fila acumulada!)
    if (pendingJob) {
      self.postMessage({ type: 'gen-skipped', id: pendingJob.id });
    }
    pendingJob = {
      id: msg.id,
      text: msg.text,
      voice: msg.voice,
      speed: msg.speed,
    };
    runNextJob();
  }
};
