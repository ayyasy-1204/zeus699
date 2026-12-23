const CACHE_NAME = 'zeus699-v1';

// Semua aset lokal yang di-cache saat install
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json'
];

// ── Install: pre-cache aset lokal ─────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

// ── Activate: hapus cache lama ────────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// ── Fetch: Network-first untuk CDN, Cache-first untuk lokal ───────────────────
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Aset CDN (Tailwind, Font Awesome, Google Fonts) → network-first
  const isCDN = url.hostname !== self.location.hostname;

  if (isCDN) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
  } else {
    // Aset lokal → cache-first
    event.respondWith(
      caches.match(event.request).then(cached => {
        return cached || fetch(event.request).then(response => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        });
      })
    );
  }
});
