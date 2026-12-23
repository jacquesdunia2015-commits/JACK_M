// Fabrique un guide par langue à partir de ../guide.js, ../langues-plus.js et ../abonnement.js :
//   node guide/fabriquer-guide.js                    → guide/GUIDE-UTILISATION-<langue>.html (édition RDC : numéro +243)
//   EDITION=international node guide/fabriquer-guide.js → guide/GUIDE-UTILISATION-intl-<langue>.html (aucun numéro de téléphone)
// puis, pour chaque langue : soffice --headless --convert-to pdf guide/GUIDE-UTILISATION-<langue>.html
// et enfin : python3 outils-guides/verrouiller-pdf.py app/guide/*.pdf (PDF non modifiable).
// Le guide n'est proposé aux utilisateurs qu'en PDF : ne pas fabriquer de Word (.docx) ni de texte (.md) dans ce dossier, qui est public.
// (polices nécessaires : Liberation Sans, Noto Sans Devanagari, Noto Sans CJK SC). Les .html sont ensuite supprimés.
const fs = require("fs"), path = require("path");
const INTL = process.env.EDITION === "international";
global.window = INTL ? { APSA_EDITION: "international" } : {};
for (const f of ["langues.js", "langues-ln.js", "guide.js", "langues-plus.js", "langues-monde.js", "abonnement.js"]) require(path.join(__dirname, "..", f));
// Édition internationale : remplacer le paiement Airtel Money et l'aide WhatsApp (aucun numéro de téléphone)
if (INTL) {
  const I = require("./guide-international.js");
  for (const [k, g] of Object.entries(window.STOCK_GUIDE)) {
    const pay = g.sections[28], aide = g.sections[29];
    if (!I.payer[k] || !I.active[k] || !I.aide[k] || !/243/.test(pay.e[4]) || !/243/.test(aide.e[2])) throw new Error("guide international : texte à vérifier pour " + k);
    g.sections[28] = Object.assign({}, pay, { e: [...pay.e.slice(0, 4), I.payer[k], I.active[k], ...pay.e.slice(8)] });
    g.sections[29] = Object.assign({}, aide, { e: aide.e.map((e, j) => j === 2 ? I.aide[k] : e) });
  }
}
const G = window.STOCK_GUIDE, ABO = window.STOCK_ABONNEMENT, D = window.STOCK_TRADUCTIONS;
const LANGUES = [["fr", "Français"], ["en", "English"], ["sw", "Kiswahili"], ["ln", "Lingála"], ["lua", "Tshiluba"], ["kg", "Kikongo"], ["es", "Español"], ["hi", "हिन्दी"], ["zh", "中文"], ["bm", "Bamanankan"], ["wo", "Wolof"], ["rw", "Kinyarwanda"],
  ["ar", "العربية"], ["pt", "Português"], ["de", "Deutsch"], ["it", "Italiano"], ["ha", "Hausa"], ["yo", "Yorùbá"], ["ig", "Igbo"], ["ff", "Pulaar"], ["tw", "Twi"], ["ht", "Kreyòl ayisyen"],
  ["ja", "日本語"], ["ko", "한국어"], ["id", "Bahasa Indonesia"], ["vi", "Tiếng Việt"], ["th", "ไทย"], ["bn", "বাংলা"], ["ur", "اردو"]];
const RTL = new Set(["ar", "ur"]);
const POLICE = { hi: "'Noto Sans Devanagari','Liberation Sans',sans-serif", zh: "'Noto Sans CJK SC','Liberation Sans',sans-serif",
  ja: "'Noto Sans CJK JP','Liberation Sans',sans-serif", ko: "'Noto Sans CJK KR','Liberation Sans',sans-serif", th: "'Noto Sans Thai','Liberation Sans',sans-serif",
  bn: "'Noto Sans Bengali','Liberation Sans',sans-serif", ar: "'Noto Naskh Arabic','Liberation Sans',sans-serif", ur: "'Noto Nastaliq Urdu','Noto Naskh Arabic','Liberation Sans',sans-serif" };
// Les émojis des boutons sont retirés des guides PDF et Word : ils y pèsent lourd (images en couleur).
const sansEmoji = s => String(s).replace(/(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]\uFE0F?|\uFE0F|\u200D) ?/gu, "");
const esc = s => sansEmoji(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const NOM = "APSA Clinique";
// En-tête de chaque guide : logo officiel APSA, puis coordonnées de l'association (abonnement.js), puis nom de l'application
const LOGO = "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "..", "logo-apsa-complet.png")).toString("base64");
const SITES = [ABO.site, ABO.siteProchain].filter(Boolean).map(u => u.replace(/^https:\/\/(www\.)?/, "www."));
// Ordre des contacts : téléphone (édition RDC seulement), e-mail, puis le site juste sous l'e-mail
const contacts = l => [ABO.telephone && `${tr("Téléphone et WhatsApp", l)} : ${ABO.telephone}`, ABO.email && `${tr("E-mail", l)} : ${ABO.email}`, SITES.length && `${tr("Site web", l)} : ${SITES.join(" · ")}`].filter(Boolean);
// Ligne « Application créée par APSA … » : sans numéro ni adresse sur l'édition internationale
const credit = k => INTL ? String(L[k][7]).split(" · ")[0] : L[k][7];
const tr = (fr, l) => l === "fr" ? fr : (D[fr] && D[fr][l]) || fr;
// Libellés du tableau des prix (relecture par des locuteurs natifs conseillée)
const L = {
  fr: ["Prix de l'abonnement", "Formule", "Prix", "Réduction", "Par mois", "30 jours d'essai gratuit. Ensuite, l'abonnement d'un mois coûte 5 $ pendant les 6 premiers mois (tarif de lancement), puis 10 $ par mois pour toutes les formations sanitaires.", "au lieu de", "Application créée par APSA — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC"],
  en: ["Subscription prices", "Plan", "Price", "Discount", "Per month", "30-day free trial. After that, the 1-month subscription costs 5 $ for the first 6 months (launch price), then 10 $ a month for all health facilities.", "instead of", "App made by APSA — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, DRC"],
  sw: ["Bei ya usajili", "Mpango", "Bei", "Punguzo", "Kwa mwezi", "Siku 30 za majaribio bure. Baadaye, usajili wa mwezi 1 ni 5 $ kwa miezi 6 ya kwanza (bei ya uzinduzi), kisha 10 $ kwa mwezi kwa vituo vyote vya afya.", "badala ya", "Programu imetengenezwa na APSA — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, DRC"],
  ln: ["Ntalo ya abonnement", "Formule", "Ntalo", "Bokitisi", "Na sanza", "Mikolo 30 ya komeka ofele. Sima, abonnement ya sanza 1 ezali 5 $ mpo na sanza 6 ya liboso (ntalo ya ebandeli), sima 10 $ na sanza mpo na bilongelo nyonso.", "na esika ya", "Application esalemi na APSA — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC"],
  lua: ["Mushinga wa abonnement", "Formule", "Mushinga", "Dikepesha", "Pa ngondo", "Matuku 30 a diteta dia patupu. Pashishe, abonnement wa ngondo 1 udi 5 $ mu ngondo 6 ya kumpala (mushinga wa dibanga), pashishe 10 $ pa ngondo bua nzubu yonso ya bujangaji.", "pa muaba wa", "Application mienzibue kudi APSA — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC"],
  kg: ["Ntalu ya abonnement", "Formule", "Ntalu", "Kukulumusa", "Konso ngonda", "Bilumbu 30 ya kumeka ya pamba. Na nima, abonnement ya ngonda 1 kele 5 $ na ngonda 6 ya ntete (ntalu ya luyantiku), na nima 10 $ konso ngonda sambu na bisika yonso ya kunyakisa.", "na kisika ya", "Application me salama na APSA — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC"],
  es: ["Precios de la suscripción", "Plan", "Precio", "Descuento", "Al mes", "30 días de prueba gratis. Después, la suscripción de 1 mes cuesta 5 $ durante los 6 primeros meses (precio de lanzamiento) y luego 10 $ al mes para todos los centros de salud.", "en lugar de", "Aplicación creada por APSA — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC"],
  hi: ["सदस्यता की कीमतें", "योजना", "कीमत", "छूट", "प्रति महीना", "30 दिन का मुफ़्त परीक्षण। उसके बाद 1 महीने की सदस्यता पहले 6 महीने 5 $ (शुरुआती कीमत), फिर सभी स्वास्थ्य केंद्रों के लिए 10 $ प्रति महीना।", "के बजाय", "ऐप APSA द्वारा बनाया गया — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC"],
  zh: ["订阅价格", "套餐", "价格", "优惠", "每月", "免费试用 30 天。之后，1 个月订阅在前 6 个月为 5 $（推广价），之后所有医疗机构均为每月 10 $。", "原价", "应用由 APSA 开发 — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC"],
  bm: ["Abonnement sɔngɔ", "Formule", "Sɔngɔ", "Dɔgɔyali", "Kalo o kalo", "Tile 30 lajɛli fu. O kɔ, kalo 1 abonnement ye 5 $ ye kalo 6 fɔlɔw kɔnɔ (daminɛ sɔngɔ), o kɔ 10 $ kalo o kalo dɔgɔtɔrɔso bɛɛ ye.", "nɔ na", "Application dilanna APSA fɛ — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC"],
  wo: ["Njëgu abonnement", "Formule", "Njëg", "Wàññi", "Ci weer", "30 fan ngir jéem ci neen. Ba noppi, abonnement 1 weer mooy 5 $ ci 6 weer yu jëkk yi (njëgu tàmbali), ba noppi 10 $ ci weer ngir bépp bérébu fajukaay.", "ci barabu", "Application bi APSA moo ko def — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC"],
  rw: ["Ibiciro by'ifatabuguzi", "Ifatabuguzi", "Igiciro", "Igabanywa", "Ku kwezi", "Iminsi 30 yo kugerageza ku buntu. Nyuma yaho, ifatabuguzi ry'ukwezi 1 ni 5 $ mu mezi 6 ya mbere (igiciro cyo gutangiza), hanyuma 10 $ ku kwezi ku bigo nderabuzima byose.", "aho kuba", "Porogaramu yakozwe na APSA — Actions pour la Promotion de la Santé en Afrique · WhatsApp +243 999 870 833 · Goma, RDC (ubusemuzi bwa AI, buzasubirwamo)"],
};
// Libellés des langues ajoutées (traduction par IA, à faire relire)
for (const [k] of LANGUES) if (!L[k]) L[k] = JSON.parse(fs.readFileSync(path.join(__dirname, "libelles", k + ".json"), "utf8"));
// Mot « Sommaire » dans chaque langue (liste des parties en début de guide)
const SOMMAIRE = {"fr": "Sommaire", "en": "Contents", "es": "Índice", "pt": "Índice", "de": "Inhalt", "it": "Sommario", "ht": "Sa ki ladan", "id": "Daftar isi", "sw": "Yaliyomo", "ln": "Biloko ezali na kati", "lua": "Bidi munda", "kg": "Bima ya kele na kati", "rw": "Ibirimo", "bm": "Kɔnɔnafɛnw", "wo": "Li ci biir", "ha": "Abubuwan ciki", "yo": "Àwọn àkóónú", "ig": "Ihe dị n'ime", "ff": "Ko woni e nder", "tw": "Nea ɛwɔ mu", "hi": "विषय-सूची", "zh": "目录", "ar": "المحتويات", "ja": "目次", "ko": "목차", "vi": "Mục lục", "th": "สารบัญ", "bn": "সূচিপত্র", "ur": "فہرست"};
const nb = n => String(n).replace(".", ",");
const parMois = f => Math.round(f.prix / Math.round(f.jours / 30.5) * 100) / 100;
const argent = n => (n % 1 ? n.toFixed(2) : String(n));
function tableau(l, md) {
  const [t, cF, cP, cR, cM, intro, auLieu] = L[l];
  const rows = ABO.formules.map(f => [tr(f.nom, l), `${f.prix} $` + (f.sansRemise ? ` (${auLieu} ${f.sansRemise} $)` : ""), f.remise ? `−${f.remise} %` : "—", `${["en", "zh", "hi", "ja", "ko", "th", "bn", "ur", "ha", "yo", "ig", "tw"].includes(l) ? argent(parMois(f)) : nb(argent(parMois(f)))} $`]);
  if (md) return `\n### ${t}\n\n${intro}\n\n| ${cF} | ${cP} | ${cR} | ${cM} |\n|---|---|---|---|\n${rows.map(r => `| ${r.join(" | ")} |`).join("\n")}\n`;
  return `<h2>${esc(t)}</h2><p>${esc(intro)}</p><table><tr><th>${esc(cF)}</th><th>${esc(cP)}</th><th>${esc(cR)}</th><th>${esc(cM)}</th></tr>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`;
}
let md = `![APSA](../logo-apsa-complet.png)\n\n# ${NOM} — Guide d'utilisation\n\n${LANGUES.map(([k, n]) => `- [${n}](#${k})`).join("\n")}\n`;
for (const [k, n] of LANGUES) {
  const g = G[k]; if (!g) throw new Error("guide absent : " + k);
  const html = `<!DOCTYPE html><html lang="${k}"${RTL.has(k) ? ' dir="rtl"' : ""}><head><meta charset="utf-8"><title>${esc(NOM)} — ${esc(g.titre)}</title><style>
body{font-family:${POLICE[k] || "'Liberation Sans',Arial,sans-serif"};font-size:12pt;line-height:1.5}
h1,h2{font-family:${POLICE[k] || "'Liberation Sans',Arial,sans-serif"}}
h1.cl{color:#0057b8;text-align:center;font-size:20pt;border-bottom:3pt solid #f7d618;padding-bottom:6pt;margin-bottom:2pt}
.bande{height:4pt;background:#ce1021;margin:0 0 10pt}
h1{font-size:16pt;color:#0057b8}h2{font-size:12.5pt;color:#003d82;margin:14pt 0 4pt}li{margin:4pt 0}
body[dir=rtl],html[dir=rtl] body{direction:rtl}html[dir=rtl] th,html[dir=rtl] td{text-align:right}
table{border-collapse:collapse;width:100%;margin:6pt 0 4pt}th,td{border:1px solid #9bb7d9;padding:4pt 6pt;text-align:left}th{background:#e8f2ff}
.credit{text-align:center;color:#444;font-size:9.5pt}.logo{text-align:center;margin:0 0 2pt}.contacts{text-align:center;color:#13325b;font-size:10pt;margin:0 0 8pt}.sous{font-size:13pt;color:#13325b}.som p{margin:1pt 0 1pt 12pt;font-size:11pt}</style></head><body>
<p class="logo" align="center"><img src="${LOGO}" width="250" height="96" alt="APSA"></p>
<p class="contacts" align="center">${contacts(k).map(esc).join("<br>")}</p>
<h1 class="cl">${esc(NOM)}<br><span class="sous">${esc(tr("Guide d'utilisation", k))}</span></h1><div class="bande"></div>
<h1>${esc(g.titre)} (${esc(n)})</h1><p class="credit">${esc(credit(k))}</p><p>${esc(g.intro)}</p>
<h2>${esc(SOMMAIRE[k] || "Sommaire")}</h2><div class="som">${g.sections.map(s => `<p>${esc(s.t)}</p>`).join("")}</div>
${tableau(k)}
${g.sections.map(s => `<h2>${esc(s.t)}</h2><ol>${s.e.map(e => `<li>${esc(e)}</li>`).join("")}</ol>`).join("")}
</body></html>`;
  fs.writeFileSync(path.join(__dirname, `GUIDE-UTILISATION-${INTL ? "intl-" : ""}${k}.html`), html);
  md += `\n---\n\n<a id="${k}"></a>\n## ${g.titre} (${n})\n\n${contacts(k).join(" · ")}\n\n${L[k][7]}\n\n${g.intro}\n\n### ${SOMMAIRE[k] || "Sommaire"}\n\n${g.sections.map(s => `- ${s.t}`).join("\n")}\n${tableau(k, true)}` + g.sections.map(s => `\n### ${s.t}\n\n${s.e.map((e, j) => `${j + 1}. ${e}`).join("\n")}\n`).join("");
}
console.log("ok", LANGUES.length);
