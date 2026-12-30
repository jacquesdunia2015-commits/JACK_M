/* APSA : contenu du site modifiable par l'administrateur.
   Ce programme est chargé par chaque page publique du site, à la fin de la page. Il :
   1. repère chaque partie de la page (texte, lien, image, illustration, section) par une empreinte de son texte français d'origine ;
   2. lit sur Cloudflare (/api/contenu/page) les changements faits par l'administrateur et les applique :
      textes et liens modifiés, images remplacées, parties masquées, blocs ajoutés (photos, vidéos, fichiers, bouton) ;
   3. fournit à la rubrique « Actualités » de l'accueil l'enregistrement de ses actualités sur Cloudflare ;
   4. pose les photos libres de droits choisies pour l'accueil (photos/photos.json, crédits sur
      photos/credits.html) là où l'administrateur n'a rien changé ;
   5. avec ?edition=1 dans l'adresse, charge l'outil de modification (contenu/edition.js), réservé à l'administrateur.
   Si Cloudflare ne répond pas, la page reste telle qu'elle est dans le dépôt. */
(function () {
  "use strict";
  var D = document, W = window;
  if (W.apsaContenu) return;
  var EDITION = /(?:^|[?&])edition=1(?:&|$)/.test(location.search);
  var PAGE = (location.pathname.replace(/^\/apsa(\/|$)/, "/").replace(/index\.html$/, "").replace(/^\/+|\/+$/g, "").split("/")[0] || "accueil").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40) || "accueil";

  /* ---------- empreinte d'un texte (cyrb53, comme i18n/i18n.js) ---------- */
  function emp(s) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0, c; i < s.length; i++) { c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }

  /* ---------- repérage des parties de la page ---------- */
  var EN_LIGNE = { A: 1, ABBR: 1, B: 1, BDI: 1, BR: 1, CITE: 1, EM: 1, I: 1, MARK: 1, Q: 1, S: 1, SMALL: 1, SPAN: 1, STRONG: 1, SUB: 1, SUP: 1, TIME: 1, U: 1, WBR: 1 };
  var SAUTE = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, TEMPLATE: 1, CODE: 1, PRE: 1, CANVAS: 1, IFRAME: 1, SELECT: 1, OPTION: 1, INPUT: 1, VIDEO: 1, AUDIO: 1 };
  var NON = "[data-contenu-non],.contenu-ui,#a-liste,#a-lire,#a-red,#a-br,#a-filt,.qr,.qra,.logo,header .lg,#apsa-i18n-barre,.apsa-ins-fen";
  var LETTRE = /[A-Za-zÀ-ÖØ-öø-ÿŒœ]/;
  var CLE = new WeakMap(), PAR = {}, VUS = {}, ORIG = new WeakMap(), SUR = {}, BLOCS = [], PRET = false;

  function exclu(el) { return el.closest && el.closest(NON); }
  function enLigneSeul(el) { for (var c = el.firstChild; c; c = c.nextSibling) { if (c.nodeType === 3 || c.nodeType === 8) continue; if (c.nodeType !== 1 || !EN_LIGNE[c.nodeName] || !enLigneSeul(c)) return false; } return true; }
  function aTexteDirect(el) { for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && /\S/.test(c.data)) return true; return false; }
  function illustration(el) {
    if (el.nodeName === "IMG") return !!el.getAttribute("src") && !/^data:/.test(el.getAttribute("src"));
    if (el.nodeName.toLowerCase() !== "svg" || el.getAttribute("role") !== "img") return false;
    var l = el.getAttribute("aria-label") || "", c = el.getAttribute("class") || "";
    return !/^(QR|Carte|Schéma|APSA,)/i.test(l) && !/\b(qr|logo|rdc-pv)\b/.test(c) && (el.viewBox && el.viewBox.baseVal ? el.viewBox.baseVal.width >= 200 : true);
  }
  function retenir(el, base, type) {
    var n = (VUS[base] = (VUS[base] || 0) + 1), k = n > 1 && type !== "image" ? base + "-" + n : base;   // une même image répétée se remplace partout d'un coup
    CLE.set(el, { cle: k, type: type }); (PAR[k] = PAR[k] || []).push(el);
    if (EDITION && type !== "section") garderOrig(el);                 // pour pouvoir rétablir l'original pendant la modification
    return k;
  }
  function nomSection(s) { var h = s.querySelector("h1,h2,h3"); return norm(h ? h.textContent : "").slice(0, 80) || s.id || "Section"; }
  function indexer(racine) {
    var nouveaux = [];
    (function va(el) {
      if (el.nodeType !== 1 || CLE.has(el) || SAUTE[el.nodeName] || exclu(el)) return;
      if (el.nodeName === "SECTION" || el.nodeName === "FOOTER") nouveaux.push(retenir(el, "s-" + (el.id ? el.id.replace(/[^\w-]/g, "") : emp(nomSection(el))), "section"));
      if (illustration(el)) { nouveaux.push(retenir(el, "i" + emp(el.nodeName === "IMG" ? el.getAttribute("src") : el.getAttribute("aria-label") || el.innerHTML.length), "image")); return; }
      if (el.nodeName.toLowerCase() === "svg") return;
      if (el !== D.body && aTexteDirect(el) && enLigneSeul(el)) { var t = norm(el.textContent); if (LETTRE.test(t) && t.length < 6000) nouveaux.push(retenir(el, "t" + emp(t), el.nodeName === "A" ? "lien" : "texte")); return; }
      for (var c = el.firstElementChild; c; c = c.nextElementSibling) va(c);
    })(racine);
    return nouveaux;
  }

  /* ---------- texte enrichi permis : gras, italique, liens, listes ---------- */
  var PERMIS = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, BR: 1, P: 1, UL: 1, OL: 1, LI: 1, A: 1, SPAN: 1, SMALL: 1, H3: 1, H4: 1 };
  function lienSur(h) { h = String(h || "").trim(); return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(h) && !/[\s<>"]/.test(h) ? h : ""; }
  function nettoyer(html) {
    var doc = new DOMParser().parseFromString("<body>" + String(html || ""), "text/html"), f = D.createDocumentFragment();
    (function copie(src, dst) {
      for (var c = src.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { dst.appendChild(D.createTextNode(c.data)); continue; }
        if (c.nodeType !== 1) continue;
        if (!PERMIS[c.nodeName]) { if (!SAUTE[c.nodeName]) copie(c, dst); continue; }
        var e = D.createElement(c.nodeName.toLowerCase());
        if (c.nodeName === "A") { var h = lienSur(c.getAttribute("href")); if (h) { e.setAttribute("href", h); if (/^https?:/i.test(h) && h.indexOf(location.origin) !== 0) { e.target = "_blank"; e.rel = "noopener"; } } }
        copie(c, e); dst.appendChild(e);
      }
    })(doc.body, f);
    return f;
  }
  function srcSur(s) { s = String(s || ""); return /^\/(?!\/)[\w\-./%]+$/.test(s) ? s : ""; }
  function jeuSur(s) { return !!s && String(s).split(",").every(function (p) { var m = p.trim().split(/\s+/); return m.length === 2 && srcSur(m[0]) && /^\d{2,4}w$/.test(m[1]); }); }

  /* ---------- application des changements ---------- */
  function garderOrig(el) {
    if (ORIG.has(el)) return;
    ORIG.set(el, { noeuds: Array.prototype.map.call(el.childNodes, function (n) { return n.cloneNode(true); }), href: el.getAttribute("href"), src: el.getAttribute("src"), srcset: el.getAttribute("srcset"), alt: el.getAttribute("alt") });
  }
  function retablir(el) {
    var o = ORIG.get(el); el.removeAttribute("data-contenu-masque"); el.removeAttribute("data-contenu-change");
    if (el._apsaImg) { el._apsaImg.remove(); el._apsaImg = null; el.style.display = ""; }
    if (!o) return;
    if (CLE.get(el).type === "image" && el.nodeName === "IMG") { if (o.src != null) el.setAttribute("src", o.src); if (o.srcset != null) el.setAttribute("srcset", o.srcset); if (o.alt != null) el.setAttribute("alt", o.alt); return; }
    if (CLE.get(el).type === "image") return;
    el.replaceChildren.apply(el, o.noeuds.map(function (n) { return n.cloneNode(true); }));
    if (o.href != null) el.setAttribute("href", o.href);
  }
  function appliquerA(el, v) {
    var info = CLE.get(el); if (!info) return;
    retablir(el);
    if (!v || v.dessin) return;
    garderOrig(el);
    if (v.masque) { el.setAttribute("data-contenu-masque", ""); return; }
    el.setAttribute("data-contenu-change", "");
    if (info.type === "image" && v.src && srcSur(v.src)) {
      if (el.nodeName === "IMG") { el.removeAttribute("srcset"); el.setAttribute("src", v.src); if (jeuSur(v.srcset)) el.setAttribute("srcset", v.srcset); if (v.credit) el.title = v.credit; if (v.alt != null) el.setAttribute("alt", v.alt); }
      else {
        var img = D.createElement("img"), vb = el.viewBox && el.viewBox.baseVal;
        img.src = v.src; img.alt = v.alt != null ? v.alt : (el.getAttribute("aria-label") || "").replace(/^Illustration\s*:\s*/, ""); img.loading = "lazy"; img.decoding = "async"; if (jeuSur(v.srcset)) { img.srcset = v.srcset; img.sizes = "100vw"; } if (v.credit) img.title = v.credit;
        img.className = (el.getAttribute("class") || "") + " contenu-photo"; img.setAttribute("data-contenu-non", "");
        if (vb && vb.width) img.style.aspectRatio = vb.width + " / " + vb.height;
        el.style.display = "none"; el.parentNode.insertBefore(img, el); el._apsaImg = img;
      }
      return;
    }
    if (v.html != null && info.type !== "image") el.replaceChildren(nettoyer(v.html));
    if (v.href != null && el.nodeName === "A") { var h = lienSur(v.href); if (h) el.setAttribute("href", h); }
  }
  function appliquerTout() { for (var k in PAR) PAR[k].forEach(function (el) { if (SUR[k] || ORIG.has(el)) appliquerA(el, SUR[k]); }); dessinerBlocs(); }

  /* ---------- blocs ajoutés par l'administrateur ---------- */
  function el(t, a, enfants) { var e = D.createElement(t); for (var k in a || {}) { if (k === "texte") e.textContent = a[k]; else if (k === "classe") e.className = a[k]; else e.setAttribute(k, a[k]); } (enfants || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  function taille(n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " Ko" : (n / 1048576).toFixed(1).replace(".", ",") + " Mo"; }
  function media(m) {
    var s = srcSur(m.src);
    if (m.type === "image" && s) return el("figure", { classe: "cb-photo" }, [el("img", { src: s, alt: m.alt || m.legende || "", loading: "lazy", decoding: "async" }), m.legende ? el("figcaption", { texte: m.legende }) : null]);
    if (m.type === "video" && s) return el("figure", { classe: "cb-video" }, [el("video", { src: s, controls: "", preload: "metadata", playsinline: "" }), m.legende ? el("figcaption", { texte: m.legende }) : null]);
    if (m.type === "audio" && s) return el("figure", { classe: "cb-audio" }, [el("audio", { src: s, controls: "", preload: "none" }), m.legende ? el("figcaption", { texte: m.legende }) : null]);
    if (m.type === "youtube" && /^[\w-]{11}$/.test(m.id || "")) return el("figure", { classe: "cb-video" }, [el("iframe", { src: "https://www.youtube-nocookie.com/embed/" + m.id, title: m.legende || "Vidéo", loading: "lazy", allow: "encrypted-media; picture-in-picture; fullscreen", allowfullscreen: "", referrerpolicy: "strict-origin-when-cross-origin" }), m.legende ? el("figcaption", { texte: m.legende }) : null]);
    if (m.type === "fichier" && s) return el("p", { classe: "cb-fichier" }, [el("a", { href: s, target: "_blank", rel: "noopener", download: m.nom || "" }, [D.createTextNode("Télécharger : " + (m.nom || "document") + (m.taille ? " (" + taille(m.taille) + ")" : ""))])]);
    return null;
  }
  function blocNoeud(b, enSection) {
    var corps = el("div", { classe: "in" }, [
      b.titre ? el(enSection ? "h2" : "h3", { texte: b.titre }) : null,
      b.texte ? (function () { var d = el("div", { classe: "cb-texte" }); d.appendChild(nettoyer(b.texte)); return d; })() : null,
      (b.medias || []).length ? el("div", { classe: "cb-medias" + ((b.medias || []).length > 1 ? " cb-plus" : "") }, (b.medias || []).map(media)) : null,
      b.bouton && b.bouton.texte && lienSur(b.bouton.lien) ? el("p", { classe: "cb-act" }, [el("a", { classe: "btn", href: lienSur(b.bouton.lien) }, [D.createTextNode(b.bouton.texte)])]) : null,
    ]);
    var n = el(enSection ? "section" : "div", { classe: "contenu-bloc" + (enSection ? " band" : ""), "data-bloc": b.id, "data-contenu-non": "" }, [corps]);
    if (b.masque) n.setAttribute("data-contenu-masque", "");
    return n;
  }
  function dessinerBlocs() {
    D.querySelectorAll(".contenu-bloc[data-bloc]").forEach(function (n) { n.remove(); });
    var tries = BLOCS.slice().sort(function (a, b) { return (a.ordre || 0) - (b.ordre || 0) || String(a.id).localeCompare(String(b.id)); });
    var derniers = {};
    tries.forEach(function (b) {
      var ancre = (PAR[b.apres] || [])[0], enSection = !ancre || ancre.nodeName === "SECTION" || ancre.nodeName === "FOOTER";
      var n = blocNoeud(b, enSection), apres = derniers[b.apres] || ancre;
      if (apres && apres.parentNode) { if (ancre && ancre.nodeName === "FOOTER" && !derniers[b.apres]) ancre.parentNode.insertBefore(n, ancre); else apres.parentNode.insertBefore(n, apres.nextSibling); }
      else { var f = D.querySelector("body > footer, footer"); if (f) f.parentNode.insertBefore(n, f); else D.body.appendChild(n); }
      derniers[b.apres] = n;
    });
  }
  var style = D.createElement("style"); style.setAttribute("data-contenu", "");
  style.textContent = "[data-contenu-masque]{display:none!important}.contenu-photo{display:block;width:100%;height:auto;object-fit:cover;object-position:50% 45%;background:#fff}img.scene.contenu-photo{height:clamp(240px,36vw,560px)}.contenu-credits{margin:12px 0 0;font-size:14px}"
    + ".crs img.contenu-photo{height:150px}#dv img.contenu-photo,.dvx img.contenu-photo{max-height:420px}"
    + ".contenu-bloc .in{max-width:1200px;margin:0 auto}.contenu-bloc h2,.contenu-bloc h3{margin:0 0 14px}.cb-texte p{margin:0 0 12px}.cb-texte ul,.cb-texte ol{margin:0 0 12px 1.2em}"
    + ".cb-medias{display:grid;gap:16px;margin:18px 0}.cb-medias.cb-plus{grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}"
    + ".cb-medias figure{margin:0}.cb-medias img,.cb-medias video{display:block;width:100%;height:auto;max-height:70vh;object-fit:contain;border-radius:12px;background:#fff}"
    + ".cb-medias iframe{display:block;width:100%;aspect-ratio:16/9;height:auto;border:0;border-radius:12px}.cb-medias audio{width:100%}.cb-medias figcaption{font-size:15px;margin-top:6px}"
    + ".cb-fichier a{font-weight:700}.cb-act{margin-top:18px}div.contenu-bloc{margin:20px 0}";
  (D.head || D.documentElement).appendChild(style);

  /* ---------- lecture des changements ---------- */
  var jeton = function () { return ""; };
  function api(chemin, o) {
    o = o || {}; var h = o.headers || {}, j = jeton(); if (j) h.Authorization = "Bearer " + j;
    if (o.json !== undefined) { h["Content-Type"] = "application/json"; o.body = JSON.stringify(o.json); }
    return fetch("/api/contenu/" + chemin, { method: o.method || "GET", headers: h, body: o.body, cache: EDITION ? "no-store" : "default" }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.erreur || "Erreur " + r.status); return x; });
    });
  }
  /* Photos par défaut (accueil) : un changement de l'administrateur passe toujours devant. */
  var DEFAUTS = null, DEF = {};
  function defauts() {
    if (PAGE !== "accueil") return Promise.resolve({});
    if (!DEFAUTS) DEFAUTS = fetch("/photos/photos.json").then(function (r) { return r.ok ? r.json() : {}; }).then(function (x) { return (x && x.surcharges) || {}; }).catch(function () { return {}; });
    return DEFAUTS;
  }
  function credits(d) {
    var f = D.querySelector("body > footer, footer");
    if (!f || f.querySelector(".contenu-credits") || !Object.keys(d).some(function (k) { return PAR[k] && SUR[k] === d[k]; })) return;
    f.appendChild(el("p", { classe: "contenu-credits", "data-contenu-non": "" }, [el("a", { href: "/photos/credits.html", texte: "Crédits photos" })]));
  }
  function charger() {
    return Promise.all([defauts(), api("page?p=" + PAGE).catch(function () { return null; })]).then(function (r) {
      var d = r[0], x = r[1] || {}, s = {};
      for (var k in d) if (srcSur(d[k].src)) s[k] = d[k];
      var srv = x.surcharges || {};
      for (k in srv) if (srv[k].dessin && d[k]) delete s[k]; else if (!srv[k].dessin) s[k] = srv[k];
      DEF = d;
      SUR = s; BLOCS = x.blocs || []; appliquerTout(); credits(d);
    }).catch(function () { });
  }

  /* ---------- enregistrement des actualités (rubrique de l'accueil) ---------- */
  function actusDuDepot() { try { var s = D.getElementById("a-data"); return s ? JSON.parse(s.textContent) : []; } catch (e) { return []; } }
  var ECOUTES = [], INIT = null;
  function rafraichir() {
    ECOUTES.forEach(function (o) {
      (o.col === "actus" ? api("actus?col=actus") : api("actus?col=brouillons")).then(function (x) {
        INIT = !!x.init;
        var docs = o.col === "actus" && !x.init ? actusDuDepot() : (x.docs || []);
        if (o.col === "actus" && (docs.length || EDITION)) { var s = D.getElementById("actualites"); if (s) { s.hidden = false; D.querySelectorAll('[href="#actualites"]').forEach(function (a) { a.hidden = false; }); } }
        o.cb({ docs: docs.map(function (d) { return { id: d.id, data: function () { var c = {}; for (var k in d) if (k !== "id") c[k] = d[k]; return c; } }; }), metadata: { fromCache: false } });
      }).catch(function (e) { if (o.err) o.err(e); });
    });
  }
  function semer() {                                            // première écriture : les actualités du dépôt partent d'abord sur Cloudflare
    if (INIT !== false) return Promise.resolve();
    return actusDuDepot().reduce(function (p, d) { return p.then(function () { var c = {}; for (var k in d) if (k !== "id") c[k] = d[k]; return api("actus/actus/" + encodeURIComponent(d.id), { method: "PUT", json: c }); }); }, Promise.resolve()).then(function () { INIT = true; });
  }
  var DB = {
    collection: function (col) { return { onSnapshot: function (cb, err) { var o = { col: col, cb: cb, err: err }; ECOUTES.push(o); rafraichir(); return function () { ECOUTES.splice(ECOUTES.indexOf(o), 1); }; } }; },
    doc: function (chemin) {
      var p = chemin.split("/");
      return {
        set: function (d) { return semer().then(function () { return api("actus/" + p[0] + "/" + encodeURIComponent(p[1]), { method: "PUT", json: d }); }).then(rafraichir); },
        delete: function () { return semer().then(function () { return api("actus/" + p[0] + "/" + encodeURIComponent(p[1]), { method: "DELETE" }); }).then(rafraichir); },
      };
    },
  };
  /* Dépôt d'un fichier en morceaux (photos, vidéos, documents) : renvoie {id, url, type, famille, nom, taille}. */
  function deposer(fichier, nom, progres) {
    var t = fichier.size;
    return api("fichiers", { method: "POST", json: { nom: nom || fichier.name || "fichier", taille: t } }).then(function (d) {
      var n = 0;
      function suivant() {
        if (n >= d.parts) return api("fichiers/" + d.id + "/fin", { method: "POST" });
        var morceau = fichier.slice(n * d.part, Math.min(t, (n + 1) * d.part)), essai = 0;
        function envoie() {
          return api("fichiers/" + d.id + "/" + n, { method: "PUT", body: morceau, headers: { "Content-Type": "application/octet-stream" } }).catch(function (e) { if (++essai < 3) return new Promise(function (r) { setTimeout(r, 1500 * essai); }).then(envoie); throw e; });
        }
        return envoie().then(function () { n++; if (progres) progres(Math.min(1, n * d.part / t)); return suivant(); });
      }
      return suivant();
    });
  }
  var ASSETS = { upload: function (blob, o) { return deposer(blob, (o && o.nom) || ("photo." + (/png/.test(blob.type) ? "png" : "jpg"))); }, delete: function (id) { return api("fichiers/" + encodeURIComponent(id), { method: "DELETE" }); } };
  W.apsaSite = { use: function (n) { return Promise.resolve(n === "db" ? DB : n === "assets" ? (EDITION && jeton() ? ASSETS : null) : n === "user" ? { canEdit: function () { return EDITION && !!jeton(); } } : null); } };
  function demarrerActus() { if (self.claude) return; if (typeof W.apsaActus === "function") { var f = W.apsaActus; W.apsaActus = null; f(W.apsaSite); } }

  /* ---------- les textes ajoutés plus tard par la page sont repérés à leur tour ---------- */
  function observer() {
    if (!W.MutationObserver) return;
    new MutationObserver(function (ms) {
      if (!PRET) return;
      ms.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1 || CLE.has(n) || exclu(n)) return;
          for (var p = n.parentNode; p && p !== D.body; p = p.parentNode) if (CLE.has(p) && CLE.get(p).type !== "section") return;
          indexer(n).forEach(function (k) { if (SUR[k]) PAR[k].forEach(function (e) { appliquerA(e, SUR[k]); }); });
        });
      });
    }).observe(D.body, { childList: true, subtree: true });
  }

  W.apsaContenu = {
    page: PAGE, edition: EDITION, emp: emp, api: api, deposer: deposer, nettoyer: nettoyer, lienSur: lienSur, srcSur: srcSur,
    cles: function () { return PAR; }, info: function (e) { return CLE.get(e); }, surcharges: function () { return SUR; }, blocs: function () { return BLOCS; },
    poser: function (k, v) { if (v) SUR[k] = v; else delete SUR[k]; (PAR[k] || []).forEach(function (e) { appliquerA(e, v); }); },
    poserBlocs: function (l) { BLOCS = l; dessinerBlocs(); }, recharger: charger, nomSection: nomSection, defaut: function (k) { return DEF[k] || null; },
    jeton: function (f) { jeton = f; },
  };
  indexer(D.body); PRET = true; observer();
  if (EDITION) {
    var s = D.createElement("script"); s.src = "/contenu/edition.js?v=1"; s.async = true;
    s.onload = function () { if (W.apsaEdition) W.apsaEdition.pret.then(function () { charger(); demarrerActus(); }); };
    D.head.appendChild(s);
  } else { charger(); demarrerActus(); }
})();
