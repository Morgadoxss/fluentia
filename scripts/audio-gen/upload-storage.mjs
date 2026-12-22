#!/usr/bin/env node
// Sobe MP3 novos para o bucket público `fluentia-audio` do Supabase Storage,
// no mesmo caminho pasta/hash que o player procura (en/, en-m/, es/, es-f/).
//
// Uso:
//   SUPABASE_SERVICE_KEY=... node scripts/audio-gen/upload-storage.mjs <pastaAudio>
// onde <pastaAudio> contém subpastas en/, en-m/, es/, es-f/ com os .mp3.
//
// A service key fica só na variável de ambiente de quem roda o script:
// nunca entra no repositório, no site nem em chat. Upload é idempotente
// (x-upsert), então rodar de novo só sobrescreve com os mesmos bytes.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SUPABASE_URL = 'https://igyzounaknumtjqaxhjj.supabase.co';
const BUCKET = 'fluentia-audio';
const FOLDERS = ['en', 'en-m', 'es', 'es-f'];

const root = process.argv[2];
const serviceKey = process.env.SUPABASE_SERVICE_KEY;
if (!root) {
  console.error('Uso: SUPABASE_SERVICE_KEY=... node scripts/audio-gen/upload-storage.mjs <pastaAudio>');
  process.exit(1);
}
if (!serviceKey) {
  console.error('Falta SUPABASE_SERVICE_KEY no ambiente (service_role do projeto). Não cole a chave em chat nem no código.');
  process.exit(1);
}

const jobs = [];
for (const folder of FOLDERS) {
  const dir = join(root, folder);
  let names = [];
  try {
    names = readdirSync(dir).filter((n) => n.endsWith('.mp3'));
  } catch {
    continue;
  }
  for (const name of names) jobs.push({ folder, name, path: join(dir, name) });
}

console.log(`${jobs.length} MP3 para subir em ${BUCKET}/`);
let done = 0;
let failed = 0;
const CONCURRENCY = 8;
let cursor = 0;

async function worker() {
  while (cursor < jobs.length) {
    const job = jobs[cursor];
    cursor += 1;
    const body = readFileSync(job.path);
    if (statSync(job.path).size < 200) {
      failed += 1;
      console.error(`ignorado (pequeno demais): ${job.folder}/${job.name}`);
      continue;
    }
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${job.folder}/${job.name}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'audio/mpeg',
        'x-upsert': 'true',
        'cache-control': 'public, max-age=31536000, immutable',
      },
      body,
    });
    if (res.ok) {
      done += 1;
    } else {
      failed += 1;
      console.error(`falhou ${job.folder}/${job.name}: HTTP ${res.status} ${await res.text()}`);
    }
    if ((done + failed) % 200 === 0) console.log(`${done + failed}/${jobs.length}...`);
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(`Pronto: ${done} enviados, ${failed} falhas.`);
process.exit(failed > 0 ? 1 : 0);
