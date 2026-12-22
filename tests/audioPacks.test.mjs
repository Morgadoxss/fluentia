import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'node:module';

register('../scripts/strip-query-loader.mjs', import.meta.url);

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sentences = JSON.parse(
  readFileSync(join(root, 'scripts', 'audio-gen', 'phase2-sentences.json'), 'utf8'),
);
// Hashes SHA-256 dos MP3 originais gerados (referência de integridade que
// viaja no repositório; os MP3 soltos da Fase 2 não são versionados).
const referenceHashes = JSON.parse(
  readFileSync(join(root, 'tests', 'fixtures', 'audio-hashes.json'), 'utf8'),
);
const { audioPackFileFor, hasAudioPack, loadPackAudio } = await import(
  '../js/data/audioPacks/index.js'
);
const { resolveStaticAudioPath } = await import('../js/data/audioManifest.js');

const norm = (t) => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ');
const fileFor = (t) =>
  `${createHash('sha1').update(`en|${norm(t)}`).digest('hex').slice(0, 10)}.mp3`;
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

test('pacotes da Fase 2: 100% dos áudios íntegros nas duas vozes', async () => {
  let checked = 0;
  for (const sentence of sentences) {
    const file = fileFor(sentence);
    for (const dir of ['en', 'en-m']) {
      assert.ok(hasAudioPack(dir, file), `${dir}/${file} sem pacote`);
      const fromPack = Buffer.from(await loadPackAudio(dir, file));
      assert.equal(sha256(fromPack), referenceHashes[`${dir}/${file}`], `${dir}/${file} divergiu`);
      checked += 1;
    }
  }
  assert.equal(checked, sentences.length * 2);
});

test('pacote baixa só a voz selecionada (pacotes separados por voz)', () => {
  const file = fileFor(sentences[0]);
  const femalePack = audioPackFileFor('en', file);
  const malePack = audioPackFileFor('en-m', file);
  assert.ok(femalePack.endsWith('-f.js'), femalePack);
  assert.ok(malePack.endsWith('-m.js'), malePack);
  assert.notEqual(femalePack, malePack);
});

test('seletor de voz: caminho do áudio muda com a voz escolhida', () => {
  const sentence = sentences[0];
  const female = resolveStaticAudioPath('en', sentence, 'female');
  const male = resolveStaticAudioPath('en', sentence, 'male');
  assert.match(female, /\/audio\/en\//);
  assert.match(male, /\/audio\/en-m\//);
  assert.ok(existsSync(join(root, 'js', 'data', 'audioPacks', audioPackFileFor('en', fileFor(sentence)))));
});

test('palavras que faltavam têm áudio íntegro nas duas vozes (EN e ES)', async () => {
  const extra = [
    ['en', 'almost'], ['en', 'apartment'], ['en', 'coffee'], ['en', 'massive'],
    ['en', 'near'], ['en', 'thursday'], ['en', 'train'],
    ['es', 'aceptará'], ['es', 'cerramos'], ['es', 'envío'], ['es', 'estudiando'],
    ['es', 'listo'], ['es', 'preocuparse'], ['es', 'quedé'], ['es', 'vale'],
  ];
  for (const [lang, word] of extra) {
    const file = `${createHash('sha1').update(`${lang}|${word}`).digest('hex').slice(0, 10)}.mp3`;
    const dirs = lang === 'es' ? ['es', 'es-f'] : ['en', 'en-m'];
    for (const dir of dirs) {
      assert.ok(hasAudioPack(dir, file), `${dir}/${file} (${word}) sem pacote`);
      const fromPack = Buffer.from(await loadPackAudio(dir, file));
      assert.equal(sha256(fromPack), referenceHashes[`${dir}/${file}`], `${dir}/${file} divergiu`);
    }
  }
});
