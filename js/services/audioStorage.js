/**
 * Áudios novos do curso no Supabase Storage (bucket público `fluentia-audio`).
 *
 * Convenção de caminho, igual à pasta `audio/` do repositório:
 *   en/<hash>.mp3    voz feminina em inglês
 *   en-m/<hash>.mp3  voz masculina em inglês
 *   es/<hash>.mp3    voz masculina em espanhol
 *   es-f/<hash>.mp3  voz feminina em espanhol
 * onde <hash> é o mesmo nome de arquivo que o manifesto de áudio aponta
 * (sha1("en|texto")[:10] ou sha1("es|texto")[:10]).
 *
 * O player tenta, nesta ordem: MP3 estático do servidor → pacote embutido
 * da lição → Supabase Storage → Kokoro no aparelho → voz do sistema.
 * Assim, fases futuras gravam os MP3 no Storage e só o manifesto entra no
 * Git — o repositório não cresce mais com áudio.
 *
 * Leitura é pública (bucket público): nenhuma chave vai no navegador além
 * da publishable key que o app já usa. Upload é feito fora do app, com a
 * service key, que nunca entra neste código.
 */

// Mesmo projeto Supabase do restante do app (ver supabaseClient.js).
export const AUDIO_STORAGE_BASE_URL = 'https://igyzounaknumtjqaxhjj.supabase.co';
export const AUDIO_STORAGE_BUCKET = 'fluentia-audio';

const VALID_FOLDERS = new Set(['en', 'en-m', 'es', 'es-f']);
const FILE_PATTERN = /^[a-z0-9][a-z0-9_-]*\.mp3$/i;

// Caminhos que já deram 404 nesta sessão: não repetir a requisição.
const storageMissCache = new Set();

export function buildStorageAudioUrl(folder, file, baseUrl = AUDIO_STORAGE_BASE_URL) {
  const cleanFolder = String(folder || '').trim().toLowerCase();
  const cleanFile = String(file || '').trim();
  if (!VALID_FOLDERS.has(cleanFolder) || !FILE_PATTERN.test(cleanFile)) return null;
  const base = String(baseUrl || '').replace(/\/+$/, '');
  if (!base) return null;
  return `${base}/storage/v1/object/public/${AUDIO_STORAGE_BUCKET}/${cleanFolder}/${cleanFile}`;
}

/** Extrai { folder, file } de uma URL local `./audio/<pasta>/<arquivo>?v=...`. */
export function parseStaticAudioUrl(url) {
  const m = String(url || '').match(/\/audio\/([^/]+)\/([^/?#]+)/);
  if (!m) return null;
  const folder = m[1].toLowerCase();
  const file = decodeURIComponent(m[2]);
  if (!VALID_FOLDERS.has(folder) || !FILE_PATTERN.test(file)) return null;
  return { folder, file };
}

export function resolveStorageAudioUrl(staticUrl, baseUrl = AUDIO_STORAGE_BASE_URL) {
  const parsed = parseStaticAudioUrl(staticUrl);
  return parsed ? buildStorageAudioUrl(parsed.folder, parsed.file, baseUrl) : null;
}

/**
 * Baixa o MP3 do Storage. Retorna ArrayBuffer ou null (404, rede, arquivo
 * pequeno demais). `fetchImpl` é injetável para teste com mock local.
 */
export async function fetchStorageAudio(folder, file, { fetchImpl, baseUrl } = {}) {
  const url = buildStorageAudioUrl(folder, file, baseUrl);
  if (!url) return null;
  if (storageMissCache.has(url)) return null;
  const doFetch = fetchImpl || (typeof fetch !== 'undefined' ? fetch : null);
  if (!doFetch) return null;
  try {
    const res = await doFetch(url, { cache: 'force-cache' });
    if (!res || !res.ok) {
      storageMissCache.add(url);
      return null;
    }
    const raw = await res.arrayBuffer();
    if (!raw || raw.byteLength < 200) {
      storageMissCache.add(url);
      return null;
    }
    return raw;
  } catch {
    storageMissCache.add(url);
    return null;
  }
}

export function clearStorageMissCacheForTests() {
  storageMissCache.clear();
}
