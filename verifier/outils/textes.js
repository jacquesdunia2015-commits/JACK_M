/* Textes de la page Vérifier un document (verifier/index.html) et leurs traductions.
   Usage : node verifier/outils/textes.js <dossier du site> <chemin de jsdom>
   1. Relève chaque texte français de verifier/index.html exactement comme /i18n/i18n.js le lit
      (plus les textes du programme, dans window.VERIFIER_TEXTES).
   2. Écrit verifier/langues/fr.json, puis verifier/langues/<langue>.json à partir de verifier/outils/traductions.json
      (forme : { "texte français": { "en": "…", "es": "…" } }). Un texte sans traduction reste en français.
   Ces dictionnaires sont lus par /i18n/i18n.js grâce à l'attribut data-i18n-sup="/verifier/langues/". */
"use strict";
const fs = require("fs"), path = require("path");
const RACINE = path.resolve(process.argv[2] || "."), { JSDOM } = require(process.argv[3] || "jsdom");
const SRC = fs.readFileSync(path.join(RACINE, "i18n/i18n.js"), "utf8");
const TRAD = JSON.parse(fs.readFileSync(path.join(RACINE, "verifier/outils/traductions.json"), "utf8"));
const LETTRE = /[A-Za-zÀ-ÖØ-öø-ÿŒœ]/;
/* Les textes déjà dans le dictionnaire principal du site (ex. le choix de la langue) n'ont pas besoin d'être repris ici. */
const PRINCIPAL = new Set(Object.values(JSON.parse(fs.readFileSync(path.join(RACINE, "i18n/fr.json"), "utf8")).t));
(async () => {
  const html = fs.readFileSync(path.join(RACINE, "verifier/index.html"), "utf8").replace(/<script src="\/i18n\/i18n.js"><\/script>/, "");
  const dom = new JSDOM(html, { url: "https://apsasante.com/verifier/", runScripts: "dangerously", pretendToBeVisual: true,
    beforeParse(w) { w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}) }); w.localStorage.setItem("apsa-langue", "fr"); w.HTMLDialogElement && (w.HTMLDialogElement.prototype.showModal = function () { }); } });
  const w = dom.window, d = w.document;
  await new Promise(r => setTimeout(r, 200));
  w.eval(SRC);
  await new Promise(r => setTimeout(r, 300));
  const A = w.apsaLangue, T = new Map();
  const ajoute = s => { s = String(s || "").replace(/\s+/g, " ").trim(); if (s && LETTRE.test(s) && !/^https?:\/\/$/.test(s) && !PRINCIPAL.has(s)) T.set(A.empreinte(s), s); };
  A.parcourir(d.documentElement, seg => { if (seg.riche) ajoute(A.serie(seg.n, { els: [] })); else ajoute(seg.n.data); },
    el => { for (const a of ["title", "aria-label", "placeholder", "alt"]) if (el.hasAttribute(a)) ajoute(el.getAttribute(a)); });
  ajoute(d.title); ajoute(d.querySelector('meta[name="description"]').getAttribute("content"));
  Object.values(w.VERIFIER_TEXTES || {}).forEach(ajoute);
  const dir = path.join(RACINE, "verifier/langues"); fs.mkdirSync(dir, { recursive: true });
  const fr = {}; [...T.entries()].sort((a, b) => a[1].localeCompare(b[1], "fr")).forEach(([h, s]) => fr[h] = s);
  fs.writeFileSync(path.join(dir, "fr.json"), JSON.stringify({ v: 1, langue: "fr", t: fr }, null, 0));
  const langues = A.langues.map(l => l[0]).filter(l => l !== "fr"), manque = {};
  for (const l of langues) {
    const t = {};
    for (const [h, s] of Object.entries(fr)) { const x = TRAD[s] && TRAD[s][l]; if (x) t[h] = x; else (manque[l] ??= []).push(s); }
    fs.writeFileSync(path.join(dir, l + ".json"), JSON.stringify({ v: 1, langue: l, t }, null, 0));
  }
  const inutiles = Object.keys(TRAD).filter(s => !Object.values(fr).includes(s));
  console.error(Object.keys(fr).length, "textes ;", Object.keys(manque).length ? "à traduire : " + Object.entries(manque).map(([l, v]) => l + " " + v.length).join(", ") : "tout est traduit");
  if (inutiles.length) console.error("Traductions qui ne servent plus :", inutiles.length);
  if (process.env.LISTE) console.log(JSON.stringify(Object.values(fr), null, 1));
  w.close();
})();
