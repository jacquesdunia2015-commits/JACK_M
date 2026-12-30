/* APSA : outil de modification du site, réservé à l'administrateur.
   Chargé par contenu/contenu.js seulement quand l'adresse contient ?edition=1 (bouton « Modifier le site » de la page de gestion).
   Il demande le mot de passe administrateur (ou le reçoit de la page de gestion), puis permet, sur la page elle-même :
   - de cliquer sur un texte, un lien ou un bouton pour le réécrire ;
   - de cliquer sur une photo ou un dessin pour le remplacer par une photo ;
   - de masquer ou rétablir n'importe quelle partie, et des sections entières ;
   - d'ajouter un bloc après n'importe quelle partie : titre, texte, photos, vidéos, fichiers à télécharger, bouton ;
   - de gérer la médiathèque, le journal des changements (avec retour en arrière) et la corbeille.
   Tout est enregistré sur Cloudflare (contenu/serveur.js) ; le code du site ne change pas.
   L'interface est dans une « racine fantôme » (shadow DOM) pour que les couleurs du site ne la modifient pas. */
(function () {
  "use strict";
  var D = document, W = window, C = W.apsaContenu;
  if (!C || W.apsaEdition) return;
  var CLE_JETON = "apsa-edition-jeton", jeton = "";
  try { jeton = sessionStorage.getItem(CLE_JETON) || ""; } catch (e) { }
  C.jeton(function () { return jeton; });
  var pretOk, pret = new Promise(function (r) { pretOk = r; });
  W.apsaEdition = { pret: pret };

  /* ---------- interface ---------- */
  var hote = D.createElement("div"); hote.className = "contenu-ui"; hote.setAttribute("data-contenu-non", ""); hote.setAttribute("translate", "no");
  var R = hote.attachShadow({ mode: "open" });
  R.innerHTML = '<style>' +
    ':host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.barre{position:fixed;left:0;right:0;bottom:0;z-index:2147483646;background:#0B7A4B;color:#fff;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding:8px 10px;box-shadow:0 -4px 18px rgba(0,0,0,.25)}' +
    '.barre b{font-size:15px;margin-right:auto}.barre button{font:700 14px system-ui,sans-serif;min-height:40px;padding:0 14px;border-radius:999px;border:2px solid #fff;background:#fff;color:#0B7A4B;cursor:pointer}' +
    '.barre button.off{background:transparent;color:#fff}.cadre{position:fixed;z-index:2147483645;pointer-events:none;border:3px solid #0B7A4B;border-radius:6px;background:rgba(11,122,75,.08);display:none}' +
    '.cadre span{position:absolute;left:-3px;top:-26px;background:#0B7A4B;color:#fff;font:700 12px system-ui,sans-serif;padding:3px 8px;border-radius:6px 6px 6px 0;white-space:nowrap}' +
    '.fond{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.35);display:none}.fond.ouvert{display:block}' +
    '.panneau{position:fixed;z-index:2147483647;top:0;right:0;bottom:0;width:min(460px,100%);background:#fff;color:#111;box-shadow:-6px 0 30px rgba(0,0,0,.3);display:none;flex-direction:column}' +
    '.panneau.ouvert{display:flex}.panneau.large{width:min(760px,100%)}.ph{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:2px solid #0B7A4B}.ph h2{flex:1;margin:0;font-size:19px;color:#0B7A4B}' +
    '.pc{flex:1;overflow:auto;padding:16px}.pf{display:flex;flex-wrap:wrap;gap:8px;padding:12px 16px;border-top:1px solid #cfe3d8}' +
    'button{font:700 15px system-ui,sans-serif;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid #0B7A4B;background:#0B7A4B;color:#fff;cursor:pointer}' +
    'button.sec{background:#fff;color:#0B7A4B}button.dan{background:#fff;color:#b3261e;border-color:#b3261e}button.dan.ok{background:#b3261e;color:#fff}button:disabled{opacity:.5;cursor:default}button.pt{min-height:34px;padding:0 10px;font-size:13px}' +
    'button:focus-visible,input:focus-visible,[contenteditable]:focus-visible{outline:3px solid #111;outline-offset:2px}' +
    'label{display:block;font-weight:700;font-size:15px;margin:14px 0 6px}input[type=text],input[type=url],input[type=password]{width:100%;min-height:46px;padding:8px 12px;font:16px system-ui,sans-serif;border:2px solid #7d958a;border-radius:10px;color:#111;background:#fff}' +
    '.ed{min-height:140px;max-height:45vh;overflow:auto;padding:10px 12px;border:2px solid #7d958a;border-radius:10px;font:16px/1.5 system-ui,sans-serif;color:#111;background:#fff}.ed:empty::before{content:attr(data-vide);color:#777}' +
    '.outils{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.note{font-size:14px;color:#333;background:#eef6f1;border-radius:10px;padding:10px 12px;margin:12px 0}.err{color:#b3261e;font-weight:700}.etat{font-weight:700;min-height:22px;margin:10px 0 0}' +
    '.sect{border-top:1px solid #cfe3d8;margin-top:18px;padding-top:12px}.sect h3{margin:0 0 8px;font-size:16px;color:#0B7A4B}.rang{display:flex;flex-wrap:wrap;gap:8px}' +
    '.apercu{display:block;max-width:100%;max-height:220px;border-radius:10px;border:1px solid #cfe3d8;margin:6px 0}' +
    '.liste{list-style:none;margin:0;padding:0}.liste li{display:grid;grid-template-columns:72px 1fr;gap:10px;align-items:center;border-bottom:1px solid #e1ece6;padding:10px 0}.liste li.sans{grid-template-columns:1fr}' +
    '.liste .vig{width:72px;height:54px;border-radius:8px;object-fit:cover;background:#eef6f1;display:flex;align-items:center;justify-content:center;font:700 12px system-ui;color:#0B7A4B;overflow:hidden}' +
    '.liste .t{font-weight:700;overflow-wrap:anywhere}.liste small{display:block;color:#444}.liste .rang{margin-top:6px}' +
    '.media{border:1px solid #cfe3d8;border-radius:10px;padding:10px;margin:8px 0}.media .rang{margin-top:6px}.barreprog{height:8px;background:#e1ece6;border-radius:4px;overflow:hidden;margin-top:6px}.barreprog i{display:block;height:100%;background:#0B7A4B;width:0}' +
    '@media(max-width:640px){.panneau{top:auto;height:86vh;width:100%;border-radius:16px 16px 0 0}.barre b{flex-basis:100%}}' +
    '</style>' +
    '<div class="cadre"><span></span></div><div class="fond"></div>' +
    '<div class="barre" hidden><b>Modification du site</b><button type="button" data-a="mode">Cliquer pour modifier : oui</button><button type="button" data-a="medias">Médiathèque</button><button type="button" data-a="journal">Journal</button><button type="button" data-a="corbeille">Corbeille</button><button type="button" data-a="aide">Aide</button><button type="button" data-a="quitter" class="off">Quitter</button></div>' +
    '<div class="panneau" role="dialog" aria-modal="true" aria-labelledby="ptitre"><div class="ph"><h2 id="ptitre"></h2><button type="button" class="sec pt" data-a="fermer">Fermer</button></div><div class="pc"></div><div class="pf"></div></div>';
  D.body.appendChild(hote);
  var $ = function (s) { return R.querySelector(s); }, barre = $(".barre"), cadre = $(".cadre"), panneau = $(".panneau"), fond = $(".fond");
  var MODE = true;

  function h(t, a, enfants) {
    var e = D.createElement(t);
    for (var k in a || {}) { var v = a[k]; if (v == null || v === false) continue; if (k === "texte") e.textContent = v; else if (k === "classe") e.className = v; else if (k === "clic") e.addEventListener("click", v); else if (k in e && k !== "list" && k !== "type") e[k] = v; else e.setAttribute(k, v === true ? "" : v); }
    (enfants || []).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === "string" ? D.createTextNode(c) : c); });
    return e;
  }
  function dateFr(t) { return new Date(t).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }); }
  function taille(n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " Ko" : (n / 1048576).toFixed(1).replace(".", ",") + " Mo"; }
  /* Bouton de suppression en deux temps : un premier clic demande confirmation. */
  function boutonSur(texte, confirmer, action) {
    var b = h("button", { type: "button", classe: "dan", texte: texte });
    b.addEventListener("click", function () {
      if (!b.classList.contains("ok")) { b.classList.add("ok"); b.textContent = confirmer; setTimeout(function () { if (b.isConnected && b.classList.contains("ok")) { b.classList.remove("ok"); b.textContent = texte; } }, 6000); return; }
      b.disabled = true; Promise.resolve(action()).catch(function (e) { dire(e.message, true); b.disabled = false; });
    });
    return b;
  }
  var etat = null;
  function dire(t, err) { if (etat) { etat.textContent = t || ""; etat.className = "etat" + (err ? " err" : ""); } }
  var RETOUR = null;
  function ouvrir(titre, corps, pied, large) {
    $("#ptitre").textContent = titre; var pc = $(".pc"), pf = $(".pf");
    etat = h("p", { classe: "etat", role: "status" });
    pc.replaceChildren.apply(pc, corps.concat([etat])); pf.replaceChildren.apply(pf, pied || []);
    panneau.classList.toggle("large", !!large); panneau.classList.add("ouvert"); fond.classList.add("ouvert"); cacherCadre();
    RETOUR = D.activeElement; setTimeout(function () { var f = pc.querySelector("input,[contenteditable],button"); if (f) f.focus(); }, 30);
  }
  function fermer() { panneau.classList.remove("ouvert"); fond.classList.remove("ouvert"); etat = null; if (RETOUR && RETOUR.focus) try { RETOUR.focus({ preventScroll: true }); } catch (e) { } }
  fond.addEventListener("click", fermer);
  R.addEventListener("keydown", function (e) { if (e.key === "Escape" && panneau.classList.contains("ouvert")) fermer(); });
  D.addEventListener("keydown", function (e) { if (e.key === "Escape" && panneau.classList.contains("ouvert")) fermer(); });

  /* ---------- connexion ---------- */
  function verifier(j) { jeton = j; return C.api("verifier").then(function () { try { sessionStorage.setItem(CLE_JETON, j); } catch (e) { } return true; }, function (e) { jeton = ""; throw e; }); }
  function demanderMotDePasse(msg) {
    var champ = h("input", { type: "password", id: "mdp", autocomplete: "current-password" }), m = h("p", { classe: "err", texte: msg || "" });
    var ok = h("button", { type: "button", texte: "Ouvrir la modification" });
    function go() { ok.disabled = true; verifier(champ.value).then(demarrer, function (e) { m.textContent = e.message; ok.disabled = false; }); }
    ok.addEventListener("click", go); champ.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    ouvrir("Modifier le site", [h("p", { texte: "Cette page sert à modifier le site de l’APSA. Elle est réservée à l’administrateur." }), h("label", { htmlFor: "mdp", texte: "Mot de passe administrateur" }), champ, m],
      [ok, h("button", { type: "button", classe: "sec", texte: "Voir le site sans modifier", clic: quitter })]);
  }
  function demarrer() {
    fermer(); barre.hidden = false; D.documentElement.classList.add("contenu-edition");
    var st = D.createElement("style"); st.setAttribute("data-contenu", "");
    st.textContent = "html.contenu-edition body{padding-bottom:120px!important}html.contenu-edition [data-contenu-masque]{display:block!important;opacity:.45!important;outline:3px dashed #b3261e!important;outline-offset:-3px}" +
      "html.contenu-edition .contenu-bloc{outline:2px dashed #0B7A4B!important;outline-offset:4px}";
    D.head.appendChild(st);
    if (W.apsaLangue && W.apsaLangue.langue && W.apsaLangue.langue() !== "fr") W.apsaLangue.choisir("fr");
    pretOk();
  }
  function quitter() {
    try { sessionStorage.removeItem(CLE_JETON); } catch (e) { }
    location.href = location.pathname + location.search.replace(/([?&])edition=1(&|$)/, "$1").replace(/[?&]$/, "") + location.hash;
  }
  (function connexion() {
    if (jeton) { verifier(jeton).then(demarrer, function () { demanderMotDePasse("La session a expiré : retapez le mot de passe."); }); return; }
    var fini = false;
    W.addEventListener("message", function (e) {
      if (fini || e.origin !== location.origin || !W.opener || e.source !== W.opener || !e.data || e.data.apsa !== "jeton" || typeof e.data.jeton !== "string") return;
      fini = true; verifier(e.data.jeton).then(demarrer, function (x) { demanderMotDePasse(x.message); });
    });
    try { if (W.opener && W.opener.location.origin === location.origin) W.opener.postMessage({ apsa: "edition-pret" }, location.origin); } catch (e) { }
    setTimeout(function () { if (!fini) { fini = true; demanderMotDePasse(""); } }, 1500);
  })();

  /* ---------- repérage au survol et au clic ---------- */
  function cible(n) {
    if (!n || n.nodeType !== 1 || hote.contains(n)) return null;
    var bloc = n.closest(".contenu-bloc[data-bloc]"); if (bloc) return { bloc: bloc };
    if (n.classList && n.classList.contains("contenu-photo") && n.nextElementSibling && C.info(n.nextElementSibling)) n = n.nextElementSibling;
    for (var e = n; e && e !== D.body; e = e.parentElement) {
      if (e.nodeName.toLowerCase() === "svg" && !C.info(e)) { var s2 = e.closest("svg[role=img]"); if (s2 && C.info(s2)) e = s2; }
      var i = C.info(e); if (i && i.type !== "section") return { el: e, info: i };
      if (i && i.type === "section") return { el: e, info: i };
    }
    return null;
  }
  function section(e) { for (var x = e; x && x !== D.body; x = x.parentElement) { var i = C.info(x); if (i && i.type === "section") return { el: x, info: i }; } return null; }
  function nomCourt(e) { return (e.getAttribute && e.getAttribute("aria-label")) || (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60); }
  var LIB = { texte: "Texte", lien: "Lien ou bouton", image: "Image", section: "Section" };
  function cacherCadre() { cadre.style.display = "none"; }
  function montrerCadre(e, lib) {
    var vis = e._apsaImg || e, r = vis.getBoundingClientRect(); if (!r.width && !r.height) { cacherCadre(); return; }
    cadre.style.display = "block"; cadre.style.left = r.left - 3 + "px"; cadre.style.top = r.top - 3 + "px"; cadre.style.width = r.width + 6 + "px"; cadre.style.height = r.height + 6 + "px";
    cadre.firstChild.textContent = lib + " : cliquer pour modifier";
  }
  D.addEventListener("mousemove", function (ev) {
    if (!MODE || barre.hidden || panneau.classList.contains("ouvert")) return;
    var c = cible(ev.target); if (!c) { cacherCadre(); return; }
    if (c.bloc) montrerCadre(c.bloc, "Bloc ajouté"); else montrerCadre(c.el, LIB[c.info.type]);
  }, true);
  D.addEventListener("scroll", cacherCadre, true);
  function attraper(ev) {
    if (!MODE || barre.hidden || hote.contains(ev.target) || ev.composedPath().indexOf(hote) >= 0) return;
    var c = cible(ev.target); if (!c) return;
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    if (c.bloc) return editerBloc(C.blocs().find(function (b) { return b.id === c.bloc.getAttribute("data-bloc"); }));
    if (c.info.type === "section") return editerSection(c.el, c.info);
    if (c.info.type === "image") return editerImage(c.el, c.info);
    editerTexte(c.el, c.info);
  }
  D.addEventListener("click", attraper, true);

  /* ---------- enregistrement ---------- */
  function poser(cle, valeur, resume) {
    if (valeur == null && C.defaut && C.defaut(cle)) valeur = { dessin: true };   // photo par défaut de l'accueil : « rétablir » remet le dessin
    return C.api("surcharge", { method: "PUT", json: { page: C.page, cle: cle, valeur: valeur, resume: resume } }).then(function () { C.poser(cle, valeur); });
  }
  function serialiser(ed) { var d = D.createElement("div"); d.appendChild(C.nettoyer(ed.innerHTML)); return d.innerHTML.replace(/^\s+|\s+$/g, ""); }
  function editeur(html, vide) {
    var ed = h("div", { classe: "ed", contentEditable: "true", role: "textbox", "aria-multiline": "true", "data-vide": vide || "" });
    ed.appendChild(C.nettoyer(html));
    var lien = h("input", { type: "url", placeholder: "https://… puis « Mettre le lien »", "aria-label": "Adresse du lien à mettre sur le texte choisi" }), sel = null;
    ed.addEventListener("keyup", garde); ed.addEventListener("mouseup", garde);
    function garde() { var s = (R.getSelection ? R.getSelection() : D.getSelection()); if (s && s.rangeCount && ed.contains(s.anchorNode)) sel = s.getRangeAt(0).cloneRange(); }
    function cmd(c, v) { ed.focus(); if (sel) { var s = R.getSelection ? R.getSelection() : D.getSelection(); s.removeAllRanges(); s.addRange(sel); } D.execCommand(c, false, v); }
    var outils = h("div", { classe: "outils" }, [
      h("button", { type: "button", classe: "sec pt", texte: "Gras", clic: function () { cmd("bold"); } }),
      h("button", { type: "button", classe: "sec pt", texte: "Italique", clic: function () { cmd("italic"); } }),
      h("button", { type: "button", classe: "sec pt", texte: "Liste", clic: function () { cmd("insertUnorderedList"); } }),
      h("button", { type: "button", classe: "sec pt", texte: "Sans mise en forme", clic: function () { cmd("removeFormat"); cmd("unlink"); } }),
    ]);
    var lienRang = h("div", { classe: "rang", style: "margin-top:6px" }, [lien, h("button", { type: "button", classe: "sec pt", texte: "Mettre le lien", clic: function () { var u = C.lienSur(lien.value); if (!u) { dire("Le lien doit commencer par https://, mailto:, tel: ou /", true); return; } cmd("createLink", u); lien.value = ""; } })]);
    return { noeuds: [outils, ed, lienRang], ed: ed };
  }
  function enFrancais() { return !W.apsaLangue || !W.apsaLangue.langue || W.apsaLangue.langue() === "fr"; }

  /* ---------- texte, lien, bouton ---------- */
  function editerTexte(el, info) {
    var S = C.surcharges()[info.cle], e = editeur(el.innerHTML, "Écrivez le texte…"), href = null;
    var corps = [];
    if (!enFrancais()) corps.push(h("p", { classe: "note", texte: "Le site est affiché dans une autre langue : le texte écrit ici s’affichera tel quel dans toutes les langues." }));
    corps.push(h("label", { texte: info.type === "lien" ? "Texte du lien ou du bouton" : "Texte" }));
    corps = corps.concat(e.noeuds);
    if (el.nodeName === "A") { href = h("input", { type: "url", id: "href", value: el.getAttribute("href") || "" }); corps.push(h("label", { htmlFor: "href", texte: "Adresse ouverte par ce lien" }), href); }
    corps.push(h("p", { classe: "note", texte: S ? "Ce texte a déjà été modifié. « Rétablir l’original » remet le texte d’origine du site." : "Le texte d’origine reste gardé : vous pourrez le rétablir à tout moment." }));
    corps = corps.concat(actionsAutour(el, info));
    var enr = h("button", { type: "button", texte: "Enregistrer", clic: function () {
      var html = serialiser(e.ed); if (!html) { dire("Le texte est vide. Pour retirer cette partie, utilisez « Masquer ».", true); return; }
      var v = { html: html, nom: nomCourt(el) }; if (href) { var u = C.lienSur(href.value); if (!u) { dire("L’adresse du lien doit commencer par https://, mailto:, tel:, / ou #", true); return; } v.href = u; }
      enr.disabled = true; dire("Enregistrement…");
      poser(info.cle, v, e.ed.textContent.slice(0, 80)).then(function () { fermer(); }, function (x) { dire(x.message, true); enr.disabled = false; });
    } });
    ouvrir(LIB[info.type], corps, [enr].concat(piedCommun(el, info, S)));
  }
  function piedCommun(el, info, S) {
    var l = [];
    if (S) l.push(h("button", { type: "button", classe: "sec", texte: "Rétablir l’original", clic: function () { dire("…"); poser(info.cle, null, "original rétabli").then(fermer, function (x) { dire(x.message, true); }); } }));
    if (!S || !S.masque) l.push(boutonSur("Masquer", "Confirmer : masquer", function () { return poser(info.cle, { masque: true, nom: nomCourt(el) }, "masqué : " + nomCourt(el)).then(fermer); }));
    return l;
  }
  function actionsAutour(el, info) {
    var s = section(el), l = [h("div", { classe: "sect" }, [h("h3", { texte: "Ajouter du contenu ici" }), h("p", { style: "margin:0 0 8px;font-size:14px", texte: "Un bloc avec un titre, du texte, des photos, des vidéos, des fichiers à télécharger ou un bouton, juste après cette partie." }),
      h("div", { classe: "rang" }, [h("button", { type: "button", classe: "sec", texte: "Ajouter un bloc après cette partie", clic: function () { editerBloc(null, info.cle); } })])])];
    if (s && s.el !== el) {
      var SS = C.surcharges()[s.info.cle];
      l.push(h("div", { classe: "sect" }, [h("h3", { texte: "Section : " + C.nomSection(s.el) }), h("div", { classe: "rang" }, [
        h("button", { type: "button", classe: "sec", texte: "Ajouter un bloc après la section", clic: function () { editerBloc(null, s.info.cle); } }),
        SS && SS.masque ? h("button", { type: "button", classe: "sec", texte: "Rétablir la section", clic: function () { poser(s.info.cle, null, "section rétablie").then(fermer, function (x) { dire(x.message, true); }); } })
          : boutonSur("Masquer toute la section", "Confirmer : masquer la section", function () { return poser(s.info.cle, { masque: true, nom: C.nomSection(s.el) }, "section masquée : " + C.nomSection(s.el)).then(fermer); }),
      ])]));
    }
    return l;
  }
  function editerSection(el, info) {
    var S = C.surcharges()[info.cle];
    ouvrir("Section : " + C.nomSection(el), [
      h("p", { texte: S && S.masque ? "Cette section est masquée : les visiteurs ne la voient pas." : "Cliquez sur un texte ou une image de la section pour le modifier. Ici, vous pouvez agir sur la section entière." }),
      h("div", { classe: "rang" }, [h("button", { type: "button", classe: "sec", texte: "Ajouter un bloc après la section", clic: function () { editerBloc(null, info.cle); } })]),
    ], S && S.masque ? [h("button", { type: "button", texte: "Rétablir la section", clic: function () { poser(info.cle, null, "section rétablie").then(fermer, function (x) { dire(x.message, true); }); } })]
      : [boutonSur("Masquer la section", "Confirmer : masquer la section", function () { return poser(info.cle, { masque: true, nom: C.nomSection(el) }, "section masquée : " + C.nomSection(el)).then(fermer); })]);
  }

  /* ---------- photos ---------- */
  function reduirePhoto(f) {
    if (/gif|svg/.test(f.type) || !W.createImageBitmap) return Promise.resolve(f);
    return createImageBitmap(f, { imageOrientation: "from-image" }).then(function (b) {
      var k = Math.min(1, 1800 / Math.max(b.width, b.height)), c = D.createElement("canvas"); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
      var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
      return new Promise(function (r) { c.toBlob(function (o) { r(o && o.size < f.size ? o : f); }, "image/jpeg", 0.85); });
    }).catch(function () { return f; });
  }
  function nomJpg(n) { return String(n || "photo").replace(/\.[^.]+$/, "") + ".jpg"; }
  function deposerAvecBarre(f, nom, conteneur) {
    var b = h("div", { classe: "barreprog" }, [h("i")]), l = h("small", { texte: "Envoi de " + nom + "…" }); conteneur.appendChild(l); conteneur.appendChild(b);
    return C.deposer(f, nom, function (p) { b.firstChild.style.width = Math.round(p * 100) + "%"; }).then(function (r) { l.remove(); b.remove(); return r; }, function (e) { l.remove(); b.remove(); throw e; });
  }
  function choisirFichiers(accept, multiple) {
    return new Promise(function (r) { var i = D.createElement("input"); i.type = "file"; i.accept = accept; i.multiple = !!multiple; i.addEventListener("change", function () { r([].slice.call(i.files || [])); }); i.click(); });
  }
  function editerImage(el, info) {
    var S = C.surcharges()[info.cle], src = S && S.src ? S.src : (el.nodeName === "IMG" ? el.getAttribute("src") : "");
    var ap = src ? h("img", { classe: "apercu", src: src, alt: "" }) : h("p", { classe: "note", texte: "C’est un dessin du site. Choisissez une photo pour le remplacer." });
    var alt = h("input", { type: "text", id: "alt", value: (S && S.alt) || (el.getAttribute("alt") || el.getAttribute("aria-label") || "").replace(/^Illustration\s*:\s*/, "") });
    var zone = h("div"), choix = { src: S && S.src };
    function prendre(url) { choix.src = url; ap.replaceWith(ap = h("img", { classe: "apercu", src: url, alt: "" })); dire("Photo prête : cliquez sur « Enregistrer »."); }
    var corps = [ap,
      h("div", { classe: "rang" }, [
        h("button", { type: "button", classe: "sec", texte: "Choisir une photo", clic: function () { choisirFichiers("image/*").then(function (l) { if (!l[0]) return; dire(""); reduirePhoto(l[0]).then(function (f) { return deposerAvecBarre(f, f === l[0] ? l[0].name : nomJpg(l[0].name), zone); }).then(function (r) { prendre(r.url); }, function (e) { dire(e.message, true); }); }); } }),
        h("button", { type: "button", classe: "sec", texte: "Prendre dans la médiathèque", clic: function () { mediatheque(function (f) { montrer(); prendre("/_blob/" + f.id); }, "image"); } }),
      ]), zone,
      h("label", { htmlFor: "alt", texte: "Description de la photo (lue aux personnes aveugles)" }), alt,
      h("p", { classe: "note", texte: "Utilisez vos propres photos ou des photos libres de droits. Les personnes reconnaissables doivent avoir donné leur accord ; pour un enfant, celui de ses parents." })]
      .concat(actionsAutour(el, info));
    var enr = h("button", { type: "button", texte: "Enregistrer", clic: function () {
      if (!choix.src) { dire("Choisissez d’abord une photo.", true); return; }
      enr.disabled = true; poser(info.cle, { src: choix.src, alt: alt.value.trim().slice(0, 300), nom: nomCourt(el) }, "image remplacée : " + nomCourt(el)).then(fermer, function (x) { dire(x.message, true); enr.disabled = false; });
    } });
    var pied = [enr].concat(piedCommun(el, info, S));
    function montrer() { ouvrir("Image", corps, pied); }
    montrer();
  }

  /* ---------- blocs : titre, texte, photos, vidéos, fichiers, bouton ---------- */
  function editerBloc(b, apres) {
    var neuf = !b; b = JSON.parse(JSON.stringify(b || { apres: apres, titre: "", texte: "", medias: [], bouton: null, ordre: Date.now() }));
    var titre = h("input", { type: "text", id: "btitre", value: b.titre || "", maxLength: 200 }), e = editeur(b.texte || "", "Écrivez le texte du bloc…");
    var liste = h("div"), zone = h("div");
    var btxt = h("input", { type: "text", id: "btxt", value: (b.bouton && b.bouton.texte) || "", maxLength: 60, placeholder: "Ex. Faire un don" }), blien = h("input", { type: "url", id: "blien", value: (b.bouton && b.bouton.lien) || "", placeholder: "https://… ou #adherer" });
    function dessiner() {
      liste.replaceChildren.apply(liste, b.medias.map(function (m, i) {
        var leg = h("input", { type: "text", value: m.legende || "", placeholder: "Légende (facultatif)", "aria-label": "Légende" }); leg.addEventListener("input", function () { m.legende = leg.value.slice(0, 200); });
        var vue = m.type === "image" ? h("img", { classe: "apercu", src: m.src, alt: "" }) : h("p", { style: "margin:0;font-weight:700", texte: ({ video: "Vidéo : ", audio: "Son : ", youtube: "Vidéo YouTube : ", fichier: "Fichier : " }[m.type] || "") + (m.nom || m.id || "") });
        return h("div", { classe: "media" }, [vue, m.type !== "fichier" ? leg : null, h("div", { classe: "rang" }, [
          i ? h("button", { type: "button", classe: "sec pt", texte: "Monter", clic: function () { b.medias.splice(i - 1, 0, b.medias.splice(i, 1)[0]); dessiner(); } }) : null,
          i < b.medias.length - 1 ? h("button", { type: "button", classe: "sec pt", texte: "Descendre", clic: function () { b.medias.splice(i + 1, 0, b.medias.splice(i, 1)[0]); dessiner(); } }) : null,
          h("button", { type: "button", classe: "dan pt", texte: "Retirer du bloc", clic: function () { b.medias.splice(i, 1); dessiner(); } })])]);
      }));
    }
    function ajouter(l, sorte) {
      return l.reduce(function (p, f) {
        return p.then(function () {
          var prep = sorte === "image" ? reduirePhoto(f) : Promise.resolve(f);
          return prep.then(function (g) { return deposerAvecBarre(g, sorte === "image" && g !== f ? nomJpg(f.name) : f.name, zone); }).then(function (r) {
            b.medias.push({ type: r.famille === "image" ? "image" : r.famille === "video" ? "video" : r.famille === "audio" ? "audio" : "fichier", src: r.url, nom: r.nom, taille: r.taille }); dessiner();
          });
        });
      }, Promise.resolve()).then(function () { dire(""); }, function (x) { dire(x.message, true); });
    }
    var yt = h("input", { type: "url", placeholder: "Lien YouTube (https://youtu.be/…)", "aria-label": "Lien d’une vidéo YouTube" });
    dessiner();
    var corps = [
      h("label", { htmlFor: "btitre", texte: "Titre (facultatif)" }), titre,
      h("label", { texte: "Texte (facultatif)" }), ].concat(e.noeuds).concat([
      h("div", { classe: "sect" }, [h("h3", { texte: "Photos, vidéos et fichiers" }), liste, zone, h("div", { classe: "rang" }, [
        h("button", { type: "button", classe: "sec", texte: "Ajouter des photos", clic: function () { choisirFichiers("image/*", true).then(function (l) { ajouter(l, "image"); }); } }),
        h("button", { type: "button", classe: "sec", texte: "Ajouter une vidéo", clic: function () { choisirFichiers("video/mp4,video/webm,.mp4,.webm,.m4v", false).then(function (l) { if (l[0] && l[0].size > 80e6) { dire("Vidéo trop lourde : 80 Mo au plus. Réduisez-la ou mettez-la sur YouTube.", true); return; } ajouter(l, "video"); }); } }),
        h("button", { type: "button", classe: "sec", texte: "Ajouter un fichier", clic: function () { choisirFichiers(".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp3,application/pdf", true).then(function (l) { ajouter(l, "fichier"); }); } }),
        h("button", { type: "button", classe: "sec", texte: "Depuis la médiathèque", clic: function () { mediatheque(function (f) { b.medias.push({ type: f.famille === "image" ? "image" : f.famille === "video" ? "video" : f.famille === "audio" ? "audio" : "fichier", src: "/_blob/" + f.id, nom: f.nom, taille: f.taille }); dessiner(); panneauBloc(); }); } }),
      ]), h("div", { classe: "rang", style: "margin-top:8px" }, [yt, h("button", { type: "button", classe: "sec pt", texte: "Ajouter la vidéo YouTube", clic: function () {
        var m = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(yt.value || ""); if (!m) { dire("Ce lien YouTube n’est pas reconnu.", true); return; } b.medias.push({ type: "youtube", id: m[1], nom: yt.value.trim().slice(0, 120) }); yt.value = ""; dessiner(); } })]),
      h("p", { classe: "note", texte: "Photos et vidéos : seulement les vôtres ou des fichiers libres de droits, avec l’accord des personnes reconnaissables. Fichiers : PDF, Word, Excel, PowerPoint ou MP3, 25 Mo au plus. Vidéos MP4 ou WebM, 80 Mo au plus." })]),
      h("div", { classe: "sect" }, [h("h3", { texte: "Bouton (facultatif)" }), h("label", { htmlFor: "btxt", texte: "Texte du bouton" }), btxt, h("label", { htmlFor: "blien", texte: "Adresse ouverte par le bouton" }), blien]),
    ]);
    if (!neuf) corps.push(h("div", { classe: "sect" }, [h("h3", { texte: "Place et affichage" }), h("div", { classe: "rang" }, [
      h("button", { type: "button", classe: "sec", texte: "Monter", clic: function () { deplacer(-1); } }), h("button", { type: "button", classe: "sec", texte: "Descendre", clic: function () { deplacer(1); } }),
      h("button", { type: "button", classe: "sec", texte: b.masque ? "Afficher le bloc" : "Masquer le bloc", clic: function () { b.masque = !b.masque; enregistrer(b.masque ? "bloc masqué" : "bloc affiché"); } })])]));
    function deplacer(d) {
      var voisins = C.blocs().filter(function (x) { return x.apres === b.apres; }).sort(function (x, y) { return (x.ordre || 0) - (y.ordre || 0); }), i = voisins.findIndex(function (x) { return x.id === b.id; }), j = i + d;
      if (i < 0 || j < 0 || j >= voisins.length) return; var o = voisins[j].ordre || 0; voisins[j].ordre = b.ordre || 0; b.ordre = o === b.ordre ? o + d : o;
      C.api("bloc", { method: "PUT", json: { page: C.page, bloc: voisins[j], resume: "ordre" } }).then(function () { enregistrer("bloc déplacé"); });
    }
    function lire() { b.titre = titre.value.trim(); b.texte = serialiser(e.ed); var bt = btxt.value.trim(), bl = blien.value.trim(); b.bouton = bt && bl ? { texte: bt, lien: bl } : null; }
    function enregistrer(resume) {
      lire(); if (btxt.value.trim() && !C.lienSur(blien.value)) { dire("L’adresse du bouton doit commencer par https://, mailto:, tel:, / ou #", true); return; }
      if (!b.titre && !b.texte && !b.medias.length && !b.bouton) { dire("Le bloc est vide.", true); return; }
      dire("Enregistrement…");
      C.api("bloc", { method: "PUT", json: { page: C.page, bloc: b, resume: resume || b.titre } }).then(function (r) { b.id = r.id; return C.recharger(); }).then(function () { fermer(); }, function (x) { dire(x.message, true); });
    }
    var pied = [h("button", { type: "button", texte: "Enregistrer le bloc", clic: function () { enregistrer(); } })];
    if (!neuf) pied.push(boutonSur("Supprimer le bloc", "Confirmer : mettre à la corbeille", function () { return C.api("bloc/" + b.id, { method: "DELETE" }).then(C.recharger).then(fermer); }));
    function panneauBloc() { ouvrir(neuf ? "Ajouter un bloc" : "Modifier le bloc", corps, pied, true); }
    panneauBloc();
  }

  /* ---------- médiathèque ---------- */
  function vignette(f) { return f.famille === "image" ? h("img", { classe: "vig", src: "/_blob/" + f.id, alt: "", loading: "lazy" }) : h("span", { classe: "vig", texte: ({ video: "VIDÉO", audio: "SON", fichier: (f.nom.split(".").pop() || "").toUpperCase() }[f.famille] || "FICHIER") }); }
  function mediatheque(choisir, famille) {
    var liste = h("ul", { classe: "liste" }), zone = h("div");
    function charger() {
      C.api("fichiers").then(function (x) {
        var l = (x.fichiers || []).filter(function (f) { return !famille || f.famille === famille; });
        liste.replaceChildren.apply(liste, l.length ? l.map(function (f) {
          var lien = location.origin + "/_blob/" + f.id;
          return h("li", {}, [vignette(f), h("div", {}, [h("span", { classe: "t", texte: f.nom }), h("small", { texte: taille(f.taille) + " · " + dateFr(f.cree) }), h("div", { classe: "rang" }, [
            choisir ? h("button", { type: "button", classe: "pt", texte: "Choisir", clic: function () { var c = choisir; choisir = null; c(f); } }) : null,
            h("button", { type: "button", classe: "sec pt", texte: "Copier le lien", clic: function () { (navigator.clipboard ? navigator.clipboard.writeText(lien) : Promise.reject()).then(function () { dire("Lien copié."); }, function () { dire(lien); }); } }),
            h("a", { href: "/_blob/" + f.id, target: "_blank", rel: "noopener", style: "font-weight:700;color:#0B7A4B;align-self:center", texte: "Ouvrir" }),
            boutonSur("Corbeille", "Confirmer", function () { return C.api("fichiers/" + f.id, { method: "DELETE" }).then(charger); })])])]);
        }) : [h("li", { classe: "sans" }, [h("span", { texte: "Aucun fichier pour le moment." })])]);
      }, function (e) { dire(e.message, true); });
    }
    var ajout = h("button", { type: "button", texte: "Ajouter des fichiers", clic: function () {
      choisirFichiers(famille === "image" ? "image/*" : "image/*,video/mp4,video/webm,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp3", true).then(function (l) {
        l.reduce(function (p, f) { return p.then(function () { return (/^image\//.test(f.type) ? reduirePhoto(f) : Promise.resolve(f)).then(function (g) { return deposerAvecBarre(g, g !== f ? nomJpg(f.name) : f.name, zone); }); }); }, Promise.resolve()).then(charger, function (e) { dire(e.message, true); charger(); });
      });
    } });
    ouvrir(choisir ? "Choisir dans la médiathèque" : "Médiathèque", [h("p", { texte: "Photos, vidéos et fichiers déposés pour le site. Un fichier mis à la corbeille reste 60 jours avant d’être effacé." }), zone, liste], [ajout], true);
    charger();
  }

  /* ---------- journal et corbeille ---------- */
  var ACTIONS = { modifie: "modifié", masque: "masqué", retabli: "original rétabli", "bloc ajoute": "bloc ajouté", "bloc modifie": "bloc modifié", "bloc supprime": "bloc mis à la corbeille", "bloc restaure": "bloc restauré", "actualite ajoutee": "actualité ajoutée", "actualite modifiee": "actualité modifiée", "actualite supprimee": "actualité mise à la corbeille", "actualite restauree": "actualité restaurée", "fichier ajoute": "fichier ajouté", "fichier supprime": "fichier mis à la corbeille", "fichier restaure": "fichier restauré", "efface definitivement": "effacé définitivement", "sauvegarde reimportee": "sauvegarde réimportée", "remplace par sauvegarde": "remplacé par une sauvegarde" };
  function journal() {
    var liste = h("ul", { classe: "liste" });
    function charger() {
      C.api("journal").then(function (x) {
        liste.replaceChildren.apply(liste, (x.journal || []).length ? x.journal.map(function (j) {
          var annulable = !/efface|sauvegarde|^fichier ajoute$/.test(j.action);
          return h("li", { classe: "sans" }, [h("div", {}, [h("span", { classe: "t", texte: (ACTIONS[j.action] || j.action) + (j.resume ? " : " + j.resume : "") }), h("small", { texte: dateFr(j.quand) + " · page : " + j.page }),
            annulable ? h("div", { classe: "rang" }, [boutonSur("Revenir avant ce changement", "Confirmer le retour", function () { return C.api("journal/" + j.n + "/annuler", { method: "POST" }).then(function () { dire("C’est fait."); charger(); C.recharger(); }); })]) : null])]);
        }) : [h("li", { classe: "sans" }, [h("span", { texte: "Aucun changement pour le moment." })])]);
      }, function (e) { dire(e.message, true); });
    }
    ouvrir("Journal des changements", [h("p", { texte: "Tous les changements faits sur le site, du plus récent au plus ancien. Chacun peut être annulé." }), liste], [], true); charger();
  }
  function corbeille() {
    var zone = h("div");
    function ligne(titre, sous, boutons) { return h("li", { classe: "sans" }, [h("div", {}, [h("span", { classe: "t", texte: titre }), h("small", { texte: sous }), h("div", { classe: "rang" }, boutons)])]); }
    function charger() {
      C.api("corbeille").then(function (x) {
        function act(type, id, col) { return [h("button", { type: "button", classe: "sec pt", texte: "Restaurer", clic: function () { C.api("restaurer", { method: "POST", json: { type: type, id: id, col: col } }).then(function () { charger(); C.recharger(); }, function (e) { dire(e.message, true); }); } }),
          boutonSur("Effacer définitivement", "Confirmer l’effacement", function () { return C.api("effacer", { method: "POST", json: { type: type, id: id, col: col } }).then(charger); })]; }
        var L = [].concat(
          (x.masques || []).map(function (m) { return ligne("Partie masquée : " + (m.nom || m.cle), "page : " + m.page + " · " + dateFr(m.maj), [h("button", { type: "button", classe: "sec pt", texte: "Rétablir", clic: function () { C.api("surcharge", { method: "PUT", json: { page: m.page, cle: m.cle, valeur: null, resume: "rétabli depuis la corbeille" } }).then(function () { charger(); C.recharger(); }, function (e) { dire(e.message, true); }); } })]); }),
          (x.blocs || []).map(function (b) { return ligne("Bloc : " + b.titre, "page : " + b.page + " · supprimé le " + dateFr(b.supprime), act("bloc", b.id)); }),
          (x.actus || []).map(function (a) { return ligne((a.col === "brouillons" ? "Brouillon : " : "Actualité : ") + a.titre, "supprimée le " + dateFr(a.supprime), act("actu", a.id, a.col)); }),
          (x.fichiers || []).map(function (f) { return ligne("Fichier : " + f.nom, taille(f.taille) + " · supprimé le " + dateFr(f.supprime), act("fichier", f.id)); }));
        zone.replaceChildren(h("p", { texte: "Ce qui a été masqué ou supprimé. Les éléments supprimés sont effacés pour de bon après " + (x.jours || 60) + " jours." }), h("ul", { classe: "liste" }, L.length ? L : [h("li", { classe: "sans" }, [h("span", { texte: "La corbeille est vide." })])]));
      }, function (e) { dire(e.message, true); });
    }
    ouvrir("Corbeille", [zone], [], true); charger();
  }
  function aide() {
    ouvrir("Aide", [
      h("p", { texte: "Quand « Cliquer pour modifier » est sur oui, un clic sur une partie du site l’ouvre ici au lieu de suivre le lien." }),
      h("ul", {}, [h("li", { texte: "Texte, titre, lien ou bouton : réécrivez-le, puis « Enregistrer »." }), h("li", { texte: "Photo ou dessin : « Choisir une photo » pour le remplacer." }), h("li", { texte: "« Masquer » retire une partie ou une section pour les visiteurs ; elle reste dans la corbeille et peut être rétablie." }),
        h("li", { texte: "« Ajouter un bloc » place, juste après la partie choisie, un titre, du texte, des photos, des vidéos, des fichiers à télécharger et un bouton." }), h("li", { texte: "Pour ouvrir une fenêtre ou un menu du site, mettez « Cliquer pour modifier » sur non, ouvrez-le, puis remettez oui." }),
        h("li", { texte: "Le journal garde chaque changement et permet de revenir en arrière." })]),
      h("p", { classe: "note", texte: "Les visiteurs voient les changements quelques secondes après l’enregistrement. Les textes que vous écrivez s’affichent tels quels dans toutes les langues du site." })], []);
  }
  barre.addEventListener("click", function (e) {
    var a = e.target.closest("button") && e.target.closest("button").getAttribute("data-a"); if (!a) return;
    if (a === "mode") { MODE = !MODE; e.target.textContent = "Cliquer pour modifier : " + (MODE ? "oui" : "non"); e.target.classList.toggle("off", !MODE); cacherCadre(); }
    if (a === "medias") mediatheque(); if (a === "journal") journal(); if (a === "corbeille") corbeille(); if (a === "aide") aide(); if (a === "quitter") quitter();
  });
  panneau.addEventListener("click", function (e) { if (e.target.closest("[data-a=fermer]")) fermer(); });
})();
