// Fabrique GUIDE-UTILISATION.html et .md à partir de ../guide.js (node guide/fabriquer-guide.js)
// puis : soffice --headless --convert-to docx|pdf guide/GUIDE-UTILISATION.html
const fs = require("fs"), path = require("path");
global.window = {}; require(path.join(__dirname, "..", "guide.js"));
const G = window.STOCK_GUIDE, ordre = [["fr", "Français"], ["sw", "Kiswahili"], ["en", "English"]];
const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const NOM = "Stock Clinique RDC";
const CREDIT = "Application créée par APSA — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC";
let html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Stock Clinique — Guide d'utilisation</title><style>
body{font-family:Arial,sans-serif;font-size:11pt;line-height:1.4}h1.cl{color:#1450a3;text-align:center;font-size:18pt;border-bottom:2px solid #1450a3;padding-bottom:6pt}
h1{font-size:16pt;color:#0b5d63;page-break-before:always}h1.premier{page-break-before:auto}h2{font-size:12.5pt;margin:12pt 0 4pt}li{margin:3pt 0}.lang{color:#555}</style></head><body>
<h1 class="cl">${NOM}</h1><p style="text-align:center"><b>Stock Clinique</b> — ${ordre.map(([k]) => esc(G[k].titre)).join(" · ")}</p><p style="text-align:center">${esc(CREDIT)}</p>`;
let md = `# ${NOM}\n\n**Stock Clinique** — ${ordre.map(([k]) => G[k].titre).join(" · ")}\n\n${CREDIT}\n\n${ordre.map(([k, n]) => `- [${n}](#${k})`).join("\n")}\n`;
ordre.forEach(([k, n], i) => {
  const g = G[k];
  html += `<h1${i ? "" : ' class="premier"'}>${esc(g.titre)} <span class="lang">(${n})</span></h1><p>${esc(g.intro)}</p>` +
    g.sections.map(s => `<h2>${esc(s.t)}</h2><ol>${s.e.map(e => `<li>${esc(e)}</li>`).join("")}</ol>`).join("");
  md += `\n---\n\n<a id="${k}"></a>\n## ${g.titre} (${n})\n\n${g.intro}\n` + g.sections.map(s => `\n### ${s.t}\n\n${s.e.map((e, j) => `${j + 1}. ${e}`).join("\n")}\n`).join("");
});
html += "</body></html>";
fs.writeFileSync(path.join(__dirname, "GUIDE-UTILISATION.html"), html); // à convertir puis supprimer
fs.writeFileSync(path.join(__dirname, "GUIDE-UTILISATION.md"), md);
