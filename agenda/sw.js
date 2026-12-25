// Service worker d'APSA Agenda : l'application s'ouvre et fonctionne sans internet.
// Changer VERSION à chaque mise à jour pour que les téléphones reçoivent la nouvelle version.
const VERSION = 'apsa-agenda-v1';
const SHELL = ['/agenda/', '/agenda/index.html', '/agenda/manifest.webmanifest', '/agenda/icone-192.png', '/agenda/icone-512.png', '/agenda/icone-maskable-512.png', '/agenda/apple-touch-icon.png', '/apsa-installer.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('apsa-agenda-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    // Page : réseau d'abord (mises à jour), copie gardée si hors ligne.
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(k => k.put('/agenda/index.html', c)); } return res; })
      .catch(() => caches.match('/agenda/index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c)); }
    return res;
  })));
});
