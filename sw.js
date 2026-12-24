/**
 * Service Worker do FluentIA (Modo Offline completo):
 * - App shell pré-cacheados na instalação (abre mesmo sem internet!)
 * - Navegação HTML com fallback offline para ./index.html
 * - /audio/*.mp3: cache-first (áudio neural 0ms offline!)
 * - Demais HTML / JS / CSS: network-first com fallback para cache
 */

const CACHE_NAME = 'fluentia-cache-v20261224c';
const AUDIO_CACHE = 'fluentia-audio-v3';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=20261224c',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './icon-192.png?v=20261223g',
  './icon-512.png?v=20261223g',
  './icon-512-maskable.png?v=20261223g',
  './js/app.js?v=20261224c',
  './js/data/audioManifest.js?v=20261223e',
  './js/data/audioPacks/index.js?v=20261223e',
  './js/data/audioPills.js?v=20261223e',
  './js/data/curriculum.js?v=20261223e',
  './js/data/curriculumChaptersA.js?v=20261223e',
  './js/data/curriculumChaptersB.js?v=20261223e',
  './js/data/curriculumEs.js?v=20261223e',
  './js/data/curriculumEsExtra.js?v=20261223e',
  './js/data/curriculumExpandEn1.js?v=20261223e',
  './js/data/curriculumExpandEn2.js?v=20261223e',
  './js/data/curriculumExpandEs1.js?v=20261223e',
  './js/data/curriculumExpandEs2.js?v=20261223e',
  './js/data/curriculumExpanded.js?v=20261223e',
  './js/data/lessonExpander.js?v=20261223e',
  './js/data/phase2/batchA1a.js?v=20261223e',
  './js/data/phase2/batchA1b.js?v=20261223e',
  './js/data/phase2/batchA2a.js?v=20261223e',
  './js/data/phase2/batchA2b.js?v=20261223e',
  './js/data/phase2/index.js?v=20261223e',
  './js/data/scenarios.js?v=20261223e',
  './js/data/tutors.js?v=20261223e',
  './js/services/audioStorage.js?v=20261223e',
  './js/services/bilingualAssistant.js?v=20261223e',
  './js/services/geminiLiveClient.js?v=20261223e',
  './js/services/learningEngine.js?v=20261223e',
  './js/services/localAiEngine.js?v=20261223e',
  './js/services/localAiSpanish.js?v=20261223e',
  './js/services/offlineManager.js?v=20261223e',
  './js/services/sfx.js?v=20261224c',
  './js/services/socialService.js?v=20261223e',
  './js/services/speech.js?v=20261223e',
  './js/services/storage.js?v=20261223e',
  './js/services/supabaseClient.js?v=20261223e',
  './js/utils/icons.js?v=20261223e',
  './js/utils/textFix.js?v=20261223e',
  './js/views/chatView.js?v=20261223e',
  './js/views/communityView.js?v=20261224c',
  './js/views/profileView.js?v=20261224c',
  './js/views/progressView.js?v=20261223e',
  './js/views/pronunciationView.js?v=20261223e',
  './js/views/reviewView.js?v=20261223e',
  './js/views/trailView.js?v=20261224c',
];

function fetchWithTimeout(req, ms = 2500, init = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(req, { ...init, signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        APP_SHELL.map((u) =>
          fetch(new Request(u, { cache: 'no-cache' }))
            .then((res) => (res && res.ok ? cache.put(u, res) : null))
            .catch(() => {})
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== AUDIO_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Áudios novos no Supabase Storage (bucket público fluentia-audio):
  // cache-first igual aos MP3 locais, para tocar offline depois da 1ª vez.
  if (
    url.hostname.endsWith('.supabase.co') &&
    url.pathname.includes('/storage/v1/object/public/fluentia-audio/') &&
    url.pathname.endsWith('.mp3')
  ) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const fresh = await fetch(req);
        if (fresh && fresh.ok) cache.put(req, fresh.clone());
        return fresh;
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has('ping')) return;

  // Pacotes de áudio embutidos (Fase 2): cache-first, baixados por lição/voz
  if (url.pathname.includes('/js/data/audioPacks/') && url.pathname.endsWith('.js')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const fresh = await fetch(req);
        if (fresh && fresh.ok) cache.put(req, fresh.clone());
        return fresh;
      })
    );
    return;
  }

  // Áudios MP3 pré-gerados: cache-first (0ms offline!)
  if (url.pathname.includes('/audio/') && url.pathname.endsWith('.mp3')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) cache.put(req, fresh.clone());
          return fresh;
        } catch {
          return new Response('', { status: 503, statusText: 'Offline' });
        }
      })
    );
    return;
  }

  // Navegação HTML: network-first com timeout curto e fallback garantido para ./index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetchWithTimeout(req, 2500, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const hit = await caches.match('./index.html');
          return hit || (await caches.match('./')) || new Response('Offline', { status: 503 });
        })
    );
    return;
  }

  // Arquivos versionados (?v=...): cache-first para abrir em 0ms offline ou em Wi-Fi zumbi
  if (url.searchParams.has('v')) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const fresh = await fetchWithTimeout(req, 4000, { cache: 'no-cache' });
          if (fresh && fresh.ok) cache.put(req, fresh.clone()).catch(() => {});
          return fresh;
        } catch {
          return (await cache.match(req)) || new Response('', { status: 503, statusText: 'Offline' });
        }
      })
    );
    return;
  }

  // Demais arquivos sem ?v= (manifest.json, ícones): network-first com timeout curto
  event.respondWith(
    fetchWithTimeout(req, 2500, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(async () => (await caches.match(req)) || new Response('', { status: 503, statusText: 'Offline' }))
  );
});
