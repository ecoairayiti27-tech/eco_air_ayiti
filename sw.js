// Éco Air Ayiti — Service Worker
// Objektif: 1) fè app la "enstalab" (Add to Home Screen)
//           2) kenbe app shell la (HTML/ikòn) disponib san entènèt
//           3) kenbe dènye repons API yo pou mòd offline

const CACHE_VERSION = 'eco-air-v1';
const SHELL_CACHE = CACHE_VERSION + '-shell';
const API_CACHE = CACHE_VERSION + '-api';

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

// ---- Enstalasyon: kenbe app shell la nan cache ----
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

// ---- Aktivasyon: retire vye vèsyon cache yo ----
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('eco-air-') && k !== SHELL_CACHE && k !== API_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// ---- Chak demand rezo ----
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Demand ki ale nan API Open-Meteo a: netwòk anpremye, cache si li echwe
  if (url.hostname.includes('open-meteo.com')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(API_CACHE).then((cache) => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // App shell (HTML, ikòn, manifest): cache anpremye, netwòk si li pa la
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).catch(() => caches.match('./index.html'));
    })
  );
});
