/* Mon programme : marche hors ligne une fois installée, et affiche les rappels envoyés par le serveur
 * (rappels/rappels.js) même quand l'application est fermée. */
importScripts("idb.js");
var V = "mon-programme-1";
var F = ["./", "index.html", "app.js", "idb.js", "manifest.webmanifest", "logo-apsa.png", "qr-apsasante.png", "icone-192.png", "icone-512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(F); })); self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf("mon-programme") === 0 && x !== V; }).map(function (x) { return caches.delete(x); })); }));
  self.clients.claim();
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("/api/") === 0) return;
  // d'abord internet (pour avoir la dernière version), sinon la copie gardée sur l'appareil
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); } return r; })
    .catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match("index.html"); }); }));
});

function heureTexte(t) { var d = new Date(t); return String(d.getHours()).padStart(2, "0") + " h " + String(d.getMinutes()).padStart(2, "0"); }

self.addEventListener("push", function (e) {
  e.waitUntil(IDB.get("alarmes").then(function (liste) {
    var maint = Date.now(), dus = (liste || []).filter(function (a) { return a.t <= maint + 90000 && a.t > maint - 20 * 60000; });
    var a = dus.sort(function (x, y) { return y.t - x.t; })[0];
    var titre = a ? (a.relance ? "Rappel : " : "") + a.titre : "Mon programme";
    var corps = a ? heureTexte(a.t) + (a.relance ? " · pas encore fait" : a.sous ? " · " + a.sous : "") : "Ouvre ton programme pour voir la tâche du moment.";
    return self.registration.showNotification(titre, {
      body: corps, tag: a ? a.id : "programme", renotify: true, requireInteraction: true,
      icon: "icone-192.png", badge: "icone-192.png", vibrate: [400, 200, 400, 200, 400],
      data: { id: a ? a.id : "" }, actions: a ? [{ action: "fait", title: "C'est fait" }, { action: "ouvrir", title: "Ouvrir" }] : []
    });
  }));
});

self.addEventListener("notificationclick", function (e) {
  var id = e.notification.data && e.notification.data.id;
  e.notification.close();
  e.waitUntil((e.action === "fait" && id ? IDB.get("faitsSW").then(function (l) { l = l || []; l.push(id); return IDB.set("faitsSW", l); }) : Promise.resolve()).then(function () {
    return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
      for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf("/mon-programme/") >= 0) { cs[i].postMessage({ maj: true }); return cs[i].focus(); }
      return self.clients.openWindow("./");
    });
  }));
});
