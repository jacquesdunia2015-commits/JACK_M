// Règles de la clinique : qui a le droit de faire quoi, comment les montants
// sont calculés, et quelles anomalies remontent sur le tableau de bord.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { ouvrirJournal, hacherPin, pinCorrect, jourDe, FUSEAU, remplir } from './journal.mjs';

export const ROLES = {
  admin: 'Direction',
  accueil: 'Accueil (réception)',
  soins: 'Soins (médecin, labo, pharmacie…)',
  caisse: 'Caisse',
};

export const MODES = { especes: 'Espèces', momo: 'MoMo de la clinique', banque: 'Banque / carte' };

// Exemples de départ : la direction les corrige dans « Réglages ».
const PRESTATIONS_DEPART = [
  ['Ouverture de dossier', 1000, 'Accueil'],
  ['Consultation générale', 5000, 'Consultation'],
  ['Consultation spécialiste', 15000, 'Consultation'],
  ['Goutte épaisse (paludisme)', 1500, 'Laboratoire'],
  ['NFS', 4000, 'Laboratoire'],
  ['Examen d\'urine', 2000, 'Laboratoire'],
  ['Échographie', 15000, 'Imagerie'],
  ['Médicaments (prix selon ordonnance)', 0, 'Pharmacie'],
  ['Pansement', 3000, 'Soins infirmiers'],
  ['Injection', 1500, 'Soins infirmiers'],
];
const ASSURANCES_DEPART = [
  ['Sans assurance', 0], ['Mutuelle de santé', 90], ['RAMA (RSSB)', 85], ['MMI', 85], ['Autre assurance', 80],
];

// Le message est un modèle en français ({repère} pour les valeurs) : il sert
// aussi de clé de traduction côté navigateur (public/i18n.js).
export class ErreurMetier extends Error {
  constructor(cle, code = 400, params = {}) { super(remplir(cle, params)); this.code = code; this.cle = cle; this.params = params; }
}
const refus = (m, c = 400, p) => { throw new ErreurMetier(m, c, p); };
const nouvelId = () => crypto.randomUUID();
const texte = x => String(x ?? '').trim();

export function ouvrirClinique(fichier, options = {}) {
  const journal = ouvrirJournal(fichier, options);
  const e = journal.etat;
  // Appareils restés connectés : gardés dans un fichier à part (pas dans le
  // registre), pour survivre au redémarrage du serveur. Seule l'empreinte de
  // chaque jeton y est écrite : le fichier ne permet pas de se faire passer
  // pour un agent.
  const DUREE_SESSION = 180 * 24 * 3600e3; // 6 mois sans ouvrir l'application
  const fichierSessions = fichier && fichier + '.sessions';
  const empreinteJeton = j => crypto.createHash('sha256').update(String(j)).digest('hex');
  const sessions = new Map(); // empreinte du jeton -> { agent, vu }
  try {
    if (fichierSessions && fs.existsSync(fichierSessions))
      for (const [h, v] of Object.entries(JSON.parse(fs.readFileSync(fichierSessions, 'utf8') || '{}'))) sessions.set(h, v);
  } catch { /* fichier illisible : chacun se reconnectera une fois */ }
  const sauverSessions = () => {
    if (!fichierSessions) return;
    const maintenant = Date.now();
    for (const [h, v] of sessions) if (maintenant - v.vu > DUREE_SESSION) sessions.delete(h);
    fs.writeFileSync(fichierSessions, JSON.stringify(Object.fromEntries(sessions)));
  };

  // ---------- Agents et connexion ----------
  const public_ = a => a && { id: a.id, nom: a.nom, role: a.role, service: a.service || null, actif: a.actif };
  const estInitialisee = () => e.agents.size > 0;
  const nomDe = id => e.agents.get(id)?.nom || (id === 'camera' ? 'Caméra' : '—');

  function exiger(agent, ...roles) {
    if (!agent) refus('Connectez-vous d\'abord', 401);
    if (agent.role !== 'admin' && !roles.includes(agent.role)) refus('Vous n\'avez pas le droit de faire cette opération', 403);
  }

  function ajouterAgent(auteur, { nom, pin, role, service }, at) {
    if (auteur) exiger(auteur);
    nom = texte(nom);
    if (nom.length < 2) refus('Indiquez le nom de l\'agent');
    if (!/^\d{4,8}$/.test(String(pin ?? ''))) refus('Le code PIN doit compter 4 à 8 chiffres');
    if (!ROLES[role]) refus('Rôle inconnu');
    if ([...e.agents.values()].some(a => normaliser(a.nom) === normaliser(nom))) refus('Ce nom existe déjà');
    const d = { id: nouvelId(), nom, role, service: texte(service) || null, ...hacherPin(pin) };
    journal.ajouter('agent.ajoute', d, auteur?.id ?? null, at);
    return public_(e.agents.get(d.id));
  }

  function initialiser({ nom, pin, at }) {
    if (estInitialisee()) refus('La clinique est déjà configurée', 409);
    const admin = ajouterAgent(null, { nom, pin, role: 'admin' }, at);
    for (const [n, prix, service] of PRESTATIONS_DEPART)
      journal.ajouter('prestation.ajoutee', { id: nouvelId(), nom: n, prix, service }, admin.id, at);
    for (const [n, taux] of ASSURANCES_DEPART)
      journal.ajouter('assurance.definie', { nom: n, taux }, admin.id, at);
    return admin;
  }

  // « jean », « Jean (caisse) », « Dr  éric » : tous reconnus
  const normaliser = n => texte(n).replace(/\([^)]*\)/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function connecter(nom, pin) {
    const a = [...e.agents.values()].find(x => normaliser(x.nom) === normaliser(nom));
    if (!a) refus('Nom inconnu : vérifiez l\'orthographe', 401);
    if (!a.actif) refus('Ce compte est désactivé', 401);
    if (!pinCorrect(a, String(pin ?? '').trim())) refus('Code PIN incorrect', 401);
    const jeton = crypto.randomBytes(24).toString('hex');
    sessions.set(empreinteJeton(jeton), { agent: a.id, vu: Date.now() });
    sauverSessions();
    return { jeton, agent: public_(a) };
  }
  const deconnecter = jeton => { sessions.delete(empreinteJeton(jeton)); sauverSessions(); };
  function agentDe(jeton) {
    if (!jeton) return null;
    const h = empreinteJeton(jeton);
    const sess = sessions.get(h);
    if (!sess) return null;
    const maintenant = Date.now();
    if (maintenant - sess.vu > DUREE_SESSION) { sessions.delete(h); sauverSessions(); return null; }
    if (maintenant - sess.vu > 24 * 3600e3) { sess.vu = maintenant; sauverSessions(); } // prolongée à chaque usage
    const a = e.agents.get(sess.agent);
    return a && a.actif ? a : null;
  }

  function modifierAgent(auteur, id, { actif, pin, service }) {
    exiger(auteur);
    const a = e.agents.get(id) || refus('Agent introuvable', 404);
    const d = { id: a.id };
    if (typeof actif === 'boolean') {
      if (a.id === auteur.id && !actif) refus('Vous ne pouvez pas désactiver votre propre compte');
      d.actif = actif;
    }
    if (pin !== undefined && pin !== '') {
      if (!/^\d{4,8}$/.test(String(pin))) refus('Le code PIN doit compter 4 à 8 chiffres');
      Object.assign(d, hacherPin(pin));
    }
    if (service !== undefined) d.service = texte(service) || null;
    journal.ajouter('agent.modifie', d, auteur.id);
    // Un agent désactivé, ou dont le PIN change, est déconnecté de tous ses appareils
    if (d.actif === false || d.pinHash) { for (const [h, v] of sessions) if (v.agent === a.id) sessions.delete(h); sauverSessions(); }
    return public_(a);
  }

  // ---------- Tarifs et assurances ----------
  function lirePrix(x) {
    const p = Math.round(Number(x));
    if (!Number.isFinite(p) || p < 0) refus('Prix invalide');
    return p;
  }
  function ajouterPrestation(auteur, { nom, prix, service }) {
    exiger(auteur);
    nom = texte(nom); service = texte(service);
    if (!nom || !service) refus('Indiquez le nom de la prestation et le service');
    const d = { id: nouvelId(), nom, prix: lirePrix(prix), service };
    journal.ajouter('prestation.ajoutee', d, auteur.id);
    return e.prestations.get(d.id);
  }
  function modifierPrestation(auteur, id, { prix, actif }) {
    exiger(auteur);
    const p = e.prestations.get(id) || refus('Prestation introuvable', 404);
    const d = { id: p.id };
    if (prix !== undefined) d.prix = lirePrix(prix);
    if (typeof actif === 'boolean') d.actif = actif;
    journal.ajouter('prestation.modifiee', d, auteur.id);
    return p;
  }
  function definirAssurance(auteur, { nom, taux }) {
    exiger(auteur);
    nom = texte(nom); taux = Number(taux);
    if (!nom || !(taux >= 0 && taux <= 100)) refus('Indiquez le nom et le taux de prise en charge (0 à 100)');
    journal.ajouter('assurance.definie', { nom, taux }, auteur.id);
  }

  // ---------- Visites ----------
  function ouvrirVisite(auteur, { nom, telephone, assurance, numeroAssure }, at = new Date().toISOString()) {
    exiger(auteur, 'accueil');
    nom = texte(nom);
    if (nom.length < 2) refus('Indiquez le nom du patient');
    assurance = assurance || 'Sans assurance';
    if (!e.assurances.has(assurance)) refus('Assurance inconnue');
    const taux = e.assurances.get(assurance);
    if (taux > 0 && !texte(numeroAssure)) refus('Indiquez le numéro d\'affiliation à l\'assurance');
    const jour = jourDe(at);
    const numero = (e.compteurs.visites[jour] || 0) + 1;
    const id = `V${jour.slice(2).replaceAll('-', '')}-${String(numero).padStart(3, '0')}`;
    journal.ajouter('visite.ouverte', {
      id, numero, nom, telephone: texte(telephone), assurance, taux, numeroAssure: texte(numeroAssure),
    }, auteur.id, at);
    return resume(e.visites.get(id));
  }

  const trouverVisite = id => e.visites.get(texte(id).toUpperCase()) || refus('Visite introuvable', 404);

  function enregistrerActe(auteur, idVisite, { prestation, quantite = 1, prix, detail }, at) {
    exiger(auteur, 'soins', 'accueil');
    const v = trouverVisite(idVisite);
    if (v.cloture) refus('Cette visite est clôturée : on ne peut plus y ajouter d\'acte');
    const p = e.prestations.get(prestation);
    if (!p || !p.actif) refus('Prestation introuvable');
    quantite = Math.round(Number(quantite));
    if (!(quantite >= 1 && quantite <= 1000)) refus('Quantité invalide');
    let pu = p.prix;
    if (pu === 0) {
      pu = Math.round(Number(prix));
      if (!(pu > 0)) refus('Cette prestation demande un prix');
      if (!texte(detail)) refus('Précisez le détail (par exemple, les médicaments délivrés)');
    }
    journal.ajouter('acte.enregistre', {
      id: nouvelId(), visite: v.id, prestation: p.id, nom: p.nom, service: p.service,
      quantite, prixUnitaire: pu, total: pu * quantite, detail: texte(detail),
    }, auteur.id, at);
    return resume(v);
  }

  function annulerActe(auteur, idActe, { motif }) {
    exiger(auteur, 'soins', 'accueil');
    const a = e.actes.get(idActe) || refus('Acte introuvable', 404);
    if (a.annulation) refus('Cet acte est déjà annulé');
    if (auteur.role !== 'admin' && a.par !== auteur.id) refus('Acte saisi par un autre agent : demandez à la direction', 403);
    const v = e.visites.get(a.visite);
    if (v.cloture) refus('Cette visite est clôturée');
    if (texte(motif).length < 3) refus('Indiquez le motif de l\'annulation');
    journal.ajouter('acte.annule', { id: a.id, motif: texte(motif) }, auteur.id);
    return resume(v);
  }

  function encaisser(auteur, idVisite, { montant, mode, reference }, at) {
    exiger(auteur, 'caisse');
    const v = trouverVisite(idVisite);
    if (v.cloture) refus('Cette visite est clôturée');
    montant = Math.round(Number(montant));
    if (!(montant > 0)) refus('Indiquez le montant reçu');
    if (!MODES[mode]) refus('Choisissez le mode de paiement');
    reference = texte(reference);
    if (mode !== 'especes' && !reference) refus('Indiquez la référence de la transaction (MoMo ou banque)');
    if (reference && [...e.paiements.values()].some(p => p.reference === reference && p.mode === mode))
      refus('Cette référence de transaction a déjà servi pour un autre paiement');
    const r = resume(v);
    if (montant > r.resteAPayer) refus('Montant supérieur à ce que doit le patient ({montant} RWF)', 400, { montant: r.resteAPayer });
    const d = { id: nouvelId(), visite: v.id, montant, mode, reference, recu: e.compteurs.recu + 1 };
    journal.ajouter('paiement.recu', d, auteur.id, at);
    return { recu: recu(d.id), visite: resume(v) };
  }

  function cloturer(auteur, idVisite, { motif } = {}) {
    exiger(auteur, 'caisse');
    const v = trouverVisite(idVisite);
    if (v.cloture) refus('Cette visite est déjà clôturée');
    const r = resume(v);
    if (r.resteAPayer > 0 && texte(motif).length < 3)
      refus('Le patient doit encore {montant} RWF : indiquez pourquoi vous clôturez sans paiement complet', 400, { montant: r.resteAPayer });
    journal.ajouter('visite.cloturee', { visite: v.id, motif: texte(motif) || null, impaye: Math.max(r.resteAPayer, 0) }, auteur.id);
    return resume(v);
  }

  // ---------- Caméra ----------
  const hashCle = k => crypto.createHash('sha256').update(String(k ?? '')).digest('hex');
  function genererCleCamera(auteur) {
    exiger(auteur);
    const cle = crypto.randomBytes(18).toString('base64url');
    journal.ajouter('camera.cle', { hash: hashCle(cle) }, auteur.id);
    return cle;
  }
  function passageCamera(cle, { nombre = 1, lieu = 'entrée' } = {}, at) {
    if (!e.reglages.cleCamera || e.reglages.cleCamera !== hashCle(cle)) refus('Clé de caméra invalide', 401);
    nombre = Math.round(Number(nombre));
    if (!(nombre >= 1 && nombre <= 50)) refus('Nombre invalide');
    journal.ajouter('camera.passage', { nombre, lieu: texte(lieu).slice(0, 40) || 'entrée' }, 'camera', at);
  }

  // ---------- Calculs ----------
  function resume(v) {
    const actes = v.actes.map(id => e.actes.get(id));
    const valides = actes.filter(a => !a.annulation);
    const total = valides.reduce((s, a) => s + a.total, 0);
    const partAssurance = Math.round(total * v.taux / 100);
    const partPatient = total - partAssurance;
    const paiements = v.paiements.map(id => e.paiements.get(id));
    const paye = paiements.reduce((s, p) => s + p.montant, 0);
    // Parcours : services traversés, dans l'ordre
    const parcours = [{ service: 'Accueil', at: v.at, agent: nomDe(v.par) }];
    for (const a of valides) if (parcours.at(-1).service !== a.service) parcours.push({ service: a.service, at: a.at, agent: nomDe(a.par) });
    if (paiements.length) parcours.push({ service: 'Caisse', at: paiements.at(-1).at, agent: nomDe(paiements.at(-1).par) });
    return {
      id: v.id, numero: v.numero, nom: v.nom, telephone: v.telephone, jour: v.jour, at: v.at,
      accueilliPar: nomDe(v.par), assurance: v.assurance, taux: v.taux, numeroAssure: v.numeroAssure,
      total, partAssurance, partPatient, paye, resteAPayer: partPatient - paye,
      cloture: v.cloture && { ...v.cloture, par: nomDe(v.cloture.par) },
      parcours,
      actes: actes.map(a => ({ ...a, agent: nomDe(a.par), annulation: a.annulation && { ...a.annulation, par: nomDe(a.annulation.par) } })),
      paiements: paiements.map(p => ({ ...p, agent: nomDe(p.par) })),
    };
  }

  const visitesDuJour = jour => [...e.visites.values()].filter(v => v.jour === jour).map(resume).reverse();

  function recu(id) {
    const p = e.paiements.get(id) || refus('Reçu introuvable', 404);
    return { ...p, agent: nomDe(p.par), visite: resume(e.visites.get(p.visite)) };
  }

  function tableauDeBord(jour, maintenant = Date.now()) {
    const visites = visitesDuJour(jour);
    const paiements = [...e.paiements.values()].filter(p => p.jour === jour);
    const passages = e.camera.filter(c => c.jour === jour);
    const camera = passages.reduce((s, c) => s + c.nombre, 0);

    const parMode = Object.fromEntries(Object.keys(MODES).map(k => [k, 0]));
    const parCaissier = {};
    for (const p of paiements) {
      parMode[p.mode] += p.montant;
      parCaissier[nomDe(p.par)] = (parCaissier[nomDe(p.par)] || 0) + p.montant;
    }
    const parService = {};
    for (const v of visites) for (const a of v.actes) if (!a.annulation) {
      const s = (parService[a.service] ||= { actes: 0, montant: 0 });
      s.actes += a.quantite; s.montant += a.total;
    }
    const parHeure = {};
    for (const c of passages) {
      const h = new Date(c.at).toLocaleTimeString('fr-FR', { timeZone: FUSEAU, hour: '2-digit' });
      (parHeure[h] ||= { camera: 0, accueil: 0 }).camera += c.nombre;
    }
    for (const v of visites) {
      const h = new Date(v.at).toLocaleTimeString('fr-FR', { timeZone: FUSEAU, hour: '2-digit' });
      (parHeure[h] ||= { camera: 0, accueil: 0 }).accueil += 1;
    }

    const alertes = [];
    const alerte = (niveau, v, cle, params = {}) => {
      if (v) params = { id: v.id, nom: v.nom, ...params };
      alertes.push({ niveau, ...(v && { visite: v.id }), cle, params, message: remplir(cle, params) });
    };
    const DEUX_HEURES = 2 * 3600e3;
    if (camera > visites.length)
      alerte('grave', null, 'La caméra a compté {camera} entrées, mais l\'accueil n\'a enregistré que {visites} visites : {ecart} personne(s) non enregistrée(s).', { camera, visites: visites.length, ecart: camera - visites.length });
    for (const v of visites) {
      const valides = v.actes.filter(a => !a.annulation);
      if (v.cloture?.impaye > 0)
        alerte('grave', v, '{id} ({nom}) clôturée avec {montant} RWF impayés. Motif : « {motif} » — {par}', { montant: v.cloture.impaye, motif: v.cloture.motif, par: v.cloture.par });
      else if (!v.cloture && v.resteAPayer > 0 && maintenant - new Date(valides.at(-1)?.at || v.at) > DEUX_HEURES)
        alerte('attention', v, '{id} ({nom}) : {montant} RWF de soins non payés depuis plus de 2 heures.', { montant: v.resteAPayer });
      if (!v.cloture && valides.length === 0 && maintenant - new Date(v.at) > DEUX_HEURES)
        alerte('attention', v, '{id} ({nom}) enregistré(e) à l\'accueil, mais aucun acte saisi depuis 2 heures.');
      if (v.resteAPayer < 0)
        alerte('attention', v, '{id} ({nom}) a payé {montant} RWF de trop : à rembourser.', { montant: -v.resteAPayer });
      for (const a of v.actes) if (a.annulation)
        alerte('info', v, '{par} a annulé « {acte} » ({montant} RWF) sur {id}. Motif : « {motif} »', { par: a.annulation.par, acte: a.nom, montant: a.total, motif: a.annulation.motif });
    }

    const somme = (t, k) => t.reduce((s, x) => s + x[k], 0);
    return {
      jour,
      visites: visites.length,
      camera,
      encaisse: somme(paiements, 'montant'),
      parMode, parCaissier, parService, parHeure,
      prestations: somme(visites, 'total'),
      partAssurance: somme(visites, 'partAssurance'),
      partPatient: somme(visites, 'partPatient'),
      resteAEncaisser: visites.reduce((s, v) => s + Math.max(v.resteAPayer, 0), 0),
      alertes,
      listeVisites: visites.map(({ actes, paiements, ...r }) => r),
    };
  }

  function referentiel() {
    return {
      prestations: [...e.prestations.values()],
      assurances: [...e.assurances].map(([nom, taux]) => ({ nom, taux })),
      agents: [...e.agents.values()].map(public_),
      roles: ROLES, modes: MODES,
      cameraConfiguree: !!e.reglages.cleCamera,
    };
  }

  return {
    journal, estInitialisee, initialiser, connecter, deconnecter, agentDe, public: public_, exiger,
    ajouterAgent, modifierAgent, ajouterPrestation, modifierPrestation, definirAssurance,
    ouvrirVisite, visite: id => resume(trouverVisite(id)), enregistrerActe, annulerActe, encaisser, cloturer,
    recu, genererCleCamera, passageCamera, visitesDuJour, tableauDeBord, referentiel,
  };
}
