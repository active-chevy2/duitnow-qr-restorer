'use strict';

/*
 * DuitNow QR Restorer service worker.
 *
 * Strategy:
 * - The whole app is static and runs in the browser, so the shell is cached
 *   and the app opens offline.
 * - Same-origin GET requests: network first (always revalidated), then cache.
 * - Page navigations that fail offline fall back to the cached /index.html.
 * - Cross-origin requests and non-GET requests (the rating POST) are not touched.
 *
 * Bump CACHE_NAME whenever any cached file changes, so users get the new version.
 */

const CACHE_NAME = 'duitnow-qr-restorer-v3';
const SHELL_URL = '/index.html';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/ms/',
  '/css/style.css',
  '/js/i18n.js',
  '/js/duitnow.js',
  '/js/render.js',
  '/js/decode.js',
  '/js/app.js',
  '/js/pwa.js',
  '/vendor/jszip.min.js',
  '/vendor/jsQR.js',
  '/vendor/qrcode-generator.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // Cache each file on its own, so one missing file does not block the whole install.
      Promise.allSettled(
        CORE_ASSETS.map((url) =>
          fetch(url, { cache: 'no-cache' }).then((res) => {
            if (res.ok) return cache.put(url, res);
          })
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(networkFirst(req));
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  const isNavigation = req.mode === 'navigate';

  try {
    // Navigations use the default fetch. Other files bypass the HTTP cache,
    // so a new deploy is never hidden behind a cached copy.
    const res = await fetch(req, isNavigation ? undefined : { cache: 'no-cache' });
    if (res.ok) {
      cache.put(req, res.clone()).catch(() => {});
    }
    return res;
  } catch (_) {
    const cached = await cache.match(req);
    if (cached) return cached;
    if (isNavigation) {
      const shell = await cache.match(SHELL_URL);
      if (shell) return shell;
    }
    return Response.error();
  }
}
