import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeEnglish, generateConversationTurn } from './server/localAiEngine.mjs';
import { ALLOWED_MODELS, checkTextWithGemini, chatWithGemini, resolveModel, testGeminiKey } from './server/geminiService.mjs';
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
  saveUserProgress,
} from './server/authService.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

function sendJson(res, status, data, extraHeaders = {}) {
  applySecurityHeaders(res);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Payload muito grande.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON inválido.'));
      }
    });
    req.on('error', reject);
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
    sendJson(res, 401, { ok: false, error: 'Faça login para acessar este recurso.' });
    return null;
  }
  return user;
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  // API endpoints
  try {
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        app: 'FluentIA',
        envGeminiConfigured: Boolean(process.env.GEMINI_API_KEY),
        defaultModel: resolveModel(),
        allowedModels: ALLOWED_MODELS,
        timestamp: new Date().toISOString(),
      });
    }

    // ============ Autenticação ============
    if (pathname === '/api/auth/me' && req.method === 'GET') {
      const user = getSessionUser(req);
      return sendJson(res, 200, {
        ok: true,
        authenticated: Boolean(user),
        user,
      });
    }

    if (pathname === '/api/auth/register' && req.method === 'POST') {
      const limit = checkRateLimit(`register:${getClientIp(req)}`);
      if (!limit.allowed) {
        return sendJson(res, 429, {
          ok: false,
          error: `Muitas tentativas. Aguarde ${limit.retryMinutes} minuto(s) e tente novamente.`,
        });
      }
      const body = await readJsonBody(req);
      const result = registerUser({
        name: body.name,
        email: body.email,
        password: body.password,
      });
      if (!result.ok) {
        return sendJson(res, result.status, { ok: false, error: result.error });
      }
      const token = createSessionToken(result.user.id);
      const cookie = buildSessionCookie(token, isRequestSecure(req));
      return sendJson(res, 201, { ok: true, user: result.user }, { 'Set-Cookie': cookie });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const limit = checkRateLimit(`login:${getClientIp(req)}`);
      if (!limit.allowed) {
        return sendJson(res, 429, {
          ok: false,
          error: `Muitas tentativas. Aguarde ${limit.retryMinutes} minuto(s) e tente novamente.`,
        });
      }
      const body = await readJsonBody(req);
      const result = authenticateUser({
        email: body.email,
        password: body.password,
      });
      if (!result.ok) {
        return sendJson(res, result.status, { ok: false, error: result.error });
      }
      const token = createSessionToken(result.user.id);
      const cookie = buildSessionCookie(token, isRequestSecure(req));
      return sendJson(res, 200, { ok: true, user: result.user }, { 'Set-Cookie': cookie });
    }

    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      const cookie = buildClearSessionCookie(isRequestSecure(req));
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': cookie });
    }

    // ============ Rotas Protegidas (exigem login) ============
    if (pathname === '/api/ai/test-key' && req.method === 'POST') {
      if (!requireAuth(req, res)) return;
      const body = await readJsonBody(req);
      const apiKey = pickApiKey(req, body);
      if (!apiKey) {
        return sendJson(res, 400, { ok: false, error: 'Cole uma GEMINI_API_KEY válida para testar.' });
      }
      const result = await testGeminiKey(apiKey, body.model);
      return sendJson(res, 200, { ok: true, ...result });
    }

    if (pathname === '/api/ai/chat' && req.method === 'POST') {
      if (!requireAuth(req, res)) return;
      const body = await readJsonBody(req);
      const message = String(body.message || '').trim();
      if (!message) {
        return sendJson(res, 400, { ok: false, error: 'Envie uma mensagem em inglês.' });
      }

      const apiKey = pickApiKey(req, body);
      if (apiKey) {
        try {
          const geminiResult = await chatWithGemini({
            apiKey,
            model: body.model,
            message,
            scenarioTitle: body.scenarioTitle,
            scenarioDescription: body.scenarioDescription,
            level: body.level || 'intermediario',
            tutorId: body.tutorId || 'oddi',
            oddiIntensity: body.oddiIntensity || 'raiz',
            history: Array.isArray(body.history) ? body.history : [],
          });
          return sendJson(res, 200, { ok: true, ...geminiResult });
        } catch (err) {
          console.warn('[FluentIA] Fallback para IA local:', err?.message || err);
          const localFallback = generateConversationTurn({
            message,
            scenarioId: body.scenarioId || 'free',
            level: body.level || 'intermediario',
            tutorId: body.tutorId || 'oddi',
            oddiIntensity: body.oddiIntensity || 'raiz',
            history: Array.isArray(body.history) ? body.history : [],
          });
          return sendJson(res, 200, {
            ok: true,
            ...localFallback,
            fallbackReason: err?.message || 'Falha ao conectar no Gemini; usando motor local.',
          });
        }
      }

      const localResult = generateConversationTurn({
        message,
        scenarioId: body.scenarioId || 'free',
        level: body.level || 'intermediario',
        tutorId: body.tutorId || 'oddi',
        oddiIntensity: body.oddiIntensity || 'raiz',
        history: Array.isArray(body.history) ? body.history : [],
      });
      return sendJson(res, 200, { ok: true, ...localResult });
    }

    if (pathname === '/api/ai/check-text' && req.method === 'POST') {
      if (!requireAuth(req, res)) return;
      const body = await readJsonBody(req);
      const text = String(body.text || '').trim();
      if (!text) {
        return sendJson(res, 400, { ok: false, error: 'Envie um texto para correção.' });
      }

      const apiKey = pickApiKey(req, body);
      if (apiKey) {
        try {
          const geminiCheck = await checkTextWithGemini({
            apiKey,
            model: body.model,
            text,
            level: body.level || 'intermediario',
            tutorId: body.tutorId || 'oddi',
            oddiIntensity: body.oddiIntensity || 'raiz',
            targetSentence: body.targetSentence || '',
          });
          return sendJson(res, 200, { ok: true, ...geminiCheck });
        } catch (err) {
          console.warn('[FluentIA] Fallback check-text local:', err?.message || err);
        }
      }

      const localCheck = analyzeEnglish(text, {
        level: body.level || 'intermediario',
        tutorId: body.tutorId || 'oddi',
        oddiIntensity: body.oddiIntensity || 'raiz',
        targetSentence: body.targetSentence || '',
      });
      return sendJson(res, 200, { ok: true, ...localCheck, engine: 'local' });
    }

    if (pathname === '/api/progress' && req.method === 'GET') {
      const user = requireAuth(req, res);
      if (!user) return;
      return sendJson(res, 200, { ok: true, state: getUserProgress(user.id) });
    }

    if (pathname === '/api/progress' && req.method === 'POST') {
      const user = requireAuth(req, res);
      if (!user) return;
      const body = await readJsonBody(req);
      saveUserProgress(user.id, body);
      return sendJson(res, 200, { ok: true });
    }
  } catch (err) {
    console.error('[FluentIA API Error]', err);
    return sendJson(res, 500, { ok: false, error: err?.message || 'Erro interno no servidor.' });
  }

  // Arquivos estáticos
  const filePath = pathname === '/' ? '/index.html' : pathname;
  // Bloquear acesso direto a arquivos privados, servidor ou dotfiles
  const baseName = path.basename(filePath);
  if (
    filePath.startsWith('/server') ||
    filePath.startsWith('/data') ||
    filePath.startsWith('/node_modules') ||
    baseName.startsWith('.env') ||
    baseName.startsWith('.') ||
    filePath === '/render.yaml' ||
    filePath === '/package.json' ||
    filePath === '/package-lock.json'
  ) {
    applySecurityHeaders(res);
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const resolvedPath = path.normalize(path.join(__dirname, filePath));
  if (!resolvedPath.startsWith(__dirname)) {
    applySecurityHeaders(res);
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err || !stats.isFile()) {
      applySecurityHeaders(res);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(resolvedPath).toLowerCase();
    applySecurityHeaders(res);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    const stream = fs.createReadStream(resolvedPath);
    stream.on('error', () => {
      if (!res.headersSent) res.writeHead(500);
      res.end('Internal server error');
    });
    stream.pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`FluentIA server running at http://${HOST}:${PORT}`);
});
