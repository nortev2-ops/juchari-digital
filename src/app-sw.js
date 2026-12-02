/* Service worker de una app descargable/instalable. Cachea su propia página y funciona sin conexión. */
const CACHE = '__CACHE__';
const PRECACHE = __PRECACHE__;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith('jd-app-' + CACHE.split('-')[2])).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return; const url = new URL(req.url);
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put('./', c)); return r; }).catch(() => caches.match('./'))); return; }
  if (url.origin === location.origin) { e.respondWith(caches.match(req).then((r) => r || fetch(req))); return; }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => { const net = fetch(req).then((r) => { c.put(req, r.clone()); return r; }).catch(() => hit); return hit || net; })));
  }
});
