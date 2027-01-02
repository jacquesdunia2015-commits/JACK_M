/* Diagnoki · fonctionne hors ligne une fois ouverte ou installée.
   Ne touche qu'à ses propres copies (d'autres applications APSA partagent la même adresse). */
var V = 'diagnoki-v7';
var F = ['./', 'index.html', 'style.css', 'app.js', 'i18n.js', 'i18n-plus.js', 'demo.js', 'data/signs.js', 'data/exams.js', 'data/diseases1.js', 'data/diseases2.js', 'data/diseases3.js', 'data/growth.js', 'lib/qrcode.js', 'tools.js', 'data/treatments.js', 'treat.js', 'data/sops.js', 'lab.js',
  'logo-apsa.png', 'qr-apsasante.png', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest', '/apsa-installer.js'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(F); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('diagnoki-') === 0 && x !== V; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
function completer() { return caches.open(V).then(function (c) { return Promise.all(F.map(function (u) { return c.match(u).then(function (r) { return r || c.add(u).catch(function () {}); }); })); }); }
self.addEventListener('fetch', function (e) {
  var q = e.request, u = new URL(q.url), ici = new URL('./', self.location).pathname;
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (!u.pathname.startsWith(ici) && u.pathname !== '/apsa-installer.js') return;
  if (q.mode === 'navigate') {   // la page : internet d'abord, sinon la copie
    e.respondWith(fetch(q).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(V).then(function (x) { x.put('index.html', c); }); e.waitUntil(completer()); } return r; })
      .catch(function () { return caches.match('index.html', {ignoreSearch: true}).then(function (r) { return r || caches.match('./'); }); }));
    return;
  }
  // fichiers : la copie d'abord, mise à jour en arrière-plan
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(q, {ignoreSearch: true}).then(function (v) {
      var n = fetch(q).then(function (r) { if (r.ok) c.put(q, r.clone()); return r; });
      if (v) { e.waitUntil(n.catch(function () {})); return v; }
      return n;
    });
  }));
});
