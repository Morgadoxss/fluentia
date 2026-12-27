/**
 * Serviço de autenticação blindado, sessões assinadas (HMAC-SHA256) e armazenamento JSON atômico.
 * Usa exclusivamente módulos nativos do Node.js (node:crypto, node:fs, node:path).
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SECRET_FILE = path.join(DATA_DIR, '.session-secret');

export const SESSION_COOKIE_NAME = 'fluentia_session';
export const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 dias

const RATE_WINDOW_MS = 15 * 60 * 1000;
const rateBuckets = new Map();

// Hash dummy usado quando o e-mail não existe para mitigar enumeração por tempo de resposta
const DUMMY_SALT = '00112233445566778899aabbccddeeff';
const DUMMY_HASH = crypto.scryptSync('__fluentia_dummy_password__', DUMMY_SALT, 64);

const ALLOWED_PROGRESS_KEYS = new Set([
  'userName',
  'region',
  'studyFocus',
  'studyDaysPerWeek',
  'activeLanguage',
  'activeLevel',
  'trackLevel',
  'explorationCompletions',
  'activeTutor',
  'tutorStyleChosen',
  'oddiIntensity',
  'accent',
  'accentByLang',
  'autoSpeak',
  'voiceEngine',
  'studioVoice',
  'geminiVoice',
  'kokoroVoice',
  'browserVoiceName',
  'onboardingDone',
  'showChatTranslationByDefault',
  'theme',
  'xp',
  'weeklyXp',
  'weekKey',
  'league',
  'claimedLeagueWeek',
  'streakFreezes',
  'xpBoostUntil',
  'buddyCode',
  'buddyPartner',
  'buddyRewardWeek',
  'completedPills',
  'dailyPillDate',
  'customScenarios',
  'localForumPosts',
  'localForumLikes',
  'dailyXp',
  'dailyMinutes',
  'dailyGoal',
  'dailyDate',
  'dailyStats',
  'streak',
  'lastStudyDate',
  'completedLessons',
  'inProgressLessons',
  'pronunciationScores',
  'skills',
  'reviewDeck',
  'mistakesLog',
  'chatHistory',
  'chatTurnsCount',
  'reviewedCardsCount',
  'placementResult',
  'exitExamResults',
]);

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function getSessionSecret() {
  const fromEnv = String(process.env.SESSION_SECRET || '').trim();
  if (fromEnv.length >= 24) return fromEnv;

  ensureDataDir();
  if (fs.existsSync(SECRET_FILE)) {
    const existing = fs.readFileSync(SECRET_FILE, 'utf-8').trim();
    if (existing.length >= 24) return existing;
  }
  const generated = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_FILE, generated, { encoding: 'utf-8', mode: 0o600 });
  return generated;
}

function loadDb() {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    return { users: [], progressByUser: Object.create(null) };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    const progress = Object.create(null);
    if (parsed?.progressByUser && typeof parsed.progressByUser === 'object') {
      for (const [k, v] of Object.entries(parsed.progressByUser)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        progress[k] = v;
      }
    }
    return {
      users: Array.isArray(parsed?.users) ? parsed.users : [],
      progressByUser: progress,
    };
  } catch {
    return { users: [], progressByUser: Object.create(null) };
  }
}

function saveDb(db) {
  ensureDataDir();
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), { encoding: 'utf-8', mode: 0o600 });
  fs.renameSync(tmpFile, DB_FILE);
  try {
    fs.chmodSync(DB_FILE, 0o600);
  } catch {
    // Windows pode ignorar chmod POSIX
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signPayload(payloadB64) {
  const secret = getSessionSecret();
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function createSessionToken(userId) {
  const payload = {
    uid: userId,
    exp: Date.now() + SESSION_MAX_AGE_SEC * 1000,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  const expectedSig = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig, 'utf-8');
  const expectedBuf = Buffer.from(expectedSig, 'utf-8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8'));
    if (!payload?.uid || !payload?.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader) {
  const out = Object.create(null);
  if (!cookieHeader || typeof cookieHeader !== 'string') return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

export function buildSessionCookie(token, isSecure = false) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${SESSION_MAX_AGE_SEC}`,
  ];
  if (isSecure) attrs.push('Secure');
  return attrs.join('; ');
}

export function buildClearSessionCookie(isSecure = false) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    'Max-Age=0',
  ];
  if (isSecure) attrs.push('Secure');
  return attrs.join('; ');
}

export function isRequestSecure(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return proto === 'https' || Boolean(req.socket?.encrypted);
}

export function getClientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket?.remoteAddress || 'unknown';
}

function pruneExpiredBuckets(now) {
  if (rateBuckets.size < 500) return;
  for (const [k, b] of rateBuckets.entries()) {
    if (now > b.resetAt) rateBuckets.delete(k);
  }
}

export function checkRateLimit(key, maxAttempts = 20) {
  const now = Date.now();
  pruneExpiredBuckets(now);
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true };
  }
  if (bucket.count >= maxAttempts) {
    const retryMinutes = Math.max(1, Math.ceil((bucket.resetAt - now) / 60000));
    return { allowed: false, retryMinutes };
  }
  bucket.count += 1;
  return { allowed: true };
}

export function resetRateLimit(key) {
  rateBuckets.delete(key);
}

export function getUserById(userId) {
  if (!userId || typeof userId !== 'string') return null;
  const db = loadDb();
  const user = db.users.find((u) => u.id === userId);
  return sanitizeUser(user);
}

export function getSessionUser(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  const payload = verifySessionToken(token);
  if (!payload) return null;
  return getUserById(payload.uid);
}

export function registerUser({ name, email, password }) {
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ');
  const cleanEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (cleanName.length < 2 || cleanName.length > 80) {
    return { ok: false, status: 400, error: 'Informe seu nome (entre 2 e 80 caracteres).' };
  }
  if (cleanEmail.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, status: 400, error: 'Informe um e-mail válido.' };
  }
  if (rawPassword.length < 8 || rawPassword.length > 128) {
    return { ok: false, status: 400, error: 'A senha deve ter entre 8 e 128 caracteres.' };
  }

  const db = loadDb();
  if (db.users.some((u) => u.email === cleanEmail)) {
    return { ok: false, status: 409, error: 'Não foi possível concluir o cadastro com este e-mail.' };
  }

  const newUser = {
    id: crypto.randomUUID(),
    name: cleanName,
    email: cleanEmail,
    passwordHash: hashPassword(rawPassword),
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveDb(db);

  return { ok: true, user: sanitizeUser(newUser) };
}

export function authenticateUser({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!cleanEmail || !rawPassword || cleanEmail.length > 120 || rawPassword.length > 128) {
    return { ok: false, status: 400, error: 'Preencha seu e-mail e senha.' };
  }

  const db = loadDb();
  const user = db.users.find((u) => u.email === cleanEmail);
  if (!user) {
    // Executa scrypt dummy para equalizar tempo de resposta e evitar enumeração de e-mails
    const derived = crypto.scryptSync(rawPassword, DUMMY_SALT, 64);
    crypto.timingSafeEqual(derived, DUMMY_HASH);
    return { ok: false, status: 401, error: 'E-mail ou senha incorretos.' };
  }

  if (!verifyPassword(rawPassword, user.passwordHash)) {
    return { ok: false, status: 401, error: 'E-mail ou senha incorretos.' };
  }

  return { ok: true, user: sanitizeUser(user) };
}

export function getUserProgress(userId) {
  if (!userId || typeof userId !== 'string') return null;
  const db = loadDb();
  return db.progressByUser[userId] || null;
}

export function saveUserProgress(userId, progressState) {
  if (!userId || typeof userId !== 'string') return { ok: false, status: 400, error: 'Usuário inválido.' };
  if (!progressState || typeof progressState !== 'object' || Array.isArray(progressState)) {
    return { ok: false, status: 400, error: 'Dados de progresso inválidos.' };
  }

  const serialized = JSON.stringify(progressState);
  if (serialized.length > 200 * 1024) {
    return { ok: false, status: 413, error: 'Tamanho máximo de progresso excedido.' };
  }

  const safeState = Object.create(null);
  for (const key of Object.keys(progressState)) {
    if (!ALLOWED_PROGRESS_KEYS.has(key)) continue;
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    safeState[key] = progressState[key];
  }

  const db = loadDb();
  db.progressByUser[userId] = safeState;
  saveDb(db);
  return { ok: true };
}
