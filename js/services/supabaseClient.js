/**
 * Cliente unificado do FluentIA:
 * - No GitHub Pages (ou sem backend Node local): usa **Supabase Auth + Postgres com RLS**
 *   + motor local de IA direto no navegador (`localAiEngine.js`) — $0 e nunca hiberna!
 * - Em desenvolvimento local com `node server.mjs`: detecta `/api/health` e funciona igual.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { analyzeEnglish } from './localAiEngine.js?v=20261222d';
import { handlePortugueseTurn } from './bilingualAssistant.js?v=20261222d';

export const SUPABASE_URL = 'https://igyzounaknumtjqaxhjj.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_qgJFyQ2JhUTzqp_tbLfuEQ_L8IlF6ax';

let supabase = null;
let modePromise = null;

function isStaticHost() {
  const host = window.location.hostname.toLowerCase();
  return host.endsWith('.github.io') || host.endsWith('.pages.dev') || host.endsWith('.netlify.app');
}

export function getSupabase() {
  if (!supabase) {
    supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return supabase;
}

export async function getBackendMode() {
  if (modePromise) return modePromise;
  modePromise = (async () => {
    if (isStaticHost()) return 'supabase';
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1800);
      const res = await fetch('/api/health', { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data?.ok && data?.app === 'FluentIA') return 'local-server';
      }
    } catch {
      // sem backend Node local → modo Supabase
    }
    return 'supabase';
  })();
  return modePromise;
}

function mapSupabaseUser(user) {
  if (!user) return null;
  const metaName = user.user_metadata?.full_name || user.user_metadata?.name;
  const fallbackName = user.email ? user.email.split('@')[0] : 'Estudante';
  return {
    id: user.id,
    name: String(metaName || fallbackName).trim(),
    email: user.email || '',
    createdAt: user.created_at || new Date().toISOString(),
  };
}

export async function authGetCurrentUser() {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    return { mode, user: data?.authenticated ? data.user : null };
  }
  const sb = getSupabase();
  const { data } = await sb.auth.getSession();
  return { mode, user: mapSupabaseUser(data?.session?.user) };
}

function translateAuthError(err) {
  const msg = String(err?.message || err || '');
  if (/invalid login/i.test(msg)) {
    return 'E-mail ou senha incorretos.';
  }
  if (/email not confirmed/i.test(msg)) {
    return 'Confirme seu e-mail antes de entrar (verifique sua caixa de entrada ou spam).';
  }
  if (/already registered|already exists|email already/i.test(msg)) {
    return 'Este e-mail já tem conta cadastrada (mesma conta do Supabase/VagaCerta). Use a aba "Entrar" ou clique em "Esqueci minha senha ou entrar com código no e-mail".';
  }
  if (/rate limit|too many requests|429/i.test(msg)) {
    return 'Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.';
  }
  if (/signups not allowed for otp/i.test(msg)) {
    return 'Nenhuma conta encontrada para este e-mail. Use a aba "Criar conta" primeiro.';
  }
  if (/expired|invalid.*token|token.*expired|otp.*expired|otp.*invalid|incorrect/i.test(msg)) {
    return 'Código inválido ou expirado. Confira todos os dígitos (6 a 8) do e-mail ou peça um novo código.';
  }
  if (/password should be at least|weak password/i.test(msg)) {
    return 'A senha precisa ter pelo menos 8 caracteres.';
  }
  if (/unable to validate email|invalid email/i.test(msg)) {
    return 'Informe um endereço de e-mail válido.';
  }
  return msg || 'Não foi possível concluir a autenticação.';
}

export async function authLogin(email, password) {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || 'E-mail ou senha incorretos.');
    return { user: data.user };
  }

  const sb = getSupabase();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    throw new Error(translateAuthError(error));
  }
  return { user: mapSupabaseUser(data.user) };
}

export async function authRegister(name, email, password) {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || 'Falha ao criar conta.');
    return { user: data.user, needsEmailConfirm: false };
  }

  const sb = getSupabase();
  const redirectUrl = `${window.location.origin}${window.location.pathname}`;
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
      emailRedirectTo: redirectUrl,
    },
  });
  if (error) {
    throw new Error(translateAuthError(error));
  }
  if (!data?.session && Array.isArray(data?.user?.identities) && data.user.identities.length === 0) {
    throw new Error(
      'Este e-mail já tem conta cadastrada (mesma conta do Supabase/VagaCerta). Use a aba "Entrar" ou clique em "Entrar com código / Esqueci a senha".'
    );
  }
  if (!data?.session) {
    return { user: null, needsEmailConfirm: true };
  }
  return { user: mapSupabaseUser(data.user), needsEmailConfirm: false };
}

export async function authSendEmailCode(email) {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    throw new Error('No servidor local, entre com seu e-mail e senha.');
  }
  const sb = getSupabase();
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false },
  });
  if (error) {
    throw new Error(translateAuthError(error));
  }
  return { ok: true };
}

export async function authVerifyEmailCode(email, code, newPassword = '') {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    throw new Error('No servidor local, entre com seu e-mail e senha.');
  }
  const cleanCode = String(code || '').replace(/\D/g, '');
  if (cleanCode.length < 6 || cleanCode.length > 8) {
    throw new Error('Digite os 6 a 8 dígitos do código recebido no e-mail.');
  }

  const sb = getSupabase();
  let verifiedData = null;
  let lastErr = null;
  for (const type of ['email', 'recovery']) {
    const { data, error } = await sb.auth.verifyOtp({
      email,
      token: cleanCode,
      type,
    });
    if (!error && data?.user) {
      verifiedData = data;
      break;
    }
    lastErr = error || new Error('Código inválido ou expirado.');
    if (!/expired|invalid|token|incorrect/i.test(String(lastErr?.message || ''))) break;
  }

  if (!verifiedData?.user) {
    throw new Error(translateAuthError(lastErr));
  }

  const trimmedPw = String(newPassword || '').trim();
  let passwordUpdated = false;
  if (trimmedPw.length > 0) {
    if (trimmedPw.length < 8) {
      throw new Error('A nova senha precisa ter pelo menos 8 caracteres.');
    }
    const { error: pwErr } = await sb.auth.updateUser({ password: trimmedPw });
    if (pwErr) {
      if (!/different from the old password|same password/i.test(String(pwErr.message || ''))) {
        throw new Error(translateAuthError(pwErr));
      }
    } else {
      passwordUpdated = true;
    }
  }

  return { user: mapSupabaseUser(verifiedData.user), passwordUpdated };
}

export async function authLogout() {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    return;
  }
  const sb = getSupabase();
  await sb.auth.signOut().catch(() => {});
}

export async function loadCloudProgress(userId) {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    const res = await fetch('/api/progress');
    if (!res.ok) return null;
    const data = await res.json();
    return data?.state || null;
  }
  if (!userId || userId === 'guest_local') return null;
  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('fluentia_progress')
      .select('state')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data?.state) return null;
    return data.state;
  } catch {
    return null;
  }
}

export async function saveCloudProgress(userId, safeState) {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(safeState),
    }).catch(() => {});
    return;
  }
  if (!userId || userId === 'guest_local') return;
  try {
    const sb = getSupabase();
    await sb.from('fluentia_progress').upsert({
      user_id: userId,
      state: safeState,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // continua salvo no localStorage do usuário
  }
}

const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite';

function extractInteractionText(data) {
  if (typeof data?.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }
  if (Array.isArray(data?.steps)) {
    const parts = [];
    for (const step of data.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (typeof item?.text === 'string' && item.text) {
            parts.push(item.text);
          }
        }
      }
    }
    if (parts.length > 0) return parts.join('').trim();
  }
  if (typeof data?.outputs?.[0]?.text === 'string' && data.outputs[0].text.trim()) {
    return data.outputs[0].text.trim();
  }
  return '';
}

function sleepMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function postInteractionWithResilience(apiKey, requestedModel, bodyBuilder) {
  const primaryModel = requestedModel || 'gemini-4-hydrogen';
  const attempts = [primaryModel];
  if (primaryModel !== GEMINI_FALLBACK_MODEL) {
    attempts.push(GEMINI_FALLBACK_MODEL);
  }

  let lastStatus = 0;
  let lastErrorMessage = '';

  for (let i = 0; i < attempts.length; i += 1) {
    const model = attempts[i];
    if (i === 1) await sleepMs(400);
    const res = await fetch(GEMINI_INTERACTIONS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(bodyBuilder(model)),
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        ok: true,
        status: res.status,
        data,
        usedModel: model,
        usedFallback: model !== primaryModel,
        errorMessage: '',
      };
    }
    lastStatus = res.status;
    const errBody = await res.json().catch(() => ({}));
    lastErrorMessage = String(errBody?.error?.message || errBody?.message || '');
    if (res.status !== 503 && res.status !== 404 && res.status !== 429) {
      break;
    }
  }

  return {
    ok: false,
    status: lastStatus,
    data: null,
    usedModel: primaryModel,
    usedFallback: false,
    errorMessage: lastErrorMessage,
  };
}

async function callGeminiDirect({ apiKey, model, systemInstruction, prompt, schema }) {
  const result = await postInteractionWithResilience(apiKey, model, (m) => ({
    model: m,
    system_instruction: systemInstruction,
    input: prompt,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema,
    },
  }));
  if (!result.ok) throw new Error(`Gemini HTTP ${result.status}`);
  const txt = extractInteractionText(result.data);
  if (!txt) throw new Error('Resposta vazia do Gemini.');
  return {
    parsed: JSON.parse(String(txt).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()),
    usedModel: result.usedModel,
    usedFallback: result.usedFallback,
  };
}

export async function aiChatTurn(payload, geminiConfig) {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(geminiConfig?.apiKey ? { 'x-gemini-key': geminiConfig.apiKey } : {}),
      },
      body: JSON.stringify({ ...payload, model: geminiConfig?.model }),
    });
    return await res.json();
  }

  // Modo estático (GitHub Pages): Gemini opcional direto da sessão ou Motor Local no navegador!
  if (geminiConfig?.apiKey) {
    try {
      const schema = {
        type: 'object',
        properties: {
          reply: { type: 'string' },
          replyLang: { type: 'string' },
          replyTranslation: { type: 'string' },
          suggestions: { type: 'array', items: { type: 'string' } },
          correction: {
            type: 'object',
            properties: {
              corrected: { type: 'string' },
              naturalVersion: { type: 'string' },
              hasErrors: { type: 'boolean' },
              score: { type: 'number' },
              userTranslationPt: { type: 'string' },
              tutorComment: { type: 'string' },
              issues: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    wrong: { type: 'string' },
                    fix: { type: 'string' },
                    explanationPt: { type: 'string' },
                    category: { type: 'string' },
                  },
                  required: ['wrong', 'fix', 'explanationPt', 'category'],
                },
              },
            },
            required: ['corrected', 'naturalVersion', 'hasErrors', 'score', 'userTranslationPt', 'tutorComment', 'issues'],
          },
        },
        required: ['reply', 'replyTranslation', 'suggestions', 'correction'],
      };
      const targetLangName = payload.lang === 'es' ? 'espanhol' : 'inglês';
      const tutorDesc =
        payload.tutorId === 'oddi'
          ? payload.oddiIntensity === 'leve'
            ? 'Oddi (Modo Leve): direto, engraçado, sarcástico na medida certa sem ofensas pesadas.'
            : 'Oddi (Sem Filtro): professor brasileiro rígido e hilário, bronca divertida nos erros e elogio sarcástico quando acerta.'
          : `Tutor: ${payload.tutorId}`;
      const sys = `Você ensina ${targetLangName} para brasileiros de forma acolhedora e prática. ${tutorDesc}. Nível: ${payload.level}. Cenário: ${payload.scenarioTitle} (${payload.scenarioDescription}). REGRA BILÍNGUE: (a) Se o aluno falar em português normalmente, continue a conversa naturalmente em ${targetLangName} com replyLang: "${payload.lang === 'es' ? 'es' : 'en'}", replyTranslation precisa em PT-BR e hasErrors: false / issues: [] (NUNCA dê bronca por falar em português). (b) Se o aluno disser em português que não entendeu, pedir tradução, perguntar "como fala X?" ou pedir para falar em português, mude IMEDIATAMENTE para português do Brasil com replyLang: "pt", explique com clareza sem pressionar o aluno a falar ${targetLangName}, replyTranslation: "" e hasErrors: false / issues: []. REGRA ANTI-INVENÇÃO: nunca invente erros nem corrija uma frase já gramaticalmente correta e natural em ${targetLangName}; quando a frase estiver válida, retorne hasErrors: false e issues: []. Responda apenas JSON.`;
      const hist = (payload.history || []).slice(-8).map((m) => `${m.role === 'user' ? 'Aluno' : 'IA'}: ${m.text}`).join('\n');
      const { parsed, usedModel } = await callGeminiDirect({
        apiKey: geminiConfig.apiKey,
        model: geminiConfig.model,
        systemInstruction: sys,
        prompt: `${hist ? `Histórico:\n${hist}\n` : ''}Aluno: "${payload.message}"`,
        schema,
      });
      return {
        ok: true,
        ...parsed,
        correction: { original: payload.message, ...parsed.correction, engine: 'gemini' },
        engine: 'gemini',
      };
    } catch {
      return {
        ok: true,
        unavailable: true,
        engine: 'unavailable',
        replyLang: 'pt',
        reply: 'Não consegui corrigir agora porque a IA está indisponível. Tente de novo em instantes.',
        replyTranslation: '',
        correction: null,
        suggestions: [],
      };
    }
  }

  // Sem chave do Google AI Studio: apenas responde dúvidas explícitas em PT-BR; nunca inventa correção, nota ou elogio.
  const ptHandled = handlePortugueseTurn({
    message: payload.message,
    history: payload.history || [],
    lang: payload.lang || 'en',
    level: payload.level,
  });
  if (ptHandled.handled && ptHandled.replyLang === 'pt') {
    return {
      ok: true,
      ...ptHandled,
      correction: null,
      awardXp: false,
      engine: 'local-help',
    };
  }

  return {
    ok: true,
    unavailable: true,
    noKey: true,
    engine: 'unavailable',
    replyLang: 'pt',
    reply: 'Não consegui corrigir agora porque a conversa com IA precisa de uma chave do Google AI Studio. Abra "IA & Voz" no topo para configurar e receber correções reais.',
    replyTranslation: '',
    correction: null,
    suggestions: [],
  };
}

export async function aiCheckText(payload, geminiConfig) {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    const res = await fetch('/api/ai/check-text', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(geminiConfig?.apiKey ? { 'x-gemini-key': geminiConfig.apiKey } : {}),
      },
      body: JSON.stringify({ ...payload, model: geminiConfig?.model }),
    });
    return await res.json();
  }
  // Modo estático com chave configurada: correção por IA de verdade.
  if (geminiConfig?.apiKey) {
    try {
      const schema = {
        type: 'object',
        properties: {
          corrected: { type: 'string' },
          hasErrors: { type: 'boolean' },
          tutorComment: { type: 'string' },
          issues: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                wrong: { type: 'string' },
                fix: { type: 'string' },
                explanationPt: { type: 'string' },
                category: { type: 'string' },
              },
              required: ['wrong', 'fix', 'explanationPt', 'category'],
            },
          },
        },
        required: ['corrected', 'hasErrors', 'tutorComment', 'issues'],
      };
      const langName = payload.lang === 'es' ? 'espanhol' : 'inglês';
      const { parsed } = await callGeminiDirect({
        apiKey: geminiConfig.apiKey,
        model: geminiConfig.model,
        systemInstruction: `Você corrige textos curtos em ${langName} escritos por brasileiros. Nunca invente erros: se o texto estiver correto e natural, retorne hasErrors: false e issues: []. Não atribua nota numérica. Explique cada ajuste em português do Brasil. Responda apenas JSON.`,
        prompt: `Texto do aluno: "${payload.text}"${payload.targetSentence ? `\nFrase-alvo do exercício: "${payload.targetSentence}"` : ''}`,
        schema,
      });
      return { ok: true, ...parsed, original: payload.text, score: null, engine: 'gemini' };
    } catch {
      // IA indisponível: cai para o motor local, rotulado como local.
      return {
        ok: true,
        ...analyzeEnglish(payload.text, payload),
        engine: 'local',
        aiUnavailable: true,
        note: 'A IA não respondeu agora; esta correção é do motor local do aparelho, sem nota.',
      };
    }
  }
  // Sem chave: motor local honesto, sem nota inventada.
  return { ok: true, ...analyzeEnglish(payload.text, payload), engine: 'local' };
}

export async function aiTestGeminiKey(apiKey, model) {
  const mode = await getBackendMode();
  if (mode === 'local-server') {
    const res = await fetch('/api/ai/test-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey, model }),
    });
    return await res.json();
  }
  const result = await postInteractionWithResilience(apiKey, model, (m) => ({
    model: m,
    input: 'Responda apenas OK.',
    store: false,
    generation_config: { max_output_tokens: 64 },
  }));
  if (result.ok) {
    if (result.usedFallback) {
      return {
        ok: true,
        valid: true,
        note: 'Chave válida! A opção escolhida estava ocupada agora, mas respondemos normalmente pela opção rápida.',
      };
    }
    return { ok: true, valid: true };
  }
  if (result.status === 503) {
    return {
      ok: false,
      error: 'O serviço de IA do Google está temporariamente sobrecarregado (HTTP 503). Tente de novo em instantes.',
    };
  }
  if (result.status === 429) {
    return {
      ok: false,
      error: 'Limite de requisições da sua chave atingido agora (HTTP 429). Aguarde 1 minuto e tente novamente.',
    };
  }
  if (result.status === 400 || result.status === 401 || result.status === 403) {
    return {
      ok: false,
      error: `Chave recusada pelo Google (HTTP ${result.status}). Confira se ela está ativa no Google AI Studio.`,
    };
  }
  return {
    ok: false,
    error: `Não foi possível validar a chave agora (HTTP ${result.status || 'rede'}). Tente novamente em instantes.`,
  };
}

export function buildLocalPronunciationTips(phrase, wordResults = [], lang = 'en') {
  const tips = [];
  const lower = String(phrase || '').toLowerCase();
  const weak = (wordResults || [])
    .filter((w) => w && w.status && w.status !== 'correct')
    .map((w) => String(w.target || w.word || '').replace(/[¿¡.,!?;:"'()]/g, '').trim())
    .filter(Boolean);

  if (lang === 'es') {
    if (/rr/.test(lower) || /^r/m.test(lower)) tips.push('RR vibrante: apoie a ponta da língua atrás dos dentes superiores e sopre curto para vibrar — nunca puxe para o R gutural do português.');
    if (/[jg][ei]|j[aou]/.test(lower)) tips.push('Som de J / G forte: faça o som raspado na garganta (como um "H" forte), ex.: "gente", "trabajo".');
    if (/ñ/.test(lower)) tips.push('Som de Ñ: igual ao "NH" do português ("mañana" ≈ manhana).');
    if (/ll/.test(lower)) tips.push('LL / Y: soa como "i" suave ou "dj/sh" dependendo do país — nunca como "lh".');
    if (/[bv]/.test(lower)) tips.push('B e V têm praticamente o mesmo som suave em espanhol — não morda o lábio inferior no V.');
  } else {
    if (/th/.test(lower)) tips.push('Som de TH: coloque a ponta da língua levemente entre os dentes superiores e inferiores e solte o ar ("think" sem virar "tink" ou "sink").');
    if (/ed\b/.test(lower)) tips.push('Terminação -ED: geralmente muda para /t/, /d/ ou /ɪd/ — evite pronunciar uma sílaba extra em todo verbo passado.');
    if (/\b(s[ptcklmnw])/.test(lower)) tips.push('S inicial seguido de consoante: comece no "ssss..." sem enfiar um "i" antes ("speak", nunca "i-speak").');
    if (/r/.test(lower)) tips.push('R americano: enrole levemente a ponta da língua para trás sem encostar no céu da boca.');
    if (/l\b/.test(lower)) tips.push('Dark L no final da palavra: encoste a língua atrás dos dentes superiores em vez de transformar em "u".');
  }

  if (weak.length > 0) {
    tips.unshift(`Palavras para repetir mais devagar (0.75x): ${weak.slice(0, 4).join(', ')}.`);
  }
  if (tips.length === 0) {
    tips.push('Ótima fluidez! Agora tente aumentar para velocidade normal (1x) conectando uma palavra na outra sem pausar demais.');
  }
  return tips;
}

export async function aiPronunciationCoach({ phrase, spoken, score, wordResults, lang = 'en' }, geminiConfig) {
  const localTips = buildLocalPronunciationTips(phrase, wordResults, lang);
  if (geminiConfig?.apiKey && navigator.onLine) {
    try {
      const schema = {
        type: 'object',
        properties: {
          summary: { type: 'string' },
          tips: { type: 'array', items: { type: 'string' } },
          drillWord: { type: 'string' },
        },
        required: ['summary', 'tips'],
      };
      const sys = `Você é um fonoaudiólogo e coach de pronúncia de ${lang === 'es' ? 'espanhol' : 'inglês'} especializado em alunos brasileiros. Seja direto, prático e encorajador. Responda apenas JSON.`;
      const prompt = `Frase alvo: "${phrase}"\nO que o aluno disse: "${spoken}"\nNota: ${score}/100\nDê um resumo curto e até 3 dicas articulatórias reais (língua, lábios, ritmo) para melhorar.`;
      const { parsed } = await callGeminiDirect({
        apiKey: geminiConfig.apiKey,
        model: geminiConfig.model,
        systemInstruction: sys,
        prompt,
        schema,
      });
      if (parsed?.tips?.length) {
        return { ok: true, engine: 'gemini', summary: parsed.summary || '', tips: parsed.tips, drillWord: parsed.drillWord || '' };
      }
    } catch {
      // cai para feedback local instantâneo
    }
  }
  const summary =
    score >= 85
      ? 'Excelente articulação! Seu ritmo já está muito próximo do natural.'
      : score >= 60
        ? 'Boa base! Foque nos pontos abaixo e repita em voz alta 2 vezes.'
        : 'Vamos destravar isso passo a passo: ouça em 0.75x e copie o ritmo devagar.';
  return { ok: true, engine: 'local', summary, tips: localTips, drillWord: '' };
}

export async function aiGenerateCustomScenario({ topic, aiRole, goal, level = 'intermediario', lang = 'en' }, geminiConfig) {
  const cleanTopic = String(topic || '').trim();
  const cleanRole = String(aiRole || '').trim();
  const cleanGoal = String(goal || '').trim();
  if (cleanTopic.length < 3) {
    throw new Error('Descreva um tema com pelo menos 3 letras.');
  }

  if (geminiConfig?.apiKey && navigator.onLine) {
    try {
      const schema = {
        type: 'object',
        properties: {
          title: { type: 'string' },
          icon: { type: 'string' },
          settingPt: { type: 'string' },
          aiRolePt: { type: 'string' },
          openingEn: { type: 'string' },
          openingPt: { type: 'string' },
          starterSuggestions: { type: 'array', items: { type: 'string' } },
        },
        required: ['title', 'icon', 'settingPt', 'aiRolePt', 'openingEn', 'openingPt', 'starterSuggestions'],
      };
      const targetName = lang === 'es' ? 'espanhol' : 'inglês';
      const sys = `Crie um cenário realista de roleplay em ${targetName} para um aluno brasileiro (nível ${level}). Retorne apenas JSON.`;
      const prompt = `Tema: ${cleanTopic}\nPapel da IA: ${cleanRole || 'interlocutor nativo'}\nObjetivo do aluno: ${cleanGoal || 'praticar com naturalidade'}\nopeningEn deve estar em ${targetName} e ter 1-2 frases naturais; starterSuggestions com 3 respostas curtas em ${targetName}.`;
      const { parsed } = await callGeminiDirect({
        apiKey: geminiConfig.apiKey,
        model: geminiConfig.model,
        systemInstruction: sys,
        prompt,
        schema,
      });
      if (parsed?.openingEn) {
        return {
          id: `custom-${lang}-${Date.now()}`,
          lang,
          level,
          isCustom: true,
          ...parsed,
        };
      }
    } catch {
      // fallback local determinístico
    }
  }

  const isEs = lang === 'es';
  const roleLabel = cleanRole || (isEs ? 'especialista nativo' : 'native speaker');
  return {
    id: `custom-${lang}-${Date.now()}`,
    lang,
    level,
    isCustom: true,
    icon: '✨',
    title: cleanTopic.slice(0, 42),
    settingPt: cleanGoal || `Prática livre sobre "${cleanTopic}"`,
    aiRolePt: roleLabel,
    openingEn: isEs
      ? `¡Hola! Hoy vamos a practicar "${cleanTopic}". ¿Cómo te gustaría empezar?`
      : `Hey! Today we are practicing "${cleanTopic}". How would you like to kick things off?`,
    openingPt: `Oi! Hoje vamos praticar "${cleanTopic}". Como você gostaria de começar?`,
    starterSuggestions: isEs
      ? [
          `Hola, me gustaría empezar explicando mi situación.`,
          `¿Me puedes dar un ejemplo real primero?`,
          `Gracias, tengo una duda sobre este tema.`,
        ]
      : [
          `Hi, I would like to start by explaining my situation.`,
          `Could you give me a quick real-life example first?`,
          `Thanks, I have a question about this topic.`,
        ],
  };
}
