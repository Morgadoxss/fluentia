import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeEnglish, generateConversationTurn } from './server/localAiEngine.mjs';
import { checkTextWithGemini, chatWithGemini, testGeminiKey } from './server/geminiService.mjs';
import {
  authenticateUser,
  buildClearSessionCookie,
  buildSessionCookie,
  checkRateLimit,
  createSessionToken,
  getClientIp,
  getSessionUser,
  getUserProgress,
  isRequestSecure,
  registerUser,
  resetRateLimit,
  saveUserProgress,
} from './server/authService.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const JS_DIR = path.resolve(__dirname, 'js');
const INDEX_FILE = path.resolve(__dirname, 'index.html');
const STYLES_FILE = path.resolve(__dirname, 'styles.css');

// Carregar .env local opcional sem dependências externas
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const PORT = Number(process.env.PORT) || 5190;
const HOST = process.env.HOST || '0.0.0.0';

class PayloadError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
};

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval' https://esm.sh https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "media-src 'self' blob: data: https://igyzounaknumtjqaxhjj.supabase.co",
  "worker-src 'self' blob:",
  "connect-src 'self' https://esm.sh https://cdn.jsdelivr.net https://huggingface.co https://*.hf.co https://igyzounaknumtjqaxhjj.supabase.co https://generativelanguage.googleapis.com wss://generativelanguage.googleapis.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

function applySecurityHeaders(req, res) {
  res.setHeader('Content-Security-Policy', CSP_HEADER);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=(), usb=(), microphone=(self)');
  if (isRequestSecure(req)) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
}

function sendJson(req, res, status, data, extraHeaders = {}) {
  applySecurityHeaders(req, res);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function isSameOriginRequest(req) {
  const host = String(req.headers.host || '').trim().toLowerCase();
  if (!host) return false;

  const origin = String(req.headers.origin || '').trim();
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }

  const referer = String(req.headers.referer || '').trim();
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }

  // Sem Origin/Referer (ex.: clientes CLI/server-to-server locais): permite apenas se não vier marcado como cross-site
  const fetchSite = String(req.headers['sec-fetch-site'] || '').trim().toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return false;
  }
  return true;
}

function readJsonBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return reject(new PayloadError(415, 'Content-Type deve ser application/json.'));
    }

    let size = 0;
    const chunks = [];
    let aborted = false;

    req.on('data', (chunk) => {
      if (aborted) return;
      size += chunk.length;
      if (size > maxBytes) {
        aborted = true;
        reject(new PayloadError(413, 'Requisição excede o tamanho máximo permitido.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (aborted) return;
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (!raw.trim()) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(new PayloadError(400, 'Corpo JSON inválido.'));
        }
        resolve(parsed);
      } catch {
        reject(new PayloadError(400, 'JSON inválido.'));
      }
    });
    req.on('error', () => {
      if (!aborted) reject(new PayloadError(400, 'Erro ao ler requisição.'));
    });
  });
}

function pickApiKey(req, body) {
  const fromHeader = String(req.headers['x-gemini-key'] || '').trim();
  const fromBody = String(body?.apiKey || '').trim();
  const fromEnv = String(process.env.GEMINI_API_KEY || '').trim();
  return fromHeader || fromBody || fromEnv;
}

function requireAuth(req, res) {
  const user = getSessionUser(req);
  if (!user) {
    sendJson(req, res, 401, { ok: false, error: 'Faça login para acessar este recurso.' });
    return null;
  }
  return user;
}

function serveFile(req, res, filePath, ext) {
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      applySecurityHeaders(req, res);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    applySecurityHeaders(req, res);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        applySecurityHeaders(req, res);
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Internal server error');
    });
    stream.pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  let reqUrl;
  let pathname;
  try {
    reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    pathname = decodeURIComponent(reqUrl.pathname);
  } catch {
    applySecurityHeaders(req, res);
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  // Proteção CSRF para qualquer escrita em API
  if (pathname.startsWith('/api/') && req.method === 'POST') {
    if (!isSameOriginRequest(req)) {
      return sendJson(req, res, 403, { ok: false, error: 'Origem da requisição não permitida.' });
    }
  }

  // API endpoints
  try {
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(req, res, 200, {
        ok: true,
        app: 'FluentIA',
      });
    }

    // ============ Autenticação ============
    if (pathname === '/api/auth/me' && req.method === 'GET') {
      const user = getSessionUser(req);
      return sendJson(req, res, 200, {
        ok: true,
        authenticated: Boolean(user),
        user,
      });
    }

    if (pathname === '/api/auth/register' && req.method === 'POST') {
      const ip = getClientIp(req);
      const limit = checkRateLimit(`register:${ip}`, 15);
      if (!limit.allowed) {
        return sendJson(req, res, 429, {
          ok: false,
          error: `Muitas tentativas. Aguarde ${limit.retryMinutes} minuto(s) e tente novamente.`,
        });
      }
      const body = await readJsonBody(req, 16 * 1024);
      const result = registerUser({
        name: body.name,
        email: body.email,
        password: body.password,
      });
      if (!result.ok) {
        return sendJson(req, res, result.status, { ok: false, error: result.error });
      }
      const token = createSessionToken(result.user.id);
      const cookie = buildSessionCookie(token, isRequestSecure(req));
      return sendJson(req, res, 201, { ok: true, user: result.user }, { 'Set-Cookie': cookie });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const ip = getClientIp(req);
      const ipLimit = checkRateLimit(`login-ip:${ip}`, 20);
      if (!ipLimit.allowed) {
        return sendJson(req, res, 429, {
          ok: false,
          error: `Muitas tentativas. Aguarde ${ipLimit.retryMinutes} minuto(s) e tente novamente.`,
        });
      }
      const body = await readJsonBody(req, 16 * 1024);
      const emailKey = String(body.email || '').trim().toLowerCase().slice(0, 120);
      const accountLimit = checkRateLimit(`login-acct:${ip}:${emailKey}`, 8);
      if (!accountLimit.allowed) {
        return sendJson(req, res, 429, {
          ok: false,
          error: `Muitas tentativas para esta conta. Aguarde ${accountLimit.retryMinutes} minuto(s).`,
        });
      }
      const result = authenticateUser({
        email: body.email,
        password: body.password,
      });
      if (!result.ok) {
        return sendJson(req, res, result.status, { ok: false, error: result.error });
      }
      resetRateLimit(`login-acct:${ip}:${emailKey}`);
      const token = createSessionToken(result.user.id);
      const cookie = buildSessionCookie(token, isRequestSecure(req));
      return sendJson(req, res, 200, { ok: true, user: result.user }, { 'Set-Cookie': cookie });
    }

    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      const cookie = buildClearSessionCookie(isRequestSecure(req));
      return sendJson(req, res, 200, { ok: true }, { 'Set-Cookie': cookie });
    }

    // ============ Rotas Protegidas (exigem login) ============
    if (pathname === '/api/ai/test-key' && req.method === 'POST') {
      if (!requireAuth(req, res)) return;
      const body = await readJsonBody(req, 16 * 1024);
      const apiKey = pickApiKey(req, body);
      if (!apiKey) {
        return sendJson(req, res, 400, { ok: false, error: 'Cole uma GEMINI_API_KEY válida para testar.' });
      }
      const result = await testGeminiKey(apiKey, body.model);
      return sendJson(req, res, 200, { ok: true, ...result });
    }

    if (pathname === '/api/ai/chat' && req.method === 'POST') {
      const user = requireAuth(req, res);
      if (!user) return;
      const chatLimit = checkRateLimit(`chat:${user.id}`, 120);
      if (!chatLimit.allowed) {
        return sendJson(req, res, 429, { ok: false, error: 'Limite temporário de mensagens atingido. Tente em alguns minutos.' });
      }
      const body = await readJsonBody(req, 64 * 1024);
      const message = String(body.message || '').trim().slice(0, 2000);
      if (!message) {
        return sendJson(req, res, 400, { ok: false, error: 'Envie uma mensagem em inglês.' });
      }
      const safeHistory = Array.isArray(body.history)
        ? body.history.slice(-12).map((m) => ({
            role: m?.role === 'user' ? 'user' : 'ai',
            text: String(m?.text || '').slice(0, 1000),
          }))
        : [];

      const apiKey = pickApiKey(req, body);
      if (apiKey) {
        try {
          const geminiResult = await chatWithGemini({
            apiKey,
            model: body.model,
            message,
            scenarioTitle: String(body.scenarioTitle || '').slice(0, 100),
            scenarioDescription: String(body.scenarioDescription || '').slice(0, 240),
            level: String(body.level || 'intermediario'),
            tutorId: String(body.tutorId || 'oddi'),
            oddiIntensity: body.oddiIntensity === 'leve' ? 'leve' : 'raiz',
            history: safeHistory,
          });
          return sendJson(req, res, 200, { ok: true, ...geminiResult });
        } catch (err) {
          console.warn('[FluentIA] Fallback para IA local:', err?.name || 'erro');
          const localFallback = generateConversationTurn({
            message,
            scenarioId: String(body.scenarioId || 'free'),
            level: String(body.level || 'intermediario'),
            tutorId: String(body.tutorId || 'oddi'),
            oddiIntensity: body.oddiIntensity === 'leve' ? 'leve' : 'raiz',
            history: safeHistory,
          });
          return sendJson(req, res, 200, {
            ok: true,
            ...localFallback,
            fallbackReason: 'Falha ao conectar no Gemini; usando motor local.',
          });
        }
      }

      const localResult = generateConversationTurn({
        message,
        scenarioId: String(body.scenarioId || 'free'),
        level: String(body.level || 'intermediario'),
        tutorId: String(body.tutorId || 'oddi'),
        oddiIntensity: body.oddiIntensity === 'leve' ? 'leve' : 'raiz',
        history: safeHistory,
      });
      return sendJson(req, res, 200, { ok: true, ...localResult });
    }

    if (pathname === '/api/ai/check-text' && req.method === 'POST') {
      if (!requireAuth(req, res)) return;
      const body = await readJsonBody(req, 32 * 1024);
      const text = String(body.text || '').trim().slice(0, 2000);
      if (!text) {
        return sendJson(req, res, 400, { ok: false, error: 'Envie um texto para correção.' });
      }

      const apiKey = pickApiKey(req, body);
      if (apiKey) {
        try {
          const geminiCheck = await checkTextWithGemini({
            apiKey,
            model: body.model,
            text,
            level: String(body.level || 'intermediario'),
            tutorId: String(body.tutorId || 'oddi'),
            oddiIntensity: body.oddiIntensity === 'leve' ? 'leve' : 'raiz',
            targetSentence: String(body.targetSentence || '').slice(0, 500),
          });
          return sendJson(req, res, 200, { ok: true, ...geminiCheck });
        } catch (err) {
          console.warn('[FluentIA] Fallback check-text local:', err?.name || 'erro');
        }
      }

      const localCheck = analyzeEnglish(text, {
        level: String(body.level || 'intermediario'),
        tutorId: String(body.tutorId || 'oddi'),
        oddiIntensity: body.oddiIntensity === 'leve' ? 'leve' : 'raiz',
        targetSentence: String(body.targetSentence || '').slice(0, 500),
      });
      return sendJson(req, res, 200, { ok: true, ...localCheck, engine: 'local' });
    }

    if (pathname === '/api/progress' && req.method === 'GET') {
      const user = requireAuth(req, res);
      if (!user) return;
      return sendJson(req, res, 200, { ok: true, state: getUserProgress(user.id) });
    }

    if (pathname === '/api/progress' && req.method === 'POST') {
      const user = requireAuth(req, res);
      if (!user) return;
      const body = await readJsonBody(req, 220 * 1024);
      const saved = saveUserProgress(user.id, body);
      if (!saved.ok) {
        return sendJson(req, res, saved.status, { ok: false, error: saved.error });
      }
      return sendJson(req, res, 200, { ok: true });
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(req, res, 404, { ok: false, error: 'Rota não encontrada.' });
    }
  } catch (err) {
    if (err instanceof PayloadError) {
      return sendJson(req, res, err.status, { ok: false, error: err.message });
    }
    console.error('[FluentIA API Error]', err?.name || err);
    return sendJson(req, res, 500, { ok: false, error: 'Erro interno no servidor.' });
  }

  // Arquivos estáticos — ALLOWLIST ESTRITA (zero risco de expor .git, data/, server/, .env, etc.)
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    applySecurityHeaders(req, res);
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    return serveFile(req, res, INDEX_FILE, '.html');
  }
  if (pathname === '/styles.css') {
    return serveFile(req, res, STYLES_FILE, '.css');
  }
  if (pathname === '/manifest.json' || pathname === '/sw.js' ||
      pathname === '/icon-192.png' || pathname === '/icon-512.png' ||
      pathname === '/icon-512-maskable.png') {
    const ext = pathname.slice(pathname.lastIndexOf('.'));
    return serveFile(req, res, path.resolve(__dirname, pathname.slice(1)), ext);
  }
  if (/^\/audio\/(en|en-m|es|es-f)\/[0-9a-f]{10}\.mp3$/.test(pathname)) {
    return serveFile(req, res, path.resolve(__dirname, ...pathname.slice(1).split('/')), '.mp3');
  }

  if (pathname.startsWith('/js/') && pathname.endsWith('.js')) {
    const segments = pathname.slice(1).split('/');
    if (segments.some((s) => !s || s === '..' || s === '.' || s.startsWith('.'))) {
      applySecurityHeaders(req, res);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const candidate = path.resolve(__dirname, ...segments);
    if (!candidate.startsWith(JS_DIR + path.sep)) {
      applySecurityHeaders(req, res);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    return serveFile(req, res, candidate, '.js');
  }

  applySecurityHeaders(req, res);
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(PORT, HOST, () => {
  console.log(`FluentIA server running at http://${HOST}:${PORT}`);
});
