#!/usr/bin/env node
// Empacota os MP3 da Fase 2 em arquivos de texto (base64) por lição e voz,
// para publicação via push de texto. Bytes idênticos aos MP3 originais:
// a integridade é conferida por hash de 100% dos arquivos ao gerar e no teste.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'node:module';

register('../strip-query-loader.mjs', import.meta.url);

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const outDir = join(root, 'js', 'data', 'audioPacks');
const sentences = JSON.parse(readFileSync(join(here, 'phase2-sentences.json'), 'utf8'));
const { PHASE2_LESSONS } = await import('../../js/data/phase2/index.js');

const norm = (t) => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ');
const fileFor = (t) => `${createHash('sha1').update(`en|${norm(t)}`).digest('hex').slice(0, 10)}.mp3`;
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

// Primeira lição em que cada frase aparece (o índice aponta o pacote certo
// mesmo quando a frase reaparece em outra lição).
const lessonOf = new Map();
for (const lesson of PHASE2_LESSONS) {
  const found = new Set();
  for (const g of lesson.grammarGuide?.examples || []) found.add(g.en);
  for (const ex of lesson.exercises || []) {
    for (const s of [ex.answerEn, ex.audioText, ex.targetPhrase, ex.passage, ex.questionEn]) {
      if (s) found.add(s);
    }
    for (const line of ex.lines || []) found.add(line.text);
    for (const opt of ex.options || []) found.add(opt);
    for (const v of ex.vocab || []) {
      found.add(v.term);
      found.add(v.example);
    }
  }
  for (const s of found) {
    const key = norm(s);
    if (key && !lessonOf.has(key)) lessonOf.set(key, lesson.id);
  }
}

const VOICES = [
  { dir: 'en', tag: 'f' },
  { dir: 'en-m', tag: 'm' },
];
const MAX_PACK_B64 = 900_000;

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const packFiles = [];
const indexEntries = []; // "dir/hash:packIdx"
let totalFiles = 0;
let totalBytes = 0;

for (const voice of VOICES) {
  const byLesson = new Map();
  for (const sentence of sentences) {
    const lessonId = lessonOf.get(norm(sentence)) || 'extra';
    if (!byLesson.has(lessonId)) byLesson.set(lessonId, []);
    byLesson.get(lessonId).push(sentence);
  }
  for (const [lessonId, lessonSentences] of [...byLesson.entries()].sort()) {
    let part = 0;
    let current = {};
    let currentSize = 0;
    const flush = () => {
      if (Object.keys(current).length === 0) return;
      part += 1;
      const name = `pack-${lessonId}-${voice.tag}${part > 1 ? `-${part}` : ''}.js`;
      const body = Object.entries(current)
        .map(([hash, b64]) => `${JSON.stringify(hash)}:${JSON.stringify(b64)}`)
        .join(',\n');
      writeFileSync(join(outDir, name), `export default {\n${body}\n};\n`);
      packFiles.push(name);
      for (const hash of Object.keys(current)) {
        indexEntries.push(`${voice.dir}/${hash}:${packFiles.length - 1}`);
      }
      current = {};
      currentSize = 0;
    };
    for (const sentence of lessonSentences) {
      const file = fileFor(sentence);
      const hash = file.replace(/\.mp3$/, '');
      const raw = readFileSync(join(root, 'audio', voice.dir, file));
      const b64 = raw.toString('base64');
      // Integridade: decodificar tem que devolver os mesmos bytes.
      if (sha256(Buffer.from(b64, 'base64')) !== sha256(raw)) {
        throw new Error(`hash divergiu ao empacotar ${voice.dir}/${file}`);
      }
      if (currentSize + b64.length > MAX_PACK_B64 && Object.keys(current).length > 0) flush();
      current[hash] = b64;
      currentSize += b64.length;
      totalFiles += 1;
      totalBytes += raw.length;
    }
    flush();
  }
}

const indexJs = `/**
 * Pacotes de áudio da Fase 2 (A1+A2) embutidos em texto (base64), por lição e voz.
 * Os bytes são idênticos aos MP3 gerados para o curso; o aluno baixa só o
 * pacote da lição que abrir, na voz selecionada (Feminina/Masculina).
 * Gerado por scripts/audio-gen/build-packs.mjs — não editar à mão.
 */

const PACK_FILES = ${JSON.stringify(packFiles)};

// "pasta/hash:índiceDoPacote" separados por espaço.
const PACK_INDEX = ${JSON.stringify(indexEntries.join(' '))};

let indexMap = null;
const packCache = new Map();

function getIndex() {
  if (!indexMap) {
    indexMap = new Map();
    for (const entry of PACK_INDEX.split(' ')) {
      const sep = entry.lastIndexOf(':');
      indexMap.set(entry.slice(0, sep), Number(entry.slice(sep + 1)));
    }
  }
  return indexMap;
}

/** Nome do pacote que contém o áudio, ou null se não estiver em pacote. */
export function audioPackFileFor(dir, file) {
  const hash = String(file || '').replace(/\\.mp3$/, '');
  const idx = getIndex().get(\`\${dir}/\${hash}\`);
  return idx === undefined ? null : PACK_FILES[idx];
}

export function hasAudioPack(dir, file) {
  return audioPackFileFor(dir, file) !== null;
}

/** URL do pacote (para download offline), ou null. */
export function audioPackUrlFor(dir, file) {
  const pack = audioPackFileFor(dir, file);
  return pack ? \`./js/data/audioPacks/\${pack}?v=20261222c\` : null;
}

function base64ToArrayBuffer(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

/**
 * Áudio do pacote como ArrayBuffer (MP3 idêntico ao gerado), ou null.
 * O pacote baixado fica em memória; o service worker guarda em cache.
 */
export async function loadPackAudio(dir, file) {
  const pack = audioPackFileFor(dir, file);
  if (!pack) return null;
  if (!packCache.has(pack)) {
    packCache.set(
      pack,
      import(\`./\${pack}?v=20261222c\`).then((mod) => mod.default).catch(() => null),
    );
  }
  const data = await packCache.get(pack);
  if (!data) return null;
  const hash = String(file || '').replace(/\\.mp3$/, '');
  const b64 = data[hash];
  return b64 ? base64ToArrayBuffer(b64) : null;
}
`;
writeFileSync(join(outDir, 'index.js'), indexJs);

console.log(`pacotes: ${packFiles.length} arquivos, ${totalFiles} áudios, ${(totalBytes / 1048576).toFixed(1)} MiB de MP3`);
const sizes = packFiles.map((f) => readFileSync(join(outDir, f)).length);
console.log(`maior pacote: ${(Math.max(...sizes) / 1024).toFixed(0)} KiB · índice: ${(indexJs.length / 1024).toFixed(0)} KiB`);
