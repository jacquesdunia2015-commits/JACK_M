// Ardoise — logique pure (sans DOM), testable avec Node.
// Les montants sont stockés en centimes (entiers) pour éviter les erreurs
// d'arrondi : 1 500,50 → 150050.
(function (racine) {
  "use strict";

  const VERSION_DONNEES = 1;

  function etatVide() {
    return { version: VERSION_DONNEES, devise: "FC", boutique: "", clients: [], operations: [] };
  }

  function nouvelId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  // "1 500,50" | "1500.5" | "2000" → centimes ; null si invalide ou ≤ 0.
  function lireMontant(texte) {
    if (typeof texte === "number") texte = String(texte);
    if (typeof texte !== "string") return null;
    let s = texte.replace(/[\s  ]/g, "");
    if (!s) return null;
    // Une virgule seule = séparateur décimal ; avec un point, la virgule sépare les milliers.
    if (s.includes(",") && !s.includes(".")) s = s.replace(",", ".");
    else s = s.replace(/,/g, "");
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    const c = Math.round(parseFloat(s) * 100);
    return c > 0 ? c : null;
  }

  function formaterMontant(centimes, devise) {
    const neg = centimes < 0;
    const abs = Math.abs(centimes);
    const entier = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    const dec = abs % 100;
    const txt = entier + (dec ? "," + String(dec).padStart(2, "0") : "");
    return (neg ? "-" : "") + txt + (devise ? " " + devise : "");
  }

  function ajouterClient(etat, nom, telephone) {
    nom = (nom || "").trim();
    if (!nom) throw new Error("Le nom du client est obligatoire.");
    const existe = etat.clients.find((c) => c.nom.toLowerCase() === nom.toLowerCase());
    if (existe) throw new Error("Un client porte déjà ce nom.");
    const client = { id: nouvelId(), nom, telephone: (telephone || "").trim(), cree: new Date().toISOString() };
    etat.clients.push(client);
    return client;
  }

  function modifierClient(etat, id, nom, telephone) {
    const c = etat.clients.find((x) => x.id === id);
    if (!c) throw new Error("Client introuvable.");
    nom = (nom || "").trim();
    if (!nom) throw new Error("Le nom du client est obligatoire.");
    if (etat.clients.some((x) => x.id !== id && x.nom.toLowerCase() === nom.toLowerCase()))
      throw new Error("Un client porte déjà ce nom.");
    c.nom = nom;
    c.telephone = (telephone || "").trim();
    return c;
  }

  function supprimerClient(etat, id) {
    etat.clients = etat.clients.filter((c) => c.id !== id);
    etat.operations = etat.operations.filter((o) => o.client !== id);
  }

  // type : "credit" (le client prend à crédit, sa dette augmente)
  //        "paiement" (le client rembourse, sa dette diminue)
  function ajouterOperation(etat, clientId, type, montantTexte, note, date) {
    if (!etat.clients.some((c) => c.id === clientId)) throw new Error("Client introuvable.");
    if (type !== "credit" && type !== "paiement") throw new Error("Type d'opération inconnu.");
    const montant = lireMontant(montantTexte);
    if (montant === null) throw new Error("Montant invalide.");
    const op = {
      id: nouvelId(),
      client: clientId,
      type,
      montant,
      note: (note || "").trim(),
      date: date || new Date().toISOString(),
    };
    etat.operations.push(op);
    return op;
  }

  function supprimerOperation(etat, id) {
    etat.operations = etat.operations.filter((o) => o.id !== id);
  }

  // Solde > 0 : le client doit de l'argent à la boutique.
  function solde(etat, clientId) {
    let s = 0;
    for (const o of etat.operations) {
      if (o.client !== clientId) continue;
      s += o.type === "credit" ? o.montant : -o.montant;
    }
    return s;
  }

  function historique(etat, clientId) {
    return etat.operations
      .filter((o) => o.client === clientId)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }

  function derniereOperation(etat, clientId) {
    return historique(etat, clientId)[0] || null;
  }

  // Liste des clients avec solde, triée : les plus gros débiteurs d'abord.
  function tableau(etat, recherche) {
    const q = (recherche || "").trim().toLowerCase();
    return etat.clients
      .filter((c) => !q || c.nom.toLowerCase().includes(q) || c.telephone.includes(q))
      .map((c) => ({ client: c, solde: solde(etat, c.id), derniere: derniereOperation(etat, c.id) }))
      .sort((a, b) => b.solde - a.solde || a.client.nom.localeCompare(b.client.nom, "fr"));
  }

  function resume(etat) {
    let total = 0;
    let debiteurs = 0;
    for (const c of etat.clients) {
      const s = solde(etat, c.id);
      if (s > 0) { total += s; debiteurs++; }
    }
    return { total, debiteurs, clients: etat.clients.length };
  }

  function joursDepuis(dateIso, maintenant) {
    const ms = (maintenant || Date.now()) - new Date(dateIso).getTime();
    return Math.max(0, Math.floor(ms / 86400000));
  }

  function messageRappel(etat, clientId) {
    const c = etat.clients.find((x) => x.id === clientId);
    if (!c) return "";
    const s = solde(etat, clientId);
    const qui = etat.boutique ? " de la part de " + etat.boutique : "";
    if (s <= 0) return "Bonjour " + c.nom + ", merci ! Votre compte est à jour" + qui + ".";
    return (
      "Bonjour " + c.nom + ", petit rappel" + qui + " : il reste " +
      formaterMontant(s, etat.devise) + " à régler. Merci et bonne journée !"
    );
  }

  // Numéro → format international sans "+" pour wa.me ; null si inutilisable.
  function numeroWhatsApp(telephone) {
    let n = (telephone || "").replace(/[^\d+]/g, "");
    if (n.startsWith("+")) n = n.slice(1);
    else if (n.startsWith("00")) n = n.slice(2);
    else return null; // sans indicatif pays, wa.me ne sait pas à qui écrire
    return n.length >= 8 ? n : null;
  }

  function lienWhatsApp(etat, clientId) {
    const c = etat.clients.find((x) => x.id === clientId);
    const msg = encodeURIComponent(messageRappel(etat, clientId));
    const num = c && numeroWhatsApp(c.telephone);
    return num ? "https://wa.me/" + num + "?text=" + msg : "https://wa.me/?text=" + msg;
  }

  function lienSms(etat, clientId) {
    const c = etat.clients.find((x) => x.id === clientId);
    const num = c ? c.telephone.replace(/[^\d+]/g, "") : "";
    return "sms:" + num + "?body=" + encodeURIComponent(messageRappel(etat, clientId));
  }

  // Vérifie et normalise un fichier de sauvegarde importé.
  function validerSauvegarde(obj) {
    if (!obj || typeof obj !== "object" || !Array.isArray(obj.clients) || !Array.isArray(obj.operations))
      throw new Error("Ce fichier n'est pas une sauvegarde Ardoise.");
    const ids = new Set();
    for (const c of obj.clients) {
      if (!c || typeof c.id !== "string" || typeof c.nom !== "string") throw new Error("Client mal formé dans la sauvegarde.");
      ids.add(c.id);
      if (typeof c.telephone !== "string") c.telephone = "";
    }
    for (const o of obj.operations) {
      if (!o || !ids.has(o.client) || (o.type !== "credit" && o.type !== "paiement") ||
          !Number.isInteger(o.montant) || o.montant <= 0 || typeof o.date !== "string")
        throw new Error("Opération mal formée dans la sauvegarde.");
      if (typeof o.note !== "string") o.note = "";
    }
    return {
      version: VERSION_DONNEES,
      devise: typeof obj.devise === "string" ? obj.devise : "FC",
      boutique: typeof obj.boutique === "string" ? obj.boutique : "",
      clients: obj.clients,
      operations: obj.operations,
    };
  }

  function exporterCsv(etat) {
    const nomDe = Object.fromEntries(etat.clients.map((c) => [c.id, c.nom]));
    const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const lignes = [["Date", "Client", "Type", "Montant", "Devise", "Note"].join(";")];
    const ops = [...etat.operations].sort((a, b) => (a.date < b.date ? -1 : 1));
    for (const o of ops) {
      lignes.push([
        o.date.slice(0, 10),
        q(nomDe[o.client] || ""),
        o.type === "credit" ? "Crédit" : "Paiement",
        (o.montant / 100).toFixed(2).replace(".", ","),
        etat.devise,
        q(o.note),
      ].join(";"));
    }
    return "﻿" + lignes.join("\r\n");
  }

  const api = {
    etatVide, lireMontant, formaterMontant, ajouterClient, modifierClient, supprimerClient,
    ajouterOperation, supprimerOperation, solde, historique, tableau, resume, joursDepuis,
    messageRappel, numeroWhatsApp, lienWhatsApp, lienSms, validerSauvegarde, exporterCsv,
  };
  racine.ArdoiseLogique = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
