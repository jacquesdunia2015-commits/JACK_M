/* Diagnoki · outils : scores médicaux, courbes de croissance OMS, lecture d'une photo de résultat,
   lettre de référence, carte QR du malade, rappels de rendez-vous, alertes d'épidémie. APSA.
   Textes en français et en anglais (les autres langues de l'interface affichent le français ou l'anglais).
   Tout reste sur l'appareil : rien n'est envoyé à un serveur. */
(function () {
  'use strict';
  var C = function () { return window.DK_CTX; };
  function L(s) { return C().nm2(s.split('|')); }           // "FR|EN"
  function E(s) { return C().esc(s); }
  function num(v) { var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  function $(id) { return document.getElementById(id); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function back(to) { return '<button class="btn small" data-back="' + (to || 'home') + '">← ' + L('Retour|Back') + '</button>'; }
  function bindBack() { C().main.querySelectorAll('[data-back]').forEach(function (b) { b.onclick = function () { C().go(b.dataset.back); }; }); }
  function share(title, text) {
    if (navigator.share) { navigator.share({title: title, text: text}).catch(function () {}); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  }
  function shareButtons(id) {
    return '<button class="btn" data-sh="wa" id="' + id + 'wa">WhatsApp</button><button class="btn" data-sh="mail" id="' + id + 'mail">✉ E-mail</button>' +
      (navigator.share ? '<button class="btn" id="' + id + 'sh">↗ ' + L('Partager|Share') + '</button>' : '');
  }
  function bindShare(id, title, textFn) {
    var a = $(id + 'wa'), m = $(id + 'mail'), s = $(id + 'sh');
    if (a) a.onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(textFn()), '_blank'); };
    if (m) m.onclick = function () { location.href = 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(textFn()); };
    if (s) s.onclick = function () { share(title, textFn()); };
  }
  var TX = {height: 'Taille / longueur (cm)|Height / length (cm)', zone: 'Aire de santé / quartier (pour les alertes)|Health area / district (for alerts)'};
  window.DK_TX = function (k) { return L(TX[k]); };
  window.DK_ZONES_DL = function () {
    var z = {}; C().loadAll().forEach(function (c) { if (c.zone) z[c.zone] = 1; });
    return '<datalist id="dk_zones">' + Object.keys(z).map(function (k) { return '<option value="' + E(k) + '">'; }).join('') + '</datalist>';
  };

  // ---------- Accueil : boîte à outils ----------
  var TOOLS = [
    ['lab', '🔬', 'Laboratoire|Laboratory', 'SOP, contrôle qualité, sang, stocks|SOP, QC, blood, stock'],
    ['doses', '⚖', 'Doses selon le poids|Weight-based doses', '44 médicaments|44 medicines'],
    ['scores', '🧮', 'Scores médicaux|Medical scores', 'Glasgow, Blantyre, qSOFA, CURB-65'],
    ['growth', '📈', 'Croissance de l\'enfant|Child growth', 'OMS 0–5 ans|WHO 0–5 years'],
    ['photo', '📷', 'Photo d\'un résultat|Photo of a result', 'Lire un bulletin d\'analyses|Read a lab report'],
    ['rdv', '⏰', 'Rendez-vous|Appointments', 'Rappels et calendrier|Reminders and calendar'],
    ['qrcard', '🪪', 'Carte QR du malade|Patient QR card', 'À imprimer ou montrer|To print or show'],
    ['alerts', '🗺', 'Alertes d\'épidémie|Outbreak alerts', 'Par aire de santé|By health area']
  ];
  window.DK_TOOLS_HOME = function () {
    var today = dueRdv();
    return (today.length ? '<div class="alert-rdv">⏰ <strong>' + today.length + '</strong> ' + L('rendez-vous aujourd\'hui ou en retard|appointments today or overdue') +
      ' <button class="btn small" data-tool="rdv">' + L('Voir|See') + '</button></div>' : '') +
      '<h2>' + L('Outils|Tools') + '</h2><div class="tools">' + TOOLS.map(function (x) {
        return '<button class="tool" data-tool="' + x[0] + '"><span class="ti">' + x[1] + '</span><strong>' + E(L(x[2])) + '</strong><span class="note">' + E(x[3].indexOf('|') > 0 ? L(x[3]) : x[3]) + '</span></button>';
      }).join('') + '</div>';
  };
  window.DK_TOOLS_BIND = function () {
    C().main.querySelectorAll('[data-tool]').forEach(function (b) {
      b.onclick = function () { fromResults = false; if (b.dataset.tool === 'qrcard' || b.dataset.tool === 'photo') C().set(C().blank()); C().go(b.dataset.tool); };
    });
    notifyToday();
  };

  // ---------- Page des résultats : liens vers les outils ----------
  var fromResults = false;
  window.DK_RESULTS_EXTRA = function (s) {
    var h = '';
    if (s.rx && s.rx.length) h += '<h2>' + L('Ordonnance enregistrée|Saved prescription') + '</h2><div class="card">' + s.rx.map(function (x) { return '<p><strong>' + E(x.name) + '</strong> : ' + E(x.dose) + '</p>'; }).join('') + '</div>';
    if (s.labs && s.labs.length) {
      h += '<h2>' + L('Résultats d\'analyses|Lab results') + '</h2><div class="card">' + s.labs.map(function (x) {
        return '<div class="exam"><div style="flex:1"><strong>' + E(x.name) + '</strong> : ' + E(x.value) + ' ' + E(x.unit || '') + (x.ref ? ' <span class="note">(' + E(x.ref) + ')</span>' : '') + '</div>' +
          (x.flag ? '<span class="lvl ' + (x.flag === 'H' ? 'hi' : 'lo') + '">' + (x.flag === 'H' ? '↑' : '↓') + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    }
    if (window.DK_LABINTERP) h += window.DK_LABINTERP(s);
    return h + '<div class="no-print tools-row">' +
      '<button class="btn primary" data-rt="treat">💊 ' + L('Traitement et ordonnance|Treatment and prescription') + '</button>' +
      '<button class="btn" data-rt="referral">📨 ' + L('Lettre de référence|Referral letter') + '</button>' +
      '<button class="btn" data-rt="scores">🧮 ' + L('Scores|Scores') + '</button>' +
      (C().ageYears(s) !== null && C().ageYears(s) < 5 ? '<button class="btn" data-rt="growth">📈 ' + L('Croissance|Growth') + '</button>' : '') +
      '<button class="btn" data-rt="photo">📷 ' + L('Ajouter un résultat|Add a result') + '</button>' +
      '<button class="btn" data-rt="rdv">⏰ ' + L('Rendez-vous|Appointment') + '</button>' +
      '<button class="btn" data-rt="qrcard">🪪 ' + L('Carte QR|QR card') + '</button></div>';
  };
  window.DK_RESULTS_BIND = function () {
    C().main.querySelectorAll('[data-rt]').forEach(function (b) { b.onclick = function () { fromResults = true; C().go(b.dataset.rt); }; });
  };
  function backTo() { return fromResults ? 'results' : 'home'; }

  // =====================================================================
  // 1. SCORES MÉDICAUX
  // =====================================================================
  var GCS = {
    e: ['Ouverture des yeux|Eye opening', ['Aucune|None', 'À la douleur|To pain', 'À la parole|To voice', 'Spontanée|Spontaneous']],
    v: ['Réponse verbale|Verbal response', ['Aucune|None', 'Sons incompréhensibles|Incomprehensible sounds', 'Mots inappropriés|Inappropriate words', 'Confuse|Confused', 'Orientée|Oriented']],
    m: ['Réponse motrice|Motor response', ['Aucune|None', 'Extension (décérébration)|Extension', 'Flexion anormale (décortication)|Abnormal flexion', 'Évitement (retrait)|Withdraws from pain', 'Localise la douleur|Localises pain', 'Obéit aux ordres|Obeys commands']]
  };
  var BCS = {
    e: ['Mouvements des yeux|Eye movement', ['Ne suit pas|Does not follow', 'Suit du regard (ex. le visage de la mère)|Follows (e.g. mother\'s face)']],
    v: ['Réponse verbale|Verbal response', ['Aucun cri|No cry', 'Cri anormal ou gémissement|Moan or abnormal cry', 'Cri normal|Cries appropriately']],
    m: ['Réponse motrice|Motor response', ['Aucune réponse ou réponse inadaptée|No or inappropriate response', 'Retire le membre à la douleur|Withdraws limb from pain', 'Localise la douleur|Localises painful stimulus']]
  };
  var sc = null;
  function scores() {
    var s = C().get(), y = C().ageYears(s), au = C().autoSigns(s);
    if (!sc || sc.id !== s.id) {
      var conf = s.signs.indexOf('trouble_conscience') >= 0 || s.signs.indexOf('confusion') >= 0;
      sc = {id: s.id, tab: (y !== null && y < 5) ? 'bcs' : 'gcs', e: 4, v: 5, m: 6, be: 1, bv: 2, bm: 2,
        rr: s.resp || '', sbp: s.bps || '', dbp: s.bpd || '', age: y !== null ? Math.floor(y) : '', ment: conf, conf: conf, urea: '', ureaU: 'mmol'};
    }
    var h = '<h1>🧮 ' + L('Scores médicaux|Medical scores') + '</h1>' + back(backTo()) +
      '<div class="tabs">' + [['gcs', 'Glasgow'], ['bcs', 'Blantyre (<5 ' + L('ans|y') + ')'], ['qsofa', 'qSOFA'], ['curb', 'CURB-65']].map(function (x) {
        return '<button class="tab' + (sc.tab === x[0] ? ' on' : '') + '" data-st="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="scbody"></div>' +
      '<p class="note">' + L('Les scores aident à juger la gravité. Ils ne remplacent pas l\'examen clinique.|Scores help to judge severity. They do not replace clinical examination.') + '</p>';
    C().main.innerHTML = h; bindBack();
    C().main.querySelectorAll('[data-st]').forEach(function (b) { b.onclick = function () { sc.tab = b.dataset.st; scores(); }; });
    drawScore();
  }
  function radios(key, def, val) {
    return '<fieldset class="card"><legend><strong>' + E(L(def[0])) + '</strong></legend>' + def[1].map(function (o, i) {
      var pts = key.charAt(0) === 'b' ? i : i + 1;
      return '<label class="check"><input type="radio" name="' + key + '" value="' + pts + '"' + (val === pts ? ' checked' : '') + '> <b>' + pts + '</b> · ' + E(L(o)) + '</label>';
    }).join('') + '</fieldset>';
  }
  function resultBox(score, max, level, text) {
    var cls = level === 3 ? 'strong' : level === 2 ? 'medium' : 'weak';
    return '<div class="hyp ' + cls + ' score-res"><h3>' + score + ' / ' + max + '</h3><p>' + E(text) + '</p></div>';
  }
  function drawScore() {
    var b = $('scbody'), h = '', res = '';
    if (sc.tab === 'gcs') {
      var g = sc.e + sc.v + sc.m;
      res = resultBox(g, 15, g <= 8 ? 3 : g <= 12 ? 2 : 1, g <= 8 ? L('Coma grave (≤ 8) : protéger les voies aériennes, position latérale de sécurité, référer en urgence.|Severe (≤ 8): protect the airway, recovery position, refer urgently.') :
        g <= 12 ? L('Atteinte modérée (9 à 12) : surveiller de près, chercher la cause (glycémie, paludisme grave, méningite, traumatisme), référer.|Moderate (9–12): monitor closely, look for the cause (glucose, severe malaria, meningitis, trauma), refer.') :
        L('Atteinte légère ou normale (13 à 15) : surveiller l\'évolution.|Mild or normal (13–15): monitor.'));
      h = res + radios('e', GCS.e, sc.e) + radios('v', GCS.v, sc.v) + radios('m', GCS.m, sc.m) +
        '<p class="note">' + L('Chez l\'enfant de moins de 5 ans, préférer l\'échelle de Blantyre.|For children under 5, use the Blantyre scale.') + '</p>';
    } else if (sc.tab === 'bcs') {
      var bl = sc.be + sc.bv + sc.bm;
      res = resultBox(bl, 5, bl <= 2 ? 3 : bl <= 4 ? 2 : 1, bl <= 2 ? L('Coma profond (≤ 2) : urgence vitale. Pensez au paludisme grave et à l\'hypoglycémie, référer.|Deep coma (≤ 2): life-threatening. Think of severe malaria and hypoglycaemia, refer.') :
        bl <= 4 ? L('Conscience altérée (3 ou 4) : signe de gravité, chercher la cause et référer.|Impaired consciousness (3–4): danger sign, look for the cause and refer.') : L('Score normal (5).|Normal score (5).'));
      h = res + radios('be', BCS.e, sc.be) + radios('bv', BCS.v, sc.bv) + radios('bm', BCS.m, sc.bm);
    } else if (sc.tab === 'qsofa') {
      var rr = num(sc.rr), sb = num(sc.sbp), q = (rr !== null && rr >= 22 ? 1 : 0) + (sc.ment ? 1 : 0) + (sb !== null && sb <= 100 ? 1 : 0);
      res = resultBox(q, 3, q >= 2 ? 3 : q === 1 ? 2 : 1, q >= 2 ? L('2 ou plus : risque élevé de sepsis grave. Chercher l\'infection, traiter vite, référer.|2 or more: high risk of poor outcome from sepsis. Find the infection, treat fast, refer.') :
        L('Moins de 2 : ce score ne suffit pas pour écarter un sepsis, surveiller.|Below 2: this does not rule out sepsis, keep monitoring.'));
      h = res + '<div class="card grid">' + inp('rr', L('Fréquence respiratoire (/min)|Respiratory rate (/min)'), sc.rr) + inp('sbp', L('Tension systolique (mmHg)|Systolic BP (mmHg)'), sc.sbp) + '</div>' +
        '<div class="card">' + chk('ment', L('Conscience altérée (Glasgow < 15)|Altered mentation (GCS < 15)'), sc.ment) +
        '<p class="note">' + L('Critères : FR ≥ 22, conscience altérée, TA systolique ≤ 100.|Criteria: RR ≥ 22, altered mentation, SBP ≤ 100.') + '</p></div>';
    } else {
      var u = num(sc.urea), uHigh = u !== null && (sc.ureaU === 'mmol' ? u > 7 : sc.ureaU === 'gl' ? u > 0.42 : u > 19);
      var r2 = num(sc.rr), s2 = num(sc.sbp), d2 = num(sc.dbp), a2 = num(sc.age);
      var c = (sc.conf ? 1 : 0) + (uHigh ? 1 : 0) + (r2 !== null && r2 >= 30 ? 1 : 0) + ((s2 !== null && s2 < 90) || (d2 !== null && d2 <= 60) ? 1 : 0) + (a2 !== null && a2 >= 65 ? 1 : 0);
      res = resultBox(c, 5, c >= 3 ? 3 : c === 2 ? 2 : 1, c >= 3 ? L('3 à 5 : pneumonie grave, hospitaliser (soins intensifs si possible).|3–5: severe pneumonia, admit (consider intensive care).') :
        c === 2 ? L('2 : envisager l\'hospitalisation ou un suivi très rapproché.|2: consider admission or close follow-up.') : L('0 ou 1 : traitement à domicile possible si la situation le permet.|0–1: home treatment may be possible.'));
      h = res + '<div class="card">' + chk('conf', L('Confusion récente|New confusion'), sc.conf) + '</div><div class="card grid">' +
        '<div><label>' + L('Urée|Urea') + '</label><div class="row"><input id="sc_urea" type="number" step="0.01" inputmode="decimal" value="' + E(sc.urea) + '"><select id="sc_ureaU">' +
        [['mmol', 'mmol/L'], ['gl', 'g/L'], ['mg', 'mg/dL (BUN)']].map(function (o) { return '<option value="' + o[0] + '"' + (sc.ureaU === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></div>' +
        inp('rr', L('Fréquence respiratoire (/min)|Respiratory rate (/min)'), sc.rr) + inp('sbp', L('TA systolique|Systolic BP'), sc.sbp) + inp('dbp', L('TA diastolique|Diastolic BP'), sc.dbp) + inp('age', L('Âge (ans)|Age (years)'), sc.age) + '</div>' +
        '<p class="note">' + L('Pour la pneumonie de l\'adulte. Urée > 7 mmol/L (> 0,42 g/L), FR ≥ 30, TAS < 90 ou TAD ≤ 60, âge ≥ 65.|For adult pneumonia. Urea > 7 mmol/L, RR ≥ 30, SBP < 90 or DBP ≤ 60, age ≥ 65.') + '</p>';
    }
    b.innerHTML = h + '<button class="btn" id="sclisten">🔊 ' + C().t('listen') + '</button>';
    b.querySelectorAll('input[type=radio]').forEach(function (r) { r.onchange = function () { sc[r.name] = +r.value; drawScore(); }; });
    b.querySelectorAll('[data-sc]').forEach(function (i) {
      i.onchange = function () { sc[i.dataset.sc] = i.type === 'checkbox' ? i.checked : i.value; drawScore(); };
    });
    var ur = $('sc_urea'); if (ur) { ur.onchange = function () { sc.urea = ur.value; drawScore(); }; $('sc_ureaU').onchange = function (e) { sc.ureaU = e.target.value; drawScore(); }; }
    $('sclisten').onclick = function () { var x = b.querySelector('.score-res'); if (x) C().speak(x.textContent); };
  }
  function inp(k, label, v) { return '<div><label>' + E(label) + '</label><input data-sc="' + k + '" type="number" inputmode="decimal" value="' + E(v) + '"></div>'; }
  function chk(k, label, v) { return '<label class="check"><input type="checkbox" data-sc="' + k + '"' + (v ? ' checked' : '') + '> ' + E(label) + '</label>'; }

  // =====================================================================
  // 2. COURBES DE CROISSANCE (normes OMS 2006)
  // =====================================================================
  var G = {};
  function gtab(k) {
    if (!G[k]) G[k] = window.DK_GROWTH[k].split(';').map(function (r) { return r.split(',').map(Number); });
    return G[k];
  }
  // Valeurs (-3, -2, médiane, +2, +3 ET) pour une clé et une position (mois ou cm), avec interpolation
  function refAt(k, x) {
    var T = gtab(k), start = k.indexOf('wfa') === 0 ? 0 : window.DK_GROWTH[k.slice(0, 3) + '_start'], step = k.indexOf('wfa') === 0 ? 1 : window.DK_GROWTH.step;
    var i = (x - start) / step; if (i < 0 || i > T.length - 1) return null;
    var a = Math.floor(i), f = i - a, r0 = T[a], r1 = T[Math.min(a + 1, T.length - 1)];
    return r0.map(function (v, j) { return v + (r1[j] - v) * f; });
  }
  // Estimation du z-score par interpolation entre les lignes de référence
  function zOf(w, R) {
    var Z = [-3, -2, 0, 2, 3];
    if (w <= R[0]) return -3 - (R[0] - w) / (R[1] - R[0]);
    if (w >= R[4]) return 3 + (w - R[4]) / (R[4] - R[3]);
    for (var j = 0; j < 4; j++) if (w <= R[j + 1]) return Z[j] + (Z[j + 1] - Z[j]) * (w - R[j]) / (R[j + 1] - R[j]);
    return 0;
  }
  var gr = null;
  function growth() {
    var s = C().get(), y = C().ageYears(s);
    if (!gr || gr.id !== s.id) gr = {id: s.id, sex: s.sex || '', months: y !== null ? Math.round(y * 12 * 10) / 10 : '', w: s.weight || '', hgt: s.height || '', pos: (y !== null && y >= 2) ? 'up' : 'down', muac: s.muac || ''};
    var h = '<h1>📈 ' + L('Croissance de l\'enfant (0–5 ans)|Child growth (0–5 years)') + '</h1>' + back(backTo()) +
      '<div class="card grid">' +
      '<div><label>' + C().t('sex') + '</label><select id="g_sex"><option value=""></option><option value="m"' + (gr.sex === 'm' ? ' selected' : '') + '>' + C().t('male') + '</option><option value="f"' + (gr.sex === 'f' ? ' selected' : '') + '>' + C().t('female') + '</option></select></div>' +
      '<div><label>' + L('Âge (mois)|Age (months)') + '</label><input id="g_months" type="number" step="0.1" inputmode="decimal" value="' + E(gr.months) + '"></div>' +
      '<div><label>' + L('Poids (kg)|Weight (kg)') + '</label><input id="g_w" type="number" step="0.1" inputmode="decimal" value="' + E(gr.w) + '"></div>' +
      '<div><label>' + L(TX.height) + '</label><input id="g_hgt" type="number" step="0.1" inputmode="decimal" value="' + E(gr.hgt) + '"></div>' +
      '<div><label>' + L('Mesure|Measured') + '</label><select id="g_pos"><option value="down"' + (gr.pos === 'down' ? ' selected' : '') + '>' + L('Couché (longueur)|Lying (length)') + '</option><option value="up"' + (gr.pos === 'up' ? ' selected' : '') + '>' + L('Debout (taille)|Standing (height)') + '</option></select></div>' +
      '<div><label>' + C().t('muac') + '</label><input id="g_muac" type="number" inputmode="numeric" value="' + E(gr.muac) + '"></div></div>' +
      '<div id="gres"></div><div id="gchart"></div>' +
      '<p class="note">' + L('Normes de croissance de l\'enfant OMS 2006 (tables OMS simplifiées). Le z-score est une estimation entre les lignes de référence.|WHO Child Growth Standards 2006 (simplified tables). The z-score is estimated between reference lines.') + '</p>';
    C().main.innerHTML = h; bindBack();
    ['sex', 'months', 'w', 'hgt', 'pos', 'muac'].forEach(function (k) { $('g_' + k).oninput = $('g_' + k).onchange = function (e) { gr[k] = e.target.value; drawGrowth(); }; });
    drawGrowth();
  }
  function classWH(z) {
    if (z < -3) return [3, L('Malnutrition aiguë sévère (MAS) : poids/taille < -3 z. Chercher les œdèmes et les complications, prise en charge MAS.|Severe acute malnutrition (SAM): weight-for-height < -3 z. Check for oedema and complications, SAM care.')];
    if (z < -2) return [2, L('Malnutrition aiguë modérée (MAM) : entre -3 et -2 z. Supplémentation et suivi.|Moderate acute malnutrition (MAM): between -3 and -2 z. Supplementary feeding and follow-up.')];
    if (z > 3) return [2, L('Obésité : poids/taille > +3 z.|Obesity: weight-for-height > +3 z.')];
    if (z > 2) return [2, L('Surpoids : poids/taille > +2 z.|Overweight: weight-for-height > +2 z.')];
    return [1, L('Poids/taille normal (entre -2 et +2 z).|Normal weight-for-height (between -2 and +2 z).')];
  }
  function classWA(z) {
    if (z < -3) return [3, L('Insuffisance pondérale sévère (poids/âge < -3 z).|Severely underweight (weight-for-age < -3 z).')];
    if (z < -2) return [2, L('Insuffisance pondérale (poids/âge < -2 z).|Underweight (weight-for-age < -2 z).')];
    if (z > 2) return [2, L('Poids/âge élevé : vérifier le poids/taille.|High weight-for-age: check weight-for-height.')];
    return [1, L('Poids/âge normal.|Normal weight-for-age.')];
  }
  function drawGrowth() {
    var out = '', sex = gr.sex, mo = num(gr.months), w = num(gr.w), ht = num(gr.hgt), mu = num(gr.muac);
    if (!sex) { $('gres').innerHTML = '<p class="note">' + L('Choisissez le sexe pour calculer.|Choose the sex to calculate.') + '</p>'; $('gchart').innerHTML = ''; return; }
    var lines = [];
    if (mo !== null && w !== null && mo >= 0 && mo <= 60) {
      var ra = refAt('wfa_' + sex, mo), za = zOf(w, ra), ca = classWA(za);
      lines.push([ca[0], L('Poids pour l\'âge|Weight-for-age') + ' : z ≈ ' + za.toFixed(1), ca[1], L('médiane|median') + ' ' + ra[2].toFixed(1) + ' kg']);
    }
    if (ht !== null && w !== null) {
      // Correction OMS : +0,7 cm si un enfant de moins de 2 ans est mesuré debout, -0,7 cm si un enfant de 2 ans ou plus est mesuré couché
      var h2 = ht, under2 = mo === null ? gr.pos === 'down' : mo < 24;
      if (under2 && gr.pos === 'up') h2 += 0.7; if (!under2 && gr.pos === 'down') h2 -= 0.7;
      var key = under2 ? 'wfl_' + sex : 'wfh_' + sex, rh = refAt(key, Math.round(h2 * 2) / 2);
      if (rh) { var zh = zOf(w, rh), ch = classWH(zh); lines.push([ch[0], L('Poids pour la taille|Weight-for-height') + ' : z ≈ ' + zh.toFixed(1), ch[1], '-3 z = ' + rh[0].toFixed(1) + ' kg · -2 z = ' + rh[1].toFixed(1) + ' kg · ' + L('médiane|median') + ' ' + rh[2].toFixed(1) + ' kg']); }
      else lines.push([1, L('Poids pour la taille|Weight-for-height'), L('Taille hors des tables OMS (45 à 120 cm).|Height outside WHO tables (45–120 cm).'), '']);
    }
    if (mu !== null && (mo === null || (mo >= 6 && mo < 60))) {
      lines.push(mu < 115 ? [3, 'PB / MUAC ' + mu + ' mm', L('Rouge (< 115 mm) : malnutrition aiguë sévère.|Red (< 115 mm): severe acute malnutrition.'), ''] :
        mu < 125 ? [2, 'PB / MUAC ' + mu + ' mm', L('Jaune (115 à 124 mm) : malnutrition aiguë modérée.|Yellow (115–124 mm): moderate acute malnutrition.'), ''] :
        [1, 'PB / MUAC ' + mu + ' mm', L('Vert (≥ 125 mm).|Green (≥ 125 mm).'), '']);
    }
    out = lines.map(function (l) { return '<div class="hyp ' + (l[0] === 3 ? 'strong' : l[0] === 2 ? 'medium' : 'weak') + '"><h3>' + E(l[1]) + '</h3><p>' + E(l[2]) + '</p>' + (l[3] ? '<p class="note">' + E(l[3]) + '</p>' : '') + '</div>'; }).join('');
    $('gres').innerHTML = out || '<p class="note">' + L('Entrez l\'âge, le poids et la taille.|Enter age, weight and height.') + '</p>';
    $('gchart').innerHTML = chartWFA(sex, mo, w);
  }
  // Courbe poids/âge en SVG avec les visites précédentes du même malade (même code)
  function chartWFA(sex, mo, w) {
    var T = gtab('wfa_' + sex), W = 340, H = 230, px = 34, py = 14, maxKg = 30;
    var X = function (m) { return px + m / 60 * (W - px - 8); }, Y = function (kg) { return H - 24 - kg / maxKg * (H - 24 - py); };
    var col = ['#c62828', '#ef6c00', '#2e7d32', '#ef6c00', '#c62828'], lab = ['-3', '-2', '0', '+2', '+3'];
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="gchart" role="img" aria-label="' + E(L('Courbe poids pour l\'âge|Weight-for-age chart')) + '">';
    for (var kg = 0; kg <= maxKg; kg += 5) svg += '<line x1="' + px + '" x2="' + (W - 8) + '" y1="' + Y(kg) + '" y2="' + Y(kg) + '" stroke="#e0e0e0"/><text x="' + (px - 4) + '" y="' + (Y(kg) + 4) + '" font-size="10" text-anchor="end" fill="#555">' + kg + '</text>';
    for (var m = 0; m <= 60; m += 12) svg += '<line y1="' + py + '" y2="' + (H - 24) + '" x1="' + X(m) + '" x2="' + X(m) + '" stroke="#e0e0e0"/><text x="' + X(m) + '" y="' + (H - 10) + '" font-size="10" text-anchor="middle" fill="#555">' + (m / 12) + ' ' + L('an|y') + '</text>';
    for (var j = 0; j < 5; j++) {
      svg += '<polyline fill="none" stroke="' + col[j] + '" stroke-width="' + (j === 2 ? 2 : 1.3) + '" points="' + T.map(function (r, i) { return X(i).toFixed(1) + ',' + Y(r[j]).toFixed(1); }).join(' ') + '"/>' +
        '<text x="' + (W - 6) + '" y="' + (Y(T[60][j]) + 3) + '" font-size="9" fill="' + col[j] + '" text-anchor="end">' + lab[j] + '</text>';
    }
    var s = C().get(), pts = [];
    if (s.code) C().loadAll().forEach(function (c) {
      if (c.code !== s.code || c.id === s.id) return;
      var y = C().ageYears(c), ww = num(c.weight); if (y !== null && ww !== null && y * 12 <= 60) pts.push([y * 12, ww]);
    });
    pts.sort(function (a, b) { return a[0] - b[0]; });
    pts.forEach(function (p) { svg += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3.5" fill="#1565c0" opacity=".6"/>'; });
    if (mo !== null && w !== null && mo <= 60) svg += '<circle cx="' + X(mo) + '" cy="' + Y(w) + '" r="5" fill="#1565c0" stroke="#fff" stroke-width="1.5"/>';
    svg += '<text x="' + px + '" y="10" font-size="10" fill="#333">kg · ' + E(L('Poids pour l\'âge, OMS|Weight-for-age, WHO')) + ' · ' + (sex === 'm' ? C().t('male') : C().t('female')) + '</text></svg>';
    return '<div class="card">' + svg + (pts.length ? '<p class="note">' + L('Points pâles : visites précédentes enregistrées avec le même code.|Pale dots: previous visits saved with the same code.') + '</p>' : '') + '</div>';
  }

  // =====================================================================
  // 3. LECTURE D'UNE PHOTO DE RÉSULTAT
  // =====================================================================
  // [code, noms reconnus (regex), nom affiché, unités et valeurs de référence indicatives adulte]
  var LABS = [
    ['hb', /h[ée]moglobine|\bhb\b|\bhgb\b/i, 'Hémoglobine|Haemoglobin', {'g/dl': [12, 17]}],
    ['ht', /h[ée]matocrite|\bhct?\b/i, 'Hématocrite|Haematocrit', {'%': [36, 52]}],
    ['gb', /leucocytes|globules blancs|\bgb\b|\bwbc\b/i, 'Globules blancs|White cells', {'10^9/l': [4, 10], '/mm3': [4000, 10000], '10^3/µl': [4, 10]}],
    ['pn', /neutrophiles|\bneut/i, 'Neutrophiles|Neutrophils', {'%': [40, 75]}],
    ['ly', /lymphocytes|\blymph/i, 'Lymphocytes|Lymphocytes', {'%': [20, 45]}],
    ['plq', /plaquettes|\bplt\b|thrombocytes/i, 'Plaquettes|Platelets', {'10^9/l': [150, 400], '/mm3': [150000, 400000], '10^3/µl': [150, 400]}],
    ['gly', /glyc[ée]mie|glucose/i, 'Glycémie|Glucose', {'g/l': [0.7, 1.1], 'mmol/l': [3.9, 6.1], 'mg/dl': [70, 110]}],
    ['crea', /cr[ée]atinin/i, 'Créatinine|Creatinine', {'mg/l': [6, 13], 'µmol/l': [53, 115], 'umol/l': [53, 115], 'mg/dl': [0.6, 1.3]}],
    ['uree', /ur[ée]e|\burea\b|\bbun\b/i, 'Urée|Urea', {'g/l': [0.15, 0.45], 'mmol/l': [2.5, 7.5], 'mg/dl': [7, 20]}],
    ['alat', /\balat\b|\balt\b|\bsgpt\b|\bgpt\b/i, 'ALAT|ALT', {'ui/l': [0, 45], 'u/l': [0, 45]}],
    ['asat', /\basat\b|\bast\b|\bsgot\b|\bgot\b/i, 'ASAT|AST', {'ui/l': [0, 40], 'u/l': [0, 40]}],
    ['bili', /bilirubine? totale|bilirubin/i, 'Bilirubine totale|Total bilirubin', {'mg/l': [0, 12], 'µmol/l': [0, 21], 'mg/dl': [0, 1.2]}],
    ['crp', /\bcrp\b|prot[ée]ine c/i, 'CRP|CRP', {'mg/l': [0, 6]}],
    ['na', /sodium|\bna\+/i, 'Sodium|Sodium', {'mmol/l': [135, 145], 'meq/l': [135, 145]}],
    ['k', /potassium|\bk\+/i, 'Potassium|Potassium', {'mmol/l': [3.5, 5.1], 'meq/l': [3.5, 5.1]}],
    ['cd4', /\bcd4\b/i, 'CD4|CD4', {'/mm3': [500, 1500], 'cellules/µl': [500, 1500]}],
    ['vs', /vitesse de s[ée]dimentation|\bvs\b|\besr\b/i, 'VS|ESR', {'mm/h': [0, 20]}]
  ];
  var QUAL = [[/goutte [ée]paisse|\bge\b|frottis|plasmodium|tdr.*palu|paludisme|malaria/i, 'Paludisme (TDR / GE)|Malaria (RDT / smear)'], [/\bvih\b|\bhiv\b/i, 'VIH|HIV'], [/widal/i, 'Widal'], [/hbs ?ag/i, 'AgHBs|HBsAg'], [/\bhcv\b|\bvhc\b/i, 'VHC|HCV'], [/syphilis|\brpr\b|\bvdrl\b|\btpha\b/i, 'Syphilis'], [/grossesse|\bhcg\b|pregnan/i, 'Test de grossesse|Pregnancy test'], [/ziehl|\bbk\b|bacilloscop|genexpert/i, 'Tuberculose (BK / GeneXpert)|Tuberculosis']];
  function normUnit(u) { return (u || '').toLowerCase().replace(/\s/g, '').replace('x', '').replace('µ', 'µ').replace('mm³', 'mm3').replace('giga/l', '10^9/l').replace('g/l', 'g/l'); }
  function flagOf(code, value, unit) {
    var def = LABS.filter(function (x) { return x[0] === code; })[0]; if (!def) return ['', ''];
    var u = normUnit(unit), r = def[3][u], v = num(value);
    if (!r) { var k = Object.keys(def[3])[0]; return ['', L('réf. adulte indicative|adult ref.') + ' ' + def[3][k][0] + '–' + def[3][k][1] + ' ' + k]; }
    return [v === null ? '' : v < r[0] ? 'L' : v > r[1] ? 'H' : '', r[0] + '–' + r[1] + ' ' + u];
  }
  // Repère les paramètres connus dans le texte lu sur la photo
  function parseLab(text) {
    var found = [], seen = {};
    text.split(/\n/).forEach(function (line) {
      LABS.forEach(function (d) {
        if (seen[d[0]] || !d[1].test(line)) return;
        var m = line.replace(d[1], ' ').match(/(\d+(?:[.,]\d+)?)\s*([a-zA-Zµ%\/\^0-9³.]*)/);
        if (!m) return; seen[d[0]] = 1;
        var unit = (m[2] || '').replace(/^[.]/, ''), fl = flagOf(d[0], m[1], unit);
        found.push({code: d[0], name: L(d[2]), value: m[1].replace(',', '.'), unit: unit, flag: fl[0], ref: fl[1]});
      });
      QUAL.forEach(function (q) {
        var nm = L(q[1]); if (seen[nm] || !q[0].test(line)) return;
        var v = /n[ée]gati|negati|absence|non r[ée]acti/i.test(line) ? L('Négatif|Negative') : /positi|pr[ée]sence|r[ée]actif|\+/i.test(line) ? L('Positif|Positive') : '';
        if (!v) return; seen[nm] = 1; found.push({code: 'q', name: nm, value: v, unit: '', flag: /Posit/.test(v) ? 'H' : '', ref: ''});
      });
    });
    return found;
  }
  var ph = {img: '', text: '', rows: [], busy: false};
  function photo() {
    var s = C().get(); if (!ph.forId || ph.forId !== s.id) ph = {forId: s.id, img: '', text: '', rows: (s.labs || []).slice(), busy: false};
    var h = '<h1>📷 ' + L('Photo d\'un résultat d\'analyses|Photo of a lab result') + '</h1>' + back(backTo()) +
      '<div class="card"><p>' + L('Prenez en photo le bulletin, bien à plat et bien éclairé. Diagnoki lit le texte sur votre appareil, puis vous vérifiez chaque valeur.|Take a photo of the report, flat and well lit. Diagnoki reads the text on your device, then you check each value.') + '</p>' +
      '<label class="btn primary" style="display:inline-block">📷 ' + L('Prendre ou choisir une photo|Take or choose a photo') + '<input id="ph_file" type="file" accept="image/*" capture="environment" hidden></label>' +
      (ph.img ? '<img src="' + ph.img + '" alt="" class="ph-img"><button class="btn" id="ph_ocr"' + (ph.busy ? ' disabled' : '') + '>🔎 ' + L('Lire le texte de la photo|Read the text') + '</button>' : '') +
      '<div id="ph_status" class="note"></div>' +
      '<p class="note">' + L('La lecture automatique demande internet la première fois (environ 10 Mo). La photo ne quitte pas l\'appareil.|Automatic reading needs internet the first time (about 10 MB). The photo stays on the device.') + '</p></div>' +
      '<h2>' + L('Valeurs à vérifier|Values to check') + '</h2><div class="card" id="ph_rows"></div>' +
      '<button class="btn" id="ph_add">＋ ' + L('Ajouter une ligne à la main|Add a line by hand') + '</button>' +
      (ph.text ? '<details class="card"><summary>' + L('Texte lu sur la photo|Text read from the photo') + '</summary><pre class="ph-text">' + E(ph.text) + '</pre></details>' : '') +
      '<div class="rule">' + L('Vérifiez chaque valeur sur le bulletin original. Les valeurs de référence sont indicatives pour l\'adulte : utilisez celles de votre laboratoire.|Check each value against the original report. Reference values are indicative for adults: use your laboratory\'s own.') + '</div>' +
      '<button class="btn primary big" id="ph_save">✓ ' + L('Joindre à la consultation|Attach to the consultation') + '</button>';
    C().main.innerHTML = h; bindBack(); drawRows();
    $('ph_file').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var rd = new FileReader(); rd.onload = function () { shrink(rd.result, function (d) { ph.img = d; photo(); }); }; rd.readAsDataURL(f);
    };
    var o = $('ph_ocr'); if (o) o.onclick = runOcr;
    $('ph_add').onclick = function () { syncRows(); ph.rows.push({code: 'x', name: '', value: '', unit: '', flag: '', ref: ''}); drawRows(); };
    $('ph_save').onclick = function () {
      syncRows(); var st = C().get(); st.labs = ph.rows.filter(function (r) { return r.name && r.value; });
      C().toast(L('Résultats joints|Results attached')); C().go(fromResults ? 'results' : (st.signs.length ? 'results' : 'consult'));
    };
  }
  function shrink(dataUrl, cb) {
    var im = new Image(); im.onload = function () {
      var k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = im.width * k; cv.height = im.height * k; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      cb(cv.toDataURL('image/jpeg', 0.85));
    }; im.onerror = function () { cb(dataUrl); }; im.src = dataUrl;
  }
  function drawRows() {
    $('ph_rows').innerHTML = ph.rows.length ? ph.rows.map(function (r, i) {
      return '<div class="lab-row" data-i="' + i + '"><input data-f="name" value="' + E(r.name) + '" placeholder="' + E(L('Examen|Test')) + '">' +
        '<input data-f="value" value="' + E(r.value) + '" placeholder="' + E(L('Valeur|Value')) + '"><input data-f="unit" value="' + E(r.unit) + '" placeholder="' + E(L('Unité|Unit')) + '">' +
        '<span class="lvl ' + (r.flag === 'H' ? 'hi' : r.flag === 'L' ? 'lo' : '') + '">' + (r.flag === 'H' ? '↑' : r.flag === 'L' ? '↓' : '') + '</span><button class="btn small danger" data-rm="' + i + '">✕</button>' +
        (r.ref ? '<span class="note lab-ref">' + E(r.ref) + '</span>' : '') + '</div>';
    }).join('') : '<p class="note">' + L('Aucune valeur pour l\'instant.|No values yet.') + '</p>';
    $('ph_rows').querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { syncRows(); ph.rows.splice(+b.dataset.rm, 1); drawRows(); }; });
    $('ph_rows').querySelectorAll('input').forEach(function (i) { i.onchange = function () { syncRows(); drawRows(); }; });
  }
  function syncRows() {
    var box = $('ph_rows'); if (!box) return;
    box.querySelectorAll('.lab-row').forEach(function (row) {
      var r = ph.rows[+row.dataset.i]; row.querySelectorAll('[data-f]').forEach(function (i) { r[i.dataset.f] = i.value; });
      if (r.code && r.code !== 'q' && r.code !== 'x') { var f = flagOf(r.code, r.value, r.unit); r.flag = f[0]; r.ref = f[1]; }
      else if (r.code === 'x') { var d = LABS.filter(function (x) { return x[1].test(r.name); })[0]; if (d) { r.code = d[0]; var f2 = flagOf(d[0], r.value, r.unit); r.flag = f2[0]; r.ref = f2[1]; } }
    });
  }
  function loadScript(src, cb) {
    if (window.Tesseract) return cb(true);
    var sc2 = document.createElement('script'); sc2.src = src; sc2.onload = function () { cb(!!window.Tesseract); }; sc2.onerror = function () { cb(false); }; document.head.appendChild(sc2);
  }
  function runOcr() {
    var st = $('ph_status'); ph.busy = true; $('ph_ocr').disabled = true;
    st.textContent = L('Préparation de la lecture…|Preparing…');
    loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js', function (ok) {
      if (!ok) { ph.busy = false; st.textContent = L('Lecture impossible sans internet. Vous pouvez entrer les valeurs à la main.|Reading needs internet. You can type the values by hand.'); $('ph_ocr').disabled = false; return; }
      window.Tesseract.recognize(ph.img, 'fra+eng', {logger: function (m) { if (m.status && st) st.textContent = L('Lecture en cours|Reading') + ' … ' + Math.round((m.progress || 0) * 100) + ' %'; }})
        .then(function (res) {
          ph.busy = false; ph.text = res.data.text || '';
          var f = parseLab(ph.text), have = {};
          ph.rows.forEach(function (r) { have[r.name] = 1; });
          f.forEach(function (r) { if (!have[r.name]) ph.rows.push(r); });
          photo(); $('ph_status').textContent = f.length ? f.length + ' ' + L('valeurs trouvées : vérifiez-les.|values found: please check them.') : L('Aucune valeur reconnue. Essayez une photo plus nette ou entrez les valeurs à la main.|No values recognised. Try a sharper photo or type them by hand.');
        }).catch(function () { ph.busy = false; st.textContent = L('La lecture a échoué. Entrez les valeurs à la main.|Reading failed. Type the values by hand.'); $('ph_ocr').disabled = false; });
    });
  }

  // =====================================================================
  // 4. LETTRE DE RÉFÉRENCE
  // =====================================================================
  function referralText(s, f) {
    var c = C(), r = c.analyse(s), au = r.auto, y = c.ageYears(s), lines = [];
    var dz = s.dangers.concat(au.dangers.filter(function (d) { return s.dangers.indexOf(d) < 0; }));
    lines.push(L('LETTRE DE RÉFÉRENCE|REFERRAL LETTER') + ' · ' + new Date().toLocaleString());
    lines.push(L('De|From') + ' : ' + (f.from || '—') + (f.author ? ' · ' + f.author : '') + (f.contact ? ' · ' + f.contact : ''));
    lines.push(L('À|To') + ' : ' + (f.to || '—'));
    lines.push('');
    lines.push(L('Malade|Patient') + ' : ' + (s.code || '—') + ' · ' + (s.age ? s.age + ' ' + c.t({y: 'years', m: 'months', d: 'days'}[s.ageUnit]) : '') + (s.sex ? ' · ' + c.t(s.sex === 'm' ? 'male' : 'female') : '') + (s.preg ? ' · ' + c.t('pregnant') : '') + (s.weight ? ' · ' + s.weight + ' kg' : '') + (s.height ? ' · ' + s.height + ' cm' : ''));
    lines.push(L('Motif de la référence|Reason for referral') + ' : ' + (f.reason || '—'));
    var v = [];
    if (s.temp) v.push('T ' + s.temp + ' °C'); if (s.pulse) v.push(L('Pouls|Pulse') + ' ' + s.pulse); if (s.resp) v.push('FR ' + s.resp); if (s.bps) v.push('TA ' + s.bps + '/' + (s.bpd || '?')); if (s.spo2) v.push('SpO2 ' + s.spo2 + ' %'); if (s.muac) v.push('PB ' + s.muac + ' mm');
    if (v.length) lines.push(c.t('vitals') + ' : ' + v.join(' · '));
    if (dz.length) lines.push('⚠ ' + c.t('dangers') + ' : ' + dz.map(function (d) { var x = c.DANGERS.filter(function (z) { return z.code === d; })[0]; return x ? c.nm(x.names) : d; }).join(' ; '));
    var sg = s.signs.concat(au.signs.filter(function (x) { return s.signs.indexOf(x) < 0; }));
    if (sg.length) lines.push(c.t('signs') + ' : ' + sg.map(function (x) { return c.SIGNS[x] ? c.nm(c.SIGNS[x].names) : x; }).join(', '));
    if (s.labs && s.labs.length) lines.push(L('Résultats|Results') + ' : ' + s.labs.map(function (x) { return x.name + ' ' + x.value + ' ' + (x.unit || '') + (x.flag === 'H' ? ' ↑' : x.flag === 'L' ? ' ↓' : ''); }).join(' ; '));
    if (s.diag) lines.push(L('Diagnostic retenu par le soignant|Clinician\'s diagnosis') + ' : ' + s.diag);
    if (r.hyps.length) lines.push(L('Hypothèses (aide Diagnoki)|Hypotheses (Diagnoki aid)') + ' : ' + r.hyps.slice(0, 3).map(function (x) { return c.nm(x.d.names); }).join(', '));
    lines.push(L('Traitement déjà donné|Treatment already given') + ' : ' + (f.treat || (s.rx && s.rx.length ? s.rx.map(function (x) { return x.name + ' ' + x.dose; }).join(' ; ') : '—')));
    if (f.transport) lines.push(L('Transport|Transport') + ' : ' + f.transport);
    lines.push('');
    lines.push(L('Merci de nous faire un retour (contre-référence).|Please send us feedback (counter-referral).'));
    lines.push(L('Rédigé avec Diagnoki (APSA), outil d\'aide à la décision. La décision reste celle du soignant.|Written with Diagnoki (APSA), a decision-support tool. The decision remains the clinician\'s.'));
    return lines.join('\n');
  }
  function referral() {
    var s = C().get(), f = store('dk_ref') || {};
    f = {from: f.from || '', author: f.author || '', contact: f.contact || '', to: s.refTo || '', reason: s.refReason || '', treat: s.refTreat || '', transport: s.refTransport || ''};
    var h = '<h1>📨 ' + L('Lettre de référence|Referral letter') + '</h1>' + back(backTo()) +
      '<div class="card grid no-print">' +
      tf('from', L('Structure qui réfère|Referring facility'), f.from) + tf('author', L('Nom et fonction du soignant|Clinician name and role'), f.author) +
      tf('contact', L('Contact de la structure|Facility contact'), f.contact) + tf('to', L('Référé vers (hôpital, service)|Referred to (hospital, ward)'), f.to) +
      tf('reason', L('Motif de la référence|Reason for referral'), f.reason) + tf('treat', L('Traitement déjà donné (produit, dose, heure)|Treatment given (drug, dose, time)'), f.treat) +
      tf('transport', L('Transport et accompagnant|Transport and escort'), f.transport) + '</div>' +
      '<p class="note no-print">' + L('Le nom de la structure et du soignant sont gardés pour la prochaine lettre. Évitez d\'écrire le nom du malade si le message passe par un canal non sécurisé.|Facility and clinician names are kept for next time. Avoid writing the patient\'s name on an unsecured channel.') + '</p>' +
      '<div class="letter" id="letter"></div>' +
      '<div class="no-print"><button class="btn primary" id="rf_print">🖨 ' + C().t('print') + '</button>' + shareButtons('rf') + '</div>';
    C().main.innerHTML = h; bindBack();
    function draw() { $('letter').innerHTML = '<img src="logo-apsa.png" alt="APSA" class="letter-logo"><pre>' + E(referralText(s, f)) + '</pre>'; }
    C().main.querySelectorAll('[data-tf]').forEach(function (i) {
      i.oninput = function () {
        f[i.dataset.tf] = i.value;
        store('dk_ref', {from: f.from, author: f.author, contact: f.contact});
        s.refTo = f.to; s.refReason = f.reason; s.refTreat = f.treat; s.refTransport = f.transport; draw();
      };
    });
    draw();
    $('rf_print').onclick = function () { try { window.print(); } catch (e) {} };
    bindShare('rf', L('Lettre de référence|Referral letter') + ' ' + (s.code || ''), function () { return referralText(s, f); });
  }
  function tf(k, label, v) { return '<div><label>' + E(label) + '</label><input data-tf="' + k + '" value="' + E(v) + '"></div>'; }

  // =====================================================================
  // 5. CARTE QR DU MALADE
  // =====================================================================
  function qrSvg(text) {
    if (!window.qrcode) return '';
    var q = window.qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(text))); q.make();
    return q.createSvgTag({cellSize: 4, margin: 2, scalable: true});
  }
  function qrcard() {
    var s = C().get(), k = store('dk_card_' + (s.code || '_')) || {};
    var f = {code: s.code || k.code || '', year: k.year || (C().ageYears(s) !== null ? String(new Date().getFullYear() - Math.floor(C().ageYears(s))) : ''), sex: s.sex || k.sex || '',
      blood: k.blood || '', allergy: k.allergy || '', chronic: k.chronic || '', meds: k.meds || '', vacc: k.vacc || '', facility: k.facility || ((store('dk_ref') || {}).from || '')};
    var h = '<h1>🪪 ' + L('Carte QR du malade|Patient QR card') + '</h1>' + back(backTo()) +
      '<div class="card grid no-print">' + qf('code', L('Code du malade|Patient code'), f.code) + qf('year', L('Année de naissance|Year of birth'), f.year) +
      '<div><label>' + C().t('sex') + '</label><select data-qf="sex"><option value=""></option><option value="m"' + (f.sex === 'm' ? ' selected' : '') + '>' + C().t('male') + '</option><option value="f"' + (f.sex === 'f' ? ' selected' : '') + '>' + C().t('female') + '</option></select></div>' +
      qf('blood', L('Groupe sanguin et rhésus|Blood group'), f.blood) + qf('allergy', L('Allergies|Allergies'), f.allergy) + qf('chronic', L('Maladies chroniques|Chronic conditions'), f.chronic) +
      qf('meds', L('Traitement au long cours|Long-term treatment'), f.meds) + qf('vacc', L('Vaccins (ou n° de carnet)|Vaccines (or card no.)'), f.vacc) + qf('facility', L('Structure de suivi|Follow-up facility'), f.facility) + '</div>' +
      '<div class="rule no-print">' + L('Toute personne qui scanne ce QR peut lire ces informations. N\'y mettez que ce que le malade accepte de montrer. Pas de nom ni de statut VIH sans son accord.|Anyone who scans this QR can read it. Only put what the patient agrees to show. No name or HIV status without consent.') + '</div>' +
      '<div class="qr-card" id="qrc"></div>' +
      '<div class="no-print"><button class="btn primary" id="qr_print">🖨 ' + C().t('print') + '</button><button class="btn" id="qr_save">💾 ' + C().t('save') + '</button></div>';
    C().main.innerHTML = h; bindBack();
    function text() {
      return 'DIAGNOKI · ' + L('Carte malade|Patient card') + '\n' + L('Code|Code') + ': ' + (f.code || '—') +
        (f.year ? '\n' + L('Né(e) en|Born') + ': ' + f.year : '') + (f.sex ? '\n' + C().t('sex') + ': ' + C().t(f.sex === 'm' ? 'male' : 'female') : '') +
        (f.blood ? '\n' + L('Groupe sanguin|Blood group') + ': ' + f.blood : '') + (f.allergy ? '\n' + L('Allergies|Allergies') + ': ' + f.allergy : '') +
        (f.chronic ? '\n' + L('Maladies chroniques|Chronic') + ': ' + f.chronic : '') + (f.meds ? '\n' + L('Traitement|Treatment') + ': ' + f.meds : '') +
        (f.vacc ? '\n' + L('Vaccins|Vaccines') + ': ' + f.vacc : '') + (f.facility ? '\n' + L('Suivi|Follow-up') + ': ' + f.facility : '') +
        '\n' + L('Mis à jour|Updated') + ': ' + new Date().toLocaleDateString();
    }
    function draw() {
      $('qrc').innerHTML = '<div class="qr-head"><img src="logo-apsa.png" alt="APSA"><div><strong>Diagnoki</strong><br><span>' + L('Carte du malade|Patient card') + '</span></div></div>' +
        '<div class="qr-body"><div class="qr-img">' + qrSvg(text()) + '</div><div class="qr-info"><strong>' + E(f.code || '—') + '</strong>' +
        (f.year ? '<br>' + L('Né(e) en|Born') + ' ' + E(f.year) : '') + (f.blood ? '<br>🩸 ' + E(f.blood) : '') + (f.allergy ? '<br>⚠ ' + E(f.allergy) : '') + '</div></div>' +
        '<div class="qr-foot">www.apsasante.com · contact@apsasante.com</div>';
    }
    C().main.querySelectorAll('[data-qf]').forEach(function (i) { i.oninput = i.onchange = function () { f[i.dataset.qf] = i.value; draw(); }; });
    draw();
    $('qr_print').onclick = function () { try { window.print(); } catch (e) {} };
    $('qr_save').onclick = function () { store('dk_card_' + (f.code || '_'), f); C().toast(C().t('saved_ok')); };
  }
  function qf(k, label, v) { return '<div><label>' + E(label) + '</label><input data-qf="' + k + '" value="' + E(v) + '"></div>'; }

  // =====================================================================
  // 6. RAPPELS DE RENDEZ-VOUS
  // =====================================================================
  var REASONS = ['Contrôle|Follow-up visit', 'Résultats d\'analyses|Lab results', 'Vaccination|Vaccination', 'Consultation prénatale (CPN)|Antenatal visit', 'Suivi nutritionnel|Nutrition follow-up',
    'Renouvellement du traitement (VIH, TB, HTA, diabète…)|Treatment refill (HIV, TB, hypertension, diabetes…)', 'Pansement|Wound dressing', 'Autre|Other'];
  function rdvList() { return store('dk_rdv') || []; }
  function dayStr(d) { return d.toISOString().slice(0, 10); }
  function dueRdv() { var t = dayStr(new Date()); return rdvList().filter(function (r) { return !r.done && r.date <= t; }); }
  function notifyToday() {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      var t = dayStr(new Date()), k = 'dk_notified_' + t; if (localStorage.getItem(k)) return;
      var d = dueRdv(); if (!d.length) return;
      new Notification('Diagnoki', {body: d.length + ' ' + L('rendez-vous aujourd\'hui ou en retard|appointments today or overdue'), icon: 'icone-192.png'});
      localStorage.setItem(k, '1');
    } catch (e) {}
  }
  function ics(r) {
    var dt = r.date.replace(/-/g, '') + 'T' + (r.time || '08:00').replace(':', '') + '00';
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//APSA//Diagnoki//FR', 'BEGIN:VEVENT', 'UID:' + r.id + '@diagnoki', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART:' + dt, 'DURATION:PT30M', 'SUMMARY:' + L('Rendez-vous|Appointment') + ' ' + (r.code || '') + ' · ' + L(r.reason), 'DESCRIPTION:' + (r.note || '').replace(/\n/g, ' '),
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Diagnoki', 'END:VALARM', 'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:Diagnoki', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], {type: 'text/calendar'})); a.download = 'rendez-vous-' + (r.code || 'diagnoki') + '.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
  }
  function rdvMsg(r) {
    return L('Bonjour. Rappel de votre rendez-vous|Hello. Reminder of your appointment') + ' : ' + new Date(r.date + 'T' + (r.time || '08:00')).toLocaleString([], {dateStyle: 'full', timeStyle: 'short'}) +
      ' · ' + L(r.reason) + (r.place ? ' · ' + r.place : '') + '. ' + L('Merci de venir avec votre carnet.|Please bring your health card.');
  }
  function rdv() {
    var s = C().get(), list = rdvList().sort(function (a, b) { return (a.done - b.done) || (a.date + a.time).localeCompare(b.date + b.time); });
    var tom = new Date(Date.now() + 7 * 864e5), today = dayStr(new Date());
    var h = '<h1>⏰ ' + L('Rendez-vous|Appointments') + '</h1>' + back(backTo()) +
      '<div class="card"><h2>' + L('Nouveau rendez-vous|New appointment') + '</h2><div class="grid">' +
      '<div><label>' + L('Code du malade|Patient code') + '</label><input id="r_code" value="' + E(s.code || '') + '"></div>' +
      '<div><label>' + L('Date|Date') + '</label><input id="r_date" type="date" value="' + dayStr(tom) + '"></div>' +
      '<div><label>' + L('Heure|Time') + '</label><input id="r_time" type="time" value="08:00"></div>' +
      '<div><label>' + L('Motif|Reason') + '</label><select id="r_reason">' + REASONS.map(function (x) { return '<option value="' + E(x) + '">' + E(L(x)) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + L('Lieu|Place') + '</label><input id="r_place" value="' + E((store('dk_ref') || {}).from || '') + '"></div>' +
      '<div><label>' + L('Note|Note') + '</label><input id="r_note"></div></div>' +
      '<button class="btn primary" id="r_add">＋ ' + L('Enregistrer|Save') + '</button>' +
      ('Notification' in window && Notification.permission === 'default' ? '<button class="btn" id="r_notif">🔔 ' + L('Autoriser les rappels|Allow reminders') + '</button>' : '') +
      '<p class="note">' + L('Diagnoki vous rappelle les rendez-vous à l\'ouverture. Pour une vraie alarme sur le téléphone, touchez 📅 pour l\'ajouter au calendrier (rappel la veille et 1 h avant).|Diagnoki reminds you when it opens. For a real phone alarm, tap 📅 to add it to the calendar (reminder the day before and 1 h before).') + '</p></div>' +
      '<h2>' + L('Liste|List') + ' (' + list.filter(function (r) { return !r.done; }).length + ')</h2>';
    if (!list.length) h += '<p class="note">' + L('Aucun rendez-vous.|No appointments.') + '</p>';
    list.forEach(function (r) {
      var late = !r.done && r.date < today, now = !r.done && r.date === today;
      h += '<div class="list-item' + (r.done ? ' done' : late ? ' late' : now ? ' now' : '') + '"><div><strong>' + E(r.date) + ' ' + E(r.time || '') + '</strong> · ' + E(r.code || '—') +
        (late ? ' · <span class="badge-late">' + L('en retard|overdue') + '</span>' : now ? ' · <span class="badge-now">' + L('aujourd\'hui|today') + '</span>' : '') +
        '<br><span class="note">' + E(L(r.reason)) + (r.note ? ' · ' + E(r.note) : '') + '</span></div><div class="row" style="flex:0 0 auto">' +
        '<button class="btn small" data-ics="' + r.id + '" title="' + E(L('Ajouter au calendrier|Add to calendar')) + '">📅</button>' +
        '<button class="btn small" data-wa="' + r.id + '" title="WhatsApp">💬</button>' +
        '<button class="btn small" data-done="' + r.id + '">' + (r.done ? '↺' : '✓') + '</button><button class="btn small danger" data-rdel="' + r.id + '">✕</button></div></div>';
    });
    C().main.innerHTML = h; bindBack();
    var find = function (id) { return rdvList().filter(function (r) { return r.id === id; })[0]; };
    $('r_add').onclick = function () {
      var r = {id: 'r' + Date.now(), code: $('r_code').value.trim(), date: $('r_date').value, time: $('r_time').value, reason: $('r_reason').value, place: $('r_place').value.trim(), note: $('r_note').value.trim(), done: false};
      if (!r.date) { C().toast(L('Choisissez une date|Choose a date')); return; }
      var l = rdvList(); l.push(r); store('dk_rdv', l); C().toast(C().t('saved_ok')); rdv();
    };
    var nb = $('r_notif'); if (nb) nb.onclick = function () { Notification.requestPermission().then(function () { rdv(); }); };
    C().main.querySelectorAll('[data-ics]').forEach(function (b) { b.onclick = function () { ics(find(b.dataset.ics)); }; });
    C().main.querySelectorAll('[data-wa]').forEach(function (b) { b.onclick = function () { share('Diagnoki', rdvMsg(find(b.dataset.wa))); }; });
    C().main.querySelectorAll('[data-done]').forEach(function (b) { b.onclick = function () { var l = rdvList(); l.forEach(function (r) { if (r.id === b.dataset.done) r.done = !r.done; }); store('dk_rdv', l); rdv(); }; });
    C().main.querySelectorAll('[data-rdel]').forEach(function (b) {
      b.onclick = function () { if (b.dataset.sure) { store('dk_rdv', rdvList().filter(function (r) { return r.id !== b.dataset.rdel; })); rdv(); } else { b.dataset.sure = '1'; b.textContent = C().t('delete_') + ' ?'; } };
    });
  }

  // =====================================================================
  // 7. ALERTES D'ÉPIDÉMIE (à partir des consultations enregistrées sur cet appareil)
  // =====================================================================
  // Maladies à notification immédiate : 1 cas suspect suffit. Seuils indicatifs : à vérifier avec le guide national SIMR/IDSR.
  var IMMEDIATE = ['cholera', 'ebola', 'marburg', 'lassa', 'fievre_jaune', 'peste', 'polio_pfa', 'rage', 'mpox', 'rougeole', 'diphterie', 'tetanos_nn', 'meningite', 'chikungunya', 'dengue'];
  var CLUSTER = {shigellose: 3, typhoide: 5, gastro_enterite: 10, coqueluche: 3, varicelle: 5, hepatite_a_e: 3, covid: 5, grippe: 10, palu_grave: 5, meningite: 2, rougeole: 3, tha: 1, conjonctivite: 10, intox_alimentaire: 3};
  var aw = {days: 7};
  function caseOf(c) {
    var C0 = C(), d = null;
    if (c.diag) { var n = C0.norm(c.diag); d = C0.DISEASES.filter(function (x) { return x.names.some(function (y) { return C0.norm(y) === n; }); })[0]; if (d) return {d: d, conf: true}; }
    var r = C0.analyse(c); if (r.hyps[0] && C0.lvl(r.hyps[0].score) === 'strong') return {d: r.hyps[0].d, conf: false};
    return null;
  }
  function alerts() {
    var c = C(), since = Date.now() - aw.days * 864e5, zones = {}, watch = {};
    IMMEDIATE.forEach(function (k) { watch[k] = 1; }); Object.keys(CLUSTER).forEach(function (k) { watch[k] = 1; });
    c.loadAll().forEach(function (x) {
      if (new Date(x.date).getTime() < since) return;
      var k = caseOf(x); if (!k || !watch[k.d.id]) return;
      var z = (x.zone || '').trim() || L('Aire non précisée|Area not given');
      zones[z] = zones[z] || {}; var e = zones[z][k.d.id] = zones[z][k.d.id] || {d: k.d, n: 0, conf: 0}; e.n++; if (k.conf) e.conf++;
    });
    var rows = [], zl = Object.keys(zones);
    zl.forEach(function (z) {
      Object.keys(zones[z]).forEach(function (id) {
        var e = zones[z][id], imm = IMMEDIATE.indexOf(id) >= 0, thr = CLUSTER[id], lvl = imm ? 3 : (thr && e.n >= thr ? 2 : 1);
        rows.push({z: z, e: e, lvl: lvl, thr: imm ? 1 : thr});
      });
    });
    rows.sort(function (a, b) { return b.lvl - a.lvl || b.e.n - a.e.n; });
    var zLvl = {}; rows.forEach(function (r) { zLvl[r.z] = Math.max(zLvl[r.z] || 0, r.lvl); });
    var h = '<h1>🗺 ' + L('Alertes d\'épidémie|Outbreak alerts') + '</h1>' + back('home') +
      '<div class="tabs">' + [7, 14, 30].map(function (d) { return '<button class="tab' + (aw.days === d ? ' on' : '') + '" data-days="' + d + '">' + d + ' ' + L('jours|days') + '</button>'; }).join('') + '</div>' +
      '<div class="zone-map">' + (zl.length ? zl.map(function (z) {
        var n = Object.keys(zones[z]).reduce(function (a, k) { return a + zones[z][k].n; }, 0);
        return '<div class="zone z' + zLvl[z] + '"><strong>' + E(z) + '</strong><span>' + n + ' ' + L('cas|cases') + '</span></div>';
      }).join('') : '<p class="note">' + L('Aucun cas de maladie sous surveillance sur cette période.|No cases of notifiable diseases in this period.') + '</p>') + '</div>' +
      '<div class="legend"><span class="z3">■</span> ' + L('alerte immédiate|immediate alert') + ' <span class="z2">■</span> ' + L('seuil dépassé|threshold reached') + ' <span class="z1">■</span> ' + L('sous le seuil|below threshold') + '</div>';
    rows.forEach(function (r) {
      h += '<div class="hyp ' + (r.lvl === 3 ? 'strong' : r.lvl === 2 ? 'medium' : 'weak') + '"><h3>' + E(c.nm(r.e.d.names)) + '<span class="badge">' + r.e.n + '</span></h3>' +
        '<div class="meta">' + E(r.z) + ' · ' + r.e.conf + ' ' + L('retenu(s) par le soignant|confirmed by clinician') + ' · ' + (r.e.n - r.e.conf) + ' ' + L('suspect(s) selon Diagnoki|suspected by Diagnoki') + '</div>' +
        '<p>' + (r.lvl === 3 ? L('Maladie à notification immédiate : prévenir la zone de santé dans les 24 heures, isoler si besoin, prélever selon le protocole.|Immediately notifiable: inform the health district within 24 hours, isolate if needed, sample per protocol.') :
          r.lvl === 2 ? L('Seuil indicatif atteint (|Indicative threshold reached (') + r.thr + L(' cas) : vérifier les cas et prévenir la zone de santé.| cases): check the cases and inform the district.') : L('Sous le seuil indicatif (|Below indicative threshold (') + r.thr + L(' cas). Continuer la surveillance.| cases). Keep monitoring.')) + '</p></div>';
    });
    h += '<div class="no-print">' + shareButtons('al') + '</div>' +
      '<p class="note">' + L('Calculé à partir des consultations enregistrées sur cet appareil, avec l\'aire de santé saisie. Les seuils sont indicatifs : suivez le guide national de surveillance (SIMR). Une carte commune à plusieurs centres demandera un serveur (étape de supervision).|Computed from consultations saved on this device, using the health area entered. Thresholds are indicative: follow your national surveillance guide (IDSR). A map shared by several centres will need a server (supervision step).') + '</p>';
    C().main.innerHTML = h; bindBack();
    C().main.querySelectorAll('[data-days]').forEach(function (b) { b.onclick = function () { aw.days = +b.dataset.days; alerts(); }; });
    bindShare('al', L('Alerte épidémiologique|Outbreak alert'), function () {
      return L('Rapport de surveillance Diagnoki|Diagnoki surveillance report') + ' · ' + aw.days + ' ' + L('derniers jours|last days') + ' · ' + new Date().toLocaleDateString() + '\n' +
        (rows.length ? rows.map(function (r) { return (r.lvl === 3 ? '🔴 ' : r.lvl === 2 ? '🟠 ' : '🟢 ') + c.nm(r.e.d.names) + ' · ' + r.z + ' : ' + r.e.n + ' ' + L('cas|cases') + ' (' + r.e.conf + ' ' + L('retenus|confirmed') + ')'; }).join('\n') : L('Aucun cas.|No cases.'));
    });
  }

  window.DK_SCREENS = {scores: scores, growth: growth, photo: photo, referral: referral, qrcard: qrcard, rdv: rdv, alerts: alerts};
  window.DK_TOOLS_TEST = {zOf: zOf, refAt: refAt, parseLab: parseLab, referralText: referralText, IMMEDIATE: IMMEDIATE, CLUSTER: CLUSTER};
})();
