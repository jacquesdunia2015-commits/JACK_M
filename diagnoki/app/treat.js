/* Diagnoki · étape 2 : interprétation des résultats, traitement, doses selon le poids, interactions, ordonnance. APSA.
   Tout est calculé sur l'appareil. Le prescripteur vérifie chaque dose avant de l'écrire. */
(function () {
  'use strict';
  var C = function () { return window.DK_CTX; };
  function L(s) { return s ? C().nm2(String(s).split('|')) : ''; }
  function E(s) { return C().esc(s); }
  function $(id) { return document.getElementById(id); }
  function num(v) { var x = parseFloat(String(v === undefined ? '' : v).replace(',', '.')); return isNaN(x) ? null : x; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function fmt(x) { return x >= 100 ? String(Math.round(x)) : x >= 10 ? String(Math.round(x * 10) / 10) : String(Math.round(x * 100) / 100); }
  function fr(n) { var w = Math.floor(n), f = n - w; var s = f >= 0.74 ? '¾' : f >= 0.49 ? '½' : f >= 0.24 ? '¼' : ''; if (f >= 0.87) { w++; s = ''; } return (w ? w + (s ? ' ' : '') : '') + s || '0'; }
  var D = function () { return window.DK_DRUGS; };

  // Patient vu par le module de traitement
  function patient(s) {
    var y = C().ageYears(s), o = store('dk_rx_flags_' + s.id) || {};
    return {w: num(s.weight), y: y, preg: !!s.preg, peni: !!o.peni, sulfa: !!o.sulfa, renal: !!o.renal};
  }

  // ---------- Calcul d'une dose ----------
  // Renvoie {txt, mg, warn:[{lvl, txt}], ok}
  function dose(code, over, pt) {
    var d = D()[code]; if (!d) return {txt: code, warn: [], ok: false};
    var r = Object.assign({}, d.def, over || {}), out = {txt: '', warn: [], ok: true, mg: null};
    var adult = (pt.w !== null && pt.w >= 40) || (pt.y !== null && pt.y >= 15);
    if (r.txt) out.txt = L(r.txt);
    else if (r.bands) {
      var val = r.by === 'y' ? pt.y : pt.w;
      if (val === null) { out.txt = r.by === 'y' ? L('Âge nécessaire pour calculer.|Age needed to calculate.') : L('Poids nécessaire pour calculer.|Weight needed to calculate.'); out.ok = false; }
      else {
        var b = r.bands.filter(function (x) { return val >= x[0] && val < x[1]; })[0];
        out.txt = b ? L(b[2]) : L('Hors des tranches prévues : avis médical.|Outside the usual bands: seek medical advice.');
        if (!b) out.ok = false;
      }
      if (r.after && out.ok) out.txt += '. ' + L(r.after);
    } else if (r.sro) {
      if (pt.w === null) { out.txt = L('Plan A : après chaque selle, 50–100 ml (< 2 ans), 100–200 ml (2–10 ans), à volonté au-delà. Poids nécessaire pour le plan B.|Plan A: after each stool, 50–100 ml (< 2 y), 100–200 ml (2–10 y), as much as wanted above. Weight needed for plan B.'); }
      else out.txt = L('Plan A (pas de déshydratation) : après chaque selle, 50–100 ml (< 2 ans), 100–200 ml (2–10 ans), à volonté au-delà. Plan B (déshydratation modérée) : |Plan A (no dehydration): after each stool, 50–100 ml (< 2 y), 100–200 ml (2–10 y), as much as wanted above. Plan B (some dehydration): ') +
        Math.round(75 * pt.w) + ' ml ' + L('en 4 heures au centre, puis réévaluer.|over 4 hours at the clinic, then reassess.');
    } else if (r.planC) {
      if (pt.w === null) { out.txt = L('Poids nécessaire pour calculer.|Weight needed to calculate.'); out.ok = false; }
      else {
        var first = Math.round(30 * pt.w), then = Math.round(70 * pt.w), inf = pt.y !== null && pt.y < 1;
        out.txt = first + ' ml ' + (inf ? L('en 1 heure|over 1 hour') : L('en 30 minutes|over 30 minutes')) + ', ' + L('puis|then') + ' ' + then + ' ml ' + (inf ? L('en 5 heures|over 5 hours') : L('en 2 h 30|over 2.5 hours')) +
          ' (100 ml/kg). ' + L('Réévaluer toutes les heures ; SRO dès que le malade peut boire.|Reassess hourly; ORS as soon as the patient can drink.');
      }
    } else if (r.mlkg) {
      if (adult && r.adultTxt) out.txt = L(r.adultTxt);
      else if (pt.w === null) { out.txt = L('Poids nécessaire pour calculer.|Weight needed to calculate.'); out.ok = false; }
      else out.txt = Math.round(r.mlkg * pt.w) + ' ml IV (' + r.mlkg + ' ml/kg)';
    } else if (r.art) {
      if (pt.w === null) { out.txt = L('Poids nécessaire pour calculer.|Weight needed to calculate.'); out.ok = false; }
      else { var k = pt.w < 20 ? 3 : 2.4, mg = k * pt.w; out.mg = mg; out.txt = fmt(mg) + ' mg (' + k + ' mg/kg) = ' + Math.ceil(mg / 60) + ' ' + L('flacon(s) de 60 mg|vial(s) of 60 mg'); }
    } else if (r.k !== undefined) {
      var mgd, n = r.n;
      if (adult && r.adult) {
        if (r.adult.k !== undefined) { if (pt.w === null) { out.txt = L('Poids nécessaire pour calculer.|Weight needed to calculate.'); out.ok = false; return finish(); } mgd = r.adult.k * pt.w; }
        else mgd = r.adult.mg;
        n = r.adult.n || r.n;
      } else {
        if (pt.w === null) { out.txt = L('Poids nécessaire pour calculer.|Weight needed to calculate.'); out.ok = false; return finish(); }
        mgd = Math.min(r.k * pt.w, r.max);
        if (code === 'adre' && pt.y !== null && pt.y < 12) mgd = Math.min(mgd, 0.3);
      }
      out.mg = mgd;
      var single = !r.days || (n === 1 && r.days === 1);
      out.txt = fmt(mgd) + ' mg' + unitText(d, mgd, pt) + (single ? ', ' + L('dose unique|single dose') : ' × ' + n + ' ' + L('fois par jour|times a day') + ', ' + r.days + ' ' + L('jours|days'));
      if (!adult && r.max && r.k * pt.w > r.max) out.warn.push({lvl: 1, txt: L('Dose plafonnée à la dose maximale.|Dose capped at the maximum.')});
    }
    if (!out.txt && r.adultTxt) out.txt = L(r.adultTxt);
    return finish();
    function finish() {
      // Contre-indications et précautions
      var ci = d.ci || {};
      if (ci.peni && pt.peni) out.warn.push({lvl: ci.peni === 2 ? 1 : 2, txt: ci.peni === 2 ? L('Allergie à la pénicilline : prudence (allergie croisée possible).|Penicillin allergy: caution (possible cross-allergy).') : L('Allergie à la pénicilline : ne pas donner.|Penicillin allergy: do not give.')});
      if (ci.sulfa && pt.sulfa) out.warn.push({lvl: 2, txt: L('Allergie aux sulfamides : ne pas donner.|Sulfa allergy: do not give.')});
      if (ci.preg && pt.preg) out.warn.push({lvl: /contre-indiqu/i.test(ci.preg) ? 2 : 1, txt: '🤰 ' + L(ci.preg)});
      if (ci.minAge && pt.y !== null && pt.y < ci.minAge[0] && ci.minAge[1]) out.warn.push({lvl: 2, txt: L(ci.minAge[1])});
      if (ci.weight && pt.w !== null && pt.w < ci.weight[0]) out.warn.push({lvl: 2, txt: L(ci.weight[1])});
      if (ci.renal && pt.renal) out.warn.push({lvl: /contre-indiqu/i.test(ci.renal) ? 2 : 1, txt: L(ci.renal)});
      if (d.warn) out.warn.push({lvl: 0, txt: L(d.warn)});
      if (d.note) out.note = L(d.note);
      return out;
    }
  }
  // Traduit une dose en comprimés ou en ml avec la forme la plus pratique
  function unitText(d, mg, pt) {
    var best = null, child = pt.y !== null && pt.y < 6;
    d.forms.forEach(function (f) {
      if (!f[1]) return;
      var q, ok, err;
      if (f[2] === 'cp') { q = Math.round(mg / f[1] * 4) / 4; if (q < 0.25) return; ok = q <= 4; err = Math.abs(q * f[1] - mg) / mg; }
      else if (f[2] === 'ml') { q = Math.round(mg / f[1] * 10) / 10; ok = q <= 20; err = 0; }
      else { q = mg / f[1]; ok = true; err = 0; }
      var score = (ok ? 0 : 10) + err * 5 + (f[2] === 'ml' && child ? -1 : 0) + (f[2] === 'cp' && q % 0.5 ? 0.5 : 0) + (f[2] === 'ml' && q > 10 ? 0.8 : 0);
      if (!best || score < best.s) best = {s: score, f: f, q: q};
    });
    if (!best) return '';
    var f = best.f;
    if (f[2] === 'cp') return ' (' + fr(best.q) + ' ' + E(f[0]) + ')';
    if (f[2] === 'ml') return ' (' + fmt(best.q) + ' ml ' + L('de|of') + ' ' + E(f[0]) + ')';
    return ' (' + fmt(best.q) + ' × ' + E(f[0]) + ')';
  }
  function interactions(codes) {
    return window.DK_INTERACT.filter(function (x) { return codes.indexOf(x[0]) >= 0 && codes.indexOf(x[1]) >= 0; });
  }

  // ---------- Interprétation des résultats d'analyses ----------
  function labFindings(s) {
    var out = [], labs = s.labs || [];
    labs.forEach(function (l) {
      var v = num(l.value);
      if (l.code === 'q' || l.code === undefined) {
        if (/palu|malaria/i.test(l.name)) out.push(/posit/i.test(l.value) ? {lvl: 2, txt: L('Paludisme confirmé par le test : traiter selon la gravité.|Malaria confirmed by the test: treat according to severity.'), dz: ['palu_simple', 'palu_grave']} :
          /n[ée]gati|negat/i.test(l.value) ? {lvl: 0, txt: L('Test du paludisme négatif : chercher une autre cause de la fièvre (pas d\'antipaludique si TDR fiable).|Malaria test negative: look for another cause of fever (no antimalarial if the RDT is reliable).'), dz: []} : null);
        else if (/vih|hiv/i.test(l.name) && /posit/i.test(l.value)) out.push({lvl: 2, txt: L('Test VIH positif : confirmer selon l\'algorithme national, conseil et mise sous traitement.|HIV test positive: confirm per national algorithm, counselling and treatment start.'), dz: ['vih']});
        else if (/syphilis/i.test(l.name) && /posit/i.test(l.value)) out.push({lvl: 2, txt: L('Test syphilis positif : traiter le malade et le ou la partenaire.|Syphilis test positive: treat the patient and partner.'), dz: ['syphilis']});
        else if (/grossesse|pregnan/i.test(l.name) && /posit/i.test(l.value)) out.push({lvl: 1, txt: L('Grossesse : adapter les médicaments.|Pregnancy: adapt medicines.'), dz: []});
        out = out.filter(Boolean);
        return;
      }
      if (v === null) return;
      window.DK_LABRULES.forEach(function (r) {
        if (r[0] !== l.code) return;
        var lv = r[1](v, l.unit || ''); if (lv) out.push({lvl: lv, txt: l.name + ' ' + l.value + ' ' + (l.unit || '') + ' : ' + L(r[2]), dz: r[3]});
      });
    });
    return out;
  }
  window.DK_LABINTERP = function (s) {
    var f = labFindings(s); if (!f.length) return '';
    return '<h2>' + L('Interprétation des résultats|Interpretation of results') + '</h2>' + f.map(function (x) {
      return '<div class="hyp ' + (x.lvl === 3 ? 'strong' : x.lvl === 2 ? 'medium' : 'weak') + '"><p>' + (x.lvl === 3 ? '⚠ ' : '') + E(x.txt) + '</p>' +
        (x.dz && x.dz.length ? '<p class="note">' + L('Évoque|Suggests') + ' : ' + x.dz.map(function (id) { var d = C().DISEASES.filter(function (z) { return z.id === id; })[0]; return d ? E(C().nm(d.names)) : ''; }).filter(Boolean).join(', ') + '</p>' : '') + '</div>';
    }).join('') + '<p class="note">' + L('Seuils indicatifs pour l\'adulte. Interprétez avec la clinique et les normes de votre laboratoire.|Indicative adult thresholds. Interpret with the clinical picture and your laboratory\'s ranges.') + '</p>';
  };

  // ---------- Écran Traitement ----------
  var tr = {id: null, dz: '', chosen: {}};
  function defaultDisease(s) {
    var c = C(), n = s.diag ? c.norm(s.diag) : '';
    if (n) { var d = c.DISEASES.filter(function (x) { return x.names.some(function (y) { return c.norm(y) === n; }); })[0]; if (d && window.DK_TREAT[d.id]) return d.id; }
    var r = c.analyse(s), h = r.hyps.filter(function (x) { return window.DK_TREAT[x.d.id]; })[0];
    return h ? h.d.id : '';
  }
  function treat() {
    var s = C().get(), c = C();
    if (tr.id !== s.id) { tr = {id: s.id, dz: defaultDisease(s), chosen: {}}; }
    var pt = patient(s), flags = store('dk_rx_flags_' + s.id) || {};
    var hyps = c.analyse(s).hyps.filter(function (x) { return window.DK_TREAT[x.d.id]; }).slice(0, 5);
    var all = c.DISEASES.filter(function (d) { return window.DK_TREAT[d.id]; }).sort(function (a, b) { return c.nm(a.names).localeCompare(c.nm(b.names)); });
    var h = '<h1>💊 ' + L('Traitement|Treatment') + '</h1><button class="btn small" id="tr_back">← ' + L('Retour|Back') + '</button>' +
      '<div class="card grid">' +
      '<div><label>' + L('Poids (kg)|Weight (kg)') + '</label><input id="tr_w" type="number" step="0.1" inputmode="decimal" value="' + E(s.weight || '') + '"></div>' +
      '<div><label>' + L('Âge|Age') + '</label><div class="meta" style="padding:8px 0">' + (s.age ? E(s.age) + ' ' + c.t({y: 'years', m: 'months', d: 'days'}[s.ageUnit]) : '—') + (s.preg ? ' · ' + c.t('pregnant') : '') + '</div></div></div>' +
      '<div class="card">' +
      '<label class="check"><input type="checkbox" data-fl="peni"' + (flags.peni ? ' checked' : '') + '> ' + L('Allergie à la pénicilline|Penicillin allergy') + '</label>' +
      '<label class="check"><input type="checkbox" data-fl="sulfa"' + (flags.sulfa ? ' checked' : '') + '> ' + L('Allergie aux sulfamides|Sulfa allergy') + '</label>' +
      '<label class="check"><input type="checkbox" data-fl="renal"' + (flags.renal ? ' checked' : '') + '> ' + L('Insuffisance rénale connue|Known kidney failure') + '</label></div>' +
      '<div class="card"><label for="tr_dz">' + L('Maladie à traiter|Condition to treat') + '</label>' +
      (hyps.length ? '<div class="chips" style="margin:6px 0">' + hyps.map(function (x) { return '<button class="chip' + (x.d.id === tr.dz ? ' on' : '') + '" data-dz="' + x.d.id + '">' + E(c.nm(x.d.names)) + '</button>'; }).join('') + '</div>' : '') +
      '<select id="tr_dz"><option value="">—</option>' + all.map(function (d) { return '<option value="' + d.id + '"' + (d.id === tr.dz ? ' selected' : '') + '>' + E(c.nm(d.names)) + '</option>'; }).join('') + '</select>' +
      '<p class="note">' + all.length + ' ' + L('maladies avec un traitement rédigé pour l\'instant.|conditions with a written treatment so far.') + '</p></div>' +
      '<div id="tr_body"></div>';
    c.main.innerHTML = h;
    $('tr_back').onclick = function () { c.go(s.signs.length || s.dangers.length ? 'results' : 'home'); };
    $('tr_w').onchange = function (e) { s.weight = e.target.value; treat(); };
    c.main.querySelectorAll('[data-fl]').forEach(function (b) { b.onchange = function () { flags[b.dataset.fl] = b.checked; store('dk_rx_flags_' + s.id, flags); treat(); }; });
    c.main.querySelectorAll('[data-dz]').forEach(function (b) { b.onclick = function () { tr.dz = b.dataset.dz; tr.chosen = {}; treat(); }; });
    $('tr_dz').onchange = function (e) { tr.dz = e.target.value; tr.chosen = {}; treat(); };
    drawTreat(s, pt);
  }
  function drawTreat(s, pt) {
    var c = C(), T = window.DK_TREAT[tr.dz], b = $('tr_body');
    if (!T) { b.innerHTML = '<p class="note">' + L('Choisissez une maladie. Pour les autres maladies, suivez le protocole national.|Choose a condition. For other conditions, follow the national protocol.') + '</p>' + rxBlock(s); bindRx(s); return; }
    var h = '';
    if (pt.w === null) h += '<div class="alert-rdv">⚖ ' + L('Entrez le poids pour calculer les doses.|Enter the weight to calculate doses.') + '</div>';
    if (T.refer) h += '<div class="danger-box"><p><strong>⚠ ' + E(L(T.refer)) + '</strong></p></div>';
    var lines = T.lines.concat(T.extra || []);
    lines.forEach(function (l, i) {
      var key = tr.dz + ':' + i, r = dose(l[0], l[1], pt), d = D()[l[0]], bad = r.warn.some(function (w) { return w.lvl === 2; });
      if (tr.chosen[key] === undefined) tr.chosen[key] = i < T.lines.length && !bad && i === 0;
      h += '<div class="rx-line' + (bad ? ' bad' : '') + '"><label class="check"><input type="checkbox" data-rx="' + key + '"' + (tr.chosen[key] ? ' checked' : '') + '> <strong>' + E(L(d.n)) + '</strong> <span class="note">' + E(L(d.route)) + '</span></label>' +
        (l[2] ? '<div class="note">' + E(L(l[2])) + '</div>' : '') +
        '<div class="rx-dose">' + E(r.txt) + '</div>' + (r.note ? '<div class="note">' + E(r.note) + '</div>' : '') +
        r.warn.map(function (w) { return '<div class="rx-warn l' + w.lvl + '">' + (w.lvl === 2 ? '⛔ ' : w.lvl === 1 ? '⚠ ' : 'ℹ ') + E(w.txt) + '</div>'; }).join('') + '</div>';
    });
    if (T.advice) h += '<div class="rule">💬 ' + E(L(T.advice)) + '</div>';
    h += '<p class="note">' + L('Cochez les médicaments à mettre sur l\'ordonnance. Vérifiez chaque dose : elles sont calculées à partir du poids saisi.|Tick the medicines for the prescription. Check each dose: they are calculated from the weight entered.') + '</p>';
    b.innerHTML = h + rxBlock(s);
    b.querySelectorAll('[data-rx]').forEach(function (x) { x.onchange = function () { tr.chosen[x.dataset.rx] = x.checked; drawTreat(s, pt); }; });
    bindRx(s);
  }
  // Lignes cochées → ordonnance
  function chosenLines(s) {
    var pt = patient(s), out = [];
    Object.keys(tr.chosen).forEach(function (key) {
      if (!tr.chosen[key]) return;
      var p = key.split(':'), T = window.DK_TREAT[p[0]]; if (!T) return;
      var l = T.lines.concat(T.extra || [])[+p[1]]; if (!l) return;
      var r = dose(l[0], l[1], pt);
      out.push({code: l[0], name: L(D()[l[0]].n), route: L(D()[l[0]].route), dose: r.txt, note: r.note || '', warn: r.warn});
    });
    return out;
  }
  function rxBlock(s) {
    var rx = chosenLines(s), it = interactions(rx.map(function (x) { return x.code; }));
    var h = '<h2>' + L('Ordonnance|Prescription') + '</h2>';
    if (it.length) h += '<div class="danger-box"><h2>' + L('Interactions et précautions|Interactions and precautions') + '</h2>' + it.map(function (x) {
      return '<p>' + (x[2] === 2 ? '⛔ ' : '⚠ ') + '<strong>' + E(L(D()[x[0]].n)) + ' + ' + E(L(D()[x[1]].n)) + '</strong> : ' + E(L(x[3])) + '</p>'; }).join('') + '</div>';
    if (rx.some(function (x) { return x.warn.some(function (w) { return w.lvl === 2; }); })) h += '<div class="danger-box"><p>⛔ ' + L('Un médicament coché est contre-indiqué pour ce malade. Choisissez une autre option.|A ticked medicine is contraindicated for this patient. Choose another option.') + '</p></div>';
    h += '<div class="letter" id="rx_sheet">' + rxSheet(s, rx) + '</div>' +
      '<div class="no-print"><button class="btn primary" id="rx_save">💾 ' + L('Joindre à la consultation|Attach to the consultation') + '</button><button class="btn" id="rx_print">🖨 ' + C().t('print') + '</button>' +
      '<button class="btn" id="rx_wa">WhatsApp</button><button class="btn" id="rx_mail">✉ E-mail</button></div>';
    return h;
  }
  function rxText(s, rx) {
    var c = C(), ref = store('dk_ref') || {}, L2 = [];
    L2.push(L('ORDONNANCE|PRESCRIPTION') + ' · ' + new Date().toLocaleDateString());
    if (ref.from) L2.push(ref.from + (ref.author ? ' · ' + ref.author : ''));
    L2.push(L('Malade|Patient') + ' : ' + (s.code || '—') + (s.age ? ' · ' + s.age + ' ' + c.t({y: 'years', m: 'months', d: 'days'}[s.ageUnit]) : '') + (s.weight ? ' · ' + s.weight + ' kg' : '') + (s.preg ? ' · ' + c.t('pregnant') : ''));
    var dz = c.DISEASES.filter(function (d) { return d.id === tr.dz; })[0];
    if (dz) L2.push(L('Pour|For') + ' : ' + (s.diag || c.nm(dz.names)));
    L2.push('');
    rx.forEach(function (x, i) { L2.push((i + 1) + '. ' + x.name + ' (' + x.route + ') : ' + x.dose + (x.note ? ' ' + x.note : '')); });
    if (!rx.length) L2.push(L('(aucun médicament coché)|(no medicine ticked)'));
    L2.push('');
    L2.push(L('Prescripteur : ____________________   Signature : ____________|Prescriber: ____________________   Signature: ____________'));
    L2.push(L('Doses proposées par Diagnoki (APSA), à vérifier par le prescripteur.|Doses suggested by Diagnoki (APSA), to be checked by the prescriber.'));
    return L2.join('\n');
  }
  function rxSheet(s, rx) { return '<img src="logo-apsa.png" alt="APSA" class="letter-logo"><pre>' + E(rxText(s, rx)) + '</pre>'; }
  function bindRx(s) {
    var sv = $('rx_save'); if (!sv) return;
    sv.onclick = function () {
      s.rx = chosenLines(s).map(function (x) { return {name: x.name, route: x.route, dose: x.dose}; });
      s.rxFor = tr.dz; C().saveCurrent();
    };
    $('rx_print').onclick = function () { try { window.print(); } catch (e) {} };
    $('rx_wa').onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(rxText(s, chosenLines(s))), '_blank'); };
    $('rx_mail').onclick = function () { location.href = 'mailto:?subject=' + encodeURIComponent(L('Ordonnance|Prescription') + ' ' + (s.code || '')) + '&body=' + encodeURIComponent(rxText(s, chosenLines(s))); };
  }

  // ---------- Calculateur de doses (accueil) ----------
  var dc = {drug: 'para', w: '', y: '', preg: false};
  function doses() {
    var c = C(), keys = Object.keys(D()).sort(function (a, b) { return L(D()[a].n).localeCompare(L(D()[b].n)); });
    var h = '<h1>⚖ ' + L('Doses selon le poids|Weight-based doses') + '</h1><button class="btn small" id="dc_back">← ' + L('Retour|Back') + '</button>' +
      '<div class="card grid"><div><label>' + L('Médicament|Medicine') + '</label><select id="dc_drug">' + keys.map(function (k) { return '<option value="' + k + '"' + (k === dc.drug ? ' selected' : '') + '>' + E(L(D()[k].n)) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + L('Poids (kg)|Weight (kg)') + '</label><input id="dc_w" type="number" step="0.1" inputmode="decimal" value="' + E(dc.w) + '"></div>' +
      '<div><label>' + L('Âge (ans)|Age (years)') + '</label><input id="dc_y" type="number" step="0.1" inputmode="decimal" value="' + E(dc.y) + '"></div></div>' +
      '<label class="check"><input type="checkbox" id="dc_preg"' + (dc.preg ? ' checked' : '') + '> ' + c.t('pregnant') + '</label>' +
      '<div id="dc_res"></div><p class="note">' + L('Posologie habituelle. Pour une maladie précise, la dose peut être différente : ouvrez le traitement depuis la consultation.|Usual dosing. For a given condition the dose may differ: open the treatment from the consultation.') + '</p>';
    c.main.innerHTML = h;
    $('dc_back').onclick = function () { c.go('home'); };
    ['drug', 'w', 'y'].forEach(function (k) { $('dc_' + k).oninput = $('dc_' + k).onchange = function (e) { dc[k] = e.target.value; draw(); }; });
    $('dc_preg').onchange = function (e) { dc.preg = e.target.checked; draw(); };
    function draw() {
      var d = D()[dc.drug], r = dose(dc.drug, null, {w: num(dc.w), y: num(dc.y), preg: dc.preg});
      var forms = d.forms.map(function (f) { return f[0]; }).join(' · ');
      $('dc_res').innerHTML = '<div class="rx-line"><strong>' + E(L(d.n)) + '</strong> <span class="note">' + E(L(d.route)) + ' · ' + E(forms) + '</span><div class="rx-dose">' + E(r.txt) + '</div>' +
        (r.note ? '<div class="note">' + E(r.note) + '</div>' : '') + r.warn.map(function (w) { return '<div class="rx-warn l' + w.lvl + '">' + (w.lvl === 2 ? '⛔ ' : w.lvl === 1 ? '⚠ ' : 'ℹ ') + E(w.txt) + '</div>'; }).join('') + '</div>';
    }
    draw();
  }

  window.DK_SCREENS = Object.assign(window.DK_SCREENS || {}, {treat: treat, doses: doses});
  window.DK_TREAT_TEST = {dose: dose, labFindings: labFindings, interactions: interactions, rxText: rxText, setDz: function (d, ch) { tr.dz = d; tr.chosen = ch || {}; }};
})();
