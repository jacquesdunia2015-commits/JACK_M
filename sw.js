/* Site de l'APSA sans internet : après une première visite, la page et les formulaires restent disponibles. */
const CACHE = "apsa-site-racine-15";
/* Le site de l'APSA est à la racine du domaine : ce service ne s'occupe pas des applications, du paiement ni de la gestion. */
const AUTRES = /^(app|kibo|international|payer|clinique|qualicode|paiement|partage|api|gestion|verifier|videos)(\/|\.|$)/;   // verifier : la page de vérification demande toujours internet
const BASE = ["./", "icone-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("apsa-site-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* Une autre application servie à la même adresse peut vider les copies : on remet ce qui manque à chaque visite. */
const completer = async () => { const c = await caches.open(CACHE); for (const u of BASE.slice(1)) if (!(await c.match(u))) await c.add(u).catch(() => {}); };
const garder = async (req, r) => { if (r.ok || r.type === "opaque") (await caches.open(CACHE)).put(req, r.clone()); return r; };
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url), ici = new URL("./", self.location).pathname;
  if (q.method !== "GET" || (u.origin === location.origin && (!u.pathname.startsWith(ici) || AUTRES.test(u.pathname.slice(ici.length))))) return;
  if (q.mode === "navigate") {                                             // la page : internet d'abord, sinon la copie gardée
    e.respondWith((async () => { const c = await caches.open(CACHE); try { const r = await Promise.race([fetch(q), new Promise((_, n) => setTimeout(n, 6000))]); if (r.ok) { c.put("./", r.clone()); e.waitUntil(completer()); } return r; } catch { return (await c.match("./")) || Response.error(); } })());
    return;
  }
  if (u.origin === location.origin && /^formations\/.+\.json$/.test(u.pathname.slice(ici.length)))   // catalogue des formations : internet d'abord, sinon la copie
    return e.respondWith(fetch(q).then(r => garder(q, r)).catch(async () => (await caches.match(q)) || Response.error()));
  if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))   // images, carte, documents : la copie d'abord, puis mise à jour
    e.respondWith((async () => { const c = await caches.open(CACHE), v = await c.match(q, { ignoreVary: true }), n = fetch(q).then(r => garder(q, r)); if (v) { e.waitUntil(n.catch(() => {})); return v; } return n; })());
});
