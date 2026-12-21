/* Lisolo : MODE DÉMONSTRATION pour la page d'essai privée (sans serveur).
   Remplace le serveur par un faux serveur dans le navigateur (données gardées sur cet appareil seulement),
   et simule les appels : Ana (démo) répond, Ben (démo) ne répond pas. Rien n'est envoyé sur internet. */
(function () {
  "use strict";
  const CLE = "lisolo-demo-v1", J = 86400000, n = () => Date.now();
  const uid = p => (p || "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const BOTS = { "12345678": { nom: "Ana (démo)", repond: true }, "23456789": { nom: "Ben (démo)", repond: false } };
  const REPONSES = ["Mbote ! Je te reçois bien 👍", "D'accord, on se parle plus tard.", "Merci, bien reçu.", "Super, Lisolo marche bien !"];
  function neuf() {
    const t = n();
    return { comptes: {}, sessions: null, contacts: [{ id: "k1", nom: "Ana (démo)", numero: "12345678", bloque: 0 }, { id: "k2", nom: "Ben (démo)", numero: "23456789", bloque: 0 }],
      appels: [{ id: "a0", sens: "entrant", type: "app", numero: "12345678", ligne: "", cree: t - 3 * 3600000, duree: 0, statut: "manque", cout: 0 }],
      messages: [{ id: "m0", avec: "12345678", sortant: false, texte: "Bienvenue sur Lisolo ! Ceci est un message de démonstration.", cree: t - 2 * 3600000, lu: false }],
      mouvements: [{ montant: 5, motif: "Solde de démonstration", cree: t - J }],
      cadeauxUtilises: [], tarifs: [{ prefixe: "243", pays: "RD Congo", mobile: 1.3, fixe: 1.3 }, { prefixe: "250", pays: "Rwanda", mobile: 0.85, fixe: 0.85 }, { prefixe: "1", pays: "États-Unis et Canada", mobile: 0.05, fixe: 0.05 }, { prefixe: "44", pays: "Royaume-Uni", mobile: 0.15, fixe: 0.08 }],
      journal: [], signalements: [] };
  }
  let D; try { D = JSON.parse(localStorage.getItem(CLE)) || neuf(); } catch (x) { D = neuf(); }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (x) { } };
  const moi = () => D.sessions ? D.comptes[D.sessions] : null;
  const pub = c => ({ id: c.id, email: c.email, nom: c.nom, numero: c.numero, role: "admin", langue: c.langue || "fr", solde: c.solde, telPerso: "", telVerifie: false, cree: c.cree, abo: etat(c) });
  function etat(c) { const t = n(), ab = (c.abo_fin || 0) > t, es = !ab && c.essai_fin > t, fin = ab ? c.abo_fin : c.essai_fin; return { abonne: ab, essai: es, ouvert: ab || es, fin, essaiFin: c.essai_fin, aboFin: c.abo_fin || 0, joursRestants: Math.max(0, Math.ceil((fin - t) / J)) }; }
  const PRIX = { mois: 2, an: 20, aConfirmer: true, numeroMois: 5, sms: 0.1 }, F = { actif: false, numeros: false, sms: false, appelsSortants: false, verification: false, pool: false };
  class Refus extends Error { constructor(m, s) { super(m); this.s = s || 400; } }

  function api(chemin, M, c) {
    const [p, qs] = chemin.split("?"), q = new URLSearchParams(qs || "");
    if (p === "public") return { prix: PRIX, essaiJours: 30, fournisseur: F, vapid: "" };
    if (p === "inscription" || p === "connexion") {
      const email = String(c.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Refus("Adresse e-mail incorrecte.");
      if (String(c.mdp || "").length < 8) throw new Refus("Le mot de passe doit avoir au moins 8 caractères.");
      let k = Object.values(D.comptes).find(x => x.email === email);
      if (p === "inscription") {
        if (k) throw new Refus("Un compte existe déjà avec cette adresse. Connectez-vous.");
        if (String(c.nom || "").trim().length < 2) throw new Refus("Écrivez votre nom.");
        k = { id: uid("c"), email, nom: c.nom.trim(), numero: String(10000000 + Math.floor(Math.random() * 89999999)), cree: n(), essai_fin: n() + 30 * J, abo_fin: 0, solde: 5, langue: c.langue };
        D.comptes[k.id] = k;
      } else if (!k) throw new Refus("E-mail ou mot de passe incorrect.", 401);
      D.sessions = k.id; sauver(); return { moi: pub(k) };
    }
    const m = moi(); if (!m) throw new Refus("Connectez-vous.", 401);
    const sv = r => { sauver(); return r; };
    switch (p) {
      case "moi": return { moi: pub(m), fournisseur: F, prix: PRIX, vapid: "" };
      case "deconnexion": D.sessions = null; return sv({ ok: true });
      case "profil": m.nom = c.nom || m.nom; m.langue = c.langue; return sv({ moi: pub(m) });
      case "mdp": return { ok: true };
      case "sessions": return { sessions: [{ id: "s1", appareil: navigator.userAgent, cree: m.cree, vu: n(), actuelle: true }] };
      case "sessions/revoquer": return { ok: true };
      case "compte/supprimer": delete D.comptes[m.id]; D.sessions = null; return sv({ ok: true });
      case "contacts":
        if (M === "POST") {
          const num = String(c.numero || "").replace(/[\s().-]/g, "");
          if (!c.nom || !(/^[1-9]\d{7}$/.test(num) || /^\+[1-9]\d{6,14}$/.test(num))) throw new Refus("Écrivez un nom et un numéro Lisolo (8 chiffres) ou un numéro international (+243…).");
          if (c.id) Object.assign(D.contacts.find(x => x.id === c.id) || {}, { nom: c.nom, numero: num }); else D.contacts.push({ id: uid("k"), nom: c.nom, numero: num, bloque: 0 });
          sauver();
        }
        return { contacts: D.contacts.slice().sort((a, b) => a.nom.localeCompare(b.nom)) };
      case "contacts/supprimer": D.contacts = D.contacts.filter(x => x.id !== c.id); return sv({ ok: true });
      case "contacts/bloquer": { const k = D.contacts.find(x => x.numero === c.numero); if (k) k.bloque = c.bloque ? 1 : 0; else D.contacts.push({ id: uid("k"), nom: "Numéro bloqué", numero: c.numero, bloque: c.bloque ? 1 : 0 }); return sv({ ok: true }); }
      case "annuaire": { const b = BOTS[q.get("numero")]; return { trouve: !!b, nom: b ? b.nom : "" }; }
      case "signaler": return { ok: true };
      case "appels": return { appels: D.appels.slice().sort((a, b) => b.cree - a.cree) };
      case "ice": return { iceServers: [], turn: false };
      case "conversations": {
        const conv = {}; D.messages.slice().sort((a, b) => b.cree - a.cree).forEach(x => { if (!conv[x.avec]) conv[x.avec] = { avec: x.avec, ligne: m.numero, canal: "app", dernier: x.texte, cree: x.cree, nonLus: 0 }; if (!x.sortant && !x.lu) conv[x.avec].nonLus++; });
        return { conversations: Object.values(conv) };
      }
      case "messages":
        if (M === "GET") return { messages: D.messages.filter(x => x.avec === q.get("avec")).sort((a, b) => a.cree - b.cree).map(x => ({ id: x.id, sortant: x.sortant, texte: x.texte, cree: x.cree, canal: "app", lu: x.lu })) };
        if (!etat(m).ouvert) throw new Refus("Votre essai gratuit est terminé. Abonnez-vous pour envoyer des messages.", 402);
        if (!BOTS[c.vers]) throw new Refus("Ce numéro Lisolo n'existe pas.", 404);
        { const msg = { id: uid("m"), avec: c.vers, sortant: true, texte: String(c.texte).slice(0, 1600), cree: n(), lu: true }; D.messages.push(msg); sauver();
          const k = D.contacts.find(x => x.numero === c.vers);
          if (!(k && k.bloque)) setTimeout(() => { const r = { id: uid("m"), avec: c.vers, sortant: false, texte: REPONSES[Math.floor(Math.random() * REPONSES.length)], cree: n(), lu: false }; D.messages.push(r); sauver(); WS.pousser({ t: "message", m: { de_num: c.vers, texte: r.texte } }); }, 2500);
          return { message: { id: msg.id, de_num: m.numero, vers_num: c.vers, canal: "app", texte: msg.texte, cree: msg.cree } }; }
      case "messages/lu": D.messages.forEach(x => { if (x.avec === c.avec) x.lu = true; }); return sv({ ok: true });
      case "abonnement/activer": throw new Refus("Dans la démonstration, les codes d'activation ne marchent pas. Essayez le code cadeau DEMO7 (Plus > Code cadeau).");
      case "cadeau":
        if (String(c.code || "").toUpperCase().replace(/\s/g, "") !== "DEMO7") throw new Refus("Code cadeau inconnu. Dans la démonstration, essayez DEMO7.", 404);
        if (D.cadeauxUtilises.includes(m.id)) throw new Refus("Vous avez déjà utilisé ce code.");
        D.cadeauxUtilises.push(m.id); m.abo_fin = Math.max(m.abo_fin || 0, n()) + 7 * J; m.solde += 1; D.mouvements.push({ montant: 1, motif: "Code cadeau DEMO7", cree: n() });
        return sv({ moi: pub(m), montant: 1, jours: 7 });
      case "mouvements": return { mouvements: D.mouvements.slice().reverse() };
      case "tarifs": { if (q.get("numero")) { const d = q.get("numero").replace(/\D/g, ""); const t = D.tarifs.find(x => d.startsWith(x.prefixe)); return { tarif: t || null }; } return { tarifs: D.tarifs }; }
      case "numeros": return { numeros: [], fournisseur: F, prixMois: 5, pays: ["US", "GB", "CA"] };
      case "push/abonner": case "attente": return { ok: true, notifications: [] };
      case "admin/stats": return { comptes: Object.keys(D.comptes).length + 2, nouveaux: 1, abonnes: Object.values(D.comptes).filter(x => x.abo_fin > n()).length, essais: Object.values(D.comptes).filter(x => x.essai_fin > n()).length, appels24h: D.appels.filter(a => a.cree > n() - J).length, messages24h: D.messages.filter(a => a.cree > n() - J).length, signalements: 0, fournisseur: F, twilioConfigure: false, turn: false, push: false };
      case "admin/comptes": return { comptes: Object.values(D.comptes).map(x => Object.assign(pub(x), { statut: "actif" })) };
      case "admin/crediter": { const k = D.comptes[c.id]; if (k) { k.solde += Number(c.montant) || 0; D.mouvements.push({ montant: Number(c.montant) || 0, motif: c.motif || "Recharge", cree: n() }); } return sv({ ok: true }); }
      case "admin/abonnement": { const k = D.comptes[c.id]; if (k) k.abo_fin = Math.max(k.abo_fin || 0, n()) + (parseInt(c.jours, 10) || 0) * J; return sv({ ok: true }); }
      case "admin/statut": return { ok: true };
      case "admin/cadeaux": return { cadeaux: [{ code: "DEMO7", montant: 1, jours: 7, max: 100, usages: D.cadeauxUtilises.length, note: "Code de démonstration" }] };
      case "admin/tarifs": if (c.supprimer) D.tarifs = D.tarifs.filter(t => t.prefixe !== c.prefixe); else { D.tarifs = D.tarifs.filter(t => t.prefixe !== String(c.prefixe)); D.tarifs.push({ prefixe: String(c.prefixe).replace(/\D/g, ""), pays: c.pays, mobile: c.mobile, fixe: c.fixe }); } return sv({ ok: true });
      case "admin/reglages": return { reglages: { essaiJours: 30, prixMois: 2, prixAn: 20, prixAConfirmer: true, prixNumeroMois: 5, prixSms: 0.1, fournisseurActif: false, paysNumeros: ["US", "GB", "CA"], pool: [], maxAppelsMinute: 10, maxMessagesMinute: 30, verifObligatoire: true }, fournisseur: F, twilioConfigure: false };
      case "admin/signalements": return { signalements: [] };
      case "admin/journal": return { journal: [{ cree: n(), action: "démonstration", detail: "Le journal réel garde chaque action de Gestion APSA." }] };
    }
    if (p.startsWith("numeros/") || p.startsWith("verif/") || p === "voix/jeton") throw new Refus("Cette fonction arrive bientôt : APSA doit d'abord ouvrir un compte chez un fournisseur télécom.", 503);
    throw new Refus("Adresse inconnue.", 404);
  }
  const vraiFetch = window.fetch.bind(window);
  window.fetch = async (url, o) => {
    const u = String(url);
    if (!u.startsWith("/api/")) return vraiFetch(url, o);
    await new Promise(r => setTimeout(r, 120));
    try { const corps = o && o.body ? JSON.parse(o.body) : {}; const j = api(u.slice(5), (o && o.method) || "GET", corps); return new Response(JSON.stringify(j), { status: 200, headers: { "Content-Type": "application/json" } }); }
    catch (x) { return new Response(JSON.stringify({ erreur: x.message || "Erreur" }), { status: x.s || 500, headers: { "Content-Type": "application/json" } }); }
  };

  /* La page d'aperçu refuse confirm et prompt : on les remplace pour la démonstration */
  window.confirm = () => true; window.alert = m => console.log(m); window.prompt = (m, d) => d != null ? d : (/montant/i.test(m) ? "5" : "Démo");
  /* Faux serveur d'appels (WebSocket) */
  const WS = { prise: null, pousser(m) { const p = WS.prise; if (p && p.onmessage) setTimeout(() => p.onmessage({ data: JSON.stringify(m) }), 50); } };
  const appelsEnCours = {};
  function journalAppel(id, champs) { let a = D.appels.find(x => x.id === id); if (!a) { a = { id, type: "app", ligne: "", cree: n(), duree: 0, cout: 0 }; D.appels.push(a); } Object.assign(a, champs); sauver(); }
  window.WebSocket = class {
    constructor() { this.readyState = 0; WS.prise = this; setTimeout(() => { this.readyState = 1; this.onopen && this.onopen(); }, 200); }
    send(t) {
      const m = JSON.parse(t), me = moi();
      if (m.t === "ping") return WS.pousser({ t: "pong" });
      if (m.t === "appel") {
        if (!etat(me).ouvert) return WS.pousser({ t: "erreur", id: m.id, code: "abonnement" });
        if (m.vers === me.numero) return WS.pousser({ t: "erreur", id: m.id, code: "soi" });
        const b = BOTS[m.vers]; if (!b) return WS.pousser({ t: "erreur", id: m.id, code: "inconnu" });
        journalAppel(m.id, { sens: "sortant", numero: m.vers, statut: "sonne" });
        WS.pousser({ t: "sonne", id: m.id });
        if (b.repond) appelsEnCours[m.id] = setTimeout(() => { journalAppel(m.id, { statut: "en_cours", debut: n() }); WS.pousser({ t: "reponse", id: m.id, reponse: { type: "answer", sdp: "demo" } }); }, 3500);
        return;
      }
      if (m.t === "reponse") { journalAppel(m.id, { statut: "en_cours", debut: n() }); return; }
      if (["raccrocher", "annuler", "refuser", "occupe"].includes(m.t)) {
        clearTimeout(appelsEnCours[m.id]); clearTimeout(appelsEnCours[m.id + "f"]);
        const a = D.appels.find(x => x.id === m.id); if (a) journalAppel(m.id, a.statut === "en_cours" ? { statut: "termine", duree: Math.round((n() - a.debut) / 1000) } : { statut: m.t === "refuser" ? "refuse" : "manque" });
      }
    }
    close() { this.readyState = 3; }
  };
  /* Faux micro et fausse connexion audio (la page d'aperçu ne permet pas le micro) */
  const fauxMicro = async () => { try { const c = new (window.AudioContext || window.webkitAudioContext)(); return c.createMediaStreamDestination().stream; } catch (x) { return { getTracks: () => [], getAudioTracks: () => [] }; } };
  if (navigator.mediaDevices) { try { navigator.mediaDevices.getUserMedia = fauxMicro; } catch (x) { } }
  if (!navigator.mediaDevices || navigator.mediaDevices.getUserMedia !== fauxMicro) { try { Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: fauxMicro } }); } catch (x) { } }
  window.RTCPeerConnection = class {
    constructor() { this.iceGatheringState = "complete"; this.connectionState = "new"; this.remoteDescription = null; this.localDescription = null; }
    addTrack() { } addEventListener() { } addIceCandidate() { return Promise.resolve(); }
    async createOffer() { return { type: "offer", sdp: "demo" }; } async createAnswer() { return { type: "answer", sdp: "demo" }; }
    async setLocalDescription(d) { this.localDescription = d; if (d.type === "answer") this.connecter(); }
    async setRemoteDescription(d) { this.remoteDescription = d; if (d.type === "answer") this.connecter(); }
    connecter() { setTimeout(() => { this.connectionState = "connected"; this.onconnectionstatechange && this.onconnectionstatechange(); }, 600); }
    close() { this.connectionState = "closed"; }
  };
  /* Bandeau de démonstration avec appel entrant simulé */
  function bandeau() {
    if (document.getElementById("demoBandeau")) return;
    const d = document.createElement("div"); d.id = "demoBandeau";
    d.style.cssText = "background:#fff4e5;border-bottom:1px solid #f3c98b;padding:8px 12px;font:13px system-ui,sans-serif;color:#5a3b00;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center";
    d.innerHTML = '<b>Démonstration</b><span>Appels simulés, sans son. Ana (démo) répond, Ben (démo) ne répond pas. Données gardées sur cet appareil seulement.</span>' +
      '<button id="demoAppel" style="border:1px solid #0c7a4e;background:#0c7a4e;color:#fff;border-radius:999px;padding:5px 10px;cursor:pointer">Recevoir un appel test</button>' +
      '<button id="demoRaz" style="border:1px solid #b86200;background:#fff;color:#b86200;border-radius:999px;padding:5px 10px;cursor:pointer">Recommencer à zéro</button>';
    document.body.insertBefore(d, document.querySelector("main"));
    d.querySelector("#demoAppel").onclick = () => {
      if (!moi()) return alert("Créez d'abord un compte de démonstration.");
      const id = uid("d"); journalAppel(id, { sens: "entrant", numero: "12345678", statut: "sonne" });
      WS.pousser({ t: "appel", id, de: { numero: "12345678", nom: "Ana (démo)" }, offre: { type: "offer", sdp: "demo" } });
      appelsEnCours[id + "f"] = setTimeout(() => { const a = D.appels.find(x => x.id === id); if (a && a.statut === "sonne") { journalAppel(id, { statut: "manque" }); WS.pousser({ t: "annuler", id }); } }, 30000);
    };
    d.querySelector("#demoRaz").onclick = () => { if (confirm("Effacer les données de démonstration ?")) { try { localStorage.removeItem(CLE); } catch (x) { } D = neuf(); D.sessions = null; location.hash = ""; try { location.reload(); } catch (x) { } } };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bandeau); else bandeau();
})();
