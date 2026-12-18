// Ardoise — interface. Les données restent sur l'appareil (localStorage).
(function () {
  "use strict";
  const L = window.ArdoiseLogique;
  const CLE = "ardoise.v1";
  const racine = document.getElementById("app");

  let etat = charger();
  let vue = { nom: "accueil", recherche: "" };

  // ---------- installation sur le téléphone ----------
  let invitation = null; // événement « beforeinstallprompt » (Android / Chrome)
  const dejaInstallee = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const estIphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function bandeauMasque() { try { return localStorage.getItem("ardoise.bandeau") === "non"; } catch (e) { return false; } }
  function masquerBandeau() { try { localStorage.setItem("ardoise.bandeau", "non"); } catch (e) {} rendre(); }
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invitation = e; rendre(); });
  addEventListener("appinstalled", () => { invitation = null; toast("✅ Ardoise est installée sur votre téléphone."); rendre(); });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch((e) => console.warn("Service worker :", e)));
  }

  function bandeauInstallation() {
    if (dejaInstallee() || bandeauMasque()) return null;
    const fermer = el("button", { class: "icone", "aria-label": "Masquer", title: "Masquer", onclick: masquerBandeau }, "✕");
    if (invitation) {
      return el("div", { class: "bandeau" },
        el("p", null, "📲 Installez Ardoise sur votre téléphone : une icône, et ça marche sans internet."),
        el("button", { class: "bouton plein", onclick: async () => {
          invitation.prompt();
          const { outcome } = await invitation.userChoice;
          invitation = null;
          if (outcome !== "accepted") rendre();
        } }, "Installer"), fermer);
    }
    if (estIphone) {
      return el("div", { class: "bandeau" },
        el("p", null, "📲 Pour installer Ardoise : touchez ", el("strong", null, "Partager ⬆️"), " puis ", el("strong", null, "« Sur l'écran d'accueil »"), " (dans Safari)."), fermer);
    }
    return null;
  }

  function charger() {
    try {
      const brut = localStorage.getItem(CLE);
      if (brut) return L.validerSauvegarde(JSON.parse(brut));
    } catch (e) { console.warn("Lecture impossible :", e); }
    return L.etatVide();
  }

  function enregistrer() {
    try { localStorage.setItem(CLE, JSON.stringify(etat)); }
    catch (e) { toast("⚠️ Enregistrement impossible sur cet appareil. Exportez une sauvegarde."); }
  }

  // ---------- utilitaires DOM ----------
  function el(tag, attrs, ...enfants) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "class") n.className = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const e of enfants.flat()) if (e != null && e !== false) n.append(e);
    return n;
  }
  const fmt = (c) => L.formaterMontant(c, etat.devise);
  const initiales = (nom) => nom.split(/\s+/).slice(0, 2).map((m) => m[0] || "").join("").toUpperCase();
  function dateCourte(iso) {
    return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  }
  function ilYa(iso) {
    const j = L.joursDepuis(iso);
    return j === 0 ? "aujourd'hui" : j === 1 ? "hier" : "il y a " + j + " j";
  }
  function toast(txt) {
    const t = el("div", { class: "toast", role: "status" }, txt);
    document.body.append(t);
    setTimeout(() => t.remove(), 2600);
  }

  function feuille(titre, contenu, { valider, libelle = "Enregistrer", danger } = {}) {
    const erreur = el("div", { class: "erreur", "aria-live": "polite" });
    const fermer = () => { fond.remove(); document.removeEventListener("keydown", echap); };
    const echap = (e) => { if (e.key === "Escape") fermer(); };
    const form = el("form", {
      class: "feuille", role: "dialog", "aria-modal": "true", "aria-label": titre,
      onsubmit: (e) => {
        e.preventDefault();
        try { if (valider) valider(); fermer(); }
        catch (err) { erreur.textContent = err.message; }
      },
    },
      el("h2", null, titre), contenu, erreur,
      el("div", { class: "pied" },
        el("button", { type: "button", class: "bouton", onclick: fermer }, "Annuler"),
        valider && el("button", { type: "submit", class: "bouton " + (danger ? "danger" : "plein") }, libelle)),
    );
    const fond = el("div", { class: "feuille-fond", onclick: (e) => { if (e.target === fond) fermer(); } }, form);
    document.body.append(fond);
    document.addEventListener("keydown", echap);
    const premier = form.querySelector("input, select");
    if (premier) setTimeout(() => premier.focus(), 30);
  }

  // ---------- vues ----------
  function rendre() {
    racine.replaceChildren(vue.nom === "client" ? vueClient(vue.id) : vueAccueil());
  }

  function vueAccueil() {
    const r = L.resume(etat);
    const lignes = L.tableau(etat, vue.recherche);
    const liste = el("ul", { class: "liste" },
      lignes.map(({ client, solde, derniere }) =>
        el("li", null, el("button", { class: "ligne", onclick: () => { vue = { nom: "client", id: client.id, recherche: vue.recherche }; rendre(); scrollTo(0, 0); } },
          el("span", { class: "avatar", "aria-hidden": "true" }, initiales(client.nom)),
          el("span", { class: "info" },
            el("div", { class: "nom" }, client.nom),
            el("div", { class: "sous" }, derniere ? "Dernière opération " + ilYa(derniere.date) : "Aucune opération")),
          el("span", { class: "montant " + (solde > 0 ? "doit" : "ajour") }, solde > 0 ? fmt(solde) : solde < 0 ? "Avance " + fmt(-solde) : "À jour")))));

    const recherche = el("input", {
      class: "champ-recherche", type: "search", placeholder: "Rechercher un client…", value: vue.recherche,
      "aria-label": "Rechercher un client",
      oninput: (e) => {
        vue.recherche = e.target.value;
        const pos = e.target.selectionStart;
        rendre();
        const champ = racine.querySelector(".champ-recherche");
        champ.focus(); champ.setSelectionRange(pos, pos);
      },
    });

    return el("div", null,
      el("header", null,
        el("h1", null, etat.boutique || "Ardoise"),
        el("button", { class: "icone", title: "Réglages et sauvegarde", "aria-label": "Réglages et sauvegarde", onclick: reglages }, "⚙️")),
      el("section", { class: "resume", "aria-label": "Résumé" },
        el("div", { class: "lib" }, "Total à recevoir"),
        el("div", { class: "gros" }, fmt(r.total)),
        el("div", { class: "lib" }, r.debiteurs + " client" + (r.debiteurs > 1 ? "s" : "") + " doi" + (r.debiteurs > 1 ? "vent" : "t") + " de l'argent · " + r.clients + " au total")),
      bandeauInstallation(),
      etat.clients.length > 3 && recherche,
      etat.clients.length === 0
        ? el("div", { class: "vide" }, el("p", null, "📒 Votre carnet est vide."), el("p", null, "Ajoutez un premier client avec le bouton en bas."))
        : lignes.length === 0 ? el("div", { class: "vide" }, "Aucun client ne correspond.") : liste,
      el("button", { class: "fab", onclick: () => formClient() }, "+ Nouveau client"));
  }

  function vueClient(id) {
    const c = etat.clients.find((x) => x.id === id);
    if (!c) { vue = { nom: "accueil", recherche: "" }; return vueAccueil(); }
    const s = L.solde(etat, id);
    const histo = L.historique(etat, id);
    const retour = () => { vue = { nom: "accueil", recherche: vue.recherche }; rendre(); };

    return el("div", null,
      el("header", null,
        el("button", { class: "icone", "aria-label": "Retour", onclick: retour }, "←"),
        el("h1", null, c.nom),
        el("button", { class: "icone", "aria-label": "Modifier le client", title: "Modifier", onclick: () => formClient(c) }, "✏️")),
      el("section", { class: "bloc solde-client" },
        el("div", { class: "sous" }, s > 0 ? "Doit encore" : s < 0 ? "A payé en avance" : "Compte à jour"),
        el("div", { class: "gros " + (s > 0 ? "doit" : "ajour") }, fmt(Math.abs(s))),
        c.telephone && el("div", { class: "note-bas" }, "📞 " + c.telephone),
        el("div", { class: "actions" },
          el("button", { class: "bouton credit", onclick: () => formOperation(c, "credit") }, "＋ Il prend à crédit"),
          el("button", { class: "bouton paiement", onclick: () => formOperation(c, "paiement") }, "✓ Il rembourse"))),
      s > 0 && el("section", { class: "bloc" },
        el("h2", null, "Envoyer un rappel"),
        el("div", { class: "actions" },
          el("a", { class: "bouton lien paiement", href: L.lienWhatsApp(etat, id), target: "_blank", rel: "noopener" }, "WhatsApp"),
          el("a", { class: "bouton lien", href: L.lienSms(etat, id) }, "SMS")),
        !L.numeroWhatsApp(c.telephone) && el("div", { class: "note-bas" },
          c.telephone ? "Astuce : écrivez le numéro avec l'indicatif (ex. +243…) pour que WhatsApp ouvre directement la bonne conversation."
                      : "Ajoutez un numéro (✏️) pour envoyer le rappel directement au client.")),
      el("section", { class: "bloc" },
        el("h2", null, "Historique"),
        histo.length === 0 ? el("div", { class: "sous" }, "Aucune opération pour l'instant.") :
        el("ul", { class: "histo" }, histo.map((o) =>
          el("li", null,
            el("span", { class: "info" },
              el("div", null, o.type === "credit" ? "Crédit" : "Remboursement", o.note ? " — " + o.note : ""),
              el("div", { class: "sous" }, dateCourte(o.date))),
            el("span", { class: "montant " + (o.type === "credit" ? "doit" : "ajour") }, (o.type === "credit" ? "+" : "−") + fmt(o.montant)),
            el("button", { class: "suppr", "aria-label": "Supprimer cette opération", title: "Supprimer", onclick: () => confirmerSuppressionOp(o) }, "🗑"))))));
  }

  // ---------- formulaires ----------
  function formClient(existant) {
    const nom = el("input", { required: true, autocomplete: "off", value: existant ? existant.nom : "", placeholder: "Ex. Maman Ange" });
    const tel = el("input", { type: "tel", value: existant ? existant.telephone : "", placeholder: "+243 81 234 5678" });
    const contenu = el("div", null, el("label", null, "Nom du client"), nom, el("label", null, "Téléphone (facultatif)"), tel,
      existant && el("button", { type: "button", class: "bouton danger", style: "margin-top:16px;width:100%",
        onclick: () => { document.querySelector(".feuille-fond").remove(); confirmerSuppressionClient(existant); } }, "Supprimer ce client"));
    feuille(existant ? "Modifier le client" : "Nouveau client", contenu, {
      valider: () => {
        if (existant) L.modifierClient(etat, existant.id, nom.value, tel.value);
        else { const c = L.ajouterClient(etat, nom.value, tel.value); vue = { nom: "client", id: c.id, recherche: "" }; }
        enregistrer(); rendre();
      },
    });
  }

  function formOperation(client, type) {
    const montant = el("input", { inputmode: "decimal", required: true, autocomplete: "off", placeholder: "0" });
    const note = el("input", { autocomplete: "off", placeholder: type === "credit" ? "Ex. 2 sacs de riz" : "Ex. Payé en espèces" });
    const aujourdhui = new Date().toISOString().slice(0, 10);
    const date = el("input", { type: "date", value: aujourdhui, max: aujourdhui });
    const s = L.solde(etat, client.id);
    const rapides = type === "paiement" && s > 0 &&
      el("div", { class: "rapides" }, el("button", { type: "button", onclick: () => { montant.value = (s / 100).toString().replace(".", ","); } }, "Tout rembourser : " + fmt(s)));
    feuille((type === "credit" ? "Crédit pour " : "Remboursement de ") + client.nom,
      el("div", null, el("label", null, "Montant (" + etat.devise + ")"), montant, rapides,
        el("label", null, "Note (facultatif)"), note, el("label", null, "Date"), date), {
        valider: () => {
          const d = date.value && date.value !== aujourdhui ? new Date(date.value + "T12:00:00").toISOString() : undefined;
          const op = L.ajouterOperation(etat, client.id, type, montant.value, note.value, d);
          enregistrer(); rendre();
          toast((type === "credit" ? "Crédit de " : "Remboursement de ") + fmt(op.montant) + " noté.");
        },
      });
  }

  function confirmerSuppressionOp(o) {
    feuille("Supprimer cette opération ?", el("p", null, (o.type === "credit" ? "Crédit" : "Remboursement") + " de " + fmt(o.montant) + " du " + dateCourte(o.date) + "."), {
      libelle: "Supprimer", danger: true,
      valider: () => { L.supprimerOperation(etat, o.id); enregistrer(); rendre(); },
    });
  }

  function confirmerSuppressionClient(c) {
    feuille("Supprimer " + c.nom + " ?", el("p", null, "Le client et tout son historique seront effacés définitivement."), {
      libelle: "Supprimer", danger: true,
      valider: () => { L.supprimerClient(etat, c.id); vue = { nom: "accueil", recherche: "" }; enregistrer(); rendre(); },
    });
  }

  function telecharger(nom, contenu, type) {
    const url = URL.createObjectURL(new Blob([contenu], { type }));
    const a = el("a", { href: url, download: nom });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function reglages() {
    const boutique = el("input", { value: etat.boutique, placeholder: "Ex. Boutique Chez Ange" });
    const devises = ["FC", "FCFA", "$", "€", "GNF", "MAD", "DA", "DT", "HTG"];
    if (!devises.includes(etat.devise)) devises.unshift(etat.devise);
    const devise = el("select", null, devises.map((d) => el("option", { value: d, selected: d === etat.devise }, d)));
    const jour = new Date().toISOString().slice(0, 10);
    const fichier = el("input", { type: "file", accept: "application/json,.json", style: "display:none",
      onchange: async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try {
          const neuf = L.validerSauvegarde(JSON.parse(await f.text()));
          if (!confirm("Remplacer le carnet actuel par cette sauvegarde (" + neuf.clients.length + " clients) ?")) return;
          etat = neuf; enregistrer(); document.querySelector(".feuille-fond").remove();
          vue = { nom: "accueil", recherche: "" }; rendre(); toast("Sauvegarde restaurée.");
        } catch (err) { toast("❌ " + (err instanceof SyntaxError ? "Fichier illisible." : err.message)); }
      } });
    const contenu = el("div", null,
      el("label", null, "Nom de la boutique (apparaît dans les rappels)"), boutique,
      el("label", null, "Monnaie"), devise,
      el("h2", { style: "margin-top:20px" }, "Sauvegarde"),
      el("p", { class: "note-bas" }, "Vos données restent uniquement sur ce téléphone. Exportez une sauvegarde régulièrement (ex. chaque semaine) et gardez-la ailleurs."),
      el("div", { class: "actions" },
        el("button", { type: "button", class: "bouton", onclick: () => telecharger("ardoise-" + jour + ".json", JSON.stringify(etat, null, 1), "application/json") }, "⬇ Exporter"),
        el("button", { type: "button", class: "bouton", onclick: () => fichier.click() }, "⬆ Restaurer")),
      el("button", { type: "button", class: "bouton", style: "width:100%;margin-top:8px",
        onclick: () => telecharger("ardoise-" + jour + ".csv", L.exporterCsv(etat), "text/csv;charset=utf-8") }, "📊 Exporter pour Excel (CSV)"),
      fichier);
    feuille("Réglages", contenu, {
      valider: () => { etat.boutique = boutique.value.trim(); etat.devise = devise.value; enregistrer(); rendre(); },
    });
  }

  addEventListener("storage", (e) => { if (e.key === CLE) { etat = charger(); rendre(); } });
  rendre();
})();
