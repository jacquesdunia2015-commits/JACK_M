// Service worker de Lisolo : application installable, écrans gardés hors ligne, notifications d'appels et de messages.
const CACHE = "lisolo-v2";
const FICHIERS = ["./", "./index.html", "./app.js", "./textes-en.js", "./guide-texte.js", "./partage-apsa.js", "./manifest.webmanifest", "./icone-192.png", "./icone-512.png", "./logo-apsa.png", "./logo-embleme.png",
  "./guide/Guide-utilisation-Lisolo.pdf", "./guide/Lisolo-User-Guide.pdf"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FICHIERS.map(f => c.add(f)))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
// Réseau d'abord (mises à jour), cache si hors ligne. L'API n'est jamais mise en cache.
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  e.respondWith(fetch(e.request).then(r => { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
});
// Notification poussée sans contenu : on va chercher le texte sur le serveur (appel entrant, message, appel manqué).
self.addEventListener("push", e => {
  e.waitUntil((async () => {
    let l = [];
    try { const r = await fetch("/api/attente", { credentials: "same-origin" }); if (r.ok) l = (await r.json()).notifications || []; } catch (x) { }
    if (!l.length) l = [{ titre: "Lisolo", corps: "Vous avez un nouvel appel ou un nouveau message.", lien: "/" }];
    for (const n of l) await self.registration.showNotification(n.titre, { body: n.corps, icon: "icone-192.png", badge: "icone-192.png", tag: "lisolo-" + (n.lien || ""), renotify: true, requireInteraction: /appel/i.test(n.lien || ""), data: { lien: n.lien || "/" }, vibrate: [300, 150, 300] });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const lien = (e.notification.data && e.notification.data.lien) || "/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => { for (const c of l) { if ("focus" in c) { c.navigate(lien).catch(() => { }); return c.focus(); } } return self.clients.openWindow(lien); }));
});
