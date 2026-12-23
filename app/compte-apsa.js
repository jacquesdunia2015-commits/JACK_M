/* Compte APSA, côté navigateur : un seul compte pour le site apsasante.com et les applications (APSA Clinique, Kibo).
 * Source : comptes/compte-apsa.js. Copies identiques dans app/ et kibo/app/ (pour marcher hors ligne) :
 * après un changement, recopier ce fichier (le test tests-comptes/test.js vérifie que les copies sont identiques).
 *
 * Le mot de passe ne quitte jamais l'appareil : on en tire une « preuve » (PBKDF2-SHA-256, 100 000 tours, sel du compte),
 * seule envoyée au serveur. Les textes sont en français ; une application peut donner sa fonction de traduction
 * dans CompteAPSA.T (clé = texte français).
 *
 * Inscription hors ligne : les coordonnées et la preuve attendent sur l'appareil, puis partent dès que la connexion revient. */
(function () {
  "use strict";
  var ITER = 100000, CLE_ATTENTE = "apsa.compte.attente";
  var enc = new TextEncoder();
  function b64u(b) { var s = "", u = new Uint8Array(b); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  /* Indicatifs : Afrique centrale et de l'Est d'abord, puis le reste de l'Afrique, puis le monde. [indicatif, pays, code ISO] */
  var INDICATIFS = [
    ["243", "RD Congo", "CD"], ["250", "Rwanda", "RW"], ["257", "Burundi", "BI"], ["256", "Ouganda", "UG"], ["255", "Tanzanie", "TZ"], ["254", "Kenya", "KE"],
    ["242", "Congo-Brazzaville", "CG"], ["241", "Gabon", "GA"], ["240", "Guinée équatoriale", "GQ"], ["237", "Cameroun", "CM"], ["236", "Centrafrique", "CF"],
    ["235", "Tchad", "TD"], ["244", "Angola", "AO"], ["260", "Zambie", "ZM"], ["211", "Soudan du Sud", "SS"],
    ["213", "Algérie", "DZ"], ["229", "Bénin", "BJ"], ["267", "Botswana", "BW"], ["226", "Burkina Faso", "BF"], ["238", "Cap-Vert", "CV"], ["269", "Comores", "KM"],
    ["225", "Côte d’Ivoire", "CI"], ["253", "Djibouti", "DJ"], ["20", "Égypte", "EG"], ["291", "Érythrée", "ER"], ["268", "Eswatini", "SZ"], ["251", "Éthiopie", "ET"],
    ["220", "Gambie", "GM"], ["233", "Ghana", "GH"], ["224", "Guinée", "GN"], ["245", "Guinée-Bissau", "GW"], ["266", "Lesotho", "LS"], ["231", "Liberia", "LR"],
    ["218", "Libye", "LY"], ["261", "Madagascar", "MG"], ["265", "Malawi", "MW"], ["223", "Mali", "ML"], ["212", "Maroc", "MA"], ["230", "Maurice", "MU"],
    ["222", "Mauritanie", "MR"], ["258", "Mozambique", "MZ"], ["264", "Namibie", "NA"], ["227", "Niger", "NE"], ["234", "Nigeria", "NG"], ["262", "La Réunion, Mayotte", "RE"],
    ["239", "Sao Tomé-et-Principe", "ST"], ["221", "Sénégal", "SN"], ["248", "Seychelles", "SC"], ["232", "Sierra Leone", "SL"], ["252", "Somalie", "SO"],
    ["27", "Afrique du Sud", "ZA"], ["249", "Soudan", "SD"], ["228", "Togo", "TG"], ["216", "Tunisie", "TN"], ["263", "Zimbabwe", "ZW"],
    ["33", "France", "FR"], ["32", "Belgique", "BE"], ["41", "Suisse", "CH"], ["352", "Luxembourg", "LU"], ["49", "Allemagne", "DE"], ["44", "Royaume-Uni", "GB"],
    ["31", "Pays-Bas", "NL"], ["34", "Espagne", "ES"], ["351", "Portugal", "PT"], ["39", "Italie", "IT"], ["46", "Suède", "SE"], ["47", "Norvège", "NO"], ["45", "Danemark", "DK"],
    ["48", "Pologne", "PL"], ["7", "Russie", "RU"], ["90", "Turquie", "TR"], ["1", "États-Unis, Canada", "US"], ["52", "Mexique", "MX"], ["55", "Brésil", "BR"],
    ["509", "Haïti", "HT"], ["971", "Émirats arabes unis", "AE"], ["966", "Arabie saoudite", "SA"], ["972", "Israël", "IL"], ["961", "Liban", "LB"], ["91", "Inde", "IN"],
    ["86", "Chine", "CN"], ["81", "Japon", "JP"], ["82", "Corée du Sud", "KR"], ["62", "Indonésie", "ID"], ["63", "Philippines", "PH"], ["61", "Australie", "AU"]
  ];
  var C = {
    T: function (t) { return t; },
    INDICATIFS: INDICATIFS,
    COURRIEL: /^[^\s@<>"(),;:]{1,64}@[^\s@<>"(),;:]+\.[A-Za-z]{2,}$/,
    /* Adresse du service : le domaine de l'APSA (ou l'ancienne adresse workers.dev), toujours à la racine du site */
    base: function () {
      if (C.adresse) return C.adresse;
      var h = location.hostname;
      if (location.protocol === "https:" && (/(^|\.)apsasante\.com$/.test(h) || /\.workers\.dev$/.test(h))) return location.origin + "/api/compte/";
      if (/^(localhost|127\.0\.0\.1)$/.test(h)) return location.origin + "/api/compte/";
      return null;
    },
    mdpOk: function (m) {
      m = String(m || "");
      if (Array.from(m).length < 8) return "Le mot de passe doit contenir au moins 8 caractères.";
      if (!/\d/.test(m)) return "Le mot de passe doit contenir au moins un chiffre.";
      return "";
    },
    telephoneComplet: function (ind, num) {
      var i = String(ind || "").replace(/\D/g, ""), n = String(num || "").replace(/\D/g, "").replace(/^0+/, "");
      if (!/^\d{1,4}$/.test(i) || n.length < 6 || n.length > 12) return "";
      if (i === "243" && n.length !== 9) return "";
      var t = i + n; return t.length >= 8 && t.length <= 15 ? "+" + t : "";
    },
    /* d : {prenom, nom, courriel, indicatif, telephone, mdp, mdp2, consentement} ; renvoie "" ou le message d'erreur (en français) */
    valider: function (d, o) {
      o = o || {};
      if (!String(d.prenom || "").trim() || !String(d.nom || "").trim()) return "Indiquez votre prénom et votre nom.";
      if (String(d.courriel || "").trim() && !C.COURRIEL.test(String(d.courriel).trim())) return "Cette adresse e-mail n’est pas valide.";
      if (!d.indicatif) return "Choisissez l’indicatif de votre pays.";
      if (!C.telephoneComplet(d.indicatif, d.telephone)) return String(d.indicatif) === "243" ? "Le numéro de RD Congo a 9 chiffres après le 0, par exemple 999 870 833." : "Indiquez votre numéro de téléphone et l’indicatif de votre pays.";
      if (!o.sansMdp) { var e = C.mdpOk(d.mdp); if (e) return e; if (d.mdp !== d.mdp2) return "Les deux mots de passe ne sont pas identiques."; }
      if (!d.consentement) return "Cochez la case « J’accepte que l’APSA garde mes coordonnées ».";
      return "";
    },
    nouveauSel: function () { return b64u(crypto.getRandomValues(new Uint8Array(16))); },
    deriver: function (mdp, sel) {
      return crypto.subtle.importKey("raw", enc.encode(String(mdp)), "PBKDF2", false, ["deriveBits"]).then(function (k) {
        return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode("apsa-compte|" + sel), iterations: ITER }, k, 256);
      }).then(b64u);
    },
    /* Appel du service. Erreur levée : { message, statut, horsLigne, existe } */
    appel: function (quoi, corps, o) {
      var b = C.base();
      if (!b) { var x = new Error("Service des comptes non disponible ici."); x.horsLigne = true; return Promise.reject(x); }
      o = o || {};
      var h = { "Content-Type": "application/json" }; if (o.jeton) h.Authorization = "Bearer " + o.jeton;
      return fetch(b + quoi, { method: o.methode || (corps ? "POST" : "GET"), headers: h, body: corps ? JSON.stringify(corps) : undefined, cache: "no-store" })
        .catch(function () { var x = new Error(C.T("Pas de connexion internet. Réessayez quand l’appareil est connecté.")); x.horsLigne = true; throw x; })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (!r.ok) { var x = new Error(C.T(j.erreur || "Le service a rencontré un problème. Réessayez plus tard.")); x.statut = r.status; x.existe = !!j.existe; throw x; }
            return j;
          });
        });
    },
    /* Prépare l'envoi (sel + preuve) sans rien envoyer */
    preparer: function (d, app) {
      var sel = C.nouveauSel();
      return C.deriver(d.mdp, sel).then(function (p) {
        return { app: app, prenom: String(d.prenom).trim(), nom: String(d.nom).trim(), courriel: String(d.courriel || "").trim().toLowerCase(), indicatif: String(d.indicatif), telephone: String(d.telephone), sel: sel, preuve: p, consentement: true, t0: d.t0 || 0 };
      });
    },
    inscrire: function (d, app, o) { return C.preparer(d, app).then(function (x) { if (o && o.session) x.session = true; return C.appel("inscription", x); }); },
    connecter: function (identifiant, mdp, app, o) {
      return C.appel("sel", { identifiant: identifiant }).then(function (j) { return C.deriver(mdp, j.sel); })
        .then(function (p) { return C.appel("connexion", { identifiant: identifiant, preuve: p, app: app, session: !!(o && o.session) }); });
    },
    changerMdp: function (identifiant, ancien, nouveau) {
      var sel = C.nouveauSel();
      return C.appel("sel", { identifiant: identifiant }).then(function (j) { return Promise.all([C.deriver(ancien, j.sel), C.deriver(nouveau, sel)]); })
        .then(function (p) { return C.appel("mdp", { identifiant: identifiant, preuve: p[0], sel: sel, nouvellePreuve: p[1] }); });
    },
    oublie: function (identifiant) { return C.appel("oubli", { identifiant: identifiant }); },
    reinitialiser: function (jeton, mdp) { var sel = C.nouveauSel(); return C.deriver(mdp, sel).then(function (p) { return C.appel("reinit", { jeton: jeton, sel: sel, preuve: p }); }); },

    /* File d'attente des inscriptions faites sans internet */
    attente: function () { try { return JSON.parse(localStorage.getItem(CLE_ATTENTE) || "[]"); } catch (e) { return []; } },
    mettreEnAttente: function (x) { var L = C.attente().filter(function (y) { return y.telephone !== x.telephone || y.app !== x.app; }); L.push(x); try { localStorage.setItem(CLE_ATTENTE, JSON.stringify(L)); } catch (e) { } },
    envoyerAttente: function () {
      var L = C.attente(); if (!L.length || !C.base() || (navigator.onLine === false)) return Promise.resolve(0);
      var reste = [], faits = 0;
      return L.reduce(function (p, x) {
        return p.then(function () {
          return C.appel("inscription", x).then(function () { faits++; }, function (e) { if (e.horsLigne || (e.statut >= 500) || e.statut === 429) reste.push(x); else faits++; });
        });
      }, Promise.resolve()).then(function () { try { if (reste.length) localStorage.setItem(CLE_ATTENTE, JSON.stringify(reste)); else localStorage.removeItem(CLE_ATTENTE); } catch (e) { } return faits; });
    },

    /* Champs du formulaire d'inscription. o : { mdp: true|false, indicatif: "243" (indicatif choisi d'avance ; "" = la personne choisit) }.
       La langue du téléphone ne dit pas le pays (beaucoup de téléphones de RDC sont réglés en fr-FR) : on ne devine pas. */
    champs: function (o) {
      o = o || {}; var T = C.T, ind = o.indicatif == null ? "243" : String(o.indicatif);
      var opts = (ind ? "" : '<option value="" selected>' + esc(T("Indicatif du pays")) + "</option>") + INDICATIFS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === ind ? " selected" : "") + ">+" + x[0] + " " + esc(T(x[1])) + "</option>"; }).join("");
      return '<div class="cpt-champs">' +
        '<div class="cpt-2"><label><span>' + esc(T("Prénom")) + ' *</span><input name="prenom" required autocomplete="given-name" maxlength="80"></label>' +
        '<label><span>' + esc(T("Nom")) + ' *</span><input name="nom" required autocomplete="family-name" maxlength="80"></label></div>' +
        '<label><span>' + esc(T("Numéro de téléphone")) + ' *</span><span class="cpt-tel"><select name="indicatif" aria-label="' + esc(T("Indicatif du pays")) + '" class="notr">' + opts + '</select>' +
        '<input name="telephone" type="tel" inputmode="tel" required autocomplete="tel-national" placeholder="' + esc(T("ex. 999 870 833")) + '" maxlength="20"></span></label>' +
        '<label><span>' + esc(T("Adresse e-mail")) + ' <small>(' + esc(T("recommandée : pour recevoir un lien si vous oubliez votre mot de passe")) + ')</small></span><input name="courriel" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="140"></label>' +
        (o.mdp === false ? "" :
          '<div class="cpt-2"><label><span>' + esc(T("Mot de passe")) + ' *</span><input name="mdp" type="password" required autocomplete="new-password" minlength="8"></label>' +
          '<label><span>' + esc(T("Confirmer le mot de passe")) + ' *</span><input name="mdp2" type="password" required autocomplete="new-password" minlength="8"></label></div>' +
          '<p class="cpt-aide">' + esc(T("Au moins 8 caractères, dont au moins un chiffre.")) + '</p>') +
        '<label class="cpt-case"><input type="checkbox" name="consentement" value="1" required> <span>' + esc(T("J’accepte que l’APSA garde mes coordonnées (nom, téléphone, e-mail) pour gérer mon compte et me contacter au sujet de ses applications.")) + ' *</span></label>' +
        '<input name="site" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
        '</div>';
    },
    lireChamps: function (form) {
      var f = new FormData(form), g = function (k) { return String(f.get(k) || ""); };
      return { prenom: g("prenom").trim(), nom: g("nom").trim(), courriel: g("courriel").trim(), indicatif: g("indicatif"), telephone: g("telephone").trim(), mdp: g("mdp"), mdp2: g("mdp2"), consentement: !!f.get("consentement"), site: g("site") };
    },
    /* Feuille de style minimale des champs (chaque page garde son propre style pour le reste) */
    style: ".cpt-champs{display:grid;gap:10px}.cpt-champs label{display:grid;gap:4px}.cpt-champs small{font-weight:400;opacity:.8}.cpt-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
      ".cpt-tel{display:flex;gap:6px}.cpt-tel select{flex:0 0 auto;max-width:46%}.cpt-tel input{flex:1;min-width:0}.cpt-case{display:flex!important;grid-template-columns:none;align-items:flex-start;gap:8px}" +
      ".cpt-case input{margin-top:3px;flex:0 0 auto;width:auto}.cpt-aide{margin:-4px 0 0;font-size:.85em;opacity:.8}@media(max-width:520px){.cpt-2{grid-template-columns:1fr}}"
  };
  window.CompteAPSA = C;
  /* Inscriptions en attente : envoyées au démarrage et dès que la connexion revient */
  if (typeof window.addEventListener === "function") {
    window.addEventListener("online", function () { C.envoyerAttente(); });
    setTimeout(function () { C.envoyerAttente(); }, 4000);
  }
})();
