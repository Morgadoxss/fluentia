#!/usr/bin/env node
// Adiciona ao STATIC_AUDIO_MAP as frases da Fase 2 (chave en|texto normalizado
// -> sha1("en|texto")[:10].mp3), sem remover nenhuma entrada existente.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const manifestPath = join(here, '..', '..', 'js', 'data', 'audioManifest.js');
const sentences = JSON.parse(readFileSync(join(here, 'phase2-sentences.json'), 'utf8'));
const norm = (t) => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ');
const fileFor = (t) => `${createHash('sha1').update(`en|${norm(t)}`).digest('hex').slice(0, 10)}.mp3`;

const src = readFileSync(manifestPath, 'utf8');
const start = src.indexOf('export const STATIC_AUDIO_MAP = {');
const end = src.lastIndexOf('};');
if (start < 0 || end < 0) throw new Error('STATIC_AUDIO_MAP não encontrado');
const head = src.slice(0, start);
const body = src.slice(start, end);
const entries = new Map();
for (const m of body.matchAll(/^\s*("(?:[^"\\]|\\.)*"):\s*("(?:[^"\\]|\\.)*"),?$/gm)) {
  entries.set(JSON.parse(m[1]), JSON.parse(m[2]));
}
const before = entries.size;
let added = 0;
for (const s of sentences) {
  const key = `en|${norm(s)}`;
  if (!entries.has(key)) {
    entries.set(key, fileFor(s));
    added += 1;
  } else if (entries.get(key) !== fileFor(s)) {
    throw new Error(`conflito de arquivo para ${key}: ${entries.get(key)} != ${fileFor(s)}`);
  }
}
const sorted = [...entries.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
const lines = sorted.map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
writeFileSync(
  manifestPath,
  `${head}export const STATIC_AUDIO_MAP = {\n${lines.join(',\n')}\n};\n`,
);
console.log(`manifesto: ${before} -> ${entries.size} entradas (+${added} da Fase 2)`);
