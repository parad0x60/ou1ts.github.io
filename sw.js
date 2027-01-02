const CACHE_NAME = 'ou1ts-pwa-v12';
const NETWORK_TIMEOUT_MS = 2500;
const COOLDOWN_MS = 30000;

const CORE_ASSETS = [
  './',
  './index.html',
  './portals.html',
  './qbank.html',
  './course-mastery.html',
  './events.html',
  './clubs.html',
  './achievements.html',
  './careers.html',
  './others.html',
  './guides.html',
  './about.html',
  './auth.html',
  './demo-shared.css?v=pwa12',
  './demo-nav.js?v=pwa12',
  './manifest.webmanifest',
  './icon-192.svg',
  './icon-512.svg'
];

// Traffic control state inside Service Worker: request deduplication + circuit breaker
const inFlight = new Map();
let circuitOpenUntil = 0;

function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

function deduplicatedNetworkFetch(request) {
  const now = Date.now();
  if (now < circuitOpenUntil) {
    return Promise.reject(new Error('Circuit breaker open'));
  }

  const key = request.url;
  if (inFlight.has(key)) {
    return inFlight.get(key).then(res => res.clone());
  }

  const promise = fetchWithTimeout(request, NETWORK_TIMEOUT_MS)
    .then(res => {
      if (res.status === 429 || res.status >= 500) {
        circuitOpenUntil = Date.now() + COOLDOWN_MS;
        throw new Error(`Origin overloaded: ${res.status}`);
      }
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return res;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise.then(res => res.clone());
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Stale-while-revalidate for HTML & assets: instant response under heavy traffic,
  // deduplicated background refresh with timeout & 429/5xx circuit breaker.
  event.respondWith(
    caches.match(event.request).then(cached => {
      const bgUpdate = deduplicatedNetworkFetch(event.request).catch(() => null);
      if (cached) {
        event.waitUntil(bgUpdate);
        return cached;
      }
      return bgUpdate.then(res => res || caches.match('./index.html'));
    })
  );
});
