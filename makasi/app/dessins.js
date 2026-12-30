/* Makasi : figures animées et carte des muscles, dessinées pour APSA (aucune image reprise d'une autre appli). */
(function () {
  'use strict';
  var ST = { h: [60, 16], n: [60, 27], p: [60, 53], k: [60, 73], f: [60, 94], e: [64, 40], w: [67, 53] };
  function P(o) { var r = {}; for (var k in ST) r[k] = ST[k]; for (var j in o) r[j] = o[j]; return r; }
  var FACE = { e: [50, 41], w: [48, 55], e2: [70, 41], w2: [72, 55], k: [55, 73], f: [53, 94], k2: [65, 73], f2: [67, 94] };
  // Chaque mouvement : pose A, pose B, accessoire.
  var M = {
    squat: [P({ e: [66, 38], w: [76, 37] }), P({ h: [52, 40], n: [55, 49], p: [43, 69], k: [64, 72], e: [66, 57], w: [77, 53] })],
    fente: [P({}), P({ h: [60, 31], n: [60, 42], p: [60, 66], k: [77, 74], f: [80, 94], k2: [50, 86], f2: [36, 94], e: [60, 54], w: [60, 66] })],
    charniere: [P({ w: [62, 56] }), P({ h: [86, 41], n: [78, 45], p: [55, 53], k: [61, 73], e: [79, 61], w: [79, 76] }), 'barre'],
    pompe: [{ h: [93, 59], n: [84, 63], p: [56, 75], k: [39, 84], f: [22, 93], e: [84, 78], w: [84, 94] },
            { h: [94, 79], n: [85, 82], p: [56, 86], k: [39, 90], f: [22, 93], e: [73, 86], w: [84, 94] }],
    couche: [{ h: [88, 62], n: [79, 64], p: [50, 64], k: [31, 66], f: [29, 94], e: [79, 50], w: [79, 36] },
             { h: [88, 62], n: [79, 64], p: [50, 64], k: [31, 66], f: [29, 94], e: [70, 62], w: [78, 55] }, 'barre', 'banc'],
    rowing: [{ h: [83, 37], n: [75, 41], p: [51, 51], k: [59, 73], f: [57, 94], e: [75, 57], w: [75, 71] },
             { h: [83, 37], n: [75, 41], p: [51, 51], k: [59, 73], f: [57, 94], e: [61, 47], w: [70, 57] }, 'halteres'],
    traction: [{ h: [60, 24], n: [60, 33], p: [60, 59], k: [56, 77], f: [55, 93], k2: [64, 77], f2: [65, 93], e: [47, 20], w: [44, 8], e2: [73, 20], w2: [76, 8] },
               { h: [60, 4], n: [60, 15], p: [60, 41], k: [56, 59], f: [55, 75], k2: [64, 59], f2: [65, 75], e: [41, 18], w: [44, 8], e2: [79, 18], w2: [76, 8] }, null, 'barrefixe'],
    presse: [P(Object.assign({}, FACE, { e: [42, 38], w: [43, 24], e2: [78, 38], w2: [77, 24] })), P(Object.assign({}, FACE, { e: [46, 15], w: [49, 3], e2: [74, 15], w2: [71, 3] })), 'halteres'],
    curl: [P({ e: [63, 41], w: [66, 55] }), P({ e: [63, 41], w: [73, 31] }), 'halteres'],
    triceps: [P({ e: [63, 42], w: [73, 32] }), P({ e: [63, 42], w: [66, 56] }), 'halteres'],
    dips: [P({ e: [63, 42], w: [73, 32] }), P({ e: [63, 42], w: [66, 56] })],
    laterale: [P(FACE), P(Object.assign({}, FACE, { e: [43, 29], w: [30, 27], e2: [77, 29], w2: [90, 27] })), 'halteres'],
    hausse: [P(Object.assign({}, FACE)), P(Object.assign({}, FACE, { h: [60, 12], n: [60, 23], e: [50, 37], w: [48, 51], e2: [70, 37], w2: [72, 51] })), 'halteres'],
    mollet: [P({}), P({ h: [60, 11], n: [60, 22], p: [60, 48], k: [60, 69], e: [60, 36], w: [60, 49] })],
    gainage: [{ h: [92, 75], n: [84, 80], p: [56, 82], k: [39, 87], f: [22, 92], e: [84, 94], w: [96, 94] },
              { h: [92, 74], n: [84, 79], p: [56, 80], k: [39, 86], f: [22, 92], e: [84, 94], w: [96, 94] }],
    crunch: [{ h: [92, 86], n: [83, 88], p: [57, 90], k: [44, 73], f: [33, 93], e: [93, 79], w: [90, 83] },
             { h: [81, 68], n: [75, 75], p: [57, 90], k: [44, 73], f: [33, 93], e: [83, 63], w: [79, 67] }],
    jambes: [{ h: [96, 87], n: [88, 89], p: [60, 90], k: [42, 90], f: [24, 90], e: [74, 92], w: [62, 92] },
             { h: [96, 87], n: [88, 89], p: [60, 90], k: [53, 72], f: [48, 52], e: [74, 92], w: [62, 92] }],
    pont: [{ h: [95, 87], n: [87, 89], p: [61, 90], k: [47, 72], f: [39, 93], e: [74, 92], w: [62, 92] },
           { h: [95, 87], n: [87, 88], p: [63, 73], k: [47, 66], f: [39, 93], e: [74, 92], w: [62, 92] }],
    saut: [P(Object.assign({}, FACE)), P(Object.assign({}, FACE, { h: [60, 11], n: [60, 22], p: [60, 48], k: [52, 68], f: [42, 89], k2: [68, 68], f2: [78, 89], e: [46, 18], w: [40, 5], e2: [74, 18], w2: [80, 5] }))],
    etirement: [P({}), P({ h: [72, 63], n: [67, 57], p: [60, 52], k: [60, 73], e: [67, 74], w: [65, 88] })],
    swing: [{ h: [86, 41], n: [78, 45], p: [55, 53], k: [61, 73], f: [60, 94], e: [70, 62], w: [63, 76] }, P({ e: [72, 33], w: [86, 31] }), 'kettlebell']
  };
  var SEG = [['n', 'p'], ['p', 'k'], ['k', 'f'], ['n', 'e'], ['e', 'w']];
  var SEG2 = [['p', 'k2'], ['k2', 'f2'], ['n', 'e2'], ['e2', 'w2']];
  var calme = false;
  try { calme = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (x) { }
  function g(o, k) { return o[k] || o[k.replace('2', '')]; }
  function anim(attr, a, b) {
    if (calme || a === b) return '';
    return '<animate attributeName="' + attr + '" values="' + a + ';' + b + ';' + a + '" dur="2.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>';
  }
  function ligne(A, B, s, cls) {
    var a1 = g(A, s[0]), a2 = g(A, s[1]), b1 = g(B, s[0]) || a1, b2 = g(B, s[1]) || a2;
    return '<line class="' + cls + '" x1="' + a1[0] + '" y1="' + a1[1] + '" x2="' + a2[0] + '" y2="' + a2[1] + '">' +
      anim('x1', a1[0], b1[0]) + anim('y1', a1[1], b1[1]) + anim('x2', a2[0], b2[0]) + anim('y2', a2[1], b2[1]) + '</line>';
  }
  function rond(A, B, k, r, cls) {
    var a = A[k], b = B[k] || a;
    return '<circle class="' + cls + '" r="' + r + '" cx="' + a[0] + '" cy="' + a[1] + '">' + anim('cx', a[0], b[0]) + anim('cy', a[1], b[1]) + '</circle>';
  }
  window.figure = function (motif) {
    var m = M[motif] || M.squat, A = m[0], B = Object.assign({}, A, m[1]), acc = m[2], dec = m[3];
    var s = '<svg class="fig" viewBox="0 0 120 100" role="img" aria-hidden="true"><line class="sol" x1="6" y1="96" x2="114" y2="96"/>';
    if (dec === 'banc') s += '<rect class="dec" x="30" y="68" width="62" height="6" rx="2"/><line class="dec2" x1="40" y1="74" x2="40" y2="96"/><line class="dec2" x1="84" y1="74" x2="84" y2="96"/>';
    if (dec === 'barrefixe') s += '<line class="dec2" x1="34" y1="8" x2="94" y2="8"/>';
    if (A.k2 || B.k2) SEG2.slice(0, 2).forEach(function (x) { s += ligne(A, B, x, 'm2'); });
    if (A.e2 || B.e2) SEG2.slice(2).forEach(function (x) { s += ligne(A, B, x, 'm2'); });
    SEG.forEach(function (x) { s += ligne(A, B, x, 'm'); });
    s += rond(A, B, 'h', 7.5, 'tete');
    if (acc === 'barre') s += rond(A, B, 'w', 7, 'acc');
    if (acc === 'halteres' || acc === 'kettlebell') { s += rond(A, B, 'w', acc === 'kettlebell' ? 6 : 4.5, 'acc'); if (A.w2) s += rond({ w: A.w2 }, { w: B.w2 }, 'w', 4.5, 'acc'); }
    return s + '</svg>';
  };
  // Carte des muscles : vue de face (gauche) et de dos (droite).
  var R = [
    ['epaules', 'e', 44, 35, 7, 6], ['epaules', 'e', 76, 35, 7, 6], ['pectoraux', 'e', 52, 44, 8, 6], ['pectoraux', 'e', 68, 44, 8, 6],
    ['biceps', 'e', 38, 53, 4.5, 8], ['biceps', 'e', 82, 53, 4.5, 8], ['avantbras', 'e', 35, 70, 4, 8], ['avantbras', 'e', 85, 70, 4, 8],
    ['abdos', 'r', 53, 52, 14, 22], ['adducteurs', 'e', 57, 88, 3, 7], ['adducteurs', 'e', 63, 88, 3, 7],
    ['quadriceps', 'e', 51, 94, 6, 14], ['quadriceps', 'e', 69, 94, 6, 14], ['mollets', 'e', 52, 122, 4.5, 10], ['mollets', 'e', 68, 122, 4.5, 10],
    ['trapezes', 'e', 180, 31, 12, 5], ['epaules', 'e', 164, 36, 7, 6], ['epaules', 'e', 196, 36, 7, 6], ['dos', 'e', 171, 50, 8, 11], ['dos', 'e', 189, 50, 8, 11],
    ['triceps', 'e', 158, 53, 4.5, 8], ['triceps', 'e', 202, 53, 4.5, 8], ['avantbras', 'e', 155, 70, 4, 8], ['avantbras', 'e', 205, 70, 4, 8],
    ['lombaires', 'r', 174, 62, 12, 10], ['abducteurs', 'e', 165, 80, 3, 6], ['abducteurs', 'e', 195, 80, 3, 6], ['fessiers', 'e', 173, 81, 7, 7], ['fessiers', 'e', 187, 81, 7, 7],
    ['ischios', 'e', 172, 100, 6, 12], ['ischios', 'e', 188, 100, 6, 12], ['mollets', 'e', 172, 122, 4.5, 10], ['mollets', 'e', 188, 122, 4.5, 10]
  ];
  window.carteMuscles = function (couleurs, titres) {
    var s = '<svg class="carte" viewBox="0 0 240 140" role="img" aria-label="' + (titres.titre || '') + '">';
    [60, 180].forEach(function (x) {
      s += '<circle class="peau" cx="' + x + '" cy="15" r="8"/><rect class="peau" x="' + (x - 3) + '" y="22" width="6" height="6"/>' +
        '<rect class="peau" x="' + (x - 14) + '" y="30" width="28" height="48" rx="8"/><rect class="peau" x="' + (x - 13) + '" y="76" width="26" height="12" rx="5"/>' +
        '<circle class="peau" cx="' + (x - 26) + '" cy="82" r="3.5"/><circle class="peau" cx="' + (x + 26) + '" cy="82" r="3.5"/>' +
        '<ellipse class="peau" cx="' + (x - 8) + '" cy="134" rx="5" ry="3"/><ellipse class="peau" cx="' + (x + 8) + '" cy="134" rx="5" ry="3"/>';
    });
    R.forEach(function (r) {
      var c = couleurs[r[0]] || 'var(--libre)', t = '<title>' + (titres[r[0]] || r[0]) + '</title>';
      s += r[1] === 'e' ? '<ellipse cx="' + r[2] + '" cy="' + r[3] + '" rx="' + r[4] + '" ry="' + r[5] + '" fill="' + c + '">' + t + '</ellipse>'
        : '<rect x="' + r[2] + '" y="' + r[3] + '" width="' + r[4] + '" height="' + r[5] + '" rx="4" fill="' + c + '">' + t + '</rect>';
    });
    return s + '<text x="60" y="139" class="lg">' + (titres.face || '') + '</text><text x="180" y="139" class="lg">' + (titres.dos || '') + '</text></svg>';
  };
})();
