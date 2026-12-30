/* Prières de la Foi : application APSA (prière et Bible audio).
   Tout est gardé sur l'appareil (localStorage) : aucun compte, aucun suivi.
   Bible : Louis Segond 1910, domaine public (dossier bible/). Prières : texte original APSA (contenu.js). */
(() => {
'use strict';
const C = window.PF_CONFIG, K = window.PF_CONTENU, NATIF = () => window.PF_NATIF || null;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vue = $('#vue');

/* ---------- Données de l'appareil ---------- */
const CLE = 'pf-donnees-v1';
const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const versDate = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j, 12); };
const plusJours = (s, n) => { const d = versDate(s); d.setDate(d.getDate() + n); return jour(d); };
const ecart = (a, b) => Math.round((versDate(a) - versDate(b)) / 864e5);   // a - b, en jours
let S;
try { S = JSON.parse(localStorage.getItem(CLE)) || {}; } catch { S = {}; }
S = Object.assign({ debut: jour(), code: '', licence: null, taille: 18, nuit: false, voix: '', vitesse: 1, rappel: '06:00', serie: { dernier: '', n: 0 }, journal: [], pourtoi: [], plans: {}, defis: {}, consentIA: null, vu: false, lus: {} }, S);
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
garder();
const appliquerReglages = () => { document.body.classList.toggle('nuit', !!S.nuit); document.documentElement.style.setProperty('--taille', S.taille + 'px'); };
appliquerReglages();

/* ---------- Abonnement : essai, code d'activation, boutiques ---------- */
const finEssai = () => plusJours(S.debut, C.essaiJours);
const joursEssai = () => NATIF()?.sansEssaiLocal ? 0 : Math.max(0, ecart(finEssai(), jour()));   // boutiques : l'essai gratuit est celui de la boutique
const licenceOk = () => S.licence && S.licence.fin >= jour();
const premium = () => !!(NATIF()?.actif || licenceOk() || joursEssai() > 0);
const b64uVersOctets = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function verifierCode(code) {
  const m = /^PF1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(String(code || '').trim());
  if (!m || !crypto?.subtle) return null;
  try {
    const cle = await crypto.subtle.importKey('jwk', C.clePublique, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, cle, b64uVersOctets(m[2]), new TextEncoder().encode(m[1]));
    if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(b64uVersOctets(m[1])));
    if (p.a !== 'priere' || !/^\d{4}-\d{2}-\d{2}$/.test(p.d)) return null;
    return { fin: p.d, nom: p.c || '', formule: p.f || '' };
  } catch { return null; }
}
async function activerCode(code) {
  const l = await verifierCode(code);
  if (!l) return false;
  S.code = code.trim(); S.licence = l; garder(); return true;
}
if (S.code) verifierCode(S.code).then(l => { S.licence = l; garder(); });
const dateFr = s => versDate(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
const prix = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) + ' $';

/* ---------- Bible ---------- */
let LIVRES = null; const LIVRE = {};
async function livres() { if (!LIVRES) LIVRES = await (await fetch('bible/livres.json')).json(); return LIVRES; }
async function livre(code) { if (!LIVRE[code]) LIVRE[code] = await (await fetch(`bible/${code}.json`)).json(); return LIVRE[code]; }
const sansAccents = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ');
const ABREV = { ps: 'PSA', psaume: 'PSA', psaumes: 'PSA', gn: 'GEN', ex: 'EXO', mt: 'MAT', mc: 'MRK', lc: 'LUK', jn: 'JHN', ac: 'ACT', rm: 'ROM', ap: 'REV', apocalypse: 'REV', pr: 'PRO', proverbes: 'PRO', es: 'ISA', esaie: 'ISA', isaie: 'ISA', jr: 'JER', ph: 'PHP', ep: 'EPH', ga: 'GAL', he: 'HEB', jc: 'JAS', jacques: 'JAS', ct: 'SNG', cantique: 'SNG' };
async function codeLivre(nom) {
  const n = sansAccents(nom).replace(/\s+/g, ' ').trim(); if (!n) return null;
  if (ABREV[n]) return ABREV[n];
  const L = await livres();
  const exact = L.find(b => sansAccents(b.nom) === n || sansAccents(b.titre) === n || b.code.toLowerCase() === n);
  if (exact) return exact.code;
  const debut = L.find(b => sansAccents(b.nom).startsWith(n) && n.length >= 2);
  return debut ? debut.code : null;
}
/* « Jean 3:16 », « 1 Jean 1:9 », « Ps 23 », « JHN 3:16-18 » → { code, ch, de, a } */
async function lireRef(t) {
  const m = /^\s*((?:[123]\s*)?[^\d:]+?)\s*(\d+)(?:\s*[:.,]\s*(\d+)(?:\s*-\s*(\d+))?)?\s*$/.exec(String(t));
  if (!m) return null;
  const code = await codeLivre(m[1]); if (!code) return null;
  return { code, ch: +m[2], de: m[3] ? +m[3] : 0, a: m[4] ? +m[4] : (m[3] ? +m[3] : 0) };
}
async function nomLivre(code) { const L = await livres(); return L.find(b => b.code === code)?.nom || code; }
async function etiquette(r) { return `${await nomLivre(r.code)} ${r.ch}${r.de ? ':' + r.de + (r.a > r.de ? '-' + r.a : '') : ''}`; }
/* Texte exact d'une référence : [[n°, texte], …] ; null si elle n'existe pas (rien n'est jamais inventé). */
async function versets(r) {
  const L = await livres(), b = L.find(x => x.code === r.code); if (!b || r.ch < 1 || r.ch > b.ch.length) return null;
  const ch = (await livre(r.code))[r.ch - 1];
  if (!r.de) return ch;
  const v = ch.filter(x => { const n = parseInt(x[0]); return n >= r.de && n <= r.a; });
  return v.length ? v : null;
}
const refCode = async s => { const m = /^(\w{3}) (\d+):(\d+)(?:-(\d+))?$/.exec(s); return m ? { code: m[1], ch: +m[2], de: +m[3], a: +(m[4] || m[3]) } : lireRef(s); };
const htmlVersets = (vs, avecTitres) => vs.map(v => `${avecTitres && v[2] ? `<div class="section-titre">${esc(v[2])}</div>` : ''}<span data-v="${esc(v[0])}"><sup>${esc(v[0])}</sup>${esc(v[1])} </span>`).join('');

/* ---------- Lecture à voix haute (voix du téléphone, hors ligne si installée) ---------- */
const TTS = { q: [], i: 0, pause: false, fin: 0 };
const voixFr = () => (window.speechSynthesis?.getVoices() || []).filter(v => /^fr/i.test(v.lang));
function lire(morceaux, titre, surVerset) {
  if (!('speechSynthesis' in window)) { alert('Ce téléphone ne permet pas la lecture à voix haute. Essayez avec Chrome ou Safari à jour.'); return; }
  speechSynthesis.cancel();
  TTS.q = morceaux; TTS.i = 0; TTS.pause = false; TTS.surVerset = surVerset;
  if (S.minuterie) TTS.fin = Date.now() + S.minuterie * 60e3; else TTS.fin = 0;
  $('#lecteur-t').textContent = titre; $('#lecteur').classList.remove('cache'); $('#lecteur-pause').textContent = 'Pause';
  suivant();
}
function suivant() {
  if (TTS.i >= TTS.q.length || (TTS.fin && Date.now() > TTS.fin)) return arreter();
  const m = TTS.q[TTS.i], u = new SpeechSynthesisUtterance(m.t);
  const vs = voixFr(); u.voice = vs.find(v => v.name === S.voix) || vs.find(v => /fr-FR/i.test(v.lang)) || vs[0] || null;
  u.lang = u.voice?.lang || 'fr-FR'; u.rate = S.vitesse || 1;
  document.querySelectorAll('.lu').forEach(e => e.classList.remove('lu'));
  if (m.v) { const e = document.querySelector(`[data-v="${CSS.escape(m.v)}"]`); if (e) { e.classList.add('lu'); e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
  u.onend = () => { if (!TTS.pause) { TTS.i++; suivant(); } };
  u.onerror = () => { TTS.i++; suivant(); };
  speechSynthesis.speak(u);
}
function arreter() { try { speechSynthesis.cancel(); } catch {} TTS.q = []; $('#lecteur').classList.add('cache'); document.querySelectorAll('.lu').forEach(e => e.classList.remove('lu')); }
$('#lecteur-stop').onclick = arreter;
$('#lecteur-pause').onclick = () => {
  if (TTS.pause) { TTS.pause = false; speechSynthesis.resume(); if (!speechSynthesis.speaking) suivant(); $('#lecteur-pause').textContent = 'Pause'; }
  else { TTS.pause = true; speechSynthesis.pause(); $('#lecteur-pause').textContent = 'Reprendre'; }
};
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => {};

/* ---------- Contenu du jour ---------- */
const numeroJour = () => ecart(jour(), '2027-01-01');
const mod = (a, n) => ((a % n) + n) % n;
function themeDuJour(dec = 0) { const d = numeroJour() + dec, t = K.themes[mod(d, K.themes.length)]; return { t, ref: t[3][mod(Math.floor(d / K.themes.length), t[3].length)] }; }
function marquerPriere() {
  const a = jour(); if (S.serie.dernier === a) return;
  S.serie.n = S.serie.dernier === plusJours(a, -1) ? S.serie.n + 1 : 1; S.serie.dernier = a; garder();
}

/* ---------- Plans de lecture et défis ---------- */
function decouper(liste, n) { const r = []; for (let i = 0; i < n; i++) r.push(liste.slice(Math.round(i * liste.length / n), Math.round((i + 1) * liste.length / n))); return r; }
async function chapitres(codes) { const L = await livres(); return L.filter(b => !codes || codes.includes(b.code)).flatMap(b => b.ch.map((_, i) => `${b.code} ${i + 1}`)); }
const PLANS = {
  bible1an: { nom: 'La Bible en 1 an', jours: 365, lectures: async () => decouper(await chapitres(), 365) },
  nt90: { nom: 'Le Nouveau Testament en 90 jours', jours: 90, lectures: async () => { const L = await livres(); return decouper(await chapitres(L.slice(39).map(b => b.code)), 90); } },
  evangiles40: { nom: 'Les Évangiles en 40 jours', jours: 40, lectures: async () => decouper(await chapitres(['MAT', 'MRK', 'LUK', 'JHN']), 40) },
  psprov31: { nom: 'Psaumes et Proverbes en 31 jours', jours: 31, lectures: async () => { const ps = decouper(await chapitres(['PSA']), 31); return ps.map((p, i) => [...p, `PRO ${i + 1}`]); } },
};
const DEFIS = {
  d21: { nom: '21 jours de jeûne et de prière', jours: 21, texte: 'Le défi de janvier de beaucoup d’Églises : une lecture, une prière et une action chaque jour.' },
  d40: { nom: '40 jours vers Pâques', jours: 40, texte: 'Le temps du Carême : l’Évangile selon Luc, jusqu’à la Passion et la Résurrection.' },
  avent: { nom: 'L’Avent en 24 jours', jours: 24, texte: 'Du 1er au 24 décembre, les promesses et la naissance de Jésus.', fixe: m => `${new Date().getFullYear()}-12-01` },
};
const jourDe = (p, n) => Math.min(n, Math.max(1, ecart(jour(), p.debut) + 1));
const etiquetteChap = async s => { const [c, n] = s.split(' '); return `${await nomLivre(c)} ${n}`; };

/* ---------- Écrans ---------- */
let ecran = 'accueil', etatBible = {};
const verrou = (titre) => premium() ? '' : `<div class="bandeau">🔒 ${esc(titre)} fait partie de l’abonnement. <a href="#" data-act="abonnement">Voir les formules</a></div>`;
function bandeauEssai() {
  if (NATIF()?.actif || licenceOk()) return '';
  const j = joursEssai();
  if (j > 2) return `<div class="bandeau">Essai gratuit : encore <b>${j} jours</b>, toutes les fonctions ouvertes. Aucun prélèvement automatique.</div>`;
  if (j > 0) return `<div class="bandeau" style="border-width:2px">⏰ <b>Ton essai se termine dans ${j} jour${j > 1 ? 's' : ''}</b>, le ${dateFr(finEssai())}. Ensuite, la Bible reste gratuite ; le reste passe par l’abonnement (${prix(C.formules[0].prix)} par an). Tu n’as rien à faire pour ne pas payer. <a href="#" data-act="abonnement">Voir les formules</a></div>`;
  return `<div class="bandeau">Ton essai est terminé. La Bible reste gratuite. <a href="#" data-act="abonnement">S’abonner pour tout retrouver</a></div>`;
}
function rappelFinEssai() {   // notification 2 jours avant la fin de l'essai (si l'utilisateur l'a permis)
  const j = joursEssai(); if (j < 1 || j > 2 || S.avertiEssai === finEssai() || licenceOk() || NATIF()?.actif) return;
  S.avertiEssai = finEssai(); garder();
  try { if (window.Notification && Notification.permission === 'granted') new Notification('Prières de la Foi', { body: `Ton essai gratuit se termine le ${dateFr(finEssai())}. Rien ne sera prélevé sans ton accord.`, icon: 'icons/icon-192.png' }); } catch {}
}

async function vueAccueil() {
  const { t, ref } = themeDuJour(), r = await refCode(ref), vs = await versets(r), lab = await etiquette(r);
  const d21 = S.defis.d21;
  vue.innerHTML = `
    <button id="commencer" class="btn" data-act="commencer">▶ Commencer ici</button>
    ${bandeauEssai()}
    <div class="carte verte">
      <div class="ref">Verset du jour · ${esc(lab)}</div>
      <div class="verset">${htmlVersets(vs)}</div>
      <div class="ligne-btn"><button class="btn clair" data-act="partager-verset">Partager</button><button class="btn clair" data-act="ouvrir-ref" data-ref="${esc(ref)}">Lire le chapitre</button></div>
    </div>
    <div class="carte ${premium() ? '' : 'verrou'}">
      <h2 style="margin-top:0">Prière du jour : ${esc(t[1])}</h2>
      <p class="muted">${esc(K.meditations[t[0]])}</p>
      <p>${esc(K.prieres[t[0]])} Amen.</p>
      ${verrou('La prière du jour en audio')}
      <div class="ligne-btn"><button class="btn" data-act="ecouter-jour" ${premium() ? '' : 'disabled'}>🔊 Écouter la prière</button><button class="btn clair" data-act="j-ai-prie">✓ J’ai prié</button></div>
    </div>
    <div class="carte"><b>🔥 ${S.serie.n} jour${S.serie.n > 1 ? 's' : ''} de prière d’affilée</b><div class="muted">${S.serie.dernier === jour() ? 'Bravo, ta prière d’aujourd’hui est notée.' : 'Écoute ou lis la prière du jour pour continuer ta série.'}</div></div>
    ${d21 ? `<div class="carte"><b>${esc(DEFIS.d21.nom)}</b> · jour ${jourDe(d21, 21)} sur 21<div class="progres"><i style="width:${Math.round(Object.keys(d21.faits || {}).length / 21 * 100)}%"></i></div><button class="btn clair large" data-act="vue" data-vue="plans">Continuer le défi</button></div>`
      : `<div class="carte"><b>Le défi de janvier : 21 jours de jeûne et de prière</b><p class="muted">Une lecture, une prière et une petite action chaque jour.</p><button class="btn clair large" data-act="defi-demarrer" data-id="d21">Commencer le défi</button></div>`}
    <div class="carte"><b>Notre Père</b> · Matthieu 6:9-13<div class="ligne-btn"><button class="btn clair" data-act="ouvrir-ref" data-ref="MAT 6:9-13">Lire</button><button class="btn clair" data-act="ouvrir-ref" data-ref="PSA 23:1-6">Psaume 23</button></div></div>
    ${pied()}`;
  vue._jour = { t, vs, lab };
}

function pied() {
  return `<footer class="pied">Une application de l’<a href="https://www.apsasante.com" target="_blank" rel="noopener">APSA</a> · <a href="mailto:${C.apsa.email}">${C.apsa.email}</a><br><a href="https://www.apsasante.com" target="_blank" rel="noopener">www.apsasante.com</a><br>Bible : Louis Segond 1910 (domaine public)</footer>`;
}

async function vueBible() {
  const L = await livres(), e = etatBible;
  if (e.code && e.ch) {
    const b = L.find(x => x.code === e.code), vs = await versets({ code: e.code, ch: e.ch });
    S.lus[`${e.code} ${e.ch}`] = 1; garder();
    vue.innerHTML = `
      <div class="ligne-btn" style="margin-top:0"><button class="btn clair" data-act="bible-livre" data-code="${e.code}">← ${esc(b.nom)}</button><button class="btn" data-act="ecouter-chap" ${premium() ? '' : 'disabled'}>🔊 Écouter</button></div>
      ${premium() ? '' : verrou('L’écoute de la Bible')}
      <h1>${esc(b.nom)} ${e.ch}</h1>
      <div class="verset">${htmlVersets(vs, true)}</div>
      <div class="ligne-btn">${e.ch > 1 ? `<button class="btn clair" data-act="bible-chap" data-code="${e.code}" data-ch="${e.ch - 1}">← Chapitre ${e.ch - 1}</button>` : ''}${e.ch < b.ch.length ? `<button class="btn clair" data-act="bible-chap" data-code="${e.code}" data-ch="${e.ch + 1}">Chapitre ${e.ch + 1} →</button>` : ''}</div>
      ${pied()}`;
    if (e.v) { const el = vue.querySelector(`[data-v="${e.v}"]`); if (el) { el.classList.add('lu'); el.scrollIntoView({ block: 'center' }); } e.v = 0; }
    vue._chap = vs; return;
  }
  if (e.code) {
    const b = L.find(x => x.code === e.code);
    vue.innerHTML = `<button class="btn clair" data-act="bible-retour">← Tous les livres</button><h1>${esc(b.titre || b.nom)}</h1>
      <div class="chapitres">${b.ch.map((_, i) => `<button class="${S.lus[`${b.code} ${i + 1}`] ? 'fait' : ''}" data-act="bible-chap" data-code="${b.code}" data-ch="${i + 1}">${i + 1}</button>`).join('')}</div>${pied()}`;
    return;
  }
  const g = (a, z) => L.slice(a, z).map(b => `<button data-act="bible-livre" data-code="${b.code}">${esc(b.nom)}</button>`).join('');
  vue.innerHTML = `<h1>La Bible</h1><p class="muted">Louis Segond 1910 · gratuite et hors ligne</p>
    <form data-form="chercher"><label for="q">Chercher un mot ou une référence</label><input id="q" type="search" placeholder="ex. Jean 3:16 ou paix" value="${esc(e.q || '')}"><div class="ligne-btn"><button class="btn">Chercher</button></div></form>
    <div id="resultats"></div>
    <h2>Ancien Testament</h2><div class="grille">${g(0, 39)}</div>
    <h2>Nouveau Testament</h2><div class="grille">${g(39, 66)}</div>${pied()}`;
}

async function chercher(q) {
  const box = $('#resultats'); if (!q.trim()) { box.innerHTML = ''; return; }
  const r = await lireRef(q);
  if (r) { const vs = await versets(r); if (vs) { etatBible = { code: r.code, ch: r.ch, v: r.de }; return montrer('bible'); } }
  box.innerHTML = '<p class="muted">Recherche dans toute la Bible…</p>';
  const L = await livres(), mots = sansAccents(q).split(/\s+/).filter(m => m.length > 1), res = [];
  for (const b of L) {
    const d = await livre(b.code);
    d.forEach((c, i) => c.forEach(v => { const t = sansAccents(v[1]); if (res.length < 60 && mots.every(m => t.includes(m))) res.push([b, i + 1, v]); }));
    if (res.length >= 60) break;
  }
  box.innerHTML = res.length ? `<p class="muted">${res.length >= 60 ? '60 premiers résultats' : res.length + ' résultat' + (res.length > 1 ? 's' : '')}</p><ul class="liste">${res.map(([b, c, v]) => `<li><div class="f"><a href="#" data-act="bible-chap" data-code="${b.code}" data-ch="${c}" data-v="${esc(v[0])}"><b>${esc(b.nom)} ${c}:${esc(v[0])}</b></a><div>${esc(v[1])}</div></div></li>`).join('')}</ul>` : '<p>Aucun verset ne contient ces mots.</p>';
}

async function vuePlans() {
  let h = `<h1>Plans et défis</h1>${premium() ? '' : verrou('Les plans de lecture et les défis')}<h2>Défis de prière</h2>`;
  for (const [id, d] of Object.entries(DEFIS)) {
    const p = S.defis[id];
    if (!p) { h += `<div class="carte"><b>${esc(d.nom)}</b><p class="muted">${esc(d.texte)}</p><button class="btn clair large" data-act="defi-demarrer" data-id="${id}" ${premium() ? '' : 'disabled'}>Commencer</button></div>`; continue; }
    const n = jourDe(p, d.jours), faits = Object.keys(p.faits || {}).length;
    h += `<div class="carte verte"><b>${esc(d.nom)}</b> · jour ${n} sur ${d.jours}<div class="progres"><i style="width:${Math.round(faits / d.jours * 100)}%"></i></div>${await jourDefi(id, n, p)}
      <details><summary>Tous les jours</summary><ul class="liste">${(await Promise.all(Array.from({ length: d.jours }, async (_, i) => `<li><input type="checkbox" class="case" data-act="defi-fait" data-id="${id}" data-j="${i + 1}" ${p.faits?.[i + 1] ? 'checked' : ''} aria-label="Jour ${i + 1} fait"><div class="f"><a href="#" data-act="defi-jour" data-id="${id}" data-j="${i + 1}">Jour ${i + 1}</a> · ${esc(await titreJourDefi(id, i + 1))}</div></li>`))).join('')}</ul></details>
      <button class="btn clair" style="margin-top:8px" data-act="defi-arreter" data-id="${id}">Arrêter ce défi</button></div>`;
  }
  h += '<h2>Plans de lecture</h2>';
  for (const [id, pl] of Object.entries(PLANS)) {
    const p = S.plans[id];
    if (!p) { h += `<div class="carte"><b>${esc(pl.nom)}</b><button class="btn clair large" style="margin-top:8px" data-act="plan-demarrer" data-id="${id}" ${premium() ? '' : 'disabled'}>Commencer</button></div>`; continue; }
    const lect = await pl.lectures(), n = jourDe(p, pl.jours), faits = Object.keys(p.faits || {}).length;
    const items = await Promise.all(lect[n - 1].map(async c => `<button class="btn clair" data-act="ouvrir-ref" data-ref="${c}">${esc(await etiquetteChap(c))}</button>`));
    h += `<div class="carte verte"><b>${esc(pl.nom)}</b> · jour ${n} sur ${pl.jours}<div class="progres"><i style="width:${Math.round(faits / pl.jours * 100)}%"></i></div>
      <div class="ligne-btn">${items.join('')}</div>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="case" data-act="plan-fait" data-id="${id}" data-j="${n}" ${p.faits?.[n] ? 'checked' : ''}> Lecture du jour ${n} faite</label>
      <button class="btn clair" style="margin-top:8px" data-act="plan-arreter" data-id="${id}">Arrêter ce plan</button></div>`;
  }
  vue.innerHTML = h + pied();
}
async function titreJourDefi(id, j) {
  if (id === 'd21') return K.defi21[j - 1][0];
  const ref = (id === 'd40' ? K.defi40 : K.avent)[j - 1]; return etiquette(await refCode(ref));
}
async function jourDefi(id, j, p) {
  if (id === 'd21') {
    const [titre, lect, th, action] = K.defi21[j - 1], lab = await etiquette(await refCode(lect));
    return `<h3>Jour ${j} : ${esc(titre)}</h3><p><b>Lecture :</b> <a href="#" data-act="ouvrir-ref" data-ref="${lect}">${esc(lab)}</a></p><p><b>Prière :</b> ${esc(K.prieres[th])} Amen.</p><p><b>Action du jour :</b> ${esc(action)}</p>
      <div class="ligne-btn"><button class="btn" data-act="ecouter-defi" data-j="${j}" ${premium() ? '' : 'disabled'}>🔊 Écouter</button><button class="btn clair" data-act="defi-fait-btn" data-id="${id}" data-j="${j}">✓ Jour ${j} fait</button></div>
      <p class="muted">Jeûne : chacun choisit selon sa santé (un repas, une partie de la journée…). En cas de maladie, de grossesse ou de traitement, demandez d’abord conseil à un médecin.</p>`;
  }
  const ref = (id === 'd40' ? K.defi40 : K.avent)[j - 1], lab = await etiquette(await refCode(ref));
  return `<h3>Jour ${j}</h3><p><b>Lecture :</b> <a href="#" data-act="ouvrir-ref" data-ref="${ref}">${esc(lab)}</a></p><button class="btn clair" data-act="defi-fait-btn" data-id="${id}" data-j="${j}">✓ Jour ${j} fait</button>`;
}

function vuePrier() {
  const j = S.journal.slice().reverse(), pt = S.pourtoi.slice().reverse();
  vue.innerHTML = `<h1>Prier</h1>${premium() ? '' : verrou('Le journal et le compagnon de prière')}
    <div class="carte verte"><h2 style="margin-top:0">Compagnon de prière</h2><p class="muted">Écris en quelques mots ce que tu vis. Je te propose des versets de la Bible et une prière.</p>
      <form data-form="compagnon"><textarea id="c-texte" placeholder="ex. J’ai un examen demain et j’ai peur" maxlength="500"></textarea><div class="ligne-btn"><button class="btn" ${premium() ? '' : 'disabled'}>Trouver des versets</button></div></form><div id="c-res"></div></div>
    <div class="carte"><h2 style="margin-top:0">Mon journal de prière</h2><p class="muted">Gardé seulement sur cet appareil.</p>
      <form data-form="journal"><label for="j-sujet">Nouveau sujet de prière</label><input id="j-sujet" type="text" maxlength="200" placeholder="ex. La santé de maman"><div class="ligne-btn"><button class="btn" ${premium() ? '' : 'disabled'}>Ajouter</button></div></form>
      <ul class="liste">${j.map(x => `<li><input type="checkbox" class="case" data-act="exauce" data-id="${x.id}" ${x.exauce ? 'checked' : ''} aria-label="Prière exaucée"><div class="f"><b>${esc(x.sujet)}</b><div class="muted">${dateFr(x.date)}${x.exauce ? ' · ✓ exaucée le ' + dateFr(x.exauce) : ''}</div><div class="ligne-btn"><button class="btn clair" data-act="partager-sujet" data-id="${x.id}">Demander à un ami de prier</button><button class="btn clair" data-act="suppr-journal" data-id="${x.id}">Supprimer</button></div></div></li>`).join('') || '<li class="muted">Aucun sujet pour le moment.</li>'}</ul></div>
    <div class="carte"><h2 style="margin-top:0">Je prie pour toi</h2><p class="muted">Les sujets que tes amis t’ont envoyés.</p>
      <ul class="liste">${pt.map(x => `<li><div class="f"><b>${esc(x.sujet)}</b><div class="muted">${x.de ? 'De ' + esc(x.de) + ' · ' : ''}${dateFr(x.date)}</div><div class="ligne-btn"><button class="btn clair" data-act="prie-pour" data-id="${x.id}">🙏 J’ai prié${x.n ? ' (' + x.n + ')' : ''}</button><button class="btn clair" data-act="suppr-pourtoi" data-id="${x.id}">Retirer</button></div></div></li>`).join('') || '<li class="muted">Rien pour le moment.</li>'}</ul></div>
    ${pied()}`;
}

/* Compagnon : versets choisis dans l'index des thèmes ; l'IA (si ouverte) ne donne que des références, vérifiées ici. */
function themesLocaux(texte) {
  const mots = sansAccents(texte).split(/[^a-z0-9]+/).filter(m => m.length > 2);
  return K.themes.map(t => { const cles = sansAccents(t[2] + ' ' + t[1]).split(/[^a-z0-9]+/).filter(Boolean); let s = 0; for (const m of mots) for (const c of cles) if (c === m || (m.length > 4 && c.length > 4 && (c.startsWith(m.slice(0, 5)) || m.startsWith(c.slice(0, 5))))) s++; return [s, t]; })
    .filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || sansAccents(texte).indexOf(sansAccents(a[1][2]).split(' ')[0]) - sansAccents(texte).indexOf(sansAccents(b[1][2]).split(' ')[0])).map(x => x[1]);
}
async function compagnon(texte) {
  const box = $('#c-res'), n = sansAccents(texte);
  if (K.alerte.some(a => n.includes(sansAccents(a)))) {
    box.innerHTML = `<div class="alerte"><b>Tu n’es pas seul.</b> Ce que tu vis semble très lourd. S’il te plaît, parle tout de suite à quelqu’un : un proche, un responsable de ton Église, ou les services d’urgence de ton pays. Si tu es en danger maintenant, appelle les secours.<br><br>Dieu est près de ceux qui ont le cœur brisé (Psaume 34:19), et des personnes autour de toi peuvent t’aider.</div>`;
    return;
  }
  box.innerHTML = '<p class="muted">Je cherche…</p>';
  let refs = [], theme = null;
  if (S.consentIA === null && navigator.onLine && C.api) {
    S.consentIA = confirm('Pour mieux comprendre ta demande, ton texte peut être envoyé une fois à une IA (Claude, d’Anthropic). APSA ne le garde pas. Les versets viennent toujours de la Bible de l’application.\n\nOK = accepter · Annuler = chercher seulement sur l’appareil') ; garder();
  }
  if (S.consentIA && navigator.onLine && C.api) {
    try {
      const r = await fetch(C.api + 'compagnon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: 'priere', texte: texte.slice(0, 500) }) });
      if (r.ok) { const d = await r.json(); refs = (d.refs || []).slice(0, 5); theme = K.themes.find(t => t[0] === d.theme) || null; }
    } catch {}
  }
  const loc = themesLocaux(texte); if (!theme) theme = loc[0] || K.themes.find(t => t[0] === 'confiance');
  if (refs.length < 3) refs = [...new Set([...refs, ...theme[3], ...(loc[1]?.[3] || [])])].slice(0, 5);
  const blocs = [];
  for (const ref of refs) { const r = await refCode(ref); if (!r) continue; const vs = await versets(r); if (!vs) continue; blocs.push(`<div class="carte"><div class="ref">${esc(await etiquette(r))}</div><div class="verset">${htmlVersets(vs)}</div></div>`); if (blocs.length >= 5) break; }
  vue._compagnon = { theme, texte: blocs.join(' ') };
  box.innerHTML = `<h3>${esc(theme[1])}</h3>${blocs.join('')}<div class="carte"><b>Une prière</b><p>${esc(K.prieres[theme[0]])} Amen.</p><div class="ligne-btn"><button class="btn" data-act="ecouter-compagnon">🔊 Écouter</button><button class="btn clair" data-act="garder-sujet">Ajouter à mon journal</button></div></div>`;
}

function vueAbonnement() {
  const n = NATIF(), lic = licenceOk();
  let h = `<h1>Abonnement</h1>`;
  if (n?.actif) h += `<div class="carte verte"><b>✓ Abonnement actif</b> (boutique).</div>`;
  else if (lic) h += `<div class="carte verte"><b>✓ Abonnement actif</b> jusqu’au ${dateFr(S.licence.fin)}${S.licence.nom ? ', au nom de ' + esc(S.licence.nom) : ''}.</div>`;
  else h += bandeauEssai();
  h += `<div class="carte"><b>Toujours gratuit :</b> toute la Bible, la recherche, le verset du jour, le Notre Père.<br><b>Avec l’abonnement :</b> prière du jour en audio, écoute de la Bible, plans de lecture, défis, journal, compagnon de prière, mode famille.</div>
    <h2>Choisir une formule</h2>
    ${C.formules.map((f, i) => `<label class="formule ${f.avant ? 'choisie' : ''}" data-act="formule" data-i="${i}"><input type="radio" name="formule" value="${i}" ${f.avant ? 'checked' : ''} class="case"><div><b>${esc(f.nom)}</b> ${f.avant ? '<span class="badge">Le plus choisi</span>' : ''}<div class="muted">${esc(f.detail)}</div></div><div class="prix">${prix(f.prix)}</div></label>`).join('')}`;
  if (n) {
    h += `<div class="ligne-btn"><button class="btn large" data-act="natif-acheter">Continuer</button></div><div class="ligne-btn"><button class="btn clair" data-act="natif-restaurer">Restaurer mes achats</button><button class="btn clair" data-act="natif-gerer">Gérer ou résilier</button></div>
      <p class="muted">${esc(n.texteEssai || '')} L’abonnement se renouvelle automatiquement à la fin de chaque période, sauf si tu le résilies au moins 24 heures avant. Tu peux le résilier à tout moment, en un clic, dans « Gérer ou résilier ». <a href="https://apsasante.com/priere/confidentialite.html" target="_blank" rel="noopener">Confidentialité</a></p>
      <h2>J’ai déjà un code d’activation</h2><form data-form="code"><input id="code" type="text" placeholder="PF1.…" autocomplete="off" spellcheck="false"><div class="ligne-btn"><button class="btn clair large">Activer</button></div></form><div id="code-res"></div>`;
  } else {
    h += `<form data-form="payer"><label for="p-nom">Ton nom (il sera écrit sur ton code)</label><input id="p-nom" type="text" maxlength="100" autocomplete="name" required>
      <div class="ligne-btn"><button class="btn large">Payer en ligne</button></div></form><div id="p-res"></div>
      <p class="muted">Sur la version web, il n’y a <b>pas de renouvellement automatique</b> : tu paies une période, et rien n’est prélevé ensuite. Remboursement complet sous 14 jours sur simple demande à <a href="mailto:${C.apsa.email}">${C.apsa.email}</a>.</p>
      <h2>J’ai un code d’activation</h2><form data-form="code"><input id="code" type="text" placeholder="PF1.…" autocomplete="off" spellcheck="false"><div class="ligne-btn"><button class="btn clair large">Activer</button></div></form><div id="code-res"></div>`;
  }
  vue.innerHTML = h + pied();
}
async function payer(nom) {
  const box = $('#p-res'), i = +(document.querySelector('input[name=formule]:checked')?.value || 0);
  box.innerHTML = '<p class="muted">Ouverture du paiement…</p>';
  try {
    const m = await (await fetch(C.api + 'moyens?app=priere')).json(), moyens = (m.moyens || []).filter(x => ['paddle', 'stripe', 'visa', 'mastercard'].includes(x));
    if (!moyens.length) throw new Error('ferme');
    const r = await fetch(C.api + 'payer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: 'priere', formule: i, structure: nom, nom, moyen: moyens[0] }) });
    const d = await r.json(); if (!r.ok || !d.ref) throw new Error(d.erreur || 'erreur');
    if (d.url) window.open(d.url, '_blank', 'noopener');
    box.innerHTML = `<div class="bandeau">La page de paiement s’est ouverte. Une fois le paiement confirmé, ton abonnement s’active ici tout seul.</div>`;
    for (let k = 0; k < 150; k++) {
      await new Promise(z => setTimeout(z, 4000));
      const s = await (await fetch(C.api + 'statut/' + d.ref)).json().catch(() => ({}));
      if (s.code && await activerCode(s.code)) { box.innerHTML = `<div class="carte verte"><b>✓ Merci !</b> Ton abonnement est actif jusqu’au ${dateFr(S.licence.fin)}. Garde ce code pour tes autres appareils :<br><code style="word-break:break-all">${esc(s.code)}</code></div>`; return; }
      if (s.statut === 'echec') throw new Error('Le paiement n’a pas abouti.');
    }
  } catch (e) {
    box.innerHTML = `<div class="bandeau">${e.message === 'ferme' ? 'Le paiement en ligne ouvre bientôt.' : esc(e.message)} Tu peux écrire à <a href="mailto:${C.apsa.email}?subject=${encodeURIComponent('Abonnement Prières de la Foi')}">${C.apsa.email}</a> pour recevoir un code d’activation.</div>`;
  }
}

function vuePlus() {
  const vs = voixFr();
  vue.innerHTML = `<h1>Plus</h1>
    <div class="carte"><button class="btn large" data-act="abonnement">Mon abonnement</button></div>
    <div class="carte"><h2 style="margin-top:0">Installer l’application</h2><p class="muted">Elle marche ensuite sans internet.</p><button class="btn large" data-act="installer">Installer en un clic</button><p class="muted" id="inst-aide"></p></div>
    <div class="carte"><h2 style="margin-top:0">Aide</h2><div class="ligne-btn"><a class="btn clair" href="Guide-Prieres-de-la-Foi.pdf" target="_blank" rel="noopener">Guide d’utilisation (PDF)</a>${C.youtube ? `<a class="btn clair" href="${esc(C.youtube)}" target="_blank" rel="noopener">Nos vidéos de prière</a>` : ''}<button class="btn clair" data-act="commencer">Revoir « Commencer ici »</button></div></div>
    <div class="carte"><h2 style="margin-top:0">Rappel de prière</h2><label for="r-heure">Heure</label><input id="r-heure" type="time" value="${esc(S.rappel)}"><div class="ligne-btn"><button class="btn clair" data-act="rappel">${NATIF() ? 'Programmer le rappel' : 'Ajouter au calendrier du téléphone'}</button><button class="btn clair" data-act="notif">Autoriser les notifications</button></div></div>
    <div class="carte"><h2 style="margin-top:0">Lecture et affichage</h2>
      <label for="taille">Taille du texte : <span id="taille-v">${S.taille}</span> px</label><input id="taille" type="range" min="15" max="30" value="${S.taille}" style="width:100%">
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="case" id="nuit" ${S.nuit ? 'checked' : ''}> Mode nuit</label>
      <label for="voix">Voix</label><select id="voix"><option value="">Automatique</option>${vs.map(v => `<option ${v.name === S.voix ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
      ${vs.length ? '' : '<p class="muted">Aucune voix française trouvée. Sur Android : Réglages > Langues > Synthèse vocale, puis installer le français.</p>'}
      <label for="vitesse">Vitesse : <span id="vitesse-v">${S.vitesse}</span></label><input id="vitesse" type="range" min="0.6" max="1.6" step="0.1" value="${S.vitesse}" style="width:100%">
      <label for="minuterie">Arrêter la lecture après</label><select id="minuterie">${[0, 15, 30, 60].map(m => `<option value="${m}" ${(S.minuterie || 0) == m ? 'selected' : ''}>${m ? m + ' minutes' : 'Jamais'}</option>`).join('')}</select></div>
    <div class="carte"><h2 style="margin-top:0">Hors ligne</h2><p class="muted">Garde toute la Bible sur cet appareil (environ 5 Mo).</p><button class="btn clair large" data-act="hors-ligne">Garder toute la Bible</button><p id="hl" class="muted"></p></div>
    <div class="carte"><h2 style="margin-top:0">Partager</h2><button class="btn clair large" data-act="partager-app">Partager l’application</button>
      <div class="qr" style="margin-top:12px"><div><img src="icons/qr-app.png" alt="QR code de l’application">L’application</div><div><a href="https://www.apsasante.com" target="_blank" rel="noopener"><img src="icons/qr-site.png" alt="QR code du site de l’APSA"></a>Site de l’APSA</div></div></div>
    <div class="carte"><h2 style="margin-top:0">Contact</h2><p><a href="mailto:${C.apsa.email}">${C.apsa.email}</a><br><a href="https://www.apsasante.com" target="_blank" rel="noopener">www.apsasante.com</a></p><p><a href="../confidentialite.html">Politique de confidentialité</a></p></div>
    ${pied()}`;
}

/* ---------- Commencer ici ---------- */
function commencer(etape = 1) {
  fermerModal();
  const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal';
  const contenu = {
    1: `<h2 style="margin-top:0">Étape 1 sur 3 : ton rappel de prière</h2><p>À quelle heure veux-tu prier chaque jour ?</p><input id="m-heure" type="time" value="${esc(S.rappel)}"><div class="ligne-btn"><button class="btn" data-act="m-rappel">${NATIF() ? 'Programmer le rappel' : 'Ajouter au calendrier'}</button><button class="btn clair" data-act="m-etape" data-e="2">Passer</button></div><p class="muted">Tu as ${C.essaiJours} jours d’essai gratuit, toutes les fonctions ouvertes, sans carte.</p>`,
    2: `<h2 style="margin-top:0">Étape 2 sur 3 : la prière du jour</h2><p>Chaque jour : un verset, une courte méditation et une prière, à lire ou à écouter.</p><div class="ligne-btn"><button class="btn" data-act="m-ecouter">🔊 Écouter maintenant</button><button class="btn clair" data-act="m-etape" data-e="3">Suivant</button></div>`,
    3: `<h2 style="margin-top:0">Étape 3 sur 3 : ton chemin</h2><p>Choisis un défi ou un plan. Tu pourras en changer quand tu veux.</p><div class="ligne-btn" style="flex-direction:column"><button class="btn" data-act="m-choix" data-id="d21">21 jours de jeûne et de prière</button><button class="btn clair" data-act="m-choix" data-plan="evangiles40">Les Évangiles en 40 jours</button><button class="btn clair" data-act="m-choix" data-plan="bible1an">La Bible en 1 an</button><button class="btn clair" data-act="m-fin">Plus tard</button></div>`,
  }[etape];
  m.innerHTML = `<div class="boite" role="dialog" aria-modal="true">${contenu}<button class="btn clair large" style="margin-top:14px" data-act="m-fin">Fermer</button></div>`;
  document.body.appendChild(m); S.vu = true; garder();
}
function fermerModal() { $('#modal')?.remove(); }
function fichierIcs(heure) {
  const [h, mn] = heure.split(':'), d = jour().replace(/-/g, ''), lien = C.partage + 'app/';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//APSA//Prieres de la Foi//FR', 'BEGIN:VEVENT', `UID:priere-${Date.now()}@apsasante.com`, `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${h}${mn}00`, 'RRULE:FREQ=DAILY', 'SUMMARY:Prière du jour', `DESCRIPTION:Ouvre Prières de la Foi : ${lien}`, `URL:${lien}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Prière du jour', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'rappel-priere.ics'; document.body.appendChild(a); a.click(); a.remove();
}
async function programmerRappel(heure) { S.rappel = heure; garder(); if (NATIF()?.rappel) { await NATIF().rappel(heure); alert('Rappel programmé chaque jour à ' + heure + '.'); } else fichierIcs(heure); }

/* ---------- Partage ---------- */
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
async function partager(texte, url) {
  const t = url ? `${texte}\n${url}` : texte;
  if (navigator.share) { try { await navigator.share({ text: texte, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
}
function lienSujet(sujet) {
  const de = (prompt('Ton prénom (facultatif), pour que ton ami sache qui demande :', S.prenom || '') || '').slice(0, 40); S.prenom = de; garder();
  return `${C.partage}app/#prier=${b64u(JSON.stringify({ s: sujet.slice(0, 200), n: de }))}`;
}
function recevoirSujet() {
  const m = /#prier=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) return;
  history.replaceState(null, '', location.pathname);
  try {
    const d = JSON.parse(deB64u(m[1])), s = String(d.s || '').slice(0, 200), de = String(d.n || '').slice(0, 40); if (!s) return;
    if (confirm(`${de || 'Un ami'} te demande de prier pour :\n« ${s} »\n\nL’ajouter à ta liste « Je prie pour toi » ?`)) { S.pourtoi.push({ id: Date.now().toString(36), date: jour(), sujet: s, de, n: 0 }); garder(); ecran = 'prier'; }
  } catch {}
}

/* ---------- Installation ---------- */
let invite = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; });
async function installer() {
  const aide = $('#inst-aide');
  if (invite) { invite.prompt(); await invite.userChoice; invite = null; return; }
  if (matchMedia('(display-mode: standalone)').matches) { aide.textContent = 'L’application est déjà installée sur cet appareil.'; return; }
  aide.textContent = /iphone|ipad|ipod/i.test(navigator.userAgent) ? 'Sur iPhone ou iPad : touchez Partager (le carré avec une flèche) dans Safari, puis « Sur l’écran d’accueil ».' : 'Ouvrez le menu ⋮ du navigateur (Chrome ou Edge), puis « Installer l’application ».';
}
async function horsLigne() {
  const L = await livres(), p = $('#hl'); let n = 0;
  for (const b of L) { await livre(b.code); n++; p.textContent = `${n} livres sur 66…`; }
  p.textContent = '✓ Toute la Bible est gardée sur cet appareil.';
}

/* ---------- Navigation ---------- */
async function montrer(nom) {
  ecran = nom; document.querySelectorAll('nav.bas button').forEach(b => b.classList.toggle('actif', b.dataset.vue === nom || (nom === 'abonnement' && b.dataset.vue === 'plus')));
  try { await ({ accueil: vueAccueil, bible: vueBible, plans: vuePlans, prier: vuePrier, plus: vuePlus, abonnement: vueAbonnement }[nom] || vueAccueil)(); }
  catch (e) { vue.innerHTML = `<div class="bandeau">Un fichier n’a pas pu être chargé. Vérifiez la connexion, puis réessayez.</div>`; console.error(e); }
  scrollTo(0, 0);
}
document.querySelector('nav.bas').addEventListener('click', e => { const b = e.target.closest('button[data-vue]'); if (!b) return; if (b.dataset.vue === 'bible') etatBible = {}; montrer(b.dataset.vue); });

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act, id = el.dataset.id;
  if (!['defi-fait', 'plan-fait', 'exauce', 'formule'].includes(a)) e.preventDefault();
  switch (a) {
    case 'commencer': return commencer(1);
    case 'm-etape': return commencer(+el.dataset.e);
    case 'm-rappel': await programmerRappel($('#m-heure').value || '06:00'); return commencer(2);
    case 'm-ecouter': { fermerModal(); await montrer('accueil'); ecouterJour(); return; }
    case 'm-choix': { fermerModal(); if (el.dataset.plan) S.plans[el.dataset.plan] = { debut: jour(), faits: {} }; else S.defis[id] = { debut: jour(), faits: {} }; garder(); return montrer('plans'); }
    case 'm-fin': return fermerModal();
    case 'vue': return montrer(el.dataset.vue);
    case 'abonnement': return montrer('abonnement');
    case 'ouvrir-ref': { const r = await refCode(el.dataset.ref); if (!r) return; etatBible = { code: r.code, ch: r.ch, v: r.de }; return montrer('bible'); }
    case 'bible-livre': etatBible = { code: el.dataset.code }; return montrer('bible');
    case 'bible-chap': etatBible = { code: el.dataset.code, ch: +el.dataset.ch, v: el.dataset.v || 0 }; return montrer('bible');
    case 'bible-retour': etatBible = {}; return montrer('bible');
    case 'ecouter-chap': { const b = (await livres()).find(x => x.code === etatBible.code); return lire(vue._chap.map(v => ({ v: v[0], t: v[1] })), `${b.nom} ${etatBible.ch}`); }
    case 'ecouter-jour': return ecouterJour();
    case 'j-ai-prie': marquerPriere(); return montrer('accueil');
    case 'partager-verset': { const j = vue._jour; return partager(`« ${j.vs.map(v => v[1]).join(' ')} » (${j.lab}, Louis Segond 1910)\nVerset du jour avec Prières de la Foi :`, C.partage); }
    case 'defi-demarrer': S.defis[id] = { debut: id === 'avent' ? DEFIS.avent.fixe() : jour(), faits: {} }; garder(); return montrer('plans');
    case 'defi-arreter': if (confirm('Arrêter ce défi ? Ta progression sera effacée.')) { delete S.defis[id]; garder(); } return montrer('plans');
    case 'defi-fait': S.defis[id].faits = S.defis[id].faits || {}; if (el.checked) S.defis[id].faits[el.dataset.j] = 1; else delete S.defis[id].faits[el.dataset.j]; garder(); return;
    case 'defi-fait-btn': S.defis[id].faits = S.defis[id].faits || {}; S.defis[id].faits[el.dataset.j] = 1; marquerPriere(); garder(); return montrer('plans');
    case 'defi-jour': { const p = S.defis[id], box = el.closest('details'); const div = document.createElement('div'); div.className = 'carte'; div.innerHTML = await jourDefi(id, +el.dataset.j, p); box.after(div); div.scrollIntoView({ behavior: 'smooth' }); return; }
    case 'ecouter-defi': { const [titre, lect, th, action] = K.defi21[+el.dataset.j - 1], r = await refCode(lect), vs = await versets(r); return lire([{ t: `Jour ${el.dataset.j}. ${titre}.` }, { t: `Lecture : ${await etiquette(r)}.` }, ...vs.map(v => ({ t: v[1] })), { t: K.prieres[th] + ' Amen.' }, { t: 'Action du jour : ' + action }], `Défi, jour ${el.dataset.j}`); }
    case 'plan-demarrer': S.plans[id] = { debut: jour(), faits: {} }; garder(); return montrer('plans');
    case 'plan-arreter': if (confirm('Arrêter ce plan ? Ta progression sera effacée.')) { delete S.plans[id]; garder(); } return montrer('plans');
    case 'plan-fait': S.plans[id].faits = S.plans[id].faits || {}; if (el.checked) S.plans[id].faits[el.dataset.j] = 1; else delete S.plans[id].faits[el.dataset.j]; garder(); return;
    case 'exauce': { const x = S.journal.find(j => j.id === id); x.exauce = el.checked ? jour() : ''; garder(); return montrer('prier'); }
    case 'suppr-journal': if (confirm('Supprimer ce sujet ?')) { S.journal = S.journal.filter(j => j.id !== id); garder(); } return montrer('prier');
    case 'partager-sujet': { const x = S.journal.find(j => j.id === id); return partager(`Peux-tu prier pour moi ? « ${x.sujet} »`, lienSujet(x.sujet)); }
    case 'prie-pour': { const x = S.pourtoi.find(j => j.id === id); x.n = (x.n || 0) + 1; marquerPriere(); garder(); return montrer('prier'); }
    case 'suppr-pourtoi': S.pourtoi = S.pourtoi.filter(j => j.id !== id); garder(); return montrer('prier');
    case 'ecouter-compagnon': { const c = vue._compagnon; return lire([{ t: c.theme[1] + '.' }, { t: K.prieres[c.theme[0]] + ' Amen.' }], c.theme[1]); }
    case 'garder-sujet': { const t = $('#c-texte').value.trim(); if (t) { S.journal.push({ id: Date.now().toString(36), date: jour(), sujet: t.slice(0, 200), exauce: '' }); garder(); } return montrer('prier'); }
    case 'formule': document.querySelectorAll('.formule').forEach(f => f.classList.toggle('choisie', f === el)); return;
    case 'natif-acheter': { const i = +(document.querySelector('input[name=formule]:checked')?.value || 0); try { await NATIF().acheter(C.formules[i].id); } catch (x) { if (x?.message) alert(x.message); } return montrer('abonnement'); }
    case 'natif-restaurer': await NATIF().restaurer(); return montrer('abonnement');
    case 'natif-gerer': return NATIF().gerer();
    case 'installer': return installer();
    case 'rappel': return programmerRappel($('#r-heure').value || '06:00');
    case 'notif': { if (!window.Notification) return alert('Ce navigateur ne permet pas les notifications. Utilisez le rappel du calendrier.'); const p = await Notification.requestPermission(); return alert(p === 'granted' ? 'Notifications autorisées. Tu seras prévenu 2 jours avant la fin de ton essai.' : 'Notifications refusées. Tu peux utiliser le rappel du calendrier.'); }
    case 'hors-ligne': return horsLigne();
    case 'partager-app': return partager('Je prie avec Prières de la Foi : prière du jour en audio et Bible Louis Segond, pour toutes les Églises.', C.partage);
  }
});
async function ecouterJour() {
  if (!premium()) return montrer('abonnement');
  const j = vue._jour || {}; if (!j.t) return;
  marquerPriere();
  lire([{ t: `Prière du jour : ${j.t[1]}.` }, { t: `${j.lab}.` }, ...j.vs.map(v => ({ t: v[1] })), { t: K.meditations[j.t[0]] }, { t: K.prieres[j.t[0]] + ' Amen.' }], 'Prière du jour');
}
document.addEventListener('submit', async e => {
  const f = e.target.dataset.form; if (!f) return; e.preventDefault();
  if (f === 'chercher') { etatBible.q = $('#q').value; return chercher($('#q').value); }
  if (f === 'compagnon') { const t = $('#c-texte').value.trim(); if (t) return compagnon(t); return; }
  if (f === 'journal') { const t = $('#j-sujet').value.trim(); if (!t) return; S.journal.push({ id: Date.now().toString(36), date: jour(), sujet: t, exauce: '' }); garder(); return montrer('prier'); }
  if (f === 'payer') { const n = $('#p-nom').value.trim(); if (n) return payer(n); return; }
  if (f === 'code') { const ok = await activerCode($('#code').value); $('#code-res').innerHTML = ok ? `<div class="carte verte">✓ Code activé jusqu’au ${dateFr(S.licence.fin)}.</div>` : '<div class="bandeau">Ce code n’est pas valable pour Prières de la Foi. Vérifiez qu’il est copié en entier.</div>'; if (ok) setTimeout(() => montrer('abonnement'), 1500); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'taille') { S.taille = +t.value; $('#taille-v').textContent = t.value; appliquerReglages(); garder(); }
  if (t.id === 'vitesse') { S.vitesse = +t.value; $('#vitesse-v').textContent = t.value; garder(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'nuit') { S.nuit = t.checked; appliquerReglages(); garder(); }
  if (t.id === 'voix') { S.voix = t.value; garder(); }
  if (t.id === 'minuterie') { S.minuterie = +t.value; garder(); }
});

/* ---------- Démarrage ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.PF_APP = { montrer, premium, garder, etat: () => S };
recevoirSujet(); rappelFinEssai();
montrer(ecran).then(() => { if (!S.vu) commencer(1); });
})();
