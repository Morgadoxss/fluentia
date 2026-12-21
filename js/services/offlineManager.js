/**
 * Gerenciador de Modo Offline do FluentIA:
 * - Monitora conectividade real (online / offline)
 * - Consulta quantos arquivos/MB já estão no CacheStorage
 * - Baixa pacotes completos de áudios neurais (0ms) por nível para estudar sem internet
 */

import { getLessonsByLevel } from '../data/curriculum.js?v=20261221o';
import { resolveStaticAudioPath } from '../data/audioManifest.js?v=20261221o';

export const AUDIO_CACHE_NAME = 'fluentia-audio-v1';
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

export function collectLevelAudioUrls(levelId, lang = 'en', studioGender = 'female') {
  const lessons = getLessonsByLevel(levelId, lang);
  const urls = new Set();
  const add = (text) => {
    if (!text) return;
    const p = resolveStaticAudioPath(lang, text, studioGender);
    if (p) urls.add(p);
  };

  for (const lesson of lessons) {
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

export async function downloadLevelAudioPack(levelId, lang = 'en', studioGender = 'female', onProgress) {
  if (typeof caches === 'undefined') {
    throw new Error('Cache offline não suportado neste navegador.');
  }
  const urls = collectLevelAudioUrls(levelId, lang, studioGender);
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
          const res = await fetch(url);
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

export async function clearOfflineAudioCache() {
  if (typeof caches === 'undefined') return false;
  try {
    return await caches.delete(AUDIO_CACHE_NAME);
  } catch {
    return false;
  }
}
