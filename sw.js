const CACHE_NAME = 'ielvo-v2-shell-v13';
const CAM_DATA_CACHE = 'ielvo-v2-cam-data-v2';
const APP_SHELL = ['./', './index.html', './lexivo.html', './manifest.webmanifest', './icon-192.svg'];
const OPTIONAL_CDN_SHELL = [
  'https://cdn.jsdelivr.net/npm/animejs@5.1.0/dist/bundles/anime.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.2.5/purify.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
];

const BYPASS_HOSTS = [
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'firebaseinstallations.googleapis.com',
  'script.google.com',
  'script.googleusercontent.com',
  'drive.google.com',
  'drive.usercontent.google.com',
  'docs.google.com'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache =>
        cache.addAll(APP_SHELL)
          .catch(() => {})
          .then(() => Promise.allSettled(OPTIONAL_CDN_SHELL.map(u => cache.add(u).catch(() => {}))))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k.startsWith('ielvo-v2-shell-') && k !== CACHE_NAME)
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (BYPASS_HOSTS.some(h => url.hostname === h || url.hostname.endsWith('.' + h))) return;

  // Cambridge catalog manifest: Network-First so updates appear immediately, fallback to cache offline
  if (url.pathname.endsWith('/cam-data/manifest.json')) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CAM_DATA_CACHE).then(c => c.put(req, copy).catch(() => {}));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Individual Cambridge sharded test JSONs: Cache-First / SWR for instant offline loading
  if (url.pathname.includes('/cam-data/') && url.pathname.endsWith('.json')) {
    event.respondWith(
      caches.open(CAM_DATA_CACHE).then(cache =>
        cache.match(req).then(cached => {
          const net = fetch(req)
            .then(res => {
              if (res && res.ok) {
                const copy = res.clone();
                cache.put(req, copy).catch(() => {});
              }
              return res;
            })
            .catch(() => cached);
          return cached || net;
        })
      )
    );
    return;
  }

  const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html') || url.pathname.endsWith('/index.html');
  if (isNav) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy).catch(() => {}));
          }
          return res;
        })
        .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html') || caches.match('./')))
    );
    return;
  }

  // Static CDN & local assets: Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req)
        .then(res => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy).catch(() => {}));
          }
          return res;
        })
        .catch(() => cached);
      return cached || net;
    })
  );
});
