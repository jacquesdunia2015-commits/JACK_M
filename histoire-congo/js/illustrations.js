/* ==========================================================================
   Illustrations originales (SVG) : monuments, arts, faune, richesses naturelles.
   Dessins stylisés créés pour l'application — viewBox 0 0 200 150.
   ========================================================================== */
(function () {
  var B = "#3b2a20", BR = "#7a4a1c", OR = "#D4A017", J = "#F7D618", R = "#CE1021", BL = "#007FFF";
  function fond(c1, c2, sol) {
    var id = "g" + Math.random().toString(36).slice(2, 8);
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<rect width="200" height="150" rx="14" fill="url(#' + id + ')"/>' + (sol ? '<rect y="128" width="200" height="22" fill="' + sol + '"/>' : "");
  }
  function svg(contenu, titre) { return '<svg class="illus" viewBox="0 0 200 150" role="img" aria-label="' + titre + '">' + contenu + "</svg>"; }
  function soleil(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="14" fill="' + J + '" opacity=".9"/>'; }

  var I = {};
  /* ---------------- Monuments ---------------- */
  I.lumumba = function () {
    return svg(fond("#8ec9ff", "#e6f3ff", "#c9b48a") + soleil(160, 30) +
      '<rect x="74" y="112" width="52" height="24" fill="#9aa1ab"/><rect x="66" y="132" width="68" height="8" fill="#7b828c"/>' +
      '<g fill="' + B + '"><path d="M92 112 L95 88 L105 88 L108 112 Z"/><path d="M88 90 Q86 68 92 60 L108 60 Q114 68 112 90 Z"/><circle cx="100" cy="51" r="8"/></g>' +
      '<path d="M107 63 L121 42 L124 28" stroke="' + B + '" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="124.5" cy="26" r="3.6" fill="' + B + '"/>' +
      '<path d="M92 64 L86 86" stroke="' + B + '" stroke-width="6" stroke-linecap="round"/><path d="M95 50 h4 M101 50 h4" stroke="#cfd3d8" stroke-width="1.2"/>', "Statue de Patrice Lumumba");
  };
  I.tour = function () {
    var r = ""; for (var y = 40; y < 128; y += 11) { var d = (y - 30) * 0.04; r += '<line x1="' + (96 - d) + '" y1="' + y + '" x2="' + (104 + d) + '" y2="' + y + '" stroke="#8e97a2" stroke-width="1.2"/>'; }
    return svg(fond("#ffb36b", "#ffe8c7", "#7a8a5a") + '<path d="M90 132 L96 34 L104 34 L110 132 Z" fill="#dfe3e8"/>' + r +
      '<rect x="91" y="24" width="18" height="12" rx="2" fill="#9aa3ad"/><line x1="100" y1="24" x2="100" y2="8" stroke="#6b737d" stroke-width="2"/>' +
      '<path d="M60 134 Q100 112 140 134 Z" fill="#9aa3ad"/><rect x="0" y="134" width="200" height="16" fill="#5d6b46"/>', "Tour de l'Échangeur de Limete");
  };
  I.mausolee = function () {
    var cols = ""; for (var i = 0; i < 6; i++) cols += '<rect x="' + (60 + i * 16) + '" y="70" width="7" height="44" fill="#f4f1ea"/>';
    return svg(fond("#7cc0ff", "#e8f4ff", "#b9a27a") + '<rect x="50" y="114" width="100" height="8" fill="#d9d2c3"/><rect x="44" y="122" width="112" height="8" fill="#c9c0ae"/>' +
      '<rect x="54" y="66" width="92" height="6" fill="#e6e0d3"/>' + cols + '<path d="M50 66 L100 40 L150 66 Z" fill="#ece6d8"/><path d="M84 40 Q100 18 116 40 Z" fill="' + OR + '"/>' +
      '<rect x="92" y="88" width="16" height="26" fill="' + BL + '"/><path d="M92 88 L108 88 L92 114 Z" fill="' + R + '" opacity=".9"/>', "Mausolée");
  };
  I.palais = function () {
    var cols = ""; for (var i = 0; i < 10; i++) cols += '<rect x="' + (34 + i * 14) + '" y="72" width="6" height="40" fill="#fbfaf6"/>';
    return svg(fond("#66b3ff", "#dff0ff", "#86a35c") + '<rect x="24" y="112" width="152" height="10" fill="#d8d1c2"/><rect x="28" y="64" width="144" height="10" fill="#efe9dc"/>' + cols +
      '<rect x="28" y="58" width="144" height="6" fill="#e2dccd"/><line x1="100" y1="58" x2="100" y2="22" stroke="#555" stroke-width="2"/>' +
      '<g transform="translate(101 22)"><g class="drap-ondule"><rect width="30" height="20" fill="' + BL + '"/><polygon points="0,20 0,15 24,0 30,0 30,5 6,20" fill="' + J + '"/><polygon points="0,20 0,17.5 27,0 30,0 30,2.5 3,20" fill="' + R + '"/><rect width="30" height="20" fill="url(#pli-drapeau)"/></g></g>', "Palais de la Nation");
  };
  I.stade = function () {
    return svg(fond("#1a2a6c", "#3a6fd8") + '<circle cx="40" cy="30" r="3" fill="#fff"/><circle cx="160" cy="24" r="2.5" fill="#fff"/><circle cx="120" cy="18" r="2" fill="#fff"/>' +
      '<ellipse cx="100" cy="100" rx="86" ry="38" fill="#b8bec7"/><ellipse cx="100" cy="98" rx="74" ry="30" fill="' + R + '"/><ellipse cx="100" cy="98" rx="62" ry="22" fill="' + J + '"/><ellipse cx="100" cy="98" rx="52" ry="16" fill="#2f9e44"/>' +
      '<line x1="100" y1="82" x2="100" y2="114" stroke="#fff" stroke-width="1.2"/><circle cx="100" cy="98" r="5" fill="none" stroke="#fff" stroke-width="1.2"/>' +
      '<rect x="20" y="40" width="4" height="40" fill="#ccc"/><rect x="176" y="40" width="4" height="40" fill="#ccc"/><circle cx="22" cy="38" r="6" fill="#fff8b0"/><circle cx="178" cy="38" r="6" fill="#fff8b0"/>', "Stade des Martyrs");
  };
  I.statues = function () {
    return svg(fond("#c7ccd4", "#eef0f3", "#7d8a6a") + '<rect x="40" y="96" width="34" height="34" fill="#8c939c"/><rect x="126" y="96" width="34" height="34" fill="#8c939c"/>' +
      '<g fill="#5f666f"><circle cx="57" cy="52" r="7"/><path d="M48 96 L50 62 L64 62 L66 96 Z"/><rect x="47" y="43" width="20" height="4"/></g>' +
      '<g fill="#5f666f" transform="rotate(-14 143 96)"><circle cx="143" cy="54" r="7"/><path d="M134 96 L136 64 L150 64 L152 96 Z"/></g>' +
      '<path d="M86 70 h28 M108 64 l6 6 -6 6" stroke="' + R + '" stroke-width="3" fill="none" stroke-linecap="round"/>', "Statues coloniales retirées");
  };
  I.musee = function () {
    return svg(fond("#ffd27a", "#fff3d6", "#9b8a62") + '<rect x="36" y="60" width="128" height="68" fill="#f6efe2"/><rect x="36" y="56" width="128" height="8" fill="' + BR + '"/>' +
      '<rect x="48" y="74" width="26" height="40" fill="#e9dcc3"/><rect x="87" y="74" width="26" height="54" fill="' + B + '"/><rect x="126" y="74" width="26" height="40" fill="#e9dcc3"/>' +
      '<path d="M55 108 q6 -26 12 0 z" fill="' + BR + '"/><circle cx="61" cy="86" r="5" fill="' + BR + '"/><path d="M133 108 l6 -24 6 24 z" fill="' + OR + '"/><circle cx="139" cy="82" r="4" fill="' + OR + '"/>', "Musée national");
  };
  I.ruines = function () {
    return svg(fond("#ffc58a", "#ffecd2", "#a88e5e") + '<path d="M30 128 L30 80 L44 76 L46 128 Z" fill="#b9a07a"/><path d="M60 128 L60 66 L80 60 L84 70 L82 128 Z" fill="#c8af88"/>' +
      '<path d="M100 128 L100 54 Q118 40 136 54 L136 128 L126 128 L126 70 L110 70 L110 128 Z" fill="#c8af88"/><path d="M150 128 L152 90 L170 88 L172 128 Z" fill="#b9a07a"/>' +
      '<path d="M112 46 v-14 M106 38 h12" stroke="#8a7350" stroke-width="3"/>', "Ruines de Mbanza Kongo");
  };

  /* ---------------- Arts et objets ---------------- */
  I.nkisi = function () {
    var clous = ""; for (var i = 0; i < 26; i++) { var a = i / 26 * Math.PI * 2, x = 100 + Math.cos(a) * 20, y = 88 + Math.sin(a) * 26; clous += '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + (100 + Math.cos(a) * 30).toFixed(1) + '" y2="' + (88 + Math.sin(a) * 36).toFixed(1) + '" stroke="#7b7f86" stroke-width="2"/>'; }
    return svg(fond("#2b1d14", "#5a3a22") + clous + '<ellipse cx="100" cy="90" rx="20" ry="28" fill="' + BR + '"/><circle cx="100" cy="48" r="14" fill="' + BR + '"/>' +
      '<rect x="92" y="82" width="16" height="12" rx="2" fill="#dfe7ef"/><circle cx="95" cy="46" r="2.6" fill="#fff"/><circle cx="105" cy="46" r="2.6" fill="#fff"/>' +
      '<rect x="88" y="116" width="8" height="20" fill="' + BR + '"/><rect x="104" y="116" width="8" height="20" fill="' + BR + '"/>', "Nkisi nkondi kongo");
  };
  I.kuba = function () {
    var tri = ""; for (var i = 0; i < 8; i++) tri += '<polygon points="' + (62 + i * 10) + ',96 ' + (67 + i * 10) + ',88 ' + (72 + i * 10) + ',96" fill="' + (i % 2 ? "#fff" : B) + '"/>';
    var cauris = ""; for (var j = 0; j < 9; j++) cauris += '<ellipse cx="' + (66 + j * 8.5) + '" cy="46" rx="3" ry="2" fill="#fff"/>';
    return svg(fond("#6d3b8a", "#b07cc9") + '<path d="M58 44 Q100 20 142 44 L138 108 Q100 134 62 108 Z" fill="' + BR + '"/>' + cauris +
      '<rect x="60" y="86" width="80" height="12" fill="' + OR + '"/>' + tri +
      '<path d="M76 64 q8 -6 16 0 M108 64 q8 -6 16 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M100 66 v18" stroke="' + B + '" stroke-width="4"/><rect x="90" y="104" width="20" height="6" rx="3" fill="' + B + '"/>', "Masque royal kuba");
  };
  I.lukasa = function () {
    var perles = "", cols = ["#fff", R, BL, J, "#fff", R];
    for (var i = 0; i < 22; i++) perles += '<circle cx="' + (82 + (i * 37) % 36) + '" cy="' + (38 + i * 3.6) + '" r="2.6" fill="' + cols[i % 6] + '"/>';
    return svg(fond("#3b5b7a", "#7ea1c4") + '<path d="M74 26 Q100 34 126 26 L118 75 L126 124 Q100 116 74 124 L82 75 Z" fill="' + BR + '"/>' + perles, "Lukasa luba, planche de mémoire");
  };
  I.siege = function () {
    return svg(fond("#2f2219", "#6b4a32") + '<ellipse cx="100" cy="34" rx="40" ry="9" fill="' + B + '"/><ellipse cx="100" cy="31" rx="40" ry="8" fill="#5a3a24"/>' +
      '<path d="M82 40 L88 60 M118 40 L112 60" stroke="' + B + '" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="56" r="10" fill="' + B + '"/>' +
      '<path d="M88 66 Q100 60 112 66 L114 100 Q100 106 86 100 Z" fill="' + B + '"/><circle cx="94" cy="78" r="3" fill="#5a3a24"/><circle cx="106" cy="78" r="3" fill="#5a3a24"/>' +
      '<path d="M86 100 Q80 114 90 118 M114 100 Q120 114 110 118" stroke="' + B + '" stroke-width="7" fill="none"/><ellipse cx="100" cy="122" rx="36" ry="8" fill="' + B + '"/>', "Siège à cariatide luba");
  };
  I.pwo = function () {
    return svg(fond("#a3542c", "#e0a06a") + '<path d="M60 52 Q100 6 140 52 Z" fill="' + B + '"/><ellipse cx="100" cy="78" rx="34" ry="40" fill="#b8743e"/>' +
      '<path d="M80 70 q8 5 16 0 M104 70 q8 5 16 0" stroke="' + B + '" stroke-width="3" fill="none"/><path d="M100 76 v14" stroke="#8a5428" stroke-width="4"/><path d="M90 100 q10 6 20 0" stroke="' + B + '" stroke-width="3" fill="none"/>' +
      '<path d="M76 88 l4 4 -4 4 M124 88 l-4 4 4 4 M96 50 l4 -6 4 6" stroke="' + B + '" stroke-width="2" fill="none"/>', "Masque chokwe Mwana Pwo");
  };
  I.harpe = function () {
    var cordes = ""; for (var i = 0; i < 5; i++) cordes += '<line x1="' + (78 + i * 7) + '" y1="' + (104 - i * 4) + '" x2="' + (88 + i * 10) + '" y2="' + (40 + i * 6) + '" stroke="#f4e7c8" stroke-width="1"/>';
    return svg(fond("#7a4f12", "#d6a64a") + '<ellipse cx="88" cy="110" rx="34" ry="16" fill="' + BR + '"/><path d="M110 104 Q150 70 130 30" stroke="' + B + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="128" cy="22" rx="8" ry="11" fill="' + B + '"/><path d="M118 16 q10 -14 22 -2" stroke="' + B + '" stroke-width="5" fill="none"/>' + cordes, "Harpe mangbetu");
  };
  I.ishango = function () {
    var n = ""; for (var i = 0; i < 24; i++) n += '<line x1="' + (52 + i * 4.2) + '" y1="' + (i % 3 === 0 ? 66 : 70) + '" x2="' + (52 + i * 4.2) + '" y2="80" stroke="' + B + '" stroke-width="1.4"/>';
    return svg(fond("#173b5a", "#3f7cad") + '<path d="M40 72 Q36 62 46 64 L150 66 Q160 62 158 74 Q162 86 150 84 L46 84 Q36 86 40 76 Z" fill="#efe2c2"/>' + n +
      '<polygon points="158,70 176,64 172,82" fill="#d9e8f2" stroke="#9fb7c8"/><text x="100" y="118" text-anchor="middle" font-family="Georgia" font-size="16" fill="' + J + '">11 · 13 · 17 · 19</text>', "Os d'Ishango");
  };
  I.croisette = function () {
    return svg(fond("#3a2412", "#8a5a2c") + '<path d="M60 40 L84 64 L60 88 L74 102 L100 78 L126 102 L140 88 L116 64 L140 40 L126 26 L100 50 L74 26 Z" fill="#c8733a" stroke="#8a4a1e" stroke-width="2" transform="translate(0 10)"/>' +
      '<path d="M66 40 L100 70 L134 40" stroke="#e8a06a" stroke-width="2" fill="none" transform="translate(0 10)"/>', "Croisette de cuivre");
  };

  /* ---------------- Faune ---------------- */
  I.okapi = function () {
    var ray = ""; for (var i = 0; i < 6; i++) ray += '<path d="M' + (60 + i * 4) + ' 78 q-4 10 0 20" stroke="#fff" stroke-width="2" fill="none"/>';
    var jr = ""; [66, 74, 118, 126].forEach(function (x) { for (var k = 0; k < 4; k++) jr += '<line x1="' + x + '" y1="' + (102 + k * 5) + '" x2="' + (x + 7) + '" y2="' + (102 + k * 5) + '" stroke="#fff" stroke-width="1.8"/>'; });
    return svg(fond("#1f5a2b", "#5f9e4c", "#3f6b2a") +
      '<g fill="#4a2417"><ellipse cx="96" cy="88" rx="38" ry="18"/><path d="M118 80 L136 46 L148 50 L132 88 Z"/><path d="M136 40 L164 48 L160 56 L140 52 Z"/><rect x="64" y="96" width="7" height="32"/><rect x="74" y="96" width="7" height="32"/><rect x="116" y="96" width="7" height="32"/><rect x="126" y="96" width="7" height="32"/></g>' +
      '<path d="M140 40 l-2 -8 M146 42 l0 -8" stroke="#4a2417" stroke-width="3"/><circle cx="150" cy="47" r="1.6" fill="#fff"/>' + ray + jr, "Okapi");
  };
  I.bonobo = function () {
    return svg(fond("#1d4d2a", "#4f8f3f", "#355c25") + '<ellipse cx="100" cy="100" rx="30" ry="30" fill="#1b1512"/><circle cx="100" cy="56" r="18" fill="#1b1512"/>' +
      '<ellipse cx="100" cy="62" rx="11" ry="10" fill="#3a2a22"/><circle cx="95" cy="57" r="2" fill="#fff"/><circle cx="105" cy="57" r="2" fill="#fff"/><path d="M94 67 q6 4 12 0" stroke="#d9a3a3" stroke-width="2" fill="none"/>' +
      '<path d="M84 42 L100 48 L116 42" stroke="#1b1512" stroke-width="6" fill="none"/><path d="M72 86 Q56 110 70 128 M128 86 Q146 108 132 128" stroke="#1b1512" stroke-width="10" fill="none" stroke-linecap="round"/>', "Bonobo");
  };
  I.gorille = function () {
    return svg(fond("#2c4a3a", "#6c8f6c", "#40603a") + '<path d="M50 128 Q46 80 74 66 Q100 54 126 66 Q154 80 150 128 Z" fill="#222"/><path d="M80 70 Q100 62 120 70 L118 100 Q100 108 82 100 Z" fill="#6f7a80" opacity=".6"/>' +
      '<path d="M86 48 Q100 26 114 48 Q118 66 100 70 Q82 66 86 48 Z" fill="#222"/><ellipse cx="100" cy="56" rx="10" ry="8" fill="#3a3a3a"/><circle cx="95" cy="50" r="1.8" fill="#f0c36b"/><circle cx="105" cy="50" r="1.8" fill="#f0c36b"/>' +
      '<path d="M56 96 Q40 116 48 132 M144 96 Q160 116 152 132" stroke="#222" stroke-width="14" fill="none" stroke-linecap="round"/>', "Gorille");
  };
  I.elephant = function () {
    return svg(fond("#3f6b3a", "#9cc47f", "#5c7d3c") + '<ellipse cx="92" cy="84" rx="44" ry="28" fill="#6c6f75"/><circle cx="138" cy="70" r="20" fill="#6c6f75"/><ellipse cx="128" cy="68" rx="14" ry="18" fill="#5a5d63"/>' +
      '<path d="M154 74 Q166 100 156 120" stroke="#6c6f75" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M150 84 q12 6 18 -4" stroke="#f4efe2" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<rect x="58" y="100" width="13" height="28" fill="#6c6f75"/><rect x="78" y="102" width="13" height="26" fill="#6c6f75"/><rect x="104" y="100" width="13" height="28" fill="#6c6f75"/><rect x="122" y="96" width="13" height="32" fill="#6c6f75"/><circle cx="144" cy="64" r="2" fill="#111"/>', "Éléphant de forêt");
  };
  I.leopard = function () {
    var t = ""; [[70, 80], [82, 74], [94, 82], [106, 74], [118, 80], [76, 90], [100, 92], [124, 88], [88, 86], [112, 86]].forEach(function (p) { t += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="none" stroke="#3b2410" stroke-width="2"/>'; });
    return svg(fond("#8a5a1a", "#e0b25a", "#9c7a3a") + '<ellipse cx="98" cy="84" rx="40" ry="14" fill="' + OR + '"/><circle cx="144" cy="74" r="12" fill="' + OR + '"/><path d="M136 64 l2 -6 5 5 M148 63 l4 -5 2 7" fill="' + OR + '"/>' +
      '<path d="M58 82 Q34 72 40 48" stroke="' + OR + '" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="66" y="92" width="7" height="34" fill="' + OR + '"/><rect x="80" y="94" width="7" height="32" fill="' + OR + '"/><rect x="112" y="94" width="7" height="32" fill="' + OR + '"/><rect x="124" y="92" width="7" height="34" fill="' + OR + '"/>' +
      t + '<circle cx="148" cy="72" r="1.8" fill="#111"/><path d="M152 78 l4 1" stroke="#111"/>', "Léopard");
  };
  I.paon = function () {
    return svg(fond("#0f3d3a", "#2e7d6e", "#24503c") + '<path d="M60 100 Q40 70 70 60 Q60 86 80 98 Z" fill="#0b5d4f"/><ellipse cx="100" cy="90" rx="26" ry="20" fill="#1d4fa0"/><circle cx="124" cy="64" r="10" fill="#1d4fa0"/>' +
      '<path d="M122 54 l-4 -12 M126 54 l2 -12" stroke="#f5f0e1" stroke-width="2.5"/><path d="M132 64 l10 3 -10 3 z" fill="#c9a24a"/><circle cx="126" cy="62" r="1.8" fill="#fff"/><circle cx="128" cy="70" r="3" fill="' + R + '"/>' +
      '<path d="M92 108 l-4 20 M108 108 l4 20" stroke="#6b5a3a" stroke-width="3"/>', "Paon du Congo");
  };
  I.rhino = function () {
    return svg(fond("#9c7a3a", "#e6cf8a", "#a88c4a") + '<ellipse cx="92" cy="86" rx="44" ry="24" fill="#8b8b85"/><path d="M128 76 Q160 74 164 96 L136 104 Z" fill="#8b8b85"/>' +
      '<path d="M156 82 l8 -18 2 20 z M146 80 l4 -10 2 10 z" fill="#d9d4c5"/><rect x="58" y="100" width="12" height="26" fill="#8b8b85"/><rect x="78" y="102" width="12" height="24" fill="#8b8b85"/><rect x="104" y="100" width="12" height="26" fill="#8b8b85"/><rect x="120" y="98" width="12" height="28" fill="#8b8b85"/><path d="M128 70 l4 -8 3 8" fill="#8b8b85"/><circle cx="142" cy="84" r="1.8" fill="#111"/>', "Rhinocéros blanc du Nord");
  };

  /* ---------------- Richesses naturelles ---------------- */
  I.fleuve = function () {
    return svg(fond("#7cc6ff", "#dff2ff") + '<path d="M0 90 Q50 70 100 92 T200 86 L200 150 L0 150 Z" fill="#2d7fd0"/><path d="M0 104 Q50 86 100 106 T200 100" stroke="#bfe3ff" stroke-width="2" fill="none"/>' +
      '<path d="M0 90 Q50 70 100 92 T200 86" stroke="#2f7a2f" stroke-width="10" fill="none" opacity=".0"/><path d="M20 130 q16 -10 40 0 q-20 8 -40 0z" fill="#5a3a22"/><path d="M28 126 l0 -14 M44 126 l0 -12" stroke="#5a3a22" stroke-width="2"/>' +
      '<path d="M0 82 Q30 60 60 76 Q80 52 110 74 Q140 50 170 70 Q190 60 200 66 L200 86 Q150 76 100 92 Q50 70 0 90 Z" fill="#2f7a2f"/>', "Le fleuve Congo");
  };
  I.inga = function () {
    var e = ""; for (var i = 0; i < 6; i++) e += '<rect x="' + (40 + i * 22) + '" y="62" width="12" height="40" fill="#a7b0ba"/><path d="M' + (42 + i * 22) + ' 102 q4 14 8 30" stroke="#bfe3ff" stroke-width="3" fill="none"/>';
    return svg(fond("#ffd27a", "#fff1cf") + '<rect x="0" y="40" width="200" height="22" fill="#2d7fd0"/><rect x="30" y="56" width="140" height="10" fill="#c5ccd4"/>' + e + '<rect x="0" y="118" width="200" height="32" fill="#2d7fd0"/>' +
      '<path d="M170 20 l-10 20 h10 l-8 18" stroke="' + J + '" stroke-width="4" fill="none" stroke-linejoin="round"/>', "Barrages d'Inga");
  };
  I.volcan = function () {
    return svg(fond("#2a1633", "#8a3b3b") + '<path d="M10 140 L80 52 L120 52 L190 140 Z" fill="#3a2a2a"/><path d="M80 52 L120 52 L112 62 L88 62 Z" fill="#ff7a1a"/><ellipse cx="100" cy="54" rx="18" ry="4" fill="#ffd23a"/>' +
      '<path d="M96 62 Q90 90 70 120 M106 62 Q116 92 128 118" stroke="#ff5a1a" stroke-width="3" fill="none"/><circle cx="92" cy="34" r="10" fill="#6b6170" opacity=".8"/><circle cx="108" cy="24" r="13" fill="#6b6170" opacity=".7"/><circle cx="124" cy="14" r="9" fill="#6b6170" opacity=".6"/>', "Volcan Nyiragongo");
  };
  I.mineraux = function () {
    return svg(fond("#1c2333", "#3d4a66") + '<polygon points="40,120 52,70 66,64 74,118" fill="#3a6fd8"/><polygon points="52,70 66,64 60,56" fill="#7fa8ff"/>' +
      '<polygon points="80,122 96,58 112,52 120,122" fill="#2a4fb0"/><polygon points="96,58 112,52 104,42" fill="#9cc0ff"/>' +
      '<path d="M128 122 q8 -22 26 -18 q14 6 10 18 z" fill="' + J + '"/><path d="M136 112 q6 -8 14 -6" stroke="#fff6b0" stroke-width="2" fill="none"/>' +
      '<rect x="20" y="120" width="160" height="10" rx="3" fill="#c8733a"/><polygon points="150,70 160,56 170,70 160,84" fill="#e8f4ff" stroke="#a8c8e8"/>', "Richesses minérales");
  };
  I.foret = function () {
    var a = ""; [[30, 80, 26], [70, 70, 30], [112, 76, 28], [154, 70, 30], [186, 84, 22], [50, 96, 22], [134, 98, 22], [92, 100, 20]].forEach(function (t, i) { a += '<rect x="' + (t[0] - 3) + '" y="' + t[1] + '" width="6" height="' + (128 - t[1]) + '" fill="#4a2e1a"/><circle cx="' + t[0] + '" cy="' + t[1] + '" r="' + t[2] + '" fill="' + (i % 2 ? "#1f7a3a" : "#2a9a4a") + '"/>'; });
    return svg(fond("#a8e0ff", "#e8f8ff", "#2d6a2d") + a + '<path d="M0 138 Q60 128 100 138 T200 134 L200 150 L0 150 Z" fill="#3d8fd6"/>', "La forêt du bassin du Congo");
  };
  I.chutes = function () {
    var e = ""; for (var i = 0; i < 9; i++) e += '<path d="M' + (66 + i * 8) + ' 50 q-2 40 0 76" stroke="#e8f6ff" stroke-width="3" fill="none" opacity=".85"/>';
    return svg(fond("#7cc6ff", "#e0f3ff") + '<rect x="0" y="40" width="64" height="110" fill="#5a4a3a"/><rect x="136" y="40" width="64" height="110" fill="#5a4a3a"/><rect x="60" y="42" width="80" height="86" fill="#4a9be0"/>' + e +
      '<rect x="0" y="34" width="64" height="10" fill="#2f7a2f"/><rect x="136" y="34" width="64" height="10" fill="#2f7a2f"/><ellipse cx="100" cy="132" rx="60" ry="10" fill="#f2fbff"/>', "Chutes");
  };
  I.rwenzori = function () {
    return svg(fond("#6aa8e8", "#e8f3ff", "#4d7a3a") + '<path d="M0 128 L50 64 L80 96 L118 34 L160 88 L180 70 L200 92 L200 128 Z" fill="#5c6b7a"/>' +
      '<path d="M106 54 L118 34 L132 56 L124 52 L118 58 L112 52 Z" fill="#fff"/><path d="M42 74 L50 64 L58 74 Z" fill="#fff"/>' + soleil(30, 28), "Monts Rwenzori");
  };
  I.tourbiere = function () {
    var h = ""; for (var i = 0; i < 26; i++) h += '<path d="M' + (8 + i * 7.5) + ' 128 q2 -16 ' + (i % 2 ? 4 : -3) + ' -26" stroke="#5e8f3a" stroke-width="2" fill="none"/>';
    return svg(fond("#c8e6c9", "#f1f8e9") + '<rect y="110" width="200" height="40" fill="#3e2c1c"/><path d="M0 116 Q50 106 100 116 T200 112 L200 124 L0 124 Z" fill="#4a7ba8"/>' + h, "Tourbières de la Cuvette centrale");
  };

  /* ---------------- Armoiries ---------------- */
  I.armoiries = function () {
    var taches = ""; [[88, 52], [112, 52], [80, 66], [120, 66], [100, 44], [92, 74], [108, 74]].forEach(function (p) { taches += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="#3b2410"/>'; });
    return svg('<rect width="200" height="150" rx="14" fill="#f8f4ea"/>' +
      '<path d="M44 118 Q30 70 58 26" stroke="#f4efe2" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M44 118 Q30 70 58 26" stroke="#cfc6b0" stroke-width="2" fill="none"/>' +
      '<line x1="156" y1="120" x2="148" y2="30" stroke="#6b4a2a" stroke-width="4"/><path d="M148 30 l-6 -14 6 -10 6 10 z" fill="#8a8f98"/>' +
      '<path d="M74 38 l4 -12 10 8 M126 38 l-4 -12 -10 8" fill="' + OR + '"/><ellipse cx="100" cy="62" rx="30" ry="30" fill="' + OR + '"/>' + taches +
      '<ellipse cx="90" cy="58" rx="5" ry="3.4" fill="#fff"/><ellipse cx="110" cy="58" rx="5" ry="3.4" fill="#fff"/><circle cx="90" cy="58" r="2" fill="#1b1a17"/><circle cx="110" cy="58" r="2" fill="#1b1a17"/>' +
      '<path d="M94 72 L100 78 L106 72 Z" fill="#3b2410"/><path d="M100 78 q-6 8 -12 4 M100 78 q6 8 12 4" stroke="#3b2410" stroke-width="2" fill="none"/>' +
      '<path d="M30 110 L170 110 L162 124 L170 138 L30 138 L38 124 Z" fill="' + R + '"/><text x="100" y="128" text-anchor="middle" font-family="Georgia" font-size="11" font-weight="700" fill="#fff" letter-spacing="1">JUSTICE · PAIX · TRAVAIL</text>', "Armoiries de la RDC");
  };

  /* ---------------- Histoire militaire ---------------- */
  function soldat(x, y, k, coul) {
    k = k || 1; coul = coul || "#6b5a2e";
    return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' +
      '<rect x="-7" y="-46" width="14" height="10" rx="2" fill="' + R + '"/><circle cx="0" cy="-30" r="7" fill="#4a2c1a"/>' +
      '<path d="M-10 -22 L10 -22 L12 6 L-12 6 Z" fill="' + coul + '"/><rect x="-11" y="-6" width="22" height="4" fill="#3b2f1a"/>' +
      '<rect x="-9" y="6" width="7" height="24" fill="' + coul + '"/><rect x="2" y="6" width="7" height="24" fill="' + coul + '"/>' +
      '<line x1="13" y1="-26" x2="20" y2="20" stroke="#3b2a20" stroke-width="3"/><line x1="12" y1="-30" x2="13" y2="-26" stroke="#9aa1ab" stroke-width="2"/></g>';
  }
  I.askari = function () {
    return svg(fond("#e9b35a", "#fbe3b0", "#a88e5e") + '<path d="M0 118 Q50 90 100 110 T200 100 L200 128 L0 128 Z" fill="#8fa35c"/>' +
      soldat(60, 110, 1.1) + soldat(100, 112, 1.2) + soldat(142, 110, 1.1) +
      '<g transform="translate(100 24)"><rect width="26" height="18" fill="#0b3d91"/>' + '<polygon points="13,3 15,8 20,8 16,11 18,16 13,13 8,16 10,11 6,8 11,8" fill="' + J + '"/></g><line x1="100" y1="24" x2="100" y2="62" stroke="#3b2a20" stroke-width="2"/>', "Soldats congolais de la Force publique");
  };
  I.porteurs = function () {
    var p = ""; for (var i = 0; i < 6; i++) { var x = 20 + i * 30, y = 112 - i * 4; p += '<g transform="translate(' + x + " " + y + ')"><rect x="-9" y="-44" width="18" height="10" rx="3" fill="#c8a36a"/><circle cx="0" cy="-28" r="6" fill="#3b2418"/><path d="M-7 -22 L7 -22 L8 0 L-8 0 Z" fill="#e8dcc3"/><path d="M-5 0 L-8 22 M5 0 L8 22" stroke="#3b2418" stroke-width="4"/><path d="M-7 -20 L-9 -40 M7 -20 L9 -40" stroke="#3b2418" stroke-width="3"/></g>'; }
    return svg(fond("#f0a35a", "#fde2bd", "#9b7c4a") + '<path d="M0 128 Q60 100 200 92 L200 128 Z" fill="#b5925a"/>' + p, "Colonne de porteurs");
  };
  I.campagne = function () {
    return svg('<rect width="200" height="150" rx="14" fill="#f3ead6"/><path d="M0 0 H80 Q70 40 78 80 Q60 120 70 150 H0 Z" fill="#cfe3c4"/><text x="18" y="138" font-family="Georgia" font-size="11" fill="#2f5a2a">CONGO</text>' +
      '<ellipse cx="86" cy="44" rx="5" ry="9" fill="#7fb3e0"/><path d="M84 62 Q80 100 92 128" stroke="#7fb3e0" stroke-width="7" fill="none"/><ellipse cx="128" cy="30" rx="20" ry="14" fill="#7fb3e0"/>' +
      '<g font-family="Arial" font-size="7" fill="#222"><circle cx="102" cy="44" r="3" fill="' + R + '"/><text x="106" y="46">Kigali 6/5/1916</text><circle cx="96" cy="66" r="3" fill="' + R + '"/><text x="100" y="68">Usumbura 6/6</text>' +
      '<circle cx="98" cy="88" r="3" fill="' + R + '"/><text x="102" y="97">Kigoma 29/7</text><circle cx="140" cy="84" r="4" fill="' + R + '"/><text x="146" y="86" font-weight="700">Tabora 19/9</text><circle cx="176" cy="122" r="3" fill="' + R + '"/><text x="132" y="132">Mahenge 9/10/1917</text></g>' +
      '<defs><marker id="fl" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="' + BL + '"/></marker></defs>' +
      '<path d="M70 40 L98 44" stroke="' + BL + '" stroke-width="2.5" marker-end="url(#fl)" fill="none"/><path d="M72 70 L92 67" stroke="' + BL + '" stroke-width="2.5" marker-end="url(#fl)" fill="none"/>' +
      '<path d="M104 48 Q130 60 138 78" stroke="' + BL + '" stroke-width="2.5" marker-end="url(#fl)" fill="none"/><path d="M102 88 L134 84" stroke="' + BL + '" stroke-width="2.5" marker-end="url(#fl)" fill="none"/><path d="M144 90 Q164 104 172 118" stroke="' + BL + '" stroke-width="2.5" stroke-dasharray="4 3" marker-end="url(#fl)" fill="none"/>' +
      '<text x="100" y="14" text-anchor="middle" font-family="Georgia" font-size="9" font-weight="700" fill="#3b2a20">Force publique : campagnes 1916-1917</text>', "Carte schématique des campagnes de 1916-1917");
  };
  I.hydravion = function () {
    return svg(fond("#7cc0ff", "#e3f3ff") + '<rect y="96" width="200" height="54" fill="#2d7fd0"/><path d="M0 104 q20 -4 40 0 t40 0 t40 0 t40 0 t40 0" stroke="#bfe3ff" stroke-width="2" fill="none"/>' +
      '<g transform="translate(70 40)"><rect x="0" y="10" width="70" height="6" rx="3" fill="#e7e2d4"/><rect x="18" y="0" width="34" height="4" fill="#cfc8b6"/><rect x="18" y="22" width="34" height="4" fill="#cfc8b6"/><line x1="22" y1="4" x2="22" y2="22" stroke="#555"/><line x1="48" y1="4" x2="48" y2="22" stroke="#555"/><path d="M70 13 l8 -6 0 12z" fill="#cfc8b6"/><rect x="10" y="30" width="22" height="4" rx="2" fill="#8a8f98"/><rect x="40" y="30" width="22" height="4" rx="2" fill="#8a8f98"/><line x1="20" y1="16" x2="20" y2="30" stroke="#555"/><line x1="50" y1="16" x2="50" y2="30" stroke="#555"/></g>' +
      '<g transform="translate(120 84)"><path d="M0 12 L60 12 L54 22 L6 22 Z" fill="#4a4f57"/><rect x="18" y="0" width="22" height="12" fill="#6b7078"/><rect x="26" y="-10" width="5" height="10" fill="#333"/></g><circle cx="150" cy="70" r="6" fill="#ffb347" opacity=".8"/>', "Hydravion au-dessus du lac Tanganyika, 1916");
  };
  I.yser = function () {
    var cq = ""; for (var i = 0; i < 7; i++) cq += '<circle cx="' + (16 + i * 28) + '" cy="' + (132 - (i % 2) * 4) + '" r="4" fill="' + R + '"/>';
    return svg(fond("#9aa4ad", "#d7dde2") + '<rect y="96" width="200" height="54" fill="#6f6247"/><rect y="88" width="200" height="12" fill="#8c9fb0" opacity=".8"/>' +
      '<g transform="translate(100 110) scale(1.3)"><path d="M-9 -44 Q0 -52 9 -44 L9 -40 L-9 -40 Z" fill="#5d6b46"/><circle cx="0" cy="-32" r="7" fill="#4a2c1a"/><path d="M-11 -24 L11 -24 L13 6 L-13 6 Z" fill="#46506b"/><line x1="14" y1="-30" x2="22" y2="16" stroke="#3b2a20" stroke-width="3"/></g>' +
      cq + '<text x="12" y="22" font-family="Georgia" font-size="12" fill="#2a2f36">Yser, 1914</text>', "Volontaire congolais sur le front de l'Yser");
  };
  I.saio = function () {
    return svg(fond("#f1b66b", "#fde7c4", "#b8955a") + '<path d="M0 128 L40 70 L70 92 L110 40 L150 86 L175 64 L200 90 L200 128 Z" fill="#9b7a4e"/>' +
      '<line x1="110" y1="40" x2="110" y2="14" stroke="#3b2a20" stroke-width="2"/><rect x="110" y="14" width="22" height="14" fill="#fff" stroke="#bbb"/>' +
      soldat(46, 124, 0.9) + soldat(76, 126, 1) + soldat(160, 126, 0.9), "Saïo, 1941 : la capitulation italienne");
  };
  I.para = function () {
    function pa(x, y) { return '<path d="M' + (x - 14) + " " + y + " Q" + x + " " + (y - 18) + " " + (x + 14) + " " + y + ' Z" fill="#e9eef3"/><line x1="' + (x - 14) + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 18) + '" stroke="#555"/><line x1="' + (x + 14) + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 18) + '" stroke="#555"/><circle cx="' + x + '" cy="' + (y + 21) + '" r="3" fill="#3a2a1a"/>'; }
    return svg(fond("#6fb0ff", "#e5f2ff", "#d9b46a") + pa(50, 34) + pa(100, 52) + pa(150, 28) + pa(128, 78), "Parachutistes zaïrois");
  };
  I.cepgl = function () {
    return svg(fond("#7cc0ff", "#e8f4ff", "#7aa35a") + '<ellipse cx="100" cy="98" rx="46" ry="22" fill="#2d7fd0"/>' +
      '<circle cx="52" cy="48" r="22" fill="#00843D"/><circle cx="52" cy="48" r="11" fill="' + J + '"/><circle cx="100" cy="36" r="22" fill="#E5BE01"/><text x="100" y="44" text-anchor="middle" font-family="Georgia" font-size="22" font-weight="700" fill="#111">R</text><circle cx="148" cy="48" r="22" fill="#CE1126"/><path d="M133 33 L163 63 M163 33 L133 63" stroke="#fff" stroke-width="5"/><circle cx="148" cy="48" r="9" fill="#fff"/>' +
      '<path d="M66 64 Q100 84 134 64" stroke="' + OR + '" stroke-width="5" fill="none"/><text x="52" y="82" text-anchor="middle" font-family="Arial" font-size="9" font-weight="700" fill="#16351f">ZAÏRE</text><text x="100" y="68" text-anchor="middle" font-family="Arial" font-size="9" font-weight="700" fill="#16351f">RWANDA</text><text x="148" y="82" text-anchor="middle" font-family="Arial" font-size="9" font-weight="700" fill="#5a1010">BURUNDI</text>' +
      '<text x="100" y="140" text-anchor="middle" font-family="Georgia" font-size="11" fill="#103a5a">CEPGL · Gisenyi 1976</text>', "La CEPGL : Zaïre, Rwanda, Burundi");
  };
  I.gbadolite = function () {
    var cols = ""; for (var i = 0; i < 7; i++) cols += '<rect x="' + (46 + i * 17) + '" y="64" width="6" height="40" fill="#fbf7ec"/>';
    return svg(fond("#f7c873", "#fff0cf", "#6f9a4a") + '<rect x="38" y="104" width="124" height="10" fill="#e3dccb"/><rect x="40" y="56" width="120" height="8" fill="#ece5d3"/>' + cols + '<path d="M40 56 L100 34 L160 56 Z" fill="#d8cdb4"/>' +
      '<g transform="translate(100 128)"><path d="M-26 0 Q-14 -10 0 -6 Q14 -10 26 0" stroke="#4a2c1a" stroke-width="8" fill="none" stroke-linecap="round"/></g>', "Gbadolite, palais de la médiation");
  };
  I.rumba = function () {
    return svg(fond("#3a1250", "#a43a6a") + '<g transform="rotate(-28 100 80)"><ellipse cx="100" cy="100" rx="26" ry="20" fill="' + OR + '"/><ellipse cx="100" cy="80" rx="20" ry="16" fill="' + OR + '"/><circle cx="100" cy="90" r="7" fill="#3a1250"/><rect x="96" y="20" width="8" height="62" fill="#5a3a24"/><rect x="94" y="14" width="12" height="10" fill="#3b2a20"/></g>' +
      '<g fill="' + J + '" font-family="Georgia" font-size="22"><text x="30" y="48">♪</text><text x="150" y="40">♫</text><text x="160" y="110">♪</text></g><text x="100" y="140" text-anchor="middle" font-family="Arial" font-size="9" fill="#fff">Kinshasa · Nairobi · Dar es Salaam · Kampala</text>', "La rumba congolaise");
  };
  I.kivu = function () {
    return svg(fond("#7fb6e8", "#e8f3ff", "#5b8a3a") + '<path d="M0 100 Q30 60 60 84 Q90 44 120 76 Q150 52 200 70 L200 128 L0 128 Z" fill="#4e7f34"/><path d="M120 76 L140 30 L160 70 Z" fill="#3e3434"/><ellipse cx="140" cy="31" rx="7" ry="2" fill="#ff7a1a"/>' +
      '<ellipse cx="70" cy="118" rx="54" ry="12" fill="#2d7fd0"/><circle cx="40" cy="96" r="4" fill="#fff"/><circle cx="54" cy="94" r="4" fill="#fff"/><path d="M30 30 Q40 22 52 30" stroke="#555" stroke-width="2" fill="none"/>' +
      '<g transform="translate(168 104)"><path d="M0 0 C-10 -12 -18 2 0 12 C18 2 10 -12 0 0Z" fill="' + R + '"/></g>', "Le Kivu, terre de beauté et de souffrance");
  };
  I.flamme = function () {
    return svg(fond("#1c1a2a", "#3b3550") + '<rect x="88" y="70" width="24" height="58" rx="3" fill="#f4efe2"/><path d="M100 30 C88 46 92 58 100 68 C108 58 112 46 100 30 Z" fill="#ffb347"/><path d="M100 44 C95 52 96 60 100 66 C104 60 105 52 100 44 Z" fill="#fff3b0"/>' +
      '<text x="100" y="146" text-anchor="middle" font-family="Georgia" font-size="11" fill="#f4efe2">Nous nous souvenons</text>', "Flamme du souvenir");
  };
  I.justice = function () {
    return svg(fond("#2b3a55", "#5a7099") + '<line x1="100" y1="26" x2="100" y2="122" stroke="' + OR + '" stroke-width="5"/><line x1="56" y1="44" x2="144" y2="44" stroke="' + OR + '" stroke-width="5"/>' +
      '<path d="M44 84 L56 46 L68 84 Z" fill="none" stroke="' + OR + '" stroke-width="2"/><path d="M40 84 Q56 98 72 84 Z" fill="' + OR + '"/><path d="M132 84 L144 46 L156 84 Z" fill="none" stroke="' + OR + '" stroke-width="2"/><path d="M128 84 Q144 98 160 84 Z" fill="' + OR + '"/>' +
      '<rect x="78" y="120" width="44" height="8" rx="3" fill="' + OR + '"/><circle cx="100" cy="24" r="6" fill="' + OR + '"/>', "La balance de la justice");
  };
  I.paix = function () {
    return svg(fond("#cfe9ff", "#f4fbff") + '<path d="M60 90 Q80 50 120 60 Q140 40 160 48 Q146 60 150 74 Q120 100 80 98 Z" fill="#fff" stroke="#b8c6d6"/><path d="M96 66 Q110 40 140 36 Q124 56 120 70 Z" fill="#eef3f8" stroke="#b8c6d6"/><circle cx="148" cy="54" r="2" fill="#333"/><path d="M160 50 l8 2 -8 3 z" fill="' + OR + '"/>' +
      '<path d="M70 96 Q60 110 74 116 M86 98 Q90 112 100 112" stroke="#2f7a2f" stroke-width="3" fill="none"/><g transform="translate(14 118)"><g class="drap-ondule"><rect width="40" height="26" fill="' + BL + '"/><polygon points="0,26 0,20 32,0 40,0 40,6 8,26" fill="' + J + '"/><polygon points="0,26 0,23 36,0 40,0 40,3 4,26" fill="' + R + '"/><rect width="40" height="26" fill="url(#pli-drapeau)"/></g></g>', "La paix");
  };
  I.lac = function () {
    return svg(fond("#8fc8ff", "#eaf6ff") + '<path d="M0 70 Q40 50 80 62 Q120 44 160 58 Q180 52 200 56 L200 84 L0 84 Z" fill="#4e8a3a"/><rect y="82" width="200" height="68" fill="#2f86d6"/>' +
      '<path d="M0 96 q25 -5 50 0 t50 0 t50 0 t50 0" stroke="#cfe9ff" stroke-width="2" fill="none"/><path d="M60 118 L96 118 L90 126 L66 126 Z" fill="#7a4a1c"/><line x1="78" y1="118" x2="78" y2="98" stroke="#7a4a1c" stroke-width="2"/><path d="M78 100 L92 114 L78 114 Z" fill="#fff"/>' + soleil(168, 28), "Lac du Congo");
  };
  I.plage = function () {
    return svg(fond("#7fd0ff", "#e6f7ff") + '<rect y="76" width="200" height="40" fill="#2b9ae0"/><path d="M0 112 Q60 100 120 110 T200 106 L200 150 L0 150 Z" fill="#f3dc9a"/>' +
      '<path d="M40 118 Q44 80 60 62" stroke="#7a4a1c" stroke-width="5" fill="none"/><path d="M60 62 q-22 -4 -30 8 M60 62 q-8 -18 -26 -16 M60 62 q12 -16 30 -10 M60 62 q20 2 26 16" stroke="#2f8a3a" stroke-width="5" fill="none" stroke-linecap="round"/>' + soleil(160, 30), "Plage de l'Atlantique à Muanda");
  };
  I.grotte = function () {
    return svg(fond("#9cc77a", "#e3f2d4") + '<path d="M20 140 Q20 40 100 36 Q180 40 180 140 Z" fill="#6b5a4a"/><path d="M60 140 Q60 76 100 72 Q140 76 140 140 Z" fill="#1d1712"/>' +
      '<path d="M84 74 l4 14 4 -12 4 16 4 -14 4 12" stroke="#cbbfa9" stroke-width="2" fill="none"/>', "Grotte");
  };

  window.ILLUS = I;
})();
