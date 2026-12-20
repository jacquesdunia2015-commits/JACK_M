/* LocaSuivi — exports des historiques et des listes : Excel (.xlsx), Word (.docx), PDF, impression.
   Excel et Word sont fabriqués ici (petit fichier ZIP sans compression), le PDF avec jsPDF (vendor/).
   Chaque document imprimé porte le logo APSA en haut. */
"use strict";
(function () {
const enc = new TextEncoder();
const xml = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
/* --- ZIP « stocké » (sans compression) --- */
const TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = TABLE[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(fichiers) {
  const parts = [], central = []; let pos = 0;
  for (const [nom, contenu] of fichiers) {
    const n = enc.encode(nom), d = typeof contenu === "string" ? enc.encode(contenu) : contenu, crc = crc32(d);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    parts.push(new Uint8Array(h.buffer), n, d);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, pos, true);
    central.push(new Uint8Array(c.buffer), n); pos += 30 + n.length + d.length;
  }
  const taille = central.reduce((s, x) => s + x.length, 0), fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, fichiers.length, true); fin.setUint16(10, fichiers.length, true); fin.setUint32(12, taille, true); fin.setUint32(16, pos, true);
  return new Blob([...parts, ...central, new Uint8Array(fin.buffer)]);
}
function telecharger(blob, nom) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const nomFichier = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "LocaSuivi";
async function logo() {
  try { const r = await fetch("logo-apsa.png"); if (!r.ok) throw 0; return new Uint8Array(await r.arrayBuffer()); }
  catch (e) { // page d'essai : le logo est déjà dans la page
    const i = document.querySelector('img[src^="data:image/png;base64,"]'); if (!i) return null;
    try { return Uint8Array.from(atob(i.getAttribute("src").split(",")[1]), c => c.charCodeAt(0)); } catch (x) { return null; } }
}
const tailleImage = u => { try { const v = new DataView(u.buffer, u.byteOffset); return { l: v.getUint32(16), h: v.getUint32(20) }; } catch (e) { return { l: 640, h: 245 }; } };

/* --- Excel (.xlsx) --- */
function colonne(i) { let s = ""; i++; while (i) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; }
async function xlsx(doc) {
  const img = await logo(), t = img ? tailleImage(img) : null, cx = 2400000, cy = t ? Math.round(cx * t.h / t.l) : 0;
  const haut = img ? Math.ceil(cy / 190500) + 1 : 0; // lignes laissées libres pour le logo (une ligne ≈ 15 points)
  const lignes = [...Array(haut).fill([]), [doc.entete || ""], [doc.titre], [doc.sousTitre || ""], [], doc.colonnes, ...doc.lignes], lt = haut + 4;
  const cellule = (v, r, c, gras) => { const ref = colonne(c) + (r + 1), s = gras ? ' s="1"' : ""; return typeof v === "number" && isFinite(v) ? `<c r="${ref}"${s}><v>${v}</v></c>` : `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${xml(v)}</t></is></c>`; };
  const rows = lignes.map((l, r) => l.length ? `<row r="${r + 1}">${l.map((v, c) => cellule(v, r, c, r === haut + 1 || r === lt)).join("")}</row>` : "").join("");
  const largeurs = doc.colonnes.map((_, c) => Math.min(60, Math.max(10, ...lignes.slice(lt).map(l => String(l[c] ?? "").length + 2)))).map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("");
  const f = [
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${img ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>' : ""}</Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xml(String(doc.feuille || "LocaSuivi").slice(0, 31).replace(/[\\/?*[\]:]/g, " "))}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ["xl/worksheets/sheet1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><cols>${largeurs}</cols><sheetData>${rows}</sheetData>${img ? '<drawing r:id="rId1"/>' : ""}</worksheet>`],
  ];
  if (img) f.push(
    ["xl/worksheets/_rels/sheet1.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>`],
    ["xl/drawings/_rels/drawing1.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/logo.png"/></Relationships>`],
    ["xl/drawings/drawing1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="${cx}" cy="${cy}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo APSA"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>`],
    ["xl/media/logo.png", img]);
  return zip(f);
}

/* --- Word (.docx) avec le logo APSA --- */
async function docx(doc) {
  const img = await logo(), t = img ? tailleImage(img) : null, cx = 2400000, cy = t ? Math.round(cx * t.h / t.l) : 0;
  const p = (txt, o = {}) => `<w:p>${o.centre ? '<w:pPr><w:jc w:val="center"/></w:pPr>' : ""}<w:r><w:rPr>${o.gras ? "<w:b/>" : ""}${o.taille ? `<w:sz w:val="${o.taille}"/>` : ""}${o.couleur ? `<w:color w:val="${o.couleur}"/>` : ""}</w:rPr><w:t xml:space="preserve">${xml(txt)}</w:t></w:r></w:p>`;
  const cell = (v, entete) => `<w:tc><w:tcPr>${entete ? '<w:shd w:val="clear" w:color="auto" w:fill="E6F3EC"/>' : ""}</w:tcPr><w:p><w:r><w:rPr>${entete ? "<w:b/>" : ""}<w:sz w:val="18"/></w:rPr><w:t xml:space="preserve">${xml(v)}</w:t></w:r></w:p></w:tc>`;
  const table = `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="single" w:sz="4" w:color="BBBBBB"/><w:left w:val="single" w:sz="4" w:color="BBBBBB"/><w:bottom w:val="single" w:sz="4" w:color="BBBBBB"/><w:right w:val="single" w:sz="4" w:color="BBBBBB"/><w:insideH w:val="single" w:sz="4" w:color="BBBBBB"/><w:insideV w:val="single" w:sz="4" w:color="BBBBBB"/></w:tblBorders></w:tblPr>` +
    `<w:tr>${doc.colonnes.map(c => cell(c, true)).join("")}</w:tr>` + (doc.lignes.length ? doc.lignes.map(l => `<w:tr>${doc.colonnes.map((_, i) => cell(l[i] ?? "")).join("")}</w:tr>`).join("") : `<w:tr>${cell(doc.vide || "—")}</w:tr>`) + `</w:tbl>`;
  const dessin = img ? `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Logo APSA"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>` : "";
  const corps = dessin + p(doc.entete || "", { centre: true, taille: 16, couleur: "555555" }) + p(doc.titre, { gras: true, taille: 32, couleur: "0B6B45" }) + p(doc.sousTitre || "", { taille: 20 }) + table + p("") + p(doc.pied || "", { taille: 16, couleur: "555555" });
  const fichiers = [
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ["word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${img ? '<Relationship Id="rIdLogo" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.png"/>' : ""}</Relationships>`],
    ["word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${corps}<w:sectPr><w:pgSz w:w="11906" w:h="16838"${doc.colonnes.length > 5 ? ' w:orient="landscape"' : ""}/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`],
  ];
  if (img) fichiers.push(["word/media/logo.png", img]);
  if (doc.colonnes.length > 5) fichiers[3][1] = fichiers[3][1].replace('w:w="11906" w:h="16838"', 'w:w="16838" w:h="11906"');
  return zip(fichiers);
}

/* --- PDF (jsPDF) --- */
const latin = s => String(s ?? "").replace(/[ɛƐ]/g, "e").replace(/[ɔƆ]/g, "o").replace(/[’‘]/g, "'").replace(/[“”«»]/g, '"').replace(/[—–]/g, "-").replace(/…/g, "...").replace(/[^\x00-\xff€]/g, "?");
async function pdf(doc) {
  if (!window.jspdf || !window.jspdf.jsPDF) throw new Error("PDF");
  const paysage = doc.colonnes.length > 5, P = new window.jspdf.jsPDF({ orientation: paysage ? "landscape" : "portrait", unit: "mm", format: "a4" });
  const L = P.internal.pageSize.getWidth(), H = P.internal.pageSize.getHeight(), m = 12; let y = m;
  const img = await logo();
  if (img) { const t = tailleImage(img), w = 60, h = w * t.h / t.l; let s = ""; for (const b of img) s += String.fromCharCode(b); P.addImage("data:image/png;base64," + btoa(s), "PNG", (L - w) / 2, y, w, h); y += h + 3; }
  P.setFontSize(8); P.setTextColor(90); P.text(P.splitTextToSize(latin(doc.entete || ""), L - 2 * m), L / 2, y, { align: "center" }); y += 8;
  P.setFontSize(15); P.setTextColor(11, 107, 69); P.text(latin(doc.titre), m, y); y += 6;
  P.setFontSize(9); P.setTextColor(40); if (doc.sousTitre) { P.text(P.splitTextToSize(latin(doc.sousTitre), L - 2 * m), m, y); y += 6; }
  const n = doc.colonnes.length, poids = doc.colonnes.map((c, i) => Math.max(6, Math.min(40, Math.max(String(c).length, ...doc.lignes.map(l => String(l[i] ?? "").length))))), tot = poids.reduce((s, x) => s + x, 0);
  const lg = poids.map(p => (L - 2 * m) * p / tot);
  const ligne = (vals, entete) => {
    P.setFontSize(8); const morceaux = vals.map((v, i) => P.splitTextToSize(latin(v), lg[i] - 2)), h = Math.max(...morceaux.map(x => x.length)) * 3.6 + 2;
    if (y + h > H - m) { P.addPage(); y = m; }
    let x = m; morceaux.forEach((t, i) => { if (entete) { P.setFillColor(230, 243, 236); P.rect(x, y, lg[i], h, "F"); } P.setDrawColor(190); P.rect(x, y, lg[i], h); P.setTextColor(entete ? 11 : 30, entete ? 107 : 30, entete ? 69 : 30); P.text(t, x + 1, y + 3.6); x += lg[i]; });
    y += h;
  };
  ligne(doc.colonnes, true); (doc.lignes.length ? doc.lignes : [[doc.vide || "-"].concat(Array(n - 1).fill(""))]).forEach(l => ligne(doc.colonnes.map((_, i) => l[i] ?? "")));
  y += 6; if (y > H - m) { P.addPage(); y = m; } P.setFontSize(8); P.setTextColor(90); P.text(P.splitTextToSize(latin(doc.pied || ""), L - 2 * m), m, y);
  return P.output("blob");
}

/* --- Impression (fenêtre du navigateur → imprimante ou « Enregistrer en PDF ») --- */
function imprimer(doc) {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(doc.titre)}</title><style>body{font:12px system-ui,Arial,sans-serif;color:#111;margin:18px}img{height:60px;display:block;margin:0 auto}.e{text-align:center;color:#555;font-size:11px}h1{color:#0b6b45;font-size:20px;margin:12px 0 4px}table{border-collapse:collapse;width:100%;margin-top:10px}th,td{border:1px solid #bbb;padding:4px 6px;text-align:left;vertical-align:top}th{background:#e6f3ec}.p{color:#555;font-size:11px;margin-top:12px}</style></head><body>
  <img src="logo-apsa.png" alt="APSA"><div class="e">${esc(doc.entete || "")}</div><h1>${esc(doc.titre)}</h1><div>${esc(doc.sousTitre || "")}</div>
  <table><thead><tr>${doc.colonnes.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${doc.lignes.map(l => `<tr>${doc.colonnes.map((_, i) => `<td>${esc(l[i] ?? "")}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${doc.colonnes.length}">${esc(doc.vide || "—")}</td></tr>`}</tbody></table>
  <div class="p">${esc(doc.pied || "")}</div><script>addEventListener("load",()=>setTimeout(()=>print(),300))<\/script></body></html>`;
  const f = document.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.appendChild(f);
  f.srcdoc = html; setTimeout(() => f.remove(), 60000);
}

async function exporter(format, doc) {
  const nom = nomFichier(doc.fichier || doc.titre) + "-" + new Date().toISOString().slice(0, 10);
  if (format === "xlsx") return telecharger(await xlsx(doc), nom + ".xlsx");
  if (format === "docx") return telecharger(await docx(doc), nom + ".docx");
  if (format === "pdf") return telecharger(await pdf(doc), nom + ".pdf");
  if (format === "imprimer") return imprimer(doc);
}
window.LocaExports = { exporter, xlsx, docx, pdf, zip, crc32 };
})();
