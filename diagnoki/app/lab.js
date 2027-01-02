/* Diagnoki · étape 3 : module laboratoire. Modes opératoires (SOP), contrôle qualité (Levey-Jennings, Westgard,
   températures), banque de sang, réactifs et stocks avec stock tampon et bon de commande. APSA.
   Données gardées sur l'appareil (localStorage). */
(function () {
  'use strict';
  var C = function () { return window.DK_CTX; };
  function L(s) { return s ? C().nm2(String(s).split('|')) : ''; }
  function E(s) { return C().esc(s); }
  function $(id) { return document.getElementById(id); }
  function num(v) { var x = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.')); return isNaN(x) ? null : x; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function today() { return new Date().toISOString().slice(0, 10); }
  function days(a, b) { return Math.round((new Date(b) - new Date(a)) / 864e5); }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e4); }
  function head(title, back) { return '<h1>' + title + '</h1><button class="btn small" data-lb="' + (back || 'lab') + '">← ' + L('Retour|Back') + '</button>'; }
  function bindHead() { C().main.querySelectorAll('[data-lb]').forEach(function (b) { b.onclick = function () { C().go(b.dataset.lb); }; }); }
  function share(title, text) {
    return {wa: function () { window.open('https://wa.me/?text=' + encodeURIComponent(text()), '_blank'); },
      mail: function () { location.href = 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text()); }};
  }
  function twoTap(b, fn) { if (b.dataset.sure) fn(); else { b.dataset.sure = '1'; b.textContent = C().t('delete_') + ' ?'; } }

  // ---------- Accueil du laboratoire ----------
  function lab() {
    var st = stockStatus(), bb = bloodStatus(), qc = qcAlerts(), tp = tempAlerts();
    var h = head('🔬 ' + L('Laboratoire|Laboratory'), 'home') +
      '<div class="tools">' +
      tile('sop', '📘', L('Modes opératoires (SOP)|Standard procedures (SOP)'), window.DK_SOPS.length + ' ' + L('fiches|procedures')) +
      tile('qc', '📈', L('Contrôle qualité|Quality control'), qc ? '⚠ ' + qc + ' ' + L('alerte(s)|alert(s)') : 'Levey-Jennings · Westgard') +
      tile('temps', '🌡', L('Températures|Temperatures'), tp ? '⚠ ' + tp + ' ' + L('hors limites|out of range') : L('Frigo, congélateur, incubateur|Fridge, freezer, incubator')) +
      tile('blood', '🩸', L('Banque de sang|Blood bank'), bb.avail + ' ' + L('poche(s) disponible(s)|unit(s) available') + (bb.exp ? ' · ⚠ ' + bb.exp : '')) +
      tile('stock', '📦', L('Réactifs et stocks|Reagents and stock'), (st.rupt + st.low) ? '⚠ ' + (st.rupt + st.low) + ' ' + L('à commander|to order') : st.n + ' ' + L('articles|items')) +
      '</div><div class="rule">' + L('Les modes opératoires sont rédigés par APSA et doivent être validés par le responsable qualité. La notice du fabricant prime toujours.|Procedures are written by APSA and must be validated by the quality manager. The manufacturer\'s insert always prevails.') + '</div>';
    C().main.innerHTML = h; bindHead();
    C().main.querySelectorAll('[data-lt]').forEach(function (b) { b.onclick = function () { C().go(b.dataset.lt); }; });
  }
  function tile(id, ic, t, sub) { return '<button class="tool" data-lt="' + id + '"><span class="ti">' + ic + '</span><strong>' + E(t) + '</strong><span class="note">' + E(sub) + '</span></button>'; }

  // =====================================================================
  // 1. MODES OPÉRATOIRES
  // =====================================================================
  var sopQ = '', sopDom = '', sopOpen = '';
  function sop() {
    if (sopOpen) return sopDetail();
    var doms = window.DK_SOP_DOMS, q = C().norm(sopQ);
    var list = window.DK_SOPS.filter(function (s) { return (!sopDom || s.dom === sopDom) && (!q || C().norm(L(s.t) + ' ' + s.obj).indexOf(q) >= 0); });
    var h = head('📘 ' + L('Modes opératoires|Procedures')) +
      '<input id="sq" type="search" placeholder="' + E(C().t('search')) + '" value="' + E(sopQ) + '" style="margin-top:8px">' +
      '<div class="tabs"><button class="tab' + (!sopDom ? ' on' : '') + '" data-sd="">' + C().t('all') + '</button>' +
      Object.keys(doms).map(function (d) { return '<button class="tab' + (sopDom === d ? ' on' : '') + '" data-sd="' + d + '">' + E(L(doms[d])) + '</button>'; }).join('') + '</div>' +
      list.map(function (s) { return '<button class="list-item sop-item" data-so="' + s.id + '"><div><strong>' + E(L(s.t)) + '</strong><br><span class="note">' + E(L(doms[s.dom])) + ' · ⏱ ' + E(s.dur) + '</span></div><span>›</span></button>'; }).join('');
    C().main.innerHTML = h; bindHead();
    $('sq').oninput = function (e) { sopQ = e.target.value; sop(); var i = $('sq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
    C().main.querySelectorAll('[data-sd]').forEach(function (b) { b.onclick = function () { sopDom = b.dataset.sd; sop(); }; });
    C().main.querySelectorAll('[data-so]').forEach(function (b) { b.onclick = function () { sopOpen = b.dataset.so; sop(); window.scrollTo(0, 0); }; });
  }
  function sopText(s) {
    var t = [L(s.t), L('Objectif|Purpose') + ' : ' + s.obj];
    if (s.mat.length) t.push(L('Matériel|Materials') + ' :\n- ' + s.mat.join('\n- '));
    if (s.ech) t.push(L('Échantillon|Sample') + ' : ' + s.ech);
    t.push(L('Étapes|Steps') + ' :\n' + s.steps.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n'));
    if (s.qc.length) t.push(L('Contrôle qualité|Quality control') + ' :\n- ' + s.qc.join('\n- '));
    if (s.res.length) t.push(L('Résultats|Results') + ' :\n- ' + s.res.join('\n- '));
    if (s.sec.length) t.push(L('Sécurité|Safety') + ' :\n- ' + s.sec.join('\n- '));
    t.push(L('Mode opératoire Diagnoki (APSA), à valider par le responsable qualité.|Diagnoki procedure (APSA), to be validated by the quality manager.'));
    return t.join('\n\n');
  }
  function sopDetail() {
    var s = window.DK_SOPS.filter(function (x) { return x.id === sopOpen; })[0]; if (!s) { sopOpen = ''; return sop(); }
    function sec(t, arr, ol) { return arr.length ? '<h3>' + t + '</h3><' + (ol ? 'ol' : 'ul') + ' class="sop-list">' + arr.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</' + (ol ? 'ol' : 'ul') + '>' : ''; }
    var h = '<h1>📘 ' + E(L(s.t)) + '</h1><button class="btn small" id="so_back">← ' + L('Liste|List') + '</button>' +
      '<div class="card sop"><img src="logo-apsa.png" alt="APSA" class="letter-logo"><p class="meta">' + E(L(window.DK_SOP_DOMS[s.dom])) + ' · ⏱ ' + E(s.dur) + ' · ' + L('Version d\'essai APSA, à valider|APSA trial version, to be validated') + '</p>' +
      '<p><strong>' + L('Objectif|Purpose') + ' :</strong> ' + E(s.obj) + '</p>' + (s.ech ? '<p><strong>' + L('Échantillon|Sample') + ' :</strong> ' + E(s.ech) + '</p>' : '') +
      sec(L('Matériel|Materials'), s.mat) + sec(L('Étapes|Steps'), s.steps, true) + sec(L('Contrôle qualité|Quality control'), s.qc) + sec(L('Résultats et interprétation|Results'), s.res) + sec('⚠ ' + L('Sécurité|Safety'), s.sec) + '</div>' +
      '<div class="no-print"><button class="btn" id="so_listen">🔊 ' + C().t('listen') + '</button><button class="btn" id="so_stop">■ ' + C().t('stop_') + '</button><button class="btn" id="so_print">🖨 ' + C().t('print') + '</button>' +
      '<button class="btn" id="so_wa">WhatsApp</button><button class="btn" id="so_mail">✉ E-mail</button></div>';
    C().main.innerHTML = h;
    $('so_back').onclick = function () { sopOpen = ''; try { speechSynthesis.cancel(); } catch (e) {} sop(); };
    $('so_listen').onclick = function () { C().speak(L(s.t) + '. ' + s.steps.map(function (x, i) { return (i + 1) + '. ' + x; }).join(' ')); };
    $('so_stop').onclick = function () { try { speechSynthesis.cancel(); } catch (e) {} };
    $('so_print').onclick = function () { try { window.print(); } catch (e) {} };
    var sh = share(L(s.t), function () { return sopText(s); }); $('so_wa').onclick = sh.wa; $('so_mail').onclick = sh.mail;
  }

  // =====================================================================
  // 2. CONTRÔLE QUALITÉ : Levey-Jennings et règles de Westgard
  // =====================================================================
  function qcData() { return store('dk_qc') || {ctrls: [], vals: []}; }
  function qcSave(d) { store('dk_qc', d); }
  // Règles de Westgard sur la série de z-scores (du plus ancien au plus récent) ; renvoie les règles violées par le dernier point
  function westgard(z) {
    var n = z.length, r = [], last = z[n - 1];
    if (n === 0) return r;
    if (Math.abs(last) > 3) r.push(['1-3s', 2]);
    if (n >= 2 && ((z[n - 1] > 2 && z[n - 2] > 2) || (z[n - 1] < -2 && z[n - 2] < -2))) r.push(['2-2s', 2]);
    if (n >= 2 && ((z[n - 1] > 2 && z[n - 2] < -2) || (z[n - 1] < -2 && z[n - 2] > 2))) r.push(['R-4s', 2]);
    if (n >= 4) { var l4 = z.slice(-4); if (l4.every(function (x) { return x > 1; }) || l4.every(function (x) { return x < -1; })) r.push(['4-1s', 2]); }
    if (n >= 10) { var l10 = z.slice(-10); if (l10.every(function (x) { return x > 0; }) || l10.every(function (x) { return x < 0; })) r.push(['10x', 2]); }
    if (!r.length && Math.abs(last) > 2) r.push(['1-2s', 1]);
    return r;
  }
  var RULES = {'1-2s': 'Avertissement : un contrôle hors de ±2 ET. Vérifier les autres règles avant de valider.|Warning: one control beyond ±2 SD. Check the other rules before accepting.',
    '1-3s': 'Rejet : un contrôle hors de ±3 ET (erreur aléatoire).|Reject: one control beyond ±3 SD (random error).',
    '2-2s': 'Rejet : deux contrôles de suite au-delà de 2 ET du même côté (erreur systématique).|Reject: two consecutive controls beyond 2 SD on the same side (systematic error).',
    'R-4s': 'Rejet : écart de plus de 4 ET entre deux contrôles (erreur aléatoire).|Reject: range over 4 SD between two controls (random error).',
    '4-1s': 'Rejet : quatre contrôles de suite au-delà de 1 ET du même côté (erreur systématique).|Reject: four consecutive controls beyond 1 SD on the same side (systematic error).',
    '10x': 'Rejet : dix contrôles de suite du même côté de la moyenne (dérive).|Reject: ten consecutive controls on the same side of the mean (shift).'};
  function seriesOf(d, c) { return d.vals.filter(function (v) { return v.c === c.id; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.t - b.t; }); }
  function zs(c, ser) { return ser.map(function (v) { return (v.v - c.mean) / c.sd; }); }
  function qcAlerts() { var d = qcData(), n = 0; d.ctrls.forEach(function (c) { var w = westgard(zs(c, seriesOf(d, c))); if (w.some(function (x) { return x[1] === 2; })) n++; }); return n; }
  var qcSel = '';
  function qc() {
    var d = qcData(); if (!qcSel && d.ctrls[0]) qcSel = d.ctrls[0].id;
    var c = d.ctrls.filter(function (x) { return x.id === qcSel; })[0];
    var h = head('📈 ' + L('Contrôle qualité interne|Internal quality control')) +
      (d.ctrls.length ? '<div class="tabs">' + d.ctrls.map(function (x) {
        var bad = westgard(zs(x, seriesOf(d, x))).some(function (y) { return y[1] === 2; });
        return '<button class="tab' + (x.id === qcSel ? ' on' : '') + '" data-qs="' + x.id + '">' + (bad ? '⚠ ' : '') + E(x.name) + ' · ' + E(x.level) + '</button>'; }).join('') + '</div>' : '') +
      '<div id="qcbody"></div>' +
      '<details class="card"' + (d.ctrls.length ? '' : ' open') + '><summary><strong>＋ ' + L('Nouveau contrôle (analyte et niveau)|New control (analyte and level)') + '</strong></summary><div class="grid">' +
      '<div><label>' + L('Analyte|Analyte') + '</label><input id="qn_name" placeholder="Glucose, Hb, créatinine…"></div>' +
      '<div><label>' + L('Niveau|Level') + '</label><select id="qn_level"><option>' + L('Normal|Normal') + '</option><option>' + L('Pathologique|Abnormal') + '</option><option>' + L('Bas|Low') + '</option><option>' + L('Haut|High') + '</option></select></div>' +
      '<div><label>' + L('Lot du contrôle|Control lot') + '</label><input id="qn_lot"></div><div><label>' + L('Unité|Unit') + '</label><input id="qn_unit"></div>' +
      '<div><label>' + L('Moyenne cible|Target mean') + '</label><input id="qn_mean" type="number" step="any" inputmode="decimal"></div>' +
      '<div><label>' + L('Écart-type (ET)|Standard deviation (SD)') + '</label><input id="qn_sd" type="number" step="any" inputmode="decimal"></div></div>' +
      '<p class="note">' + L('Moyenne et écart-type : ceux du fabricant au début, puis ceux calculés sur vos 20 premiers contrôles.|Mean and SD: the manufacturer\'s at first, then those calculated from your first 20 controls.') + '</p>' +
      '<button class="btn primary" id="qn_add">＋ ' + L('Créer|Create') + '</button></details>';
    C().main.innerHTML = h; bindHead();
    C().main.querySelectorAll('[data-qs]').forEach(function (b) { b.onclick = function () { qcSel = b.dataset.qs; qc(); }; });
    $('qn_add').onclick = function () {
      var m = num($('qn_mean').value), s = num($('qn_sd').value), nm = $('qn_name').value.trim();
      if (!nm || m === null || !s || s <= 0) { C().toast(L('Nom, moyenne et écart-type nécessaires|Name, mean and SD needed')); return; }
      var x = {id: uid('q'), name: nm, level: $('qn_level').value, lot: $('qn_lot').value.trim(), unit: $('qn_unit').value.trim(), mean: m, sd: s};
      d.ctrls.push(x); qcSave(d); qcSel = x.id; qc();
    };
    if (c) drawQc(d, c);
  }
  function drawQc(d, c) {
    var ser = seriesOf(d, c), z = zs(c, ser), w = westgard(z), last = ser[ser.length - 1];
    var h = '<div class="card"><strong>' + E(c.name) + '</strong> · ' + E(c.level) + (c.lot ? ' · ' + L('lot|lot') + ' ' + E(c.lot) : '') + '<br><span class="note">' + L('Moyenne|Mean') + ' ' + c.mean + ' ' + E(c.unit) + ' · ET ' + c.sd + ' · ±2 ET : ' + (c.mean - 2 * c.sd).toFixed(2) + ' – ' + (c.mean + 2 * c.sd).toFixed(2) + '</span>' +
      '<div class="row" style="margin-top:8px"><input id="qv_date" type="date" value="' + today() + '"><input id="qv_val" type="number" step="any" inputmode="decimal" placeholder="' + E(L('Valeur du contrôle|Control value')) + '"><button class="btn primary" id="qv_add" style="flex:0 0 auto">＋</button></div></div>';
    if (last) {
      var rej = w.some(function (x) { return x[1] === 2; });
      h += '<div class="hyp ' + (rej ? 'strong' : w.length ? 'medium' : 'weak') + '"><h3>' + (rej ? L('Série rejetée|Run rejected') : w.length ? L('Avertissement|Warning') : L('Série acceptée|Run accepted')) + '</h3>' +
        (w.length ? w.map(function (x) { return '<p><strong>' + x[0] + '</strong> : ' + E(L(RULES[x[0]])) + '</p>'; }).join('') : '<p>' + L('Dernier contrôle dans les limites.|Last control within limits.') + '</p>') +
        (rej ? '<p class="note">' + L('Ne pas rendre les résultats de la série. Chercher la cause (réactif, étalonnage, appareil, contrôle), corriger, refaire le contrôle.|Do not release the run\'s results. Find the cause (reagent, calibration, instrument, control), fix it, repeat the control.') + '</p>' : '') + '</div>';
    }
    h += ljChart(c, ser) +
      (ser.length ? '<details class="card"><summary>' + ser.length + ' ' + L('valeurs|values') + '</summary>' + ser.slice().reverse().map(function (v) {
        return '<div class="exam"><span style="flex:1">' + E(v.date) + ' : <strong>' + v.v + '</strong> (z ' + ((v.v - c.mean) / c.sd).toFixed(1) + ')</span><button class="btn small danger" data-qd="' + v.id + '">✕</button></div>'; }).join('') + '</details>' : '') +
      '<button class="btn small danger" id="qc_del">' + L('Supprimer ce contrôle|Delete this control') + '</button>';
    $('qcbody').innerHTML = h;
    $('qv_add').onclick = function () {
      var v = num($('qv_val').value); if (v === null) return;
      d.vals.push({id: uid('v'), c: c.id, date: $('qv_date').value || today(), v: v, t: Date.now()}); qcSave(d); qc();
    };
    $('qcbody').querySelectorAll('[data-qd]').forEach(function (b) { b.onclick = function () { twoTap(b, function () { d.vals = d.vals.filter(function (x) { return x.id !== b.dataset.qd; }); qcSave(d); qc(); }); }; });
    $('qc_del').onclick = function () { var b = this; twoTap(b, function () { d.ctrls = d.ctrls.filter(function (x) { return x.id !== c.id; }); d.vals = d.vals.filter(function (x) { return x.c !== c.id; }); qcSave(d); qcSel = ''; qc(); }); };
  }
  function ljChart(c, ser) {
    var pts = ser.slice(-30), W = 340, H = 200, px = 40, py = 12;
    var X = function (i) { return px + (pts.length < 2 ? (W - px - 10) / 2 : i * (W - px - 10) / (pts.length - 1)); };
    var Y = function (z) { z = Math.max(-4, Math.min(4, z)); return py + (4 - z) / 8 * (H - py - 20); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="gchart" role="img" aria-label="Levey-Jennings">';
    [[3, '#c62828'], [2, '#ef6c00'], [1, '#bdbdbd'], [0, '#2e7d32'], [-1, '#bdbdbd'], [-2, '#ef6c00'], [-3, '#c62828']].forEach(function (l) {
      s += '<line x1="' + px + '" x2="' + (W - 8) + '" y1="' + Y(l[0]) + '" y2="' + Y(l[0]) + '" stroke="' + l[1] + '" stroke-dasharray="' + (l[0] ? '4 3' : '') + '"/>' +
        '<text x="' + (px - 4) + '" y="' + (Y(l[0]) + 3) + '" font-size="9" text-anchor="end" fill="#555">' + (l[0] ? (l[0] > 0 ? '+' : '') + l[0] + ' ET' : 'M') + '</text>';
    });
    if (pts.length) {
      s += '<polyline fill="none" stroke="#1565c0" stroke-width="1.5" points="' + pts.map(function (v, i) { return X(i).toFixed(1) + ',' + Y((v.v - c.mean) / c.sd).toFixed(1); }).join(' ') + '"/>';
      pts.forEach(function (v, i) { var z = (v.v - c.mean) / c.sd; s += '<circle cx="' + X(i) + '" cy="' + Y(z) + '" r="3.5" fill="' + (Math.abs(z) > 3 ? '#c62828' : Math.abs(z) > 2 ? '#ef6c00' : '#1565c0') + '"/>'; });
    }
    return '<div class="card">' + s + '</svg><p class="note">' + L('Carte de Levey-Jennings : 30 derniers contrôles.|Levey-Jennings chart: last 30 controls.') + '</p></div>';
  }

  // ---------- Températures ----------
  var EQUIP = [['Réfrigérateur (réactifs)|Refrigerator (reagents)', 2, 8], ['Réfrigérateur de la banque de sang|Blood bank refrigerator', 2, 6], ['Congélateur (plasma)|Freezer (plasma)', -40, -18],
    ['Incubateur|Incubator', 35, 37], ['Bain-marie|Water bath', 36, 38], ['Salle (tests rapides)|Room (rapid tests)', 15, 30]];
  function tempData() {
    var d = store('dk_temps');
    if (!d) d = {eq: EQUIP.map(function (e, i) { return {id: 'e' + i, name: e[0], min: e[1], max: e[2]}; }), vals: []};
    return d;
  }
  function tempAlerts() { var d = tempData(), n = 0, t = today(); d.vals.forEach(function (v) { if (v.date === t) { var e = d.eq.filter(function (x) { return x.id === v.e; })[0]; if (e && (v.v < e.min || v.v > e.max)) n++; } }); return n; }
  function temps() {
    var d = tempData(), t = today();
    var h = head('🌡 ' + L('Relevé des températures|Temperature log')) + '<p class="note">' + L('Relever 2 fois par jour (matin et soir). Une valeur hors limites doit être notée avec l\'action faite.|Record twice a day (morning and evening). An out-of-range value must be noted with the action taken.') + '</p>';
    d.eq.forEach(function (e) {
      var tv = d.vals.filter(function (v) { return v.e === e.id && v.date === t; }), last = d.vals.filter(function (v) { return v.e === e.id; }).slice(-14);
      h += '<div class="card"><strong>' + E(L(e.name)) + '</strong> <span class="note">(' + e.min + ' à ' + e.max + ' °C)</span>' +
        '<div class="row" style="margin-top:6px"><input type="number" step="0.1" inputmode="decimal" id="tv_' + e.id + '" placeholder="°C"><input id="ta_' + e.id + '" placeholder="' + E(L('Action si hors limites|Action if out of range')) + '"><button class="btn small primary" data-te="' + e.id + '" style="flex:0 0 auto">＋</button></div>' +
        (tv.length ? '<p>' + L('Aujourd\'hui|Today') + ' : ' + tv.map(function (v) { var bad = v.v < e.min || v.v > e.max; return '<span class="' + (bad ? 'badge-late' : '') + '">' + v.time + ' ' + v.v + ' °C' + (bad ? ' ⚠' : '') + '</span>'; }).join(' · ') + '</p>' : '<p class="note">' + L('Pas encore de relevé aujourd\'hui.|No reading yet today.') + '</p>') +
        (last.length > 1 ? sparkTemp(e, last) : '') + '</div>';
    });
    h += '<button class="btn" id="tp_csv">⬇ ' + L('Télécharger le registre (CSV)|Download the log (CSV)') + '</button>';
    C().main.innerHTML = h; bindHead();
    C().main.querySelectorAll('[data-te]').forEach(function (b) {
      b.onclick = function () {
        var id = b.dataset.te, v = num($('tv_' + id).value); if (v === null) return;
        var now = new Date(); d.vals.push({id: uid('t'), e: id, date: today(), time: now.toTimeString().slice(0, 5), v: v, act: $('ta_' + id).value.trim()});
        d.vals = d.vals.slice(-3000); store('dk_temps', d);
        var e = d.eq.filter(function (x) { return x.id === id; })[0];
        if (v < e.min || v > e.max) C().toast('⚠ ' + L('Hors limites : mettre les produits à l\'abri et prévenir le responsable.|Out of range: protect the products and inform the manager.'));
        temps();
      };
    });
    $('tp_csv').onclick = function () {
      var rows = [['date', 'heure', 'equipement', 'temperature_C', 'min', 'max', 'action']].concat(d.vals.map(function (v) { var e = d.eq.filter(function (x) { return x.id === v.e; })[0] || {}; return [v.date, v.time, L(e.name || ''), v.v, e.min, e.max, v.act || '']; }));
      download('temperatures-diagnoki.csv', rows);
    };
  }
  function sparkTemp(e, vals) {
    var W = 300, H = 50, lo = Math.min(e.min - 2, Math.min.apply(null, vals.map(function (v) { return v.v; }))), hi = Math.max(e.max + 2, Math.max.apply(null, vals.map(function (v) { return v.v; })));
    var X = function (i) { return 4 + i * (W - 8) / (vals.length - 1); }, Y = function (t) { return H - 4 - (t - lo) / (hi - lo) * (H - 8); };
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="spark"><rect x="0" y="' + Y(e.max) + '" width="' + W + '" height="' + (Y(e.min) - Y(e.max)) + '" fill="#e8f5e9"/>' +
      '<polyline fill="none" stroke="#1565c0" stroke-width="1.5" points="' + vals.map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v.v).toFixed(1); }).join(' ') + '"/></svg>';
  }
  function download(name, rows) {
    var csv = rows.map(function (r) { return r.map(function (x) { var s = String(x === undefined || x === null ? '' : x); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';'); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], {type: 'text/csv'})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
  }

  // =====================================================================
  // 3. BANQUE DE SANG
  // =====================================================================
  var GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
  var PRODUCTS = {st: ['Sang total|Whole blood', 35], cgr: ['Concentré de globules rouges|Red cell concentrate', 42], pfc: ['Plasma frais congelé|Fresh frozen plasma', 365], cp: ['Concentré de plaquettes|Platelet concentrate', 5]};
  // Globules rouges : groupes de donneurs compatibles pour un receveur
  function rbcCompat(rec) {
    var abo = rec.replace(/[+-]/, ''), rh = rec.slice(-1), ok = {O: ['O'], A: ['A', 'O'], B: ['B', 'O'], AB: ['AB', 'A', 'B', 'O']}[abo];
    var out = []; ok.forEach(function (g) { out.push(g + '-'); if (rh === '+') out.push(g + '+'); }); return out;
  }
  function plasmaCompat(rec) { var abo = rec.replace(/[+-]/, ''); return {O: ['O', 'A', 'B', 'AB'], A: ['A', 'AB'], B: ['B', 'AB'], AB: ['AB']}[abo]; }
  function bbData() { return store('dk_blood') || {units: []}; }
  function bloodStatus() { var d = bbData(), t = today(), a = 0, x = 0; d.units.forEach(function (u) { if (u.status === 'dispo') { if (u.exp >= t) { a++; if (days(t, u.exp) <= 7) x++; } else x++; } }); return {avail: a, exp: x}; }
  var bbTab = 'stock', bbRec = 'O+';
  function blood() {
    var h = head('🩸 ' + L('Banque de sang|Blood bank')) + '<div class="tabs">' + [['stock', L('Stock|Stock')], ['compat', L('Compatibilité|Compatibility')], ['donor', L('Donneur|Donor')], ['reaction', L('Réaction transfusionnelle|Transfusion reaction')]].map(function (x) {
      return '<button class="tab' + (bbTab === x[0] ? ' on' : '') + '" data-bt="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="bbbody"></div>';
    C().main.innerHTML = h; bindHead();
    C().main.querySelectorAll('[data-bt]').forEach(function (b) { b.onclick = function () { bbTab = b.dataset.bt; blood(); }; });
    ({stock: bbStock, compat: bbCompat, donor: bbDonor, reaction: bbReaction})[bbTab]();
  }
  function bbStock() {
    var d = bbData(), t = today(), avail = d.units.filter(function (u) { return u.status === 'dispo' && u.exp >= t; });
    var h = '<div class="blood-grid">' + GROUPS.map(function (g) {
      var n = avail.filter(function (u) { return u.group === g; }).length;
      return '<div class="bg-cell' + (n === 0 ? ' zero' : n < 2 ? ' low' : '') + '"><strong>' + g + '</strong><span>' + n + '</span></div>'; }).join('') + '</div>' +
      '<details class="card"><summary><strong>＋ ' + L('Entrée d\'une poche|Add a unit') + '</strong></summary><div class="grid">' +
      '<div><label>' + L('N° de poche|Unit number') + '</label><input id="bu_no"></div>' +
      '<div><label>' + L('Groupe|Group') + '</label><select id="bu_g">' + GROUPS.map(function (g) { return '<option>' + g + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + L('Produit|Product') + '</label><select id="bu_p">' + Object.keys(PRODUCTS).map(function (k) { return '<option value="' + k + '">' + E(L(PRODUCTS[k][0])) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + L('Date de prélèvement|Collection date') + '</label><input id="bu_c" type="date" value="' + t + '"></div>' +
      '<div><label>' + L('Date de péremption|Expiry date') + '</label><input id="bu_e" type="date"></div></div>' +
      '<label class="check"><input type="checkbox" id="bu_t"> ' + L('Qualifiée : VIH, VHB, VHC et syphilis négatifs|Qualified: HIV, HBV, HCV and syphilis negative') + '</label>' +
      '<p class="note">' + L('Sans date de péremption, Diagnoki la calcule : sang total 35 j (CPDA-1), CGR 42 j (SAGM), plasma 1 an congelé, plaquettes 5 j. Vérifiez sur l\'étiquette de la poche.|Without an expiry date, Diagnoki calculates it: whole blood 35 d (CPDA-1), red cells 42 d (SAGM), plasma 1 year frozen, platelets 5 d. Check the unit label.') + '</p>' +
      '<button class="btn primary" id="bu_add">＋ ' + L('Enregistrer|Save') + '</button></details>' +
      '<h2>' + L('Poches|Units') + '</h2>';
    var list = d.units.slice().sort(function (a, b) { return (a.status === 'dispo' ? 0 : 1) - (b.status === 'dispo' ? 0 : 1) || a.exp.localeCompare(b.exp); });
    if (!list.length) h += '<p class="note">' + L('Aucune poche enregistrée.|No units recorded.') + '</p>';
    list.forEach(function (u) {
      var left = days(t, u.exp), late = u.status === 'dispo' && left < 0, soon = u.status === 'dispo' && left >= 0 && left <= 7;
      h += '<div class="list-item' + (u.status !== 'dispo' ? ' done' : late ? ' late' : soon ? ' now' : '') + '"><div><strong>' + E(u.group) + '</strong> · ' + E(L(PRODUCTS[u.p][0])) + ' · ' + E(u.no || '—') +
        '<br><span class="note">' + L('Périme le|Expires') + ' ' + E(u.exp) + (late ? ' · <span class="badge-late">' + L('périmée : ne pas utiliser|expired: do not use') + '</span>' : soon ? ' · <span class="badge-now">' + left + ' ' + L('jours|days') + '</span>' : '') +
        (u.q ? '' : ' · ⚠ ' + L('non qualifiée|not qualified')) + ' · ' + E(statusName(u.status)) + '</span></div>' +
        '<div class="row" style="flex:0 0 auto"><select data-bs="' + u.id + '">' + ['dispo', 'reserve', 'transf', 'detruit'].map(function (s) { return '<option value="' + s + '"' + (u.status === s ? ' selected' : '') + '>' + E(statusName(s)) + '</option>'; }).join('') + '</select></div></div>';
    });
    $('bbbody').innerHTML = h;
    $('bu_add').onclick = function () {
      var p = $('bu_p').value, c = $('bu_c').value || t, e = $('bu_e').value;
      if (!e) { var dt = new Date(c); dt.setDate(dt.getDate() + PRODUCTS[p][1]); e = dt.toISOString().slice(0, 10); }
      d.units.push({id: uid('b'), no: $('bu_no').value.trim(), group: $('bu_g').value, p: p, col: c, exp: e, q: $('bu_t').checked, status: 'dispo'});
      store('dk_blood', d); C().toast(C().t('saved_ok')); blood();
    };
    $('bbbody').querySelectorAll('[data-bs]').forEach(function (s) { s.onchange = function () { d.units.forEach(function (u) { if (u.id === s.dataset.bs) u.status = s.value; }); store('dk_blood', d); blood(); }; });
  }
  function statusName(s) { return L({dispo: 'Disponible|Available', reserve: 'Réservée|Reserved', transf: 'Transfusée|Transfused', detruit: 'Détruite|Discarded'}[s]); }
  function bbCompat() {
    var d = bbData(), t = today(), ok = rbcCompat(bbRec), pl = plasmaCompat(bbRec);
    var avail = d.units.filter(function (u) { return u.status === 'dispo' && u.exp >= t && u.q && (u.p === 'pfc' ? pl.indexOf(u.group.replace(/[+-]/, '')) >= 0 : ok.indexOf(u.group) >= 0); });
    var h = '<div class="card"><label>' + L('Groupe du receveur|Recipient group') + '</label><div class="chips">' + GROUPS.map(function (g) { return '<button class="chip' + (g === bbRec ? ' on' : '') + '" data-br="' + g + '">' + g + '</button>'; }).join('') + '</div></div>' +
      '<div class="hyp weak"><h3>' + L('Globules rouges ou sang total|Red cells or whole blood') + '</h3><p>' + ok.join(', ') + '</p><p class="note">' + L('Donner de préférence le même groupe. Sang total : même groupe ABO de préférence (le plasma contient des anticorps).|Prefer the same group. Whole blood: same ABO group preferred (plasma contains antibodies).') + '</p></div>' +
      '<div class="hyp weak"><h3>' + L('Plasma|Plasma') + '</h3><p>' + pl.join(', ') + '</p></div>' +
      '<h2>' + L('Poches compatibles disponibles et qualifiées|Compatible, qualified units available') + ' (' + avail.length + ')</h2>' +
      (avail.length ? avail.map(function (u) { return '<div class="list-item"><div><strong>' + u.group + '</strong> · ' + E(L(PRODUCTS[u.p][0])) + ' · ' + E(u.no || '—') + '<br><span class="note">' + L('Périme le|Expires') + ' ' + u.exp + '</span></div></div>'; }).join('') : '<p class="note">' + L('Aucune poche compatible en stock.|No compatible unit in stock.') + '</p>') +
      '<div class="rule">' + L('Toujours faire l\'épreuve de compatibilité et le contrôle ultime au lit du malade. Femme en âge de procréer RhD négatif : sang RhD négatif.|Always do the crossmatch and the bedside check. RhD-negative woman of childbearing age: RhD-negative blood.') + '</div>';
    $('bbbody').innerHTML = h;
    $('bbbody').querySelectorAll('[data-br]').forEach(function (b) { b.onclick = function () { bbRec = b.dataset.br; bbCompat(); }; });
  }
  var DONOR = [['age', 'Âge entre 18 et 65 ans|Aged 18 to 65'], ['poids', 'Poids d\'au moins 50 kg|Weight at least 50 kg'], ['hb', 'Hémoglobine d\'au moins 12,5 g/dl|Haemoglobin at least 12.5 g/dl'],
    ['ta', 'TA et pouls normaux, pas de fièvre|Normal BP and pulse, no fever'], ['int', 'Dernier don il y a plus de 3 mois (homme) ou 4 mois (femme)|Last donation over 3 months (men) or 4 months (women) ago'],
    ['grossesse', 'Pas enceinte, pas d\'accouchement ni d\'allaitement récent|Not pregnant, no recent delivery or breastfeeding'], ['palu', 'Pas de paludisme ni de traitement dans les 4 dernières semaines (selon règles nationales)|No malaria or treatment in the last 4 weeks (per national rules)'],
    ['risque', 'Pas de comportement à risque ni d\'infection connue (VIH, hépatites)|No risk behaviour or known infection (HIV, hepatitis)'], ['medic', 'Pas d\'antibiotique en cours ni de maladie grave|No current antibiotics or serious illness'], ['consent', 'Donneur informé, questionnaire rempli, consentement|Donor informed, questionnaire completed, consent']];
  var donorChk = {};
  function bbDonor() {
    var n = DONOR.filter(function (x) { return donorChk[x[0]]; }).length, all = n === DONOR.length;
    $('bbbody').innerHTML = '<div class="card">' + DONOR.map(function (x) { return '<label class="check"><input type="checkbox" data-dn="' + x[0] + '"' + (donorChk[x[0]] ? ' checked' : '') + '> ' + E(L(x[1])) + '</label>'; }).join('') + '</div>' +
      '<div class="hyp ' + (all ? 'weak' : 'medium') + '"><h3>' + (all ? L('Donneur apte selon cette liste|Donor eligible per this list') : n + ' / ' + DONOR.length) + '</h3><p>' + L('Après le don : dépister VIH, VHB, VHC et syphilis, puis grouper. Une poche non qualifiée ne doit pas être transfusée.|After donation: screen for HIV, HBV, HCV and syphilis, then group. An unqualified unit must not be transfused.') + '</p></div>' +
      '<p class="note">' + L('Critères indicatifs : appliquer ceux du programme national de transfusion sanguine.|Indicative criteria: apply those of the national blood transfusion programme.') + '</p><button class="btn" id="dn_reset">↺ ' + L('Nouveau donneur|New donor') + '</button>';
    $('bbbody').querySelectorAll('[data-dn]').forEach(function (c) { c.onchange = function () { donorChk[c.dataset.dn] = c.checked; bbDonor(); }; });
    $('dn_reset').onclick = function () { donorChk = {}; bbDonor(); };
  }
  function bbReaction() {
    $('bbbody').innerHTML = '<div class="danger-box"><h2>' + L('Réaction pendant une transfusion|Reaction during a transfusion') + '</h2><ol class="sop-list">' + [
      'Arrêter la transfusion tout de suite ; garder la voie veineuse avec du sérum physiologique.|Stop the transfusion at once; keep the IV line open with normal saline.',
      'Vérifier l\'identité du malade et l\'étiquette de la poche (erreur de poche ?).|Check patient identity and the unit label (wrong unit?).',
      'Prendre TA, pouls, température, respiration ; prévenir le médecin.|Check BP, pulse, temperature, breathing; call the doctor.',
      'Signes graves (choc, douleur lombaire, urines rouges, difficulté à respirer) : traiter l\'urgence (voir anaphylaxie) et transférer si besoin.|Severe signs (shock, back pain, red urine, breathing difficulty): treat the emergency (see anaphylaxis) and refer if needed.',
      'Renvoyer la poche et un tube du malade au laboratoire : refaire groupage et compatibilité.|Return the unit and a patient sample to the lab: repeat grouping and crossmatch.',
      'Remplir la fiche d\'incident transfusionnel (hémovigilance).|Complete the transfusion incident form (haemovigilance).'].map(function (x) { return '<li>' + E(L(x)) + '</li>'; }).join('') + '</ol></div>' +
      '<p class="note">' + L('Fièvre seule et frissons légers : ralentir ou arrêter, paracétamol, surveiller. Urticaire seule : antihistaminique, reprendre lentement si tout va bien.|Fever alone and mild chills: slow or stop, paracetamol, monitor. Hives alone: antihistamine, resume slowly if all is well.') + '</p>';
  }

  // =====================================================================
  // 4. RÉACTIFS ET STOCKS (méthode min-max avec stock tampon)
  // =====================================================================
  var TYPE_ITEMS = [['TDR paludisme|Malaria RDT', 'test'], ['Giemsa|Giemsa', 'ml'], ['Lames porte-objet|Glass slides', 'pièce'], ['Lancettes|Lancets', 'pièce'], ['Tubes EDTA|EDTA tubes', 'pièce'],
    ['Tubes secs|Plain tubes', 'pièce'], ['Gants d\'examen|Examination gloves', 'paire'], ['Microcuvettes hémoglobine|Haemoglobin microcuvettes', 'pièce'], ['Bandelettes urinaires|Urine dipsticks', 'pièce'],
    ['Bandelettes glycémie|Glucose strips', 'pièce'], ['TDR VIH (test 1)|HIV RDT (test 1)', 'test'], ['TDR syphilis|Syphilis RDT', 'test'], ['TDR AgHBs|HBsAg RDT', 'test'], ['Sérums anti-A, anti-B, anti-D|Anti-A, anti-B, anti-D sera', 'flacon'],
    ['Poches de sang|Blood bags', 'pièce'], ['Méthanol|Methanol', 'ml'], ['Huile à immersion|Immersion oil', 'ml'], ['Alcool 70 %|Alcohol 70%', 'ml'], ['Boîtes de sécurité|Safety boxes', 'pièce']];
  function stData() { return store('dk_stock') || {items: [], moves: [], set: {review: 1, lead: 1, safety: 1}}; }
  function calc(it, set) {
    var cmm = num(it.cmm) || 0, q = num(it.qty) || 0, rv = num(it.review !== undefined ? it.review : set.review) || 1, ld = num(it.lead !== undefined ? it.lead : set.lead) || 0, sf = num(it.safety !== undefined ? it.safety : set.safety) || 0;
    var min = cmm * (ld + sf), max = cmm * (rv + ld + sf), months = cmm ? q / cmm : null, order = Math.max(0, Math.ceil(max - q));
    var exp = it.exp ? days(today(), it.exp) : null;
    var st = q <= 0 ? 'rupt' : (cmm && q < min) ? 'low' : (cmm && q > max * 1.5) ? 'over' : 'ok';
    return {min: min, max: max, months: months, order: st === 'rupt' || st === 'low' ? order : 0, exp: exp, st: st, expSoon: exp !== null && exp <= 90, expired: exp !== null && exp < 0};
  }
  function stockStatus() { var d = stData(), r = {n: d.items.length, rupt: 0, low: 0}; d.items.forEach(function (it) { var c = calc(it, d.set); if (c.st === 'rupt') r.rupt++; if (c.st === 'low') r.low++; }); return r; }
  var stTab = 'list', stQ = '';
  function stock() {
    var h = head('📦 ' + L('Réactifs et stocks|Reagents and stock')) + '<div class="tabs">' + [['list', L('Stock|Stock')], ['move', L('Entrée / sortie|In / out')], ['order', L('Bon de commande|Order form')], ['set', L('Réglages|Settings')]].map(function (x) {
      return '<button class="tab' + (stTab === x[0] ? ' on' : '') + '" data-stt="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="stbody"></div>';
    C().main.innerHTML = h; bindHead();
    C().main.querySelectorAll('[data-stt]').forEach(function (b) { b.onclick = function () { stTab = b.dataset.stt; stock(); }; });
    ({list: stList, move: stMove, order: stOrder, set: stSet})[stTab]();
  }
  var STN = {rupt: ['Rupture|Stock-out', 'late'], low: ['Sous le stock tampon : commander|Below buffer stock: order', 'now'], over: ['Surstock|Overstock', ''], ok: ['Correct|OK', '']};
  function stList() {
    var d = stData(), q = C().norm(stQ);
    var items = d.items.filter(function (it) { return !q || C().norm(it.name).indexOf(q) >= 0; }).map(function (it) { return {it: it, c: calc(it, d.set)}; })
      .sort(function (a, b) { var o = {rupt: 0, low: 1, over: 3, ok: 2}; return o[a.c.st] - o[b.c.st] || a.it.name.localeCompare(b.it.name); });
    var h = '<input id="stq" type="search" placeholder="' + E(C().t('search')) + '" value="' + E(stQ) + '" style="margin-top:8px">';
    if (!d.items.length) h += '<div class="card"><p>' + L('Aucun article. Vous pouvez charger une liste type du laboratoire (quantités à zéro, à compléter).|No items. You can load a standard lab list (quantities at zero, to fill in).') + '</p><button class="btn primary" id="st_type">⬇ ' + L('Charger la liste type|Load the standard list') + '</button></div>';
    items.forEach(function (x) {
      var it = x.it, c = x.c, s = STN[c.st];
      h += '<details class="list-item st-item' + (s[1] ? ' ' + s[1] : '') + '"><summary><div><strong>' + E(it.name) + '</strong> : ' + (num(it.qty) || 0) + ' ' + E(it.unit) +
        '<br><span class="note">' + E(L(s[0])) + (c.months !== null ? ' · ' + c.months.toFixed(1) + ' ' + L('mois de stock|months of stock') : '') + (c.expired ? ' · <span class="badge-late">' + L('périmé|expired') + '</span>' : c.expSoon ? ' · <span class="badge-now">' + L('périme dans|expires in') + ' ' + c.exp + ' ' + L('j|d') + '</span>' : '') + '</span></div></summary>' +
        '<div class="grid">' + sf(it.id, 'name', L('Article|Item'), it.name) + sf(it.id, 'unit', L('Unité|Unit'), it.unit) + sf(it.id, 'qty', L('Quantité en stock|Quantity in stock'), it.qty, 'number') +
        sf(it.id, 'cmm', L('Consommation moyenne par mois (CMM)|Average monthly consumption'), it.cmm, 'number') + sf(it.id, 'lot', L('Lot|Lot'), it.lot || '') + sf(it.id, 'exp', L('Péremption (lot le plus proche)|Expiry (nearest lot)'), it.exp || '', 'date') + '</div>' +
        '<p class="note">Min ' + Math.ceil(c.min) + ' · Max ' + Math.ceil(c.max) + ' ' + E(it.unit) + (c.order ? ' · ' + L('à commander|to order') + ' : <strong>' + c.order + '</strong>' : '') + '</p>' +
        '<button class="btn small danger" data-sdel="' + it.id + '">' + C().t('delete_') + '</button></details>';
    });
    h += '<details class="card"><summary><strong>＋ ' + L('Nouvel article|New item') + '</strong></summary><div class="grid"><div><label>' + L('Article|Item') + '</label><input id="sn_name"></div><div><label>' + L('Unité|Unit') + '</label><input id="sn_unit" placeholder="test, ml, pièce…"></div>' +
      '<div><label>' + L('Quantité|Quantity') + '</label><input id="sn_qty" type="number" inputmode="decimal"></div><div><label>CMM</label><input id="sn_cmm" type="number" inputmode="decimal"></div></div><button class="btn primary" id="sn_add">＋ ' + L('Ajouter|Add') + '</button></details>';
    $('stbody').innerHTML = h;
    $('stq').oninput = function (e) { stQ = e.target.value; stList(); var i = $('stq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
    var ty = $('st_type'); if (ty) ty.onclick = function () { d.items = TYPE_ITEMS.map(function (x) { return {id: uid('s'), name: L(x[0]), unit: x[1], qty: 0, cmm: ''}; }); store('dk_stock', d); stList(); };
    $('stbody').querySelectorAll('[data-sf]').forEach(function (i) {
      i.onchange = function () { var p = i.dataset.sf.split(':'); d.items.forEach(function (it) { if (it.id === p[0]) it[p[1]] = i.value; }); store('dk_stock', d); stList(); };
    });
    $('stbody').querySelectorAll('[data-sdel]').forEach(function (b) { b.onclick = function () { twoTap(b, function () { d.items = d.items.filter(function (it) { return it.id !== b.dataset.sdel; }); store('dk_stock', d); stList(); }); }; });
    $('sn_add').onclick = function () {
      var n = $('sn_name').value.trim(); if (!n) return;
      d.items.push({id: uid('s'), name: n, unit: $('sn_unit').value.trim() || 'pièce', qty: num($('sn_qty').value) || 0, cmm: $('sn_cmm').value}); store('dk_stock', d); stList();
    };
  }
  function sf(id, k, label, v, type) { return '<div><label>' + E(label) + '</label><input data-sf="' + id + ':' + k + '" type="' + (type || 'text') + '" value="' + E(v === undefined ? '' : v) + '"' + (type === 'number' ? ' step="any" inputmode="decimal"' : '') + '></div>'; }
  function stMove() {
    var d = stData();
    if (!d.items.length) { $('stbody').innerHTML = '<p class="note">' + L('Ajoutez d\'abord des articles dans l\'onglet Stock.|First add items in the Stock tab.') + '</p>'; return; }
    var h = '<div class="card grid"><div><label>' + L('Article|Item') + '</label><select id="mv_it">' + d.items.map(function (it) { return '<option value="' + it.id + '">' + E(it.name) + ' (' + (num(it.qty) || 0) + ' ' + E(it.unit) + ')</option>'; }).join('') + '</select></div>' +
      '<div><label>' + L('Mouvement|Movement') + '</label><select id="mv_t"><option value="in">' + L('Entrée (réception)|In (receipt)') + '</option><option value="out">' + L('Sortie (consommation)|Out (use)') + '</option><option value="loss">' + L('Perte, péremption|Loss, expiry') + '</option><option value="inv">' + L('Inventaire (quantité comptée)|Stock count (counted quantity)') + '</option></select></div>' +
      '<div><label>' + L('Quantité|Quantity') + '</label><input id="mv_q" type="number" inputmode="decimal"></div><div><label>' + L('Date|Date') + '</label><input id="mv_d" type="date" value="' + today() + '"></div>' +
      '<div><label>' + L('Lot et péremption (entrée)|Lot and expiry (receipt)') + '</label><div class="row"><input id="mv_lot" placeholder="' + E(L('Lot|Lot')) + '"><input id="mv_exp" type="date"></div></div><div><label>' + L('Note|Note') + '</label><input id="mv_n"></div></div>' +
      '<button class="btn primary" id="mv_add">✓ ' + L('Enregistrer|Save') + '</button>' +
      '<p class="note">' + L('Premier périmé, premier sorti : utilisez d\'abord le lot qui périme le plus tôt. La CMM se calcule sur les sorties des 3 derniers mois.|First expired, first out: use the lot that expires first. Average monthly use is calculated from the last 3 months\' use.') + '</p>' +
      '<h2>' + L('Derniers mouvements|Latest movements') + '</h2>' + (d.moves.slice(-30).reverse().map(function (m) {
        var it = d.items.filter(function (x) { return x.id === m.it; })[0];
        return '<div class="exam"><span style="flex:1">' + E(m.date) + ' · ' + E(it ? it.name : '?') + ' · ' + {in: '+', out: '−', loss: '−', inv: '='}[m.t] + m.q + (m.n ? ' · ' + E(m.n) : '') + '</span></div>'; }).join('') || '<p class="note">—</p>') +
      '<button class="btn" id="mv_csv">⬇ ' + L('Télécharger les mouvements (CSV)|Download movements (CSV)') + '</button>';
    $('stbody').innerHTML = h;
    $('mv_add').onclick = function () {
      var id = $('mv_it').value, t = $('mv_t').value, q = num($('mv_q').value); if (q === null || q < 0) return;
      d.items.forEach(function (it) {
        if (it.id !== id) return;
        var cur = num(it.qty) || 0;
        it.qty = t === 'in' ? cur + q : t === 'inv' ? q : Math.max(0, cur - q);
        if (t === 'in') { if ($('mv_lot').value) it.lot = $('mv_lot').value; if ($('mv_exp').value && (!it.exp || $('mv_exp').value < it.exp)) it.exp = $('mv_exp').value; }
      });
      d.moves.push({it: id, t: t, q: q, date: $('mv_d').value || today(), n: $('mv_n').value.trim()}); d.moves = d.moves.slice(-5000);
      // CMM automatique si 30 jours de sorties au moins
      var since = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10), outs = d.moves.filter(function (m) { return m.it === id && m.t === 'out' && m.date >= since; });
      if (outs.length) {
        var first = outs.reduce(function (a, m) { return m.date < a ? m.date : a; }, today()), span = days(first, today()) / 30.4;
        if (span >= 1) d.items.forEach(function (it) { if (it.id === id) it.cmm = Math.round(outs.reduce(function (a, m) { return a + m.q; }, 0) / Math.min(3, span) * 10) / 10; });
      }
      store('dk_stock', d); C().toast(C().t('saved_ok')); stock();
    };
    $('mv_csv').onclick = function () {
      download('mouvements-stock-diagnoki.csv', [['date', 'article', 'mouvement', 'quantite', 'note']].concat(d.moves.map(function (m) { var it = d.items.filter(function (x) { return x.id === m.it; })[0]; return [m.date, it ? it.name : '', m.t, m.q, m.n || '']; })));
    };
  }
  function orderText(d) {
    var rows = d.items.map(function (it) { return {it: it, c: calc(it, d.set)}; }).filter(function (x) { return x.c.order > 0; });
    var ref = store('dk_ref') || {};
    return L('BON DE COMMANDE|ORDER FORM') + ' · ' + new Date().toLocaleDateString() + (ref.from ? '\n' + ref.from : '') + '\n\n' +
      (rows.length ? rows.map(function (x, i) { return (i + 1) + '. ' + x.it.name + ' : ' + x.c.order + ' ' + x.it.unit + ' (' + L('stock|stock') + ' ' + (num(x.it.qty) || 0) + ', CMM ' + (num(x.it.cmm) || 0) + ')'; }).join('\n') : L('Rien à commander.|Nothing to order.')) +
      '\n\n' + L('Calcul : quantité = stock maximum − stock actuel ; stock maximum = CMM × (période de commande + délai de livraison + stock tampon).|Calculation: quantity = maximum stock − current stock; maximum = AMC × (review period + lead time + buffer stock).') + '\n' + L('Préparé avec Diagnoki (APSA).|Prepared with Diagnoki (APSA).');
  }
  function stOrder() {
    var d = stData(), rows = d.items.map(function (it) { return {it: it, c: calc(it, d.set)}; }).filter(function (x) { return x.c.order > 0; });
    var h = '<div class="card">' + (rows.length ? '<table class="st-table"><tr><th>' + L('Article|Item') + '</th><th>' + L('Stock|Stock') + '</th><th>CMM</th><th>Max</th><th>' + L('À commander|To order') + '</th></tr>' +
      rows.map(function (x) { return '<tr><td>' + E(x.it.name) + '</td><td>' + (num(x.it.qty) || 0) + '</td><td>' + (num(x.it.cmm) || 0) + '</td><td>' + Math.ceil(x.c.max) + '</td><td><strong>' + x.c.order + '</strong> ' + E(x.it.unit) + '</td></tr>'; }).join('') + '</table>' :
      '<p>' + L('Rien à commander : tous les articles avec une CMM sont au-dessus du stock tampon.|Nothing to order: all items with an average use are above buffer stock.') + '</p>') + '</div>' +
      '<p class="note">' + L('Seuls les articles sous le stock tampon (minimum) ou en rupture sont proposés. Ajoutez la CMM de chaque article pour un calcul juste.|Only items below buffer stock (minimum) or out of stock are listed. Add each item\'s average monthly use for a correct calculation.') + '</p>' +
      '<div class="no-print"><button class="btn primary" id="or_print">🖨 ' + C().t('print') + '</button><button class="btn" id="or_wa">WhatsApp</button><button class="btn" id="or_mail">✉ E-mail</button><button class="btn" id="or_csv">⬇ CSV</button></div>';
    $('stbody').innerHTML = h;
    $('or_print').onclick = function () { try { window.print(); } catch (e) {} };
    var s = share(L('Bon de commande laboratoire|Laboratory order form'), function () { return orderText(d); }); $('or_wa').onclick = s.wa; $('or_mail').onclick = s.mail;
    $('or_csv').onclick = function () { download('bon-de-commande-diagnoki.csv', [['article', 'unite', 'stock', 'cmm', 'max', 'a_commander']].concat(rows.map(function (x) { return [x.it.name, x.it.unit, num(x.it.qty) || 0, num(x.it.cmm) || 0, Math.ceil(x.c.max), x.c.order]; }))); };
  }
  function stSet() {
    var d = stData();
    $('stbody').innerHTML = '<div class="card grid">' +
      '<div><label>' + L('Période entre deux commandes (mois)|Review period (months)') + '</label><input id="ss_review" type="number" step="0.5" value="' + d.set.review + '"></div>' +
      '<div><label>' + L('Délai de livraison (mois)|Lead time (months)') + '</label><input id="ss_lead" type="number" step="0.25" value="' + d.set.lead + '"></div>' +
      '<div><label>' + L('Stock tampon (mois)|Buffer stock (months)') + '</label><input id="ss_safety" type="number" step="0.25" value="' + d.set.safety + '"></div></div>' +
      '<div class="rule">' + L('Minimum (point de commande) = CMM × (délai + stock tampon). Maximum = CMM × (période + délai + stock tampon). Quantité à commander = maximum − stock actuel.|Minimum (reorder point) = AMC × (lead time + buffer). Maximum = AMC × (review period + lead time + buffer). Order quantity = maximum − current stock.') + '</div>' +
      '<button class="btn primary" id="ss_save">💾 ' + C().t('save') + '</button>';
    $('ss_save').onclick = function () { d.set = {review: num($('ss_review').value) || 1, lead: num($('ss_lead').value) || 0, safety: num($('ss_safety').value) || 0}; store('dk_stock', d); C().toast(C().t('saved_ok')); };
  }

  window.DK_SCREENS = Object.assign(window.DK_SCREENS || {}, {lab: lab, sop: sop, qc: qc, temps: temps, blood: blood, stock: stock});
  window.DK_LAB_TEST = {westgard: westgard, rbcCompat: rbcCompat, plasmaCompat: plasmaCompat, calc: calc, sopText: sopText,
    setTab: function (k, v) { if (k === 'bb') bbTab = v; if (k === 'st') stTab = v; if (k === 'sop') sopOpen = v; }};
})();
