const CACHE_NAME = 'km-reader-studio-v37.20';
const APP_ASSETS = [
  './',
  './index.html',
  './styles.css?v=37.20',
  './js/security-lock.js',
  './js/installers.js',
  './js/auth-firebase.js?v=37.20',
  './js/pdf-engine.js?v=37.20',
  './js/matrix-ai.js?v=37.20',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.hostname.includes('generativelanguage.googleapis.com')) return;

  // v33: network first, so an updated app is used at once; the cache is only the offline fallback
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
