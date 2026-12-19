// Service worker de Boyekoli : application installable et utilisable HORS LIGNE.
// Les données des comptes restent dans le navigateur (localStorage, IndexedDB), jamais dans ce cache.
const CACHE = "boyekoli-v1";
const FICHIERS = ["./", "./index.html", "./config.js", "./lecons.js", "./app.js", "./manifest.webmanifest", "./icone-192.png", "./icone-512.png", "./logo-apsa.png", "./logo-embleme.png", "./guide/Guide-utilisation-Boyekoli.pdf", "./lecons/Lecon-01-Maths-fractions-pourcentages.pdf", "./lecons/Lecon-02-Francais-homophones.pdf", "./lecons/Lecon-03-Sciences-digestion.pdf", "./lecons/Lecon-04-Geographie-RDC.pdf", "./lecons/S01-Culture-generale-institutions-RDC.pdf", "./lecons/S02-Biologie-genetique-Mendel.pdf", "./lecons/S03-Mathematiques-derivees.pdf", "./lecons/S04-Commerciale-bilan-comptable.pdf", "./lecons/S05-Pedagogie-methodes-pedagogues.pdf", "./lecons/S06-Litteraire-mouvements-litteraires.pdf", "./lecons/S07-Sociale-droits-de-l-enfant.pdf", "./lecons/S08-Technique-electricite-loi-d-Ohm.pdf"];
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
    fetch(e.request).then(r => { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html")))
  );
});
