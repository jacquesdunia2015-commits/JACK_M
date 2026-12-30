/* Fabrique /i18n/fr.json : tous les textes français du site, chacun avec son empreinte.
   Usage : node i18n/outils/catalogue.js <dossier du site> <chemin de jsdom>
   La page est ouverte dans jsdom avec ses programmes, ses fenêtres sont ouvertes une à une,
   puis /i18n/i18n.js relève chaque texte exactement comme il le fera dans le navigateur.
   Les textes écrits dans les programmes des pages (messages d'erreur, listes) sont ajoutés aussi. */
"use strict";
const fs = require("fs"), path = require("path");
const RACINE = path.resolve(process.argv[2] || "."), { JSDOM, VirtualConsole } = require(process.argv[3] || "jsdom");
const PAGES = ["index.html", "clinique/index.html", "international/index.html", "payer/index.html", "kibo/confidentialite.html"];
const SRC = fs.readFileSync(path.join(RACINE, "i18n/i18n.js"), "utf8");
const CAT = new Map();             /* empreinte -> texte */
const ORIG = new Map();            /* empreinte -> pages */
const LETTRE = /[A-Za-zÀ-ÖØ-öø-ÿŒœ]/;

function ajoute(cle, page, emp) {
  cle = cle.replace(/\s+/g, " ").trim();
  if (!cle || !LETTRE.test(cle)) return;
  if (NOMS.has(cle) && !/programme|noms de pays/.test(page)) return;
  if (/programme/.test(page) && /^[a-z0-9]+(-[a-z0-9]+)+$/.test(cle)) return;
  if (/programme/.test(page) && (/^[a-z]*\[[a-z-]+=|^[a-z.#][\w-]*(,\s*[.#]?[\w-]+(\s[.#]?[\w-]+)?)+$|^xMid/.test(cle))) return;   /* sélecteurs CSS et réglages SVG du code */
  if (/programme/.test(page) && /\\|\]\+|\[\^|\(\?|\$\/|\|\|/.test(cle)) return;   /* morceaux d’expressions régulières du code */   /* noms de classes CSS dans le code (« envoi-sig ») */
  const h = emp(cle);
  if (CAT.has(h) && CAT.get(h) !== cle) throw new Error("Deux textes ont la même empreinte : " + cle);
  CAT.set(h, cle); if (!ORIG.has(h)) ORIG.set(h, new Set()); ORIG.get(h).add(page);
}

/* Phrases assemblées dans les programmes : "Avec "+nom+", envoyez "+n+" $" -> « Avec {0}, envoyez {1} $ » */
function assemblees(js) {
  const out = [], lit = /^("((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)')/;
  const un = (m) => { try { return JSON.parse('"' + (m[2] ?? m[3].replace(/\\'/g, "'").replace(/"/g, '\\"')) + '"'); } catch { return m[2] ?? m[3]; } };
  const expr = (i) => {                       // avance sur une expression jusqu'à un + de premier niveau
    let d = 0, q = null;
    for (; i < js.length; i++) {
      const c = js[i];
      if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === "`") { q = c; continue; }
      if ("([{".includes(c)) d++;
      else if (")]}".includes(c)) { if (!d) return [i, false]; d--; }
      else if (!d && (c === "," || c === ";" || c === "\n" || c === "?" || c === ":")) return [i, false];
      else if (!d && c === "+") return [i, true];
    }
    return [i, false];
  };
  const re = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'/g;
  let m;
  while ((m = re.exec(js))) {
    let parts = [], vars = 0, i = m.index;
    const avant = /([\w$.\[\]()]+)\s*\+\s*$/.exec(js.slice(Math.max(0, i - 80), i));
    if (avant && !/^\d+$/.test(avant[1])) { parts.push("{" + vars++ + "}"); }
    let mm = lit.exec(js.slice(i)); if (!mm) continue;
    parts.push(un(mm)); i += mm[0].length;
    for (;;) {
      const p = /^\s*\+\s*/.exec(js.slice(i)); if (!p) break;
      i += p[0].length;
      const l2 = lit.exec(js.slice(i));
      if (l2) { parts.push(un(l2)); i += l2[0].length; continue; }
      const [j, plus] = expr(i);
      if (j === i) break;
      parts.push("{" + vars++ + "}"); i = j;
      if (!plus) break;
    }
    if (vars && parts.length > 1) {
      let t = "", n = 0; for (const x of parts) t += /^\{\d+\}$/.test(x) ? "{" + (n++) + "}" : x;
      const reste = t.replace(/\{\d+\}/g, "").trim();
      if (/[A-Za-zÀ-ÿ]{3}/.test(reste) && /\s/.test(reste) && !/[<>=\/#]|https?:|\.(json|js|css)\b/.test(t)) out.push(t.replace(/\s+/g, " ").trim());
      re.lastIndex = Math.max(re.lastIndex, i);
    }
  }
  return out;
}

/* Chaînes françaises dans les programmes de la page */
function chaines(js) {
  const out = [];
  const re = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;
  let m;
  while ((m = re.exec(js))) {
    let s = m[1] ?? m[2] ?? m[3];
    if (m[3] != null) { if (/<[a-z]/i.test(s)) continue; let i = 0; s = s.replace(/\$\{[^}]*\}/g, () => "{" + (i++) + "}"); }
    try { s = JSON.parse('"' + s.replace(/\\'/g, "'").replace(/"/g, '\\"').replace(/\\\\"/g, '\\"') + '"'); } catch { }
    if (!LETTRE.test(s) || s.length < 2) continue;
    if (/^[\w$.#:\[\]=*>~+-]+$/.test(s) && !/[A-ZÀ-Ö]/.test(s[0]) && !/[À-ÿ]/.test(s)) continue;   // identifiants, sélecteurs
    if (/^(https?:|\/|\.\/|data:|mailto:|tel:)/.test(s)) continue;
    if (/[{};]\s*$|^\s*[.#@][\w-]+\s*\{|:\s*\d+px|=>|function\b|\bvar\b|\bconst\b|getElementById|querySelector/.test(s)) continue;
    if (/^[\w-]+(\s[\w-]+)*$/.test(s) && !/\s/.test(s) && s === s.toLowerCase() && !/[à-ÿ]/.test(s)) continue;
    if (/^[a-z]+(-[a-z]+)+$/.test(s)) continue;
    if (/^(GET|POST|PUT|DELETE|true|false|null|undefined|click|keydown|input|change|submit|hidden|button|checkbox)$/i.test(s)) continue;
    if (/^(application|text|image)\/[\w+.-]+$/.test(s)) continue;
    if (/<\/?[a-z][^>]*>/i.test(s)) continue;                                   // balisage
    if (/^[A-Z]{2,4}$/.test(s)) continue;                                        // codes de pays
    if (/^([0-9A-Fa-f]{3,6}\s*)+$/.test(s)) continue;                            // couleurs
    if (/^[\s,.;:»)?&$=\]"(\[]/.test(s)) continue;                               // morceaux de phrases assemblées
    if (/^light-dark|^\(|[{}]|^T\d|^use strict$|^Content-Type$|^LineString$|^[\w-]+Error$/.test(s)) continue;
    if (/^[a-z]+(\s[a-z]+)?$/.test(s) && /^(btn|ch|sur|tab|escape|enter)\b/i.test(s)) continue;
    if (/^(Tab|Escape|Enter|AFR|RCA|RD|NFD|ESH|Ko|Ko\))$/.test(s)) continue;
    if (/^[\[#.]|\/$|^[\w-]+\/[\w.-]*$|^[a-z]+(,[a-z.:()\[\]\w-]+)+$/.test(s)) continue;            // sélecteurs, chemins
    out.push(s);
  }
  return out;
}

async function page(p) {
  const fichier = path.join(RACINE, p);
  let html = fs.readFileSync(fichier, "utf8").replace(/<script src="\/i18n\/i18n.js"><\/script>/, "");
  const vc = new VirtualConsole();
  const url = "https://apsasante.com/" + p.replace(/index\.html$/, "");
  const dom = new JSDOM(html, {
    url, runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.fetch = async (u) => {
        const a = new URL(u, url);
        const f = a.origin === "https://apsasante.com" ? path.join(RACINE, decodeURIComponent(a.pathname)) : null;
        if (f && fs.existsSync(f) && fs.statSync(f).isFile()) { const b = fs.readFileSync(f); return { ok: true, status: 200, headers: { get: () => "application/json" }, json: async () => JSON.parse(b), text: async () => String(b), blob: async () => b }; }
        return { ok: false, status: 404, headers: { get: () => "" }, json: async () => ({}), text: async () => "" };
      };
      w.matchMedia = w.matchMedia || (() => ({ matches: false, addEventListener() { }, removeEventListener() { }, addListener() { } }));
      w.IntersectionObserver = w.IntersectionObserver || class { observe() { } unobserve() { } disconnect() { } };
      w.ResizeObserver = w.ResizeObserver || class { observe() { } unobserve() { } disconnect() { } };
      w.scrollTo = () => { }; w.HTMLElement.prototype.scrollIntoView = function () { };
      w.navigator.serviceWorker = undefined;
      w.localStorage.setItem("apsa-langue", "fr");
      w.AbortSignal.timeout = w.AbortSignal.timeout || (() => undefined);
      w.CSS = w.CSS || { supports: () => false, escape: s => s };
      w.HTMLCanvasElement.prototype.getContext = () => null;
    }
  });
  const w = dom.window, d = w.document;
  const erreurs = [];
  vc.on("jsdomError", e => erreurs.push(String(e.message || e).slice(0, 160)));
  await new Promise(r => setTimeout(r, 400));
  /* le programme de traduction, comme dans la page */
  w.eval(SRC);
  if (d.readyState !== "complete") await new Promise(r => w.addEventListener("load", r));
  await new Promise(r => setTimeout(r, 300));
  const A = w.apsaLangue;
  const releve = () => A.parcourir(d.documentElement, seg => {
    if (seg.riche) { const ctx = { els: [] }; ajoute(A.serie(seg.n, ctx), p, A.empreinte); }
    else ajoute(seg.n.data, p, A.empreinte);
  }, el => { for (const a of ["title", "aria-label", "placeholder", "alt", "data-titre-trad"]) if (el.hasAttribute(a)) ajoute(el.getAttribute(a), p, A.empreinte); if (el.nodeName === "INPUT" && /^(submit|button|reset)$/.test(el.type) && el.value) ajoute(el.value, p, A.empreinte); });
  releve();
  ajoute(d.title, p, A.empreinte);
  const md = d.querySelector('meta[name="description"]'); if (md) ajoute(md.getAttribute("content"), p, A.empreinte);
  /* ouvrir chaque fenêtre de la page (domaines, applications, organes, formations, carte) */
  const ancres = [...new Set([...d.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute("href")).filter(h => h.length > 1)), ...(p === "index.html" ? ["#afrique-COD-17", "#afrique-COD-20", "#afrique-COD-17-3", "#afrique-COD-8", "#afrique-COD-s0", "#afrique-COD-17-3-plan"] : [])];
  for (const h of ancres) { w.location.hash = h.slice(1); w.dispatchEvent(new w.HashChangeEvent("hashchange")); await new Promise(r => setTimeout(r, 15)); releve(); }
  /* textes écrits dans les programmes */
  let js = "";
  d.querySelectorAll("script:not([src])").forEach(s => { if (!/json/.test(s.type)) js += s.textContent + "\n"; });
  js = js.replace(/const en\s*=\s*\{[\s\S]*?\n\};/g, "").replace(/,?\s*en:\[(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|[^\]'"])*\]/g, "");
  for (const s of chaines(js)) ajoute(s, p + " (programme)", A.empreinte);
  for (const t of assemblees(js)) ajoute(t, p + " (phrases assemblées)", A.empreinte);
  for (const m of js.matchAll(/"[A-Z]{3}":"([^"]+)"/g)) ajoute(m[1], p + " (noms de pays)", A.empreinte);
  /* données JSON des actualités */
  d.querySelectorAll('script[type="application/json"]').forEach(s => {
    try { (function va(o) { if (typeof o === "string") { for (const para of o.split(/\n+/)) ajoute(para.replace(/^-\s*/, ""), p + " (données)", A.empreinte); ajoute(o, p + " (données)", A.empreinte); } else if (o && typeof o === "object") Object.entries(o).forEach(([k, v]) => { if (!/^(date|id|lien|btn|photos|pdf|src|cree)$/.test(k)) va(v); }); })(JSON.parse(s.textContent)); } catch { }
  });
  w.close();
  return erreurs;
}

/* noms des découpages et des types de lieux de la carte de l'Afrique (carte/AFR.json), avec leurs nombres */
/* noms de lieux (provinces, territoires, villes, villages, quartiers) : des noms propres, jamais traduits */
const NOMS = (() => {
  const n = new Set(), dir = path.join(RACINE, "carte");
  const vu = o => { if (Array.isArray(o)) o.forEach(vu); else if (o && typeof o === "object") { if (typeof o.n === "string") n.add(o.n); if (Array.isArray(o.e)) for (const e of o.e) { if (typeof e[1] === "string") n.add(e[1]); if (Array.isArray(e[2])) e[2].forEach(q => typeof q === "string" && n.add(q)); } if (Array.isArray(o.p)) for (const q of o.p) if (Array.isArray(q) && typeof q[0] === "string") n.add(q[0]); for (const v of Object.values(o)) if (v && typeof v === "object") vu(v); } };
  for (const f of fs.readdirSync(dir)) if (f.endsWith(".json") && f !== "AFR.json") { try { vu(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))); } catch { } }
  const a = JSON.parse(fs.readFileSync(path.join(dir, "AFR.json"), "utf8")); for (const v of Object.values(a.i)) if (v[1]) n.add(v[1]);
  return n;
})();
function carteLibelles(emp) {
  const a = JSON.parse(fs.readFileSync(path.join(RACINE, "carte/AFR.json"), "utf8"));
  for (const t of a.ty) ajoute(t, "carte", emp);
  ajoute("{0} villes et villages repérés", "carte", emp); ajoute("{0} localité repérée", "carte", emp);
  for (const v of Object.values(a.i)) for (const l of v[2] || []) { ajoute(l[0], "carte", emp); ajoute(l[1], "carte", emp); ajoute("{0} " + l[0], "carte", emp); ajoute("{0} " + l[1], "carte", emp); }
}
/* textes utilisés par /i18n/i18n.js lui-même, hors de la page */
const EXTRAS = ["Langue", "Traduction automatique, en cours de relecture."];
(async () => {
  for (const p of PAGES) {
    const e = await page(p);
    console.error(p, "→", CAT.size, "textes", e.length ? "(erreurs de page : " + e.length + ") " + e.slice(0, 3).join(" | ") : "");
  }
  { const w = new JSDOM("<!doctype html><body></body>", { runScripts: "outside-only", url: "https://apsasante.com/" }).window; w.localStorage.setItem("apsa-langue", "fr"); w.eval(SRC); await new Promise(r => setTimeout(r, 100)); const A = w.apsaLangue; if (A) { EXTRAS.forEach(x => ajoute(x, "i18n.js", A.empreinte)); carteLibelles(A.empreinte); } else throw new Error("i18n.js ne démarre pas"); }
  const t = {}; [...CAT.entries()].sort((a, b) => a[1].localeCompare(b[1], "fr")).forEach(([h, s]) => t[h] = s);
  const o = {}; ORIG.forEach((v, k) => o[k] = [...v]);
  fs.writeFileSync(path.join(RACINE, "i18n/fr.json"), JSON.stringify({ v: 1, langue: "fr", t }, null, 0));
  fs.writeFileSync(path.join(RACINE, "i18n/outils/origines.json"), JSON.stringify(o));
  fs.writeFileSync(path.join(RACINE, "i18n/modeles.json"), JSON.stringify(Object.values(t).filter(x => /\{\d+\}/.test(x))));
  fs.writeFileSync(path.join(RACINE, "i18n/outils/ordre.json"), JSON.stringify([...CAT.keys()]));
  let n = 0; Object.values(t).forEach(s => n += s.length);
  console.error("Total :", Object.keys(t).length, "textes,", n, "caractères");
})();
