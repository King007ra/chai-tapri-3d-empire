/* Chai Tapri 3D Empire - PWA Service Worker */
const CACHE_PREFIX = 'chai-tapri-empire-';
const CACHE_VERSION = 'v6-pwa-1';
const STATIC_CACHE = CACHE_PREFIX + 'static-' + CACHE_VERSION;
const RUNTIME_CACHE = CACHE_PREFIX + 'runtime-' + CACHE_VERSION;

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

const THREE_CDN_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';

function isValidCacheableResponse(response) {
  return Boolean(
    response &&
    response.ok &&
    response.status === 200 &&
    (response.type === 'basic' || response.type === 'cors')
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const staticCache = await caches.open(STATIC_CACHE);
      await staticCache.addAll(CORE_ASSETS);

      // Best-effort pre-cache of Three.js CDN dependency without blocking install if offline
      try {
        const threeRequest = new Request(THREE_CDN_URL, {
          mode: 'cors',
          credentials: 'omit'
        });
        const threeResponse = await fetch(threeRequest);
        if (isValidCacheableResponse(threeResponse)) {
          const runtimeCache = await caches.open(RUNTIME_CACHE);
          await runtimeCache.put(THREE_CDN_URL, threeResponse.clone());
        }
      } catch (err) {
        // Will be cached on the first successful online fetch
      }
    })()
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([STATIC_CACHE, RUNTIME_CACHE]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key.startsWith(CACHE_PREFIX) && !validCaches.has(key)) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') {
    return;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch (err) {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;
  const isThreeDependency =
    request.url === THREE_CDN_URL ||
    (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('/three'));

  // Navigation requests (index.html): Network-First so game updates arrive promptly, with offline cache fallback
  if (request.mode === 'navigate' || (isSameOrigin && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')))) {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          if (isValidCacheableResponse(networkResponse)) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone()).catch(() => {});
            cache.put('./index.html', networkResponse.clone()).catch(() => {});
          }
          return networkResponse;
        } catch (err) {
          const cachedExact = await caches.match(request);
          if (cachedExact) return cachedExact;
          const cachedIndex = await caches.match('./index.html');
          if (cachedIndex) return cachedIndex;
          const cachedRoot = await caches.match('./');
          if (cachedRoot) return cachedRoot;
          return new Response('Offline: Open the game once while online to cache it.', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        }
      })()
    );
    return;
  }

  // Same-origin static assets (manifest, icons, etc.): Cache-First with network update
  if (isSameOrigin) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) {
          return cached;
        }
        try {
          const networkResponse = await fetch(request);
          if (isValidCacheableResponse(networkResponse)) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone()).catch(() => {});
          }
          return networkResponse;
        } catch (err) {
          return new Response('', { status: 504, statusText: 'Offline' });
        }
      })()
    );
    return;
  }

  // External Three.js dependency: Cache-First after first successful online load
  if (isThreeDependency) {
    event.respondWith(
      (async () => {
        const runtimeCache = await caches.open(RUNTIME_CACHE);
        const cached = await runtimeCache.match(request, { ignoreVary: true });
        if (cached) {
          return cached;
        }
        try {
          const networkResponse = await fetch(request);
          if (isValidCacheableResponse(networkResponse)) {
            runtimeCache.put(request, networkResponse.clone()).catch(() => {});
          }
          return networkResponse;
        } catch (err) {
          const fallbackCached = await runtimeCache.match(THREE_CDN_URL, { ignoreVary: true });
          if (fallbackCached) {
            return fallbackCached;
          }
          return new Response('Offline: 3D engine not cached yet.', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        }
      })()
    );
  }
});
