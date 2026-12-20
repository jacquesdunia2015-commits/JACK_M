// Service worker de LocaSuivi : rend l'application installable et utilisable HORS LIGNE.
// Les données restent dans le navigateur (localStorage), jamais dans ce cache.
const CACHE = "locasuivi-v2";
const FICHIERS = ["./", "./index.html", "./app.js", "./langues.js", "./abonnement.js", "./manifest.webmanifest", "./icone-192.png", "./icone-512.png", "./logo-apsa.png", "./logo-embleme.png",
  "./guide/Guide-LocaSuivi-fr.pdf", "./guide/Guide-LocaSuivi-en.pdf", "./guide/Guide-LocaSuivi-sw.pdf", "./guide/Guide-LocaSuivi-ln.pdf"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FICHIERS.map(f => c.add(f)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => { if (r.ok) { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html")))
  );
});
