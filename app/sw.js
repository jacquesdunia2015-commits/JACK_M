// Service worker de APSA Clinique : rend l'application installable et
// utilisable HORS LIGNE. Les données restent dans le navigateur (localStorage),
// jamais dans ce cache. Les guides des autres langues sont gardés
// dans le cache au premier téléchargement (pour économiser les données mobiles).
const CACHE = "stock-clinique-rdc-v32";
const FICHIERS = ["./", "./index.html", "./langues.js", "./langues-ln.js", "./guide.js", "./langues-plus.js", "./langues-monde.js", "./langues-international.js", "./langues-compte.js", "./compte-apsa.js", "./qr-apsa.js", "./edition.js", "./abonnement.js", "./zxing.min.js", "./app.js", "./partage-apsa.js", "./guide/GUIDE-UTILISATION-fr.pdf", "./guide/GUIDE-UTILISATION-en.pdf", "./guide/GUIDE-UTILISATION-intl-fr.pdf", "./guide/GUIDE-UTILISATION-intl-en.pdf", "./manifest.webmanifest", "./icone.svg", "./icone-192.png", "./icone-512.png", "./logo.png", "./logo-embleme.png", "./logo-apsa.png", "./logo-apsa-complet.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FICHIERS.map(f => c.add(f)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("stock-clinique") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html")))
  );
});
