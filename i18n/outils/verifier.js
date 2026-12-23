/* Vérifie qu'une langue s'affiche entièrement : ouvre chaque page dans jsdom avec cette langue,
   ouvre ses fenêtres, puis liste les textes restés en français.
   Usage : node i18n/outils/verifier.js <dossier du site> <chemin de jsdom> <langue> [dossier des traductions]
   Si la langue vaut « test », une fausse traduction en MAJUSCULES est fabriquée depuis fr.json. */
"use strict";
const fs = require("fs"), path = require("path");
const RACINE = path.resolve(process.argv[2] || "."), { JSDOM, VirtualConsole } = require(process.argv[3] || "jsdom");
const L = process.argv[4] || "en", DOSSIER = process.argv[5] || path.join(RACINE, "i18n");
const PAGES = ["index.html", "clinique/index.html", "international/index.html", "payer/index.html", "kibo/confidentialite.html"];
const SRC = fs.readFileSync(path.join(RACINE, "i18n/i18n.js"), "utf8");
const FR = JSON.parse(fs.readFileSync(path.join(RACINE, "i18n/fr.json"), "utf8")).t;
let DICO;
if (L === "test") { DICO = {}; for (const [h, s] of Object.entries(FR)) DICO[h] = s.replace(/(<\/?\d+\/?>|\{\d+\})|([^<{]+)/g, (m, a, b) => a || ("¤" + b.toUpperCase())); }
else DICO = JSON.parse(fs.readFileSync(path.join(DOSSIER, L + ".json"), "utf8")).t;
const LANGUE = L === "test" ? "en" : L;
const FRSET = new Set(Object.values(FR).map(s => s.replace(/<\/?\d+\/?>/g, "").replace(/\s+/g, " ").trim()));

async function page(p) {
  const html = fs.readFileSync(path.join(RACINE, p), "utf8").replace(/<script src="\/i18n\/i18n.js"><\/script>/, "");
  const url = "https://apsasante.com/" + p.replace(/index\.html$/, ""), vc = new VirtualConsole();
  const dom = new JSDOM(html, {
    url, runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.fetch = async (u) => {
        const a = new URL(u, url);
        if (/\/i18n\/[\w-]+\.json$/.test(a.pathname) && !/modeles\.json$/.test(a.pathname)) return { ok: true, status: 200, json: async () => ({ t: DICO }) };
        const f = a.origin === "https://apsasante.com" ? path.join(RACINE, decodeURIComponent(a.pathname)) : null;
        if (f && fs.existsSync(f) && fs.statSync(f).isFile()) { const b = fs.readFileSync(f); return { ok: true, status: 200, headers: { get: () => "application/json" }, json: async () => JSON.parse(b), text: async () => String(b), blob: async () => b }; }
        return { ok: false, status: 404, headers: { get: () => "" }, json: async () => ({}), text: async () => "" };
      };
      w.matchMedia = w.matchMedia || (() => ({ matches: false, addEventListener() { }, removeEventListener() { }, addListener() { } }));
      w.IntersectionObserver = class { observe() { } unobserve() { } disconnect() { } };
      w.ResizeObserver = class { observe() { } unobserve() { } disconnect() { } };
      w.scrollTo = () => { }; w.HTMLElement.prototype.scrollIntoView = function () { };
      w.navigator.serviceWorker = undefined; w.AbortSignal.timeout = w.AbortSignal.timeout || (() => undefined);
      w.CSS = w.CSS || { supports: () => false, escape: s => s }; w.HTMLCanvasElement.prototype.getContext = () => null;
      w.localStorage.setItem("apsa-langue", LANGUE);
      w.requestAnimationFrame = f => setTimeout(f, 0);
    }
  });
  const w = dom.window, d = w.document;
  await new Promise(r => setTimeout(r, 300));
  w.eval(SRC);
  await new Promise(r => setTimeout(r, 500));
  const restes = new Map();
  const releve = () => {
    const A = w.apsaLangue;
    A.parcourir(d.body, seg => {
      const t = (seg.riche ? seg.n.textContent : seg.n.data).replace(/\s+/g, " ").trim();
      const h = A.empreinte(t), pose = L === "test" ? t.includes("¤") : !FRSET.has(t) || DICO[h] === t;
      if (!pose && /[A-Za-zÀ-ÿ]{3}/.test(t)) restes.set(t, (restes.get(t) || 0) + 1);
    }, el => { for (const a of ["title", "aria-label", "placeholder", "alt"]) { const v = el.getAttribute(a); if (v && FRSET.has(v.trim()) && (L === "test" ? !v.includes("¤") : DICO[A.empreinte(v.trim())] !== v.trim()) && /[A-Za-zÀ-ÿ]{3}/.test(v)) restes.set("[" + a + "] " + v, 1); } });
  };
  releve();
  const ancres = [...new Set([...d.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute("href")).filter(h => h.length > 1)), ...(p === "index.html" ? ["#afrique-COD-17", "#afrique-COD-20", "#afrique-COD-17-3", "#afrique-COD-8", "#afrique-COD-s0"] : [])];
  for (const h of ancres) { w.location.hash = h.slice(1); w.dispatchEvent(new w.HashChangeEvent("hashchange")); await new Promise(r => setTimeout(r, /^#afrique/.test(h) ? 900 : 200)); releve(); }
  const info = { lang: d.documentElement.lang, dir: d.documentElement.dir, titre: d.title, bouton: (d.querySelector(".apsa-lg span") || {}).textContent };
  w.close();
  return { restes, info };
}
(async () => {
  let total = 0;
  for (const p of PAGES) {
    const { restes, info } = await page(p);
    total += restes.size;
    console.log(`${p} [${L}] lang=${info.lang} dir=${info.dir} bouton=${info.bouton} titre=${String(info.titre).slice(0, 60)} → ${restes.size} texte(s) restés en français`);
    [...restes.keys()].slice(0, 40).forEach(t => console.log("   · " + t.slice(0, 140)));
  }
  console.log("TOTAL", total);
  process.exit(total ? 1 : 0);
})();
