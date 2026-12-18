// Journal des opérations : on ne fait qu'y ajouter des lignes, jamais en effacer.
// Chaque ligne contient l'empreinte (hash) de la précédente : si quelqu'un
// modifie ou supprime une ligne, la vérification d'intégrité le signale.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const FUSEAU = globalThis.process?.env?.CLINIQUE_FUSEAU || 'Africa/Kigali';

/** Date du jour (AAAA-MM-JJ) dans le fuseau de la clinique. */
export function jourDe(iso) {
  return new Date(iso).toLocaleDateString('sv-SE', { timeZone: FUSEAU });
}

const empreinte = obj => crypto.createHash('sha256').update(JSON.stringify(obj)).digest('hex');

export function hacherPin(pin, sel = crypto.randomBytes(16).toString('hex')) {
  return { sel, pinHash: crypto.scryptSync(String(pin), sel, 32).toString('hex') };
}

export function pinCorrect(agent, pin) {
  const h = crypto.scryptSync(String(pin), agent.sel, 32).toString('hex');
  const a = agent.pinHash;
  // Comparaison à temps constant, sans dépendre de Buffer (absent du navigateur)
  let diff = a.length ^ h.length;
  for (let i = 0; i < Math.min(a.length, h.length); i++) diff |= a.charCodeAt(i) ^ h.charCodeAt(i);
  return diff === 0;
}

function etatVide() {
  return {
    agents: new Map(),     // id -> {id, nom, role, service, sel, pinHash, actif}
    prestations: new Map(),// id -> {id, nom, prix, service, actif}
    assurances: new Map(), // nom -> taux de prise en charge (%)
    visites: new Map(),    // id -> visite
    actes: new Map(),      // id -> acte
    paiements: new Map(),  // id -> paiement
    camera: [],            // {at, jour, nombre, lieu}
    compteurs: { recu: 0, visites: {} },
    reglages: { cleCamera: null },
  };
}

function appliquer(e, ev) {
  const d = ev.data;
  switch (ev.type) {
    case 'agent.ajoute': e.agents.set(d.id, { ...d, actif: true }); break;
    case 'agent.modifie': { const a = e.agents.get(d.id); if (a) Object.assign(a, d); break; }
    case 'prestation.ajoutee': e.prestations.set(d.id, { ...d, actif: true }); break;
    case 'prestation.modifiee': { const p = e.prestations.get(d.id); if (p) Object.assign(p, d); break; }
    case 'assurance.definie': e.assurances.set(d.nom, d.taux); break;
    case 'camera.cle': e.reglages.cleCamera = d.hash; break;
    case 'visite.ouverte': {
      const j = jourDe(ev.at);
      e.compteurs.visites[j] = Math.max(e.compteurs.visites[j] || 0, d.numero);
      e.visites.set(d.id, { ...d, jour: j, at: ev.at, par: ev.par, actes: [], paiements: [], cloture: null });
      break;
    }
    case 'acte.enregistre':
      e.actes.set(d.id, { ...d, at: ev.at, par: ev.par, annulation: null });
      e.visites.get(d.visite)?.actes.push(d.id);
      break;
    case 'acte.annule': {
      const a = e.actes.get(d.id);
      if (a) a.annulation = { motif: d.motif, par: ev.par, at: ev.at };
      break;
    }
    case 'paiement.recu':
      e.compteurs.recu = Math.max(e.compteurs.recu, d.recu);
      e.paiements.set(d.id, { ...d, at: ev.at, par: ev.par, jour: jourDe(ev.at) });
      e.visites.get(d.visite)?.paiements.push(d.id);
      break;
    case 'visite.cloturee': {
      const v = e.visites.get(d.visite);
      if (v) v.cloture = { at: ev.at, par: ev.par, motif: d.motif || null, impaye: d.impaye || 0 };
      break;
    }
    case 'camera.passage':
      e.camera.push({ at: ev.at, jour: jourDe(ev.at), nombre: d.nombre, lieu: d.lieu });
      break;
    default: throw new Error('Opération inconnue : ' + ev.type);
  }
}

/** Remplace les {repères} d'un modèle de message par leurs valeurs. */
export const remplir = (m, p = {}) => String(m).replace(/\{(\w+)\}/g, (x, k) => (k in p ? p[k] : x));

export function ouvrirJournal(fichier, { apresAjout } = {}) {
  const etat = etatVide();
  let seq = 0;
  let prec = '0';
  // Le sceau retient la dernière opération : sans lui, effacer les dernières
  // lignes du registre passerait inaperçu.
  const sceau = fichier && fichier + '.sceau';

  if (fichier && fs.existsSync(fichier)) {
    for (const ligne of fs.readFileSync(fichier, 'utf8').split('\n').filter(Boolean)) {
      const ev = JSON.parse(ligne);
      appliquer(etat, ev);
      seq = ev.seq;
      prec = ev.hash;
    }
  } else if (fichier) {
    fs.mkdirSync(path.dirname(fichier), { recursive: true });
  }

  function ajouter(type, data, par, at = new Date().toISOString()) {
    const ev = { seq: seq + 1, at, type, par: par ?? null, data, prec };
    ev.hash = empreinte(ev);
    if (fichier) {
      fs.appendFileSync(fichier, JSON.stringify(ev) + '\n');
      fs.writeFileSync(sceau, JSON.stringify({ seq: ev.seq, hash: ev.hash }));
    }
    appliquer(etat, ev);
    seq = ev.seq;
    prec = ev.hash;
    apresAjout?.(ev);
    return ev;
  }

  /** Relit le fichier et vérifie que la chaîne d'empreintes est intacte. */
  function verifier() {
    if (!fichier || !fs.existsSync(fichier)) return { ok: true, lignes: 0, anomalies: [], details: [] };
    const lignes = fs.readFileSync(fichier, 'utf8').split('\n').filter(Boolean);
    const anomalies = [], details = [];
    const noter = (cle, params = {}) => { details.push({ cle, params }); anomalies.push(remplir(cle, params)); };
    let p = '0';
    lignes.forEach((ligne, i) => {
      let ev;
      try { ev = JSON.parse(ligne); } catch { noter('Ligne {n} illisible', { n: i + 1 }); return; }
      const { hash, ...reste } = ev;
      if (reste.seq !== i + 1) noter('Ligne {n} : numérotation rompue (ligne supprimée ?)', { n: i + 1 });
      if (reste.prec !== p) noter('Ligne {n} : ne suit pas la ligne précédente', { n: i + 1 });
      if (empreinte(reste) !== hash) noter('Ligne {n} : modifiée après son enregistrement', { n: i + 1 });
      p = hash;
    });
    const dernier = lignes.length;
    let attendu = seq;
    if (fs.existsSync(sceau)) {
      try { attendu = Math.max(attendu, JSON.parse(fs.readFileSync(sceau, 'utf8')).seq); } catch { noter('Sceau du registre illisible'); }
    }
    if (dernier < attendu) noter('Le registre devrait compter {attendu} opérations, il n\'en compte que {dernier} : les dernières ont été supprimées', { attendu, dernier });
    else if (fs.existsSync(sceau) && JSON.parse(fs.readFileSync(sceau, 'utf8')).hash !== p) noter('La dernière opération ne correspond pas au sceau');
    return { ok: anomalies.length === 0, lignes: lignes.length, anomalies, details };
  }

  /** Contenu complet du registre, pour une sauvegarde. */
  const brut = () => (fichier && fs.existsSync(fichier) ? fs.readFileSync(fichier, 'utf8') : '');

  return { etat, ajouter, verifier, brut };
}
