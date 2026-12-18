/* Site de l'APSA sans internet : après une première visite, la page, les formulaires et les documents restent disponibles. */
const CACHE = "apsa-site-a6d863fc32";
const BASE = ["./", "docs/Statuts-APSA.pdf", "docs/Reglement-interieur-APSA.pdf", "docs/Code-de-conduite-APSA.pdf", "icone-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("apsa-site-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const garder = async (req, r) => { if (r.ok || r.type === "opaque") (await caches.open(CACHE)).put(req, r.clone()); return r; };
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url), ici = new URL("./", self.location).pathname;
  if (q.method !== "GET" || (u.origin === location.origin && (!u.pathname.startsWith(ici) || u.pathname.startsWith(ici + "api/") || u.pathname.startsWith(ici + "gestion")))) return;
  if (q.mode === "navigate") {                                             // la page : internet d'abord, sinon la copie gardée
    e.respondWith((async () => { const c = await caches.open(CACHE); try { const r = await Promise.race([fetch(q), new Promise((_, n) => setTimeout(n, 6000))]); if (r.ok) c.put("./", r.clone()); return r; } catch { return (await c.match("./")) || Response.error(); } })());
    return;
  }
  if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))   // images, carte, documents : la copie d'abord, puis mise à jour
    e.respondWith((async () => { const c = await caches.open(CACHE), v = await c.match(q, { ignoreVary: true }), n = fetch(q).then(r => garder(q, r)); if (v) { e.waitUntil(n.catch(() => {})); return v; } return n; })());
});
