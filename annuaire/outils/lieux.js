/* Listes des divisions administratives pour le formulaire de l'annuaire (pays → province → … → village).
   Usage : node annuaire/outils/lieux.js <dossier du site> <dossier node_modules avec country-region-data et i18n-iso-countries>
   Écrit annuaire/lieux/<code ISO à 2 lettres>.json (niveaux du haut) et, pour les pays très détaillés,
   annuaire/lieux/<code>-<n° du 1er niveau>.json (niveaux du bas, chargés seulement quand on choisit le 1er niveau).
   Sources :
   - Afrique : les fichiers de la carte du site (carte/*.json), tirés de geoBoundaries (CC BY 4.0) ; pour la RD Congo,
     les localités, villages et quartiers de la carte (OpenStreetMap, ODbL).
   - Reste du monde : premier niveau (province, région, État…) de country-region-data (licence MIT).
   Forme d'un fichier : { e: [nom de chaque niveau], n: [[noms] par niveau], p: [[indice du parent] par niveau, vide au 1er],
   d: niveau à partir duquel les données sont dans les fichiers <code>-<n>.json (absent si tout est ici),
   k: niveau dont l'indice donne <n> (0 si absent) }.
   Un nom vide ("") est une zone sans nom à ne pas proposer (lac, parc…). */
"use strict";
const fs = require("fs"), path = require("path");
const R = path.resolve(process.argv[2] || "."), NM = path.resolve(process.argv[3] || "node_modules");
const CRD = require(path.join(NM, "country-region-data/data.json")), ISO = require(path.join(NM, "i18n-iso-countries"));
const OUT = path.join(R, "annuaire/lieux"), lit = f => JSON.parse(fs.readFileSync(path.join(R, "carte", f + ".json"), "utf8"));
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".json")) fs.unlinkSync(path.join(OUT, f));
const ecris = (n, o) => fs.writeFileSync(path.join(OUT, n + ".json"), JSON.stringify(o));
const A = lit("AFR"), faits = new Set(); let taille = 0;
const COUPE_A = 3;                                           /* niveaux 0 à 2 dans le fichier du pays, les suivants découpés par 1er niveau */
for (const [k3, info] of Object.entries(A.i)) {
  const L = info[2], c2 = k3 === "ESH" ? "EH" : ISO.alpha3ToAlpha2(k3); if (!c2 || !L.length) continue;
  const niveaux = [];                                        /* [{n,p}] de chaque niveau, indices globaux */
  const garde = g => g.x ? "" : g.n;
  const base = lit(k3);
  for (let d = 0; d < L.length; d++) {
    let G;
    if (d < 2) G = base.n[d].g;
    else if (d === 2) G = lit(k3 + "-3").g;
    else {                                                   /* niveaux 3 et 4 : fichiers découpés ; p renvoie au niveau d-1 */
      const parts = fs.readdirSync(path.join(R, "carte")).filter(f => new RegExp("^" + k3 + "-4(-\\d+)?\\.json$").test(f)).sort((a, b) => (+(/-(\d+)\.json$/.exec(a) || [0, -1])[1]) - (+(/-(\d+)\.json$/.exec(b) || [0, -1])[1]));
      /* dans ces fichiers, p du niveau 4 renvoie à l'indice du niveau 3 dans le même fichier : on le rend global */
      G = []; let avant = 0;
      for (const f of parts) {
        const F = JSON.parse(fs.readFileSync(path.join(R, "carte", f), "utf8")).n, n = F[d - 3]; if (!n) continue;
        G.push(...(d === 4 ? n.g.map(g => ({ ...g, p: g.p + avant })) : n.g));
        if (d === 4) avant += F[0].g.length;
      }
    }
    niveaux.push({ n: G.map(garde), p: d ? G.map(g => g.p ?? -1) : [] });
  }
  const e = L.map(l => l[1]);
  if (k3 === "COD") {                                        /* RD Congo : localités, villages et quartiers sous chaque territoire ou ville */
    const n = [], p = [];
    for (let i = 0; i < niveaux[0].n.length; i++) {
      let q; try { q = lit("COD-l-" + i); } catch { continue; }
      const vus = new Set();
      for (const o of q.p) { const cle = o[0] + "|" + o[5]; if (!o[0] || vus.has(cle)) continue; vus.add(cle); n.push(o[0]); p.push(o[5]); }
    }
    niveaux.push({ n, p }); e.push("localité, village ou quartier");
  }
  /* chaîne des ancêtres de niveau 0 pour découper */
  const cle = info[3] === 1 ? 1 : 0;                         /* niveau qui donne le nom des fichiers découpés (comme la carte) */
  const racine = d => i => { let x = i; for (let j = d; j > cle; j--) x = niveaux[j].p[x]; return x; };
  const coupe = k3 === "COD" ? 2 : (niveaux.length > COUPE_A && niveaux.slice(COUPE_A).some(v => v.n.length > 800) ? COUPE_A : 0);
  const haut = coupe || niveaux.length, o = { e, n: niveaux.slice(0, haut).map(v => v.n), p: niveaux.slice(0, haut).map(v => v.p) };
  if (coupe) {
    o.d = coupe; if (cle) o.k = cle;
    for (let r = 0; r < niveaux[cle].n.length; r++) {
      const sub = { n: [], p: [], i: [] };                   /* i : indice global de chaque entrée, pour que p reste juste */
      for (let d = coupe; d < niveaux.length; d++) {
        const R0 = racine(d), I = [];
        niveaux[d].n.forEach((x, i) => { if (R0(i) === r) I.push(i); });
        sub.n.push(I.map(i => niveaux[d].n[i])); sub.p.push(I.map(i => niveaux[d].p[i])); sub.i.push(I);
      }
      const s = JSON.stringify(sub); taille += s.length; fs.writeFileSync(path.join(OUT, c2 + "-" + r + ".json"), s);
    }
  }
  const s = JSON.stringify(o); taille += s.length; ecris(c2, o); faits.add(c2);
}
/* Reste du monde : premier niveau seulement */
let monde = 0;
for (const c of CRD) {
  const c2 = c.countryShortCode; if (faits.has(c2) || !c.regions || c.regions.length < 2) continue;
  const o = { e: ["province, région ou État"], n: [c.regions.map(r => r.name)], p: [[]] };
  const s = JSON.stringify(o); taille += s.length; ecris(c2, o); monde++;
}
console.error("Afrique :", faits.size, "pays ; reste du monde :", monde, "pays ; total", Math.round(taille / 1024), "Ko");
