// Interface de la clinique : une page par poste de travail.
import { t, locale, choixLangue, traduirePage } from './i18n.js';
const $ = s => document.querySelector(s);
const page = $('#page');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rwf = n => `${Math.round(n || 0).toLocaleString(locale())} RWF`;
const heure = iso => new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
const aujourdHui = () => new Date().toLocaleDateString('sv-SE');

// Stockage du navigateur, avec repli en mémoire s'il est bloqué
const stock = (() => {
  try { localStorage.getItem('x'); return localStorage; } catch {
    const m = new Map();
    return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) };
  }
})();
let session = JSON.parse(stock.getItem('clinique.session') || 'null') || window.__sessionDemo || null;
let ref = null;       // référentiel (prestations, assurances…)
let flux = null;
let rafraichir = null; // fonction de la page affichée, appelée à chaque changement
let derniereCle = null; // clé caméra à afficher une seule fois
// Ne pas redessiner un formulaire pendant que l'agent y tape
const saisieEnCours = z => z.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);

function toast(msg, erreur = false) {
  const t = $('#toast');
  t.textContent = msg; t.className = 'visible' + (erreur ? ' erreur' : '');
  clearTimeout(t._t); t._t = setTimeout(() => (t.className = ''), erreur ? 5000 : 2500);
}

// Fenêtre de dialogue intégrée à la page (les boîtes du navigateur peuvent être bloquées)
function demander(message, { saisie = true, type = 'text', bouton = t('Valider') } = {}) {
  return new Promise(resolve => {
    const d = document.createElement('dialog');
    d.className = 'dialogue';
    d.innerHTML = `<form method="dialog"><p>${esc(message)}</p>
      ${saisie ? `<input name="v" type="${type}" ${type === 'number' ? 'min="0"' : ''} required autofocus>` : ''}
      <div class="actions"><button value="ok" type="submit">${esc(bouton)}</button><button value="non" type="button" class="secondaire">${t('Annuler')}</button></div></form>`;
    document.body.append(d);
    const fin = v => { d.close(); d.remove(); resolve(v); };
    d.querySelector('button[value=non]').onclick = () => fin(null);
    d.addEventListener('cancel', () => fin(null));
    d.querySelector('form').onsubmit = ev => { ev.preventDefault(); fin(saisie ? d.querySelector('input').value.trim() || null : true); };
    d.showModal();
  });
}
window.demander = demander;

async function api(chemin, corps) {
  const r = await fetch(chemin, {
    method: corps ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(session ? { Authorization: 'Bearer ' + session.jeton } : {}) },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && session && !chemin.includes('connexion')) { deconnexionLocale(); throw new Error(t('Session expirée : reconnectez-vous')); }
  if (!r.ok) throw new Error(d.cle ? t(d.cle, d.params) + (d.essais ? t(' (encore {n} essai(s))', { n: d.essais }) : '') : d.erreur || t('Erreur'));
  return d;
}

const lireForm = f => Object.fromEntries(new FormData(f));
function surSoumission(form, fn) {
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const b = form.querySelector('button[type=submit]');
    if (b) b.disabled = true;
    try { await fn(lireForm(form)); } catch (e) { toast(e.message, true); } finally { if (b) b.disabled = false; }
  });
}

// ---------- Navigation ----------
const PAGES = {
  accueil: { titre: 'Accueil', roles: ['accueil'] },
  soins: { titre: 'Soins', roles: ['soins', 'accueil'] },
  caisse: { titre: 'Caisse', roles: ['caisse'] },
  tableau: { titre: 'Tableau de bord', roles: ['accueil', 'soins', 'caisse'] },
  reglages: { titre: 'Réglages', roles: [] },
};
const autorise = (nom, role) => role === 'admin' || PAGES[nom].roles.includes(role);
const pageParDefaut = role => ({ accueil: 'accueil', soins: 'soins', caisse: 'caisse' }[role] || 'tableau');

function deconnexionLocale() {
  session = null; ref = null;
  stock.removeItem('clinique.session');
  flux?.close(); flux = null;
  location.hash = '';
  afficher();
}
$('#btn-deconnexion').onclick = async () => { await api('/api/deconnexion', {}).catch(() => {}); deconnexionLocale(); };

function ouvrirFlux() {
  if (flux) return;
  flux = new EventSource('/api/flux?jeton=' + session.jeton);
  let t;
  flux.onmessage = () => { clearTimeout(t); t = setTimeout(() => rafraichir?.(), 150); };
}

async function afficher() {
  rafraichir = null;
  const [nom, arg] = location.hash.slice(1).split('/');
  if (!session) {
    $('#entete').hidden = true;
    const etat = await api('/api/etat');
    return etat.initialisee ? pageConnexion() : pageInitialisation(etat.codeRequis);
  }
  try { ref ||= await api('/api/referentiel'); } catch (e) { return toast(e.message, true); }
  ouvrirFlux();
  const role = session.agent.role;
  if (!PAGES[nom] || !autorise(nom, role)) { location.hash = pageParDefaut(role); return; }
  $('#entete').hidden = false;
  $('#qui').textContent = `${session.agent.nom} · ${t(ref.roles[role])}`;
  $('#menu').innerHTML = Object.entries(PAGES).filter(([n]) => autorise(n, role))
    .map(([n, p]) => `<a href="#${n}" class="${n === nom ? 'actif' : ''}">${t(p.titre)}</a>`).join('');
  ({ accueil: pageAccueil, soins: pageSoins, caisse: pageCaisse, tableau: pageTableau, reglages: pageReglages })[nom](arg);
}
window.addEventListener('hashchange', afficher);
// Choix de la langue : dans l'en-tête, et sur la page de connexion
choixLangue($('#langue'));
document.addEventListener('langue', () => { traduirePage(); afficher(); });
traduirePage();

// ---------- Connexion ----------
function pageConnexion() {
  page.innerHTML = `<div class="carte connexion"><div class="haut-carte"><h1>${t('Connexion')}</h1><span id="langue-connexion"></span></div>
    <form id="f"><label>${t('Nom')}</label><input name="nom" required autocomplete="username" autofocus>
    <label>${t('Code PIN')}</label><input name="pin" type="password" inputmode="numeric" required autocomplete="current-password">
    <div class="actions"><button type="submit">${t('Se connecter')}</button></div></form></div>`;
  choixLangue($('#langue-connexion'));
  surSoumission($('#f'), async d => { connecte(await api('/api/connexion', d)); });
}
function pageInitialisation(codeRequis) {
  page.innerHTML = `<div class="carte connexion"><div class="haut-carte"><h1>${t('Première utilisation')}</h1><span id="langue-connexion"></span></div>
    <p class="note">${t('Créez le compte de la direction. Il servira à ajouter les agents et à régler les tarifs.')}</p>
    <form id="f">${codeRequis ? `<label>${t('Code d\'installation (fourni avec l\'hébergement)')}</label><input name="code" required autocomplete="off">` : ''}
    <label>${t('Nom du responsable')}</label><input name="nom" required autofocus>
    <label>${t('Code PIN (4 à 8 chiffres)')}</label><input name="pin" type="password" inputmode="numeric" pattern="\\d{4,8}" required>
    <div class="actions"><button type="submit">${t('Créer')}</button></div></form></div>`;
  choixLangue($('#langue-connexion'));
  surSoumission($('#f'), async d => { connecte(await api('/api/initialiser', d)); });
}
window.connecteDemo = s => connecte(s);
function connecte(s) {
  session = s;
  stock.setItem('clinique.session', JSON.stringify(s));
  location.hash = pageParDefaut(s.agent.role);
  afficher();
}

// ---------- Éléments communs ----------
function statut(v) {
  if (v.cloture) return v.cloture.impaye > 0 ? `<span class="pastille p-grave">${t('Clôturée, impayé {montant}', { montant: rwf(v.cloture.impaye) })}</span>` : `<span class="pastille p-ok">${t('Clôturée')}</span>`;
  if (v.total === 0) return `<span class="pastille p-neutre">${t('En attente de soins')}</span>`;
  if (v.resteAPayer > 0) return `<span class="pastille p-attente">${t('Doit {montant}', { montant: rwf(v.resteAPayer) })}</span>`;
  return `<span class="pastille p-ok">${t('Payé')}</span>`;
}
const parcours = v => `<div class="parcours">${v.parcours.map((p, i) => `${i ? '<i>→</i>' : ''}<span title="${esc(p.agent)} · ${heure(p.at)}">${esc(t(p.service))}</span>`).join('')}</div>`;

function tableVisites(visites) {
  if (!visites.length) return `<p class="vide">${t('Aucune visite aujourd\'hui.')}</p>`;
  return `<table><thead><tr><th>${t('N°')}</th><th>${t('Patient')}</th><th>${t('Arrivée')}</th><th>${t('Parcours')}</th><th class="n">${t('Part patient')}</th><th>${t('Statut')}</th></tr></thead><tbody>
    ${visites.map(v => `<tr class="cliquable" data-id="${v.id}"><td><b>${v.id}</b></td><td>${esc(v.nom)}<div class="note">${esc(v.assurance)}</div></td>
      <td>${heure(v.at)}</td><td>${parcours(v)}</td><td class="n">${rwf(v.partPatient)}</td><td>${statut(v)}</td></tr>`).join('')}
    </tbody></table>`;
}
function brancherLignes(racine, lien) {
  racine.querySelectorAll('tr[data-id]').forEach(tr => (tr.onclick = () => (location.hash = `${lien}/${tr.dataset.id}`)));
}

function detailVisite(v, { annulable = false } = {}) {
  return `<div class="carte"><h2>${v.id} — ${esc(v.nom)} ${statut(v)}</h2>
    <p class="note">${t('Arrivé(e) à {heure}, accueilli(e) par {agent}.', { heure: heure(v.at), agent: esc(v.accueilliPar) })} ${esc(v.assurance)}${v.taux ? ' ' + t('({taux} % pris en charge, n° {numero})', { taux: v.taux, numero: esc(v.numeroAssure) }) : ''}${v.telephone ? ` · ${t('Tél.')} ${esc(v.telephone)}` : ''}</p>
    ${parcours(v)}
    <h2 style="margin-top:16px">${t('Actes')}</h2>
    ${v.actes.length ? `<table><thead><tr><th>${t('Heure')}</th><th>${t('Service')}</th><th>${t('Prestation')}</th><th>${t('Agent')}</th><th class="n">${t('Montant')}</th>${annulable ? '<th></th>' : ''}</tr></thead><tbody>
      ${v.actes.map(a => `<tr class="${a.annulation ? 'annule' : ''}"><td>${heure(a.at)}</td><td>${esc(a.service)}</td>
        <td>${esc(a.nom)}${a.quantite > 1 ? ` × ${a.quantite}` : ''}${a.detail ? `<div class="note">${esc(a.detail)}</div>` : ''}${a.annulation ? `<div class="note" style="text-decoration:none">${t('Annulé par {par} : {motif}', { par: esc(a.annulation.par), motif: esc(a.annulation.motif) })}</div>` : ''}</td>
        <td>${esc(a.agent)}</td><td class="n">${rwf(a.total)}</td>
        ${annulable ? `<td>${!a.annulation && !v.cloture ? `<button class="discret" data-annuler="${a.id}">${t('Annuler')}</button>` : ''}</td>` : ''}</tr>`).join('')}
      </tbody></table>` : `<p class="vide">${t('Aucun acte pour l\'instant.')}</p>`}
    <div style="max-width:340px;margin-left:auto;margin-top:12px">
      <div class="ligne"><span>${t('Total des prestations')}</span><b>${rwf(v.total)}</b></div>
      ${v.taux ? `<div class="ligne"><span>${t('Part de l\'assurance ({taux} %)', { taux: v.taux })}</span><span>${rwf(v.partAssurance)}</span></div>` : ''}
      <div class="ligne"><span>${t('Part du patient')}</span><b>${rwf(v.partPatient)}</b></div>
      <div class="ligne"><span>${t('Déjà payé')}</span><span>${rwf(v.paye)}</span></div>
      <div class="ligne total"><span>${t('Reste à payer')}</span><span>${rwf(v.resteAPayer)}</span></div>
    </div>
    ${v.paiements.length ? `<h2 style="margin-top:16px">${t('Paiements')}</h2><table><tbody>${v.paiements.map(p => `<tr><td>${t('Reçu n° {n}', { n: p.recu })}</td><td>${heure(p.at)}</td><td>${esc(t(ref.modes[p.mode]))}${p.reference ? ` · ${esc(p.reference)}` : ''}</td><td>${esc(p.agent)}</td><td class="n">${rwf(p.montant)}</td></tr>`).join('')}</tbody></table>` : ''}
  </div>`;
}
function brancherAnnulations(racine, apres) {
  racine.querySelectorAll('[data-annuler]').forEach(b => (b.onclick = async () => {
    const motif = await demander(t('Motif de l\'annulation (visible sur le tableau de bord) :'));
    if (!motif) return;
    try { await api(`/api/actes/${b.dataset.annuler}/annuler`, { motif }); toast(t('Acte annulé')); apres(); } catch (e) { toast(e.message, true); }
  }));
}

// ---------- Accueil ----------
function pageAccueil() {
  page.innerHTML = `<h1>${t('Accueil')}</h1><div class="grille">
    <div class="carte"><h2>${t('Enregistrer un patient')}</h2>
      <p class="note">${t('Toute personne qui entre doit être enregistrée ici. La caméra compte les entrées : un écart apparaît sur le tableau de bord.')}</p>
      <form id="f">
        <label>${t('Nom et prénom')}</label><input name="nom" required autofocus>
        <label>${t('Téléphone')}</label><input name="telephone" inputmode="tel">
        <label>${t('Assurance')}</label><select name="assurance">${ref.assurances.map(a => `<option value="${esc(a.nom)}">${esc(t(a.nom))}</option>`).join('')}</select>
        <div id="zone-assure"><label>${t('N° d\'affiliation')}</label><input name="numeroAssure"></div>
        <div class="actions"><button type="submit">${t('Enregistrer et donner un numéro')}</button></div>
      </form><div id="nouveau"></div></div>
    <div class="carte"><h2>${t('Visites du jour')}</h2><div id="liste"></div></div></div>`;
  const f = $('#f');
  const majAssure = () => ($('#zone-assure').hidden = !ref.assurances.find(a => a.nom === f.assurance.value)?.taux);
  f.assurance.onchange = majAssure; majAssure();
  surSoumission(f, async d => {
    const v = await api('/api/visites', d);
    f.reset(); majAssure(); f.nom.focus();
    $('#nouveau').innerHTML = `<div class="alerte info" style="margin-top:12px">${t('Numéro de visite à remettre au patient :')} <b style="font-size:20px">${v.id}</b></div>`;
  });
  (rafraichir = async () => {
    const l = $('#liste'); if (!l) return;
    l.innerHTML = tableVisites(await api('/api/visites'));
    brancherLignes(l, '#soins');
  })();
}

// ---------- Soins ----------
function pageSoins(id) {
  page.innerHTML = `<h1>${t('Soins')}</h1>
    <div class="carte pas-imprimer"><form id="cherche" style="display:flex;gap:8px;align-items:end">
      <div style="flex:1"><label>${t('N° de visite du patient')}</label><input name="id" placeholder="${t('ex. V261211-004')}" value="${esc(id || '')}" required></div>
      <button type="submit">${t('Ouvrir')}</button></form></div><div id="zone"></div>`;
  surSoumission($('#cherche'), d => (location.hash = 'soins/' + d.id.trim().toUpperCase()));
  if (!id) {
    (rafraichir = async () => {
      const z = $('#zone'); if (!z) return;
      const enCours = (await api('/api/visites')).filter(v => !v.cloture);
      z.innerHTML = `<div class="carte"><h2>${t('Patients présents')}</h2>${tableVisites(enCours)}</div>`;
      brancherLignes(z, '#soins');
    })();
    return;
  }
  const monService = session.agent.service;
  const prestations = ref.prestations.filter(p => p.actif);
  const services = [...new Set(prestations.map(p => p.service))];
  const z = $('#zone');
  z.innerHTML = `<div class="grille"><div id="detail"></div>
    <div class="carte" id="carte-acte" hidden><h2>${t('Ajouter un acte')}</h2><form id="acte">
      <label>${t('Prestation')}</label><select name="prestation" required>
      ${services.map(s => `<optgroup label="${esc(s)}">${prestations.filter(p => p.service === s).map(p => `<option value="${p.id}">${esc(p.nom)}${p.prix ? ` — ${rwf(p.prix)}` : ` — ${t('prix à saisir')}`}</option>`).join('')}</optgroup>`).join('')}
      </select>
      <label>${t('Quantité')}</label><input name="quantite" type="number" min="1" value="1">
      <div id="libre"><label>${t('Prix unitaire (RWF)')}</label><input name="prix" type="number" min="1">
      <label>${t('Détail (médicaments délivrés…)')}</label><input name="detail"></div>
      <div class="actions"><button type="submit">${t('Enregistrer l\'acte')}</button></div>
      <p class="note">${t('Le patient paie uniquement à la caisse de la clinique.')}</p></form></div></div>`;
  const f = z.querySelector('#acte');
  const majLibre = () => (f.querySelector('#libre').hidden = !!ref.prestations.find(p => p.id === f.prestation.value)?.prix);
  const parDefaut = () => { const p = prestations.find(x => x.service === monService); if (p) f.prestation.value = p.id; majLibre(); };
  f.prestation.onchange = majLibre; parDefaut();
  surSoumission(f, async d => { await api(`/api/visites/${id}/actes`, d); f.reset(); parDefaut(); toast(t('Acte enregistré')); rafraichir(); });
  (rafraichir = async () => {
    const det = $('#detail'); if (!det) return;
    let v;
    try { v = await api('/api/visites/' + id); } catch (e) { z.innerHTML = `<div class="alerte grave">${esc(e.message)}</div>`; return; }
    if (!location.hash.endsWith(id)) return; // l'agent est déjà passé à un autre patient
    det.innerHTML = detailVisite(v, { annulable: true });
    $('#carte-acte').hidden = !!v.cloture;
    brancherAnnulations(det, rafraichir);
  })();
}

// ---------- Caisse ----------
function pageCaisse(id) {
  if (id && id.startsWith('recu-')) return pageRecu(id.slice(5));
  page.innerHTML = `<h1>${t('Caisse')}</h1><div id="zone"></div>`;
  (rafraichir = async () => {
    const z = $('#zone'); if (!z) return;
    if (!id) {
      const visites = await api('/api/visites');
      const aPayer = visites.filter(v => !v.cloture && v.resteAPayer > 0);
      z.innerHTML = `<div class="carte"><h2>${t('À encaisser ({n})', { n: aPayer.length })}</h2>${tableVisites(aPayer)}</div>
        <div class="carte"><h2>${t('Toutes les visites du jour')}</h2>${tableVisites(visites)}</div>`;
      brancherLignes(z, '#caisse');
      return;
    }
    if (saisieEnCours(z)) return;
    const v = await api('/api/visites/' + id);
    if (!location.hash.endsWith(id) || saisieEnCours(z)) return;
    z.innerHTML = `<p class="pas-imprimer"><a href="#caisse">${t('← Retour à la liste')}</a></p><div class="grille">${detailVisite(v)}
      <div class="carte pas-imprimer">${v.cloture ? `<p class="vide">${t('Visite clôturée.')}</p>` : `
        <h2>${t('Encaisser')}</h2><form id="paie">
          <label>${t('Montant reçu (RWF)')}</label><input name="montant" type="number" min="1" value="${Math.max(v.resteAPayer, 0)}" required>
          <label>${t('Mode de paiement')}</label><select name="mode">${Object.entries(ref.modes).map(([k, l]) => `<option value="${k}">${esc(t(l))}</option>`).join('')}</select>
          <div id="zone-ref"><label>${t('Référence de la transaction')}</label><input name="reference" placeholder="${t('ID de transaction MoMo / banque')}"></div>
          <div class="actions"><button type="submit" ${v.resteAPayer <= 0 ? 'disabled' : ''}>${t('Encaisser et imprimer le reçu')}</button></div></form>
        <h2 style="margin-top:20px">${t('Clôturer la visite')}</h2>
        <p class="note">${v.resteAPayer > 0 ? t('Le patient n\'a pas tout payé : un motif est obligatoire et la clôture apparaîtra en alerte sur le tableau de bord.') : t('Le patient a tout payé.')}</p>
        <form id="clot">${v.resteAPayer > 0 ? `<label>${t('Motif')}</label><input name="motif" required>` : ''}
          <div class="actions"><button type="submit" class="${v.resteAPayer > 0 ? 'danger' : 'secondaire'}">${t('Clôturer')}</button></div></form>`}</div></div>`;
    const f = z.querySelector('#paie');
    if (f) {
      const majRef = () => (z.querySelector('#zone-ref').hidden = f.mode.value === 'especes');
      f.mode.onchange = majRef; majRef();
      surSoumission(f, async d => { const r = await api(`/api/visites/${v.id}/paiements`, d); location.hash = 'caisse/recu-' + r.recu.id; });
      surSoumission(z.querySelector('#clot'), async d => { await api(`/api/visites/${v.id}/cloturer`, d); toast(t('Visite clôturée')); location.hash = 'caisse'; });
    }
  })();
}

async function pageRecu(idPaiement) {
  const r = await api('/api/recus/' + idPaiement);
  const v = r.visite;
  page.innerHTML = `<div class="carte recu"><h2>${t('Reçu n° {n}', { n: r.recu })}</h2>
    <p class="note" style="text-align:center">${new Date(r.at).toLocaleString(locale())} · ${t('Caissier : {agent}', { agent: esc(r.agent) })}</p>
    <div class="ligne"><span>${t('Visite')}</span><b>${v.id}</b></div>
    <div class="ligne"><span>${t('Patient')}</span><span>${esc(v.nom)}</span></div>
    <div class="ligne"><span>${t('Assurance')}</span><span>${esc(t(v.assurance))}</span></div>
    <hr>${v.actes.filter(a => !a.annulation).map(a => `<div class="ligne"><span>${esc(a.nom)}${a.quantite > 1 ? ` × ${a.quantite}` : ''}</span><span>${rwf(a.total)}</span></div>`).join('')}
    <div class="ligne total"><span>${t('Total')}</span><span>${rwf(v.total)}</span></div>
    ${v.taux ? `<div class="ligne"><span>${t('Pris en charge par l\'assurance')}</span><span>− ${rwf(v.partAssurance)}</span></div>` : ''}
    <div class="ligne"><span>${t('Part du patient')}</span><span>${rwf(v.partPatient)}</span></div>
    <div class="ligne total"><span>${t('Payé ce jour ({mode})', { mode: esc(t(ref.modes[r.mode])) })}</span><span>${rwf(r.montant)}</span></div>
    ${r.reference ? `<div class="ligne"><span>${t('Référence')}</span><span>${esc(r.reference)}</span></div>` : ''}
    <div class="ligne"><span>${t('Reste à payer')}</span><span>${rwf(v.resteAPayer)}</span></div>
    <p class="note" style="text-align:center;margin-top:12px">${t('Payez uniquement à la caisse de la clinique et exigez ce reçu.')}</p>
    <div class="actions pas-imprimer"><button onclick="print()">${t('Imprimer')}</button><a href="#caisse"><button class="secondaire">${t('Terminé')}</button></a></div></div>`;
  setTimeout(() => print(), 300);
}

// ---------- Tableau de bord ----------
function pageTableau() {
  page.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
    <h1>${t('Tableau de bord')}</h1><input id="jour" type="date" value="${aujourdHui()}" style="width:auto"></div><div id="zone"></div>`;
  $('#jour').onchange = () => rafraichir();
  const barres = (obj, cle) => {
    const ent = Object.entries(obj).map(([k, x]) => [k, typeof x === 'number' ? x : x[cle]]).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...ent.map(e => e[1]));
    return ent.length ? ent.map(([k, n]) => `<div class="barre"><span class="nom">${esc(k)}</span><span class="piste"><span class="rempli" style="width:${(n / max) * 100}%;display:block"></span></span><span class="montant">${rwf(n)}</span></div>`).join('') : `<p class="vide">${t('Rien pour ce jour.')}</p>`;
  };
  (rafraichir = async () => {
    const z = $('#zone'); if (!z) return;
    const tb = await api('/api/tableau?jour=' + $('#jour').value);
    const ecart = tb.camera - tb.visites;
    const heures = Object.keys(tb.parHeure).sort();
    z.innerHTML = `<div class="chiffres">
      <div class="chiffre"><div class="lib">${t('Encaissé à la caisse')}</div><div class="val">${rwf(tb.encaisse)}</div></div>
      <div class="chiffre"><div class="lib">${t('Prestations réalisées')}</div><div class="val">${rwf(tb.prestations)}</div></div>
      <div class="chiffre"><div class="lib">${t('À recevoir des assurances')}</div><div class="val">${rwf(tb.partAssurance)}</div></div>
      <div class="chiffre ${tb.resteAEncaisser ? 'grave' : ''}"><div class="lib">${t('Part patient non encaissée')}</div><div class="val">${rwf(tb.resteAEncaisser)}</div></div>
      <div class="chiffre"><div class="lib">${t('Visites enregistrées')}</div><div class="val">${tb.visites}</div></div>
      <div class="chiffre ${ecart > 0 ? 'grave' : ''}"><div class="lib">${t('Entrées vues par la caméra')}</div><div class="val">${tb.camera}${ecart > 0 ? ` <small>(+${ecart})</small>` : ''}</div></div>
    </div>
    <div class="carte"><h2>${t('Alertes ({n})', { n: tb.alertes.length })}</h2>${tb.alertes.length ? tb.alertes.map(a => `<div class="alerte ${a.niveau}">${esc(a.cle ? t(a.cle, a.params) : a.message)}</div>`).join('') : `<p class="vide">${t('Aucune anomalie.')}</p>`}</div>
    <div class="grille">
      <div class="carte"><h2>${t('Encaissements par mode')}</h2>${barres(Object.fromEntries(Object.entries(tb.parMode).map(([k, n]) => [t(ref.modes[k]), n])))}</div>
      <div class="carte"><h2>${t('Prestations par service')}</h2>${barres(Object.fromEntries(Object.entries(tb.parService).map(([k, x]) => [t(k), x])), 'montant')}</div>
      <div class="carte"><h2>${t('Encaissé par caissier')}</h2>${barres(tb.parCaissier)}</div>
      <div class="carte"><h2>${t('Entrées par heure : caméra / accueil')}</h2>${heures.length ? `<table><thead><tr><th>${t('Heure')}</th><th class="n">${t('Caméra')}</th><th class="n">${t('Accueil')}</th></tr></thead><tbody>${heures.map(h => { const x = tb.parHeure[h]; return `<tr><td>${parseInt(h, 10)}:00</td><td class="n">${x.camera}</td><td class="n" ${x.camera > x.accueil ? 'style="color:var(--grave);font-weight:600"' : ''}>${x.accueil}</td></tr>`; }).join('')}</tbody></table>` : `<p class="vide">${t('Aucune entrée.')}</p>`}</div>
    </div>
    <div class="carte"><h2>${t('Toutes les visites — parcours et paiements')}</h2>${tableVisites(tb.listeVisites)}</div>`;
    brancherLignes(z, session.agent.role === 'caisse' || session.agent.role === 'admin' ? '#caisse' : '#soins');
  })();
}

// ---------- Réglages (direction) ----------
function pageReglages() {
  page.innerHTML = `<h1>${t('Réglages')}</h1><div id="zone"></div>`;
  window.addEventListener('hashchange', () => (derniereCle = null), { once: true });
  (rafraichir = async () => {
    const z = $('#zone'); if (!z || saisieEnCours(z)) return;
    ref = await api('/api/referentiel');
    const integ = await api('/api/integrite');
    z.innerHTML = `<div class="grille">
    <div class="carte"><h2>${t('Agents')}</h2><table><tbody>${ref.agents.map(a => `<tr><td>${esc(a.nom)}<div class="note">${esc(t(ref.roles[a.role]))}${a.service ? ` · ${esc(a.service)}` : ''}</div></td>
      <td>${a.actif ? `<span class="pastille p-ok">${t('Actif')}</span>` : `<span class="pastille p-neutre">${t('Désactivé')}</span>`}</td>
      <td><button class="discret" data-agent="${a.id}" data-actif="${a.actif}">${a.actif ? t('Désactiver') : t('Réactiver')}</button> <button class="discret" data-pin="${a.id}">${t('PIN')}</button></td></tr>`).join('')}</tbody></table>
      <form id="f-agent"><h2 style="margin-top:16px">${t('Ajouter un agent')}</h2>
        <label>${t('Nom')}</label><input name="nom" required>
        <label>${t('Rôle')}</label><select name="role">${Object.entries(ref.roles).map(([k, l]) => `<option value="${k}">${esc(t(l))}</option>`).join('')}</select>
        <label>${t('Service (pour les soins : Laboratoire, Pharmacie…)')}</label><input name="service" list="services">
        <label>${t('Code PIN (4 à 8 chiffres)')}</label><input name="pin" inputmode="numeric" required>
        <div class="actions"><button type="submit">${t('Ajouter')}</button></div></form></div>
    <div class="carte"><h2>${t('Tarifs')}</h2><p class="note">${t('Les tarifs de départ sont des exemples : corrigez-les. Un prix à 0 signifie « prix saisi à chaque fois » (médicaments).')}</p>
      <table><tbody>${ref.prestations.map(p => `<tr class="${p.actif ? '' : 'annule'}"><td>${esc(p.nom)}<div class="note">${esc(p.service)}</div></td>
        <td class="n">${p.prix ? rwf(p.prix) : t('variable')}</td><td><button class="discret" data-prix="${p.id}">${t('Prix')}</button> <button class="discret" data-presta="${p.id}" data-actif="${p.actif}">${p.actif ? t('Retirer') : t('Rétablir')}</button></td></tr>`).join('')}</tbody></table>
      <form id="f-presta"><h2 style="margin-top:16px">${t('Nouvelle prestation')}</h2>
        <label>${t('Nom')}</label><input name="nom" required><label>${t('Service')}</label><input name="service" list="services" required>
        <label>${t('Prix (RWF)')}</label><input name="prix" type="number" min="0" required>
        <div class="actions"><button type="submit">${t('Ajouter')}</button></div></form>
      <datalist id="services">${[...new Set(ref.prestations.map(p => p.service))].map(s => `<option>${esc(s)}</option>`).join('')}</datalist></div>
    <div class="carte"><h2>${t('Assurances')}</h2><p class="note">${t('Taux pris en charge par l\'assurance. À vérifier avec vos conventions.')}</p>
      <table><tbody>${ref.assurances.map(a => `<tr><td>${esc(a.nom)}</td><td class="n">${a.taux} %</td></tr>`).join('')}</tbody></table>
      <form id="f-assu"><label>${t('Assurance (nouvelle ou existante)')}</label><input name="nom" required><label>${t('Taux (%)')}</label><input name="taux" type="number" min="0" max="100" required>
      <div class="actions"><button type="submit">${t('Enregistrer')}</button></div></form></div>
    <div class="carte"><h2>${t('Caméra d\'entrée')}</h2>
      <p>${ref.cameraConfiguree ? `<span class="pastille p-ok">${t('Clé configurée')}</span>` : `<span class="pastille p-attente">${t('Pas encore configurée')}</span>`}</p>
      <p class="note">${t('Générez une clé, puis ouvrez {page} sur l\'ordinateur relié à la caméra de l\'entrée et collez-y la clé. Générer une nouvelle clé désactive l\'ancienne.', { page: '<b>/camera.html</b>' })}</p>
      <div class="actions"><button id="cle">${t('Générer une clé')}</button></div><div id="cle-aff">${derniereCle ? `<div class="alerte info">${t('Clé (notez-la maintenant, elle ne sera plus affichée) :')} <b style="user-select:all">${esc(derniereCle)}</b></div>` : ''}</div>
      <h2 style="margin-top:20px">${t('Intégrité du registre')}</h2>
      <p>${integ.ok ? `<span class="pastille p-ok">${t('Intact')}</span> ${t('{n} opérations, aucune modifiée ni supprimée.', { n: integ.lignes })}` : `<span class="pastille p-grave">${t('Registre altéré')}</span>`}</p>
      ${(integ.details || integ.anomalies.map(a => ({ cle: a }))).map(a => `<div class="alerte grave">${esc(t(a.cle, a.params))}</div>`).join('')}
      <h2 style="margin-top:20px">${t('Sauvegarde')}</h2>
      <p class="note">${t('Téléchargez chaque semaine une copie complète du registre et gardez-la hors de l\'hébergement.')}</p>
      <div class="actions"><button class="secondaire" id="sauvegarde">${t('Télécharger le registre complet')}</button></div>
      <h2 style="margin-top:20px">${t('Export')}</h2><div class="actions"><input id="j-export" type="date" value="${aujourdHui()}" style="width:auto"><button class="secondaire" id="export">${t('Télécharger le CSV du jour')}</button><button class="secondaire" id="copier">${t('Copier')}</button></div></div>
    </div>`;
    const ok = msg => () => { toast(msg); rafraichir(); };
    surSoumission(z.querySelector('#f-agent'), d => api('/api/agents', d).then(ok(t('Agent ajouté'))));
    surSoumission(z.querySelector('#f-presta'), d => api('/api/prestations', d).then(ok(t('Prestation ajoutée'))));
    surSoumission(z.querySelector('#f-assu'), d => api('/api/assurances', d).then(ok(t('Assurance enregistrée'))));
    const essai = p => p.then(ok(t('Modifié'))).catch(e => toast(e.message, true));
    z.querySelectorAll('[data-agent]').forEach(b => (b.onclick = () => essai(api('/api/agents/' + b.dataset.agent, { actif: b.dataset.actif !== 'true' }))));
    z.querySelectorAll('[data-pin]').forEach(b => (b.onclick = async () => { const pin = await demander(t('Nouveau code PIN (4 à 8 chiffres) :'), { type: 'password' }); if (pin) essai(api('/api/agents/' + b.dataset.pin, { pin })); }));
    z.querySelectorAll('[data-presta]').forEach(b => (b.onclick = () => essai(api('/api/prestations/' + b.dataset.presta, { actif: b.dataset.actif !== 'true' }))));
    z.querySelectorAll('[data-prix]').forEach(b => (b.onclick = async () => { const prix = await demander(t('Nouveau prix (RWF) :'), { type: 'number' }); if (prix) essai(api('/api/prestations/' + b.dataset.prix, { prix })); }));
    z.querySelector('#cle').onclick = async () => {
      if (ref.cameraConfiguree && !(await demander(t('Remplacer la clé actuelle ? La caméra devra recevoir la nouvelle.'), { saisie: false, bouton: t('Remplacer') }))) return;
      derniereCle = (await api('/api/camera/cle', {})).cle;
      rafraichir();
    };
    z.querySelector('#export').onclick = async () => {
      const j = z.querySelector('#j-export').value;
      const { csv } = await api('/api/export.csv?jour=' + j);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
      a.download = `visites-${j}.csv`; a.click();
    };
    z.querySelector('#sauvegarde').onclick = async () => {
      const { nom, contenu } = await api('/api/sauvegarde');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([contenu], { type: 'application/x-ndjson' }));
      a.download = nom; a.click();
    };
    z.querySelector('#copier').onclick = async () => {
      const { csv } = await api('/api/export.csv?jour=' + z.querySelector('#j-export').value);
      try { await navigator.clipboard.writeText(csv); toast(t('Tableau copié : collez-le dans Excel')); } catch { toast(t('Copie refusée par le navigateur'), true); }
    };
  })();
}

afficher();
