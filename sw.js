/* Service Worker — Miami Grace Food (v1) */
const CACHE_NAME = 'miami-grace-food-v7';

const CORE_ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/qr-generator.js',
  './js/data.js',
  './js/app.js',
  './favicon.ico',
  './assets/favicon.png',
  './assets/favicon-32x32.png',
  './assets/favicon-16x16.png',
  './assets/apple-touch-icon.png',
  './assets/og-preview.jpg'
];

const OPTIONAL_ASSETS = [
  './assets/buffet_room.jpg',
  './assets/chili_pattern.png',
  './assets/logo_miami.png',
  './assets/card_front_bg.jpg',
  './assets/card_back_bg.jpg',
  './assets/prawns.jpg',
  './assets/beef.jpg',
  './assets/skewers.jpg',
  './assets/dessert.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      // Cache optional local images without blocking install if any is missing
      await Promise.allSettled(
        OPTIONAL_ASSETS.map((url) =>
          fetch(url).then((res) => (res.ok ? cache.put(url, res) : null))
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Navigation requests: network-first, fallback to cached index.html
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Same-origin static assets: cache-first, then network & update cache
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        });
      })
    );
  }
});
