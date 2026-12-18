/* ==========================================================================
   CONGO, MON HISTOIRE — moteur de l'application (sans dépendance)
   Routage par ancre (#/...), cartes SVG, lecture vocale, quiz, progression.
   ========================================================================== */
(function () {
  "use strict";
  var W = window;
  var MISE_A_JOUR = "15 décembre 2026";
  var EDITION = "Édition 2026";
  var NOM_APP = "Encyclopédie de l'histoire du Congo";
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  /* ---------------- Index des données ---------------- */
  var EVTS = W.EVENEMENTS.slice().sort(function (a, b) { return a.annee - b.annee; });
  var EVT = {}, ERA = {}, ROY = {}, PERS = {}, PROV = {};
  EVTS.forEach(function (e) { EVT[e.id] = e; });
  W.EPOQUES.forEach(function (e) { ERA[e.id] = e; });
  W.ROYAUMES.forEach(function (r) { ROY[r.id] = r; });
  W.PERSONNAGES.forEach(function (p) { PERS[p.id] = p; });
  W.GEO.provinces.forEach(function (p) { PROV[p.id] = p; });
  var REFS = W.REFERENCES;
  var PAT = {}, CATPAT = {}, SITE = {}, DOS = {}, RES = {};
  (W.PATRIMOINE || []).forEach(function (t) { PAT[t.id] = t; });
  (W.CATEGORIES_PATRIMOINE || []).forEach(function (c) { CATPAT[c.id] = c; });
  (W.SITES || []).forEach(function (s) { SITE[s.id] = s; });
  (W.DOSSIERS || []).forEach(function (d) { DOS[d.id] = d; });
  (W.RESSOURCES || []).forEach(function (r) { RES[r.id] = r; });
  var TYPES = W.TYPES_TOURISME || {};

  /* ---------------- État persistant ---------------- */
  function lire(k, d) { try { var v = localStorage.getItem("cmh-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function ecrire(k, v) { try { localStorage.setItem("cmh-" + k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
  var ETAT = { lus: lire("lus", []), dernier: lire("dernier", null), theme: lire("theme", null), enfant: lire("enfant", false), quizMeilleur: lire("quiz", 0) };
  function estLu(id) { return ETAT.lus.indexOf(id) >= 0; }
  function marquerLu(id) { if (!estLu(id)) { ETAT.lus.push(id); ecrire("lus", ETAT.lus); } ETAT.dernier = id; ecrire("dernier", id); }

  /* ---------------- Utilitaires ---------------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function enc(s) { return encodeURIComponent(s); }
  function toast(msg) { var t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function parseQuery(q) { var o = {}; (q || "").split("&").forEach(function (kv) { if (!kv) return; var p = kv.split("="); o[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " ")); }); return o; }
  function evtsEpoque(id) { return EVTS.filter(function (e) { return e.epoque === id; }); }
  var PAGES_LIENS = {
    nationalite: { href: "#/nationalite", titre: "Les lois de nationalité 1972, 1981, 2004 : documents officiels", icone: "📜" },
    wazalendo: { href: "#/wazalendo", titre: "Les Wazalendo : carte et raisons de leur combat", icone: "✊" },
    mapping: { href: "#/mapping", titre: "Le rapport Mapping de l'ONU", icone: "🕯️" },
    victimes: { href: "#/mapping?v=1", titre: "Qui sont les victimes ? Les chiffres", icone: "👥" },
    accords: { href: "#/accords", titre: "Les accords de paix expliqués", icone: "🕊️" },
    preuves: { href: "#/preuves", titre: "La bibliothèque des preuves", icone: "🔎" },
    constitutions: { href: "#/constitutions", titre: "Les constitutions du Congo, de 1908 à aujourd'hui", icone: "📜" },
    "communaute-internationale": { href: "#/communaute-internationale", titre: "La communauté internationale face au Congo", icone: "🌍" },
    explorer: { href: "#/explorer", titre: "Explorer la RDC : provinces, territoires, villes, quartiers", icone: "🧭" },
    peuples: { href: "#/peuples", titre: "Les peuples du Congo et leurs langues", icone: "🗣️" },
    culture: { href: "#/culture", titre: "Culture et sports, des royaumes à aujourd'hui", icone: "🎭" },
    musique: { href: "#/musique", titre: "L'histoire de la musique congolaise", icone: "🎶" },
    presse: { href: "#/presse", titre: "L'histoire de la presse congolaise", icone: "📰" },
    education: { href: "#/education", titre: "L'histoire de l'éducation au Congo", icone: "🎓" },
    sante: { href: "#/sante", titre: "L'histoire de la santé au Congo", icone: "🩺" },
    partis: { href: "#/partis", titre: "L'histoire des partis politiques", icone: "🗳️" },
    economie: { href: "#/economie", titre: "L'histoire de l'économie du Congo", icone: "💰" }
  };
  function lien(id) {
    if (EVT[id]) return { href: "#/evenement/" + id, titre: EVT[id].titre, icone: EVT[id].icone };
    if (ROY[id]) return { href: "#/royaume/" + id, titre: ROY[id].nom, icone: ROY[id].emoji };
    if (PERS[id]) return { href: "#/personnage/" + id, titre: PERS[id].nom, icone: PERS[id].emoji };
    if (PAGES_LIENS[id]) return PAGES_LIENS[id];
    return null;
  }
  function distance(a, b) { var dx = (a[1] - b[1]) * Math.cos((a[0] + b[0]) / 2 * Math.PI / 180); var dy = a[0] - b[0]; return Math.sqrt(dx * dx + dy * dy); }
  function urlOSM(lat, lon, z) { return "https://www.openstreetmap.org/?mlat=" + lat + "&mlon=" + lon + "#map=" + (z || 11) + "/" + lat + "/" + lon; }
  function urlGoogle(lat, lon) { return "https://www.google.com/maps/@" + lat + "," + lon + ",12z/data=!3m1!1e3"; }
  function urlOSMRecherche(q) { return "https://www.openstreetmap.org/search?query=" + enc(q); }
  function urlYT(q) { return "https://www.youtube.com/results?search_query=" + enc(q); }
  function urlCommons(q) { return "https://commons.wikimedia.org/w/index.php?search=" + enc(q) + "&title=Special:MediaSearch&type=image"; }
  function urlWiki(q) { return "https://fr.wikipedia.org/w/index.php?search=" + enc(q); }
  function lienCarte(lat, lon, nom) { return "#/carte?lieu=" + lat + "," + lon + "," + enc(nom || ""); }
  function urlItineraire(lat, lon) { return "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lon; }
  function unique(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  /* ---------------- Drapeaux SVG ---------------- */
  function etoile(cx, cy, r, couleur) {
    var pts = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5; var rr = i % 2 ? r * 0.4 : r; pts.push((cx + rr * Math.cos(a)).toFixed(2) + "," + (cy + rr * Math.sin(a)).toFixed(2)); }
    return '<polygon points="' + pts.join(" ") + '" fill="' + (couleur || "#F7D618") + '"/>';
  }
  function drapeau(id, cls) {
    var c = (cls || "drapeau") + " flotte", s = '<svg class="' + c + '" viewBox="0 0 300 225" role="img" aria-label="Drapeau">';
    if (id === "eic") s += '<rect width="300" height="225" fill="#0b3d91"/>' + etoile(150, 112, 55);
    else if (id === "1960") { s += '<rect width="300" height="225" fill="#007FFF"/>' + etoile(150, 112, 62); for (var i = 0; i < 6; i++) s += etoile(30, 22 + i * 36, 13); }
    else if (id === "1963") s += '<rect width="300" height="225" fill="#007FFF"/><polygon points="0,225 0,185 255,0 300,0 300,40 45,225" fill="#F7D618"/><polygon points="0,225 0,200 275,0 300,0 300,25 25,225" fill="#CE1021"/>' + etoile(58, 52, 38);
    else if (id === "zaire") s += '<rect width="300" height="225" fill="#00843D"/><circle cx="150" cy="112" r="70" fill="#F7D618"/><path d="M118 168 l14 -62 q4 -10 16 -8 l14 3 q8 2 6 12 l-8 22 -16 -4 -10 40z" fill="#7a4a1c"/><rect x="146" y="64" width="12" height="44" rx="3" fill="#5b3714" transform="rotate(14 152 86)"/><path d="M158 64 q-16 -14 -4 -34 q4 14 12 12 q-2 -12 8 -20 q2 22 -4 34 q-4 10 -12 8z" fill="#CE1021"/>';
    else s += '<rect width="300" height="225" fill="#007FFF"/><polygon points="0,225 0,180 240,0 300,0 300,45 60,225" fill="#F7D618"/><polygon points="0,225 0,198 264,0 300,0 300,27 36,225" fill="#CE1021"/>' + etoile(56, 50, 36);
    /* Les plis du drapeau qui flotte : un dégradé animé, défini une seule fois (voir plisDrapeau) */
    return s + '<rect width="300" height="225" fill="url(#pli-drapeau)" pointer-events="none"/></svg>';
  }

  /* ---------------- Cartes géographiques SVG ---------------- */
  var LON0 = 12, LAT0 = 5.6, ECH = 30;
  function X(lon) { return (lon - LON0) * ECH; }
  function Y(lat) { return (LAT0 - lat) * ECH; }
  function fondCarte() {
    var s = '<path class="pays" d="' + W.CONTOUR_RDC + '"/>';
    W.GEO.lacs.forEach(function (l) {
      if (l.ell) s += '<ellipse class="lac" cx="' + X(l.ell[1]) + '" cy="' + Y(l.ell[0]) + '" rx="' + l.ell[2] * ECH + '" ry="' + l.ell[3] * ECH + '"><title>' + esc(l.nom) + '</title></ellipse>';
      else s += '<polygon class="lac" points="' + l.poly.map(function (p) { return X(p[1]) + "," + Y(p[0]); }).join(" ") + '"><title>' + esc(l.nom) + '</title></polygon>';
    });
    Object.keys(W.GEO.fleuves).forEach(function (n) {
      s += '<polyline class="fleuve' + (n === "Fleuve Congo" ? " majeur" : "") + '" points="' + W.GEO.fleuves[n].map(function (p) { return X(p[1]) + "," + Y(p[0]); }).join(" ") + '"><title>' + esc(n) + '</title></polyline>';
    });
    s += '<text class="lbl lbl-mer" data-fs="1" x="' + X(11.2) + '" y="' + Y(-7.4) + '">Océan Atlantique</text>';
    return s;
  }
  /* opts: { points:[{lat,lon,label,href,color,r}], zones:[{c,zone,label,href,color}], cadre:[x,y,w,h], id } */
  function carte(opts) {
    opts = opts || {};
    var pts = opts.points || [], zs = opts.zones || [];
    var vb = opts.cadre || cadrer(pts, zs);
    var fs = vb[2] / 42, r = vb[2] / 85;
    var s = '<svg class="carte-svg" ' + (opts.id ? 'id="' + opts.id + '" ' : "") + 'viewBox="' + vb.join(" ") + '" role="img" aria-label="Carte de la RDC">' + fondCarte();
    zs.forEach(function (z, i) {
      var col = z.color || "#D4A017";
      s += '<a href="' + (z.href || "#") + '"><ellipse class="zone" cx="' + X(z.c[1]) + '" cy="' + Y(z.c[0]) + '" rx="' + z.zone[0] * ECH + '" ry="' + z.zone[1] * ECH + '" fill="' + col + '" stroke="' + col + '"><title>' + esc(z.label) + '</title></ellipse></a>';
    });
    zs.forEach(function (z) { s += '<text class="lbl" data-fs="1.05" text-anchor="middle" x="' + X(z.c[1]) + '" y="' + (Y(z.c[0]) + fs * 0.35) + '" font-size="' + fs * 1.05 + '">' + esc(z.label) + '</text>'; });
    pts.forEach(function (p, i) {
      var col = p.color || "#CE1021", rr = r * (p.r || 1);
      s += '<a href="' + (p.href || "#") + '"><circle class="pt" data-r="' + (p.r || 1) + '" cx="' + X(p.lon) + '" cy="' + Y(p.lat) + '" r="' + rr + '" fill="' + col + '"><title>' + esc(p.label) + '</title></circle></a>';
      if (!opts.sansEtiquettes) s += '<text class="lbl" data-fs="0.85" x="' + (X(p.lon) + rr * 1.4) + '" y="' + (Y(p.lat) + fs * 0.3) + '" font-size="' + fs * 0.85 + '">' + esc(p.label) + '</text>';
    });
    return s + "</svg>";
  }
  function cadrer(pts, zs) {
    if (!pts.length && !zs.length) return [-20, -20, 625, 615];
    var xs = [], ys = [];
    pts.forEach(function (p) { xs.push(X(p.lon)); ys.push(Y(p.lat)); });
    zs.forEach(function (z) { xs.push(X(z.c[1] - z.zone[0]), X(z.c[1] + z.zone[0])); ys.push(Y(z.c[0] + z.zone[1]), Y(z.c[0] - z.zone[1])); });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var w = Math.max(x1 - x0, 150), h = Math.max(y1 - y0, 150);
    x1 += 110; var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; w = (x1 - x0) * 1.3; h *= 1.5;
    var t = Math.max(w, h);
    return [cx - t / 2, cy - t / 2, t, t].map(function (v) { return +v.toFixed(1); });
  }
  /* Zoom, déplacement et infobulles d'une carte interactive */
  function activerCarte(svg) {
    if (!svg) return;
    var vb = svg.getAttribute("viewBox").split(" ").map(Number);
    var base = vb.slice();
    function appliquer() {
      svg.setAttribute("viewBox", vb.join(" "));
      var fs = vb[2] / 42, r = vb[2] / 85;
      $$("text.lbl", svg).forEach(function (t) {
        var k = +t.getAttribute("data-fs") || 1, old = +t.getAttribute("font-size") || fs;
        t.setAttribute("font-size", fs * k);
        if (t.hasAttribute("text-anchor")) t.setAttribute("y", +t.getAttribute("y") - old * 0.35 + fs * k * 0.35);
      });
      $$("circle.pt", svg).forEach(function (c) {
        var rr = r * (+c.getAttribute("data-r") || 1); c.setAttribute("r", rr);
        var t = c.parentNode.nextElementSibling;
        if (t && t.tagName === "text" && !t.hasAttribute("text-anchor")) t.setAttribute("x", +c.getAttribute("cx") + rr * 1.4);
      });
    }
    function zoom(f, cx, cy) {
      if (cx == null) { cx = vb[0] + vb[2] / 2; cy = vb[1] + vb[3] / 2; }
      var nw = Math.min(Math.max(vb[2] * f, 8), 900);
      var k = nw / vb[2];
      vb = [cx - (cx - vb[0]) * k, cy - (cy - vb[1]) * k, nw, vb[3] * k];
      appliquer();
    }
    svg.addEventListener("wheel", function (ev) {
      ev.preventDefault();
      var pt = svgPoint(ev);
      zoom(ev.deltaY > 0 ? 1.2 : 1 / 1.2, pt[0], pt[1]);
    }, { passive: false });
    var glisse = null;
    svg.addEventListener("pointerdown", function (ev) { glisse = { x: ev.clientX, y: ev.clientY, vb: vb.slice(), bouge: false }; });
    W.addEventListener("pointermove", function (ev) {
      if (!glisse) return;
      var rect = svg.getBoundingClientRect(), k = glisse.vb[2] / rect.width;
      var dx = (ev.clientX - glisse.x) * k, dy = (ev.clientY - glisse.y) * k;
      if (Math.abs(dx) + Math.abs(dy) > 2 * k) glisse.bouge = true;
      if (glisse.bouge) { vb = [glisse.vb[0] - dx, glisse.vb[1] - dy, vb[2], vb[3]]; appliquer(); }
    });
    W.addEventListener("pointerup", function () { setTimeout(function () { glisse = null; }, 0); });
    svg.addEventListener("click", function (ev) { if (glisse && glisse.bouge) { ev.preventDefault(); ev.stopPropagation(); } }, true);
    function svgPoint(ev) { var rect = svg.getBoundingClientRect(); return [vb[0] + (ev.clientX - rect.left) / rect.width * vb[2], vb[1] + (ev.clientY - rect.top) / rect.height * vb[3]]; }
    var cadre = svg.parentNode;
    var btns = $(".zoom-btns", cadre);
    if (btns) {
      btns.innerHTML = '<button type="button" aria-label="Zoomer">+</button><button type="button" aria-label="Dézoomer">−</button><button type="button" aria-label="Vue d\'ensemble" title="Toute la RDC">⤢</button>';
      var b = $$("button", btns);
      b[0].onclick = function () { zoom(1 / 1.4); };
      b[1].onclick = function () { zoom(1.4); };
      b[2].onclick = function () { vb = cadre.getAttribute("data-retour") === "local" ? base.slice() : [-20, -20, 625, 615]; appliquer(); };
    }
    appliquer();
  }
  function blocCarte(opts, legende) {
    return '<div class="cadre-carte">' + carte(opts) + '<div class="zoom-btns"></div>' + (legende ? '<div class="legende-carte">' + legende + "</div>" : "") + "</div>";
  }

  /* ---------------- Lecture vocale ---------------- */
  var VOIX = null;
  function choisirVoix() {
    if (!("speechSynthesis" in W)) return;
    var v = speechSynthesis.getVoices();
    var lg = langueLecture(), re = new RegExp("^" + lg, "i");
    VOIX = v.filter(function (x) { return re.test(x.lang); }).sort(function (a, b) { return (/fr-FR/i.test(b.lang) ? 1 : 0) - (/fr-FR/i.test(a.lang) ? 1 : 0); })[0] || null;
  }
  /* Langue de lecture : le français, ou la langue choisie quand le contenu est traduit automatiquement (js/i18n.js) */
  function langueLecture() { return W.langueLectureCMH ? W.langueLectureCMH() : "fr"; }
  W.choisirVoixCMH = choisirVoix;
  if ("speechSynthesis" in W) { choisirVoix(); speechSynthesis.onvoiceschanged = choisirVoix; }
  function parler(texte, fin) {
    if (!("speechSynthesis" in W)) { if (fin) setTimeout(fin, Math.max(6000, texte.length * 55)); return false; }
    speechSynthesis.cancel();
    var morceaux = texte.match(/[^.!?…]+[.!?…]*/g) || [texte];
    var i = 0;
    (function suivant() {
      if (i >= morceaux.length) { if (fin) fin(); return; }
      var u = new SpeechSynthesisUtterance(morceaux[i++].trim());
      u.lang = langueLecture() === "fr" ? "fr-FR" : langueLecture(); if (VOIX) u.voice = VOIX; u.rate = ETAT.enfant ? 0.92 : 1;
      u.onend = suivant; u.onerror = function () { if (fin) fin(); };
      speechSynthesis.speak(u);
    })();
    return true;
  }
  function silence() { if ("speechSynthesis" in W) speechSynthesis.cancel(); }
  function lirePage() {
    var btn = $("#btn-lire");
    if ("speechSynthesis" in W && speechSynthesis.speaking) { silence(); btn && btn.classList.remove("on"); return; }
    var zone = $("[data-lecture]") || $("main");
    var txt = $$("h1, .accroche-evt, .recit p, .encadre p, .encadre li, .intro-prof p, .bandeau .accroche", zone).map(function (n) { return n.textContent; }).join(". ");
    if (ETAT.enfant) { var enf = $(".encadre.enfants p"); if (enf) txt = ($("h1") ? $("h1").textContent + ". " : "") + enf.textContent; }
    if (!txt) txt = zone.textContent.slice(0, 3000);
    btn && btn.classList.add("on");
    if (!parler(txt, function () { btn && btn.classList.remove("on"); })) toast("La lecture vocale n'est pas disponible sur cet appareil.");
  }

  /* ---------------- Gabarits communs ---------------- */
  function carteEvt(e, avecEpoque) {
    var era = ERA[e.epoque];
    return '<a class="carte-ui fade-in" style="--c:' + era.couleur + '" href="#/evenement/' + e.id + '">' +
      (estLu(e.id) ? '<span class="lu">✓ lu</span>' : "") +
      '<div class="pastille">' + e.icone + '</div><div class="date">' + esc(e.date) + (avecEpoque ? " · " + esc(era.titre) : "") + '</div><h3>' + esc(e.titre) + '</h3><p>' + esc(W.ACCROCHES[e.id] || e.resume) + "</p></a>";
  }
  function carteRoy(r) {
    return '<a class="carte-ui fade-in" style="--c:' + r.couleur + '" href="#/royaume/' + r.id + '"><div class="pastille">' + r.emoji + '</div><div class="date">' + esc(r.periode) + '</div><h3>' + esc(r.nom) + '</h3><p>' + esc(r.resume) + "</p></a>";
  }
  function cartePers(p) {
    var sp = specPersonne(p);
    return '<a class="carte-ui perso fade-in" href="#/personnage/' + p.id + '"><div class="avatar"' + (sp ? ' data-wiki="' + esc(sp) + '"' : "") + '>' + p.emoji + '</div>' + (p.meconnu ? '<span class="badge" style="position:absolute;top:14px;right:14px">Héros méconnu</span>' : "") + '<div class="date">' + esc(p.dates) + '</div><h3>' + esc(p.nom) + '</h3><p>' + esc(p.role) + "</p></a>";
  }
  function listeSources(ids) {
    if (!ids || !ids.length) return "";
    return '<div class="encadre sources"><h3>📚 Sources et références</h3><ol>' + ids.map(function (k) {
      var u = W.REFERENCES_LIENS[k];
      return "<li>" + esc(REFS[k] || k) + (u ? ' — <a href="' + u + '" target="_blank" rel="noopener">consulter en ligne ↗</a>' : "") + "</li>";
    }).join("") + '</ol><p style="font-size:.85rem;margin:0">Voir aussi la <a href="#/bibliographie">bibliographie complète</a>.</p></div>';
  }
  function allerPlusLoin(qYT, qImg) {
    return '<div class="encadre"><h3>🎬 Voir, écouter, approfondir</h3><div class="chips">' +
      '<a class="chip" target="_blank" rel="noopener" href="' + urlYT(qYT) + '">▶️ Vidéos YouTube</a>' +
      '<a class="chip" target="_blank" rel="noopener" href="' + urlCommons(qImg || qYT) + '">🖼️ Images d\'archives (Wikimedia)</a>' +
      '<a class="chip" target="_blank" rel="noopener" href="' + urlWiki(qImg || qYT) + '">📖 Encyclopédie</a></div>' +
      '<p style="font-size:.8rem;color:var(--encre-2);margin:.6em 0 0">Ces liens ouvrent une recherche à jour sur ces sites. Vérifiez toujours la source d\'une vidéo : les chaînes n\'ont pas toutes la même rigueur.</p></div>';
  }
  function boutonsLieux(lieux) {
    if (!lieux || !lieux.length) return "";
    return '<div class="chips">' + lieux.map(function (l) {
      return '<a class="chip carte-chip" href="' + lienCarte(l[0], l[1], l[2]) + '">📍 ' + esc(l[2]) + "</a>";
    }).join("") + "</div>";
  }
  function bandeau(c, ico, sur, titre, accroche, actions) {
    return '<header class="bandeau fade-in" style="--c:' + c + '"><div class="grosse-ico">' + ico + '</div><div class="periode">' + sur + '</div><h1>' + esc(titre) + '</h1>' + (accroche ? '<p class="accroche">' + esc(accroche) + "</p>" : "") + '<div class="actions">' + (actions || "") + "</div></header>";
  }
  /* Dans un cadre (page publiée en ligne, intégration), le navigateur bloque
     l'impression et le partage : on n'affiche alors que la lecture vocale. */
  var DANS_CADRE = (function () { try { return W.self !== W.top; } catch (e) { return true; } })();
  function actionsStd() {
    return '<button class="btn btn-blanc" data-action="lire">🔊 Écouter</button>' + (DANS_CADRE ? "" : '<button class="btn btn-blanc" data-action="partager">🔗 Partager</button><button class="btn btn-blanc" data-action="imprimer">🖨️ Imprimer / PDF</button>');
  }

  /* ---------------- Illustrations dessinées et photos réelles ----------------
     Chaque image est d'abord une illustration originale (SVG, toujours disponible,
     même hors connexion). Si l'appareil est en ligne, l'application cherche la
     photo de l'article Wikipédia correspondant (images libres de Wikimedia
     Commons) et la superpose, avec le crédit et le lien vers la source.
     Spécification : "fr:Titre;en:Title" (candidats essayés dans l'ordre). */
  function illus(cle) { return cle && W.ILLUS && W.ILLUS[cle] ? W.ILLUS[cle]() : ""; }
  function figure(cle, wiki, legende, cls, ico) {
    var dessin = illus(cle) || '<div class="fig-ico">' + (ico || "🇨🇩") + "</div>";
    var mini = /\bmini\b/.test(cls || "");
    return '<figure class="fig ' + (cls || "") + '"' + (wiki ? ' data-wiki="' + esc(wiki) + '"' : "") + '><div class="fig-media">' + dessin + "</div>" +
      (mini ? "" : "<figcaption>" + (legende ? "<span>" + esc(legende) + "</span>" : "") + '<span class="credit">' + (illus(cle) ? "🎨 Illustration originale de l'application" : "") + "</span></figcaption>") + "</figure>";
  }
  /* Dans un cadre protégé (page publiée sur claude.ai), les appels vers Wikipédia sont
     interdits : on garde directement les illustrations dessinées. */
  var PHOTOS = lire("photos", {}), SANS_PHOTO = {}, EN_ATTENTE = {}, FILE = [], ACTIFS = 0, PHOTOS_BLOQUEES = DANS_CADRE;
  var MOTS_VIDES = ["des", "les", "the", "and", "for", "une", "pour", "sur", "aux", "dans", "par", "avec"];
  function motsCles(t) { return norm(t).split(/[^a-z0-9]+/).filter(function (m) { return m.length >= 3 && MOTS_VIDES.indexOf(m) < 0; }); }
  function requete(url, ok, ko) {
    FILE.push(function () {
      ACTIFS++;
      if (PHOTOS_BLOQUEES) { ACTIFS--; suite(); return ko(); }
      fetch(url).then(function (r) { return r.json(); }).then(function (j) { ACTIFS--; suite(); ok(j); }).catch(function () { PHOTOS_BLOQUEES = true; ACTIFS--; suite(); ko(); });
    });
    suite();
    function suite() { while (ACTIFS < 4 && FILE.length) FILE.shift()(); }
  }
  function chercherPhoto(spec, taille, cb) {
    var cle = spec + "|" + taille;
    if (PHOTOS[cle]) return cb(PHOTOS[cle]);
    if (SANS_PHOTO[cle] || PHOTOS_BLOQUEES || !W.fetch) return cb(null);
    if (EN_ATTENTE[cle]) { EN_ATTENTE[cle].push(cb); return; }
    EN_ATTENTE[cle] = [cb];
    var cands = spec.split(";").map(function (s) { var i = s.indexOf(":"); return i > 0 && i < 4 ? { l: s.slice(0, i), t: s.slice(i + 1) } : { l: "fr", t: s }; });
    function fin(r) {
      if (r) { PHOTOS[cle] = r; ecrire("photos", PHOTOS); } else SANS_PHOTO[cle] = 1;
      var l = EN_ATTENTE[cle]; delete EN_ATTENTE[cle]; l.forEach(function (f) { f(r); });
    }
    (function essai(i) {
      if (i >= cands.length || PHOTOS_BLOQUEES) return fin(null);
      var c = cands[i], mots = motsCles(c.t);
      if (!mots.length) return essai(i + 1);
      var url = "https://" + c.l + ".wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=0&gsrlimit=3&prop=pageimages|info&inprop=url&piprop=thumbnail|name&pithumbsize=" + taille + "&gsrsearch=" + enc(c.t);
      requete(url, function (j) {
        var pages = j && j.query && j.query.pages ? Object.keys(j.query.pages).map(function (k) { return j.query.pages[k]; }) : [];
        pages.sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
        /* On ne garde que l'article le mieux classé dont le titre contient tous les mots
           demandés : jamais l'image d'un article voisin (pas de mauvais visage). */
        var p = pages.filter(function (x) { var t = norm(x.title); return mots.every(function (m) { return t.indexOf(m) >= 0; }); })[0];
        if (p && p.thumbnail) fin({ src: p.thumbnail.source, page: p.fullurl, titre: p.title, fichier: p.pageimage || "", l: c.l });
        else essai(i + 1);
      }, function () { essai(i + 1); });
    })(0);
  }
  function poserPhoto(el) {
    var spec = el.getAttribute("data-wiki"); if (!spec) return;
    var avatar = el.classList.contains("avatar"), portrait = el.classList.contains("portrait");
    chercherPhoto(spec, avatar ? 160 : portrait ? 420 : 640, function (r) {
      if (!r || !el.isConnected) return;
      var img = new Image();
      img.className = "photo"; img.alt = r.titre; img.decoding = "async"; img.referrerPolicy = "no-referrer";
      img.title = "Photo : Wikipédia / Wikimedia Commons — " + r.titre;
      img.onerror = function () { img.remove(); };
      img.onload = function () {
        el.classList.add("avec-photo");
        if (avatar) return;
        var cr = $(".credit", el);
        if (cr) cr.innerHTML = '📷 Photo : <a href="https://' + r.l + ".wikipedia.org/wiki/File:" + enc(r.fichier) + '" target="_blank" rel="noopener">Wikimedia Commons (auteur et licence) ↗</a> · article <a href="' + esc(r.page) + '" target="_blank" rel="noopener">« ' + esc(r.titre) + " » ↗</a>";
        else $(".fig-media", el).insertAdjacentHTML("beforeend", '<span class="credit-mini">📷 Wikimedia</span>');
      };
      img.src = r.src;
      (avatar ? el : $(".fig-media", el)).appendChild(img);
    });
  }
  var OBS = "IntersectionObserver" in W ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { OBS.unobserve(e.target); poserPhoto(e.target); } });
  }, { rootMargin: "300px" }) : null;
  function chargerPhotos(zone) { $$("[data-wiki]", zone).forEach(function (el) { if (el.classList.contains("avec-photo")) return; if (OBS) OBS.observe(el); else poserPhoto(el); }); }
  function specPersonne(p) {
    if (/^Les /.test(p.nom)) return "";
    var nom = p.nom.replace(/\s*\(.*\)\s*/g, " ").trim(), m = nom.split(/\s+/), c = ["fr:" + nom];
    if (m.length > 2) { c.push("fr:" + m[0] + " " + m[1]); c.push("fr:" + m[0] + " " + m[m.length - 1]); }
    return unique(c.filter(function (s, i) { return i === 0 || motsCles(s.slice(3)).length >= 2; })).join(";");
  }
  function carteTresor(t) {
    var c = CATPAT[t.cat] || {};
    return '<a class="carte-ui carte-photo fade-in" style="--c:' + c.couleur + '" href="#/tresor/' + t.id + '">' + figure(t.illus, t.wiki, "", "mini") +
      '<div class="date">' + c.icone + " " + esc(t.date) + '</div><h3>' + esc(t.titre) + '</h3><p>' + esc(t.accroche) + "</p></a>";
  }
  function carteSite(s) {
    var ty = TYPES[s.type] || {};
    return '<a class="carte-ui carte-photo fade-in" style="--c:' + ty.couleur + '" href="#/site/' + s.id + '">' + figure(s.illus, s.wiki, "", "mini") +
      '<div class="date">' + ty.icone + " " + esc(ty.nom) + " · " + esc(PROV[s.prov] ? PROV[s.prov].nom : "") + '</div><h3>' + esc(s.nom) + '</h3><p>' + esc(s.lieu) + "</p></a>";
  }
  function carteDossier(d) {
    return '<a class="carte-ui carte-photo fade-in" style="--c:' + d.couleur + '" href="#/dossier/' + d.id + '">' + figure(d.illus, "", "", "mini") +
      '<div class="date">' + d.icone + " Grand dossier · " + d.evts.length + ' chapitres</div><h3>' + esc(d.titre) + '</h3><p>' + esc(d.accroche) + "</p></a>";
  }
  function tuiles(chiffres, c) {
    return '<div class="tuiles" style="--c:' + (c || "var(--bleu)") + '">' + chiffres.map(function (x) { return '<div class="tuile"><b>' + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></div>"; }).join("") + "</div>";
  }
  function sourcesCourtes(ids) {
    if (!ids || !ids.length) return "";
    return '<details class="sources-courtes"><summary>📚 Sources (' + ids.length + ")</summary><ol>" + ids.map(function (k) { var u = W.REFERENCES_LIENS[k]; return "<li>" + esc(REFS[k] || k) + (u ? ' <a href="' + u + '" target="_blank" rel="noopener">↗</a>' : "") + "</li>"; }).join("") + "</ol></details>";
  }
  function chipsYT(liste) {
    return '<div class="chips">' + liste.map(function (q) { return '<a class="chip" target="_blank" rel="noopener" href="' + urlYT(q[1]) + '">▶️ ' + esc(q[0]) + "</a>"; }).join("") + "</div>";
  }
  function dossiersDe(id) {
    var l = (W.DOSSIERS || []).filter(function (d) { return d.evts.indexOf(id) >= 0 || d.pers.indexOf(id) >= 0; });
    return l.length ? '<div class="encadre dossier-lien">' + l.map(function (d) { return '<a href="#/dossier/' + d.id + '" style="--c:' + d.couleur + '"><span>' + d.icone + "</span><span><small>Fait partie du grand dossier</small>" + esc(d.titre) + "</span></a>"; }).join("") + "</div>" : "";
  }
  function lieuxProches(c, rayon) {
    var l = [];
    Object.keys(W.GEO.lieux).forEach(function (k) { if (EVT[k] && W.GEO.lieux[k].some(function (x) { return distance(x, c) < rayon; })) l.push(k); });
    return l;
  }
  var EST_INSTABLE = ["nord-kivu", "sud-kivu", "ituri"];
  function avisSecurite(prov) {
    if (EST_INSTABLE.indexOf(prov) < 0) return "";
    return '<div class="encadre pourquoi"><h3>⚠️ Avant de partir (situation au ' + MISE_A_JOUR + ')</h3><p>Cette province de l\'Est connaît encore des combats et la présence de groupes armés. Avant tout voyage, consultez les conseils officiels de votre pays et les gestionnaires du site (par exemple le parc des Virunga, qui ouvre ou ferme ses activités selon la sécurité). Ne voyagez jamais sans guide agréé.</p></div>';
  }

  /* ================================================================
     PAGES
     ================================================================ */
  var PAGES = {};

  /* ---------- Tableau de bord ---------- */
  PAGES.accueil = function () {
    var nb = EVTS.length, lus = ETAT.lus.filter(function (id) { return EVT[id]; }).length, pc = Math.round(lus / nb * 100);
    var suite = ETAT.dernier && EVT[ETAT.dernier] ? EVTS[Math.min(EVTS.indexOf(EVT[ETAT.dernier]) + 1, nb - 1)] : EVTS[0];
    var auj = new Date(), mois = MOIS[auj.getMonth()];
    var duMois = EVTS.filter(function (e) { return norm(e.date).indexOf(norm(mois)) >= 0; });
    var jourIdx = Math.floor((auj - new Date(auj.getFullYear(), 0, 0)) / 864e5);
    var duJour = EVTS[jourIdx % nb];
    var pauseH = false; try { pauseH = localStorage.getItem("cmh-pause-heros") === "1"; } catch (e) {}
    /* Petites étoiles qui traversent le fond : position, taille, durée et départ différents */
    var petites = [[12, 22, 26, -3], [30, 14, 34, -17], [48, 30, 30, -9], [66, 18, 38, -25], [80, 26, 28, -12], [20, 12, 42, -31], [58, 16, 24, -5]].map(function (e) {
      return '<span style="--y:' + e[0] + '%;--s:' + e[1] + 'px;--d:' + e[2] + 's;--t:' + e[3] + 's"><svg viewBox="0 0 100 100">' + etoile(50, 50, 48) + "</svg></span>";
    }).join("");
    var html = '<section class="heros fade-in' + (pauseH ? " pause" : "") + '"><div class="diag"></div><div class="diag diag-2"></div><div class="etoiles-fond" aria-hidden="true">' + petites + '</div><svg class="etoile" viewBox="0 0 100 100" aria-hidden="true">' + etoile(50, 50, 48) + '</svg>' +
      '<button type="button" class="heros-pause" data-action="pause-heros" aria-label="' + (pauseH ? "Relancer l\'animation" : "Mettre l\'animation en pause") + '" title="Animation : pause / reprise">' + (pauseH ? "▶️" : "⏸️") + "</button>" +
      '<p class="badge">Du premier outil de pierre au ' + MISE_A_JOUR + '</p>' +
      '<h1>L\'histoire du Congo, racontée par ses enfants, pour le monde entier.</h1>' +
      '<p class="lead">Des harpons de Katanda aux Léopards de 2026, en passant par l\'os d\'Ishango, les royaumes Kongo, Luba, Lunda et Kuba, la résistance à Léopold II, le 30 juin 1960 et Lumumba : des centaines de milliers d\'années d\'histoire, expliquées simplement, avec des cartes, des sources et des vidéos.</p>' +
      '<div class="cta"><a class="btn btn-jaune" href="#/epoque/origines">🚀 Commencer le voyage</a><button class="btn btn-blanc" data-action="documentaire">▶️ Mode documentaire automatique</button><a class="btn btn-blanc" href="#/carte">🗺️ L’Atlas interactif</a><a class="btn btn-blanc" href="#/cours">🎓 Le cours du professeur</a></div>' +
      '<div class="compteurs"><div><b>' + nb + '</b><span>grandes histoires</span></div><div><b>' + W.EPOQUES.length + '</b><span>époques</span></div><div><b>' + W.ROYAUMES.length + '</b><span>royaumes et sociétés</span></div><div><b>' + W.PERSONNAGES.length + '</b><span>personnalités</span></div><div><b>' + W.GEO.provinces.length + '</b><span>provinces</span></div><div><b>' + W.SITES.length + '</b><span>sites touristiques</span></div><div><b>' + W.PATRIMOINE.length + '</b><span>trésors du patrimoine</span></div><div><b>' + Object.keys(REFS).length + '</b><span>références savantes</span></div></div></section>' +
      '<section class="bloc question-accueil fade-in"><h2>❓ Pose ta question sur le Congo</h2><p>Une date, un roi, un massacre, une mine, une loi, un accord de paix : écris ta question, l\'application te répond avec ses sources.</p>' + boiteQuestion("", true) + chipsSuggestions(6) + '<div class="chips" style="margin-top:10px"><a class="chip" href="#/index">🔤 Index de A à Z</a><a class="chip" href="#/carte">🗺️ L\'Atlas</a><a class="chip" href="#/constitutions">📜 Les constitutions</a><a class="chip" href="#/communaute-internationale">🌍 La communauté internationale</a><a class="chip" href="#/explorer">🧭 Explorer la RDC</a><a class="chip" href="#/peuples">🗣️ Peuples et langues</a><a class="chip" href="#/apropos">📘 ' + EDITION + "</a></div></section>";

    html += '<section class="bloc"><div class="titre-bloc"><div><h2>🧭 Votre voyage dans le temps</h2><p>Cliquez sur une époque pour plonger au fond de son histoire.</p></div>' +
      '<div class="progression"><div class="anneau" style="--p:' + pc + '"><span>' + pc + '%</span></div><div><b>' + lus + ' / ' + nb + '</b> histoires lues<br><a class="btn btn-bleu" style="margin-top:6px" href="#/evenement/' + suite.id + '">' + (lus ? "Continuer" : "Lire la première") + ' →</a></div></div></div><div class="frise-epoques">' +
      W.EPOQUES.map(function (e) {
        var ev = evtsEpoque(e.id), l = ev.filter(function (x) { return estLu(x.id); }).length;
        return '<a class="tuile-epoque" style="--c:' + e.couleur + '" href="#/epoque/' + e.id + '"><span class="num">' + e.num + '</span><span class="ico">' + e.icone + '</span><h3>' + esc(e.titre) + '</h3><small>' + esc(e.periode) + '</small><div class="prog"><i style="width:' + (l / ev.length * 100) + '%"></i></div></a>';
      }).join("") + "</div></section>";

    html += '<section class="bloc"><div class="titre-bloc"><div><h2>🗂️ Les grands dossiers du professeur</h2><p>Les Congolais vainqueurs à Tabora et à Saïo, le Zaïre puissance des Grands Lacs, trente ans de guerres au Kivu, les Banyamulenge, la résistance des Maï-Maï et des Wazalendo, le bilan des présidents, les agressions subies : enquêtes complètes, sources à l\'appui.</p></div><a class="btn btn-ligne" href="#/dossiers">Tous les dossiers →</a></div><div class="grille large">' + W.DOSSIERS.map(carteDossier).join("") + cartesRubriques() + "</div></section>";

    var vitrine = ["okapi", "statue-lumumba", "nyiragongo", "masque-kuba", "bonobo", "fleuve-congo", "os-ishango", "gorilles"].map(function (k) { return PAT[k]; }).filter(Boolean);
    html += '<section class="bloc"><div class="titre-bloc"><div><h2>🏛️ Patrimoine, nature et tourisme</h2><p>Statues et monuments, chefs-d\'œuvre des ancêtres, animaux uniques au monde, volcans et fleuve géant : la beauté du Congo.</p></div><div class="chips"><a class="btn btn-ligne" href="#/patrimoine">🏛️ Patrimoine</a><a class="btn btn-ligne" href="#/richesses">💎 Richesses</a><a class="btn btn-bleu" href="#/tourisme">🧭 Carte touristique</a></div></div><div class="grille">' + vitrine.map(carteTresor).join("") + "</div></section>";

    html += '<section class="bloc"><div class="grille large">' +
      '<div class="carte-ui" style="--c:' + ERA[duJour.epoque].couleur + '"><span class="badge bleu">Histoire du jour</span><div class="pastille" style="margin-top:10px">' + duJour.icone + '</div><div class="date">' + esc(duJour.date) + '</div><h3>' + esc(duJour.titre) + '</h3><p>' + esc(W.ACCROCHES[duJour.id]) + '</p><a class="btn btn-bleu" style="margin-top:12px" href="#/evenement/' + duJour.id + '">Lire l\'histoire →</a></div>' +
      '<div class="carte-ui"><span class="badge rouge">En ' + mois + ' dans l\'histoire</span><ul class="puces" style="margin-top:12px">' + (duMois.length ? duMois.map(function (e) { return '<li><a href="#/evenement/' + e.id + '"><b>' + esc(e.date) + '</b> — ' + esc(e.titre) + "</a></li>"; }).join("") : "<li>Aucun grand événement répertorié ce mois-ci.</li>") + "</ul></div>" +
      '<div class="carte-ui"><span class="badge">Quiz</span><h3 style="margin-top:12px">Êtes-vous incollable sur le Congo ?</h3><p>10 questions tirées au hasard, pour les petits et les grands. Votre meilleur score : <b>' + ETAT.quizMeilleur + '/10</b>.</p><a class="btn btn-rouge" style="margin-top:12px" href="#/quiz">Jouer maintenant 🎯</a></div></div></section>';

    var provPts = W.GEO.provinces.map(function (p) { return { lat: p.c[0], lon: p.c[1], label: p.nom, href: "#/province/" + p.id, color: "#007FFF" }; });
    html += '<section class="bloc"><div class="titre-bloc"><div><h2>🗺️ Le Congo, province par province</h2><p>Touchez une province pour découvrir son histoire, ses royaumes et ses quartiers.</p></div><a class="btn btn-ligne" href="#/provinces">Toutes les provinces →</a></div>' +
      blocCarte({ points: provPts, cadre: [-20, -20, 625, 615], id: "carte-accueil" }, "Les 26 provinces de la RDC et leurs chefs-lieux. Faites glisser pour vous déplacer, utilisez + et − pour zoomer.") + "</section>";

    html += '<section class="bloc"><div class="titre-bloc"><div><h2>👑 Royaumes et empires d\'avant la colonisation</h2><p>Administration, armées, économie, arts : la grandeur oubliée.</p></div><a class="btn btn-ligne" href="#/royaumes">Tous les royaumes →</a></div><div class="grille">' + W.ROYAUMES.slice(0, 8).map(carteRoy).join("") + "</div></section>";

    var choix = melanger(W.PERSONNAGES.filter(function (p) { return p.meconnu; })).slice(0, 4).concat(["lumumba", "kimpa-vita", "kimbangu", "mukwege"].map(function (k) { return PERS[k]; }));
    html += '<section class="bloc"><div class="titre-bloc"><div><h2>⭐ Grandes figures et héros méconnus</h2><p>Rois, prophètes, soldats, savants, musiciens, femmes courageuses…</p></div><a class="btn btn-ligne" href="#/personnages">Toutes les personnalités →</a></div><div class="grille">' + choix.map(cartePers).join("") + "</div></section>";

    html += '<section class="bloc"><div class="grille large">' +
      '<a class="carte-ui" href="#/symboles"><div class="pastille">🇨🇩</div><h3>Drapeaux, hymne et symboles</h3><p>Les cinq drapeaux de notre histoire, « Debout Congolais », le léopard, l\'okapi…</p></a>' +
      '<a class="carte-ui" href="#/frise"><div class="pastille">📜</div><h3>La grande frise chronologique</h3><p>Toute l\'histoire sur une seule ligne, avec recherche et filtres.</p></a>' +
      '<a class="carte-ui" href="#/bibliographie"><div class="pastille">📚</div><h3>Bibliographie scientifique</h3><p>' + Object.keys(REFS).length + ' ouvrages, articles et rapports de référence.</p></a>' +
      '<a class="carte-ui" href="#/glossaire"><div class="pastille">🔤</div><h3>Les mots de l\'histoire</h3><p>Ntotila, lukasa, chicotte, Génocost… expliqués simplement.</p></a></div></section>';
    return html;
  };
  PAGES.accueil.apres = function () { activerCarte($("#carte-accueil")); };

  /* ---------- Époque ---------- */
  PAGES.epoque = function (id) {
    var e = ERA[id]; if (!e) return introuvable();
    var ev = evtsEpoque(id), idx = W.EPOQUES.indexOf(e), prec = W.EPOQUES[idx - 1], suiv = W.EPOQUES[idx + 1];
    var pts = [];
    ev.forEach(function (x) { (W.GEO.lieux[x.id] || []).slice(0, 1).forEach(function (l) { pts.push({ lat: l[0], lon: l[1], label: x.titre.length > 34 ? l[2] : x.titre, href: "#/evenement/" + x.id, color: e.couleur }); }); });
    var roys = W.ROYAUMES.filter(function (r) { return r.evenements.some(function (k) { return EVT[k] && EVT[k].epoque === id; }); });
    var html = '<div class="fil"><a href="#/">Accueil</a> › Époque ' + e.num + "</div>" +
      bandeau(e.couleur, e.icone, "Époque " + e.num + " · " + esc(e.periode), e.titre, e.accroche, '<a class="btn btn-jaune" href="#/evenement/' + ev[0].id + '">📖 Lire la première histoire</a><button class="btn btn-blanc" data-action="documentaire" data-epoque="' + id + '">▶️ Documentaire de l\'époque</button>' + actionsStd()) +
      '<div class="article" data-lecture><div><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur</h3>' + e.professeur.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '</div>' +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(e.enfants) + "</p></div></div>" +
      '<aside class="cote"><div class="encadre"><h3>📌 À retenir</h3><ul class="puces">' + e.retenir.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul></div>" +
      '<div>' + blocCarte({ points: pts, id: "carte-epoque" }, "Lieux de cette époque — touchez un point pour lire l'histoire.") + "</div></aside></div>" +
      '<section class="bloc"><div class="titre-bloc"><h2>Les ' + ev.length + " histoires de cette époque</h2></div><div class=\"grille\">" + ev.map(function (x) { return carteEvt(x); }).join("") + "</div></section>" +
      (roys.length ? '<section class="bloc"><div class="titre-bloc"><h2>Royaumes et sociétés liés</h2></div><div class="grille">' + roys.map(carteRoy).join("") + "</div></section>" : "") +
      '<div class="navpages">' + (prec ? '<a href="#/epoque/' + prec.id + '"><small>← Époque précédente</small>' + prec.icone + " " + esc(prec.titre) + "</a>" : "<span></span>") + (suiv ? '<a class="suiv" href="#/epoque/' + suiv.id + '"><small>Époque suivante →</small>' + esc(suiv.titre) + " " + suiv.icone + "</a>" : "") + "</div>";
    return html;
  };
  PAGES.epoque.apres = function () { activerCarte($("#carte-epoque")); };

  /* ---------- Événement ---------- */
  PAGES.evenement = function (id) {
    var e = EVT[id]; if (!e) return introuvable();
    marquerLu(id);
    var era = ERA[e.epoque], i = EVTS.indexOf(e), prec = EVTS[i - 1], suiv = EVTS[i + 1];
    var lieux = W.GEO.lieux[id] || [];
    var pts = lieux.map(function (l) { return { lat: l[0], lon: l[1], label: l[2], href: lienCarte(l[0], l[1], l[2]), color: era.couleur, r: 1.3 }; });
    var liens = (e.liens || []).map(lien).filter(Boolean);
    var html = '<div class="fil"><a href="#/">Accueil</a> › <a href="#/epoque/' + era.id + '">' + esc(era.titre) + "</a> › " + esc(e.date) + "</div>" +
      bandeau(era.couleur, e.icone, esc(e.date) + " · " + esc(e.lieu), e.titre, e.resume, actionsStd()) +
      '<div class="article" style="--c:' + era.couleur + '" data-lecture><div>' +
      '<p class="accroche-evt">' + esc(W.ACCROCHES[id] || "") + "</p>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(e.enfants) + "</p></div>" +
      '<div class="recit adulte-seul">' + e.recit.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
      '<div class="encadre pourquoi"><h3>❤️ Pourquoi c\'est important pour nous</h3><p>' + esc(e.pourquoi) + "</p></div>" +
      '<div class="encadre saviez"><h3>💡 Le saviez-vous ?</h3><p>' + esc(e.saviez) + "</p></div>" +
      (e.debat ? '<div class="encadre debat adulte-seul"><h3>🔍 Ce que les historiens discutent encore</h3><p>' + esc(e.debat) + "</p></div>" : "") +
      listeSources(W.SOURCES_EVENEMENTS[id]) + preuvesAnnee(e.annee) +
      "</div><aside class=\"cote\">" + ((W.ILLUS_EVT || {})[id] || (W.PHOTOS_EVT || {})[id] ? figure((W.ILLUS_EVT || {})[id], (W.PHOTOS_EVT || {})[id], e.titre, "", e.icone) : "") +
      dossiersDe(id) + "<div>" + blocCarte({ points: pts, id: "carte-evt" }, "📍 Où cela s'est-il passé ? Touchez un lieu pour l'ouvrir sur la grande carte.") + "</div>" +
      '<div class="encadre"><h3>📍 Voir les lieux sur la carte</h3>' + boutonsLieux(lieux) +
      '<div class="chips" style="margin-top:10px">' + lieux.slice(0, 1).map(function (l) { return '<a class="chip" target="_blank" rel="noopener" href="' + urlOSM(l[0], l[1], 10) + '">🌍 OpenStreetMap ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlGoogle(l[0], l[1]) + '">🛰️ Vue satellite ↗</a>'; }).join("") + "</div></div>" +
      allerPlusLoin(W.VIDEOS[id] || e.titre + " histoire RDC", e.titre) +
      (liens.length ? '<div class="encadre"><h3>🔗 À lire aussi</h3><div class="chips">' + liens.map(function (l) { return '<a class="chip" href="' + l.href + '">' + l.icone + " " + esc(l.titre) + "</a>"; }).join("") + "</div></div>" : "") +
      "</aside></div>" +
      '<div class="navpages">' + (prec ? '<a href="#/evenement/' + prec.id + '"><small>← Histoire précédente · ' + esc(prec.date) + "</small>" + prec.icone + " " + esc(prec.titre) + "</a>" : "<span></span>") + (suiv ? '<a class="suiv" href="#/evenement/' + suiv.id + '"><small>Histoire suivante · ' + esc(suiv.date) + " →</small>" + esc(suiv.titre) + " " + suiv.icone + "</a>" : "") + "</div>";
    return html;
  };
  PAGES.evenement.apres = function () { activerCarte($("#carte-evt")); };

  /* ---------- Frise ---------- */
  PAGES.frise = function (_, q) {
    var html = '<div class="fil"><a href="#/">Accueil</a> › Frise chronologique</div>' +
      bandeau("#0050a8", "📜", "De −300 000 à " + MISE_A_JOUR, "La grande frise de l'histoire du Congo", "Faites défiler le temps : chaque point est une histoire à ouvrir.", '<button class="btn btn-jaune" data-action="documentaire">▶️ Lecture automatique de toute la frise</button>') +
      '<div class="filtres"><input type="search" id="f-q" placeholder="Rechercher : Lumumba, Kongo, caoutchouc, 1960…" value="' + esc(q.q || "") + '"><select id="f-ep"><option value="">Toutes les époques</option>' + W.EPOQUES.map(function (e) { return '<option value="' + e.id + '"' + (q.epoque === e.id ? " selected" : "") + ">" + e.num + ". " + esc(e.titre) + "</option>"; }).join("") + '</select><select id="f-lu"><option value="">Toutes</option><option value="non">Non lues</option><option value="oui">Déjà lues</option></select></div><div class="chrono" id="chrono"></div>';
    return html;
  };
  PAGES.frise.apres = function () {
    function rendre() {
      var q = norm($("#f-q").value), ep = $("#f-ep").value, lu = $("#f-lu").value, h = "", der = null;
      EVTS.forEach(function (e) {
        if (ep && e.epoque !== ep) return;
        if (lu === "oui" && !estLu(e.id)) return;
        if (lu === "non" && estLu(e.id)) return;
        if (q && norm([e.titre, e.date, e.resume, e.lieu, e.recit.join(" ")].join(" ")).indexOf(q) < 0) return;
        var era = ERA[e.epoque];
        if (der !== e.epoque) { h += '<div class="sep" style="--c:' + era.couleur + '">' + era.icone + " " + esc(era.titre) + " · " + esc(era.periode) + "</div>"; der = e.epoque; }
        h += '<div class="item" style="--c:' + era.couleur + '">' + carteEvt(e) + "</div>";
      });
      $("#chrono").innerHTML = h || '<p class="vide">Aucune histoire ne correspond à cette recherche.</p>';
    }
    ["#f-q", "#f-ep", "#f-lu"].forEach(function (s) { $(s).addEventListener("input", rendre); });
    rendre();
  };

  /* ---------- Royaumes ---------- */
  PAGES.royaumes = function () {
    var zs = W.ROYAUMES.map(function (r) { return { c: r.c, zone: r.zone, label: r.court || r.nom.replace(/^(Royaume|Empire|Royaumes) (du |des )?/, ""), href: "#/royaume/" + r.id, color: r.couleur }; });
    return '<div class="fil"><a href="#/">Accueil</a> › Royaumes</div>' +
      bandeau("#9C6B30", "👑", "Avant la colonisation", "Royaumes, empires et sociétés du Congo", "Ils avaient des capitales, des armées, des impôts, des tribunaux et des artistes de génie. Découvrez comment nos ancêtres gouvernaient, se défendaient et créaient.", '<a class="btn btn-jaune" href="#/carte?calque=royaumes">🗺️ Carte des royaumes dans le temps</a>') +
      '<section class="bloc">' + blocCarte({ zones: zs, cadre: [-20, -20, 625, 615], id: "carte-roy" }, "Zones d'influence approximatives (elles ont varié selon les siècles). Touchez un royaume pour l'ouvrir.") + "</section>" +
      '<section class="bloc"><div class="grille">' + W.ROYAUMES.map(carteRoy).join("") + "</div></section>";
  };
  PAGES.royaumes.apres = function () { activerCarte($("#carte-roy")); };

  PAGES.royaume = function (id) {
    var r = ROY[id]; if (!r) return introuvable();
    var evs = r.evenements.map(function (k) { return EVT[k]; }).filter(Boolean);
    var facettes = [["🌱", "Origines", r.origine], ["🏛️", "Administration et pouvoir", r.administration], ["⚔️", "Défense : comment protégeait-on le royaume et les villages ?", r.defense], ["💰", "Économie et commerce", r.economie], ["🎭", "Culture, religion et arts", r.culture], ["⏳", "Déclin et héritage", r.chute]];
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/royaumes">Royaumes</a> › ' + esc(r.nom) + "</div>" +
      bandeau(r.couleur, r.emoji, esc(r.periode), r.nom, r.resume, actionsStd()) +
      '<div class="article" data-lecture><div><dl class="fiche encadre"><dt>Capitale</dt><dd>' + esc(r.capitale) + '</dd><dt>Souverain</dt><dd>' + esc(r.titre) + '</dd><dt>Période</dt><dd>' + esc(r.periode) + '</dd></dl>' +
      '<div class="facettes" style="--c:' + r.couleur + '">' + facettes.map(function (f) { return '<div class="facette"><h3>' + f[0] + " " + f[1] + "</h3><p>" + esc(f[2]) + "</p></div>"; }).join("") + "</div>" +
      (r.extra ? r.extra.map(function (x) { return '<div class="encadre roy-extra" style="--c:' + r.couleur + '"><h3>' + x.icone + " " + esc(x.titre) + "</h3>" + (x.puces ? '<ul class="puces">' + x.puces.map(function (y) { return "<li>" + esc(y) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(x.texte) + "</p>") + "</div>"; }).join("") : "") +
      (r.liens ? '<div class="chips" style="margin:10px 0">' + r.liens.map(function (l) { return '<a class="chip" href="' + l[1] + '">' + esc(l[0]) + "</a>"; }).join("") + "</div>" : "") +
      listeSources(r.refs) + "</div>" +
      '<aside class="cote"><div>' + blocCarte({ zones: [{ c: r.c, zone: r.zone, label: r.court || r.nom.replace(/^(Royaume|Empire|Royaumes) (du |des )?/, ""), color: r.couleur, href: lienCarte(r.c[0], r.c[1], r.capitale) }], id: "carte-r" }, "Zone d'influence approximative du royaume.") + "</div>" +
      '<div class="encadre"><h3>📍 Sur la carte</h3>' + boutonsLieux([[r.c[0], r.c[1], r.capitale]]) + '<div class="chips" style="margin-top:8px"><a class="chip" href="#/carte?calque=royaumes&annee=' + Math.round((r.debut + Math.min(r.fin, 1885)) / 2) + '">🗺️ Voir les royaumes voisins à la même époque</a></div></div>' +
      '<div class="encadre"><h3>👥 Grandes figures</h3><ul class="puces">' + r.figures.map(function (f) { var p = W.PERSONNAGES.find(function (x) { return norm(x.nom).indexOf(norm(f.split(" (")[0].split(" –")[0])) >= 0 || norm(f).indexOf(norm(x.nom.split(" (")[0])) >= 0; }); return "<li>" + (p ? '<a href="#/personnage/' + p.id + '">' + esc(f) + "</a>" : esc(f)) + "</li>"; }).join("") + "</ul></div>" +
      (evs.length ? '<div class="encadre"><h3>📖 Histoires liées</h3><div class="chips">' + evs.map(function (e) { return '<a class="chip" href="#/evenement/' + e.id + '">' + e.icone + " " + esc(e.titre) + "</a>"; }).join("") + "</div></div>" : "") +
      allerPlusLoin(r.nom + " histoire", r.nom) + "</aside></div>";
  };
  PAGES.royaume.apres = function () { activerCarte($("#carte-r")); };

  /* ---------- Personnages ---------- */
  PAGES.personnages = function (_, q) {
    var cats = W.CATEGORIES_PERSONNAGES;
    return '<div class="fil"><a href="#/">Accueil</a> › Personnalités</div>' +
      bandeau("#1E88E5", "⭐", W.PERSONNAGES.length + " personnalités", "Celles et ceux qui ont fait le Congo", "Rois et reines, prophètes, résistants, pères de l'indépendance, savants, artistes, sportifs… et tous ces héros méconnus dont on parle trop peu.", "") +
      '<div class="filtres"><input type="search" id="p-q" placeholder="Rechercher une personnalité…" value="' + esc(q.q || "") + '"><select id="p-cat"><option value="">Toutes les catégories</option>' + Object.keys(cats).map(function (k) { return '<option value="' + k + '"' + (q.cat === k ? " selected" : "") + ">" + esc(cats[k]) + "</option>"; }).join("") + '</select><label class="chip"><input type="checkbox" id="p-mec"> Héros méconnus seulement</label></div><div class="grille" id="p-liste"></div>';
  };
  PAGES.personnages.apres = function () {
    function rendre() {
      var q = norm($("#p-q").value), c = $("#p-cat").value, m = $("#p-mec").checked;
      var l = W.PERSONNAGES.filter(function (p) { return (!c || p.cat.indexOf(c) >= 0) && (!m || p.meconnu) && (!q || norm(p.nom + " " + p.role + " " + p.bio).indexOf(q) >= 0); });
      $("#p-liste").innerHTML = l.map(cartePers).join("") || '<p class="vide">Aucune personnalité trouvée.</p>';
    }
    ["#p-q", "#p-cat", "#p-mec"].forEach(function (s) { $(s).addEventListener("input", rendre); });
    rendre();
  };
  PAGES.personnage = function (id) {
    var p = PERS[id]; if (!p) return introuvable();
    var liens = p.liens.map(lien).filter(Boolean);
    var lieux = []; p.liens.forEach(function (k) { (W.GEO.lieux[k] || []).slice(0, 1).forEach(function (l) { lieux.push(l); }); });
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/personnages">Personnalités</a> › ' + esc(p.nom) + "</div>" +
      bandeau("#1E88E5", p.emoji, esc(p.dates) + " · " + p.cat.map(function (c) { return esc(W.CATEGORIES_PERSONNAGES[c]); }).join(" · "), p.nom, p.role, actionsStd()) +
      '<div class="article" data-lecture><div><div class="recit"><p>' + esc(p.bio) + "</p></div>" + (p.meconnu ? '<div class="encadre saviez"><h3>🌟 Un héros méconnu</h3><p>Cette personnalité est trop peu connue du grand public. Parlez-en autour de vous : la mémoire d\'un peuple se construit aussi avec ceux que l\'on a oubliés.</p></div>' : "") + listeSources(p.refs) + "</div>" +
      '<aside class="cote">' + figure("", specPersonne(p), p.nom, "portrait", p.emoji) + dossiersDe(id) + ((W.PRESIDENTS || []).some(function (x) { return x.pers === id; }) ? '<div class="encadre dossier-lien"><a href="#/president/' + W.PRESIDENTS.filter(function (x) { return x.pers === id; })[0].id + '" style="--c:#0b3d91"><span>🏛️</span><span><small>Président de la République</small>Son bilan : le bien et le mal faits au pays</span></a></div>' : "") + (liens.length ? '<div class="encadre"><h3>📖 Dans l\'histoire</h3><div class="chips">' + liens.map(function (l) { return '<a class="chip" href="' + l.href + '">' + l.icone + " " + esc(l.titre) + "</a>"; }).join("") + "</div></div>" : "") +
      (lieux.length ? '<div class="encadre"><h3>📍 Lieux associés</h3>' + boutonsLieux(lieux) + "</div>" : "") + allerPlusLoin(p.nom.split(" (")[0] + " histoire Congo", p.nom.split(" (")[0]) + "</aside></div>";
  };

  /* ---------- Carte interactive ---------- */
  /* L'Atlas : le sommaire de toutes les cartes de l'encyclopédie */
  var ATLAS = [
    ["🕰️ Les époques", "#/carte?calque=epoques"], ["👑 Royaumes vers 1400", "#/carte?calque=royaumes&annee=1400"], ["👑 Royaumes vers 1600", "#/carte?calque=royaumes&annee=1600"], ["👑 Royaumes vers 1850", "#/carte?calque=royaumes&annee=1850"],
    ["🏛️ Découpage de 1933", "#/carte?decoupage=1933"], ["🏛️ Découpage de 1963", "#/carte?decoupage=1963"], ["🇨🇩 Les 26 provinces", "#/carte?calque=provinces"], ["📍 Toutes les histoires", "#/carte?calque=evenements"],
    ["🕯️ Massacres du rapport Mapping", "#/mapping"], ["✊ Wazalendo par territoire", "#/wazalendo"], ["💎 Richesses naturelles", "#/carte?calque=richesses"], ["🏛️ Patrimoine", "#/carte?calque=patrimoine"], ["🧭 Sites touristiques", "#/tourisme"],
    ["🌍 Grands dossiers et leurs cartes", "#/dossiers"], ["🧭 Explorer : provinces → territoires → villages", "#/explorer"], ["🗣️ Peuples et langues", "#/peuples"]
  ];
  function sommaireAtlas() {
    return '<details class="atlas-sommaire" open><summary>📚 Le sommaire de l\'Atlas (' + ATLAS.length + " cartes)</summary><div class=\"chips\">" + ATLAS.map(function (a) { return '<a class="chip" href="' + a[1] + '">' + a[0] + "</a>"; }).join("") + "</div></details>";
  }
  PAGES.carte = function (_, q) {
    return '<div class="fil"><a href="#/">Accueil</a> › L\'Atlas</div>' +
      '<div class="titre-bloc"><div><h1>🗺️ L\'Atlas de l\'histoire du Congo</h1><p>Choisissez un calque, déplacez-vous, zoomez, et touchez un point pour ouvrir son histoire. Toutes les cartes de l\'encyclopédie sont réunies ici.</p></div></div>' +
      sommaireAtlas() +
      '<div class="filtres"><input class="champ" type="search" id="c-q" placeholder="Chercher un village, un territoire, une ville… (ex. : Nkamba, Bunkeya, Kintambo)"><button class="btn btn-bleu" id="c-go">🔎 Chercher</button></div>' +
      '<div class="calques" id="calques"></div><div id="c-options"></div><div id="c-carte"></div><div id="c-info" style="margin-top:16px"></div>';
  };
  PAGES.carte.apres = function (_, q) {
    var calque = q.calque || (q.lieu ? "lieu" : q.decoupage ? "decoupages" : "evenements");
    var annee = +q.annee || 1700, dec = q.decoupage || "1933", ep = q.epoque || "";
    var CALQUES = [["evenements", "📍 Toutes les histoires"], ["epoques", "🕰️ Par époque"], ["royaumes", "👑 Royaumes dans le temps"], ["decoupages", "🏛️ Découpages administratifs"], ["provinces", "🇨🇩 Les 26 provinces"], ["tourisme", "🧭 Sites touristiques"], ["patrimoine", "🏛️ Patrimoine"], ["richesses", "💎 Richesses naturelles"]];
    if (q.lieu) CALQUES.unshift(["lieu", "🎯 Lieu choisi"]);
    function boutons() { $("#calques").innerHTML = CALQUES.map(function (c) { return '<button data-c="' + c[0] + '" class="' + (c[0] === calque ? "on" : "") + '">' + c[1] + "</button>"; }).join(""); $$("#calques button").forEach(function (b) { b.onclick = function () { calque = b.getAttribute("data-c"); dessiner(); }; }); }
    function dessiner() {
      boutons();
      var pts = [], zs = [], info = "", opt = "", cadre = [-20, -20, 625, 615];
      if (calque === "lieu") {
        var p = q.lieu.split(","), lat = +p[0], lon = +p[1], nom = decodeURIComponent(p.slice(2).join(",")) || "Lieu";
        pts.push({ lat: lat, lon: lon, label: nom, color: "#CE1021", r: 1.6, href: urlOSM(lat, lon, 12) });
        var proches = [];
        Object.keys(W.GEO.lieux).forEach(function (k) { W.GEO.lieux[k].forEach(function (l) { var d = distance([lat, lon], l); if (d < 1.3 && EVT[k] && proches.indexOf(k) < 0) { proches.push(k); if (d > 0.01) pts.push({ lat: l[0], lon: l[1], label: l[2], href: "#/evenement/" + k, color: ERA[EVT[k].epoque].couleur }); } }); });
        var provP = W.GEO.provinces.slice().sort(function (a, b) { return distance([lat, lon], a.c) - distance([lat, lon], b.c); })[0];
        cadre = [X(lon) - 75, Y(lat) - 75, 150, 150];
        info = '<div class="grille large"><div class="carte-ui"><span class="badge rouge">Lieu choisi</span><h3 style="margin-top:10px">📍 ' + esc(nom) + '</h3><p>Latitude ' + lat.toFixed(2) + "°, longitude " + lon.toFixed(2) + "° (position approximative).</p>" +
          '<div class="chips" style="margin-top:12px"><a class="chip" target="_blank" rel="noopener" href="' + urlOSM(lat, lon, 12) + '">🌍 Voir le village sur OpenStreetMap ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlGoogle(lat, lon) + '">🛰️ Vue satellite ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlOSMRecherche(nom.replace(/\(.*\)/, "") + ", République démocratique du Congo") + '">🔎 Rechercher le nom exact ↗</a></div>' +
          (provP && distance([lat, lon], provP.c) < 4 ? '<p style="margin-top:12px">Province la plus proche : <a href="#/province/' + provP.id + '">' + esc(provP.nom) + "</a></p>" : "") + "</div>" +
          '<div class="carte-ui"><h3>📖 Histoires à proximité</h3>' + (proches.length ? '<div class="chips">' + proches.map(function (k) { return '<a class="chip" href="#/evenement/' + k + '">' + EVT[k].icone + " " + esc(EVT[k].titre) + "</a>"; }).join("") + "</div>" : "<p>Aucune autre histoire répertoriée à proximité pour le moment.</p>") + "</div></div>";
      } else if (calque === "evenements" || calque === "epoques") {
        if (calque === "epoques") opt = '<div class="filtres"><select id="c-ep">' + W.EPOQUES.map(function (e) { return '<option value="' + e.id + '"' + ((ep || "origines") === e.id ? " selected" : "") + ">" + e.num + ". " + esc(e.titre) + " (" + esc(e.periode) + ")</option>"; }).join("") + "</select></div>";
        var epSel = calque === "epoques" ? (ep || "origines") : null;
        EVTS.forEach(function (e) { if (epSel && e.epoque !== epSel) return; (W.GEO.lieux[e.id] || []).slice(0, 1).forEach(function (l) { pts.push({ lat: l[0], lon: l[1], label: e.titre.length > 30 ? l[2] : e.titre, href: "#/evenement/" + e.id, color: ERA[e.epoque].couleur }); }); });
        info = '<p class="legende-carte" style="border-radius:12px">' + (epSel ? "Époque : <b>" + esc(ERA[epSel].titre) + "</b>. " : "") + "Chaque couleur correspond à une époque. Touchez un point pour lire l'histoire.</p>";
        if (calque === "evenements") pts.forEach(function (p) { p.label = ""; });
      } else if (calque === "royaumes") {
        opt = '<div class="encadre"><b>Année : <span id="c-an">' + annee + '</span></b> — faites glisser pour voir les royaumes apparaître et disparaître.<input type="range" id="c-annee" min="1300" max="1900" step="10" value="' + annee + '"></div>';
        W.ROYAUMES.forEach(function (r) { if (r.debut <= annee && r.fin >= annee) zs.push({ c: r.c, zone: r.zone, label: r.court || r.nom.replace(/^(Royaume|Empire|Royaumes) (du |des )?/, "").replace(/ \(.*\)/, ""), href: "#/royaume/" + r.id, color: r.couleur }); });
        info = '<div class="chips">' + (zs.length ? zs.map(function (z) { return '<a class="chip" href="' + z.href + '">' + esc(z.label) + "</a>"; }).join("") : "Aucun royaume répertorié pour cette année.") + "</div>";
      } else if (calque === "decoupages") {
        var d = W.GEO.decoupages.find(function (x) { return x.id === dec; }) || W.GEO.decoupages[0];
        opt = '<div class="calques">' + W.GEO.decoupages.map(function (x) { return '<button data-d="' + x.id + '" class="' + (x.id === d.id ? "on" : "") + '">' + esc(x.titre) + "</button>"; }).join("") + "</div>";
        d.lieux.forEach(function (l) { pts.push({ lat: l[0], lon: l[1], label: l[2], href: lienCarte(l[0], l[1], l[2]), color: "#3B5B7A" }); });
        info = '<div class="encadre"><h3>' + esc(d.titre) + "</h3><p>" + esc(d.note) + '</p><p style="font-size:.85rem;color:var(--encre-2)">Les points indiquent les chefs-lieux ; les limites exactes ont souvent changé.</p></div>';
      } else if (calque === "tourisme") {
        W.SITES.forEach(function (x) { pts.push({ lat: x.c[0], lon: x.c[1], label: x.nom.split(/[,:(]/)[0].trim(), href: "#/site/" + x.id, color: TYPES[x.type].couleur, r: 1.2 }); });
        info = '<div class="chips">' + Object.keys(TYPES).map(function (k) { return '<a class="chip" href="#/tourisme?type=' + k + '"><span class="pastille-coul" style="--c:' + TYPES[k].couleur + '"></span>' + TYPES[k].icone + " " + esc(TYPES[k].nom) + "</a>"; }).join("") + '<a class="chip" href="#/tourisme">🧭 La carte touristique complète →</a></div>';
      } else if (calque === "patrimoine") {
        W.PATRIMOINE.forEach(function (t) { pts.push({ lat: t.c[0], lon: t.c[1], label: t.titre.replace(/^(La |Le |Les |L')/, ""), href: "#/tresor/" + t.id, color: CATPAT[t.cat].couleur }); });
        info = '<div class="chips">' + W.CATEGORIES_PATRIMOINE.map(function (c) { return '<a class="chip" href="#/patrimoine?cat=' + c.id + '"><span class="pastille-coul" style="--c:' + c.couleur + '"></span>' + c.icone + " " + esc(c.titre) + "</a>"; }).join("") + "</div>";
      } else if (calque === "richesses") {
        W.RESSOURCES.forEach(function (r) { r.lieux.forEach(function (l) { pts.push({ lat: l[0], lon: l[1], label: r.emoji + " " + l[2], href: "#/richesses?r=" + r.id, color: r.couleur }); }); });
        info = '<div class="chips">' + W.RESSOURCES.map(function (r) { return '<a class="chip" href="#/richesses?r=' + r.id + '"><span class="pastille-coul" style="--c:' + r.couleur + '"></span>' + r.emoji + " " + esc(r.nom) + "</a>"; }).join("") + "</div>";
      } else if (calque === "provinces") {
        W.GEO.provinces.forEach(function (p) { pts.push({ lat: p.c[0], lon: p.c[1], label: p.nom, href: "#/province/" + p.id, color: "#007FFF" }); });
        info = '<div class="chips">' + W.GEO.provinces.map(function (p) { return '<a class="chip" href="#/province/' + p.id + '">' + esc(p.nom) + "</a>"; }).join("") + "</div>";
      }
      $("#c-options").innerHTML = opt;
      $("#c-carte").innerHTML = blocCarte({ points: pts, zones: zs, cadre: cadre, id: "carte-grande" }, "Fond : contour de la RDC (Natural Earth, domaine public), fleuves et lacs simplifiés. Positions historiques approximatives.");
      $("#c-info").innerHTML = info;
      activerCarte($("#carte-grande"));
      var sel = $("#c-ep"); if (sel) sel.onchange = function () { ep = sel.value; dessiner(); };
      var rg = $("#c-annee"); if (rg) rg.oninput = function () { annee = +rg.value; $("#c-an").textContent = annee; clearTimeout(rg._t); rg._t = setTimeout(dessiner, 120); };
      $$("[data-d]").forEach(function (b) { b.onclick = function () { dec = b.getAttribute("data-d"); dessiner(); }; });
    }
    function chercher() {
      var t = norm($("#c-q").value.trim()); if (!t) return;
      var trouve = null;
      Object.keys(W.GEO.lieux).some(function (k) { return W.GEO.lieux[k].some(function (l) { if (norm(l[2]).indexOf(t) >= 0) { trouve = l; return true; } }); });
      if (!trouve) W.GEO.provinces.some(function (p) { if (norm(p.nom + " " + p.chef).indexOf(t) >= 0) { trouve = [p.c[0], p.c[1], p.chef]; return true; } });
      if (trouve) { location.hash = lienCarte(trouve[0], trouve[1], trouve[2]); }
      else { $("#c-info").innerHTML = '<div class="encadre"><h3>🔎 « ' + esc($("#c-q").value) + ' » n\'est pas encore dans notre base</h3><p>Ce village ou ce territoire existe peut-être sur la carte mondiale :</p><a class="btn btn-bleu" target="_blank" rel="noopener" href="' + urlOSMRecherche($("#c-q").value + ", République démocratique du Congo") + '">🌍 Le chercher sur OpenStreetMap ↗</a></div>'; $("#c-info").scrollIntoView({ behavior: "smooth", block: "center" }); }
    }
    $("#c-go").onclick = chercher;
    $("#c-q").addEventListener("keydown", function (e) { if (e.key === "Enter") chercher(); });
    dessiner();
  };

  /* ---------- Explorer la RDC : provinces → territoires et villes → localités → rues ---------- */
  var TER = W.TERRITOIRES || { provinces: {}, unites: [], langues: [] };
  var UNI = {}; TER.unites.forEach(function (u) { UNI[u.id] = u; });
  var UNI_NOM = {}; TER.unites.forEach(function (u) { UNI_NOM[u.nom] = u; });
  var PALETTE_PROV = ["#1565C0", "#2E7D32", "#C62828", "#EF6C00", "#6A1B9A", "#00838F", "#AD1457", "#558B2F", "#5D4037", "#283593", "#F9A825", "#00695C"];
  function couleurProv(id) { var i = 0; W.GEO.provinces.some(function (p, k) { if (p.id === id) { i = k; return true; } }); return PALETTE_PROV[i % PALETTE_PROV.length]; }
  function nomUnite(u) { return u.nom.replace(" (territoire)", ""); }
  function titreUnite(u) { return (u.type === "ville" ? (u.id === "kinshasa" ? "Ville-province de " : "Ville de ") : "Territoire de ") + nomUnite(u); }
  function hrefUnite(u) { return "#/explorer/" + u.prov + "?u=" + u.id; }
  function eauxCarte() {
    var s = "";
    W.GEO.lacs.forEach(function (l) {
      if (l.ell) s += '<ellipse class="lac" cx="' + X(l.ell[1]) + '" cy="' + Y(l.ell[0]) + '" rx="' + l.ell[2] * ECH + '" ry="' + l.ell[3] * ECH + '"><title>' + esc(l.nom) + "</title></ellipse>";
      else s += '<polygon class="lac" points="' + l.poly.map(function (p) { return X(p[1]) + "," + Y(p[0]); }).join(" ") + '"><title>' + esc(l.nom) + "</title></polygon>";
    });
    Object.keys(W.GEO.fleuves).forEach(function (n) { s += '<polyline class="fleuve' + (n === "Fleuve Congo" ? " majeur" : "") + '" points="' + W.GEO.fleuves[n].map(function (p) { return X(p[1]) + "," + Y(p[0]); }).join(" ") + '"><title>' + esc(n) + "</title></polyline>"; });
    return s;
  }
  var FOND_TER = null;
  function fondTer() { if (FOND_TER === null) FOND_TER = Object.keys(TER.provinces).map(function (k) { return TER.provinces[k].d; }).join(""); return FOND_TER; }
  function cadreBoite(bb, marge) {
    var w = bb[2] - bb[0], h = bb[3] - bb[1], t = Math.max(w, h) * (1 + (marge || 0.25)), cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2;
    t = Math.max(t, 6);
    return [cx - t / 2, cy - t / 2, t, t].map(function (v) { return +v.toFixed(1); });
  }
  /* o : { id, cadre, ctx:[d], polys:[{d, fill, href, titre, cls, u}], etiquettes:[{lat, lon, x, y, t, fs}], points:[{lat, lon, label, href, color, r}], eaux } */
  function cartePolys(o) {
    var s = '<svg class="carte-svg carte-polys" id="' + o.id + '" viewBox="' + o.cadre.join(" ") + '" role="img" aria-label="' + esc(o.aria || "Carte de la RDC") + '"><path class="pays-ter" d="' + fondTer() + '"/>';
    (o.ctx || []).forEach(function (d) { s += '<path class="poly-ctx" d="' + d + '"/>'; });
    o.polys.forEach(function (p) {
      var corps = '<path class="poly ' + (p.cls || "") + '" d="' + p.d + '" fill="' + p.fill + '"' + (p.u ? ' data-u="' + p.u + '"' : "") + "><title>" + esc(p.titre) + "</title></path>";
      s += p.href ? '<a href="' + p.href + '">' + corps + "</a>" : corps;
    });
    if (o.eaux) s += '<g class="eaux">' + eauxCarte() + "</g>";
    var fs = o.cadre[2] / 42;
    (o.etiquettes || []).forEach(function (e) {
      var x = e.x != null ? e.x : X(e.lon), y = e.y != null ? e.y : Y(e.lat), k = e.fs || 0.7;
      s += '<text class="lbl lbl-poly" data-fs="' + k + '" text-anchor="middle" x="' + x.toFixed(1) + '" y="' + (y + fs * k * 0.35).toFixed(1) + '" font-size="' + (fs * k).toFixed(2) + '">' + esc(e.t) + "</text>";
    });
    var r = o.cadre[2] / 85;
    (o.points || []).forEach(function (p) {
      var rr = r * (p.r || 1);
      s += '<a href="' + (p.href || "#") + '"' + (p.ext ? ' target="_blank" rel="noopener"' : "") + '><circle class="pt" data-r="' + (p.r || 1) + '" cx="' + X(p.lon).toFixed(2) + '" cy="' + Y(p.lat).toFixed(2) + '" r="' + rr + '" fill="' + (p.color || "#CE1021") + '"><title>' + esc(p.label) + "</title></circle></a>";
      if (p.label && !p.sansNom) s += '<text class="lbl" data-fs="0.6" x="' + (X(p.lon) + rr * 1.4).toFixed(2) + '" y="' + (Y(p.lat) + fs * 0.2).toFixed(2) + '" font-size="' + fs * 0.6 + '">' + esc(p.label) + "</text>";
    });
    return s + "</svg>";
  }
  function blocPolys(o, legende) { return '<div class="cadre-carte" data-retour="local">' + cartePolys(o) + '<div class="zoom-btns"></div>' + (legende ? '<div class="legende-carte">' + legende + "</div>" : "") + "</div>"; }
  var LEG_TER = "Limites : geoBoundaries (Runfola et al., 2020, CC BY 4.0) · localités : GeoNames (CC BY 4.0) · positions approximatives.";
  function peuplesDe(u) { return (W.PEUPLES || []).filter(function (p) { return p.terr.indexOf(u.nom) >= 0; }); }
  function peuplesProv(id) { return (W.PEUPLES || []).filter(function (p) { return p.prov.indexOf(id) >= 0; }); }
  function languesDe(u) { return TER.langues.filter(function (l) { return l[6] === u.id; }); }
  var FAM_FR = { "Atlantic-Congo": "Niger-Congo : bantou ou oubanguien", "Central Sudanic": "Soudanais central", Nilotic: "Nilotique", "Sign Language": "Langue des signes", Pidgin: "Pidgin" };
  function chipLangue(l) { return '<a class="chip" target="_blank" rel="noopener" title="' + esc((FAM_FR[l[5]] || l[5]) + (l[4] ? " · ISO 639-3 : " + l[4] : "")) + '" href="https://glottolog.org/resource/languoid/id/' + l[3] + '">🗣️ ' + esc(l[0].replace(" (Democratic Republic of Congo)", "")) + " ↗</a>"; }
  function chipPeuple(p) { return '<a class="chip" href="#/peuples?p=' + p.id + '">👥 ' + esc(p.nom) + "</a>"; }
  function escalier(l) { return '<ol class="escalier">' + l.map(function (x, i) { return '<li style="--i:' + i + '"><b>' + esc(x[0]) + "</b><small>" + esc(x[1]) + "</small></li>"; }).join("") + "</ol>"; }
  function boiteNyumbakumi() {
    var D = W.DECOUPAGE_LOCAL; if (!D) return "";
    return '<div class="encadre nyumbakumi"><h3>🏘️ Du pays à la parcelle</h3><div class="grille large"><div><h4>En ville</h4>' + escalier(D.ville) + "</div><div><h4>Au village</h4>" + escalier(D.campagne) + "</div></div><p>" + esc(D.nyumbakumi) + '</p><p class="note-limite">ℹ️ ' + esc(D.limite) + "</p></div>";
  }
  function chercheLieux(t) {
    t = norm(t); var res = [];
    if (!t) return res;
    TER.unites.forEach(function (u) { if (norm(u.nom).indexOf(t) >= 0) res.push([titreUnite(u), hrefUnite(u)]); });
    Object.keys(W.COMMUNES || {}).forEach(function (v) { (W.COMMUNES[v] || []).forEach(function (c, i) { var n = Array.isArray(c) ? c[0] : c; if (norm(n).indexOf(t) >= 0 && UNI[v]) res.push(["Commune de " + n + " (" + nomUnite(UNI[v]) + ")", hrefUnite(UNI[v]) + "&c=" + i]); }); });
    TER.unites.forEach(function (u) { u.loc.forEach(function (l, i) { if (norm(l[0]).indexOf(t) >= 0) res.push([l[0] + " (" + titreUnite(u) + ")", hrefUnite(u) + "&lieu=" + i]); }); });
    W.GEO.provinces.forEach(function (p) { if (norm(p.nom + " " + p.chef).indexOf(t) >= 0) res.unshift(["Province : " + p.nom, "#/explorer/" + p.id]); });
    return res.slice(0, 30);
  }
  PAGES.explorer = function (arg, q) {
    var P = arg && PROV[arg], u = q.u && UNI[q.u];
    if (arg && !P) return introuvable();
    if (u && u.prov !== arg) u = null;
    var fil = '<div class="fil"><a href="#/">Accueil</a> › <a href="#/carte">L\'Atlas</a> › ' + (P ? '<a href="#/explorer">Explorer la RDC</a> › ' + (u ? '<a href="#/explorer/' + P.id + '">' + esc(P.nom) + "</a> › " + (q.lieu != null || q.c != null ? '<a href="' + hrefUnite(u) + '">' + esc(nomUnite(u)) + "</a> › Lieu" : esc(nomUnite(u))) : esc(P.nom)) : "Explorer la RDC") + "</div>";
    var recherche = '<div class="filtres"><input class="champ" type="search" id="ex-q" placeholder="Cherche une province, un territoire, une ville, une commune ou un village (ex. : Shabunda, Kalamu, Bunkeya)"><button class="btn btn-bleu" id="ex-go">🔎 Trouver</button></div><div id="ex-res"></div>';
    if (!P) {
      var polys = W.GEO.provinces.map(function (p) { var t = TER.provinces[p.id]; return t ? { d: t.d, fill: couleurProv(p.id), href: "#/explorer/" + p.id, titre: p.nom + " (chef-lieu : " + p.chef + ")" } : null; }).filter(Boolean);
      var et = W.GEO.provinces.map(function (p) { return { lat: p.c[0], lon: p.c[1], t: p.nom, fs: 0.62 }; });
      return fil + bandeau("#007FFF", "🧭", "26 provinces · 145 territoires · " + TER.unites.filter(function (x) { return x.type === "ville"; }).length + " villes", "Explorer la RDC, de la province jusqu'à la rue", "Touchez une province : ses territoires et ses villes apparaissent. Touchez un territoire ou une ville : ses villages, ses communes et ses quartiers s'affichent, puis les avenues et les rues sur la carte du monde.", actionsStd() + '<a class="btn btn-jaune" href="#/peuples">🗣️ Peuples et langues</a>') +
        recherche + '<section class="bloc">' + blocPolys({ id: "carte-explorer", cadre: [-20, -20, 625, 615], polys: polys, etiquettes: et, aria: "Les 26 provinces de la RDC" }, LEG_TER) + "</section>" +
        '<section class="bloc"><h2>🇨🇩 Les 26 provinces et leurs chefs-lieux</h2><div class="grille">' + W.GEO.provinces.map(function (p) { var n = TER.unites.filter(function (x) { return x.prov === p.id; }); return '<a class="carte-ui" style="border-top:5px solid ' + couleurProv(p.id) + '" href="#/explorer/' + p.id + '"><div class="date">Chef-lieu : ' + esc(p.chef) + "</div><h3>" + esc(p.nom) + "</h3><p>" + n.filter(function (x) { return x.type !== "ville"; }).length + " territoires · " + n.filter(function (x) { return x.type === "ville"; }).length + " villes</p></a>"; }).join("") + "</div></section>" +
        boiteNyumbakumi() + '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(W.DECOUPAGE_LOCAL ? W.DECOUPAGE_LOCAL.enfants : "") + "</p></div>" + listeSources(W.DECOUPAGE_LOCAL ? W.DECOUPAGE_LOCAL.refs : []);
    }
    var tp = TER.provinces[P.id], unites = TER.unites.filter(function (x) { return x.prov === P.id; });
    var coul = couleurProv(P.id), veh = W.VEHICULAIRE && W.VEHICULAIRE_LEGENDE[W.VEHICULAIRE[P.id]];
    if (!u && unites.length === 1) u = unites[0];
    if (!u) {
      var terrs = unites.filter(function (x) { return x.type !== "ville"; }), villes = unites.filter(function (x) { return x.type === "ville"; });
      var ps = unites.map(function (x) { return { d: x.d, fill: x.type === "ville" ? "#CE1021" : coul, cls: x.type === "ville" ? "ville" : "", href: hrefUnite(x), titre: titreUnite(x) }; });
      ps.sort(function (a, b) { return (a.cls === "ville") - (b.cls === "ville"); });
      var et1 = terrs.map(function (x) { return { lat: x.c[0], lon: x.c[1], t: nomUnite(x), fs: 0.5 }; });
      var pts1 = [{ lat: P.c[0], lon: P.c[1], label: "★ " + P.chef + " (chef-lieu)", color: "#F7D618", r: 1.1, href: UNI_NOM[P.chef] ? hrefUnite(UNI_NOM[P.chef]) : lienCarte(P.c[0], P.c[1], P.chef) }];
      var ctx = Object.keys(TER.provinces).filter(function (k) { return k !== P.id; }).map(function (k) { return TER.provinces[k].d; });
      var pp = peuplesProv(P.id);
      return fil + bandeau(coul, "📍", "Province · chef-lieu : " + esc(P.chef), P.nom, terrs.length + " territoires et " + villes.length + (villes.length > 1 ? " villes" : " ville") + ". Touchez un territoire ou une ville sur la carte pour descendre jusqu'aux villages et aux quartiers.", actionsStd() + '<a class="btn btn-jaune" href="#/province/' + P.id + '">📖 L\'histoire de la province</a>') +
        recherche + '<section class="bloc">' + blocPolys({ id: "carte-explorer", cadre: cadreBoite(tp.bb, 0.18), ctx: ctx, polys: ps, etiquettes: et1, points: pts1, aria: "Territoires et villes : " + P.nom }, "Couleur claire : territoires · rouge : villes · ★ chef-lieu. " + LEG_TER) + "</section>" +
        '<div class="grille large"><div class="encadre"><h3>🌳 Les territoires (' + terrs.length + ')</h3><div class="chips">' + terrs.map(function (x) { return '<a class="chip" href="' + hrefUnite(x) + '">' + esc(nomUnite(x)) + "</a>"; }).join("") + '</div></div><div class="encadre"><h3>🏙️ Les villes (' + villes.length + ')</h3><div class="chips">' + villes.map(function (x) { return '<a class="chip" href="' + hrefUnite(x) + '">' + esc(nomUnite(x)) + (x.nom === P.chef ? " ★" : "") + "</a>"; }).join("") + "</div></div></div>" +
        (pp.length || veh ? '<div class="encadre"><h3>🗣️ Peuples et langues de la province</h3>' + (veh ? '<p>Grande langue de communication : <b style="color:' + veh[1] + '">' + esc(veh[0]) + "</b>, avec le français, langue officielle.</p>" : "") + '<div class="chips">' + pp.map(chipPeuple).join("") + '<a class="chip" href="#/peuples">🗺️ La carte des peuples →</a></div></div>' : "") +
        listeSources(["geoboundaries", "geonames", "loi2015prov"]);
    }
    /* Niveau territoire, ville ou lieu */
    var communes = (W.COMMUNES || {})[u.id] || [], pts = [], lieu = null;
    u.loc.forEach(function (l, i) { pts.push({ lat: l[1], lon: l[2], label: l[0], href: hrefUnite(u) + "&lieu=" + i, color: "#3B5B7A", r: 0.7, sansNom: u.loc.length > 18 }); });
    communes.forEach(function (c, i) { if (Array.isArray(c)) pts.push({ lat: c[1], lon: c[2], label: c[0], href: hrefUnite(u) + "&c=" + i, color: "#CE1021", r: 0.9 }); });
    if (q.lieu != null && u.loc[+q.lieu]) { var L = u.loc[+q.lieu]; lieu = { nom: L[0], lat: L[1], lon: L[2], type: "Localité (GeoNames)" }; }
    if (q.c != null && communes[+q.c] != null) { var C = communes[+q.c]; lieu = Array.isArray(C) ? { nom: C[0], lat: C[1], lon: C[2], type: "Commune" } : { nom: C, lat: u.c[0], lon: u.c[1], type: "Commune", approx: true }; }
    var cadreU = cadreBoite(u.bb, 0.3);
    var cc = communes.filter(Array.isArray);
    if (cc.length > 8) { var mla = cc.map(function (c) { return c[1]; }).sort()[cc.length >> 1], mlo = cc.map(function (c) { return c[2]; }).sort()[cc.length >> 1]; cadreU = [X(mlo) - 4.5, Y(mla) - 4.5, 9, 9]; }
    if (lieu) { var lx = X(lieu.lon), ly = Y(lieu.lat), t3 = Math.min(cadreU[2], 10); cadreU = [lx - t3 / 2, ly - t3 / 2, t3, t3]; pts.push({ lat: lieu.lat, lon: lieu.lon, label: "📍 " + lieu.nom, color: "#F7D618", r: 1.3, href: urlOSM(lieu.lat, lieu.lon, 16) }); }
    var voisins = unites.filter(function (x) { return x.id !== u.id; }).map(function (x) { return { d: x.d, fill: "#9aa5b1", cls: "voisin", href: hrefUnite(x), titre: titreUnite(x) }; });
    var ctx2 = Object.keys(TER.provinces).filter(function (k) { return k !== P.id; }).map(function (k) { return TER.provinces[k].d; });
    var polys2 = voisins.concat([{ d: u.d, fill: u.type === "ville" ? "#CE1021" : coul, cls: "choisi", titre: titreUnite(u) }]);
    var et2 = voisins.length ? unites.filter(function (x) { return x.id !== u.id; }).map(function (x) { return { lat: x.c[0], lon: x.c[1], t: nomUnite(x), fs: 0.55 }; }) : [];
    var pu = peuplesDe(u), lu = languesDe(u), quart = u.id === "kinshasa" && PROV.kinshasa && PROV.kinshasa.quartiers;
    var zoomRue = u.type === "ville" ? 14 : 10;
    var html = fil + bandeau(u.type === "ville" ? "#CE1021" : coul, u.type === "ville" ? "🏙️" : "🌳", (u.type === "ville" ? "Ville" : "Territoire") + " · province : " + esc(P.nom), lieu ? lieu.nom : titreUnite(u),
      lieu ? lieu.type + " · " + titreUnite(u) + (lieu.approx ? "" : " · " + lieu.lat.toFixed(3) + "°, " + lieu.lon.toFixed(3) + "°") : (u.note ? u.note + " " : "") + (u.nloc ? "GeoNames y recense " + u.nloc + " lieux habités ; la carte en montre une sélection répartie sur tout le " + (u.type === "ville" ? "territoire de la ville" : "territoire") + "." : "Touchez la carte pour ouvrir les rues sur OpenStreetMap."),
      actionsStd() + '<a class="btn btn-jaune" target="_blank" rel="noopener" href="' + (lieu ? urlOSM(lieu.lat, lieu.lon, 16) : urlOSM(u.c[0], u.c[1], zoomRue)) + '">🛣️ Voir les avenues et les rues ↗</a>');
    html += recherche + '<section class="bloc">' + blocPolys({ id: "carte-explorer", cadre: cadreU, ctx: ctx2, polys: polys2, etiquettes: et2, points: pts, aria: titreUnite(u) }, (cc.length ? "Rouge : communes (centre approximatif)" + (cc.length > 8 ? ", touchez − pour voir toute la ville-province" : "") + " · " : "") + "Bleu : localités · " + LEG_TER) + "</section>";
    if (lieu) {
      html += '<div class="encadre lieu-choisi"><h3>📍 ' + esc(lieu.nom) + "</h3><p>" + esc(lieu.type) + " · " + esc(titreUnite(u)) + " · province : " + esc(P.nom) + (lieu.approx ? " (position de la ville, la commune n'est pas encore placée sur notre carte)" : "") + '.</p><div class="chips"><a class="chip" target="_blank" rel="noopener" href="' + urlOSM(lieu.lat, lieu.lon, 16) + '">🛣️ Les rues et avenues (OpenStreetMap) ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlGoogle(lieu.lat, lieu.lon) + '">🛰️ Vue satellite ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlOSMRecherche(lieu.nom + ", " + nomUnite(u) + ", République démocratique du Congo") + '">🔎 Chercher le nom exact ↗</a><a class="chip" href="' + lienCarte(lieu.lat, lieu.lon, lieu.nom) + '">📖 Les histoires à proximité</a></div></div>';
    }
    if (communes.length) html += '<div class="encadre"><h3>🏛️ Les communes de ' + esc(nomUnite(u)) + " (" + communes.length + ')</h3><div class="chips">' + communes.map(function (c, i) { var n = Array.isArray(c) ? c[0] : c; return '<a class="chip" href="' + hrefUnite(u) + "&c=" + i + '">' + esc(n) + "</a>"; }).join("") + "</div>" + (u.id === "kinshasa" ? "<p>Kinshasa est à la fois une ville et une province : ses 24 communes sont regroupées en quatre districts (Funa, Lukunga, Mont-Amba et Tshangu).</p>" : "") + "</div>";
    if (quart) html += '<div class="encadre"><h3>🏘️ L\'histoire des quartiers</h3>' + quart.map(function (qq) { return "<p><b>" + esc(qq[0]) + "</b> — " + esc(qq[1]) + "</p>"; }).join("") + "</div>";
    if (u.loc.length) html += '<div class="encadre"><h3>🏡 ' + (u.type === "ville" ? "Quartiers et localités" : "Villages et localités") + " (" + u.loc.length + (u.nloc > u.loc.length ? " sur " + u.nloc : "") + ')</h3><div class="chips">' + u.loc.map(function (l, i) { return '<a class="chip" href="' + hrefUnite(u) + "&lieu=" + i + '">' + esc(l[0]) + "</a>"; }).join("") + "</div><p class=\"note-limite\">Source : GeoNames. Les noms suivent l'orthographe de la base ; certains lieux ont changé de nom ou de place.</p></div>";
    html += '<div class="encadre"><h3>🗣️ Peuples et langues</h3>' + (pu.length ? '<div class="chips">' + pu.map(chipPeuple).join("") + "</div>" : "<p>" + (u.type === "ville" ? "Comme toutes les villes du Congo, " + esc(nomUnite(u)) + " accueille des familles venues de toutes les provinces." : "Les peuples de ce territoire ne sont pas encore décrits dans l'encyclopédie.") + "</p>") +
      (lu.length ? "<p>Langues dont Glottolog place le point de référence ici :</p><div class=\"chips\">" + lu.map(chipLangue).join("") + "</div>" : "") + (veh ? '<p>Grande langue de communication de la province : <b style="color:' + veh[1] + '">' + esc(veh[0]) + "</b>.</p>" : "") + '<a class="chip" href="#/peuples?u=' + u.id + '">🗺️ Voir sur la carte des peuples →</a></div>';
    html += boiteNyumbakumi() + listeSources(["geoboundaries", "geonames", "glottolog", "loi2008etd"]);
    return html;
  };
  PAGES.explorer.apres = function () {
    activerCarte($("#carte-explorer"));
    var inp = $("#ex-q"), go = $("#ex-go");
    function chercher() {
      var res = chercheLieux(inp.value.trim());
      $("#ex-res").innerHTML = !inp.value.trim() ? "" : res.length ? '<div class="chips">' + res.map(function (r) { return '<a class="chip" href="' + r[1] + '">' + esc(r[0]) + "</a>"; }).join("") + "</div>" : '<div class="encadre"><p>« ' + esc(inp.value) + ' » n\'est pas encore dans notre base.</p><a class="btn btn-bleu" target="_blank" rel="noopener" href="' + urlOSMRecherche(inp.value + ", République démocratique du Congo") + '">🌍 Le chercher sur OpenStreetMap ↗</a></div>';
    }
    if (go) { go.onclick = chercher; inp.addEventListener("keydown", function (e) { if (e.key === "Enter") chercher(); }); }
  };

  /* ---------- Peuples et langues ---------- */
  PAGES.peuples = function (_, q) {
    var LG = W.LANGUES_RDC, VL = W.VEHICULAIRE_LEGENDE;
    var polys = TER.unites.map(function (u) { var v = VL[W.VEHICULAIRE[u.prov]] || ["", "#999"]; return { d: u.d, fill: v[1], cls: "peu" + (u.type === "ville" ? " ville" : ""), u: u.id, titre: titreUnite(u) + " · " + PROV[u.prov].nom }; });
    polys.sort(function (a, b) { return (/ville/.test(a.cls)) - (/ville/.test(b.cls)); });
    var familles = {}; W.PEUPLES.forEach(function (p) { familles[p.famille] = (familles[p.famille] || 0) + 1; });
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/carte">L\'Atlas</a> › Peuples et langues</div>' +
      bandeau("#6A1B9A", "🗣️", "Plus de 200 langues · des centaines de peuples · une seule nation", "Les peuples du Congo et leurs langues", "Touchez un territoire sur la carte : vous verrez les peuples qui y vivent et les langues qu'on y parle. Touchez un peuple : ses terres s'allument.", actionsStd() + '<a class="btn btn-jaune" href="#/explorer">🧭 Explorer la RDC</a>') +
      tuiles([[W.PEUPLES.length, "peuples présentés"], [TER.langues.length, "langues situées (Glottolog)"], [4, "langues nationales"], [1, "langue officielle"]], "#6A1B9A") +
      '<div data-lecture><div class="encadre professeur"><h3>🎓 Le mot du professeur : l\'unité dans la diversité</h3><p>' + esc(LG.intro) + "</p><p>Aucun peuple n'est supérieur à un autre, aucun n'est « plus congolais » qu'un autre. Les colonisateurs ont souvent figé, classé et opposé nos peuples pour mieux régner ; l'historien, lui, montre comment ils ont toujours commercé, se sont mariés entre eux et ont emprunté les mots les uns des autres. Et quand des crimes ont été commis, on juge des actes et des chefs nommés, jamais un peuple entier.</p></div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>Au Congo, chaque famille a sa langue : le kikongo, le tshiluba, le kilega, le mashi, le lomongo, le pazande… et presque tout le monde parle aussi une grande langue pour se comprendre partout : le lingala, le swahili, le tshiluba ou le kikongo. C\'est comme une grande maison avec beaucoup de pièces, et un même toit : le Congo.</p></div></div>' +
      '<section class="bloc"><h2>🇨🇩 Les langues de la République</h2><p>' + esc(LG.officielle) + '</p><div class="grille">' + LG.nationales.map(function (n) { return '<div class="carte-ui" style="border-top:6px solid ' + n[1] + '"><h3>' + esc(n[0]) + "</h3><p>" + esc(n[2]) + "</p></div>"; }).join("") + '</div><p class="note-limite">' + esc(LG.note) + " " + esc(LG.signes) + "</p></section>" +
      '<section class="bloc"><h2>🗺️ La carte : qui vit où, qui parle quoi ?</h2><div class="legende-vehic">' + Object.keys(VL).map(function (k) { return '<span><i style="background:' + VL[k][1] + '"></i>' + esc(VL[k][0]) + "</span>"; }).join("") + '<label><input type="checkbox" id="pl-langues" checked> Points des langues (Glottolog)</label></div>' +
      '<div id="pl-carte">' + blocPolys({ id: "carte-peuples", cadre: [-20, -20, 625, 615], polys: polys, points: TER.langues.map(function (l) { return { lat: l[1], lon: l[2], label: l[0].replace(" (Democratic Republic of Congo)", "") + " · " + (FAM_FR[l[5]] || l[5]), href: "https://glottolog.org/resource/languoid/id/" + l[3], color: "#fff", r: 0.45, sansNom: true, ext: true }; }), aria: "Carte des peuples et des langues de la RDC" }, "Couleur : grande langue de communication de la province (approximation). Points blancs : position de référence de chaque langue selon Glottolog. Limites : geoBoundaries.") + '</div><div id="pl-info" class="pl-info"><div class="encadre"><p>👆 Touchez un territoire ou une ville sur la carte, ou choisissez un peuple ci-dessous.</p></div></div></section>' +
      '<section class="bloc"><h2>👥 Les peuples, un par un</h2><div class="filtres"><input class="champ" type="search" id="pl-q" placeholder="Cherche un peuple ou une langue (ex. : Lega, mashi, Zande)"></div><div class="chips" id="pl-chips">' + W.PEUPLES.map(function (p) { return '<button type="button" class="chip" data-p="' + p.id + '">' + esc(p.nom) + "</button>"; }).join("") + "</div>" +
      '<p class="note-limite">Familles de langues : ' + Object.keys(familles).map(function (f) { return esc(f) + " (" + familles[f] + ")"; }).join(" · ") + ". Les territoires indiqués sont les grandes zones de vie de chaque peuple ; dans toutes les villes, tous les peuples vivent ensemble, et les limites entre peuples ne sont jamais des lignes nettes. Le berceau n'est indiqué que lorsqu'il est bien établi.</p></section>" +
      videosBloc([["Les langues de la RDC", "langues nationales RDC lingala swahili tshiluba kikongo"], ["Les peuples du Congo", "ethnies de la RDC histoire documentaire"], ["Le Bwami des Lega", "Bwami Lega art ivoire"]]) +
      listeSources(W.PEUPLES_REFS.concat(["constitution2006", "geonames"]));
  };
  function videosBloc(l) { return '<section class="bloc"><h2>🎬 Pour aller plus loin en vidéo</h2>' + chipsYT(l) + "</section>"; }
  function fichePeuple(p) {
    return '<article class="carte-ui fiche-peuple" id="pp-' + p.id + '"><div class="date">' + esc(p.famille) + " · " + esc(p.langue) + "</div><h3>👥 " + esc(p.nom) + "</h3>" + (p.aussi ? "<p><b>Aussi :</b> " + esc(p.aussi) + "</p>" : "") +
      "<p>" + esc(p.txt) + "</p>" + (p.berceau ? "<p><b>🌱 Berceau :</b> " + esc(p.berceau) + "</p>" : "") +
      "<p><b>📍 Provinces :</b> " + p.prov.map(function (id) { return '<a href="#/explorer/' + id + '">' + esc(PROV[id].nom) + "</a>"; }).join(", ") + '</p><div class="chips">' + p.terr.map(function (t) { var u = UNI_NOM[t]; return u ? '<a class="chip" href="' + hrefUnite(u) + '">' + esc(nomUnite(u)) + "</a>" : ""; }).join("") + "</div>" +
      (p.lien ? '<p style="margin-top:10px"><a class="btn btn-bleu" href="' + p.lien + '">📖 Lire la suite</a></p>' : "") + "</article>";
  }
  PAGES.peuples.apres = function (_, q) {
    var svg = $("#carte-peuples"); activerCarte(svg);
    var info = $("#pl-info");
    function allumer(ids, sel) {
      $$("path.peu", svg).forEach(function (p) { var id = p.getAttribute("data-u"); p.classList.toggle("hl", ids.indexOf(id) >= 0); p.classList.toggle("sel", id === sel); p.classList.toggle("eteint", ids.length > 0 && ids.indexOf(id) < 0); });
    }
    function montrerUnite(id) {
      var u = UNI[id]; if (!u) return;
      allumer([], id);
      var pu = peuplesDe(u), lu = languesDe(u), veh = W.VEHICULAIRE_LEGENDE[W.VEHICULAIRE[u.prov]];
      info.innerHTML = '<div class="encadre"><h3>' + (u.type === "ville" ? "🏙️ " : "🌳 ") + esc(titreUnite(u)) + ' <small>· ' + esc(PROV[u.prov].nom) + "</small></h3>" +
        (pu.length ? "<p><b>Peuples :</b></p>" + pu.map(fichePeuple).join("") : "<p>" + (u.type === "ville" ? "Comme toutes les villes du Congo, " + esc(nomUnite(u)) + " accueille des familles venues de tout le pays." : "Les peuples de ce territoire ne sont pas encore décrits dans l'encyclopédie.") + "</p>") +
        (lu.length ? '<p><b>Langues situées ici par Glottolog :</b></p><div class="chips">' + lu.map(chipLangue).join("") + "</div>" : "") +
        (veh ? "<p>Grande langue de communication de la province : <b>" + esc(veh[0]) + "</b>.</p>" : "") +
        '<div class="chips"><a class="chip" href="' + hrefUnite(u) + '">🧭 Explorer ce ' + (u.type === "ville" ? "lieu" : "territoire") + " : villages, quartiers, rues →</a></div></div>";
    }
    function montrerPeuple(id) {
      var p = W.PEUPLES.find(function (x) { return x.id === id; }); if (!p) return;
      allumer(p.terr.map(function (t) { return UNI_NOM[t] ? UNI_NOM[t].id : ""; }), "");
      info.innerHTML = fichePeuple(p);
      $$("#pl-chips .chip").forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-p") === id); });
    }
    svg.addEventListener("click", function (ev) { var p = ev.target.closest && ev.target.closest("path.peu"); if (p) { montrerUnite(p.getAttribute("data-u")); info.scrollIntoView({ behavior: "smooth", block: "nearest" }); } });
    $$("#pl-chips .chip").forEach(function (c) { c.onclick = function () { montrerPeuple(c.getAttribute("data-p")); $("#pl-carte").scrollIntoView({ behavior: "smooth", block: "start" }); }; });
    var cb = $("#pl-langues"); cb.onchange = function () { svg.classList.toggle("sans-langues", !cb.checked); };
    var f = $("#pl-q"); f.oninput = function () { var t = norm(f.value); $$("#pl-chips .chip").forEach(function (c) { var p = W.PEUPLES.find(function (x) { return x.id === c.getAttribute("data-p"); }); c.style.display = !t || norm(p.nom + " " + p.aussi + " " + p.langue).indexOf(t) >= 0 ? "" : "none"; }); };
    if (q.p) montrerPeuple(q.p); else if (q.u) montrerUnite(q.u);
  };

  /* ---------- Provinces ---------- */
  PAGES.provinces = function () {
    return '<div class="fil"><a href="#/">Accueil</a> › Provinces</div>' +
      bandeau("#007FFF", "🇨🇩", "26 provinces · Constitution de 2006", "L'histoire de chaque province", "De Kinshasa au Tanganyika, de l'Ituri au Kongo-Central : chaque terre a ses royaumes, ses héros et ses blessures.", '<a class="btn btn-jaune" href="#/carte?calque=decoupages">🏛️ Les découpages d\'hier</a>') +
      '<section class="bloc">' + blocCarte({ points: W.GEO.provinces.map(function (p) { return { lat: p.c[0], lon: p.c[1], label: p.nom, href: "#/province/" + p.id, color: "#007FFF" }; }), cadre: [-20, -20, 625, 615], id: "carte-prov" }) + '</section><section class="bloc"><div class="grille">' +
      W.GEO.provinces.map(function (p) { return '<a class="carte-ui" href="#/province/' + p.id + '"><div class="date">Chef-lieu : ' + esc(p.chef) + '</div><h3>' + esc(p.nom) + '</h3><p>' + esc(p.histoire.slice(0, 140)) + "…</p></a>"; }).join("") + "</div></section>";
  };
  PAGES.provinces.apres = function () { activerCarte($("#carte-prov")); };
  PAGES.province = function (id) {
    var p = PROV[id]; if (!p) return introuvable();
    var proches = [];
    Object.keys(W.GEO.lieux).forEach(function (k) { if (!EVT[k]) return; if (W.GEO.lieux[k].some(function (l) { return distance(l, p.c) < 1.6; })) proches.push(k); });
    var roys = W.ROYAUMES.filter(function (r) { return distance(r.c, p.c) < Math.max(r.zone[0], r.zone[1]) + 0.8; });
    var pts = [{ lat: p.c[0], lon: p.c[1], label: p.chef, color: "#CE1021", r: 1.5, href: lienCarte(p.c[0], p.c[1], p.chef) }];
    proches.forEach(function (k) { var l = W.GEO.lieux[k].find(function (l) { return distance(l, p.c) < 1.6; }); pts.push({ lat: l[0], lon: l[1], label: l[2], href: "#/evenement/" + k, color: ERA[EVT[k].epoque].couleur }); });
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/provinces">Provinces</a> › ' + esc(p.nom) + "</div>" +
      bandeau("#007FFF", "📍", "Chef-lieu : " + esc(p.chef), p.nom, "", actionsStd()) +
      '<div class="article" data-lecture><div><div class="recit"><p>' + esc(p.histoire) + "</p></div>" +
      (p.quartiers ? '<div class="encadre"><h3>🏘️ L\'histoire des quartiers et communes</h3>' + p.quartiers.map(function (qq) { return "<p><b>" + esc(qq[0]) + "</b> — " + esc(qq[1]) + ' <a class="chip carte-chip" target="_blank" rel="noopener" href="' + urlOSMRecherche(qq[0].split(" (")[0].split(",")[0] + ", Kinshasa") + '">📍 carte ↗</a></p>'; }).join("") + "</div>" : "") +
      (roys.length ? '<div class="encadre"><h3>👑 Royaumes et sociétés de cette région</h3><div class="chips">' + roys.map(function (r) { return '<a class="chip" href="#/royaume/' + r.id + '">' + r.emoji + " " + esc(r.nom) + "</a>"; }).join("") + "</div></div>" : "") +
      (proches.length ? '<div class="encadre"><h3>📖 Histoires qui se sont déroulées ici</h3><div class="chips">' + proches.map(function (k) { return '<a class="chip" href="#/evenement/' + k + '">' + EVT[k].icone + " " + esc(EVT[k].titre) + "</a>"; }).join("") + "</div></div>" : "") +
      tourismeProvince(p) +
      '<div class="encadre"><h3>🔎 Explorer un village ou un territoire de la province</h3><p>Tapez le nom d\'un village, d\'une chefferie ou d\'un territoire pour l\'ouvrir sur la carte.</p><div class="filtres" style="margin:0"><input class="champ" id="v-q" placeholder="Nom du village ou du territoire"><a class="btn btn-bleu" id="v-go" target="_blank" rel="noopener" href="' + urlOSMRecherche(p.nom + ", République démocratique du Congo") + '">📍 Voir sur la carte ↗</a></div></div>' +
      listeSources(p.refs) + "</div>" +
      '<aside class="cote"><div>' + blocCarte({ points: pts, id: "carte-p" }, "Chef-lieu (rouge) et lieux historiques voisins.") + '</div><div class="encadre"><h3>🌍 Cartes détaillées</h3><div class="chips"><a class="chip" target="_blank" rel="noopener" href="' + urlOSMRecherche(p.nom + ", République démocratique du Congo") + '">🗺️ La province sur OpenStreetMap ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlGoogle(p.c[0], p.c[1]) + '">🛰️ Vue satellite ↗</a></div></div>' + allerPlusLoin("histoire province " + p.nom + " RDC", p.nom + " RDC") + "</aside></div>";
  };
  function tourismeProvince(p) {
    var sites = W.SITES.filter(function (x) { return x.prov === p.id; });
    var pat = W.PATRIMOINE.filter(function (t) { return t.prov === p.id; });
    var res = W.RESSOURCES.filter(function (r) { return r.prov === p.id || r.lieux.some(function (l) { return distance(l, p.c) < 1.6; }); });
    if (!sites.length && !pat.length && !res.length) return "";
    return '<div class="encadre"><h3>🧭 Tourisme, patrimoine et richesses de la province</h3>' +
      (sites.length ? '<p><b>À visiter :</b></p><div class="chips">' + sites.map(function (x) { return '<a class="chip" href="#/site/' + x.id + '">' + TYPES[x.type].icone + " " + esc(x.nom) + "</a>"; }).join("") + "</div>" : "") +
      (pat.length ? '<p style="margin-top:12px"><b>Trésors du patrimoine :</b></p><div class="chips">' + pat.map(function (t) { return '<a class="chip" href="#/tresor/' + t.id + '">' + CATPAT[t.cat].icone + " " + esc(t.titre) + "</a>"; }).join("") + "</div>" : "") +
      (res.length ? '<p style="margin-top:12px"><b>Richesses naturelles :</b></p><div class="chips">' + res.map(function (r) { return '<a class="chip" href="#/richesses?r=' + r.id + '">' + r.emoji + " " + esc(r.nom) + "</a>"; }).join("") + "</div>" : "") +
      (sites.length ? '<p style="margin:12px 0 0"><a class="btn btn-bleu" href="#/tourisme?prov=' + p.id + '">🗺️ Carte touristique de la province →</a></p>' : "") + "</div>";
  }
  PAGES.province.apres = function (id) {
    activerCarte($("#carte-p"));
    var p = PROV[id]; if (!p) return;
    function maj() { var v = $("#v-q").value.trim(); $("#v-go").href = urlOSMRecherche((v ? v + ", " : "") + p.nom + ", République démocratique du Congo"); }
    $("#v-q").addEventListener("input", maj); $("#v-q").addEventListener("keydown", function (e) { if (e.key === "Enter") { maj(); $("#v-go").click(); } });
  };

  /* ---------- Le cours magistral ---------- */
  PAGES.cours = function () {
    var html = '<div class="fil"><a href="#/">Accueil</a> › Cours</div>' +
      bandeau("#3B5B7A", "🎓", "Cours d'histoire du Congo · niveau universitaire et scolaire", "Le cours du professeur : l'histoire du Congo en 7 leçons", "De la préhistoire au temps présent, selon les grandes périodes utilisées par les historiens.", actionsStd()) +
      '<div class="lecon intro-prof" data-lecture><h2>📐 Introduction : comment l\'historien travaille</h2>' +
      "<p>Chers étudiants, l'histoire n'est pas une suite de légendes, ni un tribunal : c'est une science. L'historien cherche des <b>sources</b>, les <b>critique</b> (qui a écrit ? quand ? pourquoi ?), les <b>croise</b>, puis propose une <b>interprétation</b> en disant clairement ce qui est sûr, ce qui est probable et ce qui est encore discuté.</p>" +
      "<p>Pour le Congo, nous disposons de quatre grandes familles de sources : l'<b>archéologie</b> (outils, poteries, tombes), la <b>linguistique</b> (la parenté des langues raconte les migrations), la <b>tradition orale</b> (épopées, généalogies, chants, transmis par les anciens et les sociétés savantes comme le Mbudye luba) et les <b>archives écrites</b> (lettres des rois du Kongo, archives portugaises, coloniales, onusiennes, presse).</p>" +
      "<p>Cette application raconte notre histoire avec fierté et amour de la patrie — mais l'amour de la patrie exige la vérité. C'est pourquoi chaque page indique ses sources et signale les débats entre historiens.</p></div>";
    W.PERIODES.forEach(function (p, i) {
      var ev = EVTS.filter(function (e) { return e.annee >= p.de && e.annee < p.a; });
      html += '<div class="lecon"><h2>' + p.icone + " Leçon " + (i + 1) + " — " + esc(p.nom) + '</h2><p class="badge bleu">' + (p.de < 0 ? Math.abs(p.de).toLocaleString("fr-FR") + " av. J.-C." : p.de) + " → " + (p.a > 2026 ? "aujourd'hui" : p.a) + "</p><p>" + esc(p.texte) + '</p><p><i>🔬 Méthode : ' + esc(p.methode) + "</i></p>" +
        '<h3 style="margin-top:14px">Plan de la leçon (' + ev.length + " chapitres)</h3><ol>" + ev.map(function (e) { return '<li><a href="#/evenement/' + e.id + '">' + esc(e.date) + " — " + esc(e.titre) + "</a></li>"; }).join("") + "</ol></div>";
    });
    html += '<div class="lecon"><h2>📝 Pour réviser</h2><div class="chips"><a class="chip" href="#/quiz">🎯 Faire le quiz</a><a class="chip" href="#/glossaire">🔤 Glossaire</a><a class="chip" href="#/bibliographie">📚 Bibliographie</a><a class="chip" href="#/frise">📜 Frise complète</a></div></div>';
    return html;
  };

  /* ---------- Symboles ---------- */
  PAGES.symboles = function () {
    return '<div class="fil"><a href="#/">Accueil</a> › Symboles</div>' +
      bandeau("#007FFF", "🇨🇩", "Signes et emblèmes de la nation", "Drapeaux, hymne et symboles du Congo", "Chaque couleur, chaque étoile raconte un chapitre de notre histoire.", "") +
      '<section class="bloc"><div class="article" style="margin-top:0"><div><h2>🇨🇩 Le drapeau d\'aujourd\'hui et ses couleurs</h2><p>Article 1ᵉʳ de la Constitution de 2006 : « bleu ciel, orné d\'une étoile jaune dans le coin supérieur gauche et traversé en biais d\'une bande rouge finement encadrée de jaune ». On l\'explique ainsi aux enfants :</p>' +
      '<div class="couleurs-drapeau"><div style="--c:#007FFF"><b>Bleu ciel</b><span>la paix, que tout le peuple désire</span></div><div style="--c:#CE1021"><b>Rouge</b><span>le sang des martyrs de l\'indépendance et de la liberté</span></div><div style="--c:#F7D618;color:#1b1a17"><b>Jaune</b><span>les richesses du pays</span></div><div style="--c:#0b3d91"><b>⭐ L\'étoile</b><span>l\'unité de la nation et son avenir radieux</span></div></div>' +
      '<p style="font-size:.85rem;color:var(--encre-2)">Ces significations sont celles que l\'on enseigne couramment ; la Constitution décrit le drapeau sans fixer officiellement le sens de chaque couleur.</p></div>' +
      '<aside class="cote">' + figure("armoiries", "fr:Armoiries de la République démocratique du Congo;en:Coat of arms of the Democratic Republic of the Congo", "Les armoiries (Constitution de 2006, art. 1ᵉʳ) : une tête de léopard entre une palme et une flèche, posée sur une pointe d\'ivoire et une lance, avec la devise « Justice – Paix – Travail »", "", "🐆") + "</aside></div></section>" +
      '<section class="bloc"><h2>Les drapeaux de notre histoire</h2><div class="grille">' + W.DRAPEAUX.map(function (d) { return '<div class="carte-ui">' + drapeau(d.id) + '<div class="date" style="margin-top:12px">' + esc(d.periode) + "</div><h3>" + esc(d.nom) + "</h3><p>" + esc(d.texte) + "</p></div>"; }).join("") + "</div></section>" +
      '<section class="bloc"><h2>Les symboles</h2><div class="grille large">' + W.SYMBOLES.map(function (s) { return '<div class="carte-ui"><div class="pastille">' + s.icone + "</div><h3>" + esc(s.titre) + "</h3><p>" + esc(s.texte) + "</p></div>"; }).join("") + "</div></section>" +
      '<section class="bloc">' + allerPlusLoin("Debout Congolais hymne national RDC", "Drapeau de la République démocratique du Congo") + "</section>";
  };

  /* ---------- Quiz ---------- */
  function genererQuiz() {
    var qs = [];
    melanger(EVTS).slice(0, 5).forEach(function (e) {
      var autres = melanger(EVTS.filter(function (x) { return x.id !== e.id && x.epoque !== e.epoque; })).slice(0, 3);
      qs.push({ q: "Quel événement correspond à cette date : « " + e.date + " » ?", bonne: e.titre, opts: melanger([e.titre].concat(autres.map(function (a) { return a.titre; }))), lien: "#/evenement/" + e.id, exp: e.resume });
    });
    melanger(W.PERSONNAGES.filter(function (p) { return p.cat.indexOf("colonisation") < 0; })).slice(0, 3).forEach(function (p) {
      var autres = melanger(W.PERSONNAGES.filter(function (x) { return x.id !== p.id; })).slice(0, 3);
      qs.push({ q: "Qui était : « " + p.role + " » ?", bonne: p.nom, opts: melanger([p.nom].concat(autres.map(function (a) { return a.nom; }))), lien: "#/personnage/" + p.id, exp: p.bio });
    });
    melanger(W.ROYAUMES.filter(function (r) { return r.titre.length < 40; })).slice(0, 2).forEach(function (r) {
      var autres = melanger(W.ROYAUMES.filter(function (x) { return x.id !== r.id && x.titre.length < 40; })).slice(0, 3);
      qs.push({ q: "Quel était le titre du souverain du « " + r.nom + " » ?", bonne: r.titre, opts: melanger([r.titre].concat(autres.map(function (a) { return a.titre; }))), lien: "#/royaume/" + r.id, exp: r.resume });
    });
    return melanger(qs);
  }
  PAGES.quiz = function () {
    return '<div class="fil"><a href="#/">Accueil</a> › Quiz</div><div class="lecon" id="quiz"></div>';
  };
  PAGES.quiz.apres = function () {
    var qs = genererQuiz(), i = 0, score = 0;
    function montrer() {
      if (i >= qs.length) {
        if (score > ETAT.quizMeilleur) { ETAT.quizMeilleur = score; ecrire("quiz", score); }
        var msg = score >= 9 ? "Extraordinaire ! Tu es un vrai gardien de la mémoire congolaise ! 🏆" : score >= 6 ? "Bravo ! Tu connais bien l'histoire du Congo. 👏" : "Continue à lire les histoires, tu vas devenir incollable ! 💪";
        $("#quiz").innerHTML = '<h2>🎉 Score : ' + score + " / " + qs.length + "</h2><p class=\"quiz-q\">" + msg + '</p><button class="btn btn-rouge" id="rejouer">🔁 Rejouer</button> <a class="btn btn-ligne" href="#/frise">📜 Réviser avec la frise</a>';
        $("#rejouer").onclick = function () { qs = genererQuiz(); i = 0; score = 0; montrer(); };
        return;
      }
      var q = qs[i];
      $("#quiz").innerHTML = '<div class="barre-prog"><i style="width:' + (i / qs.length * 100) + '%"></i></div><p style="margin:10px 0 0;color:var(--encre-2)">Question ' + (i + 1) + " / " + qs.length + " · Score : " + score + '</p><p class="quiz-q">' + esc(q.q) + '</p><div class="quiz-opts">' + q.opts.map(function (o) { return "<button>" + esc(o) + "</button>"; }).join("") + '</div><div id="q-exp"></div>';
      $$(".quiz-opts button").forEach(function (b) {
        b.onclick = function () {
          var ok = b.textContent === q.bonne; if (ok) score++;
          $$(".quiz-opts button").forEach(function (x) { x.disabled = true; if (x.textContent === q.bonne) x.classList.add("bon"); });
          if (!ok) b.classList.add("faux");
          $("#q-exp").innerHTML = '<div class="encadre ' + (ok ? "saviez" : "pourquoi") + '"><b>' + (ok ? "✅ Bonne réponse !" : "❌ Ce n'est pas ça. La bonne réponse : " + esc(q.bonne)) + "</b><p>" + esc(q.exp) + '</p><a href="' + q.lien + '" target="_blank">En savoir plus ↗</a></div><button class="btn btn-bleu" id="q-suiv">Question suivante →</button>';
          $("#q-suiv").onclick = function () { i++; montrer(); };
        };
      });
    }
    montrer();
  };

  /* ---------- Glossaire, bibliographie, recherche, à propos ---------- */
  PAGES.glossaire = function () {
    return '<div class="fil"><a href="#/">Accueil</a> › Glossaire</div><h1>🔤 Les mots de l\'histoire du Congo</h1><table class="tableau">' + W.GLOSSAIRE.map(function (g) { return "<tr><th>" + esc(g[0]) + "</th><td>" + esc(g[1]) + "</td></tr>"; }).join("") + "</table>";
  };
  PAGES.bibliographie = function () {
    var cite = {};
    Object.keys(W.SOURCES_EVENEMENTS).forEach(function (k) { W.SOURCES_EVENEMENTS[k].forEach(function (r) { (cite[r] = cite[r] || []).push(k); }); });
    var cles = Object.keys(REFS).sort(function (a, b) { return REFS[a].localeCompare(REFS[b], "fr"); });
    return '<div class="fil"><a href="#/">Accueil</a> › Bibliographie</div><h1>📚 Bibliographie scientifique</h1><p class="intro-prof">Les ' + cles.length + " références sur lesquelles s'appuie cette application : ouvrages d'historiens congolais et étrangers, articles scientifiques, rapports officiels et sources de l'époque. Pour chaque référence, les histoires qui la citent.</p>" +
      '<ol class="sources">' + cles.map(function (k) { var u = W.REFERENCES_LIENS[k]; return '<li style="margin:.8em 0">' + esc(REFS[k]) + (u ? ' <a href="' + u + '" target="_blank" rel="noopener">↗</a>' : "") + (cite[k] ? '<div class="chips" style="margin-top:6px">' + cite[k].map(function (e) { return '<a class="chip" href="#/evenement/' + e + '">' + EVT[e].icone + " " + esc(EVT[e].titre) + "</a>"; }).join("") + "</div>" : "") + "</li>"; }).join("") + "</ol>";
  };
  PAGES.recherche = function (_, q) {
    var t = norm(q.q || "");
    var boite = '<form class="filtres" onsubmit="event.preventDefault();location.hash=\'#/recherche?q=\'+encodeURIComponent(this.q.value)"><input class="champ" name="q" type="search" placeholder="Un nom, un lieu, une date, un mot…" value="' + esc(q.q || "") + '"><button class="btn btn-bleu">🔎 Rechercher</button></form>';
    if (!t) return '<h1>🔎 Recherche</h1>' + boite + '<p class="vide">Tapez un nom (Lumumba, Kimpa Vita…), un lieu (Kisangani, Bunkeya…), une date (1960…) ou un mot (rumba, cuivre…).</p>';
    function m(s) { return norm(s).indexOf(t) >= 0; }
    var ev = EVTS.filter(function (e) { return m([e.titre, e.date, e.lieu, e.resume, e.recit.join(" "), e.enfants].join(" ")); });
    var ro = W.ROYAUMES.filter(function (r) { return m(JSON.stringify(r)); });
    var pe = W.PERSONNAGES.filter(function (p) { return m(p.nom + p.role + p.bio); });
    var pr = W.GEO.provinces.filter(function (p) { return m(JSON.stringify(p)); });
    var gl = W.GLOSSAIRE.filter(function (g) { return m(g.join(" ")); });
    var dos = W.DOSSIERS.filter(function (d) { return m([d.titre, d.accroche, d.intro.join(" ")].join(" ")); });
    var pat = W.PATRIMOINE.filter(function (x) { return m([x.titre, x.lieu, x.accroche, x.texte].join(" ")); });
    var sit = W.SITES.filter(function (x) { return m([x.nom, x.lieu, x.texte].join(" ")); });
    var res = W.RESSOURCES.filter(function (x) { return m([x.nom, x.texte].concat(x.lieux.map(function (l) { return l[2]; })).join(" ")); });
    var prs = (W.PRESIDENTS || []).filter(function (x) { return m([x.nom, x.titre, x.resume, x.contexte, x.positif.join(" "), x.negatif.join(" ")].join(" ")); });
    var ags = (W.AGRESSIONS || []).filter(function (x) { return m([x.nom, x.resume, x.faits.join(" "), x.reconnu].join(" ")); });
    var n = ev.length + ro.length + pe.length + pr.length + gl.length + dos.length + pat.length + sit.length + res.length + prs.length + ags.length;
    return '<h1>🔎 « ' + esc(q.q) + " » : " + n + " résultat" + (n > 1 ? "s" : "") + "</h1>" + boite +
      (dos.length ? '<section class="bloc"><h2>Grands dossiers</h2><div class="grille large">' + dos.map(carteDossier).join("") + "</div></section>" : "") +
      (prs.length ? '<section class="bloc"><h2>Présidents</h2><div class="grille">' + prs.map(cartePresident).join("") + "</div></section>" : "") +
      (ags.length ? '<section class="bloc"><h2>Agressions subies par le Congo</h2><div class="chips">' + ags.map(function (a) { return '<a class="chip" href="#/agressions">' + a.icone + " " + esc(a.nom) + "</a>"; }).join("") + "</div></section>" : "") +
      (ev.length ? '<section class="bloc"><h2>Histoires</h2><div class="grille">' + ev.map(function (e) { return carteEvt(e, true); }).join("") + "</div></section>" : "") +
      (ro.length ? '<section class="bloc"><h2>Royaumes</h2><div class="grille">' + ro.map(carteRoy).join("") + "</div></section>" : "") +
      (pe.length ? '<section class="bloc"><h2>Personnalités</h2><div class="grille">' + pe.map(cartePers).join("") + "</div></section>" : "") +
      (pr.length ? '<section class="bloc"><h2>Provinces</h2><div class="chips">' + pr.map(function (p) { return '<a class="chip" href="#/province/' + p.id + '">📍 ' + esc(p.nom) + "</a>"; }).join("") + "</div></section>" : "") +
      (pat.length ? '<section class="bloc"><h2>Patrimoine</h2><div class="grille">' + pat.map(carteTresor).join("") + "</div></section>" : "") +
      (sit.length ? '<section class="bloc"><h2>Sites touristiques</h2><div class="grille">' + sit.map(carteSite).join("") + "</div></section>" : "") +
      (res.length ? '<section class="bloc"><h2>Richesses naturelles</h2><div class="chips">' + res.map(function (r) { return '<a class="chip" href="#/richesses?r=' + r.id + '">' + r.emoji + " " + esc(r.nom) + "</a>"; }).join("") + "</div></section>" : "") +
      (gl.length ? '<section class="bloc"><h2>Glossaire</h2><table class="tableau">' + gl.map(function (g) { return "<tr><th>" + esc(g[0]) + "</th><td>" + esc(g[1]) + "</td></tr>"; }).join("") + "</table></section>" : "") +
      (n ? "" : '<p class="vide">Rien trouvé. Essayez un autre mot, ou <a target="_blank" rel="noopener" href="' + urlOSMRecherche(q.q + ", République démocratique du Congo") + '">cherchez ce lieu sur la carte ↗</a>.</p>');
  };
  /* ---------- Index de A à Z : toutes les entrées de l'encyclopédie ---------- */
  function entreesAZ() {
    var L = [];
    function add(titre, type, href, detail) { if (titre) L.push({ t: String(titre), y: type, h: href, d: detail || "" }); }
    EVTS.forEach(function (e) { add(e.titre, "Histoire", "#/evenement/" + e.id, e.date); });
    W.PERSONNAGES.forEach(function (p) { add(p.nom, "Personnalité", "#/personnage/" + p.id, p.dates); });
    W.ROYAUMES.forEach(function (r) { add(r.nom, "Royaume", "#/royaume/" + r.id, r.periode); });
    W.GEO.provinces.forEach(function (p) {
      add(p.nom, "Province", "#/province/" + p.id, "chef-lieu : " + p.chef);
      (p.quartiers || []).forEach(function (x) { var n = Array.isArray(x) ? x[0] : x && x.nom; add(n, "Quartier, commune ou territoire", "#/province/" + p.id, p.nom); });
    });
    W.DOSSIERS.forEach(function (d) { add(d.titre, "Grand dossier", "#/dossier/" + d.id); });
    (W.PRESIDENTS || []).forEach(function (p) { add(p.nom, "Président", "#/president/" + p.id, p.mandat); });
    (W.AGRESSIONS || []).forEach(function (a) { add(a.nom, "Agression", "#/agressions"); });
    W.PATRIMOINE.forEach(function (x) { add(x.titre, "Patrimoine", "#/tresor/" + x.id, x.lieu); });
    W.SITES.forEach(function (x) { add(x.nom, "Site touristique", "#/site/" + x.id, x.lieu); });
    W.RESSOURCES.forEach(function (r) { add(r.nom, "Richesse naturelle", "#/richesses?r=" + r.id); });
    if (W.MAPPING) W.MAPPING.sites.forEach(function (x) { add(x.villages.split(/[,;(]/)[0].trim(), "Massacre (rapport Mapping)", "#/mapping?s=" + x.id, x.date + " · " + x.terr); });
    (W.AUTRES_MASSACRES || []).forEach(function (m) { add(m[1], "Massacre", "#/mapping?v=1", m[0]); });
    (W.ACCORDS || []).forEach(function (a) { add(a.nom, "Accord de paix", "#/accords", String(Math.floor(a.annee))); });
    if (W.WAZALENDO) W.WAZALENDO.zones.forEach(function (z) { add("Wazalendo du territoire de " + z.nom, "Wazalendo", "#/wazalendo?z=" + z.id, z.prov); });
    if (W.NATIONALITE) W.NATIONALITE.lois.forEach(function (l) { add(l.titre, "Loi officielle", "#/nationalite"); });
    if (W.CONSTITUTIONS) W.CONSTITUTIONS.textes.forEach(function (t) { add(t.titre, "Constitution", "#/constitutions", t.date); });
    if (W.CONSTITUTIONS) W.CONSTITUTIONS.pieges.forEach(function (t) { add(t.titre + " (" + t.art + ")", "Débat constitutionnel", "#/constitutions"); });
    (W.PEUPLES || []).forEach(function (p) { add(p.nom, "Peuple et langue (" + p.langue.split(/[;(]/)[0].trim() + ")", "#/peuples?p=" + p.id); });
    TER.unites.forEach(function (u) { add(nomUnite(u), u.type === "ville" ? "Ville" : "Territoire", hrefUnite(u), PROV[u.prov] ? PROV[u.prov].nom : ""); });
    W.GLOSSAIRE.forEach(function (g) { add(g[0], "Mot du glossaire", "#/glossaire"); });
    [["L'Atlas de l'histoire du Congo", "#/carte"], ["Le rapport Mapping de l'ONU", "#/mapping"], ["Les accords de paix", "#/accords"], ["La bibliothèque des preuves", "#/preuves"], ["Les lois de nationalité", "#/nationalite"], ["Les Wazalendo", "#/wazalendo"], ["Les constitutions du Congo", "#/constitutions"], ["La communauté internationale face au Congo", "#/communaute-internationale"], ["Explorer la RDC : provinces, territoires, villes", "#/explorer"], ["Les peuples et les langues du Congo", "#/peuples"], ["Culture et sports au Congo", "#/culture"], ["L'histoire de la musique congolaise", "#/musique"], ["La rumba congolaise", "#/musique"], ["L'histoire de la presse congolaise", "#/presse"], ["Les journalistes et les grandes figures de la presse", "#/presse"], ["L'histoire de l'éducation et de l'école", "#/education"], ["L'histoire de la santé et de la médecine", "#/sante"], ["L'histoire des partis politiques", "#/partis"], ["L'histoire de l'économie du Congo", "#/economie"], ["Les monnaies du Congo : nzimbu, zaïre, franc congolais", "#/economie?p=monnaies"], ["Nyumbakumi : du pays à la parcelle", "#/explorer"], ["Le discours du pape François à Kinshasa (2023)", "#/communaute-internationale"], ["Maï-Maï et Wazalendo : la différence", "#/wazalendo"], ["Les agressions subies par le Congo", "#/agressions"], ["Les présidents", "#/presidents"], ["Les symboles de la nation", "#/symboles"], ["Le cours du professeur", "#/cours"], ["La bibliographie", "#/bibliographie"], ["Le quiz", "#/quiz"]].forEach(function (r) { add(r[0], "Rubrique", r[1]); });
    L.forEach(function (e) { e.k = norm(e.t).replace(/^(le |la |les |l'|l’|un |une |des |du |de la |de l'|de l’|aux |au )/, "").replace(/^[^a-z0-9]+/, ""); e.l = /^[a-z]/.test(e.k) ? e.k[0].toUpperCase() : "0–9"; });
    L.sort(function (a, b) { return a.k.localeCompare(b.k, "fr") || a.y.localeCompare(b.y, "fr"); });
    var vu = {}; return L.filter(function (e) { var c = e.k + "|" + e.h; if (vu[c]) return false; vu[c] = 1; return true; });
  }
  PAGES.index = function () {
    var L = entreesAZ(), lettres = unique(L.map(function (e) { return e.l; })), parL = {};
    L.forEach(function (e) { (parL[e.l] = parL[e.l] || []).push(e); });
    return '<div class="fil"><a href="#/">Accueil</a> › Index de A à Z</div>' +
      bandeau("#2F4A6B", "🔤", NOM_APP + " · " + EDITION, "L'index de A à Z", "Toutes les entrées de l'encyclopédie, rangées par ordre alphabétique : " + L.length.toLocaleString("fr-FR") + " personnes, lieux, événements, royaumes, massacres documentés, accords, lois et mots.", "") +
      '<div class="az-barre" id="az-barre">' + lettres.map(function (l) { return '<button type="button" data-action="aller" data-cible="#az-' + (l === "0–9" ? "09" : l) + '">' + l + "</button>"; }).join("") + "</div>" +
      '<div class="filtres"><input class="champ" type="search" id="az-q" placeholder="Filtrer l\'index : tapez quelques lettres (ex. : Kim, Kasa, Luba)…" aria-label="Filtrer l\'index"></div>' +
      '<p class="vide" id="az-vide" hidden>Aucune entrée ne correspond. Essayez la barre « Pose ta question ».</p>' +
      lettres.map(function (l) {
        return '<section class="bloc az-lettre" id="az-' + (l === "0–9" ? "09" : l) + '"><h2>' + l + ' <small>(' + parL[l].length + ")</small></h2><ul class=\"az-liste\">" + parL[l].map(function (e) {
          return '<li data-k="' + esc(e.k + " " + norm(e.y + " " + e.d)) + '"><a href="' + e.h + '">' + esc(e.t) + "</a> <span class=\"az-type\">" + esc(e.y) + (e.d ? " · " + esc(e.d) : "") + "</span></li>";
        }).join("") + "</ul></section>";
      }).join("");
  };
  PAGES.index.apres = function () {
    var champ = $("#az-q"); if (!champ) return;
    champ.oninput = function () {
      var v = norm(champ.value.trim()), total = 0;
      $$(".az-lettre").forEach(function (sec) {
        var n = 0; $$("li", sec).forEach(function (li) { var ok = !v || li.getAttribute("data-k").indexOf(v) >= 0; li.hidden = !ok; if (ok) n++; });
        sec.hidden = !n; total += n;
      });
      $("#az-vide").hidden = total > 0;
    };
  };
  PAGES.apropos = function () {
    return '<div class="fil"><a href="#/">Accueil</a> › À propos</div><div class="lecon intro-prof"><h1>À propos de l’« Encyclopédie de l’histoire du Congo »</h1>' +
      "<p>Cette application raconte l'histoire de la République démocratique du Congo, des origines de l'humanité jusqu'au " + MISE_A_JOUR + ", avec la fierté d'un enfant du pays et la rigueur d'un historien. Elle s'adresse aux élèves du primaire comme aux étudiants, aux familles de la diaspora et à toute personne curieuse dans le monde.</p>" +
      "<h3>Notre méthode</h3><ul class=\"puces\"><li>Chaque histoire indique ses <b>sources</b> (ouvrages, articles scientifiques, rapports officiels).</li><li>Les <b>chiffres discutés</b> (victimes, dates anciennes) sont présentés comme des estimations, avec le débat des historiens.</li><li>Chaque histoire existe en <b>deux niveaux</b> : un récit complet et une version « Pour les enfants » (bouton 🧒).</li><li>Les <b>cartes</b> utilisent le contour officiel de la RDC (Natural Earth, domaine public) ; les positions historiques sont approximatives.</li><li>Les liens <b>vidéo et images</b> ouvrent des recherches à jour sur YouTube et Wikimedia Commons ; vérifiez toujours qui a produit une vidéo.</li>" +
      "<li>Les <b>illustrations dessinées</b> (statues, masques, animaux, batailles…) sont originales. Quand l'appareil est connecté, l'application affiche aussi la <b>photo réelle</b> de l'article Wikipédia correspondant, tirée de Wikimedia Commons, avec un lien vers son auteur et sa licence. Sans connexion, l'illustration reste affichée.</li>" +
      "<li>Les <b>personnes condamnées</b> sont présentées d'après les décisions de justice publiques (CPI, juridictions congolaises) ; une condamnation par défaut peut être rejugée, et toute personne reste présumée innocente pour les faits non jugés.</li></ul>" +
      "<h3>Un nom, trois visages</h3><ul class=\"puces\"><li><b>Encyclopédie de l'histoire du Congo</b> : le nom officiel. Une base de savoir complète, où chaque fait est daté et sourcé.</li><li><b>L'Atlas</b> : la rubrique qui réunit toutes les cartes (époques, royaumes, découpages, massacres documentés, Wazalendo, richesses, tourisme).</li><li><b>« Congo, mon histoire »</b> : la devise de l'encyclopédie et le nom de sa version pour les enfants (bouton 🧒).</li></ul>" +
      "<h3>La charte de l'encyclopédie</h3><ul class=\"puces\"><li><b>Les faits d'abord</b> : dates, lieux, chiffres et citations sont neutres et vérifiables, avec leurs sources.</li><li><b>Le regard du professeur ensuite</b> : la fierté congolaise, les leçons et les jugements s'expriment dans les encadrés « Le mot du professeur » et « Pourquoi c'est important pour nous », séparés des faits.</li><li><b>On juge des actes, jamais un peuple entier</b> : les responsabilités sont celles de gouvernements, d'armées et de personnes nommées, d'après des rapports et des décisions de justice.</li><li><b>Ce qui n'est pas prouvé est dit</b> : une accusation non démontrée est signalée comme telle, un chiffre discuté est donné comme une estimation.</li><li><b>On corrige</b> : toute erreur signalée et vérifiée est corrigée à l'édition suivante.</li></ul>" +
      "<h3>Les éditions</h3><p><b>" + EDITION + "</b> (première édition), contenu arrêté au <b>" + MISE_A_JOUR + "</b>. L'encyclopédie sera revue chaque année : nouvelles histoires, nouveaux villages, chiffres mis à jour. La date de chaque édition figure en bas de chaque page.</p>" +
      "<h3>Relecture</h3><p>Pour mériter son nom, l'encyclopédie a besoin d'une relecture humaine : des historiennes et historiens congolais pour le contenu, des locuteurs natifs pour le lingala, le swahili, le tshiluba, le kikongo, le kinyarwanda, le kirundi et le luganda. Leurs noms seront cités dans les éditions suivantes.</p>" +
      "<h3>Comment citer l'encyclopédie</h3><p>Chaque page se termine par un encadré « Comment citer cette page ». Modèle : « Titre de la page », dans <i>" + NOM_APP + "</i> (République démocratique du Congo), " + EDITION + ", mise à jour le " + MISE_A_JOUR + ", consulté le (date).</p>" +
      "<h3>Une œuvre vivante</h3><p>L'histoire du Congo est immense : des milliers de villages, de chefferies et de quartiers ont chacun leur histoire. Cette application est construite pour grandir : chaque nouvelle histoire, chaque nouveau village, chaque nouvelle personnalité peut être ajoutée dans les fichiers de données (<code>js/data-*.js</code>) et apparaît automatiquement dans la frise, la carte, la recherche et le quiz.</p>" +
      "<h3>Utilisation</h3><p>L'application fonctionne sans connexion une fois ouverte (sauf les liens externes) et peut être imprimée ou enregistrée en PDF page par page. Dernière mise à jour du contenu : <b>" + MISE_A_JOUR + "</b>.</p></div>";
  };
  /* ================================================================
     GRANDS DOSSIERS : guerres mondiales, puissance régionale, Kivu
     ================================================================ */
  PAGES.dossiers = function () {
    return '<div class="fil"><a href="#/">Accueil</a> › Grands dossiers</div>' +
      bandeau("#3B5B7A", "🗂️", "Enquêtes d'historien, sources à l'appui", "Les grands dossiers de l'histoire du Congo", "Quand un sujet est trop grand pour une seule page, le professeur ouvre un dossier : les faits, les chiffres, les héros, les responsabilités, les cartes et toutes les références.", "") +
      '<section class="bloc"><div class="grille large">' + W.DOSSIERS.map(carteDossier).join("") + cartesRubriques() + "</div></section>";
  };
  var PLUS_DOSSIER = { banyamulenge: ["nationalite", "victimes", "mapping", "wazalendo"], resistance: ["wazalendo", "mapping", "accords"], kivu: ["mapping", "victimes", "accords", "wazalendo", "preuves"] };
  PAGES.dossier = function (id) {
    var d = DOS[id]; if (!d) return introuvable();
    var evs = d.evts.map(function (k) { return EVT[k]; }).filter(Boolean).sort(function (a, b) { return a.annee - b.annee; });
    var pers = d.pers.map(function (k) { return PERS[k]; }).filter(Boolean);
    var pts = [];
    evs.forEach(function (e) { (W.GEO.lieux[e.id] || []).slice(0, 1).forEach(function (l) { pts.push({ lat: l[0], lon: l[1], label: l[2], href: "#/evenement/" + e.id, color: ERA[e.epoque].couleur }); }); });
    var autres = W.DOSSIERS.filter(function (x) { return x.id !== id; });
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/dossiers">Grands dossiers</a> › ' + esc(d.titre) + "</div>" +
      bandeau(d.couleur, d.icone, "Grand dossier · " + evs.length + " chapitres · " + d.refs.length + " références principales", d.titre, d.accroche, (evs[0] ? '<a class="btn btn-jaune" href="#/evenement/' + evs[0].id + '">📖 Lire le premier chapitre</a>' : "") + actionsStd()) +
      '<div class="article" style="--c:' + d.couleur + '" data-lecture><div>' +
      '<div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur</h3>' + d.intro.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(d.enfants) + "</p></div>" +
      tuiles(d.chiffres, d.couleur) +
      (d.sections || []).map(function (s) { return '<div class="encadre saviez"><h3>' + esc(s.titre) + "</h3><p>" + esc(s.texte) + "</p></div>"; }).join("") +
      (PLUS_DOSSIER[id] ? '<div class="encadre pourquoi"><h3>📂 Les preuves et les pages détaillées</h3><div class="chips">' + PLUS_DOSSIER[id].map(lien).filter(Boolean).map(function (l) { return '<a class="chip" href="' + l.href + '">' + l.icone + " " + esc(l.titre) + "</a>"; }).join("") + "</div></div>" : "") +
      '<h2 style="margin-top:28px">📜 La chronologie du dossier</h2><div class="chrono">' + evs.map(function (e) { return '<div class="item" style="--c:' + ERA[e.epoque].couleur + '">' + carteEvt(e) + "</div>"; }).join("") + "</div>" +
      (pers.length ? '<h2 style="margin-top:28px">👥 Les acteurs</h2><div class="grille">' + pers.map(cartePers).join("") + "</div>" : "") +
      listeSources(d.refs) + "</div>" +
      '<aside class="cote">' + figure(d.illus, "", d.titre, "", d.icone) +
      "<div>" + blocCarte({ points: pts, id: "carte-d", sansEtiquettes: pts.length > 10 }, "📍 Les lieux du dossier — touchez un point pour ouvrir le chapitre.") + "</div>" +
      allerPlusLoin(d.yt, d.titre) +
      '<div class="encadre"><h3>🗂️ Les autres dossiers</h3><div class="chips">' + autres.map(function (x) { return '<a class="chip" href="#/dossier/' + x.id + '">' + x.icone + " " + esc(x.titre) + "</a>"; }).join("") + "</div></div></aside></div>";
  };
  PAGES.dossier.apres = function () { activerCarte($("#carte-d")); };

  /* ================================================================
     LES PRÉSIDENTS : le bien et le mal faits à la nation
     ================================================================ */
  var PRES = {}; (W.PRESIDENTS || []).forEach(function (p) { PRES[p.id] = p; });
  function cartePresident(p) {
    return '<a class="carte-ui carte-photo pres fade-in" style="--c:' + p.couleur + '" href="#/president/' + p.id + '">' + figure("pres-" + p.id, p.wiki, "", "mini") +
      '<div class="date">🏛️ ' + esc(p.mandat) + (p.enCours ? ' · <span class="badge">Mandat en cours</span>' : "") + '</div><h3>' + esc(p.nom) + '</h3><p>' + esc(p.titre) + '</p><div class="bilan-mini"><span class="pos">✅ ' + p.positif.length + ' pour la nation</span><span class="neg">❌ ' + p.negatif.length + " torts</span></div></a>";
  }
  function frisePresidents(actif) {
    var t0 = 1960, t1 = 2027;
    return '<div class="mandats">' + W.PRESIDENTS.map(function (p) {
      return '<a href="#/president/' + p.id + '" class="' + (p.id === actif ? "on" : "") + '" style="--c:' + p.couleur + ";flex:" + ((p.fin - p.debut) / (t1 - t0) * 100).toFixed(2) + ' 1 0" title="' + esc(p.nom + " · " + p.mandat) + '">' + esc(p.initiales) + "</a>";
    }).join("") + '</div><div class="mandats-ech"><span>1960</span><span>1980</span><span>2000</span><span>2026</span></div>';
  }
  function carteRubrique(href, ill, c, ico, sur, titre, texte) {
    return '<a class="carte-ui carte-photo fade-in" style="--c:' + c + '" href="' + href + '">' + figure(ill, "", "", "mini") + '<div class="date">' + ico + " " + sur + "</div><h3>" + esc(titre) + "</h3><p>" + esc(texte) + "</p></a>";
  }
  function cartesRubriques() {
    if (!W.PRESIDENTS) return "";
    return carteRubrique("#/presidents", "presidents", "#0b3d91", "🏛️", "Rubrique · " + W.PRESIDENTS.length + " présidents", "Les présidents : le bien et le mal qu'ils ont fait au pays", "Kasa-Vubu, Mobutu, Laurent-Désiré Kabila, Joseph Kabila, Félix Tshisekedi : réalisations et fautes, faits datés et sources à l'appui.") +
      carteRubrique("#/agressions", "resistance", "#7f0000", "🛡️", "Rubrique · " + W.AGRESSIONS.length + " agresseurs", "Ceux qui ont fait du mal au Congo", "Négriers, Léopold II, colonisation, guerre froide, mercenaires, armées voisines : les faits, les preuves, les jugements — et les pays amis.") +
      (W.MAPPING ? carteRubrique("#/mapping", "mapping", "#263238", "🕯️", "Rubrique · " + W.MAPPING.sites.length + " massacres sur la carte", "Le rapport Mapping de l'ONU (1993-2003)", "617 crimes graves : villages, territoires, chiffres, forces mises en cause, ce qui a été fait et ce qu'il reste à faire.") : "") +
      (W.ACCORDS ? carteRubrique("#/accords", "accords", "#0D47A1", "🕊️", "Rubrique · " + W.ACCORDS.length + " négociations", "Les accords de paix : promis, signés… et trahis", "De la Table ronde de 1960 à Washington et Doha (2025) : chaque accord en mots simples, ses forces, ses faiblesses et qui n'a pas tenu parole.") : "") +
      (W.WAZALENDO ? carteRubrique("#/wazalendo", "resistance", "#1B5E20", "✊", "Rubrique · " + W.WAZALENDO.zones.length + " territoires", "Les Wazalendo : pourquoi des jeunes ont pris les armes", "Une génération d'orphelins de la guerre : la carte des groupes, leurs chefs, les morts de chaque territoire et les déclarations des dirigeants.") : "") +
      (W.NATIONALITE ? carteRubrique("#/nationalite", "hautsplateaux", "#4E342E", "📜", "Documents officiels à télécharger", "Les lois de nationalité de 1972, 1981 et 2004", "Les articles exacts : la nationalité donnée en 1972, l'article 15 annulé en 1981, la règle de 2004 et de la Constitution.") : "") +
      (W.PREUVES ? carteRubrique("#/preuves", "accords", "#37474F", "🔎", "Rubrique · ONU, jugements, rapports", "La bibliothèque des preuves", "Les rapports des experts de l'ONU depuis 2001, les résolutions du Conseil de sécurité, les rapports annuels des droits de l'homme et les déclarations en vidéo.") : "") +
      (W.CONSTITUTIONS ? carteRubrique("#/constitutions", "accords", "#0b3d91", "📜", "Rubrique · " + W.CONSTITUTIONS.textes.length + " textes à télécharger", "Les constitutions du Congo, de 1908 à aujourd'hui", "Qui les a écrites, ce qu'elles ont changé, la critique du professeur de droit constitutionnel et le débat sur les « pièges » de la Constitution de 2006.") : "") +
      (W.COMPLICITE ? carteRubrique("#/communaute-internationale", "resistance", "#4A148C", "🌍", "Rubrique · ONU, UE, pape François", "La communauté internationale face au Congo", "Le pillage prouvé par l'ONU, les résolutions non appliquées, l'aide aux pays mis en cause et le discours du pape : « Ôtez vos mains de l'Afrique ! »") : "") +
      (TER.unites.length ? carteRubrique("#/explorer", "fleuve", "#007FFF", "🧭", "Rubrique · 26 provinces, 145 territoires", "Explorer la RDC, de la province jusqu'à la rue", "Touchez une province, puis un territoire ou une ville : villages, communes, quartiers, et les avenues sur la carte du monde.") : "") +
      (W.PEUPLES ? carteRubrique("#/peuples", "harpe", "#6A1B9A", "🗣️", "Rubrique · " + W.PEUPLES.length + " peuples, " + TER.langues.length + " langues", "Les peuples du Congo et leurs langues", "Qui vit où, qui parle quoi : la carte, les berceaux, les quatre langues nationales et l'unité dans la diversité.") : "") +
      (W.CULTURE ? carteRubrique("#/culture", "rumba", "#6A1B9A", "🎭", "Rubrique · des royaumes à 2026", "Culture et sports : l'autre grande histoire du Congo", "Masques des rois, rumba, peinture, romans, Léopards, Mazembe, Mutombo, Kuminga : un peuple créateur, époque par époque.") : "") +
      (W.MUSIQUE ? carteRubrique("#/musique", "harpe", "#AD1457", "🎶", "Rubrique · " + W.MUSIQUE.periodes.length + " grandes époques", "L'histoire de la musique congolaise", "Des tambours et des harpes des royaumes à Wendo, Franco, Tabu Ley, Papa Wemba, au ndombolo et à la rumba patrimoine de l'humanité.") : "") +
      (W.PRESSE ? carteRubrique("#/presse", "musee", "#37474F", "📰", "Rubrique · " + W.PRESSE.periodes.length + " grandes époques", "L'histoire de la presse congolaise", "Des tambours parleurs à Radio Okapi : La Voix du Congolais, Elima, Le Potentiel, les journalistes assassinés et les grandes plumes du pays.") : "") +
      (W.EDUCATION ? carteRubrique("#/education", "lukasa", "#1565C0", "🎓", "Rubrique · des initiations à la gratuité", "L'histoire de l'éducation au Congo", "Les écoles du roi Afonso Iᵉʳ (1516), l'école des missions, Lovanium (1954), l'Examen d'État (1967) et la gratuité du primaire (2019).") : "") +
      (W.SANTE ? carteRubrique("#/sante", "nkisi", "#00695C", "🩺", "Rubrique · des guérisseurs aux vaccins", "L'histoire de la santé au Congo", "Les nganga, la maladie du sommeil, Ebola découvert à Yambuku, le Pr Muyembe, le Dr Mukwege, le paludisme et la mpox.") : "") +
      (W.PARTIS ? carteRubrique("#/partis", "palais", "#4A148C", "🗳️", "Rubrique · des royaumes à 2026", "L'histoire des partis politiques", "Conseils des rois, ABAKO, MNC, MPR parti-État, UDPS, multipartisme de 1990, PPRD, Union sacrée et FRN : qui a fait quoi, sources à l'appui.") : "") +
      (W.ECONOMIE ? carteRubrique("#/economie", "croisette", "#7B5800", "💰", "Rubrique · des royaumes à 2026", "L'histoire de l'économie du Congo", "Nzimbu, croisettes de cuivre, caoutchouc rouge, Gécamines, zaïre, hyperinflation, dette effacée, cobalt : qui a profité de nos richesses ?") : "");
  }
  PAGES.presidents = function () {
    return '<div class="fil"><a href="#/">Accueil</a> › Présidents</div>' +
      bandeau("#0b3d91", "🏛️", "1960 – 2026 · cinq chefs de l'État", "Les présidents du Congo : ce qu'ils ont fait pour la nation, et contre elle", "Touchez un portrait : faits datés et sources à l'appui, vous verrez le bien que chaque président a fait à la patrie, le tort qu'il lui a causé, et le jugement du professeur.", '<a class="btn btn-jaune" href="#/partis">🗳️ L\'histoire des partis politiques</a>' + actionsStd()) +
      '<div data-lecture><div class="encadre professeur intro-prof"><h3>🎓 Comment juger un président ?</h3><p>L\'historien ne demande pas si un président était de sa province, de sa tribu ou de son parti. Il pose quatre questions. A-t-il protégé la vie des Congolais ? A-t-il défendu la souveraineté et l\'unité du pays ? A-t-il respecté la Constitution et les libertés ? A-t-il servi le bien commun plutôt que lui-même et ses proches ?</p><p>Chaque président a fait du bien et du mal. Le professeur présente les deux, avec les dates et les sources, puis donne son jugement. À vous de réfléchir et de vous faire votre propre opinion.</p></div>' +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>Depuis l\'indépendance, en 1960, le Congo a eu cinq présidents. Chacun a fait de bonnes choses pour le pays, et aussi des erreurs ou des choses graves. Touche le portrait d\'un président pour tout savoir.</p></div></div>' +
      '<h2 style="margin-top:26px">🕰️ Les mandats sur la ligne du temps</h2>' + frisePresidents() +
      '<section class="bloc"><div class="grille pres-grille">' + W.PRESIDENTS.map(cartePresident).join("") + "</div></section>" +
      '<div class="encadre saviez"><h3>💡 Et Patrice Lumumba ?</h3><p>Lumumba n\'a jamais été président : il était le premier Premier ministre du Congo (juin – septembre 1960), c\'est-à-dire le chef du gouvernement, tandis que Joseph Kasa-Vubu était le chef de l\'État. <a href="#/personnage/lumumba">Lire son histoire →</a></p></div>';
  };
  PAGES.president = function (id) {
    var p = PRES[id]; if (!p) return introuvable();
    var i = W.PRESIDENTS.indexOf(p), prec = W.PRESIDENTS[i - 1], suiv = W.PRESIDENTS[i + 1];
    var evs = p.evts.map(function (k) { return EVT[k]; }).filter(Boolean).sort(function (a, b) { return a.annee - b.annee; });
    function liste(l) { return "<ul>" + l.map(function (x) { return "<li><b>" + esc(x[0]) + "</b>" + esc(x[1]) + "</li>"; }).join("") + "</ul>"; }
    var pe = PERS[p.pers];
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/presidents">Présidents</a> › ' + esc(p.nom) + "</div>" +
      bandeau(p.couleur, "🏛️", "Président de la République · " + esc(p.mandat) + (p.enCours ? " · bilan provisoire" : ""), p.nom, p.titre, actionsStd()) +
      frisePresidents(id) +
      '<div class="article" style="--c:' + p.couleur + '" data-lecture><div>' +
      '<p class="accroche-evt">' + esc(p.resume) + "</p>" +
      '<div class="encadre professeur"><h3>📜 Le contexte</h3><p>' + esc(p.contexte) + "</p></div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(p.enfants) + "</p></div>" +
      tuiles(p.chiffres, p.couleur) +
      '<div class="bilan"><div class="col pos"><h3>✅ Ce qu\'il a fait pour la nation</h3>' + liste(p.positif) + '</div><div class="col neg"><h3>❌ Ce qui a fait du tort au pays</h3>' + liste(p.negatif) + "</div></div>" +
      '<div class="encadre debat"><h3>⚖️ Le jugement du professeur</h3><p>' + esc(p.verdict) + "</p></div>" +
      (p.questions ? '<section class="questions-pres" id="questions-pres"><h2 style="margin-top:28px">' + esc(p.questions.titre) + '</h2><div class="encadre professeur"><p>' + esc(p.questions.intro) + '</p></div><div class="bilan"><div class="col pos"><h3>📄 Ce qui est prouvé par des documents</h3>' + liste(p.questions.prouve.map(function (x) { return [x[0], x[1]]; })) + '</div><div class="col neg"><h3>❔ Ce qui est affirmé sans preuve</h3>' + liste(p.questions.allegue.map(function (x) { return [x[0], x[1]]; })) + '</div></div><div class="encadre debat"><h3>⚖️ Ce que le professeur en conclut</h3><p>' + esc(p.questions.conclusion) + "</p></div>" + sourcesCourtes(p.questions.refs) + "</section>" : "") +
      (evs.length ? '<h2 style="margin-top:28px">📖 Les grandes histoires de son époque</h2><div class="chrono">' + evs.map(function (e) { return '<div class="item" style="--c:' + ERA[e.epoque].couleur + '">' + carteEvt(e) + "</div>"; }).join("") + "</div>" : "") +
      listeSources(p.refs) +
      '<div class="navpages">' + (prec ? '<a class="btn btn-ligne" href="#/president/' + prec.id + '">← ' + esc(prec.nom) + "</a>" : "<span></span>") + (suiv ? '<a class="btn btn-ligne" href="#/president/' + suiv.id + '">' + esc(suiv.nom) + " →</a>" : "") + "</div></div>" +
      '<aside class="cote">' + figure("pres-" + p.id, p.wiki, p.nom + " · " + p.mandat, "pres-fig") +
      (pe ? '<div class="encadre"><h3>👤 Sa biographie</h3><div class="chips"><a class="chip" href="#/personnage/' + pe.id + '">' + pe.emoji + " " + esc(pe.nom) + "</a></div></div>" : "") +
      '<div class="encadre"><h3>🏛️ Les autres présidents</h3><div class="chips">' + W.PRESIDENTS.filter(function (x) { return x.id !== id; }).map(function (x) { return '<a class="chip" href="#/president/' + x.id + '">' + esc(x.nom) + " · " + esc(x.mandat) + "</a>"; }).join("") + "</div></div>" +
      allerPlusLoin(p.nom + " bilan président Congo histoire", p.nom) + "</aside></div>";
  };

  /* ================================================================
     LES AGRESSIONS SUBIES PAR LE CONGO
     ================================================================ */
  PAGES.agressions = function () {
    var ag = W.AGRESSIONS || [];
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/dossiers">Grands dossiers</a> › Agressions</div>' +
      bandeau("#7f0000", "🛡️", "Mémoire et justice · du XVIᵉ siècle à 2026", "Ceux qui ont fait du mal au Congo", "Négriers, colonisateurs, ingérences de la guerre froide, mercenaires, armées voisines : qui a agressé le peuple congolais, quand, avec quelles preuves ? Et qui l'a aidé ?", actionsStd()) +
      '<div class="article" style="--c:#7f0000" data-lecture><div>' +
      '<div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur</h3><p>Chers élèves, un peuple qui ne connaît pas ceux qui l\'ont blessé risque d\'être blessé encore. Voici, faits et preuves à l\'appui, les principales agressions subies par le Congo depuis cinq siècles : la traite des esclaves, le régime de Léopold II, la colonisation belge, les ingérences de la guerre froide, les mercenaires, puis les invasions et les rébellions soutenues par des pays voisins depuis 1996.</p><p>Le professeur pose trois règles. Un : ce sont des gouvernements, des armées, des marchands et des chefs de guerre qui ont fait du mal au Congo, jamais des peuples entiers ; les Rwandais, les Ougandais, les Burundais, les Belges ou les Portugais d\'aujourd\'hui ne sont pas coupables des crimes de leurs dirigeants. Deux : on n\'accuse qu\'avec des preuves — jugements, rapports de l\'ONU, archives. Trois : la haine est l\'arme de ceux qui veulent la guerre ; la vérité, la justice et la mémoire sont les armes de ceux qui veulent la paix.</p></div>' +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>Dans son histoire, le Congo a été attaqué et pillé plusieurs fois : par des marchands d\'esclaves, par des colonisateurs, puis par les armées de pays voisins. Mais d\'autres pays l\'ont aidé. Il ne faut jamais détester un peuple : il faut connaître la vérité et réclamer la justice.</p></div>' +
      tuiles([["≈ 5,7 millions", "captifs embarqués d'Afrique centrale de l'Ouest (traite atlantique)"], ["325 millions $", "de réparations dues par l'Ouganda (CIJ, 2022)"], ["617", "incidents graves recensés de 1993 à 2003 (rapport Mapping de l'ONU)"], ["3 000 à 4 000", "soldats rwandais au Congo en 2024, selon les experts de l'ONU"]], "#7f0000") +
      '<div class="chips sous-nav">' + ag.map(function (a) { return '<button class="chip" data-action="aller" data-cible="#ag-' + a.id + '">' + a.icone + " " + esc(a.nom) + "</button>"; }).join("") + '<button class="chip" data-action="aller" data-cible="#ag-bilans">🔥 Les bilans des morts</button></div>' +
      ag.map(function (a) {
        var ls = a.evts.map(lien).filter(Boolean);
        return '<section class="agresseur" id="ag-' + a.id + '" style="--c:' + a.couleur + '"><header><span class="ico">' + a.icone + "</span><div><small>" + esc(a.periode) + "</small><h2>" + esc(a.nom) + '</h2></div></header><p class="accroche-evt">' + esc(a.resume) + '</p><ul class="faits">' +
          a.faits.map(function (f) { return "<li><b>" + esc(f[0]) + "</b>" + esc(f[1]) + "</li>"; }).join("") + '</ul><div class="encadre saviez"><h3>⚖️ Reconnaissance et justice</h3><p>' + esc(a.reconnu) + "</p></div>" +
          (ls.length ? '<div class="chips">' + ls.map(function (l) { return '<a class="chip" href="' + l.href + '">' + l.icone + " " + esc(l.titre) + "</a>"; }).join("") + "</div>" : "") + sourcesCourtes(a.refs) + "</section>";
      }).join("") +
      blocBilans("ag-bilans") +
      '<h2 style="margin-top:30px">🤝 Ceux qui ont aidé le Congo</h2><div class="grille">' + W.ALLIES.map(function (x) { return '<div class="carte-ui allie"><div class="pastille">' + x[0] + "</div><h3>" + esc(x[1]) + "</h3><p>" + esc(x[2]) + "</p></div>"; }).join("") + "</div>" +
      '<div class="encadre pourquoi"><h3>⚠️ Et les complices congolais ?</h3><p>Chaque agression a trouvé des complices à l\'intérieur : chefs qui vendaient des captifs, collaborateurs du régime colonial, politiciens et officiers qui ont servi des armées étrangères ou pillé leur propre pays. Les juges ont commencé à les nommer. <a href="#/evenement/justice-trahison">Lire « Trahisons et justice » →</a></p></div></div>' +
      '<aside class="cote">' + figure("resistance", "", "Défendre la patrie, protéger le peuple", "", "🛡️") +
      '<div class="encadre"><h3>🗂️ Pour aller plus loin</h3><div class="chips"><a class="chip" href="#/dossier/kivu">🔥 Le Kivu : 30 ans de guerres</a><a class="chip" href="#/dossier/resistance">✊ La résistance du peuple congolais</a><a class="chip" href="#/dossier/banyamulenge">⛰️ Les Banyamulenge</a><a class="chip" href="#/presidents">🏛️ Le bilan des présidents</a></div></div>' +
      allerPlusLoin("agressions contre le Congo histoire Rwanda Ouganda Léopold II documentaire", "histoire de la RDC") + "</aside></div>";
  };

  /* ================================================================
     PREUVES OFFICIELLES PAR ANNÉE (encadré automatique)
     ================================================================ */
  function lienHRW(a) { return "https://www.hrw.org/world-report/" + a + "/country-chapters/democratic-republic-congo"; }
  function preuvesAnnee(annee) {
    var P = W.PREUVES; if (!P || !annee || annee < 1999) return "";
    var a = Math.floor(annee);
    var goe = P.goe.filter(function (r) { return r.annee === a || r.annee === a + 1; }).slice(0, 4);
    var res = P.resolutions.filter(function (r) { return Math.abs(r.annee - a) <= 1; });
    var hrw = P.hrwAns.indexOf(a + 1) >= 0 ? a + 1 : 0;
    if (!goe.length && !res.length && !hrw) return "";
    return '<div class="encadre preuves"><h3>🔎 Vérifiez vous-même : les documents officiels de cette période</h3><ul class="puces">' +
      goe.map(function (r) { return '<li><a href="' + r.url + '" target="_blank" rel="noopener">Groupe d\'experts de l\'ONU, ' + esc(r.sym) + " ↗</a> — " + esc(r.titre) + "</li>"; }).join("") +
      res.map(function (r) { return '<li><a href="' + r.url + '" target="_blank" rel="noopener">Conseil de sécurité, ' + esc(r.nom) + " ↗</a> — " + esc(r.titre) + "</li>"; }).join("") +
      (hrw ? '<li><a href="' + lienHRW(hrw) + '" target="_blank" rel="noopener">Human Rights Watch, rapport mondial ' + hrw + " ↗</a> — l'année " + (hrw - 1) + " en RDC</li>" : "") +
      '</ul><p style="font-size:.85rem;margin:0"><a href="#/preuves">📂 Toute la bibliothèque des preuves →</a></p></div>';
  }

  /* ================================================================
     LE RAPPORT MAPPING (1993-2003)
     ================================================================ */
  function sommeN(l) { return l.reduce(function (s, x) { return s + (x.n || 0); }, 0); }
  function nf(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  PAGES.mapping = function (_, q) {
    var M = W.MAPPING; if (!M) return introuvable();
    var per = +q.p || 0, PER = {}; M.periodes.forEach(function (p) { PER[p.id] = p; });
    var total = sommeN(M.sites);
    var provs = unique(M.sites.map(function (s) { return s.prov; }));
    function sigles(t) { return esc(t).replace(/(AFDL|APR|FRD|FAB|UPDF|FAZ|FAC|ANC|ALC|RCD-N|APC|UPC|FNI|FRPI|ADF\/NALU|JUFERI|MIBA)/g, function (m) { return '<abbr title="' + esc(M.sigles[m] || "") + '">' + m + "</abbr>"; }); }
    function carteSiteM(s) {
      var p = PER[s.p], ev = lien(s.id);
      return '<article class="massacre" id="mp-' + s.id + '" style="--c:' + p.couleur + '"><header><span class="date">' + esc(s.date) + '</span><b class="bilan-m">' + esc(s.vict) + "</b></header>" +
        "<h3>" + esc(s.villages) + "</h3><p class=\"loc\">📍 Territoire : <b>" + esc(s.terr) + "</b> · Province : <b>" + esc(s.prov) + "</b></p>" +
        "<p><b>Auteurs selon le rapport :</b> " + sigles(s.auteurs) + "<br><b>Victimes :</b> " + esc(s.cibles) + "</p><p>" + esc(s.txt) + "</p>" +
        '<div class="chips"><a class="chip carte-chip" href="' + lienCarte(s.c[0], s.c[1], s.villages.split(/[,;(]/)[0]) + '">🗺️ Voir le lieu sur la carte</a>' +
        (ev ? '<a class="chip" href="' + ev.href + '">📖 ' + esc(ev.titre) + "</a>" : "") +
        '<a class="chip" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + enc(s.villages.split(/[,;(]/)[0] + " " + s.date.slice(-4) + " massacre RDC") + '">▶️ Témoignages en vidéo ↗</a></div></article>';
    }
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/dossiers">Grands dossiers</a> › Rapport Mapping</div>' +
      bandeau("#263238", "🕯️", "Rapport de l'ONU · mars 1993 – juin 2003", "Le Rapport Mapping : dix ans de crimes, la vérité écrite", "617 crimes graves, des villages, des dates, des chiffres : l'ONU a écrit ce que le Congo a souffert. Voici ce rapport expliqué simplement, avec la carte des massacres, les forces mises en cause, ce qui a été fait et ce qu'il reste à faire.",
        '<button class="btn btn-jaune" data-action="aller" data-cible="#mp-carte">🗺️ La carte des massacres</button><a class="btn btn-blanc" target="_blank" rel="noopener" href="' + W.REFERENCES_LIENS.mapping_fr + '">📕 Lire le rapport officiel ↗</a>' + actionsStd()) +
      tuiles([["617", "crimes graves (« incidents ») décrits par l'ONU"], ["10 ans", "de mars 1993 à juin 2003"], ["1 280+", "témoins rencontrés sur le terrain"], ["1 500+", "documents analysés"], ["2 sources", "indépendantes au minimum pour chaque crime retenu"], [nf(total) + "+", "morts au minimum dans les " + M.sites.length + " massacres présentés ici"]], "#263238") +
      '<div data-lecture><section class="bloc article"><div><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur : qu\'est-ce que le rapport Mapping ?</h3>' +
      "<p>Fin 2005, des Casques bleus découvrent trois fosses communes au Nord-Kivu. L'ONU décide alors de faire l'inventaire des crimes les plus graves commis au Congo entre mars 1993 et juin 2003. Une équipe du Haut-Commissariat aux droits de l'homme travaille en 2008 et 2009 dans toutes les provinces. Le rapport est publié le 1er octobre 2010 par la Haut-Commissaire Navanethem Pillay.</p>" +
      "<p>« Mapping » veut dire « cartographie » : le rapport dresse la carte de 617 crimes graves. Chacun est confirmé par au moins deux sources indépendantes. Selon le rapport, la grande majorité de ces faits peuvent être qualifiés de crimes de guerre, beaucoup de crimes contre l'humanité, et certaines attaques contre les réfugiés hutu pourraient, si un tribunal le confirmait, constituer des crimes de génocide.</p>" +
      "<p>Retenez bien ceci : le rapport n'est pas un jugement. Il ne publie aucun nom de suspect, et une liste confidentielle est gardée à l'ONU. Il désigne des armées et des groupes armés, et demande que des juges fassent le reste. Depuis 2010, cette justice attend toujours. C'est pourquoi chaque Congolais doit connaître ce rapport.</p></div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>Entre 1993 et 2003, des soldats venus de pays voisins, des rebelles et même des soldats de notre propre pays ont fait beaucoup de mal à des familles innocentes, congolaises et réfugiées. L\'ONU a écrit un grand livre pour que personne n\'oublie. On ne se venge pas d\'un peuple : on demande justice contre ceux qui ont commis ces crimes.</p></div></div>' +
      '<aside class="cote">' + figure("mapping", "", "La carte du rapport Mapping : chaque point est un massacre documenté") + "</aside></section>" +
      '<section class="bloc"><h2>🗓️ Les quatre périodes du rapport</h2><div class="grille">' + M.periodes.map(function (p) {
        var l = M.sites.filter(function (s) { return s.p === p.id; });
        return '<a class="carte-ui" style="--c:' + p.couleur + '" href="#/mapping?p=' + p.id + '"><div class="date">Période ' + p.id + " · " + esc(p.nom) + "</div><h3>" + esc(p.titre) + "</h3><p>" + esc(p.texte) + '</p><p class="date">' + l.length + " massacres présentés · au moins " + nf(sommeN(l)) + " morts</p></a>";
      }).join("") + "</div></section>" +
      '<section class="bloc" id="mp-carte"><div class="titre-bloc"><div><h2>🗺️ La carte des massacres</h2><p>Chaque point est un massacre documenté ; plus le point est grand, plus il y a eu de morts. Touchez un point pour lire ce qui s\'est passé.</p></div></div>' +
      '<div class="chips"><a class="chip' + (per ? "" : " on") + '" href="#/mapping">Toutes les périodes</a>' + M.periodes.map(function (p) { return '<a class="chip' + (per === p.id ? " on" : "") + '" style="--c:' + p.couleur + '" href="#/mapping?p=' + p.id + '"><span class="pastille-coul" style="--c:' + p.couleur + '"></span>' + esc(p.nom) + "</a>"; }).join("") + '</div><div id="mp-zone" style="margin-top:12px"></div></section>' +
      '<section class="bloc"><h2>📋 Le registre des massacres, province par province</h2><p>Villages, territoires, dates, nombre de victimes et forces mises en cause, tels qu\'ils figurent dans le rapport officiel. Les chiffres sont des minimums : beaucoup de corps n\'ont jamais été retrouvés.</p>' +
      '<div class="table-wrap"><table class="tableau"><thead><tr><th>Province</th><th>Massacres présentés</th><th>Morts au minimum</th></tr></thead><tbody>' + provs.map(function (pr) { var l = M.sites.filter(function (s) { return s.prov === pr; }); return "<tr><td>" + esc(pr) + "</td><td>" + l.length + "</td><td>" + nf(sommeN(l)) + "</td></tr>"; }).join("") + "<tr><th>Total</th><th>" + M.sites.length + "</th><th>" + nf(total) + "</th></tr></tbody></table></div>" +
      provs.map(function (pr) { var l = M.sites.filter(function (s) { return s.prov === pr && (!per || s.p === per); }); return l.length ? '<h3 class="prov-titre">📍 ' + esc(pr) + "</h3>" + l.map(carteSiteM).join("") : ""; }).join("") + "</section>" +
      blocVictimes() +
      '<section class="bloc"><h2>⚔️ Les forces mises en cause et leurs chefs</h2><div class="encadre debat"><p>Le rapport ne désigne pas de coupables individuels : il cite des armées et des groupes. Les personnalités ci-dessous sont les dirigeants de ces forces à l\'époque, ou des personnes nommées par le rapport ou jugées par un tribunal. Diriger une armée n\'est pas une preuve de culpabilité personnelle : seule une décision de justice l\'établit.</p></div>' +
      M.forces.map(function (f) {
        return '<div class="agresseur" style="--c:' + f.couleur + '"><div class="agresseur-tete"><span class="ico">' + f.drapeau + "</span><div><h3>" + esc(f.nom) + '</h3><p class="date">' + esc(f.sigle) + "</p></div></div><p>" + esc(f.faits) + '</p><div class="grille">' +
          f.chefs.map(function (c) { return '<div class="carte-ui perso-m">' + (c[1] ? figure("", c[1], "", "mini", "👤") : "") + "<h4>" + esc(c[0]) + '</h4><p class="date">' + esc(c[2]) + "</p><p>" + esc(c[3]) + "</p></div>"; }).join("") + "</div></div>";
      }).join("") + "</section>" +
      '<section class="bloc"><h2>✅ Ce qui a déjà été fait</h2><ul class="frise-liste">' + M.justice.map(function (j) { return "<li><b>" + esc(j[0]) + "</b> " + esc(j[1]) + "</li>"; }).join("") + "</ul></section>" +
      '<section class="bloc"><h2>🛠️ Ce qu\'il faut faire maintenant</h2><p>Les recommandations du rapport et les propositions des victimes, expliquées simplement.</p><div class="grille">' + M.afaire.map(function (a) { return '<div class="carte-ui allie"><div class="pastille">' + a[0] + "</div><h3>" + esc(a[1]) + "</h3><p>" + esc(a[2]) + "</p></div>"; }).join("") + "</div></section>" +
      '<section class="bloc"><h2>🔍 Les questions qui divisent encore</h2>' + M.debats.map(function (d) { return '<div class="encadre debat"><h3>' + esc(d[0]) + "</h3><p>" + esc(d[1]) + "</p></div>"; }).join("") + "</section></div>" +
      '<section class="bloc"><h2>📷 Les lieux et les visages de la mémoire</h2><div class="galerie">' + M.galerie.map(function (g) { return '<div class="visage">' + figure(g[2], g[1], g[0]) + "</div>"; }).join("") + "</div></section>" +
      '<section class="bloc"><h2>🎬 Témoignages et déclarations en vidéo</h2>' + chipsYT([["Le rapport Mapping expliqué", "rapport Mapping RDC explication"], ["Navanethem Pillay présente le rapport (2010)", "rapport Mapping 2010 Navi Pillay"], ["Denis Mukwege : appliquer le rapport Mapping", "Mukwege rapport Mapping justice"], ["Le massacre de Kasika", "massacre de Kasika 1998"], ["Le massacre de Makobola", "massacre de Makobola 1998"], ["Tingi-Tingi, Kasese, Mbandaka : la traque des réfugiés", "réfugiés hutu Zaïre 1997 Tingi-Tingi Kasese"], ["Ituri : Nyakunde, Bogoro, Drodro", "Ituri massacres 2002 2003 Nyakunde Bogoro"], ["Genocost, la mémoire congolaise", "Genocost 2 août RDC"]]) + "</section>" +
      '<section class="bloc">' + listeSources(M.refs) + "</section>";
  };
  PAGES.mapping.apres = function (_, q) {
    var M = W.MAPPING, per = +q.p || 0, PER = {}; M.periodes.forEach(function (p) { PER[p.id] = p; });
    var pts = M.sites.filter(function (s) { return !per || s.p === per; }).map(function (s) { return { lat: s.c[0], lon: s.c[1], label: s.villages.split(/[,;(]/)[0] + " (" + s.date.slice(-4) + ")", href: "#/mapping?p=" + per + "&s=" + s.id, color: PER[s.p].couleur, r: 1 + Math.min(2.4, Math.sqrt(s.n || 9) / 13) }; });
    $("#mp-zone").innerHTML = blocCarte({ points: pts, cadre: [-20, -20, 625, 615], id: "carte-mp", sansEtiquettes: true }, M.periodes.map(function (p) { return '<span class="pastille-coul" style="--c:' + p.couleur + '"></span>' + esc(p.nom); }).join(" · ") + " — touchez un point pour lire le massacre.");
    activerCarte($("#carte-mp"));
    if (q.v) setTimeout(function () { var el = $("#mp-victimes"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
    if (q.s) setTimeout(function () { var el = $("#mp-" + q.s); if (el) { el.classList.add("eclaire"); el.scrollIntoView({ behavior: "smooth", block: "center" }); } }, 80);
    else if (per) setTimeout(function () { var el = $("#mp-carte"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
  };

  /* ================================================================
     ACCORDS DE PAIX (1960-2026)
     ================================================================ */
  var RESPECT = { tenu: ["✅", "Respecté", "#2E7D32"], partiel: ["🟠", "Respecté en partie", "#EF6C00"], trahi: ["❌", "Trahi par au moins un signataire", "#C62828"] };
  PAGES.accords = function () {
    var A = W.ACCORDS; if (!A) return introuvable();
    var nT = A.filter(function (a) { return a.respect === "trahi"; }).length;
    var debut = 1959, fin = 2027;
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/dossiers">Grands dossiers</a> › Accords de paix</div>' +
      bandeau("#0D47A1", "🕊️", "1960 – 2026 · " + A.length + " grandes négociations", "Les accords de paix : promis, signés… et trahis", "De la Table ronde de 1960 aux Accords de Washington de 2025, le Congo a négocié des dizaines de fois. Pourquoi la paix ne vient-elle pas ? Qui a signé, qui a promis, et qui n'a pas tenu parole ? Le professeur explique chaque accord en mots simples, preuves à l'appui.",
        '<button class="btn btn-jaune" data-action="aller" data-cible="#ac-liste">📜 Voir les accords</button><button class="btn btn-blanc" data-action="aller" data-cible="#ac-lecons">💡 Pourquoi la paix ne vient pas</button>' + actionsStd()) +
      tuiles([[String(A.length), "grandes négociations expliquées ici, de 1960 à 2025"], [String(nT), "accords trahis par au moins un signataire"], ["≈ 30 ans", "de guerres à l'Est, depuis 1996"], ["11 pays", "ont promis à Addis-Abeba (2013) de ne plus soutenir de groupes armés"]], "#0D47A1") +
      '<div data-lecture><section class="bloc article"><div><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur : signer n\'est pas respecter</h3>' +
      "<p>Chers élèves, notre pays n'a jamais refusé de négocier. Depuis l'indépendance, le Congo a toujours tendu la main : à Bruxelles en 1960, à Lusaka en 1999, à Sun City en 2002, à Addis-Abeba en 2013, à Washington et à Doha en 2025. À chaque fois, nos dirigeants ont signé de bonne foi la paix pour leur peuple.</p>" +
      "<p>Le problème n'est pas l'absence d'accords : c'est que certains signataires ne respectent pas leur parole, et qu'aucune sanction ne les frappe. Des armées voisines promettent de partir et restent ; des rebelles promettent de désarmer et reviennent ; des chefs promettent la justice et récompensent les criminels. Il faut aussi le dire avec honnêteté : nos propres gouvernements n'ont pas toujours tenu leurs engagements, comme désarmer les FDLR ou bâtir une armée forte.</p>" +
      "<p>Un patriote ne se contente pas de colère : il connaît les textes, les dates et les noms, et il exige que chaque signature soit respectée. C'est ce que vous allez apprendre ici.</p></div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>Un accord de paix, c\'est comme une promesse écrite entre deux personnes qui se disputent. Si l\'une des deux casse sa promesse et que personne ne la punit, la dispute recommence. Le Congo a fait beaucoup de promesses de paix ; il faut maintenant que tout le monde les respecte.</p></div></div>' +
      '<aside class="cote">' + figure("accords", "", "La table des négociations") + "</aside></section>" +
      '<section class="bloc"><h2>🕰️ La ligne du temps des accords</h2><div class="mandats frise-acc">' + A.map(function (a) { var x = (a.annee - debut) / (fin - debut) * 100; return '<a href="#" data-action="aller" data-cible="#ac-' + a.id + '" style="left:' + x.toFixed(1) + "%;width:1.6%;background:" + RESPECT[a.respect][2] + '" title="' + esc(a.nom) + '"></a>'; }).join("") + '</div><div class="mandats-ech"><span>1960</span><span>1980</span><span>2000</span><span>2026</span></div>' +
      '<div class="chips" style="margin-top:10px">' + A.map(function (a) { return '<button class="chip" data-action="aller" data-cible="#ac-' + a.id + '">' + RESPECT[a.respect][0] + " " + esc(a.date.split(/[;–]/)[0].trim().replace(/^\d+ \w+ /, "")) + " · " + esc(a.nom.replace(/^(La |Le |Les |L')/, "")) + "</button>"; }).join("") + "</div></section>" +
      '<section class="bloc" id="ac-liste">' + A.map(function (a) {
        var r = RESPECT[a.respect];
        return '<section class="agresseur accord" id="ac-' + a.id + '" style="--c:' + r[2] + '"><div class="agresseur-tete"><span class="ico">' + a.icone + '</span><div><h2>' + esc(a.nom) + '</h2><p class="date">📅 ' + esc(a.date) + " · 📍 " + esc(a.lieu) + '</p></div><span class="badge-respect" style="--c:' + r[2] + '">' + r[0] + " " + r[1] + "</span></div>" +
          '<div class="encadre enfants"><h3>💬 En mots simples</h3><p>' + esc(a.simple) + "</p></div>" +
          "<p><b>✍️ Qui a signé ?</b> " + esc(a.signataires) + "</p>" +
          "<h3>🤝 Ce qui était promis</h3><ul class=\"puces\">" + a.promesses.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>" +
          "<h3>📌 Ce qui s'est vraiment passé</h3><p>" + esc(a.resultat) + "</p>" +
          '<div class="bilan"><div class="col pos"><h3>👍 Points forts</h3><ul>' + a.forts.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ul></div><div class="col neg"><h3>👎 Points faibles</h3><ul>' + a.faibles.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></div></div>" +
          (a.fautifs.length ? '<div class="encadre debat"><h3>⚠️ Qui n\'a pas tenu parole ?</h3><ul class="puces">' + a.fautifs.map(function (f) { return "<li><b>" + esc(f[0]) + " :</b> " + esc(f[1]) + "</li>"; }).join("") + "</ul></div>" : "") +
          '<div class="chips">' + a.evts.map(lien).filter(Boolean).map(function (l) { return '<a class="chip" href="' + l.href + '">' + l.icone + " " + esc(l.titre) + "</a>"; }).join("") + '<a class="chip" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + enc(a.nom.replace(/^(La |Le |Les |L')/, "") + " " + a.date.slice(-4) + " RDC") + '">▶️ Vidéos ↗</a></div>' + sourcesCourtes(a.refs) + preuvesAnnee(a.annee) + "</section>";
      }).join("") + "</section>" +
      '<section class="bloc" id="ac-lecons"><h2>💡 Pourquoi tant d\'accords n\'ont pas amené la paix</h2><div class="grille">' + W.LECONS.map(function (l) { return '<div class="carte-ui allie"><div class="pastille">' + l[0] + "</div><h3>" + esc(l[1]) + "</h3><p>" + esc(l[2]) + "</p></div>"; }).join("") + "</div>" +
      '<div class="encadre pourquoi" style="margin-top:16px"><h3>🇨🇩 Ce que le Congo doit exiger à la prochaine table</h3><ul class="puces">' + W.EXIGENCES.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="chips" style="margin-top:12px"><a class="chip" href="#/agressions">🛡️ Ceux qui ont fait du mal au Congo</a><a class="chip" href="#/mapping">🕯️ Le rapport Mapping</a><a class="chip" href="#/preuves">🔎 La bibliothèque des preuves</a><a class="chip" href="#/dossier/resistance">✊ La résistance du peuple</a></div></section></div>' +
      '<section class="bloc"><h2>🎬 Les signatures et les déclarations en vidéo</h2>' + chipsYT([["Table ronde de Bruxelles 1960", "Table ronde Bruxelles 1960 Congo"], ["Accord de Lusaka 1999", "accord de Lusaka 1999 RDC"], ["Dialogue intercongolais de Sun City", "dialogue intercongolais Sun City 2002"], ["Accord-cadre d'Addis-Abeba 2013", "accord-cadre Addis-Abeba 2013 RDC"], ["Défaite du M23 en 2013", "défaite M23 novembre 2013 FARDC"], ["Accords de Washington 2025", "Accords de Washington Tshisekedi Kagame Trump"], ["Accord de Doha RDC – M23", "accord Doha RDC M23"], ["Rubio : « claire violation » par le Rwanda", "Rubio Rwanda violation accords Washington"]]) + "</section>" +
      '<section class="bloc">' + listeSources(unique([].concat.apply([], W.ACCORDS.map(function (a) { return a.refs; })))) + "</section>";
  };

  /* ================================================================
     BIBLIOTHÈQUE DES PREUVES
     ================================================================ */
  PAGES.preuves = function () {
    var P = W.PREUVES; if (!P) return introuvable();
    return '<div class="fil"><a href="#/">Accueil</a> › Bibliothèque des preuves</div>' +
      bandeau("#37474F", "🔎", "ONU · jugements · rapports annuels · vidéos", "La bibliothèque des preuves", "Dans cette application, rien n'est affirmé sans preuve. Voici les documents officiels : rapports des experts de l'ONU, résolutions du Conseil de sécurité, jugements internationaux, rapports annuels sur les droits de l'homme et déclarations filmées des dirigeants.", actionsStd()) +
      tuiles([[String(P.goe.length), "rapports du Groupe d'experts de l'ONU (2001-2026), numéros vérifiés"], [String(P.resolutions.length), "résolutions clés du Conseil de sécurité"], [String(P.hrwAns.length), "rapports annuels de Human Rights Watch"], [String(P.rapports.length), "grandes institutions à consulter"]], "#37474F") +
      '<div data-lecture><section class="bloc"><div class="encadre professeur intro-prof"><h3>🎓 Comment vérifier une information comme un historien</h3><ul class="puces">' +
      "<li><b>Remonter à la source :</b> un fait sérieux renvoie à un document daté (rapport, jugement, résolution), pas à une rumeur.</li>" +
      "<li><b>Croiser au moins deux sources indépendantes :</b> c'est la règle du rapport Mapping.</li>" +
      "<li><b>Distinguer accusation et jugement :</b> un rapport de l'ONU documente et accuse ; seul un tribunal condamne.</li>" +
      "<li><b>Lire aussi la réponse de l'accusé :</b> les pays mis en cause publient des démentis ; un patriote les connaît pour mieux les réfuter avec des faits.</li></ul></div></section>" +
      '<section class="bloc"><h2>🏛️ Les grandes institutions et leurs rapports</h2><div class="grille">' + P.rapports.map(function (r) { return '<a class="carte-ui" style="--c:#37474F" target="_blank" rel="noopener" href="' + r[3] + '"><div class="pastille">' + r[0] + "</div><h3>" + esc(r[1]) + " ↗</h3><p>" + esc(r[2]) + "</p></a>"; }).join("") + "</div></section>" +
      '<section class="bloc"><h2>🇺🇳 Les rapports du Groupe d\'experts de l\'ONU sur la RDC</h2><p>Chaque année, des enquêteurs indépendants remettent au Conseil de sécurité un rapport sur les groupes armés, leurs soutiens et le trafic des minerais. Les numéros ci-dessous ont été vérifiés dans la bibliothèque numérique de l\'ONU.</p>' +
      '<div class="table-wrap"><table class="tableau"><thead><tr><th>Année</th><th>Document</th><th>Ce qu\'il révèle</th></tr></thead><tbody>' + P.goe.map(function (r) { return "<tr><td>" + r.annee + '</td><td><a href="' + r.url + '" target="_blank" rel="noopener">' + esc(r.sym) + " ↗</a></td><td>" + esc(r.titre) + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
      '<section class="bloc"><h2>📜 Les résolutions du Conseil de sécurité</h2><ul class="frise-liste">' + P.resolutions.map(function (r) { return '<li><b>' + r.annee + '</b> <a href="' + r.url + '" target="_blank" rel="noopener">' + esc(r.nom) + " ↗</a> — " + esc(r.titre) + "</li>"; }).join("") + "</ul></section>" +
      '<section class="bloc"><h2>📗 Les droits de l\'homme au Congo, année après année</h2><p>Le rapport mondial de Human Rights Watch publié en janvier de chaque année raconte l\'année précédente. Touchez une année :</p><div class="chips">' + P.hrwAns.map(function (a) { return '<a class="chip" target="_blank" rel="noopener" href="' + lienHRW(a) + '">📗 ' + a + " (année " + (a - 1) + ") ↗</a>"; }).join("") + "</div></section>" +
      '<section class="bloc"><h2>🎙️ Les déclarations des grandes personnalités en vidéo</h2><p>Discours, conférences de presse, séances du Conseil de sécurité : écoutez les paroles exactes des dirigeants, des témoins et des juges.</p>' + chipsYT(P.videos) + "</section>" +
      '<section class="bloc"><h2>🔗 Dans l\'application</h2><div class="chips"><a class="chip" href="#/mapping">🕯️ Le rapport Mapping</a><a class="chip" href="#/accords">🕊️ Les accords de paix</a><a class="chip" href="#/agressions">🛡️ Les agressions subies</a><a class="chip" href="#/presidents">🏛️ Les présidents</a><a class="chip" href="#/bibliographie">📚 La bibliographie complète</a></div></section></div>';
  };

  /* ================================================================
     QUI SONT LES VICTIMES ? (rapport Mapping, par communauté)
     ================================================================ */
  function blocVictimes() {
    var M = W.MAPPING; if (!M || !M.groupes) return "";
    var SN = {}; M.sites.forEach(function (s) { SN[s.id] = s; });
    var lignes = M.groupes.map(function (g) { var l = g.sites.map(function (k) { return SN[k]; }).filter(Boolean); return { g: g, l: l, n: sommeN(l) }; });
    var total = lignes.reduce(function (s, x) { return s + x.n; }, 0), max = Math.max.apply(null, lignes.map(function (x) { return x.n; }));
    var tutsi = lignes.filter(function (x) { return x.g.id === "tutsi"; })[0];
    var pct = function (n) { return (n / total * 100).toFixed(1).replace(".", ","); };
    return '<section class="bloc" id="mp-victimes"><h2>👥 Qui sont les victimes ? Toutes les communautés ont souffert</h2>' +
      '<p>Le rapport Mapping indique, pour chaque massacre, qui étaient les victimes. Voici les ' + M.sites.length + " massacres de la carte, classés par communauté, avec le nombre minimum de morts écrit dans le rapport officiel.</p>" +
      '<div class="vbarres">' + lignes.map(function (x) {
        return '<div class="vbarre"><div class="vbarre-tete"><b>' + esc(x.g.nom) + "</b><span>" + nf(x.n) + " morts · " + pct(x.n) + ' %</span></div><div class="vbarre-fond"><div class="vbarre-val" style="--c:' + x.g.couleur + ";width:" + (x.n / max * 100).toFixed(1) + '%"></div></div><p>' + esc(x.g.note) + " (" + x.l.length + " massacres)</p></div>";
      }).join("") + "</div>" +
      '<div class="encadre professeur"><h3>🎓 Ce que prouvent ces chiffres</h3><p>Sur au moins ' + nf(total) + " morts comptés dans ces massacres, " + nf(tutsi.n) + " étaient des Tutsi congolais ou des Banyamulenge, soit environ " + pct(tutsi.n) + " %. Plus de 97 % des victimes appartenaient à d'autres communautés : réfugiés hutu, Congolais hutu, Bashi, Bembe, Barega, Bahunde, Nande, Hema, Lendu, Kasaïens, habitants de Kisangani et de Kinshasa…</p>" +
      "<p>Après 2003, la même réalité continue : les grands massacres de Shabunda, du Kasaï, de Kishishe, de Goma, de Beni et de Lubero ont frappé des communautés très diverses. L'International Rescue Committee estime à 5,4 millions les décès en excès de 1998 à 2007 ; ils ont touché toute la population de l'Est, surtout les enfants, par la faim et les maladies.</p>" +
      "<p>Pourquoi est-ce important ? Parce que le Groupe d'experts de l'ONU a montré en 2025 que l'accusation d'un « nettoyage ethnique » visant les seuls Banyamulenge a été <b>instrumentalisée pour justifier l'intervention de l'AFC/M23 et de l'armée rwandaise</b> (S/2025/446, par. 177). Les chiffres rétablissent la vérité : au Congo, la souffrance n'a pas d'ethnie.</p></div>" +
      '<div class="table-wrap"><table class="tableau"><thead><tr><th>Date</th><th>Lieu</th><th>Morts</th><th>Victimes</th><th>Auteurs</th><th>Source</th></tr></thead><tbody>' +
      W.AUTRES_MASSACRES.map(function (m) { return "<tr><td>" + esc(m[0]) + "</td><td>" + esc(m[1]) + "</td><td><b>" + esc(m[2]) + "</b></td><td>" + esc(m[3]) + "</td><td>" + esc(m[4]) + "</td><td>" + sourcesCourtes([m[5]]) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<div class="encadre debat"><h3>⚖️ Une mise en garde du professeur</h3><p>Ce n\'est pas une compétition entre les morts. Les Banyamulenge tués à Baraka en 1996 ou à Gatumba en 2004 sont des victimes aussi précieuses que les autres. La méthode a ses limites : ce sont les massacres les plus meurtriers parmi les 617 crimes du rapport, et le nombre des victimes est un minimum. Mais une conclusion est solide : <b>il est faux de dire qu\'une seule communauté souffre au Congo</b>. Nous jugeons des actes, jamais un peuple entier.</p></div>' +
      '<div class="chips"><a class="chip" href="#/dossier/banyamulenge">⛰️ Le dossier des Banyamulenge</a><a class="chip" href="#/nationalite">📜 Les lois de nationalité</a><a class="chip" href="#/wazalendo">🗺️ Les Wazalendo</a><a class="chip" href="#/wazalendo?v=bilans">🔥 Les morts causés par les armées étrangères</a></div>' +
      sourcesCourtes(["mapping_fr", "irc2008", "goe2025w", "hrw2004", "kishishe2022", "kasai2017"]) + "</section>";
  }

  /* ================================================================
     LES LOIS SUR LA NATIONALITÉ : documents officiels à télécharger
     ================================================================ */
  function documentNationalite() {
    var N = W.NATIONALITE, R = W.REFERENCES, RL = W.REFERENCES_LIENS;
    var e = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
    return "<!DOCTYPE html><html lang=\"fr\"><head><meta charset=\"utf-8\"><title>Lois sur la nationalité zaïroise et congolaise (1972, 1981, 2004) — extraits officiels</title>" +
      "<style>body{font:16px/1.6 Georgia,serif;max-width:820px;margin:30px auto;padding:0 20px;color:#111}h1{font-size:1.5em}h2{border-top:3px solid #333;padding-top:14px;margin-top:34px}blockquote{margin:10px 0;padding:10px 14px;background:#f5f2ea;border-left:4px solid #8a6d3b}small,.n{color:#555;font-size:.85em}a{color:#0b3d91}</style></head><body>" +
      "<p class=\"n\">Encyclopédie de l'histoire du Congo — dossier documentaire. Imprimez cette page ou enregistrez-la en PDF (Ctrl + P).</p>" +
      "<h1>Les lois sur la nationalité au Zaïre et en RDC : 1972, 1981, 2004</h1><p>Ce document reproduit mot pour mot les articles essentiels, avec le lien vers chaque texte intégral officiel.</p>" +
      N.lois.map(function (l) {
        return "<h2>" + e(l.titre) + "</h2><p><b>Ce que fait cette loi :</b> " + e(l.effet) + "</p>" +
          l.extraits.map(function (x) { return "<p><b>" + e(x[0]) + "</b></p><blockquote>« " + e(x[1]) + " »</blockquote>"; }).join("") +
          (l.prudence ? "<p class=\"n\">" + e(l.prudence) + "</p>" : "") +
          "<p><i>" + e(l.signe) + "</i></p><p class=\"n\">Source : " + e(R[l.source]) + "<br>Texte intégral : <a href=\"" + e(l.pdf) + "\">" + e(l.pdf) + "</a>" + (l.notice ? "<br>Notice : <a href=\"" + e(l.notice) + "\">" + e(l.notice) + "</a>" : "") + "</p>";
      }).join("") +
      "<h2>Constitution du 18 février 2006, article 10</h2><p>La Constitution reprend la règle de la loi de 2004 : est Congolais d'origine toute personne appartenant aux groupes ethniques dont les personnes et le territoire constituaient le Congo à l'indépendance.</p>" +
      "<h2>En résumé</h2><ul>" + N.lecon.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ul>" +
      "<p class=\"n\">Téléchargé depuis l'« Encyclopédie de l'histoire du Congo ». Les liens officiels : " + ["loi1972", "loi1981", "loi2004"].map(function (k) { return "<a href=\"" + e(RL[k]) + "\">" + e(RL[k]) + "</a>"; }).join(" · ") + "</p></body></html>";
  }
  function telecharger(nom, contenu, type) {
    try {
      var b = new Blob([contenu], { type: type || "text/html;charset=utf-8" }), u = URL.createObjectURL(b), a = document.createElement("a");
      a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      toast("📄 Document téléchargé : " + nom);
    } catch (err) { toast("Le téléchargement est bloqué ici : utilisez les liens vers les textes officiels."); }
  }
  PAGES.nationalite = function () {
    var N = W.NATIONALITE; if (!N) return introuvable();
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/dossier/banyamulenge">Les Banyamulenge</a> › Les lois de nationalité</div>' +
      bandeau("#4E342E", "📜", "Documents officiels · 1972 · 1981 · 2004 · 2006", "La nationalité : ce que disent vraiment les lois", "En 1972, une loi donne la nationalité zaïroise aux originaires du Ruanda-Urundi installés au Kivu ; en 1981, une autre loi la reprend. Voici les preuves écrites, article par article, à lire et à télécharger.",
        '<button class="btn btn-jaune" data-action="telecharger-nat">⬇️ Télécharger le document</button>' + actionsStd()) +
      tuiles([["5 janv. 1972", "la loi 72-002 donne la nationalité (article 15)"], ["29 juin 1981", "la loi 81-002 annule l'article 15"], ["12 nov. 2004", "la loi 04/024 fixe la règle de 1960"], ["18 févr. 2006", "la Constitution (article 10) confirme"]], "#4E342E") +
      '<div data-lecture><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur</h3><ul class="puces">' + N.lecon.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>Une loi, c\'est une règle écrite par l\'État. En 1972, une loi a dit : « ces personnes sont zaïroises ». En 1981, une autre loi a dit : « non, plus automatiquement ». Quand les règles changent comme ça, les gens ont peur. Aujourd\'hui, la Constitution a une règle claire pour tout le monde.</p></div>' +
      N.lois.map(function (l) {
        return '<article class="doc-officiel" style="--c:' + l.couleur + '"><div class="doc-entete"><span>' + (l.annee === "2004" ? "RÉPUBLIQUE DÉMOCRATIQUE DU CONGO" : "RÉPUBLIQUE DU ZAÏRE") + "</span><span>" + l.icone + " " + l.annee + "</span></div>" +
          "<h2>" + esc(l.titre) + '</h2><p class="doc-effet">' + esc(l.effet) + "</p>" +
          l.extraits.map(function (x) { return '<p class="doc-art">' + esc(x[0]) + "</p><blockquote>« " + esc(x[1]) + " »</blockquote>"; }).join("") +
          (l.prudence ? '<p class="doc-note">⚠️ ' + esc(l.prudence) + "</p>" : "") +
          '<p class="doc-signe">' + esc(l.signe) + "</p>" +
          '<div class="chips"><a class="chip" target="_blank" rel="noopener" href="' + l.pdf + '">📄 Texte intégral officiel ↗</a>' + (l.notice ? '<a class="chip" target="_blank" rel="noopener" href="' + l.notice + '">🗂️ Notice ecoi.net ↗</a>' : "") + "</div>" + sourcesCourtes([l.source]) + "</article>";
      }).join("") +
      '<div class="encadre saviez"><h3>💡 La règle d\'aujourd\'hui</h3><p>La Constitution du 18 février 2006 (article 10) dit : est Congolais d\'origine toute personne appartenant aux groupes ethniques dont les personnes et le territoire constituaient ce qui est devenu le Congo à l\'indépendance. La nationalité congolaise est « une et exclusive » : on ne peut pas avoir une autre nationalité en même temps.</p></div>' +
      '<div class="encadre debat"><h3>🔍 Ce que les historiens discutent</h3><p>Pour les uns, la loi de 1972, inspirée par Barthélemy Bisengimana, directeur du bureau de Mobutu, était une faveur politique faite à une communauté. Pour les autres, retirer en 1981 une nationalité accordée depuis neuf ans a créé des apatrides et une peur que des armées étrangères ont exploitée. Les deux lectures s\'accordent sur une leçon : la nationalité doit reposer sur une règle stable, la même pour tous.</p></div>' +
      '<div class="chips"><a class="chip" href="#/evenement/nationalite-banyamulenge">📖 L\'histoire de ces lois</a><a class="chip" href="#/dossier/banyamulenge">⛰️ Le dossier des Banyamulenge</a><a class="chip" href="#/mapping?v=1">👥 Qui sont les victimes ?</a></div>' +
      listeSources(["loi1972", "loi1981", "loi2004", "constitution2006", "vlassenroot2002", "mararo1997"]) + "</div>";
  };

  /* ================================================================
     LES CONSTITUTIONS DU CONGO (1908 – 2026) et le débat sur 2006
     ================================================================ */
  function puces(l) { return '<ul class="puces">' + (l || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }
  function etiquetteRef(k) { var t = String(REFS[k] || k).split(/ \(|, /)[0]; return t.length > 90 ? t.slice(0, 88) + "…" : t; }
  function chipsTelecharger(ids, premier) {
    return ids.filter(function (k) { return W.REFERENCES_LIENS[k]; }).map(function (k, i) {
      var pdf = /\.pdf$/i.test(W.REFERENCES_LIENS[k]);
      return '<a class="chip' + (pdf ? " chip-dl" : "") + '" target="_blank" rel="noopener" href="' + W.REFERENCES_LIENS[k] + '">' + (pdf ? "⬇️ " : "🔗 ") + (i === 0 && premier ? esc(premier) : esc(etiquetteRef(k))) + (pdf ? " (PDF)" : " ↗") + "</a>";
    }).join("");
  }
  PAGES.constitutions = function () {
    var C = W.CONSTITUTIONS; if (!C) return introuvable();
    var I = C.imposee;
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/dossiers">Grands dossiers</a> › Les constitutions</div>' +
      bandeau("#0b3d91", "📜", "Droit constitutionnel · 1908 – 2026 · textes officiels à télécharger", "Les constitutions du Congo, de 1908 à aujourd'hui", "Qui les a écrites ? Le peuple les a-t-il votées ? Qu'ont-elles changé ? Ont-elles été respectées ? Le professeur de droit constitutionnel ouvre chaque texte, et vous pouvez tous les télécharger.",
        '<button class="btn btn-jaune" data-action="aller" data-cible="#const-telecharger">⬇️ Télécharger les textes</button><button class="btn btn-blanc" data-action="aller" data-cible="#const-pieges">🪤 Les « pièges » de 2006 ?</button>' + actionsStd()) +
      tuiles([["8", "textes fondamentaux depuis 1908"], ["3", "constitutions votées par référendum (1964, 1967, 2005)"], ["84,31 %", "de oui au référendum de décembre 2005"], ["2 × 5 ans", "au maximum pour un président (article 70)"]], "#0b3d91") +
      '<div data-lecture><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur</h3>' + puces(C.lecon) + "</div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(C.enfants) + "</p></div>" +
      '<section class="bloc"><h2>🕰️ De texte en texte</h2><div class="const-frise">' + C.textes.map(function (t) { return '<button class="const-pas" style="--c:' + t.couleur + '" data-action="aller" data-cible="#const-' + t.id + '"><span>' + t.icone + "</span><b>" + esc(t.annee) + "</b><small>" + esc(t.titre.split(" (")[0]) + "</small></button>"; }).join("") + "</div></section>" +
      C.textes.map(function (t) {
        return '<article class="const-texte" id="const-' + t.id + '" style="--c:' + t.couleur + '"><div class="const-tete"><span class="const-ico">' + t.icone + '</span><div><p class="date">📅 ' + esc(t.date) + "</p><h2>" + esc(t.titre) + "</h2></div></div>" +
          '<dl class="fiche"><dt>Qui l\'a écrite ?</dt><dd>' + esc(t.qui) + "</dd><dt>Le peuple l'a-t-il approuvée ?</dt><dd>" + esc(t.peuple) + "</dd><dt>Quel régime ?</dt><dd>" + esc(t.regime) + "</dd></dl>" +
          "<h3>🔄 Ce qui change</h3>" + puces(t.change) +
          '<div class="bilan"><div class="col pos"><h3>✅ Ses forces</h3>' + puces(t.forts) + '</div><div class="col neg"><h3>❌ Ses faiblesses</h3>' + puces(t.faibles) + "</div></div>" +
          '<div class="encadre professeur"><h3>🎓 La critique du professeur de droit constitutionnel</h3><p>' + esc(t.critique) + "</p></div>" +
          '<div class="chips">' + chipsTelecharger(t.refs, "Télécharger le texte officiel") + (t.langues ? chipsTelecharger(t.langues) : "") + "</div>" + sourcesCourtes(t.refs) + "</article>";
      }).join("") +
      '<section class="bloc"><h2>🌍 ' + esc(I.question) + "</h2><p>" + esc(I.contexte) + '</p><div class="bilan"><div class="col neg"><h3>🔎 Ce qui est vrai : l\'étranger était présent</h3>' + puces(I.vrai) + '</div><div class="col pos"><h3>🇨🇩 Ce qui montre que le texte est congolais</h3>' + puces(I.faux) + '</div></div><div class="encadre debat"><h3>⚖️ Le jugement du professeur</h3><p>' + esc(I.conclusion) + "</p></div>" + sourcesCourtes(["const2006jo", "ref2005", "agi2002"]) + "</section>" +
      '<section class="bloc" id="const-pieges"><h2>🪤 Les « pièges » de la Constitution de 2006 ? Article par article</h2><p>Des Congolais affirment que la Constitution actuelle contient des pièges qui ont facilité les guerres, les massacres, le pillage et les tueries commises par des armées étrangères. Le professeur examine chaque accusation : le texte exact de l\'article, la critique, la réponse des juristes, puis son verdict.</p>' +
      C.pieges.map(function (p) {
        return '<article class="piege"><p class="doc-art">' + esc(p.art) + "</p><h3>" + esc(p.titre) + "</h3><blockquote>" + (p.texte.indexOf("«") >= 0 ? esc(p.texte) : "« " + esc(p.texte) + " »") + '</blockquote><div class="bilan"><div class="col neg"><h4>🚨 La critique</h4><p>' + esc(p.critique) + '</p></div><div class="col pos"><h4>🛡️ La réponse des juristes</h4><p>' + esc(p.reponse) + '</p></div></div><p class="piege-verdict">⚖️ <b>Verdict du professeur :</b> ' + esc(p.verdict) + "</p></article>";
      }).join("") +
      '<div class="encadre professeur"><h3>🎓 La conclusion du professeur</h3><p>Les pièges les plus dangereux ne sont pas écrits dans les articles : ils sont dans ce qui les entoure. Des accords qui ont récompensé des rébellions armées par des voisins, une armée intégrée sans tri, des contrats miniers opaques, une justice dépendante et des frontières mal gardées. Le patriote ne brûle pas la Constitution : il exige qu\'elle soit appliquée, et il la change, si le peuple le veut, par les voies qu\'elle prévoit.</p></div></section>' +
      '<section class="bloc" id="const-telecharger"><h2>⬇️ Tous les textes officiels à télécharger</h2><p>Les fichiers sont hébergés par la bibliothèque juridique en ligne droitcongolais.info. La Constitution de la transition du 4 avril 2003 a été publiée au Journal officiel ; nous donnons ici l\'Accord global et inclusif dont elle reprend les règles.</p><div class="table-wrap"><table class="tableau"><thead><tr><th>Texte</th><th>Fichier</th></tr></thead><tbody>' +
      C.refs.concat(["constln", "constsw", "constkg", "constlu"]).filter(function (k) { return W.REFERENCES_LIENS[k] && /\.pdf$/i.test(W.REFERENCES_LIENS[k]); }).map(function (k) { return "<tr><td>" + esc(REFS[k]) + '</td><td><a class="chip chip-dl" target="_blank" rel="noopener" href="' + W.REFERENCES_LIENS[k] + '">⬇️ PDF</a></td></tr>'; }).join("") + "</tbody></table></div></section>" +
      '<section class="bloc"><h2>🎬 En vidéo</h2>' + chipsYT([["La Constitution de 2006 expliquée", "Constitution RDC 2006 expliquée"], ["Le référendum constitutionnel de décembre 2005", "référendum constitutionnel RDC décembre 2005"], ["La Constitution de Luluabourg (1964)", "Constitution de Luluabourg 1964"], ["Le débat sur le changement de Constitution", "RDC débat révision changement Constitution"]]) + "</section>" +
      '<div class="chips" style="margin:14px 0"><a class="chip" href="#/evenement/constitution-2006">📖 L\'histoire de la Constitution de 2006</a><a class="chip" href="#/communaute-internationale">🌍 La communauté internationale face au Congo</a><a class="chip" href="#/accords">🕊️ Les accords de paix</a><a class="chip" href="#/nationalite">📜 Les lois de nationalité</a></div>' +
      listeSources(C.refs) + "</div>";
  };

  /* ================================================================
     LA COMMUNAUTÉ INTERNATIONALE FACE AU CONGO
     ================================================================ */
  PAGES["communaute-internationale"] = function () {
    var K = W.COMPLICITE; if (!K) return introuvable();
    function cartes(l, cls) { return '<div class="grille">' + l.map(function (x) { return '<div class="carte-ui ' + (cls || "") + '"><h3>' + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p>" + sourcesCourtes([x[2]]) + "</div>"; }).join("") + "</div>"; }
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/dossiers">Grands dossiers</a> › La communauté internationale</div>' +
      bandeau("#4A148C", "🌍", "ONU · Union européenne · pape François · 2001 – 2026", "La communauté internationale face au Congo", "Le pillage établi par l'ONU, des résolutions non appliquées, une aide qui continue vers les pays mis en cause… et un pape qui lance au monde : « Ôtez vos mains de l'Afrique ! » Voici ce que prouvent les documents.",
        '<button class="btn btn-jaune" data-action="aller" data-cible="#ci-pape">🕊️ Le discours du pape</button><button class="btn btn-blanc" data-action="aller" data-cible="#ci-resolutions">📜 Les résolutions non appliquées</button>' + actionsStd()) +
      tuiles([["2001", "premier rapport de l'ONU sur le pillage du Congo"], ["3 000 – 4 000", "soldats rwandais au Nord-Kivu selon l'ONU (2024)"], ["325 M$", "de réparations dues par l'Ouganda (CIJ, 2022)"], ["2773", "la résolution de 2025, non appliquée"]], "#4A148C") +
      '<div data-lecture><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur : accuser avec des preuves</h3>' + K.lecon.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(K.enfants) + "</p></div>" +
      '<section class="bloc"><h2>📕 Ce que l\'ONU et la justice internationale ont établi</h2>' + cartes(K.prouve) + "</section>" +
      '<section class="bloc" id="ci-resolutions"><h2>📜 Des résolutions de l\'ONU qui n\'ont pas été respectées</h2><p>Le Conseil de sécurité a plusieurs fois exigé le départ des armées étrangères. Voici ce qu\'il a demandé, et ce qui s\'est passé ensuite.</p><div class="table-wrap"><table class="tableau"><thead><tr><th>Résolution</th><th>Date</th><th>Ce qu\'elle demande</th><th>Ce qui s\'est passé</th></tr></thead><tbody>' +
      K.resolutions.map(function (r) { return "<tr><td><b>" + esc(r[0]) + "</b></td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + " " + sourcesCourtes([r[4]]) + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
      '<section class="bloc"><h2>💶 L\'argent, les minerais et les sanctions</h2>' + cartes(K.argent) + "</section>" +
      '<section class="bloc pape" id="ci-pape"><h2>🕊️ ' + esc(K.pape.titre) + '</h2><p class="date">📅 ' + esc(K.pape.quand) + "</p>" +
      K.pape.citations.map(function (c) { return '<blockquote class="citation-pape">« ' + esc(c) + " »</blockquote>"; }).join("") +
      "<h3>Ce que le pape a dit encore (résumé)</h3>" + puces(K.pape.resume) + '<p class="doc-note">ℹ️ ' + esc(K.pape.note) + "</p>" +
      '<div class="chips"><a class="chip" target="_blank" rel="noopener" href="' + W.REFERENCES_LIENS.pape2023 + '">📄 Le discours intégral (Saint-Siège) ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlYT("pape François Kinshasa 31 janvier 2023 discours Ôtez vos mains de l'Afrique") + '">▶️ Le discours en vidéo ↗</a></div></section>' +
      '<section class="bloc"><div class="encadre debat"><h3>⚖️ Pour être juste</h3>' + puces(K.nuance) + "</div></section>" +
      '<section class="bloc"><h2>🎬 En vidéo</h2>' + chipsYT([["Le pape François à Kinshasa", "pape François Kinshasa Palais de la Nation 2023"], ["Le protocole UE-Rwanda sur les minerais", "protocole UE Rwanda minerais RDC"], ["La résolution 2773 du Conseil de sécurité", "résolution 2773 Conseil de sécurité RDC"], ["Le coltan de Rubaya", "Rubaya coltan M23 Rwanda"]]) + "</section>" +
      '<div class="chips" style="margin:14px 0"><a class="chip" href="#/preuves">🔎 La bibliothèque des preuves</a><a class="chip" href="#/agressions">🛡️ Ceux qui ont fait du mal au Congo</a><a class="chip" href="#/accords">🕊️ Les accords de paix</a><a class="chip" href="#/richesses">💎 Les richesses du Congo</a><a class="chip" href="#/constitutions">📜 Les constitutions</a></div>' +
      listeSources(K.refs) + "</div>";
  };

  /* ================================================================
     CULTURE ET SPORTS, puis L'HISTOIRE DE LA MUSIQUE CONGOLAISE
     ================================================================ */
  function lienTresor(id) { var t = (W.PATRIMOINE || []).filter(function (x) { return x.id === id; })[0]; return t ? '<a class="chip" href="#/tresor/' + t.id + '">🏺 ' + esc(t.titre) + "</a>" : ""; }
  function chipsLiens(ids, tresors) {
    var h = (ids || []).map(lien).filter(Boolean).map(function (l) { return '<a class="chip" href="' + l.href + '">' + l.icone + " " + esc(l.titre) + "</a>"; }).join("") + (tresors || []).map(lienTresor).join("");
    return h ? '<div class="chips">' + h + "</div>" : "";
  }
  function carteCulture(x) { return '<div class="carte-ui cu-carte"><h3>' + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p>" + chipsLiens(x[3], x[4]) + (x[2] && x[2].length ? sourcesCourtes(x[2]) : "") + "</div>"; }
  PAGES.culture = function (_, q) {
    var C = W.CULTURE; if (!C) return introuvable();
    var t = q.t === "sport" || q.t === "culture" ? q.t : "";
    var figs = W.PERSONNAGES.filter(function (p) { return p.cat.indexOf("culture") >= 0 || p.cat.indexOf("sport") >= 0; }).filter(function (p) { return !t || p.cat.indexOf(t) >= 0; });
    var arts = (W.PATRIMOINE || []).filter(function (x) { return x.cat === "arts"; });
    return '<div class="fil"><a href="#/">Accueil</a> › Culture et sports</div>' +
      bandeau("#6A1B9A", "🎭", "Des royaumes à 2026 · arts, musique, lettres, sports", "Culture et sports : l'autre grande histoire du Congo", "Masques des rois kuba, rumba de Wendo et de Franco, peintres exposés à New York, Léopards champions d'Afrique, Mazembe en finale mondiale : l'histoire d'un peuple créateur, des origines à aujourd'hui.",
        '<a class="btn btn-jaune" href="#/musique">🎶 L\'histoire de la musique congolaise</a><a class="btn btn-blanc" href="#/presse">📰 La presse</a><a class="btn btn-blanc" href="#/education">🎓 L\'école</a><a class="btn btn-blanc" href="#/sante">🩺 La santé</a>' + C.periodes.map(function (p) { return '<button class="btn btn-blanc" data-action="aller" data-cible="#cu-' + p.id + '">' + p.ico + " " + esc(p.dates) + "</button>"; }).join("") + actionsStd()) +
      tuiles(C.chiffres, "#6A1B9A") +
      '<div data-lecture><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur : un peuple qui crée</h3>' + C.lecon.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(C.enfants) + "</p></div>" +
      '<div class="chips sous-nav"><a class="chip' + (!t ? " on" : "") + '" href="#/culture">🎭 Tout</a><a class="chip' + (t === "culture" ? " on" : "") + '" href="#/culture?t=culture">🎨 Arts, musique et lettres</a><a class="chip' + (t === "sport" ? " on" : "") + '" href="#/culture?t=sport">🏆 Jeux et sports</a><a class="chip" href="#/musique">🎶 L\'histoire de la musique</a></div>' +
      C.periodes.map(function (p) {
        return '<section class="bloc cu-periode" id="cu-' + p.id + '" style="--c:' + p.couleur + '"><header class="cu-tete"><span class="ico">' + p.ico + "</span><div><small>" + esc(p.dates) + "</small><h2>" + esc(p.titre) + "</h2></div></header><p>" + esc(p.texte) + "</p>" +
          (t !== "sport" ? "<h3>🎨 Arts, musique et lettres</h3><div class=\"grille\">" + p.culture.map(carteCulture).join("") + "</div>" : "") +
          (t !== "culture" ? "<h3>🏆 Jeux et sports</h3><div class=\"grille\">" + p.sport.map(carteCulture).join("") + "</div>" : "") + "</section>";
      }).join("") +
      '<section class="bloc"><h2>🌟 Les grandes figures</h2><div class="grille">' + figs.map(cartePers).join("") + "</div></section>" +
      (t !== "sport" && arts.length ? '<section class="bloc"><h2>🏺 Les trésors des arts du Congo</h2><div class="chips">' + arts.map(function (x) { return lienTresor(x.id); }).join("") + "</div></section>" : "") +
      '<section class="bloc"><h2>🕊️ Ce que la culture et le sport nous apprennent</h2><div class="grille">' + C.lecons.map(function (l) { return '<div class="carte-ui allie"><div class="pastille">' + l[0] + "</div><h3>" + esc(l[1]) + "</h3><p>" + esc(l[2]) + "</p></div>"; }).join("") + "</div></section>" +
      '<section class="bloc"><h2>🎬 En vidéo</h2>' + chipsYT(C.videos) + "</section>" +
      '<section class="bloc"><h2>🏛️ La société congolaise à travers l\'histoire</h2><p>Cinq autres histoires, des royaumes à 2026 :</p><div class="chips"><a class="chip" href="#/presse">📰 L\'histoire de la presse et ses grandes figures</a><a class="chip" href="#/education">🎓 L\'histoire de l\'éducation</a><a class="chip" href="#/sante">🩺 L\'histoire de la santé</a><a class="chip" href="#/partis">🗳️ L\'histoire des partis politiques</a><a class="chip" href="#/economie">💰 L\'histoire de l\'économie</a></div></section>' +
      '<div class="chips" style="margin:14px 0"><a class="chip" href="#/musique">🎶 L\'histoire de la musique congolaise</a><a class="chip" href="#/patrimoine?cat=arts">🏺 Le patrimoine</a><a class="chip" href="#/peuples">🗣️ Les peuples et leurs langues</a><a class="chip" href="#/royaumes">👑 Les royaumes</a><a class="chip" href="#/personnages?cat=sport">⚽ Les sportifs</a></div>' +
      listeSources(C.refs) + "</div>";
  };
  PAGES.culture.apres = function (_, q) { if (q.p) setTimeout(function () { var el = $("#cu-" + q.p); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80); };

  PAGES.musique = function (_, q) {
    var M = W.MUSIQUE; if (!M) return introuvable();
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/culture">Culture et sports</a> › L\'histoire de la musique</div>' +
      bandeau("#AD1457", "🎶", "Des tambours des royaumes à la rumba, patrimoine de l'humanité", "L'histoire de la musique congolaise", M.accroche,
        M.periodes.map(function (p) { return '<button class="btn btn-blanc" data-action="aller" data-cible="#mu-' + p.id + '">' + p.ico + " " + esc(p.dates) + "</button>"; }).join("") + '<button class="btn btn-jaune" data-action="aller" data-cible="#mu-ecouter">🎧 Les chansons de l\'histoire</button>' + actionsStd()) +
      tuiles([["5 siècles", "de musique, des royaumes à nos jours"], ["1948", "« Marie-Louise » de Wendo Kolosoy"], ["1960", "« Indépendance Cha Cha », hymne des indépendances"], ["2021", "la rumba entre au patrimoine de l'humanité (UNESCO)"]], "#AD1457") +
      '<div data-lecture><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur : la bande-son de l\'Afrique</h3>' + M.lecon.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(M.enfants) + "</p></div>" +
      '<section class="bloc"><h2>🕰️ La frise de la musique congolaise</h2><div class="mu-frise">' + M.periodes.map(function (p) { return '<button class="mu-etape" style="--c:' + p.couleur + '" data-action="aller" data-cible="#mu-' + p.id + '"><span>' + p.ico + "</span><b>" + esc(p.dates) + "</b><small>" + esc(p.titre) + "</small></button>"; }).join("") + "</div></section>" +
      M.periodes.map(function (p) {
        var figs = p.figures.map(function (id) { return PERS[id]; }).filter(Boolean);
        return '<section class="bloc cu-periode" id="mu-' + p.id + '" style="--c:' + p.couleur + '"><header class="cu-tete"><span class="ico">' + p.ico + "</span><div><small>" + esc(p.dates) + "</small><h2>" + esc(p.titre) + "</h2></div></header><p>" + esc(p.texte) + '</p><ul class="frise-liste">' +
          p.faits.map(function (f) { return "<li><b>" + esc(f[0]) + "</b> " + esc(f[1]) + " " + (f[2].length ? sourcesCourtes(f[2]) : "") + "</li>"; }).join("") + "</ul>" +
          (figs.length ? '<h3>🌟 Les artistes de cette époque</h3><div class="grille">' + figs.map(cartePers).join("") + "</div>" : "") + chipsLiens(p.liens, p.tresors) + "</section>";
      }).join("") +
      '<section class="bloc"><h2>📖 Les genres, du plus ancien au plus récent</h2><div class="table-wrap"><table class="tableau"><thead><tr><th>Genre</th><th>Époque</th><th>Ce qui le caractérise</th></tr></thead><tbody>' + M.genres.map(function (g) { return "<tr><td><b>" + esc(g[0]) + "</b></td><td>" + esc(g[1]) + "</td><td>" + esc(g[2]) + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
      '<section class="bloc" id="mu-ecouter"><h2>🎧 Écouter l\'histoire</h2><p>Chaque bouton ouvre une recherche sur YouTube, dans l\'ordre de l\'histoire.</p>' + chipsYT(M.ecouter) + "</section>" +
      '<div class="chips" style="margin:14px 0"><a class="chip" href="#/culture">🎭 Culture et sports</a><a class="chip" href="#/evenement/rumba">🎸 L\'âge d\'or de la rumba</a><a class="chip" href="#/evenement/rumba-unesco">🎶 La rumba à l\'UNESCO</a><a class="chip" href="#/evenement/rumba-afrique-est">🌍 La rumba en Afrique de l\'Est</a><a class="chip" href="#/personnages?cat=culture">🎤 Les artistes</a></div>' +
      listeSources(M.refs) + "</div>";
  };
  PAGES.musique.apres = function (_, q) { if (q.p) setTimeout(function () { var el = $("#mu-" + q.p); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80); };

  /* ================================================================
     HISTOIRES DE SOCIÉTÉ : presse, éducation, santé, partis politiques
     (données dans data-societe.js, même gabarit pour les quatre)
     ================================================================ */
  function pageTheme(D) {
    if (!D) return introuvable();
    var P = D.pre + "-", figs = (D.figures || []).map(function (id) { return PERS[id]; }).filter(Boolean);
    function cellule(c, i) { return Array.isArray(c) ? (c.length ? sourcesCourtes(c) : "") : (i === 0 ? "<b>" + esc(c) + "</b>" : esc(c)); }
    return '<div class="fil"><a href="#/">Accueil</a> › ' + (D.parent ? '<a href="' + D.parent[0] + '">' + esc(D.parent[1]) + "</a> › " : "") + esc(D.court) + "</div>" +
      bandeau(D.couleur, D.ico, D.sur, D.titre, D.accroche,
        D.periodes.map(function (p) { return '<button class="btn btn-blanc" data-action="aller" data-cible="#' + P + p.id + '">' + p.ico + " " + esc(p.dates) + "</button>"; }).join("") +
        (figs.length ? '<button class="btn btn-jaune" data-action="aller" data-cible="#' + P + 'figures">🌟 ' + esc(D.figTitre) + "</button>" : "") + actionsStd()) +
      tuiles(D.tuiles, D.couleur) +
      '<div data-lecture><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur : ' + esc(D.leconTitre) + "</h3>" + D.lecon.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(D.enfants) + "</p></div>" +
      '<section class="bloc"><h2>🕰️ La frise, époque par époque</h2><div class="mu-frise">' + D.periodes.map(function (p) { return '<button class="mu-etape" style="--c:' + p.couleur + '" data-action="aller" data-cible="#' + P + p.id + '"><span>' + p.ico + "</span><b>" + esc(p.dates) + "</b><small>" + esc(p.titre) + "</small></button>"; }).join("") + "</div></section>" +
      D.periodes.map(function (p) {
        return '<section class="bloc cu-periode" id="' + P + p.id + '" style="--c:' + p.couleur + '"><header class="cu-tete"><span class="ico">' + p.ico + "</span><div><small>" + esc(p.dates) + "</small><h2>" + esc(p.titre) + "</h2></div></header><p>" + esc(p.texte) + '</p><ul class="frise-liste">' +
          p.faits.map(function (f) { return "<li><b>" + esc(f[0]) + "</b> " + esc(f[1]) + " " + (f[2].length ? sourcesCourtes(f[2]) : "") + "</li>"; }).join("") + "</ul>" + chipsLiens(p.liens, []) + "</section>";
      }).join("") +
      (figs.length ? '<section class="bloc" id="' + P + 'figures"><h2>🌟 ' + esc(D.figTitre) + "</h2>" + (D.figIntro ? "<p>" + esc(D.figIntro) + "</p>" : "") + '<div class="grille">' + figs.map(cartePers).join("") + "</div></section>" : "") +
      (D.tables || []).map(function (t) {
        return '<section class="bloc" id="' + P + t.id + '"><h2>' + esc(t.titre) + "</h2>" + (t.intro ? "<p>" + esc(t.intro) + "</p>" : "") + '<div class="table-wrap"><table class="tableau"><thead><tr>' + t.cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
          t.lignes.map(function (l) { return "<tr>" + l.map(function (c, i) { return "<td>" + cellule(c, i) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div></section>";
      }).join("") +
      (D.debat ? '<div class="encadre debat"><h3>' + esc(D.debat.titre) + '</h3><ul class="puces">' + D.debat.points.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" + (D.debat.refs && D.debat.refs.length ? sourcesCourtes(D.debat.refs) : "") + "</div>" : "") +
      (D.videos ? '<section class="bloc"><h2>▶️ Voir et écouter</h2><p>Chaque bouton ouvre une recherche sur YouTube.</p>' + chipsYT(D.videos) + "</section>" : "") +
      '<div class="chips" style="margin:14px 0">' + D.chips.map(function (c) { return '<a class="chip" href="' + c[0] + '">' + esc(c[1]) + "</a>"; }).join("") + "</div>" +
      listeSources(D.refs) + "</div>";
  }
  [["presse", "PRESSE"], ["education", "EDUCATION"], ["sante", "SANTE"], ["partis", "PARTIS"], ["economie", "ECONOMIE"]].forEach(function (x) {
    PAGES[x[0]] = function () { return pageTheme(W[x[1]]); };
    PAGES[x[0]].apres = function (_, q) { var D = W[x[1]]; if (D && q.p) setTimeout(function () { var el = $("#" + D.pre + "-" + q.p); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80); };
  });

  /* ================================================================
     LES WAZALENDO : pourquoi des jeunes ont pris les armes + carte
     ================================================================ */
  function sitesTerr(z) { return (W.MAPPING ? W.MAPPING.sites : []).filter(function (s) { return z.terr.some(function (t) { return s.terr.indexOf(t) === 0; }); }); }
  /* Les auteurs des massacres, en clair (abréviations du rapport Mapping) */
  var AUTEURS_CLAIR = { APR: "armée rwandaise (APR)", AFDL: "AFDL", ANC: "RCD-Goma (ANC)", FAB: "armée burundaise (FAB)", UPDF: "armée ougandaise (UPDF)", FAZ: "armée zaïroise (FAZ)", FAC: "armée congolaise (FAC)", FRD: "FRD", FRPI: "FRPI", FNI: "FNI", UPC: "UPC", APC: "APC" };
  function auteursCourts(ss) {
    var vus = {}, l = [];
    ss.forEach(function (s) { s.auteurs.split(/,\s*|\s+et\s+|\/|\s+avec\s+/).forEach(function (t) { t = t.trim(); var k = (t.match(/^[A-Z][A-Z-]+/) || [t])[0]; var lab = AUTEURS_CLAIR[k] || t; if (lab && !vus[lab]) { vus[lab] = 1; l.push(lab); } }); });
    return l.join(", ");
  }
  /* Massacres du rapport Mapping où une armée étrangère est mise en cause */
  function bilanMapping() {
    var M = W.MAPPING; if (!M) return null;
    var re = /\bAPR\b|UPDF|\bFAB\b/, ss = M.sites.filter(function (s) { return re.test(s.auteurs) && s.n; });
    var par = {}, ordre = [];
    ss.forEach(function (s) { if (!par[s.auteurs]) { par[s.auteurs] = []; ordre.push(s.auteurs); } par[s.auteurs].push(s); });
    ordre.sort(function (a, b) { return sommeN(par[b]) - sommeN(par[a]); });
    return { n: sommeN(ss), tot: sommeN(M.sites), nb: ss.length, par: par, ordre: ordre };
  }
  function blocBilans(id) {
    var B = W.BILANS_AGRESSEURS; if (!B) return "";
    var bm = bilanMapping(), pc = bm ? Math.round(bm.n / bm.tot * 100) : 0;
    function ligne(r) { return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td><td><b>" + esc(r[2]) + "</b></td><td>" + esc(r[3]) + " " + sourcesCourtes(r[4]) + "</td></tr>"; }
    var tete = '<div class="table-wrap"><table class="tableau"><thead><tr><th>Date</th><th>Lieu</th><th>Morts</th><th>Ce qui s\'est passé · source</th></tr></thead><tbody>';
    return '<section class="bloc bilans" id="' + id + '"><h2>🔥 Les morts causés par les armées étrangères et leurs alliés</h2><p>' + esc(B.intro) + "</p>" +
      tuiles([[bm ? nf(bm.n) + "+" : "—", "morts au minimum dans les " + (bm ? bm.nb : 0) + " massacres du rapport Mapping où l'armée rwandaise est mise en cause, soit " + pc + " % des morts de la carte (1996-2003)"], ["10 000 – 15 000", "morts dont l'Ouganda doit réparation (Cour internationale de justice, 2022)"], ["≥ 319", "civils tués par le M23 et des soldats rwandais en juillet 2025 (ONU)"], ["≈ 3 000", "morts lors de la prise de Goma par l'AFC/M23 et l'armée rwandaise (2025)"]], "#7f0000") +
      B.groupes.map(function (g) {
        var tab = "";
        if (g.mapping && bm) tab = "<h4>📕 Le rapport Mapping de l'ONU (1993-2003) : les massacres où une armée étrangère est mise en cause</h4>" + '<div class="table-wrap"><table class="tableau"><thead><tr><th>Auteurs désignés par l\'ONU</th><th>Massacres</th><th>Morts au minimum</th></tr></thead><tbody>' +
          bm.ordre.map(function (a) { var l = bm.par[a]; return "<tr><td>" + esc(auteursCourts(l)) + "</td><td>" + l.map(function (s) { return '<a href="#/mapping?s=' + s.id + '">' + esc(s.villages.split(/[,;(]/)[0].trim()) + "</a>"; }).join(", ") + "</td><td><b>" + nf(sommeN(l)) + "</b></td></tr>"; }).join("") +
          "<tr><td><b>Total</b></td><td>" + bm.nb + " massacres</td><td><b>" + nf(bm.n) + "</b> sur " + nf(bm.tot) + " (" + pc + " %)</td></tr></tbody></table></div>" + sourcesCourtes(["mapping_fr"]);
        return '<div class="bilan-groupe" style="--c:' + g.couleur + '"><h3>' + g.ico + " " + esc(g.nom) + "</h3><p>" + esc(g.qui) + "</p>" + tab + (g.lignes.length ? tete + g.lignes.map(ligne).join("") + "</tbody></table></div>" : "") + "</div>";
      }).join("") +
      '<div class="encadre debat"><h3>⚖️ Comment lire ces chiffres</h3><ul class="puces">' + B.prudence.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" + sourcesCourtes(["irc2008"]) + "</div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(B.enfants) + "</p></div></section>";
  }
  PAGES.wazalendo = function (_, q) {
    var Z = W.WAZALENDO; if (!Z) return introuvable();
    var sel = Z.zones.filter(function (z) { return z.id === q.z; })[0];
    function panneau(z) {
      var ss = sitesTerr(z), n = sommeN(ss);
      return '<article class="wz-panneau" id="wz-' + z.id + '"><div class="wz-tete">' + figure("kivu", z.wiki, "Territoire de " + z.nom + " (" + z.prov + ")", "", "📍") +
        "<div><p class=\"date\">📍 " + esc(z.prov) + "</p><h3>Territoire de " + esc(z.nom) + "</h3><p>" + esc(z.texte) + "</p>" +
        (n ? '<p class="wz-morts">🕯️ <b>' + nf(n) + "</b> victimes au minimum dans " + ss.length + " massacres commis dans ce territoire entre 1993 et 2003 (rapport Mapping de l'ONU). Auteurs : " + esc(auteursCourts(ss)) + ".</p>" : "") + "</div></div>" +
        "<h4>✊ Les groupes et leurs chefs (selon les rapports cités)</h4><ul class=\"puces\">" + z.groupes.map(function (g) { return "<li><b>" + esc(g[0]) + "</b> — " + esc(g[1]) + " " + sourcesCourtes([g[2]]) + "</li>"; }).join("") + "</ul>" +
        (ss.length || z.morts.length ? '<h4>🕯️ Les victimes des massacres dans ce territoire, et leurs auteurs</h4><p class="note-limite">Ces morts ne sont pas causés par les Wazalendo : la colonne « Auteurs » donne les responsables désignés par l\'ONU et par les enquêtes citées.</p><div class="table-wrap"><table class="tableau"><thead><tr><th>Date</th><th>Lieu</th><th>Victimes</th><th>Auteurs</th></tr></thead><tbody>' +
          ss.map(function (s) { return '<tr><td>' + esc(s.date) + '</td><td><a href="#/mapping?s=' + s.id + '">' + esc(s.villages) + "</a></td><td><b>" + (s.n ? nf(s.n) : "—") + "</b> " + (s.n ? "" : "<small>" + esc(s.vict) + "</small>") + "</td><td>" + esc(s.auteurs) + "</td></tr>"; }).join("") +
          z.morts.map(function (m) { return "<tr><td>" + esc(m[0]) + "</td><td>" + esc(m[1]) + "</td><td><b>" + esc(m[2]) + "</b></td><td>" + esc(m[3]) + " " + sourcesCourtes([m[4]]) + "</td></tr>"; }).join("") + "</tbody></table></div>" : "") +
        '<div class="chips"><a class="chip carte-chip" href="' + lienCarte(z.c[0], z.c[1], z.nom) + '">🗺️ Le territoire sur la grande carte</a><a class="chip" target="_blank" rel="noopener" href="' + urlYT("Wazalendo " + z.nom) + '">▶️ Reportages vidéo ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlCommons(z.nom + " " + z.prov) + '">📷 Photos ↗</a></div></article>';
    }
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/dossier/resistance">La résistance</a> › Les Wazalendo</div>' +
      bandeau("#1B5E20", "✊", "Nord-Kivu · Sud-Kivu · depuis 2022 · racines depuis 1996", "Les Wazalendo : pourquoi des jeunes de l'Est ont pris les armes", "Des enfants nés pendant la guerre ont grandi sans père ni mère. Quand ils ont demandé où étaient leurs parents, on leur a répondu : tués par les agresseurs. Voici leur histoire, territoire par territoire, avec les chiffres, les noms et les preuves.",
        '<button class="btn btn-jaune" data-action="aller" data-cible="#wz-carte-bloc">🗺️ La carte des Wazalendo</button><button class="btn btn-blanc" data-action="aller" data-cible="#wz-declarations">🎙️ Ce qu\'ont dit les dirigeants</button><button class="btn btn-blanc" data-action="aller" data-cible="#wz-bilans">🔥 Les morts causés par les agresseurs</button>' + (Z.distinction ? '<button class="btn btn-blanc" data-action="aller" data-cible="#wz-distinction">🔎 Maï-Maï ou Wazalendo ?</button>' : "") + actionsStd()) +
      tuiles(Z.chiffres, "#1B5E20") +
      '<div data-lecture><section class="bloc article"><div><div class="encadre professeur intro-prof"><h3>🎓 Le mot du professeur : une génération née dans la guerre</h3>' +
      "<p>Chers élèves, la guerre de l'Est dure depuis plus de trente ans. Un enfant né à Rutshuru en 1996, à Kasika en 1998 ou à Shabunda en 2005 a aujourd'hui entre 20 et 30 ans. Beaucoup de ces jeunes n'ont jamais connu leurs parents. Ils ont grandi dans des camps de déplacés, dans la pauvreté, sans école, en entendant toujours la même réponse : « ton père, ta mère, tes frères ont été tués par ceux qui sont venus avec des fusils ».</p>" +
      "<p>Quand les agresseurs reviennent, ces jeunes n'ont plus rien à perdre. Ils prennent les armes pour défendre ce qui leur reste : leur terre, leur village, leur culture, leurs morts. C'est ainsi qu'est né, en 2005, le mouvement des Raïa Mutomboki, « les citoyens en colère », après un massacre à Shabunda. C'est ainsi qu'en 2022, après le retour du M23 et le massacre de Kishishe, des milliers de jeunes ont rejoint les Wazalendo, « les patriotes ».</p>" +
      "<p>Le professeur vous doit la vérité entière, car c'est elle qui rend notre cause forte. La responsabilité première de cette guerre revient aux agresseurs : l'AFC/M23 et l'armée rwandaise qui la soutient, selon les experts de l'ONU. L'ONU signale aussi que certains combattants, dans des groupes précis, ont commis des abus ; ces actes ne sont pas ceux de toute une jeunesse qui défend sa terre, et l'État congolais lui-même les sanctionne. La douleur explique la colère ; elle n'excuse jamais le crime. Et tant que les massacres continueront et resteront impunis, de nouveaux orphelins prendront les armes : c'est pourquoi la paix exige d'abord la justice.</p></div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>Dans l\'Est du Congo, des soldats venus d\'ailleurs ont attaqué des villages pendant très longtemps. Beaucoup d\'enfants ont perdu leurs parents. Devenus grands, certains ont décidé de défendre leur village : on les appelle les Wazalendo, « les patriotes ». Un vrai patriote protège tous les habitants, de toutes les tribus.</p></div></div>' +
      '<aside class="cote">' + figure("resistance", "fr:Wazalendo;en:Wazalendo", "Les Wazalendo, « les patriotes »") + "</aside></section>" +
      '<section class="bloc"><h2>🕯️ De massacre en massacre : la chaîne qui pousse les jeunes à s\'armer</h2><ul class="frise-liste">' + Z.chaine.map(function (c) { return "<li><b>" + esc(c[0]) + " · " + esc(c[1]) + "</b> " + esc(c[2]) + " " + sourcesCourtes([c[3]]) + "</li>"; }).join("") + "</ul></section>" +
      blocBilans("wz-bilans") +
      (Z.distinction ? '<section class="bloc" id="wz-distinction"><h2>🔎 Maï-Maï ou Wazalendo ? Ne pas confondre</h2><p>' + esc(Z.distinction.intro) + '</p><div class="table-wrap"><table class="tableau"><thead><tr><th></th><th>💧 Maï-Maï</th><th>🇨🇩 Wazalendo</th></tr></thead><tbody>' + Z.distinction.lignes.map(function (l) { return "<tr><td><b>" + esc(l[0]) + "</b></td><td>" + esc(l[1]) + "</td><td>" + esc(l[2]) + "</td></tr>"; }).join("") + '</tbody></table></div><div class="encadre saviez"><h3>⚖️ La frontière légale</h3><p>' + esc(Z.distinction.attention) + "</p></div>" + sourcesCourtes(Z.distinction.refs) + "</section>" : "") +
      '<section class="bloc" id="wz-carte-bloc"><div class="titre-bloc"><div><h2>🗺️ La carte des Wazalendo, territoire par territoire</h2><p>Touchez un territoire : vous verrez les groupes qui s\'y battent, les noms de leurs chefs et commandants, et les victimes des massacres commis dans ses villages, avec le nom de leurs auteurs.</p></div></div>' +
      '<div class="chips">' + Z.zones.map(function (z) { return '<a class="chip' + (sel === z ? " on" : "") + '" href="#/wazalendo?z=' + z.id + '">📍 ' + esc(z.nom) + "</a>"; }).join("") + '</div><div id="wz-carte" style="margin-top:12px"></div>' +
      (sel ? panneau(sel) : '<p class="vide">👆 Choisissez un territoire sur la carte ou dans la liste.</p>') + "</section>" +
      '<section class="bloc"><h2>📋 Tous les territoires</h2><div class="grille">' + Z.zones.map(function (z) { var n = sommeN(sitesTerr(z)); return '<a class="carte-ui" style="--c:#1B5E20" href="#/wazalendo?z=' + z.id + '"><div class="date">📍 ' + esc(z.prov) + "</div><h3>" + esc(z.nom) + "</h3><p>" + z.groupes.map(function (g) { return esc(g[0].split(" (")[0]); }).join(" · ") + "</p>" + (n ? '<p class="date">🕯️ ' + nf(n) + " victimes de massacres (1993-2003) · auteurs : " + esc(auteursCourts(sitesTerr(z))) + "</p>" : "") + "</a>"; }).join("") + "</div></section>" +
      '<section class="bloc" id="wz-declarations"><h2>🎙️ Ce qu\'ont dit et décidé les dirigeants du Congo</h2>' + Z.declarations.map(function (d) {
        return '<div class="encadre pourquoi"><h3>' + esc(d.qui) + "</h3><p class=\"date\">📅 " + esc(d.quand) + " · " + esc(d.ou) + "</p><p>" + esc(d.quoi) + "</p>" + sourcesCourtes(d.refs) + '<div class="chips"><a class="chip" target="_blank" rel="noopener" href="' + urlYT(d.yt) + '">▶️ Voir la déclaration en vidéo ↗</a></div></div>';
      }).join("") + "</section>" +
      (Z.agresseurs ? '<section class="bloc"><h2>🔥 La cause première : les crimes des agresseurs</h2><p>Les Wazalendo n\'existeraient pas sans l\'agression. Voici ce que l\'ONU établit sur ceux qui ont attaqué le Congo.</p><div class="grille">' + Z.agresseurs.map(function (r) { return '<div class="carte-ui"><h3>' + esc(r[0]) + "</h3><p>" + esc(r[1]) + "</p>" + sourcesCourtes([r[2]]) + "</div>"; }).join("") + "</div></section>" : "") +
      '<section class="bloc"><h2>🔬 Ce que disent les chercheurs et l\'ONU</h2><div class="grille">' + Z.recherche.map(function (r) { return '<div class="carte-ui allie"><h3>' + esc(r[0]) + "</h3><p>" + esc(r[1]) + "</p>" + sourcesCourtes([r[2]]) + "</div>"; }).join("") + "</div></section>" +
      '<section class="bloc"><div class="encadre debat"><h3>⚖️ Ce que les rapports reprochent à certains groupes</h3><p>Ces faits concernent des groupes et des personnes précis, nommés par l\'ONU et Human Rights Watch, et non l\'ensemble des jeunes qui défendent leur terre. Les citer permet de faire le tri : honorer ceux qui protègent, sanctionner ceux qui abusent.</p><ul class="puces">' + Z.derives.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div></section>" +
      '<section class="bloc"><h2>🕊️ Comment briser le cycle</h2><div class="grille">' + Z.lecons.map(function (l) { return '<div class="carte-ui allie"><div class="pastille">' + l[0] + "</div><h3>" + esc(l[1]) + "</h3><p>" + esc(l[2]) + "</p></div>"; }).join("") + "</div>" +
      '<div class="chips" style="margin-top:12px"><a class="chip" href="#/dossier/resistance">✊ La résistance du peuple congolais</a><a class="chip" href="#/mapping">🕯️ Le rapport Mapping</a><a class="chip" href="#/accords">🕊️ Les accords de paix</a><a class="chip" href="#/evenement/wazalendo-2022">📖 Pinga, mai 2022</a></div></section></div>' +
      '<section class="bloc"><h2>🎬 En vidéo</h2>' + chipsYT([["Discours de Félix Tshisekedi, 3 novembre 2022", "Tshisekedi adresse à la nation 3 novembre 2022"], ["Les Wazalendo face au M23", "Wazalendo M23 reportage"], ["Le ministre de la Défense et les Wazalendo", "ministre de la Défense RDC Wazalendo déclaration"], ["La Réserve armée de la défense", "Réserve armée de la défense RDC"], ["Le massacre de Kishishe", "massacre Kishishe 2022"], ["Les Raïa Mutomboki", "Raia Mutomboki Shabunda"]]) + "</section>" +
      '<section class="bloc">' + listeSources(Z.refs) + "</section>";
  };
  PAGES.wazalendo.apres = function (_, q) {
    var Z = W.WAZALENDO; if (!Z) return;
    var pts = Z.zones.map(function (z) { var n = sommeN(sitesTerr(z)); return { lat: z.c[0], lon: z.c[1], label: z.nom, href: "#/wazalendo?z=" + z.id, color: z.id === q.z ? "#F9A825" : "#1B5E20", r: 1.3 + Math.min(1.6, Math.sqrt(n) / 30) }; });
    $("#wz-carte").innerHTML = blocCarte({ points: pts, id: "carte-wz" }, "✊ Les territoires où combattent les Wazalendo — touchez un point.");
    activerCarte($("#carte-wz"));
    if (q.z || q.v) setTimeout(function () { var el = $(q.z ? "#wz-" + q.z : "#wz-" + q.v); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
  };

  /* ================================================================
     POSE TA QUESTION : moteur de questions-réponses hors ligne
     ================================================================ */
  var STOP = {};
  ("a au aux avec ce ces cet cette c ca d dans de des du elle elles en est et etaient etait etre eu fait faire il ils je j l la le les leur leurs lui ma mais me mes moi mon ne ni nos notre nous on ou par pas pour qu que qui quoi quel quelle quels quelles quand comment combien pourquoi ou sa se ses son sont sur ta te tes toi ton tu un une vos votre vous y the of and is was what who when where why how many does did are svp stp dis moi donne explique raconte parle peux tu est-ce rdc congo congolais congolaise republique democratique pays la-bas t il-y-a y-a avoir ont a-t-il a-t-elle vrai").split(" ").forEach(function (w) { STOP[w] = 1; });
  function racine(w) { return w.length > 4 ? w.replace(/(ements|ement|ations|ation|issements|euses|euse|eurs|eur|iques|ique|ismes|isme|istes|iste|aux|ees|es|s|x|e)$/, "") : w.replace(/s$/, ""); }
  function motsQ(s) { return norm(s).replace(/[^a-z0-9]+/g, " ").split(" ").filter(function (w) { return w && !STOP[w] && (w.length > 1 || /\d/.test(w)); }).map(racine); }
  var INDEX = null;
  function construireIndex() {
    var docs = [];
    function ajout(type, icone, titre, href, texte, cles, refs, extra) {
      var tt = motsQ(titre), body = motsQ(texte), kk = motsQ(cles || "");
      var cpt = {}; body.forEach(function (w) { cpt[w] = (cpt[w] || 0) + 1; });
      var st = {}; tt.forEach(function (w) { st[w] = 1; }); var sk = {}; kk.forEach(function (w) { sk[w] = 1; });
      docs.push({ type: type, icone: icone, titre: titre, href: href, texte: texte, refs: refs || [], t: st, k: sk, c: cpt, x: extra || {} });
    }
    (W.FAQ || []).forEach(function (f) { ajout("faq", "💡", f.q, f.h, f.r, f.k, f.refs, { faq: f }); });
    EVTS.forEach(function (e) { ajout("evt", e.icone, e.titre, "#/evenement/" + e.id, [e.resume, e.recit.join(" "), e.saviez, e.pourquoi].join(" "), [e.date, e.lieu].join(" "), W.SOURCES_EVENEMENTS[e.id], { date: e.date }); });
    W.PERSONNAGES.forEach(function (p) { ajout("pers", p.emoji, p.nom, "#/personnage/" + p.id, [p.role, p.bio].join(" "), p.dates + " " + p.role, p.refs, { date: p.dates }); });
    W.DOSSIERS.forEach(function (d) { ajout("dos", d.icone, d.titre, "#/dossier/" + d.id, [d.accroche, d.intro.join(" ")].concat((d.sections || []).map(function (s) { return s.titre + ". " + s.texte; })).join(" "), "", d.refs); });
    W.ROYAUMES.forEach(function (r) { ajout("roy", r.emoji, r.nom, "#/royaume/" + r.id, [r.titre + ".", r.resume, "Capitale : " + r.capitale + ".", "Période : " + r.periode + ".", r.origine, r.administration, r.defense, r.economie, r.culture, r.chute].filter(Boolean).join(" "), "royaume empire fondateur fonde capitale " + (r.figures || []).join(" "), r.refs, { date: r.periode }); });
    W.GEO.provinces.forEach(function (p) { ajout("prov", "📍", "Province : " + p.nom, "#/province/" + p.id, ["Chef-lieu : " + p.chef + ".", [].concat(p.histoire || []).join(" "), (p.quartiers || []).map(function (x) { return Array.isArray(x) ? x.join(" : ") : (x.nom ? x.nom + " : " + (x.texte || "") : String(x)); }).join(". ")].join(" "), "province chef-lieu ville " + p.chef, p.refs); (p.quartiers || []).forEach(function (x) { if (Array.isArray(x)) ajout("prov", "🏘️", x[0] + " (" + p.nom + ")", "#/province/" + p.id, x[1], "quartier village localite territoire commune " + p.nom, p.refs); }); });
    (W.PRESIDENTS || []).forEach(function (p) { ajout("pres", "🏛️", p.nom + " (" + p.mandat + ")", "#/president/" + p.id, [p.titre, p.resume, p.contexte, p.verdict].concat(p.positif.map(function (x) { return x.join(" : "); }), p.negatif.map(function (x) { return x.join(" : "); })).join(" "), "president chef de l'etat", p.refs); });
    (W.AGRESSIONS || []).forEach(function (a) { ajout("agr", a.icone, a.nom, "#/agressions", [a.resume, a.faits.join(" "), a.reconnu].join(" "), "agression agresseur", a.refs); });
    W.PATRIMOINE.forEach(function (x) { ajout("pat", "🏺", x.titre, "#/tresor/" + x.id, [x.lieu, x.accroche, x.texte].join(" "), x.cat, x.refs); });
    W.SITES.forEach(function (x) { ajout("site", "🧭", x.nom, "#/site/" + x.id, [x.lieu, x.texte].join(" "), "tourisme visiter", x.refs); });
    W.RESSOURCES.forEach(function (r) { ajout("res", r.emoji, r.nom, "#/richesses?r=" + r.id, [r.texte, (r.decision || ""), (r.danger || "")].concat((r.gisements || []).map(function (g) { return g.join(" : "); }), (r.chiffres || []).map(function (c) { return c.join(" "); }), r.lieux.map(function (l) { return l[2]; })).join(" "), "richesse minerai mine production reserve", r.refs); });
    if (W.MAPPING) W.MAPPING.sites.forEach(function (s) { ajout("mp", "🕯️", "Massacre : " + s.villages.split(/[,;(]/)[0].trim() + " (" + s.date + ")", "#/mapping?s=" + s.id, [s.vict + ".", "Territoire de " + s.terr + ", " + s.prov + ".", "Auteurs selon le rapport Mapping : " + s.auteurs + ".", "Victimes : " + s.cibles + ".", s.txt].join(" "), "massacre tues morts victimes " + s.terr + " " + s.villages, ["mapping_fr"], { date: s.date }); });
    (W.AUTRES_MASSACRES || []).forEach(function (m) { ajout("ms", "🕯️", "Massacre : " + m[1] + " (" + m[0] + ")", m[1].indexOf("Kasaï") >= 0 ? "#/mapping?v=1" : "#/mapping?v=1", m[1] + " (" + m[0] + ") : " + m[2] + " morts. Victimes : " + m[3] + ". Auteurs : " + m[4] + ".", "massacre tues morts victimes bilan " + m[1], [m[5]], { date: m[0] }); });
    (W.ACCORDS || []).forEach(function (a) { ajout("acc", a.icone, a.nom + " (" + Math.floor(a.annee) + ")", "#/accords", ["Signataires : " + a.signataires + ".", a.simple, a.resultat, a.promesses.join(" ")].join(" "), "accord paix negociation signe signataires signature qui a signe", a.refs, { date: a.date }); });
    if (W.CULTURE) W.CULTURE.periodes.forEach(function (p) { p.culture.concat(p.sport).forEach(function (x) { ajout("cul", p.ico, x[0] + " (" + p.dates + ")", "#/culture?p=" + p.id, x[1], "culture sport art " + p.titre, x[2]); }); });
    if (W.MUSIQUE) W.MUSIQUE.periodes.forEach(function (p) { p.faits.forEach(function (f) { ajout("mus", "🎶", f[0] + " (" + p.dates + ")", "#/musique?p=" + p.id, f[1], "musique congolaise rumba chanson " + p.titre, f[2]); }); });
    [["pre", W.PRESSE, "presse journal journaliste radio television media"], ["edu", W.EDUCATION, "ecole education enseignement universite eleves"], ["san", W.SANTE, "sante medecine maladie epidemie hopital soins"], ["par", W.PARTIS, "parti politique elections opposition pouvoir"], ["eco", W.ECONOMIE, "economie monnaie argent mines commerce dette inflation"]].forEach(function (t) {
      var D = t[1]; if (!D) return;
      D.periodes.forEach(function (p) { p.faits.forEach(function (f) { ajout(t[0], D.ico, f[0] + " (" + p.dates + ")", "#/" + D.cle + "?p=" + p.id, f[1], t[2] + " " + p.titre, f[2]); }); });
    });
    (W.PEUPLES || []).forEach(function (p) { ajout("peu", "🗣️", p.nom, "#/peuples?p=" + p.id, [p.txt, "Langue : " + p.langue + ".", p.berceau, "Territoires : " + p.terr.join(", ") + "."].join(" "), "peuple tribu ethnie langue origine berceau " + p.aussi + " " + p.langue, W.PEUPLES_REFS.slice(0, 2)); });
    TER.unites.forEach(function (u) { ajout("ter", "🧭", titreUnite(u), hrefUnite(u), [titreUnite(u) + ", province : " + (PROV[u.prov] ? PROV[u.prov].nom : "") + ".", u.note, u.loc.length ? "Localités : " + u.loc.map(function (l) { return l[0]; }).join(", ") + "." : "", ((W.COMMUNES || {})[u.id] || []).length ? "Communes : " + W.COMMUNES[u.id].map(function (c) { return Array.isArray(c) ? c[0] : c; }).join(", ") + "." : ""].join(" "), "territoire ville commune quartier village localite " + u.nom, ["geoboundaries", "geonames"]); });
    if (W.WAZALENDO) W.WAZALENDO.zones.forEach(function (z) { ajout("wz", "✊", "Wazalendo du territoire de " + z.nom, "#/wazalendo?z=" + z.id, [z.texte].concat(z.groupes.map(function (g) { return g[0] + " : " + g[1] + "."; })).join(" "), "wazalendo groupe chef commandant " + z.nom, W.WAZALENDO.refs.slice(0, 3)); });
    if (W.NATIONALITE) W.NATIONALITE.lois.forEach(function (l) { ajout("loi", "📜", l.titre, "#/nationalite", [l.effet].concat(l.extraits.map(function (x) { return x[0] + " : " + x[1]; })).join(" "), "loi nationalite " + l.annee, [l.source]); });
    W.GLOSSAIRE.forEach(function (g) { ajout("glo", "🔤", g[0], "#/glossaire", g[0] + " : " + g[1], "definition mot signifie veut dire", []); });
    var df = {}; docs.forEach(function (d) { var vu = {}; Object.keys(d.c).concat(Object.keys(d.t), Object.keys(d.k)).forEach(function (w) { if (!vu[w]) { vu[w] = 1; df[w] = (df[w] || 0) + 1; } }); });
    INDEX = { docs: docs, df: df, n: docs.length };
  }
  var TYPES_Q = { faq: "Réponse rapide", evt: "Histoire", pers: "Personnalité", dos: "Grand dossier", roy: "Royaume", prov: "Province", pres: "Président", agr: "Agression", pat: "Patrimoine", site: "Tourisme", res: "Richesse naturelle", mp: "Rapport Mapping", ms: "Massacre documenté (ONU, ONG)", acc: "Accord de paix", wz: "Wazalendo", peu: "Peuple et langue", cul: "Culture et sport", mus: "Histoire de la musique", pre: "Histoire de la presse", edu: "Histoire de l'éducation", san: "Histoire de la santé", par: "Histoire des partis politiques", eco: "Histoire de l'économie", ter: "Territoire ou ville", loi: "Loi officielle", glo: "Glossaire" };
  function intention(q) {
    var n = norm(q);
    if (/^(qui|who)\b/.test(n)) return "qui";
    if (/^(quand|en quelle annee|a quelle date|when)\b/.test(n) || /\bquelle (annee|date)\b/.test(n)) return "quand";
    if (/^(ou|where)\b/.test(n) || /\bou (se trouve|trouve|est|sont|vit|vivent)\b/.test(n)) return "ou";
    if (/^(combien|how many|how much)\b/.test(n) || /\b(nombre|chiffre|bilan)\b/.test(n)) return "combien";
    if (/^(pourquoi|why)\b/.test(n)) return "pourquoi";
    return "";
  }
  var BONUS = { qui: { pers: 1.5, pres: 1.4, faq: 1.1 }, quand: { evt: 1.4, acc: 1.2, faq: 1.1 }, ou: { prov: 1.3, site: 1.3, res: 1.2, mp: 1.1, ms: 1.1, faq: 1.1 }, combien: { faq: 1.3, mp: 1.3, ms: 1.3, res: 1.2 }, pourquoi: { dos: 1.3, evt: 1.2, faq: 1.2 } };
  function chercher(question) {
    if (!INDEX) construireIndex();
    var mots = unique(motsQ(question)); if (!mots.length) return { mots: [], res: [] };
    var I = INDEX, it = intention(question), bonus = BONUS[it] || {};
    var idf = {}; mots.forEach(function (w) { idf[w] = Math.log(1 + I.n / (1 + (I.df[w] || 0))); });
    var tot = mots.reduce(function (s, w) { return s + idf[w]; }, 0);
    var res = I.docs.map(function (d) {
      var s = 0, couverts = 0;
      var nt = 0, ntit = Object.keys(d.t).length || 1;
      mots.forEach(function (w) { var v = (d.t[w] ? 6 : 0) + (d.k[w] ? 4 : 0) + Math.min(d.c[w] || 0, 4); if (d.t[w]) nt++; if (v) { couverts += idf[w]; s += idf[w] * v; } });
      if (!s) return null;
      if (nt) s *= 1 + 0.9 * (nt / ntit);
      s *= 0.4 + 0.6 * (couverts / tot);
      s *= bonus[d.type] || 1;
      if (d.type === "faq") s *= 1.15;
      return { d: d, s: s, cov: couverts / tot };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
    return { mots: mots, idf: idf, res: res, it: it };
  }
  function meilleuresPhrases(d, mots, idf, it) {
    var brut = d.texte.replace(/\s+/g, " ").match(/[^.!?…]+(?:[.!?…]+|$)/g) || [d.texte], ph = [];
    /* Ne pas couper après une abréviation (« 29 nov. », « av. J.-C. », « art. 15 », « Mgr. ») */
    brut.forEach(function (p) {
      var prec = ph[ph.length - 1];
      if (prec && (/(^|[\s(])(janv|févr|avr|juil|sept|oct|nov|déc|av|apr|env|art|cf|gén|col|Mgr|Dr|St|n°|p|vol|éd)\.\s*$/i.test(prec) || /(^|[\s(.-])[A-ZÀ-Ý]\.\s*$/.test(prec) || /^\s*[a-zà-ÿ0-9–-]/.test(p))) ph[ph.length - 1] = prec + p;
      else ph.push(p);
    });
    var sc = ph.map(function (p, i) {
      var m = motsQ(p), vu = {}, s = 0; m.forEach(function (w) { if (idf[w] && !vu[w]) { vu[w] = 1; s += idf[w]; } });
      if (it === "quand" && /\b(1[0-9]{3}|20[0-9]{2})\b/.test(p)) s *= 1.5;
      if (it === "combien" && /\d/.test(p)) s *= 1.5;
      return { p: p.trim(), s: s - i * 0.01, i: i };
    }).filter(function (x) { return x.s > 0 && x.p.length > 25; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 2).sort(function (a, b) { return a.i - b.i; });
    return sc.length ? sc.map(function (x) { return x.p; }).join(" ") : d.texte.slice(0, 280) + (d.texte.length > 280 ? "…" : "");
  }
  function surligner(txt, mots) {
    var h = esc(txt);
    mots.filter(function (w) { return w.length > 2; }).forEach(function (w) {
      h = h.replace(new RegExp("(^|[^\\wÀ-ÿ])(" + w.split("").map(function (c) { return "[" + c + (({ a: "àâä", e: "éèêë", i: "îï", o: "ôö", u: "ùûü", c: "ç" })[c] || "") + "]"; }).join("") + "[\\wÀ-ÿ]*)", "gi"), "$1<mark>$2</mark>");
    });
    return h;
  }
  var SUGGESTIONS = ["Quelle est la capitale de la RDC ?", "Qui était Patrice Lumumba ?", "Quand le Congo est-il devenu indépendant ?", "Combien de personnes ont été tuées à Kasika ?", "Pourquoi les Wazalendo ont-ils pris les armes ?", "Qu'est-ce que le rapport Mapping ?", "Où trouve-t-on le coltan ?", "Combien de provinces compte la RDC ?", "Qui a signé l'accord de Lusaka ?", "La nationalité a-t-elle été retirée en 1981 ?", "Qui est Guidon Shimiray ?", "Qu'a fait Léopold II au Congo ?"];
  function boiteQuestion(v, grand) {
    return '<form class="question' + (grand ? " grande" : "") + '" onsubmit="event.preventDefault();var v=this.q.value.trim();if(v)location.hash=\'#/recherche?q=\'+encodeURIComponent(v)"><span class="q-ico">❓</span><input name="q" type="search" placeholder="Pose ta question sur le Congo : « Qui était Kimpa Vita ? »" value="' + esc(v || "") + '" aria-label="Pose ta question"><button class="btn btn-jaune">Répondre</button></form>';
  }
  function chipsSuggestions(n) { return '<div class="chips">' + SUGGESTIONS.slice(0, n || 12).map(function (s) { return '<a class="chip" href="#/recherche?q=' + enc(s) + '">💬 ' + esc(s) + "</a>"; }).join("") + "</div>"; }
  PAGES.recherche = function (_, q) {
    var v = q.q || "";
    if (!v.trim()) return '<h1>❓ Pose ta question sur le Congo</h1>' + boiteQuestion("", true) +
      '<p class="intro-prof">Écris une question comme tu la poserais à ton professeur : l\'application cherche la réponse dans ses ' + (INDEX ? INDEX.n : "milliers de") + " fiches (histoires, personnalités, provinces, rapports de l'ONU, lois, accords, richesses…) et te donne la réponse avec ses sources.</p><h2>Exemples de questions</h2>" + chipsSuggestions();
    var r = chercher(v), top = r.res[0];
    var reponse = "";
    if (top && (top.cov >= 0.5 || top.d.type === "faq" && top.cov >= 0.34)) {
      var d = top.d, faq = d.type === "faq";
      reponse = '<div class="reponse"><div class="rep-tete"><span>' + d.icone + "</span><div><small>" + (faq ? "💡 Réponse" : "💡 Réponse trouvée dans : " + TYPES_Q[d.type]) + "</small><h2>" + esc(d.titre) + "</h2></div></div>" +
        "<p>" + surligner(faq ? d.texte : meilleuresPhrases(d, r.mots, r.idf, r.it), r.mots) + "</p>" +
        (d.refs && d.refs.length ? sourcesCourtes(d.refs.slice(0, 4)) : "") +
        '<div class="chips"><a class="chip" href="' + d.href + '">📖 ' + (faq ? "En savoir plus" : "Lire la fiche complète") + " →</a></div>" +
        (top.cov < 0.8 ? '<p class="rep-note">ℹ️ La réponse correspond à une partie de votre question. Regardez aussi les autres résultats ci-dessous.</p>' : "") + "</div>";
    } else reponse = '<div class="reponse vide-rep"><h2>🤔 Je n\'ai pas trouvé de réponse sûre</h2><p>L\'application ne répond que lorsqu\'elle trouve une source dans ses fiches : elle n\'invente jamais. Essayez avec d\'autres mots (un nom, un lieu, une date), ou consultez les pistes ci-dessous.</p></div>';
    var autres = r.res.slice(reponse.indexOf("vide-rep") >= 0 ? 0 : 1).filter(function (x) { return x.s > (top ? top.s * 0.12 : 0); }).slice(0, 12);
    return '<h1>❓ « ' + esc(v) + " »</h1>" + boiteQuestion(v) + reponse +
      (autres.length ? '<section class="bloc"><h2>📚 Pour aller plus loin</h2><div class="resultats">' + autres.map(function (x) {
        return '<a class="resultat" href="' + x.d.href + '"><span class="r-ico">' + x.d.icone + '</span><div><small>' + TYPES_Q[x.d.type] + (x.d.x.date ? " · " + esc(x.d.x.date) : "") + "</small><h3>" + esc(x.d.titre) + "</h3><p>" + surligner(meilleuresPhrases(x.d, r.mots, r.idf, r.it).slice(0, 220), r.mots) + "</p></div></a>";
      }).join("") + "</div></section>" : "") +
      '<section class="bloc"><h2>🔎 Chercher ailleurs</h2><div class="chips"><a class="chip" target="_blank" rel="noopener" href="' + urlWiki(v) + '">📘 Wikipédia ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlYT(v + " RDC") + '">▶️ YouTube ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlOSMRecherche(v + ", République démocratique du Congo") + '">🗺️ Un lieu sur la carte ↗</a></div><h3 style="margin-top:18px">Autres questions</h3>' + chipsSuggestions(8) + "</section>";
  };

  /* ================================================================
     PATRIMOINE : statues, monuments, arts, faune, nature
     ================================================================ */
  PAGES.patrimoine = function (_, q) {
    var cats = W.CATEGORIES_PATRIMOINE;
    var pts = W.PATRIMOINE.map(function (t) { return { lat: t.c[0], lon: t.c[1], label: t.titre, href: "#/tresor/" + t.id, color: CATPAT[t.cat].couleur }; });
    return '<div class="fil"><a href="#/">Accueil</a> › Patrimoine</div>' +
      bandeau("#6A1B9A", "🏛️", "Statues · monuments · chefs-d'œuvre · faune · nature", "Le patrimoine du Congo", "Des statues de bronze aux masques des ancêtres, de l'okapi au fleuve géant : voici les trésors qui font la fierté de chaque Congolais et l'admiration du monde.", '<a class="btn btn-jaune" href="#/tourisme">🧭 Les visiter : carte touristique</a><a class="btn btn-blanc" href="#/richesses">💎 Richesses naturelles</a>' + actionsStd()) +
      '<div class="chips sous-nav">' + cats.map(function (c) { return '<a class="chip" style="--c:' + c.couleur + '" href="#/patrimoine?cat=' + c.id + '">' + c.icone + " " + esc(c.titre) + "</a>"; }).join("") + "</div>" +
      '<section class="bloc">' + blocCarte({ points: pts, cadre: [-20, -20, 625, 615], id: "carte-pat", sansEtiquettes: true }, cats.map(function (c) { return '<span class="pastille-coul" style="--c:' + c.couleur + '"></span>' + esc(c.titre); }).join(" · ") + " — touchez un point pour ouvrir la fiche.") + "</section>" +
      cats.map(function (c) {
        var l = W.PATRIMOINE.filter(function (t) { return t.cat === c.id; });
        return '<section class="bloc" id="pat-' + c.id + '"><div class="titre-bloc"><div><h2>' + c.icone + " " + esc(c.titre) + "</h2><p>" + esc(c.intro) + '</p></div></div><div class="grille">' + l.map(carteTresor).join("") + "</div></section>";
      }).join("");
  };
  PAGES.patrimoine.apres = function (_, q) {
    activerCarte($("#carte-pat"));
    if (q.cat) setTimeout(function () { var el = $("#pat-" + q.cat); if (el) el.scrollIntoView({ behavior: "smooth" }); }, 60);
  };
  PAGES.tresor = function (id) {
    var t = PAT[id]; if (!t) return introuvable();
    var c = CATPAT[t.cat], prov = PROV[t.prov];
    var liens = [].concat(t.evts || [], t.pers || [], t.roy || []).map(lien).filter(Boolean);
    var sites = W.SITES.filter(function (s) { return distance(s.c, t.c) < 1.2; });
    var memes = W.PATRIMOINE.filter(function (x) { return x.cat === t.cat && x.id !== id; });
    var pts = [{ lat: t.c[0], lon: t.c[1], label: t.lieu.split(",")[0], color: c.couleur, r: 1.5, href: lienCarte(t.c[0], t.c[1], t.lieu) }];
    sites.forEach(function (s) { if (distance(s.c, t.c) > 0.25) pts.push({ lat: s.c[0], lon: s.c[1], label: s.nom.split(",")[0], href: "#/site/" + s.id, color: TYPES[s.type].couleur }); });
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/patrimoine">Patrimoine</a> › <a href="#/patrimoine?cat=' + c.id + '">' + esc(c.titre) + "</a></div>" +
      bandeau(c.couleur, c.icone, esc(t.date) + " · " + esc(t.lieu), t.titre, t.accroche, actionsStd()) +
      '<div class="article" style="--c:' + c.couleur + '" data-lecture><div>' + figure(t.illus, t.wiki, t.titre + " — " + t.lieu, "grande") +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>' + esc(t.enfants) + "</p></div>" +
      '<div class="recit adulte-seul"><p>' + esc(t.texte) + "</p></div>" +
      (liens.length ? '<div class="encadre"><h3>📖 Dans l\'histoire du Congo</h3><div class="chips">' + liens.map(function (l) { return '<a class="chip" href="' + l.href + '">' + l.icone + " " + esc(l.titre) + "</a>"; }).join("") + "</div></div>" : "") +
      listeSources(t.refs) + "</div>" +
      '<aside class="cote"><div>' + blocCarte({ points: pts, id: "carte-t" }, "📍 " + esc(t.lieu)) + "</div>" +
      '<div class="encadre"><h3>📍 Où le voir ?</h3><p>' + esc(t.lieu) + (prov ? ' — province : <a href="#/province/' + prov.id + '">' + esc(prov.nom) + "</a>" : "") + "</p>" + boutonsLieux([[t.c[0], t.c[1], t.lieu.split(",")[0]]]) +
      '<div class="chips" style="margin-top:8px"><a class="chip" target="_blank" rel="noopener" href="' + urlOSM(t.c[0], t.c[1], 12) + '">🌍 OpenStreetMap ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlGoogle(t.c[0], t.c[1]) + '">🛰️ Vue satellite ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlItineraire(t.c[0], t.c[1]) + '">🚙 Itinéraire ↗</a></div></div>' +
      (sites.length ? '<div class="encadre"><h3>🧭 À visiter tout près</h3><div class="chips">' + sites.map(function (s) { return '<a class="chip" href="#/site/' + s.id + '">' + TYPES[s.type].icone + " " + esc(s.nom) + "</a>"; }).join("") + "</div></div>" : "") +
      allerPlusLoin(t.q, t.q) +
      '<div class="encadre"><h3>' + c.icone + " Autres trésors de la même famille</h3><div class=\"chips\">" + memes.map(function (x) { return '<a class="chip" href="#/tresor/' + x.id + '">' + esc(x.titre) + "</a>"; }).join("") + "</div></div></aside></div>";
  };
  PAGES.tresor.apres = function () { activerCarte($("#carte-t")); };

  /* ================================================================
     RICHESSES NATURELLES
     ================================================================ */
  function ficheRichesse(r) {
    if (!r) return "";
    return '<section class="bloc fiche-res" id="fiche-res" style="--c:' + r.couleur + '"><div class="titre-bloc"><div><h2>' + r.emoji + " " + esc(r.nom) + " : la fiche complète</h2><p>" + esc(r.texte) + '</p></div><a class="btn btn-ligne" href="#/richesses">✕ Fermer</a></div>' +
      '<div class="article"><div>' + (r.chiffres ? tuiles(r.chiffres, r.couleur) : "") +
      (r.gisements ? '<h3>📍 Où se trouve-t-il ? Quantités par région</h3><div class="table-wrap"><table class="tableau"><thead><tr><th>Lieu</th><th>Ce que l\'on sait</th></tr></thead><tbody>' + r.gisements.map(function (g) { return "<tr><th>" + esc(g[0]) + "</th><td>" + esc(g[1]) + "</td></tr>"; }).join("") + "</tbody></table></div>" : "") +
      (r.decision ? '<div class="encadre pourquoi"><h3>🇨🇩 Ce que le Congo a décidé</h3><p>' + esc(r.decision) + "</p></div>" : "") +
      (r.danger ? '<div class="encadre debat"><h3>⚠️ Pillage, contrebande et dangers</h3><p>' + esc(r.danger) + "</p></div>" : "") +
      '<div class="chips">' + r.lieux.map(function (l) { return '<a class="chip carte-chip" href="' + lienCarte(l[0], l[1], l[2]) + '">📍 ' + esc(l[2]) + "</a>"; }).join("") + '<a class="chip" target="_blank" rel="noopener" href="' + urlCommons(r.nom + " minerai") + '">📷 Plus de photos ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlYT(r.nom + " RDC mine documentaire") + '">▶️ Vidéos ↗</a></div>' +
      listeSources(r.refs) + '</div><aside class="cote">' + figure("mineraux", r.photo || "", r.legende || r.nom, "", r.emoji) + "</aside></div></section>";
  }
  PAGES.richesses = function (_, q) {
    var sel = RES[q.r] ? q.r : "";
    var faune = W.PATRIMOINE.filter(function (t) { return t.cat === "faune"; }), nature = W.PATRIMOINE.filter(function (t) { return t.cat === "nature"; });
    var refs = unique([].concat.apply([], W.RESSOURCES.map(function (r) { return r.refs; })).concat(["unesco_whc", "kingdon1997", "languy2009"]));
    return '<div class="fil"><a href="#/">Accueil</a> › Richesses naturelles</div>' +
      bandeau("#1B5E20", "💎", "Minerais · forêts · eaux · terres · faune", "Les richesses naturelles du Congo", "On a surnommé notre pays « scandale géologique ». Sous nos pieds dorment le cobalt de vos téléphones, le cuivre de vos câbles, le coltan de vos ordinateurs ; au-dessus s'étendent la deuxième forêt tropicale du monde et un fleuve géant.", '<a class="btn btn-jaune" href="#/tourisme">🧭 Carte touristique</a><a class="btn btn-blanc" href="#/carte?calque=richesses">🗺️ Sur la grande carte</a><a class="btn btn-blanc" href="#/economie">💰 L\'histoire de l\'économie</a>' + actionsStd()) +
      tuiles([["≈ 3/4", "du cobalt produit dans le monde vient de la RDC (USGS)"], ["≈ 60 %", "de la forêt du bassin du Congo est en RDC (OFAC)"], ["≈ 40 000 m³/s", "débit moyen du fleuve Congo, 2ᵉ du monde"], ["≈ 100 000 MW", "potentiel hydroélectrique estimé, dont ≈ 40 000 à Inga"], ["≈ 30 milliards t", "de carbone dans les tourbières de la Cuvette centrale (Nature, 2017)"], ["5", "sites naturels inscrits au patrimoine mondial de l'UNESCO"]], "#1B5E20") +
      '<section class="bloc"><div class="titre-bloc"><div><h2>🗺️ La carte des richesses</h2><p>Touchez un minerai pour voir où il se trouve ; touchez un point pour ouvrir sa fiche.</p></div></div>' +
      '<div class="chips" id="r-chips"><a class="chip' + (sel ? "" : " on") + '" href="#/richesses">Toutes</a>' + W.RESSOURCES.map(function (r) { return '<a class="chip' + (sel === r.id ? " on" : "") + '" style="--c:' + r.couleur + '" href="#/richesses?r=' + r.id + '">' + r.emoji + " " + esc(r.nom) + "</a>"; }).join("") + '</div><div id="r-carte" style="margin-top:12px"></div></section>' +
      (sel ? ficheRichesse(RES[sel]) : "") +
      '<section class="bloc"><div class="titre-bloc"><div><h2>📷 Nos minerais en images et en chiffres</h2><p>Touchez un minerai pour ouvrir sa fiche complète : réserves, production, gisements, pillage et sources.</p></div></div><div class="grille large" id="r-liste">' + W.RESSOURCES.map(function (r) {
        return '<div class="carte-ui carte-photo' + (sel === r.id ? " on" : "") + '" id="res-' + r.id + '" style="--c:' + r.couleur + '">' + (r.photo ? figure("mineraux", r.photo, r.legende || r.nom, "mini", r.emoji) : '<div class="pastille">' + r.emoji + "</div>") + "<h3>" + r.emoji + " " + esc(r.nom) + "</h3><p>" + esc(r.texte) + "</p>" +
          (r.chiffres ? '<ul class="mini-chiffres">' + r.chiffres.slice(0, 3).map(function (c) { return "<li><b>" + esc(c[0]) + "</b> " + esc(c[1]) + "</li>"; }).join("") + "</ul>" : "") +
          '<div class="chips"><a class="chip" href="#/richesses?r=' + r.id + '">📊 La fiche complète</a></div>' +
          '<div class="chips" style="margin-top:10px">' + r.lieux.map(function (l) { return '<a class="chip carte-chip" href="' + lienCarte(l[0], l[1], l[2]) + '">📍 ' + esc(l[2]) + "</a>"; }).join("") + "</div>" + sourcesCourtes(r.refs) + "</div>";
      }).join("") + "</div></section>" +
      '<section class="bloc"><div class="encadre professeur intro-prof"><h3>🎓 Le paradoxe congolais : un pays si riche, un peuple encore pauvre</h3>' +
      "<p>Chers élèves, retenez cette leçon : depuis 150 ans, nos richesses ont souvent fait notre malheur. L'ivoire et le caoutchouc ont financé l'État de Léopold II au prix du sang ; l'uranium de Shinkolobwe a servi la bombe atomique ; le cuivre du Katanga a nourri la sécession de 1960 ; le coltan et l'or ont financé les guerres de l'Est, comme l'ont établi les experts de l'ONU.</p>" +
      "<p>Mais une richesse n'est pas une malédiction par nature. Bien gérée — transformée sur place, taxée honnêtement, protégée par des institutions fortes — elle peut construire des écoles, des hôpitaux et des routes. C'est le défi de votre génération : faire enfin profiter tous les Congolais des trésors de leur terre.</p>" +
      '<div class="chips">' + ["caoutchouc", "uranium", "katanga", "gecamines", "zairianisation", "pillage", "m23-2025"].map(lien).filter(Boolean).map(function (l) { return '<a class="chip" href="' + l.href + '">' + l.icone + " " + esc(l.titre) + "</a>"; }).join("") + "</div></div>" +
      '<div class="encadre enfants"><h3>🧒 Pour les enfants</h3><p>Le Congo est comme un grand coffre au trésor : des pierres et des métaux précieux sous la terre, une immense forêt, un fleuve très puissant et des animaux qu\'on ne voit nulle part ailleurs. Ces trésors appartiennent à tous les Congolais : il faut les protéger et bien les partager.</p></div></section>' +
      (W.PILLAGE ? '<section class="bloc"><h2>💸 Le pillage en chiffres</h2><p>Ce que la contrebande et les groupes armés ont volé au Congo, selon les experts de l\'ONU et les enquêtes publiées.</p><ul class="frise-liste">' + W.PILLAGE.map(function (x) { return "<li><b>" + esc(x[0]) + "</b> " + esc(x[1]) + " " + sourcesCourtes([x[2]]) + "</li>"; }).join("") + '</ul><div class="chips"><a class="chip" href="#/preuves">🔎 Les rapports des experts de l\'ONU</a><a class="chip" href="#/evenement/pillage">📖 Le pillage pendant la guerre (1998-2003)</a><a class="chip" href="#/wazalendo">✊ Les Wazalendo</a></div></section>' : "") +
      '<section class="bloc"><div class="titre-bloc"><div><h2>🦍 Une faune unique au monde</h2><p>Okapi, bonobo, paon du Congo : des animaux qui ne vivent que chez nous.</p></div></div><div class="grille">' + faune.map(carteTresor).join("") + "</div></section>" +
      '<section class="bloc"><div class="titre-bloc"><div><h2>🌊 Fleuve, forêt, volcans et chutes</h2></div></div><div class="grille">' + nature.map(carteTresor).join("") + "</div></section>" +
      '<section class="bloc"><div class="titre-bloc"><div><h2>🌳 Les parcs nationaux</h2><p>Cinq d\'entre eux sont inscrits au patrimoine mondial de l\'UNESCO.</p></div><a class="btn btn-ligne" href="#/tourisme?type=parc">Les visiter →</a></div>' +
      blocCarte({ points: W.PARCS.map(function (p) { return { lat: p.c[0], lon: p.c[1], label: p.nom.replace(/^(Parc national|Réserve de faune) (des |de la |de l'|du |de |à )?/, ""), href: lienCarte(p.c[0], p.c[1], p.nom), color: "#2E7D32", r: 1.3 }; }), cadre: [-20, -20, 625, 615], id: "carte-parcs" }, "Parcs nationaux et réserves (positions approximatives du centre)") +
      '<div class="grille" style="margin-top:16px">' + W.PARCS.map(function (p) { return '<a class="carte-ui" style="--c:#2E7D32" href="' + lienCarte(p.c[0], p.c[1], p.nom) + '"><div class="date">Créé en ' + esc(p.date) + "</div><h3>🌳 " + esc(p.nom) + "</h3></a>"; }).join("") + "</div></section>" +
      '<section class="bloc"><h2>🎬 Vidéos sur nos richesses</h2>' + chipsYT([["Le Congo, scandale géologique", "RDC scandale géologique documentaire"], ["Le cobalt du Katanga", "cobalt Kolwezi documentaire"], ["La forêt du bassin du Congo", "forêt bassin du Congo documentaire"], ["Les tourbières de la Cuvette centrale", "tourbières Congo Cuvette centrale"], ["Le barrage d'Inga", "barrage Inga RDC"], ["L'okapi", "okapi documentaire"], ["Les bonobos", "bonobo documentaire Congo"], ["Gorilles des Virunga", "gorilles des montagnes Virunga"]]) + "</section>" +
      '<section class="bloc">' + listeSources(refs) + "</section>";
  };
  PAGES.richesses.apres = function (_, q) {
    var sel = RES[q.r] ? q.r : "";
    var pts = [];
    W.RESSOURCES.forEach(function (r) { if (sel && r.id !== sel) return; r.lieux.forEach(function (l) { pts.push({ lat: l[0], lon: l[1], label: (sel ? "" : r.emoji + " ") + l[2], href: sel ? lienCarte(l[0], l[1], l[2]) : "#/richesses?r=" + r.id, color: r.couleur, r: sel ? 1.5 : 1.1 }); }); });
    $("#r-carte").innerHTML = blocCarte({ points: pts, cadre: [-20, -20, 625, 615], id: "carte-res", sansEtiquettes: !sel }, sel ? RES[sel].emoji + " " + esc(RES[sel].nom) + " — touchez un point pour ouvrir le lieu sur la carte détaillée." : "Chaque couleur est une richesse. Choisissez-en une ci-dessus pour afficher les noms des lieux.");
    activerCarte($("#carte-res")); activerCarte($("#carte-parcs"));
    if (sel) setTimeout(function () { var el = $("#fiche-res") || $("#r-carte"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
  };

  /* ================================================================
     TOURISME : carte cliquable des sites, province par province
     ================================================================ */
  PAGES.tourisme = function (_, q) {
    var provs = unique(W.SITES.map(function (s) { return s.prov; })).filter(function (p) { return PROV[p]; }).sort(function (a, b) { return PROV[a].nom.localeCompare(PROV[b].nom, "fr"); });
    return '<div class="fil"><a href="#/">Accueil</a> › Tourisme</div>' +
      bandeau("#00838F", "🧭", "Boyei malamu ! Karibu ! Bienvenue !", "Visiter le Congo : la carte touristique", "Gorilles des montagnes, volcan au lac de lave, chutes géantes, plages de l'Atlantique, royaumes anciens et nuits de rumba à Kinshasa : touchez un point de la carte et partez à la découverte de nos provinces, de nos territoires et de nos villages.", '<button class="btn btn-jaune" data-action="aller" data-cible="#t-carte-zone">🗺️ Ouvrir la carte</button><a class="btn btn-blanc" href="#/patrimoine">🏛️ Patrimoine</a><a class="btn btn-blanc" href="#/richesses">💎 Richesses</a>') +
      tuiles([[W.SITES.length + " sites", "à découvrir dans " + provs.length + " provinces"], ["5", "sites naturels du patrimoine mondial (UNESCO)"], ["≈ 4 700 km", "de fleuve Congo, du Katanga jusqu'à l'océan Atlantique"], ["1", "seul pays au monde où vivent à la fois l'okapi et le bonobo"]], "#00838F") +
      '<section class="bloc" id="t-carte-zone"><div class="filtres" style="margin-bottom:10px"><select id="t-prov"><option value="">Toutes les provinces</option>' + provs.map(function (p) { return '<option value="' + p + '"' + (q.prov === p ? " selected" : "") + ">" + esc(PROV[p].nom) + " (" + W.SITES.filter(function (s) { return s.prov === p; }).length + ")</option>"; }).join("") + '</select></div>' +
      '<div class="chips" id="t-types"><button class="chip" data-t="">Tout voir</button>' + Object.keys(TYPES).map(function (k) { return '<button class="chip" data-t="' + k + '" style="--c:' + TYPES[k].couleur + '"><span class="pastille-coul" style="--c:' + TYPES[k].couleur + '"></span>' + TYPES[k].icone + " " + esc(TYPES[k].nom) + "</button>"; }).join("") + "</div>" +
      '<div id="t-carte" style="margin-top:12px"></div><div id="t-provs" class="chips" style="margin-top:12px"></div></section>' +
      '<section class="bloc"><div class="titre-bloc"><div><h2 id="t-titre">Les sites à visiter</h2><p>Chaque fiche ouvre le site, sa province, son village et l\'itinéraire.</p></div></div><div class="grille" id="t-liste"></div></section>' +
      '<section class="bloc"><div class="titre-bloc"><div><h2>😊 Visages du Congo</h2><p>Un pays, ce sont d\'abord des femmes et des hommes : leur élégance, leurs savoir-faire, leur musique.</p></div></div><div class="galerie">' +
      W.VISAGES.map(function (v) { return '<div class="visage">' + figure(v.illus, v.wiki, v.titre) + "<p>" + esc(v.texte) + "</p></div>"; }).join("") + "</div></section>" +
      '<section class="bloc"><h2>🎬 Voir le Congo en vidéo</h2>' + chipsYT([["Visiter la RDC", "visiter RDC tourisme"], ["Parc des Virunga", "parc national des Virunga"], ["Le volcan Nyiragongo", "Nyiragongo lac de lave"], ["Kinshasa vue du ciel", "Kinshasa drone"], ["Les chutes de la Lofoi et de la Zongo", "chutes Zongo Lofoi RDC"], ["Lac Kivu et Idjwi", "lac Kivu Idjwi"], ["Muanda et la côte atlantique", "Muanda plage RDC"], ["Rumba congolaise en live", "rumba congolaise live Kinshasa"]]) + "</section>" +
      '<section class="bloc"><div class="encadre pourquoi"><h3>🧳 Conseils du voyageur (mis à jour le ' + MISE_A_JOUR + ")</h3><ul class=\"puces\">" +
      "<li><b>Sécurité :</b> l'Est du pays (Nord-Kivu, Sud-Kivu, Ituri) connaît encore des combats. Consultez toujours les conseils officiels aux voyageurs de votre pays et les gestionnaires des sites avant de partir.</li>" +
      "<li><b>Santé :</b> le certificat de vaccination contre la fièvre jaune est exigé à l'entrée ; un traitement contre le paludisme est fortement recommandé.</li>" +
      "<li><b>Visa :</b> la plupart des visiteurs étrangers ont besoin d'un visa, à demander avant le départ auprès d'une ambassade de la RDC.</li>" +
      "<li><b>Parcs :</b> les permis (gorilles, volcan) se réservent à l'avance auprès des parcs, par exemple sur le site officiel du parc des Virunga.</li></ul>" +
      '<div class="chips"><a class="chip" target="_blank" rel="noopener" href="https://visitvirunga.org/">🦍 Parc des Virunga (site officiel) ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlWiki("Office national du tourisme RDC") + '">🏛️ Office national du tourisme ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlWiki("Institut congolais pour la conservation de la nature") + '">🌳 ICCN, les parcs nationaux ↗</a></div></div></section>';
  };
  PAGES.tourisme.apres = function (_, q) {
    var type = TYPES[q.type] ? q.type : "", prov = PROV[q.prov] ? q.prov : "";
    function rendre() {
      var l = W.SITES.filter(function (s) { return (!type || s.type === type) && (!prov || s.prov === prov); });
      $$("#t-types button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-t") === type); });
      var pts = l.map(function (s) { return { lat: s.c[0], lon: s.c[1], label: s.nom.split(/[,:(]/)[0].trim(), href: "#/site/" + s.id, color: TYPES[s.type].couleur, r: 1.3 }; });
      var cadre = prov && pts.length ? null : [-20, -20, 625, 615];
      $("#t-carte").innerHTML = blocCarte({ points: pts, cadre: cadre, id: "carte-tour", sansEtiquettes: pts.length > 14 }, Object.keys(TYPES).map(function (k) { return '<span class="pastille-coul" style="--c:' + TYPES[k].couleur + '"></span>' + TYPES[k].icone + " " + esc(TYPES[k].nom); }).join(" · ") + " — touchez un point pour ouvrir le site.");
      activerCarte($("#carte-tour"));
      var compte = {}; W.SITES.forEach(function (s) { if (!type || s.type === type) compte[s.prov] = (compte[s.prov] || 0) + 1; });
      $("#t-provs").innerHTML = '<span class="chip-titre">Par province :</span>' + Object.keys(compte).sort(function (a, b) { return PROV[a].nom.localeCompare(PROV[b].nom, "fr"); }).map(function (p) { return '<button class="chip' + (p === prov ? " on" : "") + '" data-p="' + p + '">📍 ' + esc(PROV[p].nom) + " (" + compte[p] + ")</button>"; }).join("") + (prov ? '<a class="chip" href="#/province/' + prov + '">📖 Histoire de la province ' + esc(PROV[prov].nom) + " →</a>" : "");
      $$("#t-provs [data-p]").forEach(function (b) { b.onclick = function () { prov = b.getAttribute("data-p") === prov ? "" : b.getAttribute("data-p"); $("#t-prov").value = prov; rendre(); }; });
      $("#t-titre").textContent = l.length + " site" + (l.length > 1 ? "s" : "") + " à visiter" + (prov ? " — " + PROV[prov].nom : "") + (type ? " · " + TYPES[type].nom : "");
      $("#t-liste").innerHTML = l.map(carteSite).join("") || '<p class="vide">Aucun site pour ce choix.</p>';
      chargerPhotos($("#t-liste"));
    }
    $$("#t-types button").forEach(function (b) { b.onclick = function () { type = b.getAttribute("data-t"); rendre(); }; });
    $("#t-prov").onchange = function () { prov = $("#t-prov").value; rendre(); };
    rendre();
  };
  PAGES.site = function (id) {
    var s = SITE[id]; if (!s) return introuvable();
    var ty = TYPES[s.type], prov = PROV[s.prov];
    var proches = W.SITES.filter(function (x) { return x.id !== id && distance(x.c, s.c) < 2.2; }).sort(function (a, b) { return distance(a.c, s.c) - distance(b.c, s.c); });
    var pat = W.PATRIMOINE.filter(function (t) { return distance(t.c, s.c) < 1.2; });
    var hist = lieuxProches(s.c, 1.2);
    var pts = [{ lat: s.c[0], lon: s.c[1], label: s.nom.split(/[,:(]/)[0].trim(), color: ty.couleur, r: 1.6, href: lienCarte(s.c[0], s.c[1], s.nom) }];
    proches.forEach(function (x) { pts.push({ lat: x.c[0], lon: x.c[1], label: x.nom.split(/[,:(]/)[0].trim(), href: "#/site/" + x.id, color: TYPES[x.type].couleur }); });
    return '<div class="fil"><a href="#/">Accueil</a> › <a href="#/tourisme">Tourisme</a> › <a href="#/tourisme?prov=' + s.prov + '">' + esc(prov ? prov.nom : "") + "</a></div>" +
      bandeau(ty.couleur, ty.icone, esc(ty.nom) + " · " + esc(prov ? prov.nom : ""), s.nom, s.lieu, actionsStd()) +
      '<div class="article" style="--c:' + ty.couleur + '" data-lecture><div>' + figure(s.illus, s.wiki, s.nom, "grande") +
      '<div class="recit"><p>' + esc(s.texte) + "</p></div>" + avisSecurite(s.prov) +
      '<div class="encadre"><h3>📍 Comment y aller ?</h3><p><b>' + esc(s.lieu) + "</b>" + (prov ? ' — province : <a href="#/province/' + prov.id + '">' + esc(prov.nom) + "</a> (chef-lieu : " + esc(prov.chef) + ")" : "") + "</p>" +
      '<div class="chips"><a class="chip carte-chip" href="' + lienCarte(s.c[0], s.c[1], s.nom.split(/[,:(]/)[0].trim()) + '">📍 Voir sur notre carte</a><a class="chip" target="_blank" rel="noopener" href="' + urlOSM(s.c[0], s.c[1], 12) + '">🌍 Le village sur OpenStreetMap ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlGoogle(s.c[0], s.c[1]) + '">🛰️ Vue satellite ↗</a><a class="chip" target="_blank" rel="noopener" href="' + urlItineraire(s.c[0], s.c[1]) + '">🚙 Itinéraire ↗</a></div></div>' +
      (pat.length ? '<div class="encadre"><h3>🏛️ Trésors du patrimoine à proximité</h3><div class="chips">' + pat.map(function (t) { return '<a class="chip" href="#/tresor/' + t.id + '">' + CATPAT[t.cat].icone + " " + esc(t.titre) + "</a>"; }).join("") + "</div></div>" : "") +
      (hist.length ? '<div class="encadre"><h3>📖 L\'histoire s\'est écrite ici</h3><div class="chips">' + hist.map(function (k) { return '<a class="chip" href="#/evenement/' + k + '">' + EVT[k].icone + " " + esc(EVT[k].titre) + "</a>"; }).join("") + "</div></div>" : "") +
      "</div>" +
      '<aside class="cote"><div>' + blocCarte({ points: pts, id: "carte-s" }, "📍 Le site (grand point) et les autres sites de la région.") + "</div>" +
      (proches.length ? '<div class="encadre"><h3>🧭 À voir aussi dans la région</h3><div class="chips">' + proches.map(function (x) { return '<a class="chip" href="#/site/' + x.id + '">' + TYPES[x.type].icone + " " + esc(x.nom) + "</a>"; }).join("") + "</div></div>" : "") +
      allerPlusLoin(s.yt, s.nom.split(/[,:]/)[0]) +
      '<div class="encadre"><h3>🗺️ Toute la carte touristique</h3><div class="chips"><a class="chip" href="#/tourisme">🧭 Tous les sites</a><a class="chip" href="#/tourisme?type=' + s.type + '">' + ty.icone + " " + esc(ty.nom) + '</a><a class="chip" href="#/tourisme?prov=' + s.prov + '">📍 Province ' + esc(prov ? prov.nom : "") + "</a></div></div></aside></div>";
  };
  PAGES.site.apres = function () { activerCarte($("#carte-s")); };

  function introuvable() { return '<div class="vide"><h1>Page introuvable</h1><p><a href="#/">Retour à l\'accueil</a></p></div>'; }

  /* ---------------- Mode documentaire automatique ---------------- */
  var DOC = null;
  function documentaire(epoque) {
    var liste = epoque ? evtsEpoque(epoque) : EVTS;
    var i = 0;
    if (!epoque && ETAT.dernier && EVT[ETAT.dernier]) i = Math.max(0, liste.indexOf(EVT[ETAT.dernier]));
    var el = document.createElement("div"); el.className = "lecteur"; el.setAttribute("role", "dialog");
    document.body.appendChild(el);
    DOC = { pause: false, timer: null };
    function texte(e) { return ETAT.enfant ? e.enfants : (W.ACCROCHES[e.id] + " " + e.resume + " " + e.recit[0]); }
    function montrer() {
      clearTimeout(DOC.timer); silence();
      var e = liste[i], era = ERA[e.epoque];
      marquerLu(e.id);
      el.innerHTML = '<div class="ecran fade-in"><div class="ico">' + e.icone + '</div><div class="date">' + esc(era.titre) + " · " + esc(e.date) + "</div><h2>" + esc(e.titre) + '</h2><div class="texte">' + esc(texte(e)) + '</div><div class="barre-prog"><i style="width:' + ((i + 1) / liste.length * 100) + '%"></i></div><div class="ctrl"><button data-d="prec">⏮ Précédent</button><button data-d="pause">' + (DOC.pause ? "▶️ Reprendre" : "⏸ Pause") + '</button><button data-d="suiv">Suivant ⏭</button><button data-d="lire">📖 Lire en entier</button><button data-d="fermer">✕ Fermer</button></div><p style="opacity:.7;font-size:.85rem;margin-top:12px">Histoire ' + (i + 1) + " sur " + liste.length + (ETAT.enfant ? " · version enfants" : "") + "</p></div>";
      $$("[data-d]", el).forEach(function (b) { b.onclick = function () { var d = b.getAttribute("data-d"); if (d === "prec") { i = Math.max(0, i - 1); montrer(); } else if (d === "suiv") { avancer(); } else if (d === "pause") { DOC.pause = !DOC.pause; if (DOC.pause) { silence(); clearTimeout(DOC.timer); b.textContent = "▶️ Reprendre"; } else montrer(); } else if (d === "lire") { fermer(); location.hash = "#/evenement/" + e.id; } else fermer(); }; });
      if (!DOC.pause) {
        var parle = parler(e.titre + ". " + texte(e), function () { if (DOC && !DOC.pause) DOC.timer = setTimeout(avancer, 1200); });
        if (!parle) DOC.timer = setTimeout(avancer, 14000);
      }
    }
    function avancer() { if (i < liste.length - 1) { i++; montrer(); } else fermer(); }
    function fermer() { silence(); if (DOC) clearTimeout(DOC.timer); DOC = null; el.remove(); document.removeEventListener("keydown", clavier); }
    function clavier(ev) { if (ev.key === "Escape") fermer(); if (ev.key === "ArrowRight") avancer(); if (ev.key === "ArrowLeft") { i = Math.max(0, i - 1); montrer(); } }
    document.addEventListener("keydown", clavier);
    montrer();
  }

  /* ---------------- Comment citer cette page ---------------- */
  function texteCitation(main) {
    var h = $("h1", main), titre = h ? h.textContent.replace(/^[^A-Za-zÀ-ÿ0-9«"'(]+/, "").trim() : NOM_APP;
    var lien = /^https?:$/.test(location.protocol) && !/claude|anthropic|localhost|127\.0\.0\.1|frame/.test(location.hostname) ? location.href : "page " + (location.hash || "#/");
    var jour = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    return "« " + titre + " », dans " + NOM_APP + " (République démocratique du Congo), " + EDITION + ", mise à jour le " + MISE_A_JOUR + ", " + lien + ", consulté le " + jour + ".";
  }
  function blocCiter(main) {
    return '<aside class="citer" aria-label="Comment citer cette page"><h3>📎 Comment citer cette page</h3><p id="citation">' + esc(texteCitation(main)) + '</p><button type="button" class="chip" data-action="copier-citation">📋 Copier la citation</button></aside>';
  }

  /* ---------------- Routeur ---------------- */
  function route() {
    silence(); var bl = $("#btn-lire"); if (bl) bl.classList.remove("on");
    var h = location.hash.replace(/^#\/?/, ""), qi = h.indexOf("?");
    var q = parseQuery(qi >= 0 ? h.slice(qi + 1) : ""), chemin = (qi >= 0 ? h.slice(0, qi) : h).split("/");
    var nom = chemin[0] || "accueil", arg = chemin[1] ? decodeURIComponent(chemin[1]) : null;
    var page = PAGES[nom] || introuvable;
    var main = $("#app");
    main.innerHTML = page(arg, q);
    if (page.apres) page.apres(arg, q);
    chargerPhotos(main);
    drapeauxEmoji(main);
    var h1 = $("h1", main);
    if (!/^(accueil|quiz|recherche)$/.test(nom) && h1 && !/introuvable/i.test(h1.textContent)) main.insertAdjacentHTML("beforeend", blocCiter(main));
    var PARENT = { evenement: "frise", epoque: "frise", royaume: "royaumes", personnage: "personnages", province: "provinces", tresor: "patrimoine", site: "tourisme", dossier: "dossiers", president: "presidents", agressions: "dossiers", mapping: "dossiers", accords: "dossiers", preuves: "dossiers", nationalite: "dossiers", wazalendo: "dossiers", constitutions: "dossiers", "communaute-internationale": "dossiers", explorer: "carte", peuples: "carte", musique: "culture", presse: "culture", education: "culture", sante: "culture", partis: "presidents", economie: "richesses", index: "recherche" };
    var actif = "#/" + (nom === "accueil" ? "" : PARENT[nom] || nom);
    $$(".nav a").forEach(function (a) { a.classList.toggle("actif", a.getAttribute("href") === actif); });
    $(".nav").classList.remove("ouvert");
    var t = $("h1", main); document.title = (t ? t.textContent + " — " : "") + "Encyclopédie de l'histoire du Congo";
    W.scrollTo(0, 0);
  }

  /* ---------------- Interface globale ---------------- */
  var THEME_HOTE = null;
  function appliquerTheme() {
    var sombre = ETAT.theme ? ETAT.theme === "sombre" : THEME_HOTE ? THEME_HOTE === "dark" : (W.matchMedia && W.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", sombre ? "sombre" : "clair");
  }
  function appliquerEnfant() {
    document.body.classList.toggle("enfant", !!ETAT.enfant); var b = $("#btn-enfant"); if (b) b.classList.toggle("on", !!ETAT.enfant);
    var bd = $("#bandeau-enfant");
    if (ETAT.enfant && !bd) { bd = document.createElement("div"); bd.id = "bandeau-enfant"; bd.innerHTML = "🧒 <b>Congo, mon histoire</b> — la version pour les enfants : des textes simples et une lecture plus lente. <button type=\"button\" class=\"chip\" id=\"quitter-enfant\">Revenir à l'encyclopédie complète</button>"; var r = $(".ruban"); r.parentNode.insertBefore(bd, r.nextSibling); $("#quitter-enfant").onclick = function () { $("#btn-enfant").click(); }; }
    else if (!ETAT.enfant && bd) bd.remove();
  }
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest("[data-action]"); if (!a) return;
    var act = a.getAttribute("data-action");
    if (act === "lire") lirePage();
    else if (act === "documentaire") documentaire(a.getAttribute("data-epoque"));
    else if (act === "imprimer") W.print();
    else if (act === "pause-heros") {
      var hz = a.closest(".heros"), enPause = hz.classList.toggle("pause");
      a.textContent = enPause ? "▶️" : "⏸️"; a.setAttribute("aria-label", enPause ? "Relancer l'animation" : "Mettre l'animation en pause");
      try { localStorage.setItem("cmh-pause-heros", enPause ? "1" : "0"); } catch (e) {}
    }
    else if (act === "copier-citation") {
      var c = $("#citation"); if (!c) return;
      var ok = function () { toast("Citation copiée ✔"); }, rate = function () { var r = document.createRange(); r.selectNodeContents(c); var sel = W.getSelection(); sel.removeAllRanges(); sel.addRange(r); toast("Citation sélectionnée : copiez-la (Ctrl + C)."); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c.textContent).then(ok, rate); else rate();
    }
    else if (act === "telecharger-nat") telecharger("lois-nationalite-1972-1981-2004.html", documentNationalite());
    else if (act === "aller") { var cible = $(a.getAttribute("data-cible")); if (cible) cible.scrollIntoView({ behavior: "smooth" }); }
    else if (act === "partager") {
      var url = location.href, titre = document.title;
      if (navigator.share) navigator.share({ title: titre, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast("Lien copié ! Partagez-le autour de vous."); });
      else toast(url);
    }
  });
  /* ---------- Drapeaux qui flottent ---------- */
  function plisDrapeau() {
    if (document.getElementById("pli-drapeau")) return;
    var calme = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var d = document.createElement("div");
    d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="pli-drapeau" x1="0" y1="0" x2="0.5" y2="0.12" spreadMethod="repeat">' +
      '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
      (calme ? "" : '<animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="0.5 0.12" dur="2.4s" repeatCount="indefinite"/>') + "</linearGradient></defs></svg>";
    document.body.insertBefore(d.firstChild, document.body.firstChild);
  }
  /* Les petits drapeaux 🇨🇩 écrits dans les textes flottent aussi */
  function drapeauxEmoji(racine) {
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT), liste = [], n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf("🇨🇩") >= 0 && !(n.parentNode.classList && n.parentNode.classList.contains("flotte-emoji")) && !/^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(n.parentNode.nodeName)) liste.push(n);
    liste.forEach(function (t) {
      var frag = document.createDocumentFragment(), morceaux = t.nodeValue.split("🇨🇩");
      morceaux.forEach(function (m, i) { if (m) frag.appendChild(document.createTextNode(m)); if (i < morceaux.length - 1) { var s = document.createElement("span"); s.className = "flotte-emoji"; s.textContent = "🇨🇩"; frag.appendChild(s); } });
      t.parentNode.replaceChild(frag, t);
    });
  }
  /* ---------- La carte de la RDC qui tourne dans l'en-tête ---------- */
  function remplirGlobe() {
    var g = $("#globe-rdc svg"); if (!g) return;
    var c = '<path class="g-pays" d="' + W.CONTOUR_RDC + '"/>';
    Object.keys(TER.provinces).forEach(function (k) { c += '<path class="g-prov" d="' + TER.provinces[k].d + '"/>'; });
    var k = PROV.kinshasa; if (k) c += '<circle class="g-capitale" cx="' + X(k.c[1]) + '" cy="' + Y(k.c[0]) + '" r="16"/>';
    g.innerHTML = c;
  }
  function init() {
    plisDrapeau();
    remplirGlobe();
    $("#logo-drap").innerHTML = drapeau("2006", "");
    $("#pied-drap").innerHTML = drapeau("2006", "drap-mini");
    $("#maj").textContent = MISE_A_JOUR;
    var t0 = document.documentElement.getAttribute("data-theme"); if (t0 === "dark" || t0 === "light") THEME_HOTE = t0;
    if ("MutationObserver" in W) new MutationObserver(function () { var t = document.documentElement.getAttribute("data-theme"); if (t === "dark" || t === "light") { THEME_HOTE = t; appliquerTheme(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    appliquerTheme(); appliquerEnfant();
    $("#btn-theme").onclick = function () { ETAT.theme = document.documentElement.getAttribute("data-theme") === "sombre" ? "clair" : "sombre"; ecrire("theme", ETAT.theme); appliquerTheme(); };
    $("#btn-enfant").onclick = function () { ETAT.enfant = !ETAT.enfant; ecrire("enfant", ETAT.enfant); appliquerEnfant(); toast(ETAT.enfant ? "🧒 « Congo, mon histoire » : la version pour les enfants est activée." : "📘 Encyclopédie complète activée."); };
    $("#btn-lire").onclick = lirePage;
    $("#btn-menu").onclick = function () { $(".nav").classList.toggle("ouvert"); };
    $("#form-recherche").onsubmit = function (e) { e.preventDefault(); var v = $("#q").value.trim(); if (v) location.hash = "#/recherche?q=" + enc(v); };
    W.addEventListener("hashchange", route);
    route();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
