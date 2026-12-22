/**
 * Gerenciador de Modo Offline do FluentIA:
 * - Monitora conectividade real (online / offline)
 * - Consulta quantos arquivos/MB já estão no CacheStorage
 * - Baixa pacotes completos de áudios neurais (0ms) por nível para estudar sem internet
 */

import { getLessonsByLevel, getChapterLessons } from '../data/curriculum.js?v=20261222l';
import { resolveStaticAudioPath } from '../data/audioManifest.js?v=20261222l';
import { audioPackUrlFor } from '../data/audioPacks/index.js?v=20261222l';
import { resolveStorageAudioUrl } from './audioStorage.js?v=20261222l';

export const AUDIO_CACHE_NAME = 'fluentia-audio-v3';
export const APP_CACHE_PREFIX = 'fluentia-cache-';

export function isOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
}

export function subscribeOnlineStatus(callback) {
  if (typeof window === 'undefined') return () => {};
  const onOnline = () => callback(true);
  const onOffline = () => callback(false);
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}

export async function getOfflineCacheStats() {
  if (typeof caches === 'undefined') {
    return { supported: false, appFiles: 0, audioFiles: 0, estimatedMb: '0.0' };
  }
  try {
    const keys = await caches.keys();
    let appFiles = 0;
    let audioFiles = 0;
    for (const k of keys) {
      const cache = await caches.open(k);
      const reqs = await cache.keys();
      if (k === AUDIO_CACHE_NAME) audioFiles += reqs.length;
      else if (k.startsWith(APP_CACHE_PREFIX)) appFiles += reqs.length;
    }
    // Média real dos MP3s estáticos (47.98 MB / 10474 ≈ 4.7 KB por áudio)
    const estimatedMb = ((audioFiles * 4.8) / 1024).toFixed(1);
    return { supported: true, appFiles, audioFiles, estimatedMb };
  } catch {
    return { supported: false, appFiles: 0, audioFiles: 0, estimatedMb: '0.0' };
  }
}

function collectAudioUrlsFromLessons(lessons, lang = 'en', studioGender = 'female') {
  const urls = new Set();
  const add = (text) => {
    if (!text) return;
    const p = resolveStaticAudioPath(lang, text, studioGender);
    if (!p) return;
    // Frases da Fase 2 vivem em pacotes embutidos por lição/voz: baixar o
    // pacote da voz selecionada em vez de MP3 solto que não está no servidor.
    const m = p.match(/\/audio\/([^/]+)\/([^/?]+)/);
    const packUrl = m ? audioPackUrlFor(m[1], m[2]) : null;
    urls.add(packUrl || p);
  };

  for (const lesson of lessons || []) {
    for (const eg of lesson.grammarGuide?.examples || []) add(eg.en);
    for (const ex of lesson.exercises || []) {
      add(ex.answerEn);
      add(ex.audioText);
      add(ex.targetPhrase);
      if (Array.isArray(ex.options) && !/significa|quer dizer/i.test(ex.promptPt || '')) {
        for (const opt of ex.options) add(opt);
      }
      for (const v of ex.vocab || []) {
        add(v.term);
        add(v.example);
      }
    }
  }
  return Array.from(urls);
}

export function collectLevelAudioUrls(levelId, lang = 'en', studioGender = 'female') {
  return collectAudioUrlsFromLessons(getLessonsByLevel(levelId, lang), lang, studioGender);
}

export function collectChapterAudioUrls(chapterId, lang = 'en', studioGender = 'female') {
  return collectAudioUrlsFromLessons(getChapterLessons(chapterId, lang), lang, studioGender);
}

async function downloadUrlsPack(urls, onProgress) {
  if (typeof caches === 'undefined') {
    throw new Error('Cache offline não suportado neste navegador.');
  }
  const total = urls.length;
  if (total === 0) {
    onProgress?.({ done: 0, total: 0, cachedNow: 0, percent: 100 });
    return { done: 0, total: 0, cachedNow: 0, failed: 0 };
  }

  const cache = await caches.open(AUDIO_CACHE_NAME);
  let done = 0;
  let cachedNow = 0;
  let failed = 0;
  const toFetch = [];

  for (const url of urls) {
    const hit = await cache.match(url);
    if (hit) {
      done += 1;
    } else {
      toFetch.push(url);
    }
  }

  onProgress?.({ done, total, cachedNow, percent: Math.round((done / total) * 100) });

  const batchSize = 8;
  for (let i = 0; i < toFetch.length; i += batchSize) {
    const batch = toFetch.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (url) => {
        try {
          let res = await fetch(url);
          if (!res.ok) {
            // Áudio de fase nova pode morar só no Supabase Storage: baixa de
            // lá e guarda no cache com a URL local que o player procura.
            const storageUrl = resolveStorageAudioUrl(url);
            if (storageUrl) res = await fetch(storageUrl);
          }
          if (res.ok) {
            await cache.put(url, res.clone());
            cachedNow += 1;
          } else {
            failed += 1;
          }
        } catch {
          failed += 1;
        } finally {
          done += 1;
        }
      })
    );
    onProgress?.({ done, total, cachedNow, percent: Math.round((done / total) * 100) });
  }

  return { done, total, cachedNow, failed };
}

export async function downloadLevelAudioPack(levelId, lang = 'en', studioGender = 'female', onProgress) {
  return downloadUrlsPack(collectLevelAudioUrls(levelId, lang, studioGender), onProgress);
}

export async function downloadChapterAudioPack(chapterId, lang = 'en', studioGender = 'female', onProgress) {
  return downloadUrlsPack(collectChapterAudioUrls(chapterId, lang, studioGender), onProgress);
}

export async function getChapterOfflineState(chapterId, lang = 'en', studioGender = 'female') {
  if (typeof caches === 'undefined') return { cached: 0, total: 0, ready: false };
  const urls = collectChapterAudioUrls(chapterId, lang, studioGender);
  if (urls.length === 0) return { cached: 0, total: 0, ready: false };
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    let cached = 0;
    for (const url of urls) {
      if (await cache.match(url)) cached += 1;
    }
    return { cached, total: urls.length, ready: cached >= urls.length };
  } catch {
    return { cached: 0, total: urls.length, ready: false };
  }
}

export async function clearOfflineAudioCache() {
  if (typeof caches === 'undefined') return false;
  try {
    return await caches.delete(AUDIO_CACHE_NAME);
  } catch {
    return false;
  }
}
