/* Diagnoki · étape 1 : consultation, signes de danger, hypothèses et examens proposés. APSA. */
(function () {
  'use strict';
  var LI = window.DK_LIDX || {fr: 0, en: 1, sw: 2, ln: 3}, FB = window.DK_FALLBACK || {};
  var lang = 'fr'; try { lang = localStorage.getItem('dk_lang') || 'fr'; } catch (e) {}
  var $main = document.getElementById('main');

  // ---------- Données ----------
  var SIGNS = {}, SIGN_LIST = window.DK_SIGNS.map(function (s) {
    var o = {code: s[0], cat: s[1], names: s[2].split('|')}; SIGNS[o.code] = o; return o;
  });
  var DANGERS = window.DK_DANGERS.map(function (d) {
    return {code: d[0], names: d[1].split('|'), action: d[2].split('|')};
  });
  var EXAMS = {};
  window.DK_EXAMS.forEach(function (e) { EXAMS[e[0]] = {code: e[0], dom: e[1], lvl: e[2], names: e[3].split('|')}; });
  var DISEASES = window.DK_DISEASES.map(function (d) {
    var signs = d[6].split(/\s+/).map(function (t) {
      var m = t.match(/^([a-z0-9_]+)(!?):?(\d)$/);
      return {code: m[1], req: m[2] === '!', w: +m[3]};
    });
    return {id: d[0], icd: d[1], group: d[2], pop: d[3], freq: d[4], names: d[5].split('|'),
      signs: signs, total: signs.reduce(function (a, s) { return a + s.w; }, 0),
      exams: d[7].split(/\s+/), note: d[8].split('|')};
  });
  // Spécificité : un signe présent dans peu de maladies compte davantage
  var DF = {}, N = DISEASES.length;
  DISEASES.forEach(function (d) { d.signs.forEach(function (s) { DF[s.code] = (DF[s.code] || 0) + 1; }); });
  DISEASES.forEach(function (d) {
    d.signs.forEach(function (s) { s.ew = s.w * (0.7 + 0.6 * Math.log(N / DF[s.code]) / Math.log(N)); });
    d.total = d.signs.reduce(function (a, s) { return a + s.ew; }, 0);
  });

  // ---------- Outils ----------
  function t(k) { var v = window.DK_T[k]; return v ? (v[LI[lang]] || v[FB[lang] || 0] || v[0]) : k; }
  function nm(arr) { return arr[LI[lang]] || arr[FB[lang] || 0] || arr[0]; }
  function nm2(arr) { return (lang === 'fr' || FB[lang] === 0) ? arr[0] : (arr[1] || arr[0]); } // textes FR|EN
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function toast(msg) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2500); }
  function standalone() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  // ---------- Voix : lecture à voix haute et dictée ----------
  var VCODE = {fr: 'fr-FR', en: 'en-GB', sw: 'sw-KE', ln: 'ln-CD', es: 'es-ES', zh: 'zh-CN', hi: 'hi-IN', ar: 'ar-SA', de: 'de-DE', nl: 'nl-BE', rw: 'rw-RW', rn: 'rn-BI', lua: 'lua-CD', kg: 'kg-CD'};
  function findVoice(code) {
    if (!('speechSynthesis' in window)) return null;
    var vs = speechSynthesis.getVoices() || [], p = code.split('-')[0];
    return vs.filter(function (v) { return v.lang && v.lang.replace('_', '-').toLowerCase() === code.toLowerCase(); })[0] ||
      vs.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(p + '-') === 0 || v.lang === p; })[0] || null;
  }
  function speak(text) {
    if (!('speechSynthesis' in window)) { toast(t('no_voice')); return; }
    speechSynthesis.cancel();
    var v = findVoice(VCODE[lang] || 'fr-FR'), u = new SpeechSynthesisUtterance(text);
    if (!v) { var fb = FB[lang] === 1 ? 'en-GB' : 'fr-FR'; v = findVoice(fb); u.lang = fb; toast(t('no_voice')); } else u.lang = v.lang;
    if (v) u.voice = v;
    u.rate = 0.95; speechSynthesis.speak(u);
  }
  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = function () {}; } catch (e) {} }
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  function dictate(onText) {
    if (!Rec) { toast(t('no_dictation')); return; }
    var r = new Rec(); r.lang = VCODE[lang] || 'fr-FR'; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = function (e) { onText(e.results[0][0].transcript || ''); };
    r.onerror = function () { toast(t('no_dictation')); };
    toast(t('dictating'));
    try { r.start(); } catch (e) { toast(t('no_dictation')); }
  }
  // Trouve les signes cités dans un texte dicté (mots de 4 lettres et plus)
  function signsFromText(txt) {
    var words = norm(txt).split(/[^a-z0-9\u0600-\u06ff\u0900-\u097f\u4e00-\u9fff]+/).filter(function (w) { return w.length >= 4; });
    var found = [];
    SIGN_LIST.forEach(function (s) {
      var label = norm(nm(s.names));
      if (words.some(function (w) { return label.indexOf(w) >= 0; })) found.push(s.code);
    });
    return found.slice(0, 8);
  }

  // ---------- État de la consultation ----------
  var state;
  function blank() {
    return {id: 'c' + Date.now(), date: new Date().toISOString(), code: '', age: '', ageUnit: 'y', sex: '', preg: false, pp: false, weight: '',
      temp: '', pulse: '', resp: '', bps: '', bpd: '', spo2: '', muac: '', height: '', zone: '', labs: [], dangers: [], signs: [], diag: '', cat: 'gen', q: ''};
  }
  function ageYears(s) {
    var a = parseFloat(s.age); if (isNaN(a)) return null;
    return s.ageUnit === 'm' ? a / 12 : s.ageUnit === 'd' ? a / 365 : a;
  }

  // Signes et dangers déduits des constantes
  function autoSigns(s) {
    var out = [], dz = [], y = ageYears(s), n = function (v) { var x = parseFloat(v); return isNaN(x) ? null : x; };
    var T = n(s.temp), R = n(s.resp), S = n(s.bps), D = n(s.bpd), O = n(s.spo2), M = n(s.muac), P = n(s.pulse);
    if (T !== null && T >= 38) out.push('fievre');
    if (R !== null && y !== null) {
      var lim = y < 2 / 12 ? 60 : y < 1 ? 50 : y < 5 ? 40 : y < 12 ? 30 : 25;
      if (R >= lim) out.push('polypnee');
    }
    if (S !== null || D !== null) {
      if ((S || 0) >= 160 || (D || 0) >= 110) { out.push('hta_severe'); out.push('hta'); }
      else if ((S || 0) >= 140 || (D || 0) >= 90) out.push('hta');
      if (S !== null && S < 90 && S > 0) dz.push('d_choc');
    }
    if (O !== null && O < 90) dz.push('d_detresse');
    if (M !== null && y !== null && y >= 0.5 && y < 5) { if (M < 115) out.push('pb_rouge'); else if (M < 125) out.push('pb_jaune'); }
    if (P !== null && y !== null && y >= 12 && P >= 120) out.push('pouls_rapide');
    if (s.preg) out.push('grossesse');
    if (s.pp) out.push('post_partum');
    if (y !== null && y >= 50) out.push('age_plus_50');
    if (s.preg && ((S || 0) >= 160 || (D || 0) >= 110)) dz.push('d_grossesse');
    // Signes saisis qui sont eux-mêmes des signes de danger
    var has = function (c) { return s.signs.indexOf(c) >= 0 || out.indexOf(c) >= 0; }, fev = has('fievre');
    if (fev && (has('raideur_nuque') || has('fontanelle'))) dz.push('d_raideur');
    if (fev && has('petechies')) dz.push('d_purpura');
    if (has('convulsions')) dz.push('d_convulsions');
    if (has('trouble_conscience')) dz.push('d_conscience');
    if (has('cyanose')) dz.push('d_detresse');
    if (has('defense')) dz.push('d_douleur_abdo');
    if (has('saignement_pp_abondant') || has('hematemese')) dz.push('d_hemorragie');
    if (has('idees_suicide')) dz.push('d_suicide');
    if (has('paralysie') || has('trouble_parole')) dz.push('d_avc');
    if (has('morsure_serpent') && (has('saignements') || has('paralysie_flasque'))) dz.push('d_envenimation');
    if (has('nn_tete_mal') || has('nn_hypothermie')) dz.push('d_nouveau_ne');
    if (s.preg && (has('convulsions') || has('saignement_vag'))) dz.push('d_grossesse');
    dz = dz.filter(function (c, i) { return dz.indexOf(c) === i; });
    return {signs: out, dangers: dz};
  }

  // ---------- Calcul des hypothèses ----------
  function popFactor(d, s) {
    var y = ageYears(s), p = d.pop;
    if (p === 'f' && s.sex === 'm') return 0;
    if (p === 'm' && s.sex === 'f') return 0;
    if (p === 'preg' && !s.preg) return 0;
    if (p === 'pp' && !s.pp) return 0;
    if (p === 'nn') return (y !== null && y <= 28 / 365) ? 1 : 0;
    if (y !== null) {
      if (p === 'child' && y >= 15) return 0.35;
      if (p === 'adult' && y < 15) return 0.3;
    }
    return 1;
  }
  function analyse(s) {
    var au = autoSigns(s), present = {};
    s.signs.concat(au.signs).forEach(function (c) { present[c] = true; });
    var res = [];
    DISEASES.forEach(function (d) {
      var pf = popFactor(d, s); if (!pf) return;
      var got = 0, strong = false, missReq = false, matched = [], missing = [];
      d.signs.forEach(function (x) {
        if (present[x.code]) { got += x.ew; matched.push(x); if (x.w >= 2) strong = true; }
        else { missing.push(x); if (x.req) missReq = true; }
      });
      if (!got || !strong) return;
      var cov = got / d.total;
      var sc = (0.6 * cov + 0.4 * Math.min(got / 8, 1)) * (missReq ? 0.35 : 1) * [0, 0.6, 0.8, 1][d.freq] * pf;
      res.push({d: d, score: sc, matched: matched, missing: missing.sort(function (a, b) { return b.w - a.w; })});
    });
    res.sort(function (a, b) { return b.score - a.score; });
    return {hyps: res.slice(0, 12), auto: au, present: present};
  }
  function lvl(sc) { return sc >= 0.5 ? 'strong' : sc >= 0.28 ? 'medium' : 'weak'; }

  function proposedExams(hyps) {
    var map = {}, order = [];
    hyps.slice(0, 6).forEach(function (h, hi) {
      h.d.exams.forEach(function (e, ei) {
        if (!EXAMS[e]) return;
        if (!map[e]) { map[e] = {e: EXAMS[e], for_: [], rank: hi * 10 + ei}; order.push(e); }
        map[e].for_.push(nm(h.d.names));
        map[e].rank = Math.min(map[e].rank, hi * 10 + ei);
      });
    });
    return order.map(function (k) { return map[k]; }).sort(function (a, b) { return (a.e.lvl - b.e.lvl) || (a.rank - b.rank); });
  }

  // ---------- Stockage local ----------
  function loadAll() { try { return JSON.parse(localStorage.getItem('dk_consults') || '[]'); } catch (e) { return []; } }
  function saveAll(list) { try { localStorage.setItem('dk_consults', JSON.stringify(list)); } catch (e) {} }
  function saveCurrent() {
    var list = loadAll().filter(function (c) { return c.id !== state.id; });
    list.unshift(JSON.parse(JSON.stringify(state))); saveAll(list.slice(0, 200)); toast(t('saved_ok'));
  }

  // ---------- Écrans ----------
  function header() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('tagline').textContent = t('tagline');
    var es = document.getElementById('essai'); if (es) es.textContent = '⚠ ' + t('trial');
    var sel = document.getElementById('lang');
    sel.innerHTML = Object.keys(window.DK_LANGS).map(function (k) { return '<option value="' + k + '"' + (k === lang ? ' selected' : '') + '>' + window.DK_LANGS[k] + '</option>'; }).join('');
  }
  document.getElementById('lang').addEventListener('change', function (e) { lang = e.target.value; try { localStorage.setItem('dk_lang', lang); } catch (x) {} route(); });

  var screen = 'home';
  function go(s) { screen = s; route(); window.scrollTo(0, 0); }
  function route() { header(); var S = {home: home, consult: consult, results: results, library: library, demo: demo}, X = window.DK_SCREENS || {}; (S[screen] || X[screen] || home)(); }

  var demoStep = 0;
  function demo() {
    var D = window.DK_DEMO, st = D.steps[demoStep], last = demoStep === D.steps.length - 1;
    $main.innerHTML = '<h1>' + esc(nm(D.title)) + '</h1>' +
      '<div class="card demo"><div class="art">' + window.DK_ART[st[0]] + '</div><h2>' + esc(nm(st[1])) + '</h2><p>' + esc(nm(st[2])) + '</p>' +
      '<div class="dots">' + D.steps.map(function (x, i) { return '<span class="' + (i === demoStep ? 'on' : '') + '"></span>'; }).join('') + '</div></div>' +
      '<div><button class="btn" id="dprev"' + (demoStep ? '' : ' disabled') + '>← ' + esc(nm(D.prev)) + '</button>' +
      (last ? '<button class="btn primary" id="dtry">▶ ' + esc(nm(D.tryit)) + '</button>' : '<button class="btn primary" id="dnext">' + esc(nm(D.next)) + ' →</button>') +
      '<button class="btn" id="dlisten">🔊 ' + t('listen') + '</button><button class="btn" id="dclose">' + esc(nm(D.close)) + '</button></div>';
    document.getElementById('dprev').onclick = function () { if (demoStep) { demoStep--; demo(); } };
    var n = document.getElementById('dnext'); if (n) n.onclick = function () { demoStep++; demo(); };
    var tr = document.getElementById('dtry'); if (tr) tr.onclick = function () { state = Object.assign(blank(), JSON.parse(JSON.stringify(D.example))); go('results'); };
    document.getElementById('dlisten').onclick = function () { speak(nm(st[1]) + '. ' + nm(st[2])); };
    document.getElementById('dclose').onclick = function () { try { speechSynthesis.cancel(); } catch (e) {} go('home'); };
  }

  function home() {
    var list = loadAll();
    var h = '<h1>Diagnoki</h1>' +
      '<button class="btn primary big" id="start">▶ ' + t('start') + '</button>' +
      '<p class="note">' + esc(t('start_hint')) + '</p>' +
      '<button class="btn" id="demo">▷ ' + esc(nm(window.DK_DEMO.open)) + '</button>' +
      '<div class="howto">' + window.DK_DEMO.steps.slice(0, 5).map(function (st) { return '<div>' + window.DK_ART[st[0]] + '<span>' + esc(nm(st[1]).replace(/^\d\. /, '')) + '</span></div>'; }).join('') + '</div>' +
      '<div class="rule">' + esc(t('rule')) + '</div>' +
      (lang !== 'fr' && lang !== 'en' ? '<p class="note">' + esc(t('translation_note')) + '</p>' : '') +
      '<div class="card"><strong>' + DISEASES.length + '</strong> ' + t('diseases_n') + ' · <strong>' + SIGN_LIST.length + '</strong> ' + t('signs_n') + ' · <strong>' + Object.keys(EXAMS).length + '</strong> ' + t('exams_n') +
      '<br><button class="btn small" id="lib">📚 ' + t('library') + '</button>' + (standalone() ? '' : '<button class="btn small" id="inst">⬇ ' + t('install') + '</button>') + '</div>' +
      (window.DK_TOOLS_HOME ? window.DK_TOOLS_HOME() : '') +
      '<h2>' + t('saved') + '</h2>';
    if (!list.length) h += '<p class="note">' + t('none_saved') + '</p>';
    list.forEach(function (c, i) {
      var r = analyse(c), top = r.hyps[0] ? nm(r.hyps[0].d.names) : '–';
      h += '<div class="list-item"><div><strong>' + esc(c.code || '—') + '</strong> · ' + new Date(c.date).toLocaleDateString() +
        '<br><span class="note">' + esc(c.diag || top) + '</span></div><div class="row" style="flex:0 0 auto">' +
        '<button class="btn small" data-open="' + i + '">' + t('open') + '</button><button class="btn small danger" data-del="' + i + '">✕</button></div></div>';
    });
    $main.innerHTML = h;
    document.getElementById('start').onclick = function () { state = blank(); go('consult'); };
    document.getElementById('lib').onclick = function () { go('library'); };
    document.getElementById('demo').onclick = function () { demoStep = 0; go('demo'); };
    $main.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { state = list[+b.dataset.open]; go('results'); }; });
    $main.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { if (b.dataset.sure) { list.splice(+b.dataset.del, 1); saveAll(list); home(); } else { b.dataset.sure = '1'; b.textContent = t('delete_') + ' ?'; } }; });
    if (window.DK_TOOLS_BIND) window.DK_TOOLS_BIND();
    var ib = document.getElementById('inst');
    if (ib) ib.onclick = function () { if (window.APSAInstaller) window.APSAInstaller.ouvrir(); else toast(t('install')); };
  }

  function field(key, label, type, attrs) {
    return '<div><label for="f_' + key + '">' + esc(label) + '</label><input id="f_' + key + '" data-k="' + key + '" type="' + (type || 'text') + '" value="' + esc(state[key]) + '" ' + (attrs || '') + '></div>';
  }

  function consult() {
    var au = autoSigns(state);
    var h = '<h1>' + t('new_') + '</h1>' +
      '<div class="card"><h2>1. ' + t('patient') + '</h2><div class="grid">' +
      field('code', t('code')) +
      '<div><label>' + t('age') + '</label><div class="row"><input data-k="age" type="number" min="0" inputmode="decimal" value="' + esc(state.age) + '">' +
      '<select data-k="ageUnit"><option value="y"' + (state.ageUnit === 'y' ? ' selected' : '') + '>' + t('years') + '</option><option value="m"' + (state.ageUnit === 'm' ? ' selected' : '') + '>' + t('months') + '</option><option value="d"' + (state.ageUnit === 'd' ? ' selected' : '') + '>' + t('days') + '</option></select></div></div>' +
      '<div><label>' + t('sex') + '</label><select data-k="sex"><option value=""></option><option value="m"' + (state.sex === 'm' ? ' selected' : '') + '>' + t('male') + '</option><option value="f"' + (state.sex === 'f' ? ' selected' : '') + '>' + t('female') + '</option></select></div>' +
      field('weight', t('weight'), 'number', 'inputmode="decimal"') +
      field('height', window.DK_TX ? window.DK_TX('height') : 'Taille (cm)', 'number', 'step="0.1" inputmode="decimal"') +
      field('zone', window.DK_TX ? window.DK_TX('zone') : 'Aire de santé', 'text', 'list="dk_zones"') + '</div>' +
      (window.DK_ZONES_DL ? window.DK_ZONES_DL() : '') +
      '<p class="note">' + esc(t('code_hint')) + '</p>' +
      (state.sex === 'f' ? '<label class="check"><input type="checkbox" data-b="preg"' + (state.preg ? ' checked' : '') + '> ' + t('pregnant') + '</label><label class="check"><input type="checkbox" data-b="pp"' + (state.pp ? ' checked' : '') + '> ' + t('postpartum') + '</label>' : '') +
      '</div>' +
      '<div class="card"><h2>2. ' + t('vitals') + '</h2><div class="grid">' +
      field('temp', t('temp'), 'number', 'step="0.1" inputmode="decimal"') + field('pulse', t('pulse'), 'number', 'inputmode="numeric"') +
      field('resp', t('resp'), 'number', 'inputmode="numeric"') +
      '<div><label>' + t('bp') + '</label><div class="row"><input data-k="bps" type="number" inputmode="numeric" value="' + esc(state.bps) + '" placeholder="120"><input data-k="bpd" type="number" inputmode="numeric" value="' + esc(state.bpd) + '" placeholder="80"></div></div>' +
      field('spo2', t('spo2'), 'number', 'inputmode="numeric"') + field('muac', t('muac'), 'number', 'inputmode="numeric"') + '</div></div>' +
      '<div class="danger-box"><h2>3. ⚠ ' + t('dangers') + '</h2>' +
      DANGERS.map(function (d) {
        var on = state.dangers.indexOf(d.code) >= 0, autoOn = au.dangers.indexOf(d.code) >= 0;
        return '<label class="check"><input type="checkbox" data-d="' + d.code + '"' + (on || autoOn ? ' checked' : '') + (autoOn ? ' disabled' : '') + '> ' + esc(nm(d.names)) + (autoOn ? ' <span class="note">(' + t('auto') + ')</span>' : '') + '</label>';
      }).join('') + '</div>' +
      '<div class="card"><h2>4. ' + t('signs') + '</h2>' +
      '<div class="row"><input id="q" type="search" placeholder="' + esc(t('search')) + '" value="' + esc(state.q) + '"><button class="btn small" id="mic" style="flex:0 0 auto" title="' + esc(t('dictate')) + '">🎤 ' + esc(t('dictate')) + '</button></div>' +
      '<div class="tabs">' + Object.keys(window.DK_CATS).map(function (c) { return '<button class="tab' + (state.cat === c && !state.q ? ' on' : '') + '" data-cat="' + c + '">' + esc(nm(window.DK_CATS[c])) + '</button>'; }).join('') + '</div>' +
      '<div class="chips" id="chips"></div>' +
      '<h2>' + t('selected') + '</h2><div class="chips" id="sel"></div></div>' +
      '<div class="sticky-bottom"><button class="btn primary big" id="go">' + t('analyse') + ' →</button></div>';
    $main.innerHTML = h;
    bindConsult();
    drawChips();
  }

  function drawChips() {
    var au = autoSigns(state), q = norm(state.q || ''), list;
    if (q) list = SIGN_LIST.filter(function (s) { return s.names.some(function (n) { return norm(n).indexOf(q) >= 0; }); }).slice(0, 40);
    else list = SIGN_LIST.filter(function (s) { return s.cat === state.cat; });
    document.getElementById('chips').innerHTML = list.map(function (s) {
      var on = state.signs.indexOf(s.code) >= 0, a = au.signs.indexOf(s.code) >= 0;
      return '<button class="chip' + (on || a ? ' on' : '') + (a ? ' auto' : '') + '" data-s="' + s.code + '">' + esc(nm(s.names)) + '</button>';
    }).join('') || '<span class="note">—</span>';
    var sel = state.signs.map(function (c) { return SIGNS[c] ? '<button class="chip on" data-s="' + c + '">✓ ' + esc(nm(SIGNS[c].names)) + '</button>' : ''; }).join('') +
      au.signs.filter(function (c) { return state.signs.indexOf(c) < 0; }).map(function (c) { return '<span class="chip on auto">' + esc(nm(SIGNS[c].names)) + ' · ' + t('auto') + '</span>'; }).join('');
    document.getElementById('sel').innerHTML = sel || '<span class="note">—</span>';
    $main.querySelectorAll('[data-s]').forEach(function (b) {
      b.onclick = function () {
        var c = b.dataset.s, i = state.signs.indexOf(c);
        if (i >= 0) state.signs.splice(i, 1); else state.signs.push(c);
        drawChips();
      };
    });
  }

  function bindConsult() {
    $main.querySelectorAll('[data-k]').forEach(function (el) {
      el.addEventListener('input', function () { state[el.dataset.k] = el.value; });
      el.addEventListener('change', function () { state[el.dataset.k] = el.value; if (el.dataset.k === 'sex') { if (el.value !== 'f') { state.preg = false; state.pp = false; } consult(); } else refreshAuto(); });
    });
    $main.querySelectorAll('[data-b]').forEach(function (el) { el.onchange = function () { state[el.dataset.b] = el.checked; refreshAuto(); }; });
    $main.querySelectorAll('[data-d]').forEach(function (el) {
      el.onchange = function () { var c = el.dataset.d, i = state.dangers.indexOf(c); if (el.checked && i < 0) state.dangers.push(c); if (!el.checked && i >= 0) state.dangers.splice(i, 1); };
    });
    $main.querySelectorAll('[data-cat]').forEach(function (b) { b.onclick = function () { state.cat = b.dataset.cat; state.q = ''; document.getElementById('q').value = ''; $main.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('on', x === b); }); drawChips(); }; });
    document.getElementById('q').addEventListener('input', function (e) { state.q = e.target.value; $main.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('on', !state.q && x.dataset.cat === state.cat); }); drawChips(); });
    document.getElementById('mic').onclick = function () {
      dictate(function (txt) {
        var f = signsFromText(txt);
        f.forEach(function (c) { if (state.signs.indexOf(c) < 0) state.signs.push(c); });
        state.q = f.length ? '' : txt; document.getElementById('q').value = state.q;
        toast(t('heard') + ' : « ' + txt + ' »'); drawChips();
      });
    };
    document.getElementById('go').onclick = function () {
      var au = autoSigns(state);
      if (!state.signs.length && !au.signs.length && !state.dangers.length && !au.dangers.length) { toast(t('need_signs')); return; }
      go('results');
    };
  }
  function refreshAuto() {
    var au = autoSigns(state);
    $main.querySelectorAll('[data-d]').forEach(function (el) {
      var a = au.dangers.indexOf(el.dataset.d) >= 0;
      el.disabled = a; el.checked = a || state.dangers.indexOf(el.dataset.d) >= 0;
    });
    drawChips();
  }

  function results() {
    var r = analyse(state), au = r.auto;
    var dz = state.dangers.concat(au.dangers.filter(function (d) { return state.dangers.indexOf(d) < 0; }));
    var y = ageYears(state);
    var h = '<h1>' + t('hypotheses') + '</h1>' +
      '<p class="meta">' + esc(state.code || '—') + ' · ' + (state.age ? esc(state.age) + ' ' + t({y: 'years', m: 'months', d: 'days'}[state.ageUnit]) : '') +
      (state.sex ? ' · ' + t(state.sex === 'm' ? 'male' : 'female') : '') + (state.preg ? ' · ' + t('pregnant') : '') + (state.weight ? ' · ' + esc(state.weight) + ' kg' : '') +
      ' · ' + new Date(state.date).toLocaleString() + '</p>';
    if (dz.length) {
      h += '<div class="danger-box"><h2>⚠ ' + t('urgent') + '</h2>' + dz.map(function (c) {
        var d = DANGERS.filter(function (x) { return x.code === c; })[0]; if (!d) return '';
        return '<p><strong>' + esc(nm(d.names)) + '</strong><br>' + esc(t('action')) + ' : ' + esc(nm2(d.action)) + '</p>';
      }).join('') + '</div>';
    }
    h += '<p class="note">' + esc(t('hyp_hint')) + '</p>';
    if (!r.hyps.length) h += '<div class="card">' + t('no_result') + '</div>';
    r.hyps.forEach(function (x) {
      var L = lvl(x.score), d = x.d;
      h += '<div class="hyp ' + L + '"><h3>' + esc(nm(d.names)) + '<span class="badge">' + t(L) + '</span></h3>' +
        '<div class="meta">' + esc(nm(window.DK_GROUPS[d.group] || [d.group])) + ' · ' + t('code_icd') + ' : ' + esc(d.icd || '—') + '</div>' +
        '<div><strong class="note">' + t('why') + ' :</strong> ' + x.matched.map(function (s) { return esc(nm(SIGNS[s.code].names)); }).join(', ') + '</div>' +
        (x.missing.length ? '<div class="no-print"><strong class="note">' + t('look') + ' :</strong><div class="chips">' + x.missing.slice(0, 6).map(function (s) {
          return '<button class="chip look" data-add="' + s.code + '">+ ' + esc(nm(SIGNS[s.code].names)) + (s.req ? ' ★' : '') + '</button>';
        }).join('') + '</div></div>' : '') +
        '<div class="note" style="margin-top:6px">💡 <strong>' + t('key') + ' :</strong> ' + esc(nm2(d.note)) + '</div></div>';
    });
    var ex = proposedExams(r.hyps);
    if (ex.length) {
      h += '<h2>' + t('exams') + '</h2><p class="note">' + esc(t('exams_hint')) + '</p><div class="card">';
      var doms = {};
      ex.forEach(function (x) { (doms[x.e.dom] = doms[x.e.dom] || []).push(x); });
      Object.keys(window.DK_DOMAINS).forEach(function (dm) {
        if (!doms[dm]) return;
        h += '<h3 style="margin:10px 0 4px;font-size:15px">' + esc(nm2(window.DK_DOMAINS[dm])) + '</h3>';
        doms[dm].forEach(function (x) {
          h += '<div class="exam"><input type="checkbox" aria-label="' + esc(nm2(x.e.names)) + '"><div style="flex:1"><strong>' + esc(nm2(x.e.names)) + '</strong><br><span class="note">' + t('for_') + ' : ' + esc(x.for_.join(', ')) + '</span></div><span class="lvl">' + t('level') + ' ' + x.e.lvl + '</span></div>';
        });
      });
      h += '</div>';
    }
    if (window.DK_RESULTS_EXTRA) h += window.DK_RESULTS_EXTRA(state, r);
    h += '<div class="card"><label for="diag">' + t('clinician_note') + '</label><input id="diag" value="' + esc(state.diag || '') + '" list="dl"><datalist id="dl">' +
      DISEASES.map(function (d) { return '<option value="' + esc(nm(d.names)) + '">'; }).join('') + '</datalist></div>' +
      '<div class="rule">' + esc(t('rule')) + '</div>' +
      '<div class="no-print" style="margin-top:10px"><button class="btn" id="listen">🔊 ' + t('listen') + '</button><button class="btn" id="stopv">■ ' + t('stop_') + '</button><button class="btn primary" id="save">💾 ' + t('save') + '</button><button class="btn" id="print">🖨 ' + t('print') + '</button>' +
      '<button class="btn" id="edit">✎ ' + t('edit') + '</button><button class="btn" id="new">＋ ' + t('new_') + '</button><button class="btn" id="home">' + t('home') + '</button></div>';
    $main.innerHTML = h;
    $main.querySelectorAll('[data-add]').forEach(function (b) { b.onclick = function () { if (state.signs.indexOf(b.dataset.add) < 0) state.signs.push(b.dataset.add); results(); }; });
    document.getElementById('diag').oninput = function (e) { state.diag = e.target.value; };
    document.getElementById('listen').onclick = function () {
      var parts = [];
      if (dz.length) parts.push(t('urgent') + '. ' + dz.map(function (c) { var d = DANGERS.filter(function (x) { return x.code === c; })[0]; return d ? nm(d.names) : ''; }).join('. '));
      parts.push(t('hypotheses') + ' : ' + r.hyps.slice(0, 5).map(function (x) { return nm(x.d.names) + ', ' + t(lvl(x.score)); }).join(' ; '));
      if (ex.length) parts.push(t('exams') + ' : ' + ex.slice(0, 6).map(function (x) { return nm2(x.e.names); }).join(', '));
      speak(parts.join('. '));
    };
    document.getElementById('stopv').onclick = function () { try { speechSynthesis.cancel(); } catch (e) {} };
    document.getElementById('save').onclick = saveCurrent;
    document.getElementById('print').onclick = function () { try { window.print(); } catch (e) {} };
    document.getElementById('edit').onclick = function () { go('consult'); };
    document.getElementById('new').onclick = function () { state = blank(); go('consult'); };
    document.getElementById('home').onclick = function () { go('home'); };
    if (window.DK_RESULTS_BIND) window.DK_RESULTS_BIND(state, r);
  }

  var libGroup = '', libQ = '';
  function library() {
    var groups = Object.keys(window.DK_GROUPS);
    var h = '<h1>📚 ' + t('library') + '</h1><button class="btn small" id="home">← ' + t('home') + '</button>' +
      '<input id="lq" type="search" placeholder="' + esc(t('search')) + '" value="' + esc(libQ) + '" style="margin-top:8px">' +
      '<div class="tabs"><button class="tab' + (!libGroup ? ' on' : '') + '" data-g="">' + t('all') + '</button>' +
      groups.map(function (g) { return '<button class="tab' + (libGroup === g ? ' on' : '') + '" data-g="' + g + '">' + esc(nm(window.DK_GROUPS[g])) + '</button>'; }).join('') + '</div><div id="ll"></div>';
    $main.innerHTML = h;
    function draw() {
      var q = norm(libQ);
      var list = DISEASES.filter(function (d) { return (!libGroup || d.group === libGroup) && (!q || d.names.some(function (n) { return norm(n).indexOf(q) >= 0; })); });
      document.getElementById('ll').innerHTML = '<p class="note">' + list.length + ' ' + t('diseases_n') + '</p>' + list.map(function (d) {
        return '<details class="card"><summary><strong>' + esc(nm(d.names)) + '</strong> <span class="meta">· ' + esc(d.icd) + '</span></summary>' +
          '<p class="meta">' + esc(d.names.join(' · ')) + '</p>' +
          '<p><strong>' + t('signs') + ' :</strong> ' + d.signs.slice().sort(function (a, b) { return b.w - a.w; }).map(function (s) { return esc(nm(SIGNS[s.code].names)) + (s.req ? ' ★' : ''); }).join(', ') + '</p>' +
          '<p><strong>' + t('exams') + ' :</strong> ' + d.exams.map(function (e) { return EXAMS[e] ? esc(nm2(EXAMS[e].names)) : e; }).join(', ') + '</p>' +
          '<p class="note">💡 ' + esc(nm2(d.note)) + '</p></details>';
      }).join('');
    }
    draw();
    document.getElementById('home').onclick = function () { go('home'); };
    document.getElementById('lq').oninput = function (e) { libQ = e.target.value; draw(); };
    $main.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { libGroup = b.dataset.g; library(); }; });
  }

  // ---------- Installation (PWA) ----------
  if ('serviceWorker' in navigator && location.protocol === 'https:') { navigator.serviceWorker.register('sw.js').catch(function () {}); }

  // Tests automatiques (console)
  window.DK_ANALYSE = analyse; window.DK_BLANK = blank;
  window.DK_CTX = {t: t, nm: nm, nm2: nm2, esc: esc, toast: toast, speak: speak, go: go, norm: norm,
    get: function () { return state; }, set: function (s) { state = s; }, blank: blank, lang: function () { return lang; },
    ageYears: ageYears, analyse: analyse, autoSigns: autoSigns, proposedExams: proposedExams, lvl: lvl,
    loadAll: loadAll, saveAll: saveAll, saveCurrent: saveCurrent, SIGNS: SIGNS, DANGERS: DANGERS, DISEASES: DISEASES, EXAMS: EXAMS, main: $main};
  window.DK_TEST = {go: go, set: function (s) { state = s; }, lang: function (l) { lang = l; }};
  state = blank();
  route();
})();
