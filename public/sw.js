// Carabuff service worker (no library): works offline after the first visit.
// Pages: network first, falling back to the cached app. Built files, models and fonts: cache first.
const CACHE = 'carabuff-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './manifest.webmanifest', './icons/icon-192.png']))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const keep = (res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(keep).catch(() => caches.match('./'))); return; }
  if (url.origin === location.origin || url.host.includes('fonts.g')) e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(keep)));
});
