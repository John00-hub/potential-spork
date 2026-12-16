/* ===================================================
   Timeout Restaurant — Service Worker  v17
   Scope: /
   Strategy:
     • Pages / navigations  →  Network-first, cached shell when the
                               network is slower than 2.5 s (offline too)
     • Images               →  Cache-first (images never change under a
                               given file name) + background refresh
     • Other static assets  →  Cache-first (main.js, redesign.*, fonts)
     • API / Paystack / FB  →  Network-only (never cache)
   v17 changes:
     • Retired public /orders dashboard; sensitive order navigations are network-only.
     • Bumped owned caches so any cached orders shell is cleared on activation.
   v16 changes:
     • Shawarma options: Goat removed, Garlic added (app.js).
   v15 changes (2G pass):
     • Precache shrinks from ~465 KB to ~90 KB. Install used to download
       ten full-size dish photos; it now caches only the shell: page, app.js,
       redesign.js, tiny font subsets and the phone-sized hero photo. Dish
       thumbnails (~6 KB each) are cached at runtime as they are seen.
     • Font files swapped for glyph-subsets (outfit-sub, cormorant-sub,
       cormorant-naira).
   v14 changes:
     • app.js is now requested with a version query (app.js?v=YYYYMMDD).
       Old workers served app.js cache-first, so returning visitors kept
       running the previous release until a second reload — a new URL
       can never be served from an old cache, so updates land on the
       first visit. BUMP THE ?v= ON index.html WHENEVER app.js CHANGES.
     • Service worker registers with updateViaCache:'none' and reloads
       once on controllerchange, so a worker update applies on the
       same visit instead of the next one.
     • The worker itself is registered as /sw.js?v=N — a fresh script
       URL bypasses both the browser HTTP cache and the CDN edge cache
       (which holds /sw.js for up to an hour). BUMP THE ?v=N IN
       index.html ALONG WITH THE CACHE NAMES ON EVERY RELEASE.
   v13 changes:
     • Customize panels, Extras strip and Clear Cart added to the menu
       (app.js + index.html) — bump so returning visitors pick them up.
   v11 changes:
     • /index.html is served with a 307 redirect, so pre-caching it
       failed silently and returning visitors waited for a full
       network round-trip. The shell is now stored under '/' only.
     • Images use cache-first: once a customer has seen a dish photo it
       is served instantly from disk on the next visit, with a
       background update that never blocks the render.
     • The navigation fallback drops from 3.5 s to 2.5 s.
     • Bigger primary caches for the menu photography.
=================================================== */

const CACHE_NAME    = 'timeout-v17';
const SHELL_CACHE   = 'timeout-shell-v17';
const RUNTIME_CACHE = 'timeout-images-v17';
const CACHE_PREFIX  = 'timeout';    /* only ever delete caches we own */

/* ─── Core shell: cached on install ─── */
const PRECACHE_ASSETS = [
  '/',
  '/app.js?v=20261216',
  '/redesign.js',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-180.png',
  /* glyph-subset fonts (20 KB each) */
  '/fonts/outfit-sub.woff2',
  '/fonts/cormorant-sub.woff2',
  '/fonts/cormorant-naira.woff2',
  '/fonts/outfit-naira.woff2',
  /* the one photo on the first screen — phone-sized (41 KB).
     Everything else is cached at runtime as the visitor scrolls to it. */
  '/images/jollof-chicken-480.webp',
  '/images/backdrop.webp'
];

/* ─── Never cache these origins / paths ─── */
const NETWORK_ONLY = [
  'js.paystack.co',
  'api.paystack.co',
  'firebaseio.com',
  'gstatic.com',
  'googletagmanager.com',
  'google-analytics.com',
  'connect.facebook.net',
  'api.web3forms.com',
  'emailjs.com',
  'fonts.googleapis.com/css'   /* css2 responses are tiny; let the browser cache them */
];

function isNetworkOnly(url) {
  return NETWORK_ONLY.some(host => url.includes(host));
}

function isImageRequest(url) {
  return /\.(webp|png|jpg|jpeg|gif|svg|ico)(\?.*)?$/.test(url);
}

function isFont(url) {
  return /fonts\.gstatic\.com/.test(url);
}

/* ════════════ INSTALL ════════════ */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(cache => Promise.all(
        PRECACHE_ASSETS.map(asset =>
          cache.add(asset).catch(err => {
            /* One bad entry must not abort the whole install. */
            console.warn('[sw] precache skipped:', asset, err && err.message);
          })
        )
      ))
      .then(() => self.skipWaiting())
  );
});

/* ════════════ ACTIVATE ════════════ */
self.addEventListener('activate', event => {
  const KEEP = new Set([CACHE_NAME, SHELL_CACHE, RUNTIME_CACHE]);
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => !KEEP.has(k))
          .filter(k => k.indexOf(CACHE_PREFIX) === 0)   /* ours only */
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* ════════════ FETCH ════════════ */
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = request.url;

  /* Only handle GET */
  if (request.method !== 'GET') return;

  /* Retired publicly exposed admin and orders pages: never serve or cache a stale offline copy. */
  const path = new URL(url).pathname;
  if (/^\/(?:orders|admin)(?:\.html)?(?:\/.*)?$/.test(path)) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }

  /* Never cache payments, analytics, Firebase */
  if (isNetworkOnly(url)) return;

  /* Pages: network-first, so a new deploy reaches returning visitors */
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  /* Images: cache-first with background refresh → instant repeat views */
  if (isImageRequest(url)) {
    event.respondWith(cacheFirst(request, RUNTIME_CACHE, true));
    return;
  }

  /* Fonts: cache-first, refreshed in the background */
  if (isFont(url)) {
    event.respondWith(cacheFirst(request, RUNTIME_CACHE, true));
    return;
  }

  /* Everything else: cache-first, refreshed when it is fetched */
  event.respondWith(cacheFirst(request, CACHE_NAME, true));
});

const SHELL_URLS = ['/', '/index.html'];

/* ─── Network-first for navigations (max 2.5s, then cached shell) ─── */
function networkFirst(request) {
  var timer;
  var cachedFallback = new Promise(function (resolve) {
    timer = setTimeout(function () {
      shellMatch().then(function (r) { resolve(r || null); });
    }, 2500);
  });

  var network = fetch(request).then(function (response) {
    clearTimeout(timer);
    var path = new URL(request.url).pathname;
    if (response && response.ok && response.type === 'basic' && (path === '/' || path === '/index.html')) {
      var copy = response.clone();
      caches.open(SHELL_CACHE).then(function (c) { c.put('/', copy); });
    }
    return response;
  }).catch(function () {
    clearTimeout(timer);
    return shellMatch();
  });

  return Promise.race([network, cachedFallback.then(function (r) { return r || network; })]);
}

function shellMatch() {
  return caches.match('/').then(function (r) {
    if (r) return r;
    return caches.match('/index.html');
  });
}

/* ─── Cache-first with optional background revalidation ─── */
function cacheFirst(request, cacheName, revalidate) {
  return caches.open(cacheName).then(function (cache) {
    return cache.match(request).then(function (cached) {
      if (cached) {
        if (revalidate) {
          fetch(request).then(function (response) {
            if (response && response.ok && response.type === 'basic') {
              cache.put(request, response.clone());
            }
          }).catch(function () {});
        }
        return cached;
      }
      return fetch(request).then(function (response) {
        if (response && response.ok && response.type === 'basic' && request.url.indexOf('admin') === -1) {
          var copy = response.clone();
          cache.put(request, copy);
        }
        return response;
      });
    });
  });
}

/* ─── Stale-While-Revalidate helper (kept for future use) ─── */
function staleWhileRevalidate(request, cacheName) {
  return caches.open(cacheName).then(cache => {
    return cache.match(request).then(cached => {
      const networkFetch = fetch(request).then(response => {
        if (response.ok) cache.put(request, response.clone());
        return response;
      }).catch(() => cached); /* offline: return stale */
      return cached || networkFetch;
    });
  });
}
