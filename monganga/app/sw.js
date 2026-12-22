// Service worker de Monganga : application installable et utilisable HORS LIGNE.
// Rien n'est envoyé sur internet : les dossiers restent chiffrés sur le téléphone.
const CACHE = "monganga-v4";
const FICHIERS = ["./", "./index.html", "./vendor/qrcode.js", "./abonnement.js", "./img/soignant.svg", "./img/patients.svg", "./partage-apsa.js", "./base.js", "./app.js", "./manifest.webmanifest", "./icone-192.png", "./icone-512.png", "./logo-apsa.png", "./logo-embleme.png",
  "./langues/langues.js", "./langues/en.js", "./langues/sw.js", "./langues/ln.js", "./langues/lua.js", "./langues/kg.js",
  "./guide/Guide-utilisation-Monganga.pdf", "./guide/Guide-utilisation-Monganga.docx"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FICHIERS.map(f => c.add(f)))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne.
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
});
