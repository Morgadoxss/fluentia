/**
 * Service Worker do FluentIA (Modo Offline completo):
 * - App shell pré-cacheados na instalação (abre mesmo sem internet!)
 * - Navegação HTML com fallback offline para ./index.html
 * - /audio/*.mp3: cache-first (áudio neural 0ms offline!)
 * - Demais HTML / JS / CSS: network-first com fallback para cache
 */

const CACHE_NAME = 'fluentia-cache-v20261223h';
const AUDIO_CACHE = 'fluentia-audio-v3';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=20261223h',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './icon-192.png?v=20261223g',
  './icon-512.png?v=20261223g',
  './icon-512-maskable.png?v=20261223g',
  './js/app.js?v=20261223h',
  './js/views/trailView.js?v=20261223h',
  './js/views/profileView.js?v=20261223e',
  './js/utils/icons.js?v=20261223e',
  './js/utils/textFix.js?v=20261223e',
  './js/services/speech.js?v=20261223e',
  './js/services/storage.js?v=20261223e',
  './js/services/learningEngine.js?v=20261223e',
  './js/services/offlineManager.js?v=20261223e',
  './js/services/audioStorage.js?v=20261223e',
  './js/services/supabaseClient.js?v=20261223e',
  './js/services/geminiLiveClient.js?v=20261223e',
  './js/services/bilingualAssistant.js?v=20261223e',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(APP_SHELL.map((u) => cache.add(u).catch(() => {})))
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

  // Navegação HTML: network-first com fallback garantido para ./index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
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

  // JS, CSS, manifest e ícones: network-first com fallback para cache
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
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
