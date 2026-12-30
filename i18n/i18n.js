/* APSA : traduction du site dans toutes les langues proposées.
   Le texte français de la page reste la source. Ce programme lit chaque texte affiché (titres, paragraphes, boutons,
   menus, formulaires, bulles d'aide, textes ajoutés plus tard par la page) et le remplace par sa traduction,
   prise dans /i18n/<langue>.json. La langue choisie est gardée sur l'appareil.
   Les textes sont repérés par une empreinte de leur version française (voir outils/catalogue.js). */
(function () {
  "use strict";
  var D = document, H = D.documentElement, W = window;
  var BASE = (D.currentScript && D.currentScript.src) ? D.currentScript.src.replace(/[^\/]*$/, "") : "/i18n/";
  var CLE = "apsa-langue";
  W.APSA_I18N = true;                                       /* les pages qui avaient leur propre choix fr/en le laissent à ce programme */

  /* Les langues, dans l'ordre du choix. r : traduction faite par IA, à faire relire par des locuteurs. */
  var LANGUES = [
    ["fr", "Français", "int"], ["en", "English", "int"], ["es", "Español", "int"], ["pt", "Português", "int"],
    ["de", "Deutsch", "int"], ["nl", "Nederlands (Vlaams)", "int"], ["ar", "العربية", "int"], ["zh", "中文（简体）", "int"], ["hi", "हिन्दी", "int"],
    ["ln", "Lingála", "cd", 1], ["sw", "Kiswahili", "cd", 1], ["lua", "Tshiluba", "cd", 1], ["kg", "Kikongo", "cd", 1], ["rw", "Ikinyarwanda", "cd", 1],
    ["bm", "Bamanankan", "ao", 1], ["wo", "Wolof", "ao", 1], ["ha", "Hausa", "ao", 1], ["yo", "Yorùbá", "ao", 1], ["ff", "Pulaar", "ao", 1], ["tw", "Twi (Akan)", "ao", 1], ["ig", "Asụsụ Igbo", "ao", 1], ["ee", "Eʋegbe", "ao", 1], ["mos", "Mòoré", "ao", 1],
    ["ht", "Kreyòl ayisyen", "cr", 1], ["mfe", "Kreol morisien", "cr", 1], ["kea", "Kriolu kabuverdianu", "cr", 1], ["kri", "Krio", "cr", 1], ["pov", "Kriol (Guiné-Bissau)", "cr", 1]
  ];
  var GROUPES = [["int", "Langues internationales"], ["cd", "Langues du Congo et de la région des Grands Lacs"], ["ao", "Langues d’Afrique de l’Ouest"], ["cr", "Langues créoles"]];
  /* Pour les dates et les nombres, quand le navigateur ne connaît pas la langue. */
  var LOCALE = { ig: "ig", ee: "ee", mos: "fr-BF", kri: "en-SL", pov: "pt-GW", lua: "fr-CD", kg: "fr-CD", ln: "ln-CD", sw: "sw", tw: "ak", ht: "fr-HT", mfe: "mfe", kea: "kea", nl: "nl-BE", zh: "zh-CN", pt: "pt", ar: "ar", hi: "hi-IN" };
  var INFO = {}; LANGUES.forEach(function (l) { INFO[l[0]] = l; });

  /* ---------- empreinte d'un texte (cyrb53) ---------- */
  function emp(s) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0, c; i < s.length; i++) { c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  /* ---------- quels éléments sont lus ---------- */
  var EN_LIGNE = { A: 1, ABBR: 1, B: 1, BDI: 1, BR: 1, CITE: 1, DFN: 1, EM: 1, I: 1, KBD: 1, MARK: 1, Q: 1, S: 1, SMALL: 1, SPAN: 1, STRONG: 1, SUB: 1, SUP: 1, TIME: 1, U: 1, WBR: 1 };
  var SAUTE = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, TEMPLATE: 1, CODE: 1, PRE: 1, CANVAS: 1, IFRAME: 1, svg: 1, SVG: 1, math: 1 };
  var ATTRS = ["title", "aria-label", "placeholder", "alt", "data-titre-trad"];
  var LETTRE = /[A-Za-zÀ-ÖØ-öø-ÿŒœ]/;

  function saute(el) {
    if (SAUTE[el.nodeName] || SAUTE[el.tagName]) return true;
    if (el.getAttribute) {
      if (el.getAttribute("translate") === "no" || el.classList.contains("notranslate") || el.hasAttribute("data-i18n-non")) return true;
      var l = el.getAttribute("lang");                       /* un passage déjà écrit dans une autre langue */
      if (l && l.slice(0, 2) !== "fr" && el !== H) return true;
    }
    return false;
  }
  function aTexte(n) { return n.nodeType === 3 && /\S/.test(n.data); }
  function utile(s) {                                       /* un texte à traduire : des lettres, pas une adresse */
    if (!LETTRE.test(s)) return false;
    if (/^\s*(https?:\/\/\S+|[\w.+-]+@[\w-]+\.[\w.-]+|www\.\S+|[\w-]+\.(com|org|cd|rw|net)(\/\S*)?)\s*$/i.test(s)) return false;
    return true;
  }
  function enLigneSeul(el) {                                 /* que du texte et des balises de mise en forme */
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3 || c.nodeType === 8) continue;
      if (c.nodeType !== 1 || !EN_LIGNE[c.nodeName] || saute(c) || !enLigneSeul(c)) return false;
    }
    return true;
  }
  function aTexteDirect(el) { for (var c = el.firstChild; c; c = c.nextSibling) if (aTexte(c)) return true; return false; }

  /* Clé d'un passage riche : « Texte <0>lien</0> suite ». */
  function serie(el, ctx) {
    var s = "";
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) s += c.data.replace(/\s+/g, " ").replace(/</g, "&lt;");
      else if (c.nodeType === 1) {
        var i = ctx.els.length; ctx.els.push(c);
        if (c.nodeName === "BR" || c.nodeName === "WBR") s += "<" + i + "/>";
        else s += "<" + i + ">" + serie(c, ctx) + "</" + i + ">";
      }
    }
    return s;
  }
  function norm(s) { return s.replace(/\s+/g, " ").trim(); }
  function textes(el) { var l = []; (function r(e) { for (var c = e.firstChild; c; c = c.nextSibling) { if (c.nodeType === 3) l.push(c); else if (c.nodeType === 1) r(c); } })(el); return l; }

  /* Parcours : appelle f(segment) pour chaque passage. segment = {n: nœud, riche: bool, cle} */
  function parcourir(racine, f, fa) {
    if (racine.nodeType === 3) { if (aTexte(racine) && racine.parentNode && !dansSaute(racine.parentNode)) f({ n: racine, riche: false }); return; }
    if (racine.nodeType !== 1 || dansSaute(racine)) return;
    (function va(el) {
      if (saute(el)) return;
      if (fa) fa(el);
      if (ETATS.has(el) || (aTexteDirect(el) && enLigneSeul(el) && el !== D.body)) {
        if (utile(el.textContent)) f({ n: el, riche: true });
        return;
      }
      for (var c = el.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { if (aTexte(c) && utile(c.data)) f({ n: c, riche: false }); }
        else if (c.nodeType === 1) va(c);
      }
    })(racine);
  }
  function dansSaute(el) { for (var e = el; e && e !== D; e = e.parentNode) if (e.nodeType === 1 && saute(e)) return true; return false; }

  /* ---------- état : texte d'origine et texte posé ---------- */
  var ETATS = new WeakMap();      /* nœud -> {src: instantané français, sig: texte affiché par nous} */
  var ATTETAT = new WeakMap();    /* élément -> {attr: {src, out}} */
  var langue = "fr", DICO = {}, ECRIT = 0;

  function instantane(el) {
    var recs = [], txt = [];
    (function r(e) { var k = []; for (var c = e.firstChild; c; c = c.nextSibling) { k.push(c); if (c.nodeType === 3) txt.push([c, c.data]); else if (c.nodeType === 1) r(c); } recs.push([e, k]); })(el);
    return { recs: recs, txt: txt };
  }
  function restaurer(s) {
    for (var i = 0; i < s.recs.length; i++) { var e = s.recs[i][0], k = s.recs[i][1]; while (e.firstChild) e.removeChild(e.firstChild); for (var j = 0; j < k.length; j++) e.appendChild(k[j]); }
    for (var t = 0; t < s.txt.length; t++) s.txt[t][0].data = s.txt[t][1];
  }

  function cherche(cle) {
    var t = DICO[emp(cle)];
    if (t != null) return t;
    if (/\d/.test(cle)) {                       /* texte avec des nombres : modèle « {0} applications » */
      var nb = [], mod = cle.replace(/\d+(?:[.,\u202f\u00a0 ]\d{3})*(?:[.,]\d+)?/g, function (m) { nb.push(m); return "{" + (nb.length - 1) + "}"; });
      t = DICO[emp(mod)];
      if (t != null) return t.replace(/\{(\d+)\}/g, function (m, i) { return nb[+i] != null ? nb[+i] : m; });
    }
    if (MODS && /\S/.test(cle)) {               /* phrase assemblée par la page : « Avec {0}, envoyez {1} $ à ce numéro : » */
      for (var i = 0; i < MODS.length; i++) {
        var mm = MODS[i][0].exec(cle);
        if (!mm) continue;
        var tm = DICO[MODS[i][1]]; if (tm == null && VIRG.indexOf(MODS[i][2]) >= 0) tm = MODS[i][2];
        if (tm == null) continue;
        return tm.replace(/\{(\d+)\}/g, function (x, j) { var v = mm[+j + 1]; if (v == null) return x; var tv = /[A-Za-zÀ-ÿ]/.test(v) ? DICO[emp(norm(v))] : null; return tv != null ? tv : v; });
      }
    }
    return null;
  }
  var MODS = null;
  var VIRG = ["{0}, {1}", "{0}, {1}, {2}", "{0}, {1}, {2}, {3}"];   /* « province, République démocratique du Congo » : chaque morceau traduit à part */
  function modeles(liste) {                   /* liste des phrases françaises à trous, depuis /i18n/modeles.json */
    MODS = [];
    liste = (liste || []).concat(VIRG);
    (liste || []).forEach(function (m) {
      if (!/\{\d+\}/.test(m)) return;
      var parts = m.split(/\{\d+\}/), re = "^";
      parts.forEach(function (p, i) { re += p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (i < parts.length - 1 ? "(.+?)" : ""); });
      try { MODS.push([new RegExp(re + "$"), emp(m), m]); } catch (e) { }
    });
    MODS.sort(function (a, b) { return b[0].source.length - a[0].source.length; });
  }

  function poseRiche(el, tr, ctx) {
    var re = /<(\d+)\/>|<(\d+)>|<\/(\d+)>/g, pile = [[el, []]], m, der = 0, vus = {};
    function txt(s) { if (s) pile[pile.length - 1][1].push(D.createTextNode(s.replace(/&lt;/g, "<"))); }
    while ((m = re.exec(tr))) {
      txt(tr.slice(der, m.index)); der = re.lastIndex;
      if (m[1] != null) { var b = ctx.els[+m[1]]; if (!b) return false; pile[pile.length - 1][1].push(b); }
      else if (m[2] != null) { var o = ctx.els[+m[2]]; if (!o || vus[m[2]]) return false; vus[m[2]] = 1; pile.push([o, [], m[2]]); }
      else { var h = pile.pop(); if (!h || h[2] !== m[3]) return false; while (h[0].firstChild) h[0].removeChild(h[0].firstChild); h[1].forEach(function (x) { h[0].appendChild(x); }); pile[pile.length - 1][1].push(h[0]); }
    }
    txt(tr.slice(der));
    if (pile.length !== 1) return false;
    while (el.firstChild) el.removeChild(el.firstChild);
    pile[0][1].forEach(function (x) { el.appendChild(x); });
    return true;
  }

  function traiter(seg) {
    var n = seg.n, st = ETATS.get(n);
    if (st) {
      if ((seg.riche ? n.textContent : n.data) === st.sig) { if (seg.riche) restaurer(st.src); else n.data = st.src; }
      ETATS.delete(n);
    }
    if (langue === "fr" && !seg.riche) return;
    if (!seg.riche) {
      var v = n.data, cle = norm(v), t = cle && cherche(cle);
      if (t == null) return;
      var out = v.match(/^\s*/)[0] + t + v.match(/\s*$/)[0];
      ETATS.set(n, { src: v, sig: out }); n.data = out; return;
    }
    var desc = textes(n);
    desc.forEach(function (x) { var s2 = ETATS.get(x); if (s2) { if (x.data === s2.sig) x.data = s2.src; ETATS.delete(x); } });
    if (langue === "fr") return;
    var ctx = { els: [] }, cleR = serie(n, ctx).replace(/\s+/g, " ").trim();
    var tr = cherche(cleR);
    if (tr == null) {                          /* pas de traduction du passage entier : chaque morceau de texte à part */
      desc.forEach(function (x) { if (aTexte(x) && utile(x.data) && !dansSaute(x.parentNode)) traiter({ n: x, riche: false }); });
      return;
    }
    var snap = instantane(n);
    if (!ctx.els.length) { while (n.firstChild) n.removeChild(n.firstChild); n.appendChild(D.createTextNode(tr)); }
    else if (!poseRiche(n, tr, ctx)) { restaurer(snap); return; }
    ETATS.set(n, { src: snap, sig: n.textContent });
  }

  function attributs(el) {
    var st = ATTETAT.get(el);
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute(a)) continue;
      var v = el.getAttribute(a), s = st && st[a];
      if (s && v === s.out) v = s.src;
      if (!utile(v)) continue;
      var t = langue === "fr" ? null : cherche(norm(v));
      if (!st) { st = {}; ATTETAT.set(el, st); }
      st[a] = { src: v, out: t == null ? v : t };
      if (el.getAttribute(a) !== st[a].out) el.setAttribute(a, st[a].out);
    }
    if (el.nodeName === "INPUT" && /^(submit|button|reset)$/.test(el.type) && el.value) {
      var s2 = st && st.value, v2 = el.value;
      if (s2 && v2 === s2.out) v2 = s2.src;
      var t2 = langue === "fr" ? null : cherche(norm(v2));
      if (!st) { st = {}; ATTETAT.set(el, st); }
      st.value = { src: v2, out: t2 == null ? v2 : t2 }; el.value = st.value.out;
    }
  }

  var TITRE = null, DESC = null;
  function entete() {
    if (TITRE == null) TITRE = D.title;
    var md = D.querySelector('meta[name="description"]');
    if (md && DESC == null) DESC = md.getAttribute("content");
    var t = langue !== "fr" && TITRE && cherche(norm(TITRE)); D.title = t || TITRE;
    if (md && DESC) { var d = langue !== "fr" && cherche(norm(DESC)); md.setAttribute("content", d || DESC); }
  }

  function traduire(racine) {
    ECRIT++;
    try { parcourir(racine || D.body, traiter, attributs); if (!racine) entete(); }
    finally { if (OBS) OBS.takeRecords(); ECRIT--; }
  }

  /* Les textes que la page ajoute ou change plus tard (listes, messages, fenêtres) sont traduits à leur tour. */
  var OBS = null, ATTENTE = [], MINUT = 0;
  function observer() {
    if (OBS || !W.MutationObserver) return;
    OBS = new MutationObserver(function (ms) {
      if (ECRIT || langue === "fr") return;
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i], t = m.type === "characterData" ? m.target.parentNode : m.target;
        if (t) ATTENTE.push(t);
      }
      if (!MINUT) MINUT = (W.requestAnimationFrame || setTimeout)(vider);
    });
    OBS.observe(D.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(["value"]) });
  }
  function vider() {
    MINUT = 0; var l = ATTENTE; ATTENTE = [];
    var faits = [];
    l.forEach(function (t) {
      if (!t || !t.isConnected) return;
      for (var e = t; e && e !== D.body; e = e.parentNode) if (ETATS.has(e)) { t = e; break; }
      if (t.nodeType === 1 && t.parentNode && t !== D.body && !ETATS.has(t) && t.parentNode !== D.body && enLigneSeul(t.parentNode) && aTexteDirect(t.parentNode)) t = t.parentNode;
      for (var j = 0; j < faits.length; j++) if (faits[j] === t || faits[j].contains(t)) return;
      faits.push(t);
    });
    faits.forEach(function (t) { traduire(t); });
  }

  /* Dates écrites par la page en français : écrites dans la langue choisie. */
  function locale() { return LOCALE[langue] || langue; }
  function locOk(l) { try { return Intl.DateTimeFormat.supportedLocalesOf([l]).length ? l : "fr"; } catch (e) { return "fr"; } }
  (function () {
    var P = Date.prototype;
    ["toLocaleDateString", "toLocaleString", "toLocaleTimeString"].forEach(function (k) {
      var o = P[k]; if (!o) return;
      P[k] = function (l, opt) { if (langue !== "fr" && (l === "fr-FR" || l === "fr" || l == null)) l = locOk(locale()); return o.call(this, l, opt); };
    });
  })();

  /* ---------- chargement des traductions ---------- */
  var CACHE = {}, MODP = null;
  function chargerModeles() { return MODP || (MODP = fetch(BASE + "modeles.json").then(function (r) { return r.ok ? r.json() : []; }).then(modeles).catch(function () { MODP = null; })); }
  function charger(l) {
    if (l === "fr") return Promise.resolve({});
    if (CACHE[l]) return CACHE[l];
    return (CACHE[l] = fetch(BASE + l + ".json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .then(function (j) { return j.t || {}; }).catch(function (e) { delete CACHE[l]; throw e; }));
  }

  /* Dictionnaires en plus, pour une page ou une rubrique qui a ses propres textes (ex. l'annuaire) :
     un élément porte data-i18n-sup="/annuaire/langues/" et le programme lit aussi /annuaire/langues/<langue>.json.
     Le dictionnaire principal reste prioritaire ; un dictionnaire en plus manquant ne bloque rien. */
  var CSUP = {};
  function chargerSup(l) {
    if (l === "fr") return Promise.resolve({});
    var L = []; D.querySelectorAll("[data-i18n-sup]").forEach(function (e) { var u = e.getAttribute("data-i18n-sup"); if (/^\/[\w\/-]+\/$/.test(u) && L.indexOf(u) < 0) L.push(u); });
    return Promise.all(L.map(function (u) {
      var k = u + l; if (!CSUP[k]) CSUP[k] = fetch(u + l + ".json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { return j.t || {}; }).catch(function () { delete CSUP[k]; return {}; });
      return CSUP[k];
    })).then(function (r) { var o = {}; r.forEach(function (t) { for (var h in t) o[h] = t[h]; }); return o; });
  }

  function choisir(l, garder) {
    if (!INFO[l]) l = "fr";
    if (garder) try { localStorage.setItem(CLE, l); } catch (e) { }
    return Promise.all([charger(l), l === "fr" ? null : chargerModeles(), chargerSup(l)]).then(function (r) { var d = r[0], sup = r[2];
      if (sup && Object.keys(sup).length) { var m = {}, h; for (h in sup) m[h] = sup[h]; for (h in d) m[h] = d[h]; d = m; }
      DICO = d; langue = l;
      H.lang = l === "nl" ? "nl-BE" : l; H.dir = l === "ar" ? "rtl" : "ltr";
      adresse(l, garder);
      traduire();
      majUI();
      try { W.dispatchEvent(new CustomEvent("apsa:langue", { detail: { langue: l } })); } catch (e) { }
    }).catch(function () { if (l !== "fr") return choisir("fr", false); });
  }

  /* L'adresse de la page suit la langue : ?lang=xx dans la barre d'adresse (si l'utilisateur change de langue) et dans le lien canonique. */
  function adresse(l, garder) {
    try {
      var u = new URL(location.href), avant = u.searchParams.get("lang");
      if (l === "fr") u.searchParams.delete("lang"); else u.searchParams.set("lang", l);
      if (garder && avant !== u.searchParams.get("lang") && history.replaceState) history.replaceState(history.state, "", u.pathname + u.search + u.hash);
      var c = D.querySelector('link[rel="canonical"]');
      if (c && (garder || avant)) c.href = u.origin.replace("//apsasante.com", "//www.apsasante.com") + u.pathname + u.search;
    } catch (e) { }
  }

  /* Langue au premier passage : celle choisie avant, sinon celle du navigateur, sinon le français. */
  function paramLangue() { try { var p = new URLSearchParams(location.search).get("lang"); return p && INFO[p] ? p : null; } catch (e) { return null; } }
  function detecter() {
    var pl = paramLangue(); if (pl) return [pl, true];     /* adresse propre à chaque langue : …/?lang=en (pour Google et les liens partagés) */
    var l = null; try { l = localStorage.getItem(CLE); } catch (e) { }
    if (l && INFO[l]) return [l, true];
    var nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "fr"]);
    for (var i = 0; i < nav.length; i++) {
      var c = String(nav[i]).toLowerCase(), b = c.split("-")[0];
      if (b === "ak") b = "tw"; if (b === "fil") continue;
      if (INFO[c]) return [c, false]; if (INFO[b]) return [b, false];
    }
    return ["fr", false];
  }

  /* ---------- le choix de la langue, toujours visible ---------- */
  var BTN = null, DLG = null;
  function css() {
    var s = D.createElement("style");
    s.textContent =
      ".apsa-lg{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:2px solid #0B7A4B;background:#fff;color:#0B5D3A;font:600 15px/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap}" +
      ".apsa-lg:focus-visible{outline:3px solid #F59A23;outline-offset:2px}.apsa-lg svg{width:18px;height:18px;flex:none}" +
      ".apsa-lg-flot{position:fixed;top:10px;inset-inline-end:10px;z-index:2147483000;box-shadow:0 2px 10px rgba(0,0,0,.18)}" +
      ".apsa-lg-barre{display:flex;justify-content:flex-end;padding:8px 12px 0;max-width:100%}" +
      ".apsa-dlg{position:fixed;inset:0;z-index:2147483600;background:rgba(10,30,22,.25)}" +
      ".apsa-dlg[hidden]{display:none}.apsa-dlg>div{position:fixed;top:64px;right:12px;width:320px;max-width:calc(100vw - 16px);max-height:calc(100vh - 80px);overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:#fff;color:#142a22;border-radius:14px;padding:14px 14px 12px;font:16px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.3);box-sizing:border-box}" +
      ".apsa-dlg.centre>div{top:6vh;left:50%;right:auto;transform:translateX(-50%);width:min(420px,calc(100vw - 16px));max-height:88vh}" +
      ".apsa-dlg h2{font:700 18px/1.2 system-ui,sans-serif;margin:0 44px 4px 0;color:#0B5D3A}.apsa-dlg p{margin:0 0 10px;color:#4b6159;font-size:13px}" +
      ".apsa-dlg ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}" +
      ".apsa-dlg li button{width:100%;min-height:44px;text-align:start;padding:8px 12px;border-radius:10px;border:1px solid #d5e2db;background:#f6faf8;color:#142a22;font:600 16px/1.2 system-ui,sans-serif;cursor:pointer}" +
      ".apsa-dlg li button[aria-current=true]{background:#0B7A4B;border-color:#0B7A4B;color:#fff}.apsa-dlg li button:hover{border-color:#0B7A4B}" +
      ".apsa-dlg .apsa-x{float:inline-end;width:40px;height:40px;border-radius:50%;border:0;background:#eef4f1;font:700 22px/1 system-ui;cursor:pointer;color:#142a22}" +
      ".apsa-dlg .apsa-r{font-size:12px;color:#4b6159;margin:12px 0 0}" +
      ".apsa-relu{font-size:12px;opacity:.8;margin:6px 0 0}" +
      "@media (prefers-color-scheme:dark){.apsa-lg{background:#0c1b16;color:#eaf3ee;border-color:#58c797}}";
    D.head.appendChild(s);
  }
  var GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>';

  function bouton() {
    BTN = D.createElement("button"); BTN.type = "button"; BTN.className = "apsa-lg notranslate"; BTN.setAttribute("aria-haspopup", "listbox");
    BTN.innerHTML = GLOBE + '<span></span>';
    BTN.addEventListener("click", function () { ouvrir(); });
    var ici = D.querySelector("[data-apsa-langue]");
    if (ici) ici.appendChild(BTN);
    else {                                                    /* pas d'emplacement prévu : une petite barre en haut de la page, qui ne recouvre rien */
      var barre = D.createElement("div"); barre.className = "apsa-lg-barre notranslate"; barre.appendChild(BTN);
      D.body.insertBefore(barre, D.body.firstChild);
    }
  }
  function fenetre() {
    DLG = D.createElement("div"); DLG.className = "apsa-dlg"; DLG.hidden = true; DLG.setAttribute("role", "dialog"); DLG.setAttribute("aria-modal", "true");
    var b = D.createElement("div"), x = D.createElement("button"), h = D.createElement("h2"), p = D.createElement("p");
    x.type = "button"; x.className = "apsa-x"; x.textContent = "×"; x.setAttribute("aria-label", "Fermer");
    x.addEventListener("click", fermer);
    h.id = "apsa-dlg-t"; h.textContent = "Choisissez votre langue"; DLG.setAttribute("aria-labelledby", "apsa-dlg-t");
    p.textContent = "Tout le site s’affiche dans la langue choisie. Vous pouvez la changer à tout moment avec le bouton de langue, en haut de la page.";
    b.appendChild(x); b.appendChild(h); b.appendChild(p);
    /* une seule liste déroulante, dans l'ordre alphabétique du nom de chaque langue */
    var u = D.createElement("ul"), tri = LANGUES.slice(), col = null;
    try { col = new Intl.Collator("fr", { sensitivity: "base" }); } catch (e) { }
    tri.sort(function (a, b) { return col ? col.compare(a[1], b[1]) : (a[1] < b[1] ? -1 : 1); });
    tri.forEach(function (l) {
      var li = D.createElement("li"), bt = D.createElement("button");
      bt.type = "button"; bt.dataset.l = l[0]; bt.lang = l[0]; bt.dir = l[0] === "ar" ? "rtl" : "ltr"; bt.className = "notranslate"; bt.textContent = l[1];
      bt.addEventListener("click", function () { choisir(l[0], true).then(fermer); });
      li.appendChild(bt); u.appendChild(li);
    });
    b.appendChild(u);
    var r = D.createElement("p"); r.className = "apsa-r"; r.textContent = "Les traductions dans les langues africaines et créoles ont été faites par traduction automatique. Elles sont en cours de relecture par des locuteurs natifs."; b.appendChild(r);
    DLG.appendChild(b);
    DLG.addEventListener("click", function (e) { if (e.target === DLG) fermer(); });
    DLG.addEventListener("keydown", function (e) { if (e.key === "Escape") fermer(); });
    D.body.appendChild(DLG);
    W.addEventListener("resize", function () { if (!DLG.hidden) placer(); });
  }
  /* La liste s'ouvre sous le bouton de langue (sur ordinateur) ; sur téléphone, elle prend la largeur de l'écran. */
  function placer() {
    var pan = DLG.firstChild; if (!pan || !BTN) return;
    var r = BTN.getBoundingClientRect(), vw = W.innerWidth || 360, vh = W.innerHeight || 640;
    if (!r.width || r.bottom < 0 || r.top > vh) { pan.style.top = ""; pan.style.left = ""; pan.style.right = ""; pan.style.maxHeight = ""; DLG.classList.add("centre"); return; }
    DLG.classList.remove("centre");
    var haut = Math.min(r.bottom + 8, vh - 220);
    pan.style.top = haut + "px"; pan.style.maxHeight = (vh - haut - 12) + "px";
    if (vw < 600) { pan.style.left = "8px"; pan.style.right = "8px"; }
    else { pan.style.left = ""; pan.style.right = Math.max(8, vw - r.right) + "px"; }
  }
  var AVANT = null;
  function ouvrir() { AVANT = D.activeElement; DLG.hidden = false; placer(); var c = DLG.querySelector("button[aria-current=true]") || DLG.querySelector("li button"); if (c) c.focus(); }
  function fermer() {
    if (DLG.hidden) return; DLG.hidden = true;
    try { if (!localStorage.getItem(CLE)) localStorage.setItem(CLE, langue); } catch (e) { }
    if (AVANT && AVANT.focus) AVANT.focus();
  }
  var RELU = null;
  function majUI() {
    if (BTN) { BTN.querySelector("span").textContent = INFO[langue][1]; BTN.setAttribute("aria-label", (cherche("Langue") || "Langue") + " : " + INFO[langue][1]); }
    if (DLG) DLG.querySelectorAll("li button").forEach(function (b) { b.setAttribute("aria-current", String(b.dataset.l === langue)); });
    /* petite mention sous le pied de page pour les traductions à relire */
    if (!RELU) { RELU = D.createElement("p"); RELU.className = "apsa-relu"; RELU.setAttribute("data-i18n-non", ""); var pied = D.querySelector("footer") || D.body; pied.appendChild(RELU); }
    RELU.hidden = !INFO[langue][3];
    RELU.textContent = cherche("Traduction automatique, en cours de relecture.") || "";
    RELU.lang = H.lang;
  }

  /* ---------- démarrage ---------- */
  var dep = detecter(), l0 = dep[0];
  if (l0 !== "fr") {                       /* on cache la page le temps de la traduire, pour ne pas voir le français clignoter */
    var cache = D.createElement("style"); cache.id = "apsa-i18n-cache"; cache.textContent = "body{visibility:hidden}";
    (D.head || H).appendChild(cache);
    setTimeout(montrer, 3000);
    charger(l0).catch(function () { });
  }
  function montrer() { var c = D.getElementById("apsa-i18n-cache"); if (c) c.remove(); }

  function demarrer() {
    css(); bouton(); fenetre(); observer();
    choisir(l0, false).then(function () {
      montrer();
      if (!dep[1] && !/^\/payer(\/|$)/.test(location.pathname)) ouvrir();   /* premier passage : on propose toutes les langues (pas sur la page de paiement) */
    });
    W.apsaLangue = { choisir: function (l) { return choisir(l, true); }, langue: function () { return langue; }, langues: LANGUES, ouvrir: ouvrir, empreinte: emp, parcourir: parcourir, serie: serie };
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", demarrer); else demarrer();
})();
