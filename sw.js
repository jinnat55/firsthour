// Service worker: offline-first app shell. Cache-first for same-origin GET; never caches or sees user data
// (the app makes no network requests besides loading its own files).
// Bump CACHE on every release. ASSETS must list every shipped file (test/static.test.js checks this).

const CACHE = 'fh1-v1';

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './styles/tokens.css',
  './styles/base.css',
  './styles/components.css',
  './styles/print.css',
  './src/engine/types.js',
  './src/engine/steps.js',
  './src/engine/plan.js',
  './src/engine/redact.js',
  './src/engine/recoveryScam.js',
  './src/engine/ics.js',
  './src/engine/evidence.js',
  './src/engine/countries.js',
  './src/engine/sample.js',
  './src/engine/labels.js',
  './src/ui/app.js',
  './src/ui/dom.js',
  './src/ui/router.js',
  './src/ui/store.js',
  './src/ui/util.js',
  './src/ui/views/home.js',
  './src/ui/views/wizard.js',
  './src/ui/views/plan.js',
  './src/ui/views/evidence.js',
  './src/ui/views/report.js',
  './src/ui/views/shield.js',
  './src/ui/views/helper.js',
  './src/ui/views/trust.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Same-origin GET only: the app's own files. Cache first, network as fallback. Nothing else is ever requested.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit
      || fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))),
  );
});
