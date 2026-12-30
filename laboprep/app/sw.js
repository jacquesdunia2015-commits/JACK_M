// Service worker de LaboPrép : application installable et utilisable hors ligne.
const CACHE = "laboprep-v2";
const FICHIERS = ["./", "./index.html", "./config.js", "./app.js", "./store-achats.js", "./confidentialite.html", "./partage-apsa.js", "./manifest.webmanifest", "./icone-192.png", "./icone-512.png", "./logo-apsa.png", "./qr-apsasante.png", "./guide/Guide-LaboPrep-fr.pdf", "./guide/Guide-LaboPrep-en.pdf"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FICHIERS.map(f => c.add(f)))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
// Réseau d'abord (mises à jour), cache si hors ligne.
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/api/")) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
});
