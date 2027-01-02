/* Petit magasin partagé entre l'application et sw.js (IndexedDB), pour que les notifications
 * montrent le texte de la tâche même quand l'application est fermée. */
var IDB = (function () {
  function ouvrir() {
    return new Promise(function (ok, ko) {
      var r = indexedDB.open("mon-programme", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("kv"); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { ko(r.error); };
    });
  }
  function op(mode, f) {
    return ouvrir().then(function (db) {
      return new Promise(function (ok, ko) {
        var t = db.transaction("kv", mode), s = t.objectStore("kv"), q = f(s);
        t.oncomplete = function () { ok(q && q.result); db.close(); };
        t.onerror = function () { ko(t.error); db.close(); };
      });
    });
  }
  return {
    get: function (k) { return op("readonly", function (s) { return s.get(k); }).catch(function () { return undefined; }); },
    set: function (k, v) { return op("readwrite", function (s) { s.put(v, k); }).catch(function () {}); }
  };
})();
