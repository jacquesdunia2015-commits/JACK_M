// Service worker de Stock Clinique : rend l'application installable et
// utilisable HORS LIGNE. Les données restent dans le navigateur (localStorage),
// jamais dans ce cache.
const CACHE = "stock-clinique-rdc-v10";
const FICHIERS = ["./", "./index.html", "./langues.js", "./langues-ln.js", "./guide.js", "./langues-plus.js", "./abonnement.js", "./app.js", "./guide/GUIDE-UTILISATION-fr.pdf", "./guide/GUIDE-UTILISATION-fr.docx", "./guide/GUIDE-UTILISATION-en.pdf", "./guide/GUIDE-UTILISATION-en.docx", "./guide/GUIDE-UTILISATION-sw.pdf", "./guide/GUIDE-UTILISATION-sw.docx", "./guide/GUIDE-UTILISATION-ln.pdf", "./guide/GUIDE-UTILISATION-ln.docx", "./guide/GUIDE-UTILISATION-lua.pdf", "./guide/GUIDE-UTILISATION-lua.docx", "./guide/GUIDE-UTILISATION-kg.pdf", "./guide/GUIDE-UTILISATION-kg.docx", "./guide/GUIDE-UTILISATION-es.pdf", "./guide/GUIDE-UTILISATION-es.docx", "./guide/GUIDE-UTILISATION-hi.pdf", "./guide/GUIDE-UTILISATION-hi.docx", "./guide/GUIDE-UTILISATION-zh.pdf", "./guide/GUIDE-UTILISATION-zh.docx", "./guide/GUIDE-UTILISATION-bm.pdf", "./guide/GUIDE-UTILISATION-bm.docx", "./guide/GUIDE-UTILISATION-wo.pdf", "./guide/GUIDE-UTILISATION-wo.docx", "./manifest.webmanifest", "./icone.svg", "./icone-192.png", "./icone-512.png", "./logo.png", "./logo-embleme.png", "./logo-apsa.png", "./logo-apsa-complet.png"];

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
