import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_STORAGE_BUCKET,
  buildStorageAudioUrl,
  clearStorageMissCacheForTests,
  fetchStorageAudio,
  parseStaticAudioUrl,
  resolveStorageAudioUrl,
} from '../js/services/audioStorage.js';

test('monta URL pública do bucket por pasta/voz e hash', () => {
  assert.equal(AUDIO_STORAGE_BUCKET, 'fluentia-audio');
  assert.equal(
    buildStorageAudioUrl('en', '0123456789.mp3'),
    'https://igyzounaknumtjqaxhjj.supabase.co/storage/v1/object/public/fluentia-audio/en/0123456789.mp3'
  );
  assert.equal(
    buildStorageAudioUrl('en-m', '0123456789.mp3', 'https://exemplo.supabase.co/'),
    'https://exemplo.supabase.co/storage/v1/object/public/fluentia-audio/en-m/0123456789.mp3'
  );
  assert.equal(buildStorageAudioUrl('xx', '0123456789.mp3'), null);
  assert.equal(buildStorageAudioUrl('en', '../segredo.mp3'), null);
  assert.equal(buildStorageAudioUrl('en', 'sem-extensao'), null);
});

test('extrai pasta/arquivo da URL local do manifesto', () => {
  assert.deepEqual(parseStaticAudioUrl('./audio/es-f/abcdef0123.mp3?v=hd3'), {
    folder: 'es-f',
    file: 'abcdef0123.mp3',
  });
  assert.equal(parseStaticAudioUrl('./js/app.js'), null);
  assert.equal(
    resolveStorageAudioUrl('./audio/es/abcdef0123.mp3?v=hd3'),
    'https://igyzounaknumtjqaxhjj.supabase.co/storage/v1/object/public/fluentia-audio/es/abcdef0123.mp3'
  );
});

test('baixa MP3 do Storage com fetch mockado e memoriza 404', async () => {
  clearStorageMissCacheForTests();
  const mp3 = new Uint8Array(512).fill(7);
  let calls = 0;
  const okFetch = async (url) => {
    calls += 1;
    assert.match(url, /\/fluentia-audio\/en\/0123456789\.mp3$/);
    return { ok: true, arrayBuffer: async () => mp3.buffer.slice(0) };
  };
  const raw = await fetchStorageAudio('en', '0123456789.mp3', { fetchImpl: okFetch });
  assert.equal(raw.byteLength, 512);
  assert.equal(calls, 1);

  let missCalls = 0;
  const missFetch = async () => {
    missCalls += 1;
    return { ok: false, status: 404, arrayBuffer: async () => new ArrayBuffer(0) };
  };
  assert.equal(await fetchStorageAudio('en', 'ffffffffff.mp3', { fetchImpl: missFetch }), null);
  assert.equal(await fetchStorageAudio('en', 'ffffffffff.mp3', { fetchImpl: missFetch }), null);
  assert.equal(missCalls, 1, 'segunda tentativa usa o cache de miss');
  clearStorageMissCacheForTests();
});
