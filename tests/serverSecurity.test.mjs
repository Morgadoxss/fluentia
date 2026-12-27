import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GEMINI_LIVE_MODEL, GEMINI_LIVE_VOICES } from '../js/services/geminiLiveClient.js';

test('server.mjs inclui /icon-512-maskable.png na allowlist estática', () => {
  const src = readFileSync(new URL('../server.mjs', import.meta.url), 'utf8');
  assert.match(src, /pathname === '\/icon-512-maskable\.png'/);
});

test('server.mjs CSP permite Supabase Storage, data: em media-src e WSS Gemini Live', () => {
  const src = readFileSync(new URL('../server.mjs', import.meta.url), 'utf8');
  assert.match(src, /media-src 'self' blob: data: https:\/\/igyzounaknumtjqaxhjj\.supabase\.co/);
  assert.match(src, /connect-src [^"]*wss:\/\/generativelanguage\.googleapis\.com/);
});

test('authService.mjs aceita novos campos de progresso e nunca aceita geminiConfig', () => {
  const src = readFileSync(new URL('../server/authService.mjs', import.meta.url), 'utf8');
  const match = src.match(/const ALLOWED_PROGRESS_KEYS = new Set\(\[([\s\S]*?)\]\);/);
  assert.ok(match, 'ALLOWED_PROGRESS_KEYS deve existir em authService.mjs');
  const keys = new Set([...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]));
  for (const requiredKey of ['activeLanguage', 'exitExamResults', 'voiceEngine', 'league', 'trackLevel', 'dailyStats', 'inProgressLessons']) {
    assert.ok(keys.has(requiredKey), `Chave ausente em ALLOWED_PROGRESS_KEYS: ${requiredKey}`);
  }
  assert.ok(!keys.has('geminiConfig'), 'geminiConfig nunca deve ser salvo no db.json do servidor');
});

test('geminiLiveClient.js usa gemini-live-1 e inclui a voz Fola', () => {
  assert.equal(GEMINI_LIVE_MODEL, 'gemini-live-1');
  assert.ok(GEMINI_LIVE_VOICES.some((v) => v.id === 'Fola'));
});
