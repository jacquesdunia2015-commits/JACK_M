/* LaboPrép, application APSA. Fonctionne sans serveur et hors ligne ; les progrès restent sur l'appareil. */
(function () {
  "use strict";
  const C = window.LP_CONFIG || {};
  /* Les questions ne sont pas dans le code de la page : le serveur APSA les envoie seulement à un code
     d'essai ou d'abonnement valable. Elles sont ensuite gardées sur l'appareil pour marcher hors ligne. */
  let Q = [], QI = {};
  const poserQ = l => { Q = Array.isArray(l) ? l : []; QI = {}; Q.forEach(q => QI[q.id] = q); };
  try { poserQ(JSON.parse(localStorage.getItem("laboprep-q") || "[]")); } catch (e) { poserQ([]); }
  const API = String(C.api || "../api/");
  const JOUR = 86400000;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- Matières ---------------- */
  const MAT = {
    HEM: { fr: "Hématologie", en: "Hematology" },
    COA: { fr: "Hémostase", en: "Hemostasis" },
    CHI: { fr: "Biochimie clinique", en: "Clinical chemistry" },
    URI: { fr: "Urines et liquides biologiques", en: "Urinalysis and body fluids" },
    MIC: { fr: "Microbiologie", en: "Microbiology" },
    PAR: { fr: "Parasitologie et mycologie", en: "Parasitology and mycology" },
    BB: { fr: "Transfusion et immuno-hématologie", en: "Blood bank" },
    IMM: { fr: "Immunologie et sérologie", en: "Immunology and serology" },
    OPS: { fr: "Qualité, sécurité et gestion du labo", en: "Laboratory operations" },
    MOL: { fr: "Biologie moléculaire", en: "Molecular diagnostics" },
  };

  /* ---------------- Textes ---------------- */
  const TX = {
    fr: {
      slogan: "Biologie médicale : préparation aux examens", installer: "Installer",
      m_accueil: "Accueil", m_entrainement: "S'entraîner", m_examen: "Examen blanc", m_revision: "Révision", m_progres: "Mes progrès", m_abonnement: "Abonnement", m_contact: "Contact et aide",
      nonaffilie: "LaboPrép n'est pas affiliée à l'ASCP, à l'AMT ni à aucun organisme d'examen. Questions originales écrites pour APSA.",
      bienvenue: "Réussissez votre examen de biologie médicale",
      intro: "{n} questions originales en français et en anglais, avec l'explication de chaque réponse, des examens blancs chronométrés et une révision qui revient sur vos erreurs au bon moment.",
      commencer: "Commencer ici",
      commencer_d: "Un test de départ de 12 questions, une par matière : LaboPrép repère vos points faibles et vous propose par où commencer.",
      essai: "Essai gratuit : encore {j} jour(s), toutes les fonctions ouvertes, sans carte.",
      essai_fin: "Votre essai gratuit se termine dans {j} jour(s), le {d}. Rien ne sera prélevé automatiquement : choisissez une formule si vous voulez continuer.",
      essai_fini: "Votre essai gratuit est terminé. La question du jour et vos progrès restent gratuits. Pour continuer l'entraînement, choisissez une formule.",
      abonne: "Abonnement actif jusqu'au {d}.",
      qdj: "Question du jour", serie: "Série : {n} jour(s) de suite", voir_formules: "Voir les formules",
      choisir_mat: "Choisissez les matières", toutes: "Toutes", nombre: "Nombre de questions", niveau: "Niveau",
      n_tous: "Tous", n1: "Facile", n2: "Moyen", n3: "Difficile", lancer: "Lancer",
      q_sur: "Question {i} sur {n}", valider: "Valider", suivante: "Question suivante", terminer: "Terminer",
      bonne: "Bonne réponse", mauvaise: "Mauvaise réponse. La bonne réponse est {l}.",
      signaler: "Signaler une erreur", tuteur: "Demander au tuteur IA", tuteur_att: "Le tuteur IA réfléchit…",
      tuteur_av: "Réponse de l'IA : peut contenir des erreurs, vérifiez avec votre cours.",
      resultat: "Résultat : {s} sur {n} ({p} %)", par_mat: "Par matière", refaire_err: "Revoir mes erreurs", accueil: "Retour à l'accueil",
      ex_intro: "Conditions d'examen : questions de toutes les matières, temps limité ({m} minutes pour {n} questions), aucune correction avant la fin.",
      ex_lancer: "Commencer l'examen blanc", temps: "Temps restant", ex_fin: "Temps écoulé : l'examen est terminé.",
      rev_intro: "La révision revient sur chaque question au bon moment : demain si vous vous êtes trompé, puis de plus en plus tard quand vous répondez juste.",
      rev_dues: "{n} question(s) à revoir aujourd'hui.", rev_aucune: "Aucune question à revoir aujourd'hui. Continuez l'entraînement.", rev_go: "Réviser maintenant", erreurs: "Mes erreurs ({n})",
      pr_total: "Questions répondues", pr_taux: "Réussite globale", pr_pret: "Préparation estimée", pr_pret_av: "Estimation tirée de vos réponses, pas une garantie de réussite.",
      pr_conseil: "Votre matière la plus faible : {m}. Je vous suggère de commencer par elle.", pr_vide: "Répondez à quelques questions pour voir vos progrès.",
      ab_titre: "Choisissez votre formule", ab_avant: "Le plus avantageux", ab_eco: "−{p} % par rapport au mois", ab_par_mois: "soit {p} $ par mois",
      ab_inclus: "Inclus : toutes les questions et leurs explications, examens blancs illimités, révision intelligente, statistiques, nouvelles questions chaque mois.",
      ab_honnete: "Paiement unique pour la durée choisie, sans renouvellement automatique sur le site : aucun prélèvement surprise. Remboursement complet sous 14 jours sur simple e-mail.",
      ab_payer: "Payer en ligne", ab_demander: "Demander un code par e-mail", ab_code: "J'ai un code d'activation", ab_activer: "Activer",
      ab_store: "Abonnement géré par votre boutique d'applications. Pour le résilier : réglages de la boutique, rubrique Abonnements.",
      code_ko: "Ce code n'est pas valide. Vérifiez qu'il est copié en entier, ou écrivez à APSA.", code_exp: "Ce code a expiré le {d}.", code_ok: "Abonnement activé jusqu'au {d}. Merci !",
      code_nav: "Ce navigateur ne peut pas vérifier le code. Ouvrez LaboPrép depuis son adresse https.",
      ct_titre: "Contact et aide", ct_guide: "Guide d'utilisation (PDF)", ct_ecrire: "Nous écrire", ct_nom: "Votre nom", ct_mail: "Votre e-mail", ct_msg: "Votre message",
      ct_envoyer: "Envoyer par e-mail à contact@apsasante.com", ct_install: "Installer LaboPrép",
      ct_ios: "Sur iPhone ou iPad : Safari, bouton Partager, puis « Sur l'écran d'accueil ».",
      ct_android: "Sur Android ou ordinateur : bouton « Installer » en haut, ou menu du navigateur, « Installer l'application ».",
      ct_donnees: "Vos réponses et vos progrès restent sur cet appareil. LaboPrép n'envoie rien à un serveur, sauf le message que vous choisissez d'écrire au tuteur IA ou à APSA.",
      bloque: "Cette fonction fait partie de l'abonnement. Votre essai gratuit est terminé.",
      diag_titre: "Test de départ", diag_fin: "Voici vos points de départ. Je vous suggère de commencer l'entraînement par : {m}.",
      en_validation: "Les questions sont en cours de validation par un professionnel de laboratoire. Merci de signaler toute erreur.",
      chargement: "Ouverture de votre essai gratuit…", hors_ligne: "Le serveur APSA ne répond pas. Vérifiez votre connexion internet et réessayez.",
      sec: "s", min: "min", lettre: "ABCD",
    },
    en: {
      slogan: "Medical laboratory science exam prep", installer: "Install",
      m_accueil: "Home", m_entrainement: "Practice", m_examen: "Mock exam", m_revision: "Review", m_progres: "My progress", m_abonnement: "Subscription", m_contact: "Contact & help",
      nonaffilie: "LaboPrép is not affiliated with ASCP, AMT or any examination body. Original questions written for APSA.",
      bienvenue: "Pass your medical laboratory science exam",
      intro: "{n} original questions in English and French, with an explanation for every answer, timed mock exams and a review that brings back your mistakes at the right time.",
      commencer: "Start here",
      commencer_d: "A 12-question starting test, one per subject: LaboPrép finds your weak areas and shows you where to begin.",
      essai: "Free trial: {j} day(s) left, every feature open, no card needed.",
      essai_fin: "Your free trial ends in {j} day(s), on {d}. Nothing will be charged automatically: pick a plan if you want to continue.",
      essai_fini: "Your free trial has ended. The question of the day and your progress stay free. To keep practising, pick a plan.",
      abonne: "Subscription active until {d}.",
      qdj: "Question of the day", serie: "Streak: {n} day(s) in a row", voir_formules: "See plans",
      choisir_mat: "Choose subjects", toutes: "All", nombre: "Number of questions", niveau: "Level",
      n_tous: "All", n1: "Easy", n2: "Medium", n3: "Hard", lancer: "Start",
      q_sur: "Question {i} of {n}", valider: "Submit", suivante: "Next question", terminer: "Finish",
      bonne: "Correct", mauvaise: "Incorrect. The correct answer is {l}.",
      signaler: "Report an error", tuteur: "Ask the AI tutor", tuteur_att: "The AI tutor is thinking…",
      tuteur_av: "AI answer: it may contain mistakes, check with your course.",
      resultat: "Score: {s} out of {n} ({p}%)", par_mat: "By subject", refaire_err: "Review my mistakes", accueil: "Back to home",
      ex_intro: "Exam conditions: questions from every subject, limited time ({m} minutes for {n} questions), no feedback until the end.",
      ex_lancer: "Start the mock exam", temps: "Time left", ex_fin: "Time is up: the exam has ended.",
      rev_intro: "Review brings each question back at the right time: tomorrow if you got it wrong, then later and later as you answer correctly.",
      rev_dues: "{n} question(s) to review today.", rev_aucune: "Nothing to review today. Keep practising.", rev_go: "Review now", erreurs: "My mistakes ({n})",
      pr_total: "Questions answered", pr_taux: "Overall score", pr_pret: "Estimated readiness", pr_pret_av: "An estimate from your answers, not a guarantee of passing.",
      pr_conseil: "Your weakest subject: {m}. I suggest starting there.", pr_vide: "Answer a few questions to see your progress.",
      ab_titre: "Choose your plan", ab_avant: "Best value", ab_eco: "−{p}% compared with monthly", ab_par_mois: "that is ${p} per month",
      ab_inclus: "Included: every question and explanation, unlimited mock exams, smart review, statistics, new questions every month.",
      ab_honnete: "One payment for the period you choose, no automatic renewal on the website: no surprise charges. Full refund within 14 days by simple email.",
      ab_payer: "Pay online", ab_demander: "Request a code by email", ab_code: "I have an activation code", ab_activer: "Activate",
      ab_store: "Subscription managed by your app store. To cancel: store settings, Subscriptions.",
      code_ko: "This code is not valid. Check that it is copied in full, or write to APSA.", code_exp: "This code expired on {d}.", code_ok: "Subscription active until {d}. Thank you!",
      code_nav: "This browser cannot check the code. Open LaboPrép from its https address.",
      ct_titre: "Contact & help", ct_guide: "User guide (PDF)", ct_ecrire: "Write to us", ct_nom: "Your name", ct_mail: "Your email", ct_msg: "Your message",
      ct_envoyer: "Send by email to contact@apsasante.com", ct_install: "Install LaboPrép",
      ct_ios: "On iPhone or iPad: Safari, Share button, then “Add to Home Screen”.",
      ct_android: "On Android or a computer: the “Install” button at the top, or the browser menu, “Install app”.",
      ct_donnees: "Your answers and progress stay on this device. LaboPrép sends nothing to a server, except the message you choose to write to the AI tutor or to APSA.",
      bloque: "This feature is part of the subscription. Your free trial has ended.",
      diag_titre: "Starting test", diag_fin: "Here is where you start. I suggest you begin practising with: {m}.",
      en_validation: "The questions are being validated by a laboratory professional. Please report any error.",
      chargement: "Opening your free trial…", hors_ligne: "The APSA server is not answering. Check your internet connection and try again.",
      sec: "s", min: "min", lettre: "ABCD",
    },
  };

  /* ---------------- État enregistré sur l'appareil ---------------- */
  const CLE = "laboprep-v1";
  let S;
  try { S = JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (e) { S = {}; }
  S.lang = S.lang || ((navigator.language || "fr").slice(0, 2) === "fr" ? "fr" : "en");
  S.rep = S.rep || {};          // id -> {b: boîte 1..5, due: date, ok, ko}
  S.serie = S.serie || { j: "", n: 0 };
  const save = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} };
  save();

  const L = () => S.lang;
  const t = (k, v) => { let s = (TX[L()] || TX.fr)[k] || TX.fr[k] || k; if (v) Object.keys(v).forEach(x => s = s.split("{" + x + "}").join(v[x])); return s; };
  const dfmt = d => new Date(d).toLocaleDateString(L() === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const mat = d => (MAT[d] || {})[L()] || d;
  const jourCle = (d = new Date()) => d.toISOString().slice(0, 10);

  /* ---------------- Accès : essai, abonnement ---------------- */
  const store = () => window.LP_STORE || null; // posé par l'emballage Google Play ou App Store
  function acces() {
    const now = Date.now();
    const st = store();
    if (st && st.actif) return { payant: true, fin: st.fin || 0, store: true };
    if (S.codeFin && S.codeFin > now) return S.codeEssai ? { essai: true, fin: S.codeFin, jours: Math.ceil((S.codeFin - now) / JOUR) } : { payant: true, fin: S.codeFin };
    if (!S.code) return { nouveau: true };
    return { fini: true };
  }
  const ouvert = () => { const a = acces(); return a.payant || a.essai; };

  const validation = () => S.qValide === false && Q.length ? `<div class="bandeau">${esc(t("en_validation"))}</div>` : "";
  function bandeau() {
    const a = acces();
    if (a.payant) return a.fin ? `<div class="bandeau">${esc(t("abonne", { d: dfmt(a.fin) }))}</div>` : "";
    if (a.essai) {
      const alerte = a.jours <= (C.rappelAvantFinJours || 2);
      return `<div class="bandeau${alerte ? " alerte" : ""}">${esc(alerte ? t("essai_fin", { j: a.jours, d: dfmt(a.fin) }) : t("essai", { j: a.jours }))} <a href="#abonnement">${esc(t("voir_formules"))}</a></div>`;
    }
    if (a.nouveau) return "";
    return `<div class="bandeau alerte">${esc(t("essai_fini"))} <a href="#abonnement">${esc(t("voir_formules"))}</a></div>`;
  }

  /* ---------------- Révision espacée (boîtes de Leitner) ---------------- */
  const INTERVALLES = [0, 1, 3, 7, 16, 35]; // jours, selon la boîte
  function noter(id, juste) {
    const r = S.rep[id] || { b: 0, ok: 0, ko: 0 };
    if (juste) { r.ok++; r.b = Math.min(5, (r.b || 0) + 1); } else { r.ko++; r.b = 1; }
    r.due = Date.now() + INTERVALLES[r.b] * JOUR;
    r.der = juste ? 1 : 0;
    S.rep[id] = r;
    const auj = jourCle(), hier = jourCle(new Date(Date.now() - JOUR));
    if (S.serie.j !== auj) { S.serie.n = S.serie.j === hier ? S.serie.n + 1 : 1; S.serie.j = auj; }
    save();
  }
  const dues = () => Object.keys(S.rep).filter(id => QI[id] && S.rep[id].due <= Date.now());
  const erreurs = () => Object.keys(S.rep).filter(id => QI[id] && S.rep[id].der === 0);

  /* ---------------- Statistiques ---------------- */
  function stats() {
    const m = {}; let ok = 0, tot = 0;
    Object.keys(MAT).forEach(d => m[d] = { ok: 0, tot: 0 });
    Object.keys(S.rep).forEach(id => {
      const q = QI[id]; if (!q) return; const r = S.rep[id];
      m[q.d].ok += r.ok; m[q.d].tot += r.ok + r.ko; ok += r.ok; tot += r.ok + r.ko;
    });
    return { m, ok, tot };
  }
  function plusFaible() {
    const s = stats(); let best = null, v = 2;
    Object.keys(s.m).forEach(d => { const x = s.m[d]; const p = x.tot ? x.ok / x.tot : 0.5; if (p < v) { v = p; best = d; } });
    return best;
  }

  /* ---------------- Moteur de questions ---------------- */
  const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let QZ = null; // séance en cours

  function lancerSeance(ids, mode, titre) {
    if (!ids.length) return;
    QZ = { ids, i: 0, mode, titre, rep: {}, valide: false, fin: mode === "examen" ? Date.now() + ids.length * (C.secondesParQuestion || 72) * 1000 : 0 };
    location.hash = "seance"; rendre();
  }

  function vueSeance() {
    if (!QZ) { location.hash = "accueil"; return ""; }
    const id = QZ.ids[QZ.i], q = QI[id], v = q[L()] || q.fr;
    const choisi = QZ.rep[id];
    const lettres = t("lettre");
    let h = `<h1>${esc(QZ.titre)}</h1><p class="meta">${esc(t("q_sur", { i: QZ.i + 1, n: QZ.ids.length }))} · ${esc(mat(q.d))} · ${esc(t("n" + q.n))}</p>`;
    if (QZ.mode === "examen") h += `<p class="minuteur">${esc(t("temps"))} : <span id="chrono"></span></p>`;
    h += `<div class="carte"><p style="font-weight:600">${esc(v.q)}</p>`;
    v.o.forEach((o, k) => {
      let cl = "choix";
      if (QZ.valide && QZ.mode !== "examen") { if (k === q.r) cl += " ok"; else if (k === choisi) cl += " ko"; }
      else if (k === choisi) cl += " choisi";
      h += `<button class="${cl}" data-k="${k}" ${QZ.valide && QZ.mode !== "examen" ? "disabled" : ""}><span class="lettre">${lettres[k]}</span>${esc(o)}</button>`;
    });
    if (QZ.valide && QZ.mode !== "examen") {
      const juste = choisi === q.r;
      h += `<div class="explication"><strong>${esc(juste ? t("bonne") : t("mauvaise", { l: lettres[q.r] }))}</strong><br>${esc(v.e)}</div>`;
      h += `<div class="ligne-boutons">${C.tuteurApi ? `<button class="second" id="bTuteur">${esc(t("tuteur"))}</button>` : ""}<a class="bouton second" href="${mailSignal(q)}">${esc(t("signaler"))}</a></div><div id="tuteurRep"></div>`;
    }
    h += `</div><div class="ligne-boutons">`;
    const dernier = QZ.i === QZ.ids.length - 1;
    if (QZ.mode === "examen") h += `<button id="bSuite" ${choisi == null ? "disabled" : ""}>${esc(dernier ? t("terminer") : t("suivante"))}</button>`;
    else if (!QZ.valide) h += `<button id="bValider" ${choisi == null ? "disabled" : ""}>${esc(t("valider"))}</button>`;
    else h += `<button id="bSuite">${esc(dernier ? t("terminer") : t("suivante"))}</button>`;
    return h + `</div>`;
  }

  function mailSignal(q) {
    const s = encodeURIComponent(`LaboPrép : erreur possible, question ${q.id}`);
    const b = encodeURIComponent(`Question ${q.id} (${L()})\n\n${(q[L()] || q.fr).q}\n\nCe qui me semble faux / What looks wrong :\n`);
    return `mailto:${C.email}?subject=${s}&body=${b}`;
  }

  function brancherSeance() {
    document.querySelectorAll(".choix").forEach(b => b.onclick = () => { if (QZ.valide && QZ.mode !== "examen") return; QZ.rep[QZ.ids[QZ.i]] = +b.dataset.k; rendre(); });
    const bv = $("#bValider"); if (bv) bv.onclick = () => { const id = QZ.ids[QZ.i]; QZ.valide = true; noter(id, QZ.rep[id] === QI[id].r); rendre(); };
    const bs = $("#bSuite"); if (bs) bs.onclick = suite;
    const bt = $("#bTuteur"); if (bt) bt.onclick = tuteur;
    if (QZ.mode === "examen") chrono();
  }
  function suite() {
    if (QZ.mode === "examen") { const id = QZ.ids[QZ.i]; noter(id, QZ.rep[id] === QI[id].r); }
    if (QZ.i < QZ.ids.length - 1) { QZ.i++; QZ.valide = false; rendre(); } else finSeance();
  }
  let minuterie = null;
  function chrono() {
    clearInterval(minuterie);
    const tick = () => {
      const r = Math.max(0, QZ ? QZ.fin - Date.now() : 0), el = $("#chrono");
      if (el) el.textContent = Math.floor(r / 60000) + " " + t("min") + " " + String(Math.floor(r / 1000) % 60).padStart(2, "0") + " " + t("sec");
      if (QZ && r <= 0) { clearInterval(minuterie); QZ.expire = true; for (let k = QZ.i; k < QZ.ids.length; k++) { const id = QZ.ids[k]; if (QZ.rep[id] != null || k === QZ.i) noter(id, QZ.rep[id] === QI[id].r); } finSeance(); }
    };
    tick(); minuterie = setInterval(tick, 1000);
  }
  function finSeance() { clearInterval(minuterie); QZ.termine = true; location.hash = "resultat"; rendre(); }

  function vueResultat() {
    if (!QZ || !QZ.termine) { location.hash = "accueil"; return ""; }
    let s = 0; const pm = {};
    QZ.ids.forEach(id => { const q = QI[id]; pm[q.d] = pm[q.d] || { ok: 0, n: 0 }; pm[q.d].n++; if (QZ.rep[id] === q.r) { s++; pm[q.d].ok++; } });
    const p = Math.round(100 * s / QZ.ids.length);
    let h = `<h1>${esc(QZ.titre)}</h1>${QZ.expire ? `<div class="bandeau alerte">${esc(t("ex_fin"))}</div>` : ""}<div class="carte accent"><h2>${esc(t("resultat", { s, n: QZ.ids.length, p }))}</h2></div><h2>${esc(t("par_mat"))}</h2>`;
    Object.keys(pm).forEach(d => { const x = pm[d], pp = Math.round(100 * x.ok / x.n); h += `<div class="carte"><strong>${esc(mat(d))}</strong> · ${x.ok}/${x.n}<div class="barre"><i style="width:${pp}%"></i></div></div>`; });
    if (QZ.mode === "diagnostic") { const f = plusFaible(); h += `<div class="bandeau">${esc(t("diag_fin", { m: mat(f) }))}</div>`; }
    if (QZ.mode === "examen") {
      h += `<h2>${esc(L() === "fr" ? "Correction" : "Answers")}</h2>`;
      QZ.ids.forEach((id, k) => { const q = QI[id], v = q[L()] || q.fr, ok = QZ.rep[id] === q.r; h += `<div class="carte"><p class="meta">${k + 1}. ${esc(mat(q.d))} · ${ok ? "✓" : "✗"}</p><p style="font-weight:600">${esc(v.q)}</p><p><strong>${t("lettre")[q.r]}. ${esc(v.o[q.r])}</strong></p><div class="explication">${esc(v.e)}</div></div>`; });
    }
    h += `<div class="ligne-boutons">${erreurs().length ? `<button id="bErr">${esc(t("refaire_err"))}</button>` : ""}<button class="second" id="bAcc">${esc(t("accueil"))}</button></div>`;
    return h;
  }

  /* ---------------- Vues ---------------- */
  function qdjId() { if (!Q.length) return null; const n = Math.floor(Date.now() / JOUR); return Q[n % Q.length].id; }

  function vueAccueil() {
    const st = stats();
    let h = bandeau() + validation() + `<h1>${esc(t("bienvenue"))}</h1><p>${esc(t("intro", { n: Q.length || 128 }))}</p>`;
    h += `<button class="commencer" id="bCommencer">${esc(t("commencer"))} ▶</button><p class="meta">${esc(t("commencer_d"))}</p>`;
    if (S.serie.n) h += `<p><span class="etiquette">${esc(t("serie", { n: S.serie.n }))}</span></p>`;
    h += `<div class="grille">
      <div class="carte"><h3>${esc(t("m_entrainement"))}</h3><p class="meta">${esc(L() === "fr" ? "Par matière et par niveau, avec la correction tout de suite." : "By subject and level, with instant feedback.")}</p><a class="bouton" href="#entrainement">${esc(t("lancer"))}</a></div>
      <div class="carte"><h3>${esc(t("m_examen"))}</h3><p class="meta">${esc(L() === "fr" ? "Chronométré, comme le jour de l'examen." : "Timed, like exam day.")}</p><a class="bouton" href="#examen">${esc(t("lancer"))}</a></div>
      <div class="carte"><h3>${esc(t("m_revision"))}</h3><p class="meta">${esc(t("rev_dues", { n: dues().length }))}</p><a class="bouton" href="#revision">${esc(t("lancer"))}</a></div>
    </div>`;
    const q = QI[qdjId()];
    if (q) { const v = q[L()] || q.fr; h += `<div class="carte accent"><h2>${esc(t("qdj"))}</h2><p class="meta">${esc(mat(q.d))}</p><p style="font-weight:600">${esc(v.q)}</p><button id="bQdj">${esc(L() === "fr" ? "Répondre" : "Answer")}</button></div>`; }
    h += `<p id="chargeMsg" class="meta" role="status"></p>`;
    if (st.tot) h += `<p class="meta">${esc(t("pr_total"))} : ${st.tot} · ${esc(t("pr_taux"))} : ${Math.round(100 * st.ok / st.tot)} %</p>`;
    return h;
  }

  function vueEntrainement() {
    if (!ouvert()) return bloque();
    let h = bandeau() + `<h1>${esc(t("m_entrainement"))}</h1><div class="carte"><label>${esc(t("choisir_mat"))}</label><label class="case"><input type="checkbox" id="mTous" checked> ${esc(t("toutes"))}</label>`;
    Object.keys(MAT).forEach(d => { const n = Q.filter(q => q.d === d).length; h += `<label class="case"><input type="checkbox" class="mCase" value="${d}" checked> ${esc(mat(d))} <span class="meta">(${n})</span></label>`; });
    h += `<label for="nb">${esc(t("nombre"))}</label><select id="nb"><option>10</option><option selected>20</option><option>40</option></select>`;
    h += `<label for="niv">${esc(t("niveau"))}</label><select id="niv"><option value="0">${esc(t("n_tous"))}</option><option value="1">${esc(t("n1"))}</option><option value="2">${esc(t("n2"))}</option><option value="3">${esc(t("n3"))}</option></select>`;
    return h + `<div class="ligne-boutons"><button id="bLancer">${esc(t("lancer"))}</button></div></div>`;
  }

  function vueExamen() {
    if (!ouvert()) return bloque();
    const n = Math.min(50, Q.length), m = Math.round(n * (C.secondesParQuestion || 72) / 60);
    return bandeau() + `<h1>${esc(t("m_examen"))}</h1><div class="carte"><p>${esc(t("ex_intro", { m, n }))}</p><button id="bExamen">${esc(t("ex_lancer"))}</button></div>`;
  }

  function vueRevision() {
    if (!ouvert()) return bloque();
    const d = dues(), e = erreurs();
    let h = bandeau() + `<h1>${esc(t("m_revision"))}</h1><p>${esc(t("rev_intro"))}</p><div class="carte"><p><strong>${esc(d.length ? t("rev_dues", { n: d.length }) : t("rev_aucune"))}</strong></p>`;
    h += `<div class="ligne-boutons">${d.length ? `<button id="bRev">${esc(t("rev_go"))}</button>` : ""}${e.length ? `<button class="second" id="bErr">${esc(t("erreurs", { n: e.length }))}</button>` : ""}</div></div>`;
    return h;
  }

  function vueProgres() {
    const s = stats();
    if (!s.tot) return `<h1>${esc(t("m_progres"))}</h1><p>${esc(t("pr_vide"))}</p>`;
    const vus = Object.keys(S.rep).length, maitr = Object.keys(S.rep).filter(id => S.rep[id].b >= 3).length;
    const pret = Math.round(100 * (0.7 * (s.ok / s.tot) + 0.3 * (maitr / Q.length)));
    let h = `<h1>${esc(t("m_progres"))}</h1><div class="grille"><div class="carte"><div class="meta">${esc(t("pr_total"))}</div><div class="formule prix">${s.tot}</div></div><div class="carte"><div class="meta">${esc(t("pr_taux"))}</div><div class="formule prix">${Math.round(100 * s.ok / s.tot)} %</div></div><div class="carte"><div class="meta">${esc(t("pr_pret"))}</div><div class="formule prix">${pret} %</div></div></div><p class="meta">${esc(t("pr_pret_av"))} · ${vus}/${Q.length}</p>`;
    Object.keys(MAT).forEach(d => { const x = s.m[d]; const p = x.tot ? Math.round(100 * x.ok / x.tot) : 0; h += `<div class="carte"><strong>${esc(mat(d))}</strong> <span class="meta">${x.tot ? x.ok + "/" + x.tot + " · " + p + " %" : "—"}</span><div class="barre"><i style="width:${p}%"></i></div></div>`; });
    const f = plusFaible(); if (f) h += `<div class="bandeau">${esc(t("pr_conseil", { m: mat(f) }))}</div>`;
    return h;
  }

  function vueAbonnement() {
    const a = acces();
    let h = bandeau() + `<h1>${esc(t("ab_titre"))}</h1>`;
    const st = store();
    if (st) {
      let x = `<div class="grille">`;
      (st.produits || []).forEach(pr => { x += `<div class="formule${pr.id === "laboprep_annuel" ? " avant" : ""}">${pr.id === "laboprep_annuel" ? `<span class="etiquette">${esc(t("ab_avant"))}</span>` : ""}<h3>${esc(pr.titre)}</h3><div class="prix">${esc(pr.prix)}</div><div class="ligne-boutons" style="justify-content:center"><button data-achat="${esc(pr.id)}">${esc(L() === "fr" ? "S'abonner" : "Subscribe")}</button></div></div>`; });
      return h + x + `</div><p>${esc(t("ab_inclus"))}</p><div class="carte">${esc(t("ab_store"))}<div class="ligne-boutons"><button class="second" id="bGerer">${esc(L() === "fr" ? "Gérer ou résilier" : "Manage or cancel")}</button><button class="second" id="bRestaurer">${esc(L() === "fr" ? "Restaurer mes achats" : "Restore purchases")}</button></div></div>`;
    }
    const mensuel = (C.formules || []).find(f => f.mois === 1) || { prix: 12.99 };
    h += `<div class="grille">`;
    (C.formules || []).forEach(f => {
      const eco = f.mois > 1 ? Math.round(100 * (1 - f.prix / (mensuel.prix * f.mois))) : 0;
      h += `<div class="formule${f.avant ? " avant" : ""}">${f.avant ? `<span class="etiquette">${esc(t("ab_avant"))}</span>` : ""}<h3>${esc(f.nom[L()] || f.nom.fr)}</h3><div class="prix">${f.prix.toFixed(2)} $</div>${f.mois > 1 ? `<div class="meta">${esc(t("ab_par_mois", { p: (f.prix / f.mois).toFixed(2) }))}</div><div><strong>${esc(t("ab_eco", { p: eco }))}</strong></div>` : ""}
        <div class="ligne-boutons" style="justify-content:center">${C.paiementUrl ? `<a class="bouton" href="${esc(C.paiementUrl)}?formule=${esc(f.id)}" target="_blank" rel="noopener">${esc(t("ab_payer"))}</a>` : `<a class="bouton" href="${mailCode(f)}">${esc(t("ab_demander"))}</a>`}</div></div>`;
    });
    h += `</div><p>${esc(t("ab_inclus"))}</p><p><strong>${esc(t("ab_honnete"))}</strong></p>`;
    h += `<div class="carte"><label for="code">${esc(t("ab_code"))}</label><input id="code" autocomplete="off" placeholder="LP1.…"><div class="ligne-boutons"><button id="bCode">${esc(t("ab_activer"))}</button></div><p id="codeMsg" role="status"></p></div>`;
    return h;
  }
  function mailCode(f) {
    const s = encodeURIComponent(`LaboPrép : abonnement ${f.nom.fr} (${f.prix} $)`);
    const b = encodeURIComponent(L() === "fr" ? `Bonjour APSA,\n\nJe souhaite l'abonnement LaboPrép ${f.nom.fr} à ${f.prix} $. Merci de m'indiquer comment payer et de m'envoyer mon code d'activation.\n\nNom du titulaire :\n` : `Hello APSA,\n\nI would like the LaboPrép ${f.nom.en} plan at $${f.prix}. Please tell me how to pay and send me my activation code.\n\nName of the subscriber:\n`);
    return `mailto:${C.email}?subject=${s}&body=${b}`;
  }

  function vueContact() {
    const g = `guide/Guide-LaboPrep-${L()}.pdf`;
    return `<h1>${esc(t("ct_titre"))}</h1><div class="carte"><a class="bouton" href="${g}" download>${esc(t("ct_guide"))}</a></div>
      <div class="carte"><h2>${esc(t("ct_install"))}</h2><p>${esc(t("ct_android"))}</p><p>${esc(t("ct_ios"))}</p><button id="bInstaller2">${esc(t("installer"))}</button></div>
      <div class="carte"><h2>${esc(t("ct_ecrire"))}</h2><p><a href="mailto:${C.email}">${C.email}</a><br><a href="${C.site}" target="_blank" rel="noopener">${C.siteTexte}</a></p>
      <label for="cNom">${esc(t("ct_nom"))}</label><input id="cNom" autocomplete="name"><label for="cMail">${esc(t("ct_mail"))}</label><input id="cMail" type="email" autocomplete="email"><label for="cMsg">${esc(t("ct_msg"))}</label><textarea id="cMsg" rows="5"></textarea>
      <div class="ligne-boutons"><button id="bEnvoyer">${esc(t("ct_envoyer"))}</button></div></div><p class="meta">${esc(t("ct_donnees"))}</p>`;
  }

  function bloque() {
    if (acces().nouveau) return `<div class="carte accent"><p>${esc(t("commencer_d"))}</p><a class="bouton" href="#accueil">${esc(t("commencer"))}</a></div>`;
    return bandeau() + `<div class="carte accent"><p>${esc(t("bloque"))}</p><a class="bouton" href="#abonnement">${esc(t("voir_formules"))}</a></div>`;
  }

  /* ---------------- Code d'activation (signé par APSA, préfixe LP1) ---------------- */
  const b64d = x => { x = x.replace(/-/g, "+").replace(/_/g, "/"); while (x.length % 4) x += "="; return Uint8Array.from(atob(x), c => c.charCodeAt(0)); };
  async function lireCode(code) {
    code = String(code || "").replace(/\s+/g, "");
    const m = /^LP1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(code);
    if (!m) throw new Error(t("code_ko"));
    if (!(window.crypto && crypto.subtle) || !C.clePublique) throw new Error(t("code_nav"));
    let p = null;
    try {
      const k = await crypto.subtle.importKey("jwk", C.clePublique, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      if (await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, k, b64d(m[2]), new TextEncoder().encode(m[1]))) p = JSON.parse(new TextDecoder().decode(b64d(m[1])));
    } catch (e) { p = null; }
    if (!p || p.a !== "laboprep" || !/^\d{4}-\d{2}-\d{2}$/.test(p.d || "")) throw new Error(t("code_ko"));
    return { code, p, fin: new Date(p.d + "T23:59:59").getTime(), essai: !!p.e };
  }
  if (S.code) lireCode(S.code).then(r => { S.codeFin = r.fin; S.codeEssai = r.essai; save(); majQuestions(); }).catch(() => { delete S.code; delete S.codeFin; save(); rendre(); });
  else if (S.codeFin) { delete S.codeFin; save(); }

  /* ---------------- Serveur APSA : essai gratuit et questions protégées ---------------- */
  async function appel(chemin, corps) {
    const r = await fetch(API + chemin, corps ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) } : {});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erreur || t("hors_ligne"));
    return j;
  }
  async function majQuestions() {                     // recharge les questions (corrections, nouveaux lots) quand le code est valable
    if (!S.code || !(S.codeFin > Date.now()) || !navigator.onLine) return false;
    try { const j = await appel("questions", { code: S.code }); if (Array.isArray(j.questions) && j.questions.length) { poserQ(j.questions); S.qValide = j.valide !== false; save(); try { localStorage.setItem("laboprep-q", JSON.stringify(j.questions)); } catch (e) {} return true; } }
    catch (e) { const m = $("#chargeMsg"); if (m) m.textContent = e.message; }
    return false;
  }
  async function demarrerEssai() {                    // premier lancement : le serveur donne un code d'essai de 14 jours
    if (S.code) return majQuestions();
    const j = await appel("essai", {});
    const r = await lireCode(j.code);
    S.code = r.code; S.codeFin = r.fin; S.codeEssai = true; save();
    return majQuestions();
  }

  /* ---------------- Tuteur IA (si le programme APSA est branché) ---------------- */
  async function tuteur() {
    const id = QZ.ids[QZ.i], q = QI[id], v = q[L()] || q.fr, box = $("#tuteurRep");
    box.innerHTML = `<p class="meta">${esc(t("tuteur_att"))}</p>`;
    try {
      const r = await fetch(C.tuteurApi, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, langue: L(), question: v.q, options: v.o, bonne: q.r, choisie: QZ.rep[id], explication: v.e }) });
      const j = await r.json();
      box.innerHTML = `<div class="explication"><p class="meta">${esc(t("tuteur_av"))}</p>${esc(j.reponse || "").replace(/\n/g, "<br>")}</div>`;
    } catch (e) { box.innerHTML = `<p class="meta">${esc(L() === "fr" ? "Le tuteur IA n'est pas joignable pour le moment." : "The AI tutor cannot be reached right now.")}</p>`; }
  }

  /* ---------------- Installation ---------------- */
  let invite = null;
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); invite = e; $("#bInstaller").classList.remove("cache"); });
  async function installer() {
    if (invite) { invite.prompt(); await invite.userChoice; invite = null; $("#bInstaller").classList.add("cache"); }
    else alert(t("ct_ios") + "\n\n" + t("ct_android"));
  }
  $("#bInstaller").onclick = installer;
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});

  /* ---------------- Rendu ---------------- */
  const VUES = { accueil: vueAccueil, entrainement: vueEntrainement, examen: vueExamen, revision: vueRevision, progres: vueProgres, abonnement: vueAbonnement, contact: vueContact, seance: vueSeance, resultat: vueResultat };
  function rendre() {
    document.documentElement.lang = L();
    $("#bLangue").textContent = L() === "fr" ? "EN" : "FR";
    document.querySelectorAll("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
    let v = (location.hash || "#accueil").slice(1); if (!VUES[v]) v = "accueil";
    document.querySelectorAll("#menu button").forEach(b => b.setAttribute("aria-current", b.dataset.v === v ? "page" : "false"));
    $("#vue").innerHTML = VUES[v]();
    brancher(v);
  }
  function brancher(v) {
    const on = (s, f) => { const el = $(s); if (el) el.onclick = f; };
    on("#bCommencer", async () => {
      if (!Q.length) {
        const m = $("#chargeMsg"); if (m) m.textContent = t("chargement");
        try { await demarrerEssai(); } catch (e) { if (m) m.textContent = e.message; return; }
        if (!Q.length) { if (m && !m.textContent) m.textContent = t("hors_ligne"); return; }
      }
      const ids = Object.keys(MAT).map(d => melange(Q.filter(q => q.d === d && q.n <= 2))[0]).filter(Boolean); const extra = melange(Q.filter(q => !ids.includes(q) && (q.d === "HEM" || q.d === "MIC" || q.d === "CHI"))).slice(0, 12 - ids.length); lancerSeance(melange(ids.concat(extra)).map(q => q.id), "diagnostic", t("diag_titre"));
    });
    on("#bQdj", () => lancerSeance([qdjId()], "pratique", t("qdj")));
    on("#bAcc", () => { QZ = null; location.hash = "accueil"; });
    on("#bErr", () => { if (!ouvert()) { location.hash = "abonnement"; return; } lancerSeance(melange(erreurs()).slice(0, 30), "pratique", t("refaire_err")); });
    on("#bRev", () => lancerSeance(melange(dues()).slice(0, 30), "pratique", t("m_revision")));
    on("#bExamen", () => lancerSeance(melange(Q).slice(0, Math.min(50, Q.length)).map(q => q.id), "examen", t("m_examen")));
    on("#bInstaller2", installer);
    if (v === "entrainement" && $("#mTous")) {
      const tous = $("#mTous"); tous.onchange = () => document.querySelectorAll(".mCase").forEach(c => c.checked = tous.checked);
      on("#bLancer", () => {
        const ds = [...document.querySelectorAll(".mCase:checked")].map(c => c.value), niv = +$("#niv").value, nb = +$("#nb").value;
        let pool = Q.filter(q => ds.includes(q.d) && (!niv || q.n === niv));
        // les questions jamais vues et les erreurs d'abord
        pool = melange(pool).sort((a, b) => (S.rep[a.id] ? (S.rep[a.id].der === 0 ? 1 : 2) : 0) - (S.rep[b.id] ? (S.rep[b.id].der === 0 ? 1 : 2) : 0));
        if (pool.length) lancerSeance(pool.slice(0, nb).map(q => q.id), "pratique", t("m_entrainement"));
      });
    }
    if (v === "abonnement" && store()) { document.querySelectorAll("[data-achat]").forEach(b => b.onclick = () => store().acheter(b.dataset.achat)); on("#bGerer", () => store().gerer()); on("#bRestaurer", () => store().restaurer()); }
    if (v === "abonnement" && $("#bCode")) on("#bCode", async () => {
      const msg = $("#codeMsg"); msg.textContent = "";
      try { const r = await lireCode($("#code").value); if (r.fin < Date.now()) throw new Error(t("code_exp", { d: dfmt(r.fin) })); S.code = r.code; S.codeFin = r.fin; S.codeEssai = r.essai; S.titulaire = String(r.p.c || "").slice(0, 100); save(); await majQuestions(); rendre(); $("#codeMsg").textContent = t("code_ok", { d: dfmt(r.fin) }); }
      catch (e) { msg.textContent = e.message; }
    });
    if (v === "contact") on("#bEnvoyer", () => {
      const s = encodeURIComponent("LaboPrép : message de " + ($("#cNom").value || "un utilisateur"));
      const b = encodeURIComponent(`${$("#cMsg").value}\n\n${$("#cNom").value}\n${$("#cMail").value}`);
      location.href = `mailto:${C.email}?subject=${s}&body=${b}`;
    });
    if (v === "seance") brancherSeance();
    if (v !== "seance") clearInterval(minuterie);
    window.scrollTo(0, 0);
  }
  document.querySelectorAll("#menu button").forEach(b => b.onclick = () => { if (QZ && !QZ.termine && QZ.mode === "examen" && !confirm(L() === "fr" ? "Quitter l'examen blanc en cours ?" : "Leave the mock exam?")) return; location.hash = b.dataset.v; });
  $("#bLangue").onclick = () => { S.lang = L() === "fr" ? "en" : "fr"; save(); rendre(); };
  window.addEventListener("hashchange", rendre);
  window.LP_APP = { rendre, acces }; // utilisé par l'emballage des boutiques
  rendre();
})();
