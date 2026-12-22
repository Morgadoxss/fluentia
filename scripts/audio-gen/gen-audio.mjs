#!/usr/bin/env node
// Gera MP3 neural (Kokoro-82M, vozes af_heart/am_michael) no mesmo padrão
// dos áudios atuais do FluentIA: 24kHz mono 48kbps, nome sha1("en|texto")[:10].
// Uso: node gen-audio.mjs <sentences.json> <shardIndex> <shardCount> <outDir>
import { KokoroTTS } from 'kokoro-js';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const [listPath, shardIdxRaw, shardCountRaw, outDir] = process.argv.slice(2);
const shardIdx = Number(shardIdxRaw || 0);
const shardCount = Number(shardCountRaw || 1);
const sentences = JSON.parse(readFileSync(listPath, 'utf8'));
const mine = sentences.filter((_, i) => i % shardCount === shardIdx);

const norm = (t) => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ');
const fileFor = (t) => `${createHash('sha1').update(`en|${norm(t)}`).digest('hex').slice(0, 10)}.mp3`;

mkdirSync(join(outDir, 'en'), { recursive: true });
mkdirSync(join(outDir, 'en-m'), { recursive: true });

const jobs = [];
for (const text of mine) {
  const file = fileFor(text);
  for (const [voice, dir] of [['af_heart', 'en'], ['am_michael', 'en-m']]) {
    const dest = join(outDir, dir, file);
    if (!existsSync(dest)) jobs.push({ text, voice, dest });
  }
}
console.log(`shard ${shardIdx}/${shardCount}: ${mine.length} frases, ${jobs.length} áudios a gerar`);
if (!jobs.length) process.exit(0);

const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
  dtype: 'fp32',
  device: 'cpu',
});
let done = 0;
const t0 = Date.now();
for (const job of jobs) {
  try {
    const audio = await tts.generate(job.text, { voice: job.voice });
    const wavPath = `${job.dest}.wav`;
    await audio.save(wavPath);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', wavPath, '-ac', '1', '-ar', '24000', '-b:a', '48k', job.dest]);
    rmSync(wavPath, { force: true });
  } catch (err) {
    console.error('FALHA', job.voice, JSON.stringify(job.text), String(err?.message || err));
  }
  done += 1;
  if (done % 25 === 0 || done === jobs.length) {
    console.log(`shard ${shardIdx}: ${done}/${jobs.length} (${Math.round((Date.now() - t0) / 1000)}s)`);
  }
}
console.log(`shard ${shardIdx} concluído: ${done}/${jobs.length}`);
