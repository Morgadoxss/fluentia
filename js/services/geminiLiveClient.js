/**
 * Cliente WebSocket em tempo real para a Gemini 4 Live API (`models/gemini-4-live`).
 * Áudio bidirecional simultâneo:
 * - Entrada: microfone PCM 16-bit LE mono 16 kHz via AudioWorklet (com fallback ScriptProcessorNode)
 * - Saída: áudio PCM 16-bit LE mono 24 kHz em fila contínua (gapless) + barge-in instantâneo
 * - Transcrição ao vivo de entrada (aluno) e saída (tutor)
 * - Regras rígidas anti-invenção: nunca corrige frase já correta nem inventa erros
 */

export const GEMINI_LIVE_MODEL = 'gemini-4-live';

const LIVE_WS_ENDPOINT =
  'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';

export const GEMINI_LIVE_VOICES = [
  { id: 'Sulafat', label: 'Sulafat', desc: 'Quente e acolhedora (padrão)' },
  { id: 'Aoede', label: 'Aoede', desc: 'Natural e expressiva' },
  { id: 'Kore', label: 'Kore', desc: 'Clara e objetiva' },
  { id: 'Leda', label: 'Leda', desc: 'Jovem e fluida' },
  { id: 'Zephyr', label: 'Zephyr', desc: 'Brilhante e leve' },
  { id: 'Achird', label: 'Achird', desc: 'Amigável e leve' },
  { id: 'Puck', label: 'Puck', desc: 'Energética e descontraída' },
  { id: 'Charon', label: 'Charon', desc: 'Calma e firme (masculina)' },
  { id: 'Fenrir', label: 'Fenrir', desc: 'Profunda e direta (masculina)' },
];

const LEVEL_GUIDES = {
  iniciante: 'A1–A2 (Iniciante): frases curtas, vocabulário cotidiano, fale um pouco mais devagar e ajude em português quando necessário.',
  intermediario: 'B1 (Intermediário): ritmo natural moderado, corrija erros reais de tempos verbais, preposições e falsos cognatos.',
  avancado: 'B2 (Avançado): conversa natural fluida, foque em precisão gramatical, colocação de palavras e expressões idiomáticas reais.',
  fluente: 'C1 (Fluente): conversa em ritmo nativo, corrija apenas deslizes genuínos ou escolhas claramente não naturais.',
  nativo: 'C2 (Nativo): diálogo espontâneo de alto nível, observe sutilezas de registro e nuance somente quando houver ganho real.',
};

const TUTOR_PERSONAS = {
  maya: 'Maya: tutora parceira acolhedora, clara, paciente e super didática.',
  marcus: 'Marcus: coach executivo direto e estratégico, focado em clareza, entrevistas e reuniões.',
  jake: 'Jake: tutor nativo descontraído, focado em ritmo real, contrações e expressões do dia a dia.',
  oddi_leve:
    'Oddi (Modo Leve): professor brasileiro bem-humorado e levemente sarcástico, mas justo e respeitoso.',
  oddi_raiz:
    'Oddi (Sem Filtro): professor brasileiro exigente e engraçado que puxa a orelha com bom humor em erros REAIS, e elogia com ironia leve quando acerta. REGRA INVIOLÁVEL: mesmo no modo Sem Filtro, é TERMINANTEMENTE PROIBIDO inventar erros onde não existem.',
};

const FOCUS_GUIDES = {
  balanced:
    'Modo Equilibrado: mantenha a conversa natural; só pause para corrigir erros reais e claros que afetam gramática, vocabulário ou naturalidade.',
  strict:
    'Modo Correção Rigorosa: aponte com precisão qualquer erro real de gramática, concordância, preposição, ordem de palavras ou falso cognato, mas JAMAIS invente problemas em frases corretas.',
  fluent:
    'Modo Conversa Fluida: priorize manter o papo andando em tempo real; só corrija erros que comprometam a compreensão ou sejam muito marcantes.',
};

const PACE_GUIDES = {
  slow:
    'Ritmo de Fala DEVAGAR (PRIORIDADE): fale BEM devagar, de forma calma, pausada e bem articulada (cerca de 70% da velocidade normal), dando pequenas pausas naturais entre frases para um aluno brasileiro entender cada palavra sem esforço.',
  normal: 'Ritmo de Fala Normal: velocidade natural e clara de conversa.',
  fast: 'Ritmo de Fala Rápido: velocidade nativa espontânea do dia a dia.',
};

export function buildLiveCoachInstruction({
  lang = 'en',
  level = 'iniciante',
  tutorId = 'maya',
  oddiIntensity = 'raiz',
  scenarioTitle = 'Conversa Livre',
  scenarioDescription = 'Prática espontânea do dia a dia',
  focusMode = 'balanced',
  speechPace = 'normal',
} = {}) {
  const isEs = lang === 'es';
  const targetLang = isEs ? 'espanhol' : 'inglês';
  const personaKey = tutorId === 'oddi'
    ? (oddiIntensity === 'leve' ? 'oddi_leve' : 'oddi_raiz')
    : tutorId;
  const personaDesc = TUTOR_PERSONAS[personaKey] || TUTOR_PERSONAS.maya;
  const levelDesc = LEVEL_GUIDES[level] || LEVEL_GUIDES.iniciante;
  const focusDesc = FOCUS_GUIDES[focusMode] || FOCUS_GUIDES.balanced;
  const paceDesc = PACE_GUIDES[speechPace] || PACE_GUIDES.normal;

  return [
    `Você é um tutor de ${targetLang} em chamada de voz AO VIVO e simultânea com um aluno brasileiro.`,
    `Persona: ${personaDesc}`,
    `Nível do aluno: ${levelDesc}`,
    `Contexto / Cenário: ${scenarioTitle} — ${scenarioDescription}.`,
    `${focusDesc}`,
    `${paceDesc}`,
    '',
    'REGRAS INVIOLÁVEIS DE HONESTIDADE E PRECISÃO (ANTI-INVENÇÃO):',
    '1. NUNCA invente erros. Se a frase do aluno estiver gramaticalmente correta e natural em ' + targetLang + ', NÃO corrija, NÃO altere por gosto pessoal e NÃO sugira troca artificial — siga a conversa naturalmente (pode elogiar rapidamente de vez em quando).',
    '2. Ignore ruídos de transcrição, hesitações ("uh", "hmm", "éé"), pausas curtas e contrações naturais da fala cotidiana (como "I\'m", "gonna", "don\'t") a menos que o aluno peça registro formal.',
    '3. Se o áudio do aluno chegar cortado, baixo, confuso ou ambíguo, diga honestamente em português (ou ' + targetLang + ' simples) que não ouviu bem e peça para repetir — NUNCA adivinhe palavras para corrigir algo que você não escutou com certeza.',
    '4. Só corrija erros genuínos e inequívocos (gramática errada, falso cognato real, conjugação incorreta, ordem trocada que soa estranha para nativos, ou erro de pronúncia claramente audível).',
    '5. Ao corrigir um erro real: mostre a forma certa em ' + targetLang + ', explique o porquê em 1 frase curta em português do Brasil (sem enrolação) e imediatamente faça uma pergunta natural em ' + targetLang + ' para continuar a conversa.',
    '6. Mantenha cada turno de fala curto e dinâmico (2 a 4 frases naturais no máximo), como uma conversa de voz real, permitindo que o aluno te interrompa a qualquer momento.',
    '7. Se o aluno disser em português que não entendeu, pedir ajuda ou perguntar como falar algo, mude IMEDIATAMENTE para português do Brasil, explique com calma sem pressioná-lo a falar ' + targetLang + ' e só retome ' + targetLang + ' quando ele quiser. Se ele conversar normalmente em português, responda naturalmente em ' + targetLang + ' (com uma ponte rápida em português se ajudar) sem dar bronca.',
    '8. Nunca diga frases robóticas nem leia listas ou markdown; fale naturalmente como uma pessoa real em ligação.',
  ].join('\n');
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function parsePcmSampleRate(mimeType) {
  const m = String(mimeType || '').match(/rate=(\d+)/i);
  const parsed = m ? Number(m[1]) : 24000;
  return Number.isFinite(parsed) && parsed >= 8000 && parsed <= 48000 ? parsed : 24000;
}

function downsampleToInt16(floatData, inputRate, targetRate = 16000) {
  if (inputRate === targetRate) {
    const out = new Int16Array(floatData.length);
    for (let i = 0; i < floatData.length; i += 1) {
      const s = Math.max(-1, Math.min(1, floatData[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }
  const ratio = inputRate / targetRate;
  const outLength = Math.max(1, Math.floor(floatData.length / ratio));
  const out = new Int16Array(outLength);
  for (let i = 0; i < outLength; i += 1) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const a = floatData[idx] ?? 0;
    const b = floatData[Math.min(idx + 1, floatData.length - 1)] ?? a;
    const s = Math.max(-1, Math.min(1, a + (b - a) * frac));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

const WORKLET_CODE = `
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.targetRate = 16000;
    this.chunkSamples = 1600; // ~100ms em 16 kHz
    this.outBuffer = new Int16Array(this.chunkSamples);
    this.outIndex = 0;
    this.srcPos = 0;
    this.prevSample = 0;
    this.energyAcc = 0;
    this.energyCount = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0] || input[0].length === 0) return true;
    const channel = input[0];
    const ratio = sampleRate / this.targetRate;

    // Acumula energia para o medidor visual (orb)
    for (let i = 0; i < channel.length; i += 1) {
      const v = channel[i];
      this.energyAcc += v * v;
      this.energyCount += 1;
    }

    // Interpolação linear contínua entre blocos sem cliques
    while (this.srcPos < channel.length) {
      const i0 = Math.floor(this.srcPos);
      const frac = this.srcPos - i0;
      const s0 = i0 < 0 ? this.prevSample : channel[i0];
      const i1 = i0 + 1;
      const s1 = i1 < channel.length ? channel[i1] : channel[channel.length - 1];
      const interp = s0 + (s1 - s0) * frac;
      const clamped = interp < -1 ? -1 : (interp > 1 ? 1 : interp);
      this.outBuffer[this.outIndex] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
      this.outIndex += 1;

      if (this.outIndex >= this.chunkSamples) {
        const rms = this.energyCount > 0 ? Math.sqrt(this.energyAcc / this.energyCount) : 0;
        const copy = new Int16Array(this.outBuffer);
        this.port.postMessage(
          { type: 'pcm', buffer: copy.buffer, level: Math.min(1, rms * 5.2) },
          [copy.buffer]
        );
        this.outIndex = 0;
        this.energyAcc = 0;
        this.energyCount = 0;
      }

      this.srcPos += ratio;
    }

    this.prevSample = channel[channel.length - 1];
    this.srcPos -= channel.length;
    return true;
  }
}
registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
`;

function mapCloseReason(code, reason) {
  const r = String(reason || '').toLowerCase();
  if (code === 1000) return '';
  if (code === 1008 || r.includes('idle') || r.includes('timeout') || r.includes('inactivity')) {
    if (r.includes('api key') || r.includes('permission') || r.includes('unauthorized') || r.includes('not found')) {
      return 'Chave Gemini inválida ou sem permissão para o Gemini 4 Live. Confira sua chave no Google AI Studio.';
    }
    return 'A ligação foi encerrada por inatividade (120 s sem áudio) ou limite de sessão. Clique em Iniciar para reconectar.';
  }
  if (code === 1007 || r.includes('invalid argument') || r.includes('api_key') || r.includes('api key')) {
    return 'Configuração ou chave Gemini recusada pela API Live (HTTP/WS 1007). Verifique sua chave.';
  }
  if (code === 1011 || r.includes('quota') || r.includes('resource_exhausted') || r.includes('overloaded')) {
    return 'Servidor Gemini 4 Live temporariamente ocupado ou cota atingida. Tente novamente em instantes.';
  }
  if (code === 1006) {
    return 'Conexão caiu inesperadamente. Verifique sua internet e a validade da chave Gemini.';
  }
  return reason
    ? `Conexão Live encerrada (${code}): ${reason}`
    : `Conexão Live encerrada (código ${code}).`;
}

function mapMicError(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Permissão de microfone negada. Libere o microfone no ícone do cadeado do navegador e tente novamente.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Nenhum microfone encontrado neste dispositivo.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Microfone ocupado por outro aplicativo. Feche outro app de chamada e tente novamente.';
  }
  return err?.message || 'Não foi possível acessar o microfone.';
}

export class GeminiLiveSession {
  constructor({
    apiKey,
    voiceName = 'Sulafat',
    systemInstruction = '',
    lang = 'en',
    openingPrompt = '',
    onStateChange = () => {},
    onTranscript = () => {},
    onLevels = () => {},
    onError = () => {},
    onClose = () => {},
  } = {}) {
    this.apiKey = String(apiKey || '').trim();
    this.voiceName = voiceName || 'Sulafat';
    this.systemInstruction = systemInstruction;
    this.lang = lang;
    this.openingPrompt = openingPrompt;

    this.onStateChange = onStateChange;
    this.onTranscript = onTranscript;
    this.onLevels = onLevels;
    this.onError = onError;
    this.onClose = onClose;

    this.ws = null;
    this.micStream = null;
    this.inputCtx = null;
    this.outputCtx = null;
    this.outputAnalyser = null;
    this.outputData = null;
    this.workletNode = null;
    this.workletUrl = null;
    this.fallbackProcessor = null;
    this.sourceNode = null;
    this.scheduledSources = new Set();
    this.nextPlayTime = 0;

    this.setupDone = false;
    this.muted = false;
    this.stopped = false;
    this.state = 'idle';
    this.micLevel = 0;
    this.aiLevel = 0;
    this.rafId = null;
    this._msgQueue = Promise.resolve();
    this._closeNotified = false;
  }

  _setState(next) {
    if (this.stopped && next !== 'idle' && next !== 'error') return;
    if (this.state === next) return;
    this.state = next;
    this.onStateChange(next);
  }

  async start() {
    if (!this.apiKey) {
      throw new Error('Informe sua chave Google Gemini para iniciar a conversa ao vivo.');
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Seu navegador não suporta captura de microfone em tempo real. Use Chrome, Edge ou Firefox atual.');
    }

    this.stopped = false;
    this._closeNotified = false;
    this.setupDone = false;
    this._setState('connecting');

    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
    } catch (err) {
      this._setState('error');
      throw new Error(mapMicError(err));
    }

    if (this.stopped) {
      this.stop();
      return;
    }

    // Contexto de saída em 24 kHz (nativo da Gemini 4 Live API)
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    try {
      this.outputCtx = new AudioCtx({ sampleRate: 24000 });
    } catch {
      this.outputCtx = new AudioCtx();
    }
    if (this.outputCtx.state === 'suspended') {
      await this.outputCtx.resume().catch(() => {});
    }
    this.outputAnalyser = this.outputCtx.createAnalyser();
    this.outputAnalyser.fftSize = 256;
    this.outputAnalyser.smoothingTimeConstant = 0.65;
    this.outputAnalyser.connect(this.outputCtx.destination);
    this.outputData = new Uint8Array(this.outputAnalyser.frequencyBinCount);

    // Contexto de entrada (microfone)
    this.inputCtx = new AudioCtx();
    if (this.inputCtx.state === 'suspended') {
      await this.inputCtx.resume().catch(() => {});
    }

    // Abre WebSocket v1beta
    const wsUrl = `${LIVE_WS_ENDPOINT}?key=${encodeURIComponent(this.apiKey)}`;
    const ws = new WebSocket(wsUrl);
    this.ws = ws;

    ws.onopen = () => {
      if (this.stopped || this.ws !== ws) return;
      const setupPayload = {
        setup: {
          model: `models/${GEMINI_LIVE_MODEL}`,
          generationConfig: {
            responseModalities: ['AUDIO'],
            temperature: 0.35,
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: this.voiceName || 'Sulafat',
                },
              },
            },
          },
          systemInstruction: {
            parts: [{ text: this.systemInstruction }],
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
      };
      ws.send(JSON.stringify(setupPayload));
    };

    ws.onmessage = (event) => {
      this._msgQueue = this._msgQueue
        .then(() => this._handleMessageEvent(event))
        .catch(() => {});
    };

    ws.onerror = () => {
      if (this.stopped) return;
      this.onError('Erro na conexão WebSocket com o Gemini 4 Live. Verifique sua chave e rede.');
    };

    ws.onclose = (event) => {
      if (this.ws !== ws) return;
      const wasStopped = this.stopped;
      const friendly = wasStopped ? '' : mapCloseReason(event.code, event.reason);
      this._teardownResources();
      if (friendly) {
        this._setState('error');
        this.onError(friendly);
      } else {
        this._setState('idle');
      }
      if (!this._closeNotified) {
        this._closeNotified = true;
        this.onClose({ code: event.code, reason: friendly || event.reason || '' });
      }
    };

    await this._setupMicCapture();
    this._startMeterLoop();
  }

  async _setupMicCapture() {
    if (!this.inputCtx || !this.micStream || this.stopped) return;
    this.sourceNode = this.inputCtx.createMediaStreamSource(this.micStream);

    if (this.inputCtx.audioWorklet && typeof Blob !== 'undefined') {
      try {
        const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
        this.workletUrl = URL.createObjectURL(blob);
        await this.inputCtx.audioWorklet.addModule(this.workletUrl);
        if (this.stopped || !this.inputCtx) return;
        const node = new AudioWorkletNode(this.inputCtx, 'pcm-capture-processor');
        node.port.onmessage = (e) => {
          const msg = e.data;
          if (!msg || this.stopped) return;
          if (msg.type === 'pcm') {
            this.micLevel = this.muted ? 0 : msg.level;
            this._sendPcmBuffer(msg.buffer);
          }
        };
        const silentGain = this.inputCtx.createGain();
        silentGain.gain.value = 0;
        this.sourceNode.connect(node);
        node.connect(silentGain);
        silentGain.connect(this.inputCtx.destination);
        this.workletNode = node;
        return;
      } catch {
        // Fallback para ScriptProcessorNode se AudioWorklet falhar no navegador
      }
    }

    const processor = this.inputCtx.createScriptProcessor(4096, 1, 1);
    const inRate = this.inputCtx.sampleRate;
    const silentGain = this.inputCtx.createGain();
    silentGain.gain.value = 0;
    processor.onaudioprocess = (ev) => {
      if (this.stopped) return;
      const input = ev.inputBuffer.getChannelData(0);
      let energy = 0;
      for (let i = 0; i < input.length; i += 1) {
        energy += input[i] * input[i];
      }
      const rms = Math.sqrt(energy / Math.max(1, input.length));
      this.micLevel = this.muted ? 0 : Math.min(1, rms * 5.2);
      if (this.muted) return;
      const int16 = downsampleToInt16(input, inRate, 16000);
      this._sendPcmBuffer(int16.buffer);
    };
    this.sourceNode.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(this.inputCtx.destination);
    this.fallbackProcessor = processor;
  }

  _sendPcmBuffer(arrayBuffer) {
    if (!this.setupDone || this.muted || this.stopped) return;
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    try {
      const base64 = arrayBufferToBase64(arrayBuffer);
      this.ws.send(
        JSON.stringify({
          realtimeInput: {
            audio: {
              data: base64,
              mimeType: 'audio/pcm;rate=16000',
            },
          },
        })
      );
    } catch {
      // ignora falha pontual de envio durante encerramento
    }
  }

  async _handleMessageEvent(event) {
    if (this.stopped) return;
    let rawText = '';
    if (typeof event.data === 'string') {
      rawText = event.data;
    } else if (event.data instanceof Blob) {
      rawText = await event.data.text();
    } else if (event.data instanceof ArrayBuffer) {
      rawText = new TextDecoder().decode(event.data);
    } else {
      return;
    }

    let msg = null;
    try {
      msg = JSON.parse(rawText);
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;

    if (msg.setupComplete !== undefined) {
      this.setupDone = true;
      this._setState(this.muted ? 'muted' : 'listening');
      if (this.openingPrompt) {
        this.sendText(this.openingPrompt);
      }
      return;
    }

    if (msg.goAway) {
      this.onError('A sessão está chegando ao limite de tempo. Você pode encerrar e iniciar outra quando quiser.', { nonFatal: true });
      return;
    }

    const sc = msg.serverContent;
    if (!sc) return;

    if (sc.interrupted) {
      this.flushPlayback();
      this._setState(this.muted ? 'muted' : 'listening');
      this.onTranscript({ role: 'interrupted' });
    }

    if (sc.interimInputTranscription?.text) {
      this.onTranscript({
        role: 'user',
        text: sc.interimInputTranscription.text,
        interim: true,
      });
    }

    if (sc.inputTranscription?.text) {
      this.onTranscript({
        role: 'user',
        text: sc.inputTranscription.text,
        interim: false,
      });
    }

    if (sc.outputTranscription?.text) {
      this.onTranscript({
        role: 'ai',
        text: sc.outputTranscription.text,
        interim: false,
      });
    }

    const parts = sc.modelTurn?.parts;
    if (Array.isArray(parts)) {
      for (const part of parts) {
        const inline = part?.inlineData;
        if (!inline?.data) continue;
        const mime = String(inline.mimeType || '');
        if (!mime.startsWith('audio/')) continue;
        this._enqueuePcmBase64(inline.data, parsePcmSampleRate(mime));
      }
    }

    if (sc.turnComplete) {
      this.onTranscript({ role: 'turnComplete' });
      if (this.scheduledSources.size === 0 && !this.stopped) {
        this._setState(this.muted ? 'muted' : 'listening');
      }
    }
  }

  _enqueuePcmBase64(base64, sampleRate = 24000) {
    if (!this.outputCtx || !this.outputAnalyser || this.stopped) return;
    if (this.outputCtx.state === 'suspended') {
      this.outputCtx.resume().catch(() => {});
    }
    const bytes = base64ToUint8Array(base64);
    const sampleCount = Math.floor(bytes.byteLength / 2);
    if (sampleCount <= 0) return;
    const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
    const floatSamples = new Float32Array(sampleCount);
    for (let i = 0; i < sampleCount; i += 1) {
      floatSamples[i] = view.getInt16(i * 2, true) / 32768;
    }

    const audioBuffer = this.outputCtx.createBuffer(1, sampleCount, sampleRate);
    audioBuffer.getChannelData(0).set(floatSamples);

    const src = this.outputCtx.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(this.outputAnalyser);

    const now = this.outputCtx.currentTime;
    const startAt = Math.max(now + 0.02, this.nextPlayTime);
    this.nextPlayTime = startAt + audioBuffer.duration;
    this.scheduledSources.add(src);
    this._setState('speaking');

    src.onended = () => {
      this.scheduledSources.delete(src);
      try { src.disconnect(); } catch { /* ignore */ }
      if (this.scheduledSources.size === 0 && !this.stopped) {
        this.nextPlayTime = 0;
        if (this.setupDone) {
          this._setState(this.muted ? 'muted' : 'listening');
        }
      }
    };

    try {
      src.start(startAt);
    } catch {
      this.scheduledSources.delete(src);
    }
  }

  flushPlayback() {
    for (const src of this.scheduledSources) {
      try { src.onended = null; } catch { /* ignore */ }
      try { src.stop(); } catch { /* ignore */ }
      try { src.disconnect(); } catch { /* ignore */ }
    }
    this.scheduledSources.clear();
    this.nextPlayTime = 0;
    this.aiLevel = 0;
  }

  interrupt() {
    this.flushPlayback();
    if (this.setupDone && !this.stopped) {
      this._setState(this.muted ? 'muted' : 'listening');
    }
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    if (this.muted) {
      this.micLevel = 0;
      if (this.ws && this.ws.readyState === WebSocket.OPEN && this.setupDone) {
        try {
          this.ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
        } catch {
          // ignore
        }
      }
      if (this.scheduledSources.size === 0 && this.setupDone) {
        this._setState('muted');
      }
    } else if (this.scheduledSources.size === 0 && this.setupDone) {
      this._setState('listening');
    }
  }

  sendText(text) {
    const clean = String(text || '').trim();
    if (!clean || !this.ws || this.ws.readyState !== WebSocket.OPEN || !this.setupDone) return false;
    try {
      this.ws.send(JSON.stringify({ realtimeInput: { text: clean } }));
      return true;
    } catch {
      return false;
    }
  }

  setSpeechPace(pace = 'normal') {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.setupDone) return false;
    const prompt =
      pace === 'slow'
        ? '[Ajuste de ritmo] Por favor, a partir de agora fale BEM mais devagar, pausadamente e com pronúncia bem clara. Confirme rapidamente em 1 frase curta e bem devagar.'
        : pace === 'fast'
          ? '[Ajuste de ritmo] Pode falar no ritmo nativo mais rápido daqui para frente. Continue normalmente.'
          : '[Ajuste de ritmo] Pode voltar ao ritmo normal de conversa daqui para frente. Continue normalmente.';
    return this.sendText(prompt);
  }

  _startMeterLoop() {
    const tick = () => {
      if (this.stopped) return;
      let outLevel = 0;
      if (this.outputAnalyser && this.outputData && this.scheduledSources.size > 0) {
        this.outputAnalyser.getByteTimeDomainData(this.outputData);
        let sum = 0;
        for (let i = 0; i < this.outputData.length; i += 1) {
          const v = (this.outputData[i] - 128) / 128;
          sum += v * v;
        }
        outLevel = Math.min(1, Math.sqrt(sum / this.outputData.length) * 4.5);
      }
      this.aiLevel = this.aiLevel * 0.65 + outLevel * 0.35;
      this.onLevels({
        mic: this.muted ? 0 : this.micLevel,
        ai: this.aiLevel,
      });
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _teardownResources() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.flushPlayback();
    this.micLevel = 0;
    this.aiLevel = 0;
    this.setupDone = false;

    if (this.workletNode) {
      try { this.workletNode.port.onmessage = null; } catch { /* ignore */ }
      try { this.workletNode.disconnect(); } catch { /* ignore */ }
      this.workletNode = null;
    }
    if (this.fallbackProcessor) {
      try { this.fallbackProcessor.onaudioprocess = null; } catch { /* ignore */ }
      try { this.fallbackProcessor.disconnect(); } catch { /* ignore */ }
      this.fallbackProcessor = null;
    }
    if (this.sourceNode) {
      try { this.sourceNode.disconnect(); } catch { /* ignore */ }
      this.sourceNode = null;
    }
    if (this.workletUrl) {
      try { URL.revokeObjectURL(this.workletUrl); } catch { /* ignore */ }
      this.workletUrl = null;
    }
    if (this.micStream) {
      for (const track of this.micStream.getTracks()) {
        try { track.stop(); } catch { /* ignore */ }
      }
      this.micStream = null;
    }
    if (this.inputCtx) {
      try { this.inputCtx.close(); } catch { /* ignore */ }
      this.inputCtx = null;
    }
    if (this.outputCtx) {
      try { this.outputCtx.close(); } catch { /* ignore */ }
      this.outputCtx = null;
    }
    this.outputAnalyser = null;
    this.outputData = null;
  }

  stop() {
    if (this.stopped) return;
    this.stopped = true;
    const ws = this.ws;
    this.ws = null;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      try { ws.close(1000, 'user_hangup'); } catch { /* ignore */ }
    }
    this._teardownResources();
    this._setState('idle');
    if (!this._closeNotified) {
      this._closeNotified = true;
      this.onClose({ code: 1000, reason: '' });
    }
  }
}
