/* Makasi : fonctionne hors ligne une fois installée. */
var V = 'makasi-0.2';
var F = ['./', 'index.html', 'style.css', 'app.js', 'dessins.js', 'config.js', 'data/exercices.js', 'langues.js', 'confidentialite.html', 'logo-apsa.png', 'qr-apsasante.png', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(F); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request).then(function (n) { var c = n.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); return n; }); }));
});
