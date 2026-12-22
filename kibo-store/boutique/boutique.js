/* Kibo, version boutiques : réglages appliqués par-dessus l'application web (kibo/app).
   Mode lu dans window.KIBO_BOUTIQUE (fichier boutique-reglage.js, écrit par outils/preparer-web.mjs). */
(function () {
  var R = window.KIBO_BOUTIQUE || { paiement: 'code' };
  var html = document.documentElement;
  html.classList.add('boutique', 'boutique-' + R.paiement);

  var TXT = {
    fr: "Les abonnements Kibo sont vendus par APSA, hors de cette application. Si vous avez un code d'activation, collez-le ci-dessous.",
    en: "Kibo subscriptions are sold by APSA, outside this app. If you have an activation code, paste it below.",
    sw: "Usajili wa Kibo unauzwa na APSA, nje ya programu hii. Ukiwa na msimbo wa kuwezesha, ubandike hapa chini.",
    ln: "Bofuti ya Kibo etekamaka na APSA, libanda ya application oyo. Soki ozali na code, tia yango awa na nse.",
    es: "Las suscripciones de Kibo las vende APSA, fuera de esta aplicación. Si tiene un código de activación, péguelo abajo.",
    pt: "As assinaturas do Kibo são vendidas pela APSA, fora deste aplicativo. Se tiver um código de ativação, cole-o abaixo."
  };

  function cacherSansHas() {
    // Pour les vieux WebView sans :has() : cacher le panneau « Installer l'application ».
    var b = document.getElementById('install');
    var p = b && b.closest('.panel');
    if (p) p.style.display = 'none';
  }

  var TXT2 = {
    fr: "Vous avez déjà un abonnement Kibo ? Collez ici votre code d'activation.",
    en: "Already have a Kibo subscription? Paste your activation code here.",
    sw: "Tayari una usajili wa Kibo? Bandika msimbo wako wa kuwezesha hapa.",
    ln: "Ozali na bofuti ya Kibo? Tia code na yo awa.",
    es: "¿Ya tiene una suscripción a Kibo? Pegue aquí su código de activación.",
    pt: "Já tem uma assinatura do Kibo? Cole aqui o seu código de ativação."
  };

  function infoCode() {
    if (R.paiement === 'play') return;
    var T2 = R.paiement === 'les-deux' ? TXT2 : TXT;
    var w = document.getElementById('codeW');
    if (!w || w.querySelector('.boutique-info')) return;
    var l = (html.lang || navigator.language || 'fr').slice(0, 2).toLowerCase();
    var p = document.createElement('p');
    p.className = 'note boutique-info';
    p.textContent = T2[l] || T2.en;
    var h = w.querySelector('h3');
    if (h && h.nextSibling) w.insertBefore(p, h.nextSibling); else w.appendChild(p);
  }

  function appliquer() { cacherSansHas(); infoCode(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', appliquer);
  else appliquer();
  // La langue peut changer après le démarrage : remettre le texte dans la bonne langue.
  new MutationObserver(function () {
    var o = document.querySelector('#codeW .boutique-info');
    if (o) o.remove();
    infoCode();
  }).observe(html, { attributes: true, attributeFilter: ['lang'] });
})();
