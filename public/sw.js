// StreamVerse PWA Service Worker
const CACHE_NAME = 'streamverse-cache-v1';
const PRECACHE_URLS = [
  '/',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests and skip API / streaming / cross-origin calls
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Bypass streaming video chunks, remote iframes, and dynamic user APIs
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.includes('/watch/') ||
    url.hostname.includes('mux.dev') ||
    url.hostname.includes('tvmaze') ||
    url.hostname.includes('tmdb') ||
    url.hostname.includes('youtube') ||
    url.hostname.includes('vidsrc') ||
    url.hostname.includes('autoembed') ||
    url.hostname.includes('vidlink') ||
    url.hostname.includes('2embed')
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request);
    })
  );
});
