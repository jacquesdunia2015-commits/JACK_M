/* Bouton « Partager » des applications et sites APSA.
 * Ouvre le partage du téléphone (Instagram, TikTok, YouTube, Messenger… selon les applications installées)
 * et propose des liens directs : WhatsApp, Facebook, X, Telegram, LinkedIn, e-mail, SMS, copier le lien.
 * Icônes : Simple Icons 16.41.0 (licence CC0), dans leurs couleurs officielles, non modifiées.
 * LinkedIn est affiché par son nom seul (Simple Icons ne fournit plus son icône, à la demande de LinkedIn).
 * Utilisation : une balise script avec src="partage-apsa.js", placée en fin de page, et ces réglages facultatifs :
 *   data-cible  : élément où ajouter le bouton (sinon bouton flottant en bas à gauche)
 *   data-classe : classe CSS ajoutée au bouton (pour reprendre le style de la page)
 *   data-url    : adresse à partager quand la page est ouverte comme fichier (sans adresse web)
 * Langue : celle de <html lang>. Textes traduits par l'IA, à faire relire. */
(function () {
  "use strict";
  var S = document.currentScript || {}, ds = S.dataset || {};
  var T = {"fr":["Partager","Partager ce lien","Copier le lien","Lien copié","E-mail","SMS","Autres applications","Fermer"],"en":["Share","Share this link","Copy link","Link copied","Email","SMS","Other apps","Close"],"sw":["Shiriki","Shiriki kiungo hiki","Nakili kiungo","Kiungo kimenakiliwa","Barua pepe","SMS","Programu nyingine","Funga"],"rw":["Sangiza","Sangiza iyi link","Koporora link","Link yakoporowe","Imeyili","SMS","Izindi porogaramu","Funga"],"ln":["Kabola","Kabola lien oyo","Kopia lien","Lien ekopiami","E-mail","SMS","Ba application mosusu","Kanga"],"lua":["Abanya","Abanya lien eu","Kopia lien","Lien mukopia","E-mail","SMS","Ma-application makuabu","Jibula"],"kg":["Kabula","Kabula lien yai","Kopia lien","Lien me kopiama","E-mail","SMS","Ba application ya nkaka","Kanga"],"es":["Compartir","Compartir este enlace","Copiar el enlace","Enlace copiado","Correo","SMS","Otras aplicaciones","Cerrar"],"hi":["साझा करें","यह लिंक साझा करें","लिंक कॉपी करें","लिंक कॉपी हो गया","ईमेल","SMS","अन्य ऐप","बंद करें"],"zh":["分享","分享此链接","复制链接","链接已复制","电子邮件","短信","其他应用","关闭"],"bm":["Tila","Nin lien tila","Lien kopi","Lien kopira","E-mail","SMS","Application wɛrɛw","A datugu"],"wo":["Séddoo","Séddoo lien bii","Duppi lien bi","Lien bi duppi nañu ko","E-mail","SMS","Yeneen application","Tëj"],"ar":["مشاركة","شارك هذا الرابط","نسخ الرابط","تم نسخ الرابط","البريد الإلكتروني","رسالة SMS","تطبيقات أخرى","إغلاق"],"pt":["Partilhar","Partilhar este link","Copiar o link","Link copiado","E-mail","SMS","Outras aplicações","Fechar"],"de":["Teilen","Diesen Link teilen","Link kopieren","Link kopiert","E-Mail","SMS","Andere Apps","Schließen"],"it":["Condividi","Condividi questo link","Copia il link","Link copiato","E-mail","SMS","Altre app","Chiudi"],"ha":["Raba","Raba wannan hanyar haɗi","Kwafi hanyar haɗi","An kwafi hanyar haɗi","Imel","SMS","Sauran manhajoji","Rufe"],"yo":["Pín","Pín ìjápọ̀ yìí","Da ìjápọ̀ kọ","A ti da ìjápọ̀ kọ","Ímeèlì","SMS","Àwọn áàpù mìíràn","Pa á dé"],"ig":["Kesaa","Kesaa njikọ a","Detuo njikọ","E detuola njikọ","Email","SMS","Ngwa ndị ọzọ","Mechie"],"ff":["Lollin","Lollin ɗo jokkol","Natto jokkol","Jokkol ngol nattaama","E-mail","SMS","Jaaɓnirɗe goɗɗe","Uddu"],"tw":["Kyɛ","Kyɛ link yi","Twa link no","Wɔatwa link no","Email","SMS","Apps foforo","To mu"],"ht":["Pataje","Pataje lyen sa a","Kopye lyen an","Lyen an kopye","Imèl","SMS","Lòt aplikasyon","Fèmen"],"ja":["共有","このリンクを共有","リンクをコピー","リンクをコピーしました","メール","SMS","その他のアプリ","閉じる"],"ko":["공유","이 링크 공유","링크 복사","링크가 복사되었습니다","이메일","SMS","다른 앱","닫기"],"id":["Bagikan","Bagikan tautan ini","Salin tautan","Tautan disalin","Email","SMS","Aplikasi lain","Tutup"],"vi":["Chia sẻ","Chia sẻ liên kết này","Sao chép liên kết","Đã sao chép liên kết","Email","SMS","Ứng dụng khác","Đóng"],"th":["แชร์","แชร์ลิงก์นี้","คัดลอกลิงก์","คัดลอกลิงก์แล้ว","อีเมล","SMS","แอปอื่น ๆ","ปิด"],"bn":["শেয়ার করুন","এই লিংক শেয়ার করুন","লিংক কপি করুন","লিংক কপি হয়েছে","ইমেইল","SMS","অন্যান্য অ্যাপ","বন্ধ করুন"],"ur":["شیئر کریں","یہ لنک شیئر کریں","لنک کاپی کریں","لنک کاپی ہو گیا","ای میل","SMS","دیگر ایپس","بند کریں"]};
  var I = {"whatsapp":{"p":"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z","c":"#25D366"},"facebook":{"p":"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z","c":"#0866FF"},"x":{"p":"M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z","c":"#000000"},"telegram":{"p":"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z","c":"#26A5E4"}};
  function tx(i) { var l = (document.documentElement.lang || navigator.language || "fr").toLowerCase(); var t = T[l] || T[l.split("-")[0]] || T.fr; return t[i]; }
  function lien() { return /^https?:$/.test(location.protocol) ? location.href.split("#")[0] : (ds.url || location.href); }
  function svg(k) { var i = I[k]; return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="' + i.c + '" d="' + i.p + '"/></svg>'; }
  var ICO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
  var CSS = ".apsaPart-f{position:fixed;left:14px;bottom:14px;z-index:9998;display:inline-flex;align-items:center;gap:6px;padding:10px 14px;border-radius:999px;border:0;background:#0B7A4B;color:#fff;font:600 15px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}"
   + "@media(max-width:900px){.apsaPart-f{left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));width:46px;height:46px;padding:0;justify-content:center;opacity:.95}.apsaPart-f span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.apsaPart-f svg{width:20px;height:20px}}"
   + ".apsaPart-i{display:inline-flex;align-items:center;gap:6px;cursor:pointer}@media print{.apsaPart-f,.apsaPart-i{display:none!important}}"
   + ".apsaPart-o{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}"
   + ".apsaPart-d{background:#fff;color:#1b2430;width:min(460px,100%);border-radius:16px 16px 0 0;padding:16px 16px 20px;font:15px system-ui,sans-serif;max-height:90vh;overflow:auto;box-sizing:border-box}"
   + "@media(min-width:600px){.apsaPart-o{align-items:center}.apsaPart-d{border-radius:16px}}"
   + ".apsaPart-d h2{font-size:17px;margin:0 0 4px;color:#1b2430}.apsaPart-u{font-size:12px;color:#5b6570;word-break:break-all;margin:0 0 12px}"
   + ".apsaPart-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}"
   + ".apsaPart-g a,.apsaPart-g button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px 4px;min-height:68px;border:1px solid #dde3ea;border-radius:12px;background:#fff;color:#1b2430;text-decoration:none;font:13px system-ui,sans-serif;cursor:pointer}"
   + ".apsaPart-g a:hover,.apsaPart-g button:hover{background:#f4f7fa}.apsaPart-g .e{font-size:20px;line-height:24px}"
   + ".apsaPart-n{width:100%;margin-top:10px;padding:10px;border-radius:12px;border:1px solid #0B7A4B;background:#0B7A4B;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}"
   + ".apsaPart-m{font-size:11px;color:#5b6570;margin:4px 0 0;text-align:center}"
   + ".apsaPart-x{width:100%;margin-top:8px;padding:9px;border-radius:12px;border:1px solid #c9cfd5;background:#fff;color:#1b2430;font:14px system-ui,sans-serif;cursor:pointer}";
  function style() { if (document.getElementById("apsaPart-css")) return; var s = document.createElement("style"); s.id = "apsaPart-css"; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ouvrir() {
    style();
    var url = lien(), titre = document.title || "APSA", e = encodeURIComponent, msg = titre + " " + url;
    var liens = [
      ["WhatsApp", svg("whatsapp"), "https://wa.me/?text=" + e(msg)],
      ["Facebook", svg("facebook"), "https://www.facebook.com/sharer/sharer.php?u=" + e(url)],
      ["X", svg("x"), "https://x.com/intent/tweet?text=" + e(titre) + "&url=" + e(url)],
      ["Telegram", svg("telegram"), "https://t.me/share/url?url=" + e(url) + "&text=" + e(titre)],
      ["LinkedIn", '<span class="e">🔗</span>', "https://www.linkedin.com/sharing/share-offsite/?url=" + e(url)],
      [tx(4), '<span class="e">✉️</span>', "mailto:?subject=" + e(titre) + "&body=" + e(msg)],
      [tx(5), '<span class="e">💬</span>', "sms:?&body=" + e(msg)]
    ];
    var o = document.createElement("div"); o.className = "apsaPart-o";
    var d = document.createElement("div"); d.className = "apsaPart-d"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", tx(1)); d.dir = document.documentElement.dir || "auto";
    var h = "<h2>" + esc(tx(1)) + '</h2><p class="apsaPart-u">' + esc(url) + '</p><div class="apsaPart-g">';
    liens.forEach(function (l) { h += '<a href="' + esc(l[2]) + '" target="_blank" rel="noopener noreferrer">' + l[1] + "<span>" + esc(l[0]) + "</span></a>"; });
    h += '<button type="button" data-c><span class="e">📋</span><span>' + esc(tx(2)) + "</span></button></div>";
    if (navigator.share) h += '<button type="button" class="apsaPart-n" data-n>📲 ' + esc(tx(6)) + '</button><p class="apsaPart-m">Instagram, TikTok, YouTube, Messenger…</p>';
    h += '<button type="button" class="apsaPart-x" data-f>' + esc(tx(7)) + "</button>";
    d.innerHTML = h; o.appendChild(d); document.body.appendChild(o);
    var avant = document.activeElement;
    function clav(ev) { if (ev.key === "Escape") fermer(); }
    function fermer() { o.remove(); document.removeEventListener("keydown", clav); if (avant && avant.focus) avant.focus(); }
    document.addEventListener("keydown", clav);
    o.addEventListener("click", function (ev) { if (ev.target === o) fermer(); });
    d.querySelector("[data-f]").onclick = fermer;
    var bc = d.querySelector("[data-c]");
    bc.onclick = function () {
      var ok = function () { bc.lastChild.textContent = tx(3); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { prompt(tx(2), url); });
      else prompt(tx(2), url);
    };
    var bn = d.querySelector("[data-n]");
    if (bn) bn.onclick = function () { navigator.share({ title: titre, text: titre, url: url }).catch(function () {}); };
    d.querySelector("a").focus();
  }
  function bouton() {
    style();
    var cible = ds.cible && document.querySelector(ds.cible);
    var b = document.createElement("button"); b.type = "button";
    b.className = (cible ? "apsaPart-i " : "apsaPart-f ") + (ds.classe || "");
    b.innerHTML = ICO + "<span></span>";
    var maj = function () { b.lastChild.textContent = tx(0); b.title = tx(1); b.setAttribute("aria-label", tx(1)); };
    maj(); new MutationObserver(maj).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    b.onclick = ouvrir;
    (cible || document.body).appendChild(b);
  }
  window.APSAPartage = { ouvrir: ouvrir };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bouton); else bouton();
})();
