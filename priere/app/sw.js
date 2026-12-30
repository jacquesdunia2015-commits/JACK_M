// Service worker de Prières de la Foi : l'application et la Bible marchent sans internet.
// Changer VERSION à chaque mise à jour pour que les téléphones reçoivent la nouvelle version.
const VERSION = 'prieres-foi-v2';
const SHELL = ['./', './index.html', './app.js', './config.js', './contenu.js', './i18n.js', './manifest.webmanifest', './logo-apsa.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/qr-app.png', './icons/qr-site.png',
  './bible/livres.json', './bible/MAT.json', './bible/PSA.json', './bible/JHN.json', './Guide-Prieres-de-la-Foi.pdf'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k.startsWith('prieres-foi')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  if (r.mode === 'navigate') {   // page : réseau d'abord (mises à jour), cache si hors ligne
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(k => k.put('./index.html', c)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  // Fichiers (dont chaque livre de la Bible ouvert une fois) : cache d'abord.
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c)); } return res; })));
});
