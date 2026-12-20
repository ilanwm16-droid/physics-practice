// Offline support: pages are network-first (fresh when online), assets are cache-first.
const CACHE = 'physics-v1';
const FONTS = 'physics-fonts-v1';
const CORE = [
  './', 'index.html', 'razbor.html', 'zadacha.html', 'trenirovka.html',
  'app.js', 'manifest.webmanifest',
  'img/nosachon-p2.png', 'img/nosachon-p3.png', 'img/nosachon-p4.png', 'img/nosachon-p6.png',
  'img/icon-192.png', 'img/icon-512.png', 'img/apple-touch-icon.png', 'img/favicon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    if (req.mode === 'navigate' || req.destination === 'document') {
      e.respondWith(
        fetch(req)
          .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
          .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
      );
    } else {
      e.respondWith(
        caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
          return res;
        }))
      );
    }
    return;
  }

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(FONTS).then(c => c.match(req).then(hit => {
        const net = fetch(req).then(res => { c.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      }))
    );
  }
});
