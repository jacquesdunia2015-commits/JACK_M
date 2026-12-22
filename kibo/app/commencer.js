/* Kibo : bouton « Commencer ici » visible dès l'ouverture et petit guide pas à pas.
 * Chaque étape ouvre le bon écran et place le curseur dans la première case à remplir.
 * Les étapes déjà ouvertes sont cochées (mémoire du navigateur). L'adresse …/kibo/app/?commencer=1
 * ouvre directement le guide. Textes traduits par l'IA, à faire relire. */
(function () {
  "use strict";
  var CLE = "kibo-commencer";
  var TX = {
    fr: ["▶ Commencer ici", "Nouveau ? Touchez ici : Kibo vous montre quoi faire, étape par étape.", "Vos premiers pas avec Kibo", "Faites ces étapes dans l'ordre. Chaque bouton ouvre le bon écran.",
      ["Choisir votre langue et votre monnaie", "Écrire vos revenus du mois", "Écrire vos dépenses du mois", "Noter chaque dépense du jour", "Voir ce que vous pouvez épargner"], "Ouvrir", "✓ Fait", "Guide d'utilisation", "Fermer", "Bravo, vous connaissez l'essentiel de Kibo !"],
    en: ["▶ Start here", "New? Tap here: Kibo shows you what to do, step by step.", "Your first steps with Kibo", "Do these steps in order. Each button opens the right screen.",
      ["Choose your language and currency", "Enter your monthly income", "Enter your monthly expenses", "Note each daily expense", "See what you can save"], "Open", "✓ Done", "User guide", "Close", "Well done, you know the essentials of Kibo!"],
    sw: ["▶ Anza hapa", "Mgeni? Gusa hapa: Kibo inakuonyesha la kufanya, hatua kwa hatua.", "Hatua zako za kwanza na Kibo", "Fanya hatua hizi kwa mpangilio. Kila kitufe kinafungua skrini sahihi.",
      ["Chagua lugha na sarafu yako", "Andika mapato yako ya mwezi", "Andika matumizi yako ya mwezi", "Andika kila matumizi ya siku", "Ona unachoweza kuweka akiba"], "Fungua", "✓ Imefanyika", "Mwongozo", "Funga", "Hongera, unajua mambo muhimu ya Kibo!"],
    rw: ["▶ Tangirira hano", "Uri mushya? Kanda hano: Kibo irakwereka icyo gukora, intambwe ku yindi.", "Intambwe zawe za mbere muri Kibo", "Kora izi ntambwe uko zikurikirana. Buri buto bufungura urupapuro rukwiye.",
      ["Hitamo ururimi n'ifaranga", "Andika amafaranga yinjira buri kwezi", "Andika amafaranga usohora buri kwezi", "Andika buri mafaranga usohoye uyu munsi", "Reba ayo ushobora kuzigama"], "Fungura", "✓ Byakozwe", "Igitabo cy'imikoreshereze", "Funga", "Byiza, uzi iby'ingenzi bya Kibo!"],
    ln: ["▶ Bandá awa", "Ozali mobandi? Simbá awa: Kibo ekolakisa yo nini ya kosala, etape na etape.", "Matambe na yo ya liboso na Kibo", "Salá ba etape oyo na molongo. Bouton moko na moko efungolaka écran oyo ebongi.",
      ["Pona monoko mpe mbongo na yo", "Komá mbongo oyo ekotaka na sanza", "Komá mbongo oyo obimisaka na sanza", "Komá mbongo nyonso obimisi lelo", "Talá oyo okoki kobomba"], "Fungolá", "✓ Esalemi", "Guide", "Kangá", "Malamu, oyebi makambo ya ntina ya Kibo!"],
    es: ["▶ Empiece aquí", "¿Nuevo? Toque aquí: Kibo le muestra qué hacer, paso a paso.", "Sus primeros pasos con Kibo", "Haga estos pasos en orden. Cada botón abre la pantalla correcta.",
      ["Elegir su idioma y su moneda", "Escribir sus ingresos del mes", "Escribir sus gastos del mes", "Anotar cada gasto del día", "Ver cuánto puede ahorrar"], "Abrir", "✓ Hecho", "Guía de uso", "Cerrar", "¡Bien hecho, ya conoce lo esencial de Kibo!"],
    pt: ["▶ Comece aqui", "Novo? Toque aqui: o Kibo mostra o que fazer, passo a passo.", "Os seus primeiros passos com o Kibo", "Faça estes passos por ordem. Cada botão abre o ecrã certo.",
      ["Escolher a sua língua e a sua moeda", "Escrever os seus rendimentos do mês", "Escrever as suas despesas do mês", "Anotar cada despesa do dia", "Ver quanto pode poupar"], "Abrir", "✓ Feito", "Guia de utilização", "Fechar", "Parabéns, já conhece o essencial do Kibo!"],
    ar: ["▶ ابدأ من هنا", "جديد؟ المس هنا: يُريك Kibo ما يجب فعله خطوة بخطوة.", "خطواتك الأولى مع Kibo", "اتبع هذه الخطوات بالترتيب. كل زر يفتح الشاشة المناسبة.",
      ["اختر لغتك وعملتك", "اكتب دخلك الشهري", "اكتب مصاريفك الشهرية", "سجّل كل مصروف يومي", "اعرف ما يمكنك ادخاره"], "فتح", "✓ تم", "دليل الاستخدام", "إغلاق", "أحسنت، أصبحت تعرف أساسيات Kibo!"]
  };
  var ETAPES = [{ dlg: "welcome" }, { h: "revenus" }, { h: "depenses" }, { h: "journal" }, { h: "bilan" }];
  function t(i) { var l = (document.documentElement.lang || "fr").slice(0, 2).toLowerCase(); return (TX[l] || (l === "fr" ? TX.fr : TX.en))[i]; }
  function vus() { try { return JSON.parse(localStorage.getItem(CLE) || "[]"); } catch (e) { return []; } }
  function marquer(k) { var v = vus(); if (v.indexOf(k) < 0) { v.push(k); try { localStorage.setItem(CLE, JSON.stringify(v)); } catch (e) { } } }
  var css = ".kcBtn{display:block;width:100%;max-width:560px;margin:10px auto 4px;min-height:56px;font:inherit;font-size:20px;font-weight:900;background:#0b7a4b;color:#fff;border:2px solid #064d2f;border-radius:14px;box-shadow:0 3px 0 #064d2f;cursor:pointer;animation:kcP 2.2s ease-in-out infinite}" +
    ".kcBtn.petit{display:inline-block;width:auto;min-height:38px;margin:0;font-size:15px;padding:5px 12px;animation:none}.kcBtn:focus-visible{outline:3px solid #f49b23;outline-offset:3px}" +
    "@keyframes kcP{0%,100%{box-shadow:0 3px 0 #064d2f,0 0 0 0 rgba(11,122,75,.45)}50%{box-shadow:0 3px 0 #064d2f,0 0 0 10px rgba(11,122,75,0)}}@media (prefers-reduced-motion:reduce){.kcBtn{animation:none}}" +
    ".kcAide{display:block;text-align:center;font-size:.9rem;margin:0 12px 8px}.kcPan{max-width:560px;margin:8px auto 12px;padding:12px 14px;background:#fff;color:#14161a;border:2px solid #0b7a4b;border-radius:12px}" +
    ".kcPan h3{margin:0 0 4px;font-size:1.1rem}.kcPan p{margin:0 0 6px;font-size:.9rem}.kcPan ol{margin:6px 0;padding-left:22px}.kcPan li{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px dashed #d6d2cb}" +
    ".kcPan li.fait span{text-decoration:line-through;opacity:.7}.kcPan li.suivante span{font-weight:800}.kcPan .ok{color:#0b7a4b;font-weight:700}.kcPan .sm{font:inherit;padding:5px 10px;border-radius:8px;border:1px solid #0b7a4b;background:#fff;color:#0b7a4b;cursor:pointer}" +
    ".kcPan .bas{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.kcPan .bas a,.kcPan .bas button{font:inherit;font-weight:700;padding:6px 12px;border-radius:8px;border:1px solid #0b7a4b;background:#fff;color:#0b7a4b;text-decoration:none;cursor:pointer}" +
    ".kcEclaire{animation:kcE 1.6s ease-out 2}@keyframes kcE{0%{box-shadow:0 0 0 0 rgba(244,155,35,.9)}100%{box-shadow:0 0 0 14px rgba(244,155,35,0)}}";
  var zone, pan = null, langue = "";
  function aller(k) {
    var e = ETAPES[k]; marquer(k);
    if (e.dlg) { var d = document.getElementById(e.dlg); if (d && d.showModal && !d.open) d.showModal(); dessiner(); return; }
    if (location.hash !== "#" + e.h) location.hash = e.h;
    setTimeout(function () {
      var s = document.getElementById(e.h); if (!s) return;
      s.scrollIntoView({ behavior: "smooth", block: "start" });
      var c = s.querySelector("input:not([type=hidden]):not([disabled]),select,textarea"); if (c) c.focus({ preventScroll: true });
      s.classList.remove("kcEclaire"); void s.offsetWidth; s.classList.add("kcEclaire");
      dessiner();
    }, 120);
  }
  function dessiner() {
    if (!pan) return;
    var v = vus(), i = -1;
    for (var k = 0; k < ETAPES.length; k++) if (v.indexOf(k) < 0) { i = k; break; }
    pan.innerHTML = "";
    var h = document.createElement("h3"); h.textContent = t(2); pan.appendChild(h);
    var p = document.createElement("p"); p.textContent = i < 0 ? t(9) : t(3); pan.appendChild(p);
    var ol = document.createElement("ol");
    t(4).forEach(function (txt, k) {
      var li = document.createElement("li"), fait = v.indexOf(k) >= 0; li.className = fait ? "fait" : k === i ? "suivante" : "";
      var sp = document.createElement("span"); sp.textContent = txt; li.appendChild(sp);
      if (fait) { var ok = document.createElement("span"); ok.className = "ok"; ok.textContent = t(6); li.appendChild(ok); }
      var b = document.createElement("button"); b.type = "button"; b.className = k === i ? "kcBtn petit" : "sm"; b.textContent = k === i ? t(0) : t(5);
      b.onclick = function () { aller(k); }; li.appendChild(b); ol.appendChild(li);
    });
    pan.appendChild(ol);
    var bas = document.createElement("div"); bas.className = "bas";
    var g = document.createElement("a"); g.href = "guide.html"; g.textContent = t(7); bas.appendChild(g);
    var f = document.createElement("button"); f.type = "button"; f.textContent = t(8); f.onclick = function () { pan.remove(); pan = null; }; bas.appendChild(f);
    pan.appendChild(bas);
  }
  function ouvrir() {
    if (!pan) { pan = document.createElement("div"); pan.className = "kcPan"; pan.id = "kcPan"; zone.appendChild(pan); }
    dessiner(); pan.scrollIntoView({ behavior: "smooth", block: "center" });
    var b = pan.querySelector(".suivante button"); if (b) b.focus({ preventScroll: true });
  }
  function monter() {
    zone = document.querySelector("[data-commencer-kibo]"); if (!zone) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement("button"); b.type = "button"; b.className = "kcBtn"; b.id = "kcBtn"; b.onclick = ouvrir;
    var a = document.createElement("small"); a.className = "kcAide";
    zone.append(b, a);
    var maj = function () { if (langue === document.documentElement.lang) return; langue = document.documentElement.lang; b.textContent = t(0); a.textContent = t(1); dessiner(); };
    maj(); new MutationObserver(maj).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    var w = document.getElementById("welcome");
    if (w) w.addEventListener("close", function () { marquer(0); if (!localStorage.getItem(CLE + "-vu")) { try { localStorage.setItem(CLE + "-vu", "1"); } catch (e) { } ouvrir(); } else dessiner(); });
    if (/[?&]commencer=1\b/.test(location.search)) { try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { } setTimeout(ouvrir, 300); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", monter); else monter();
})();
