// Interface de la clinique : une page par poste de travail.
const $ = s => document.querySelector(s);
const page = $('#page');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rwf = n => `${Math.round(n || 0).toLocaleString('fr-FR')} RWF`;
const heure = iso => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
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
function demander(message, { saisie = true, type = 'text', bouton = 'Valider' } = {}) {
  return new Promise(resolve => {
    const d = document.createElement('dialog');
    d.className = 'dialogue';
    d.innerHTML = `<form method="dialog"><p>${esc(message)}</p>
      ${saisie ? `<input name="v" type="${type}" ${type === 'number' ? 'min="0"' : ''} required autofocus>` : ''}
      <div class="actions"><button value="ok" type="submit">${esc(bouton)}</button><button value="non" type="button" class="secondaire">Annuler</button></div></form>`;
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
  if (r.status === 401 && session && !chemin.includes('connexion')) { deconnexionLocale(); throw new Error('Session expirée : reconnectez-vous'); }
  if (!r.ok) throw new Error(d.erreur || 'Erreur');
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
  $('#qui').textContent = `${session.agent.nom} · ${ref.roles[role]}`;
  $('#menu').innerHTML = Object.entries(PAGES).filter(([n]) => autorise(n, role))
    .map(([n, p]) => `<a href="#${n}" class="${n === nom ? 'actif' : ''}">${p.titre}</a>`).join('');
  ({ accueil: pageAccueil, soins: pageSoins, caisse: pageCaisse, tableau: pageTableau, reglages: pageReglages })[nom](arg);
}
window.addEventListener('hashchange', afficher);

// ---------- Connexion ----------
function pageConnexion() {
  page.innerHTML = `<div class="carte connexion"><h1>Connexion</h1>
    <form id="f"><label>Nom</label><input name="nom" required autocomplete="username" autofocus>
    <label>Code PIN</label><input name="pin" type="password" inputmode="numeric" required autocomplete="current-password">
    <div class="actions"><button type="submit">Se connecter</button></div></form></div>`;
  surSoumission($('#f'), async d => { connecte(await api('/api/connexion', d)); });
}
function pageInitialisation(codeRequis) {
  page.innerHTML = `<div class="carte connexion"><h1>Première utilisation</h1>
    <p class="note">Créez le compte de la direction. Il servira à ajouter les agents et à régler les tarifs.</p>
    <form id="f">${codeRequis ? '<label>Code d\'installation (fourni avec l\'hébergement)</label><input name="code" required autocomplete="off">' : ''}
    <label>Nom du responsable</label><input name="nom" required autofocus>
    <label>Code PIN (4 à 8 chiffres)</label><input name="pin" type="password" inputmode="numeric" pattern="\\d{4,8}" required>
    <div class="actions"><button type="submit">Créer</button></div></form></div>`;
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
  if (v.cloture) return v.cloture.impaye > 0 ? `<span class="pastille p-grave">Clôturée, impayé ${rwf(v.cloture.impaye)}</span>` : '<span class="pastille p-ok">Clôturée</span>';
  if (v.total === 0) return '<span class="pastille p-neutre">En attente de soins</span>';
  if (v.resteAPayer > 0) return `<span class="pastille p-attente">Doit ${rwf(v.resteAPayer)}</span>`;
  return '<span class="pastille p-ok">Payé</span>';
}
const parcours = v => `<div class="parcours">${v.parcours.map((p, i) => `${i ? '<i>→</i>' : ''}<span title="${esc(p.agent)} · ${heure(p.at)}">${esc(p.service)}</span>`).join('')}</div>`;

function tableVisites(visites) {
  if (!visites.length) return '<p class="vide">Aucune visite aujourd\'hui.</p>';
  return `<table><thead><tr><th>N°</th><th>Patient</th><th>Arrivée</th><th>Parcours</th><th class="n">Part patient</th><th>Statut</th></tr></thead><tbody>
    ${visites.map(v => `<tr class="cliquable" data-id="${v.id}"><td><b>${v.id}</b></td><td>${esc(v.nom)}<div class="note">${esc(v.assurance)}</div></td>
      <td>${heure(v.at)}</td><td>${parcours(v)}</td><td class="n">${rwf(v.partPatient)}</td><td>${statut(v)}</td></tr>`).join('')}
    </tbody></table>`;
}
function brancherLignes(racine, lien) {
  racine.querySelectorAll('tr[data-id]').forEach(tr => (tr.onclick = () => (location.hash = `${lien}/${tr.dataset.id}`)));
}

function detailVisite(v, { annulable = false } = {}) {
  return `<div class="carte"><h2>${v.id} — ${esc(v.nom)} ${statut(v)}</h2>
    <p class="note">Arrivé(e) à ${heure(v.at)}, accueilli(e) par ${esc(v.accueilliPar)}. ${esc(v.assurance)}${v.taux ? ` (${v.taux} % pris en charge, n° ${esc(v.numeroAssure)})` : ''}${v.telephone ? ` · Tél. ${esc(v.telephone)}` : ''}</p>
    ${parcours(v)}
    <h2 style="margin-top:16px">Actes</h2>
    ${v.actes.length ? `<table><thead><tr><th>Heure</th><th>Service</th><th>Prestation</th><th>Agent</th><th class="n">Montant</th>${annulable ? '<th></th>' : ''}</tr></thead><tbody>
      ${v.actes.map(a => `<tr class="${a.annulation ? 'annule' : ''}"><td>${heure(a.at)}</td><td>${esc(a.service)}</td>
        <td>${esc(a.nom)}${a.quantite > 1 ? ` × ${a.quantite}` : ''}${a.detail ? `<div class="note">${esc(a.detail)}</div>` : ''}${a.annulation ? `<div class="note" style="text-decoration:none">Annulé par ${esc(a.annulation.par)} : ${esc(a.annulation.motif)}</div>` : ''}</td>
        <td>${esc(a.agent)}</td><td class="n">${rwf(a.total)}</td>
        ${annulable ? `<td>${!a.annulation && !v.cloture ? `<button class="discret" data-annuler="${a.id}">Annuler</button>` : ''}</td>` : ''}</tr>`).join('')}
      </tbody></table>` : '<p class="vide">Aucun acte pour l\'instant.</p>'}
    <div style="max-width:340px;margin-left:auto;margin-top:12px">
      <div class="ligne"><span>Total des prestations</span><b>${rwf(v.total)}</b></div>
      ${v.taux ? `<div class="ligne"><span>Part de l'assurance (${v.taux} %)</span><span>${rwf(v.partAssurance)}</span></div>` : ''}
      <div class="ligne"><span>Part du patient</span><b>${rwf(v.partPatient)}</b></div>
      <div class="ligne"><span>Déjà payé</span><span>${rwf(v.paye)}</span></div>
      <div class="ligne total"><span>Reste à payer</span><span>${rwf(v.resteAPayer)}</span></div>
    </div>
    ${v.paiements.length ? `<h2 style="margin-top:16px">Paiements</h2><table><tbody>${v.paiements.map(p => `<tr><td>Reçu n° ${p.recu}</td><td>${heure(p.at)}</td><td>${esc(ref.modes[p.mode])}${p.reference ? ` · ${esc(p.reference)}` : ''}</td><td>${esc(p.agent)}</td><td class="n">${rwf(p.montant)}</td></tr>`).join('')}</tbody></table>` : ''}
  </div>`;
}
function brancherAnnulations(racine, apres) {
  racine.querySelectorAll('[data-annuler]').forEach(b => (b.onclick = async () => {
    const motif = await demander('Motif de l\'annulation (visible sur le tableau de bord) :');
    if (!motif) return;
    try { await api(`/api/actes/${b.dataset.annuler}/annuler`, { motif }); toast('Acte annulé'); apres(); } catch (e) { toast(e.message, true); }
  }));
}

// ---------- Accueil ----------
function pageAccueil() {
  page.innerHTML = `<h1>Accueil</h1><div class="grille">
    <div class="carte"><h2>Enregistrer un patient</h2>
      <p class="note">Toute personne qui entre doit être enregistrée ici. La caméra compte les entrées : un écart apparaît sur le tableau de bord.</p>
      <form id="f">
        <label>Nom et prénom</label><input name="nom" required autofocus>
        <label>Téléphone</label><input name="telephone" inputmode="tel">
        <label>Assurance</label><select name="assurance">${ref.assurances.map(a => `<option>${esc(a.nom)}</option>`).join('')}</select>
        <div id="zone-assure"><label>N° d'affiliation</label><input name="numeroAssure"></div>
        <div class="actions"><button type="submit">Enregistrer et donner un numéro</button></div>
      </form><div id="nouveau"></div></div>
    <div class="carte"><h2>Visites du jour</h2><div id="liste"></div></div></div>`;
  const f = $('#f');
  const majAssure = () => ($('#zone-assure').hidden = !ref.assurances.find(a => a.nom === f.assurance.value)?.taux);
  f.assurance.onchange = majAssure; majAssure();
  surSoumission(f, async d => {
    const v = await api('/api/visites', d);
    f.reset(); majAssure(); f.nom.focus();
    $('#nouveau').innerHTML = `<div class="alerte info" style="margin-top:12px">Numéro de visite à remettre au patient : <b style="font-size:20px">${v.id}</b></div>`;
  });
  (rafraichir = async () => {
    const l = $('#liste'); if (!l) return;
    l.innerHTML = tableVisites(await api('/api/visites'));
    brancherLignes(l, '#soins');
  })();
}

// ---------- Soins ----------
function pageSoins(id) {
  page.innerHTML = `<h1>Soins</h1>
    <div class="carte pas-imprimer"><form id="cherche" style="display:flex;gap:8px;align-items:end">
      <div style="flex:1"><label>N° de visite du patient</label><input name="id" placeholder="ex. V261211-004" value="${esc(id || '')}" required></div>
      <button type="submit">Ouvrir</button></form></div><div id="zone"></div>`;
  surSoumission($('#cherche'), d => (location.hash = 'soins/' + d.id.trim().toUpperCase()));
  if (!id) {
    (rafraichir = async () => {
      const z = $('#zone'); if (!z) return;
      const enCours = (await api('/api/visites')).filter(v => !v.cloture);
      z.innerHTML = `<div class="carte"><h2>Patients présents</h2>${tableVisites(enCours)}</div>`;
      brancherLignes(z, '#soins');
    })();
    return;
  }
  const monService = session.agent.service;
  const prestations = ref.prestations.filter(p => p.actif);
  const services = [...new Set(prestations.map(p => p.service))];
  const z = $('#zone');
  z.innerHTML = `<div class="grille"><div id="detail"></div>
    <div class="carte" id="carte-acte" hidden><h2>Ajouter un acte</h2><form id="acte">
      <label>Prestation</label><select name="prestation" required>
      ${services.map(s => `<optgroup label="${esc(s)}">${prestations.filter(p => p.service === s).map(p => `<option value="${p.id}">${esc(p.nom)}${p.prix ? ` — ${rwf(p.prix)}` : ' — prix à saisir'}</option>`).join('')}</optgroup>`).join('')}
      </select>
      <label>Quantité</label><input name="quantite" type="number" min="1" value="1">
      <div id="libre"><label>Prix unitaire (RWF)</label><input name="prix" type="number" min="1">
      <label>Détail (médicaments délivrés…)</label><input name="detail"></div>
      <div class="actions"><button type="submit">Enregistrer l'acte</button></div>
      <p class="note">Le patient paie uniquement à la caisse de la clinique.</p></form></div></div>`;
  const f = z.querySelector('#acte');
  const majLibre = () => (f.querySelector('#libre').hidden = !!ref.prestations.find(p => p.id === f.prestation.value)?.prix);
  const parDefaut = () => { const p = prestations.find(x => x.service === monService); if (p) f.prestation.value = p.id; majLibre(); };
  f.prestation.onchange = majLibre; parDefaut();
  surSoumission(f, async d => { await api(`/api/visites/${id}/actes`, d); f.reset(); parDefaut(); toast('Acte enregistré'); rafraichir(); });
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
  page.innerHTML = `<h1>Caisse</h1><div id="zone"></div>`;
  (rafraichir = async () => {
    const z = $('#zone'); if (!z) return;
    if (!id) {
      const visites = await api('/api/visites');
      const aPayer = visites.filter(v => !v.cloture && v.resteAPayer > 0);
      z.innerHTML = `<div class="carte"><h2>À encaisser (${aPayer.length})</h2>${tableVisites(aPayer)}</div>
        <div class="carte"><h2>Toutes les visites du jour</h2>${tableVisites(visites)}</div>`;
      brancherLignes(z, '#caisse');
      return;
    }
    if (saisieEnCours(z)) return;
    const v = await api('/api/visites/' + id);
    if (!location.hash.endsWith(id) || saisieEnCours(z)) return;
    z.innerHTML = `<p class="pas-imprimer"><a href="#caisse">← Retour à la liste</a></p><div class="grille">${detailVisite(v)}
      <div class="carte pas-imprimer">${v.cloture ? '<p class="vide">Visite clôturée.</p>' : `
        <h2>Encaisser</h2><form id="paie">
          <label>Montant reçu (RWF)</label><input name="montant" type="number" min="1" value="${Math.max(v.resteAPayer, 0)}" required>
          <label>Mode de paiement</label><select name="mode">${Object.entries(ref.modes).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select>
          <div id="zone-ref"><label>Référence de la transaction</label><input name="reference" placeholder="ID de transaction MoMo / banque"></div>
          <div class="actions"><button type="submit" ${v.resteAPayer <= 0 ? 'disabled' : ''}>Encaisser et imprimer le reçu</button></div></form>
        <h2 style="margin-top:20px">Clôturer la visite</h2>
        <p class="note">${v.resteAPayer > 0 ? 'Le patient n\'a pas tout payé : un motif est obligatoire et la clôture apparaîtra en alerte sur le tableau de bord.' : 'Le patient a tout payé.'}</p>
        <form id="clot">${v.resteAPayer > 0 ? '<label>Motif</label><input name="motif" required>' : ''}
          <div class="actions"><button type="submit" class="${v.resteAPayer > 0 ? 'danger' : 'secondaire'}">Clôturer</button></div></form>`}</div></div>`;
    const f = z.querySelector('#paie');
    if (f) {
      const majRef = () => (z.querySelector('#zone-ref').hidden = f.mode.value === 'especes');
      f.mode.onchange = majRef; majRef();
      surSoumission(f, async d => { const r = await api(`/api/visites/${v.id}/paiements`, d); location.hash = 'caisse/recu-' + r.recu.id; });
      surSoumission(z.querySelector('#clot'), async d => { await api(`/api/visites/${v.id}/cloturer`, d); toast('Visite clôturée'); location.hash = 'caisse'; });
    }
  })();
}

async function pageRecu(idPaiement) {
  const r = await api('/api/recus/' + idPaiement);
  const v = r.visite;
  page.innerHTML = `<div class="carte recu"><h2>Reçu n° ${r.recu}</h2>
    <p class="note" style="text-align:center">${new Date(r.at).toLocaleString('fr-FR')} · Caissier : ${esc(r.agent)}</p>
    <div class="ligne"><span>Visite</span><b>${v.id}</b></div>
    <div class="ligne"><span>Patient</span><span>${esc(v.nom)}</span></div>
    <div class="ligne"><span>Assurance</span><span>${esc(v.assurance)}</span></div>
    <hr>${v.actes.filter(a => !a.annulation).map(a => `<div class="ligne"><span>${esc(a.nom)}${a.quantite > 1 ? ` × ${a.quantite}` : ''}</span><span>${rwf(a.total)}</span></div>`).join('')}
    <div class="ligne total"><span>Total</span><span>${rwf(v.total)}</span></div>
    ${v.taux ? `<div class="ligne"><span>Pris en charge par l'assurance</span><span>− ${rwf(v.partAssurance)}</span></div>` : ''}
    <div class="ligne"><span>Part du patient</span><span>${rwf(v.partPatient)}</span></div>
    <div class="ligne total"><span>Payé ce jour (${esc(ref.modes[r.mode])})</span><span>${rwf(r.montant)}</span></div>
    ${r.reference ? `<div class="ligne"><span>Référence</span><span>${esc(r.reference)}</span></div>` : ''}
    <div class="ligne"><span>Reste à payer</span><span>${rwf(v.resteAPayer)}</span></div>
    <p class="note" style="text-align:center;margin-top:12px">Payez uniquement à la caisse de la clinique et exigez ce reçu.</p>
    <div class="actions pas-imprimer"><button onclick="print()">Imprimer</button><a href="#caisse"><button class="secondaire">Terminé</button></a></div></div>`;
  setTimeout(() => print(), 300);
}

// ---------- Tableau de bord ----------
function pageTableau() {
  page.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
    <h1>Tableau de bord</h1><input id="jour" type="date" value="${aujourdHui()}" style="width:auto"></div><div id="zone"></div>`;
  $('#jour').onchange = () => rafraichir();
  const barres = (obj, cle) => {
    const ent = Object.entries(obj).map(([k, x]) => [k, typeof x === 'number' ? x : x[cle]]).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...ent.map(e => e[1]));
    return ent.length ? ent.map(([k, n]) => `<div class="barre"><span class="nom">${esc(k)}</span><span class="piste"><span class="rempli" style="width:${(n / max) * 100}%;display:block"></span></span><span class="montant">${rwf(n)}</span></div>`).join('') : '<p class="vide">Rien pour ce jour.</p>';
  };
  (rafraichir = async () => {
    const z = $('#zone'); if (!z) return;
    const t = await api('/api/tableau?jour=' + $('#jour').value);
    const ecart = t.camera - t.visites;
    const heures = Object.keys(t.parHeure).sort();
    z.innerHTML = `<div class="chiffres">
      <div class="chiffre"><div class="lib">Encaissé à la caisse</div><div class="val">${rwf(t.encaisse)}</div></div>
      <div class="chiffre"><div class="lib">Prestations réalisées</div><div class="val">${rwf(t.prestations)}</div></div>
      <div class="chiffre"><div class="lib">À recevoir des assurances</div><div class="val">${rwf(t.partAssurance)}</div></div>
      <div class="chiffre ${t.resteAEncaisser ? 'grave' : ''}"><div class="lib">Part patient non encaissée</div><div class="val">${rwf(t.resteAEncaisser)}</div></div>
      <div class="chiffre"><div class="lib">Visites enregistrées</div><div class="val">${t.visites}</div></div>
      <div class="chiffre ${ecart > 0 ? 'grave' : ''}"><div class="lib">Entrées vues par la caméra</div><div class="val">${t.camera}${ecart > 0 ? ` <small>(+${ecart})</small>` : ''}</div></div>
    </div>
    <div class="carte"><h2>Alertes (${t.alertes.length})</h2>${t.alertes.length ? t.alertes.map(a => `<div class="alerte ${a.niveau}">${esc(a.message)}</div>`).join('') : '<p class="vide">Aucune anomalie.</p>'}</div>
    <div class="grille">
      <div class="carte"><h2>Encaissements par mode</h2>${barres(Object.fromEntries(Object.entries(t.parMode).map(([k, n]) => [ref.modes[k], n])))}</div>
      <div class="carte"><h2>Prestations par service</h2>${barres(t.parService, 'montant')}</div>
      <div class="carte"><h2>Encaissé par caissier</h2>${barres(t.parCaissier)}</div>
      <div class="carte"><h2>Entrées par heure : caméra / accueil</h2>${heures.length ? `<table><thead><tr><th>Heure</th><th class="n">Caméra</th><th class="n">Accueil</th></tr></thead><tbody>${heures.map(h => { const x = t.parHeure[h]; return `<tr><td>${h}</td><td class="n">${x.camera}</td><td class="n" ${x.camera > x.accueil ? 'style="color:var(--grave);font-weight:600"' : ''}>${x.accueil}</td></tr>`; }).join('')}</tbody></table>` : '<p class="vide">Aucune entrée.</p>'}</div>
    </div>
    <div class="carte"><h2>Toutes les visites — parcours et paiements</h2>${tableVisites(t.listeVisites)}</div>`;
    brancherLignes(z, session.agent.role === 'caisse' || session.agent.role === 'admin' ? '#caisse' : '#soins');
  })();
}

// ---------- Réglages (direction) ----------
function pageReglages() {
  page.innerHTML = `<h1>Réglages</h1><div id="zone"></div>`;
  window.addEventListener('hashchange', () => (derniereCle = null), { once: true });
  (rafraichir = async () => {
    const z = $('#zone'); if (!z || saisieEnCours(z)) return;
    ref = await api('/api/referentiel');
    const integ = await api('/api/integrite');
    z.innerHTML = `<div class="grille">
    <div class="carte"><h2>Agents</h2><table><tbody>${ref.agents.map(a => `<tr><td>${esc(a.nom)}<div class="note">${esc(ref.roles[a.role])}${a.service ? ` · ${esc(a.service)}` : ''}</div></td>
      <td>${a.actif ? '<span class="pastille p-ok">Actif</span>' : '<span class="pastille p-neutre">Désactivé</span>'}</td>
      <td><button class="discret" data-agent="${a.id}" data-actif="${a.actif}">${a.actif ? 'Désactiver' : 'Réactiver'}</button> <button class="discret" data-pin="${a.id}">PIN</button></td></tr>`).join('')}</tbody></table>
      <form id="f-agent"><h2 style="margin-top:16px">Ajouter un agent</h2>
        <label>Nom</label><input name="nom" required>
        <label>Rôle</label><select name="role">${Object.entries(ref.roles).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select>
        <label>Service (pour les soins : Laboratoire, Pharmacie…)</label><input name="service" list="services">
        <label>Code PIN (4 à 8 chiffres)</label><input name="pin" inputmode="numeric" required>
        <div class="actions"><button type="submit">Ajouter</button></div></form></div>
    <div class="carte"><h2>Tarifs</h2><p class="note">Les tarifs de départ sont des exemples : corrigez-les. Un prix à 0 signifie « prix saisi à chaque fois » (médicaments).</p>
      <table><tbody>${ref.prestations.map(p => `<tr class="${p.actif ? '' : 'annule'}"><td>${esc(p.nom)}<div class="note">${esc(p.service)}</div></td>
        <td class="n">${p.prix ? rwf(p.prix) : 'variable'}</td><td><button class="discret" data-prix="${p.id}">Prix</button> <button class="discret" data-presta="${p.id}" data-actif="${p.actif}">${p.actif ? 'Retirer' : 'Rétablir'}</button></td></tr>`).join('')}</tbody></table>
      <form id="f-presta"><h2 style="margin-top:16px">Nouvelle prestation</h2>
        <label>Nom</label><input name="nom" required><label>Service</label><input name="service" list="services" required>
        <label>Prix (RWF)</label><input name="prix" type="number" min="0" required>
        <div class="actions"><button type="submit">Ajouter</button></div></form>
      <datalist id="services">${[...new Set(ref.prestations.map(p => p.service))].map(s => `<option>${esc(s)}</option>`).join('')}</datalist></div>
    <div class="carte"><h2>Assurances</h2><p class="note">Taux pris en charge par l'assurance. À vérifier avec vos conventions.</p>
      <table><tbody>${ref.assurances.map(a => `<tr><td>${esc(a.nom)}</td><td class="n">${a.taux} %</td></tr>`).join('')}</tbody></table>
      <form id="f-assu"><label>Assurance (nouvelle ou existante)</label><input name="nom" required><label>Taux (%)</label><input name="taux" type="number" min="0" max="100" required>
      <div class="actions"><button type="submit">Enregistrer</button></div></form></div>
    <div class="carte"><h2>Caméra d'entrée</h2>
      <p>${ref.cameraConfiguree ? '<span class="pastille p-ok">Clé configurée</span>' : '<span class="pastille p-attente">Pas encore configurée</span>'}</p>
      <p class="note">Générez une clé, puis ouvrez <b>/camera.html</b> sur l'ordinateur relié à la caméra de l'entrée et collez-y la clé. Générer une nouvelle clé désactive l'ancienne.</p>
      <div class="actions"><button id="cle">Générer une clé</button></div><div id="cle-aff">${derniereCle ? `<div class="alerte info">Clé (notez-la maintenant, elle ne sera plus affichée) : <b style="user-select:all">${esc(derniereCle)}</b></div>` : ''}</div>
      <h2 style="margin-top:20px">Intégrité du registre</h2>
      <p>${integ.ok ? `<span class="pastille p-ok">Intact</span> ${integ.lignes} opérations, aucune modifiée ni supprimée.` : `<span class="pastille p-grave">Registre altéré</span>`}</p>
      ${integ.anomalies.map(a => `<div class="alerte grave">${esc(a)}</div>`).join('')}
      <h2 style="margin-top:20px">Sauvegarde</h2>
      <p class="note">Téléchargez chaque semaine une copie complète du registre et gardez-la hors de l'hébergement.</p>
      <div class="actions"><button class="secondaire" id="sauvegarde">Télécharger le registre complet</button></div>
      <h2 style="margin-top:20px">Export</h2><div class="actions"><input id="j-export" type="date" value="${aujourdHui()}" style="width:auto"><button class="secondaire" id="export">Télécharger le CSV du jour</button><button class="secondaire" id="copier">Copier</button></div></div>
    </div>`;
    const ok = msg => () => { toast(msg); rafraichir(); };
    surSoumission(z.querySelector('#f-agent'), d => api('/api/agents', d).then(ok('Agent ajouté')));
    surSoumission(z.querySelector('#f-presta'), d => api('/api/prestations', d).then(ok('Prestation ajoutée')));
    surSoumission(z.querySelector('#f-assu'), d => api('/api/assurances', d).then(ok('Assurance enregistrée')));
    const essai = p => p.then(ok('Modifié')).catch(e => toast(e.message, true));
    z.querySelectorAll('[data-agent]').forEach(b => (b.onclick = () => essai(api('/api/agents/' + b.dataset.agent, { actif: b.dataset.actif !== 'true' }))));
    z.querySelectorAll('[data-pin]').forEach(b => (b.onclick = async () => { const pin = await demander('Nouveau code PIN (4 à 8 chiffres) :', { type: 'password' }); if (pin) essai(api('/api/agents/' + b.dataset.pin, { pin })); }));
    z.querySelectorAll('[data-presta]').forEach(b => (b.onclick = () => essai(api('/api/prestations/' + b.dataset.presta, { actif: b.dataset.actif !== 'true' }))));
    z.querySelectorAll('[data-prix]').forEach(b => (b.onclick = async () => { const prix = await demander('Nouveau prix (RWF) :', { type: 'number' }); if (prix) essai(api('/api/prestations/' + b.dataset.prix, { prix })); }));
    z.querySelector('#cle').onclick = async () => {
      if (ref.cameraConfiguree && !(await demander('Remplacer la clé actuelle ? La caméra devra recevoir la nouvelle.', { saisie: false, bouton: 'Remplacer' }))) return;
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
      try { await navigator.clipboard.writeText(csv); toast('Tableau copié : collez-le dans Excel'); } catch { toast('Copie refusée par le navigateur', true); }
    };
  })();
}

afficher();
