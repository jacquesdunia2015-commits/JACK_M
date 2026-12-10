// Service worker d'Ardoise : rend l'application installable et utilisable
// HORS LIGNE après une première ouverture. Les données du carnet ne passent
// jamais ici : elles restent dans le stockage local du téléphone.
//
// Ardoise partage son adresse (github.io/JACK_M) avec QualiCode, dont le
// service worker efface les caches qui ne sont pas les siens. D'où la
// stratégie « réseau d'abord » qui remet le cache à jour à chaque ouverture
// en ligne : un cache effacé se reconstitue tout seul.
const CACHE = "ardoise-v1";
const COQUILLE = [
  "./", "./index.html", "./logique.js", "./app.js", "./manifest.webmanifest",
  "./icones/icone-192.png", "./icones/icone-512.png", "./icones/apple-touch-icon.png", "./icones/icone.svg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  // On ne supprime que les anciens caches d'Ardoise, jamais ceux des voisins.
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k.startsWith("ardoise-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((rep) => {
        if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(req, copie)).catch(() => {}); }
        return rep;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then((r) => r || (req.mode === "navigate" ? caches.match("./index.html") : undefined))
        .then((r) => r || new Response("Hors ligne", { status: 503 })))
  );
});
