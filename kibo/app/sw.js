// Service worker de Budget du foyer : l'application fonctionne sans internet.
// Changer VERSION à chaque mise à jour pour que les téléphones reçoivent la nouvelle version.
const VERSION = 'budget-foyer-v36';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/icon.svg', './icons/apple-touch-icon.png', './logo-apsa.png', './qr-apsa.js', './commencer.js', './compte-kibo.js', './compte-apsa.js', './guide.html', './Guide-Budget-du-foyer.pdf', ...['en', 'rw', 'sw', 'ln', 'rn', 'es', 'pt', 'it', 'de', 'nl', 'ru', 'zh', 'hi', 'ar', 'ja', 'ko', 'sv', 'nb', 'da', 'pl', 'tr', 'el', 'ha', 'yo', 'wo', 'bm', 'ff'].flatMap(l => [`./guide-${l}.html`, `./Guide-Budget-du-foyer-${l}.pdf`]), './guide-outils.js', './i18n.js', './config.js', './conseils-eco.js', './conseils-eco-a.js', './conseils-eco-b.js', './kibo-couleurs.js', './cartes.js', './fonts/fonts.css', './fonts/schibsted-grotesk-400.woff2', './fonts/schibsted-grotesk-500.woff2', './fonts/schibsted-grotesk-700.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  const own = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !font) return;
  if (own && r.mode === 'navigate') {
    // Page : réseau d'abord (pour les mises à jour), cache si hors ligne.
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(k => k.put('./index.html', c)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Fichiers et polices : cache d'abord.
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c)); }
    return res;
  })));
});
