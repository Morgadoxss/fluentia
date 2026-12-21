/**
 * Cliente unificado do FluentIA:
 * - No GitHub Pages (ou sem backend Node local): usa **Supabase Auth + Postgres com RLS**
 *   + motor local de IA direto no navegador (`localAiEngine.js`) — $0 e nunca hiberna!
 * - Em desenvolvimento local com `node server.mjs`: detecta `/api/health` e funciona igual.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { analyzeEnglish, generateConversationTurn } from './localAiEngine.js';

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

async function callGeminiDirect({ apiKey, model, systemInstruction, prompt, schema }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/interactions`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      model: model || 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    }),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = await res.json();
  const txt = data?.output_text || data?.outputs?.[0]?.text || '';
  if (!txt) throw new Error('Resposta vazia do Gemini.');
  return JSON.parse(String(txt).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim());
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
      const tutorDesc =
        payload.tutorId === 'oddi'
          ? payload.oddiIntensity === 'leve'
            ? 'Oddi (Modo Leve): direto, engraçado, sarcástico na medida certa sem ofensas pesadas.'
            : 'Oddi (Sem Filtro): professor brasileiro rígido e hilário, bronca divertida nos erros e elogio sarcástico quando acerta.'
          : `Tutor: ${payload.tutorId}`;
      const sys = `Você ensina inglês para brasileiros. ${tutorDesc}. Nível: ${payload.level}. Cenário: ${payload.scenarioTitle} (${payload.scenarioDescription}). Responda apenas JSON.`;
      const hist = (payload.history || []).slice(-8).map((m) => `${m.role === 'user' ? 'Aluno' : 'IA'}: ${m.text}`).join('\n');
      const parsed = await callGeminiDirect({
        apiKey: geminiConfig.apiKey,
        model: geminiConfig.model,
        systemInstruction: sys,
        prompt: `${hist ? `Histórico:\n${hist}\n` : ''}Aluno: "${payload.message}"`,
        schema,
      });
      return {
        ok: true,
        ...parsed,
        correction: { original: payload.message, ...parsed.correction },
        engine: 'gemini',
        model: geminiConfig.model || 'gemini-4-hydrogen',
      };
    } catch {
      const localFallback = generateConversationTurn(payload);
      return { ok: true, ...localFallback, fallbackReason: 'Gemini indisponível; usando motor local.' };
    }
  }

  return { ok: true, ...generateConversationTurn(payload) };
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
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      model: model || 'gemini-4-hydrogen',
      input: 'Responda apenas OK.',
      store: false,
      generation_config: { max_output_tokens: 64 },
    }),
  });
  if (!res.ok) return { ok: false, error: `Chave recusada (HTTP ${res.status}).` };
  return { ok: true, valid: true, model: model || 'gemini-4-hydrogen' };
}
