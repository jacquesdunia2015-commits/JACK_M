/* Textes de l'annuaire et leurs traductions.
   Usage : node annuaire/outils/textes.js <dossier du site> <chemin de jsdom>
   1. Relève chaque texte français de annuaire/index.html exactement comme /i18n/i18n.js le lit
      (plus les textes du programme, dans window.ANNUAIRE_TEXTES, et les liens « Annuaire » de la page d'accueil).
   2. Écrit annuaire/langues/fr.json, puis annuaire/langues/<langue>.json à partir de annuaire/outils/traductions.json
      (forme : { "texte français": { "en": "…", "es": "…" } }). Un texte sans traduction reste en français.
   Ces dictionnaires sont lus par /i18n/i18n.js grâce à l'attribut data-i18n-sup="/annuaire/langues/". */
"use strict";
const fs = require("fs"), path = require("path");
const RACINE = path.resolve(process.argv[2] || "."), { JSDOM } = require(process.argv[3] || "jsdom");
const SRC = fs.readFileSync(path.join(RACINE, "i18n/i18n.js"), "utf8");
const TRAD = JSON.parse(fs.readFileSync(path.join(RACINE, "annuaire/outils/traductions.json"), "utf8"));
const ACCUEIL = ["Annuaire", "Annuaire des spécialistes"];
const LETTRE = /[A-Za-zÀ-ÖØ-öø-ÿŒœ]/;
/* Les textes déjà dans le dictionnaire principal du site (ex. le choix de la langue) n'ont pas besoin d'être repris ici. */
const PRINCIPAL = new Set(Object.values(JSON.parse(fs.readFileSync(path.join(RACINE, "i18n/fr.json"), "utf8")).t));
(async () => {
  const html = fs.readFileSync(path.join(RACINE, "annuaire/index.html"), "utf8").replace(/<script src="\/i18n\/i18n.js"><\/script>/, "");
  const dom = new JSDOM(html, { url: "https://apsasante.com/annuaire/", runScripts: "dangerously", pretendToBeVisual: true,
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
  Object.values(w.ANNUAIRE_TEXTES || {}).forEach(ajoute); ACCUEIL.forEach(ajoute);
  /* noms des niveaux de lieu (province, district…), affichés au-dessus des listes : annuaire/lieux/*.json */
  const LX = path.join(RACINE, "annuaire/lieux");
  if (fs.existsSync(LX)) for (const f of fs.readdirSync(LX)) if (/^[A-Z]{2}\.json$/.test(f)) for (const e of JSON.parse(fs.readFileSync(path.join(LX, f), "utf8")).e) ajoute(e.charAt(0).toUpperCase() + e.slice(1));
  const dir = path.join(RACINE, "annuaire/langues"); fs.mkdirSync(dir, { recursive: true });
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
