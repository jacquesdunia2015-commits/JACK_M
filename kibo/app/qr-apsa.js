/* QR codes APSA : un petit bloc toujours visible avec le QR code de l'application et celui du site de l'APSA.
 * Toucher un QR code l'agrandit. « Partager » envoie l'image du QR code et le lien
 * (partage du téléphone, WhatsApp, copie du lien, téléchargement de l'image).
 * Utilisation : <script src="qr-apsa.js" data-app="clinique|kibo"></script>, puis un élément
 * <div data-qr-apsa></div> là où le bloc doit apparaître (rempli aussi quand la page le crée plus tard).
 * Les QR codes sont fabriqués à l'avance (fichier généré, ne pas modifier les tracés à la main).
 * Textes traduits par l'IA, à faire relire. */
(function () {
  "use strict";
  var S = document.currentScript || {}, ds = S.dataset || {};
  var Q = {"site":{"url":"https://apsasante.com/","n":29,"d":"M2 2.5h7M10 2.5h3M14 2.5h1M16 2.5h1M18 2.5h1M20 2.5h7M2 3.5h1M8 3.5h1M10 3.5h1M18 3.5h1M20 3.5h1M26 3.5h1M2 4.5h1M4 4.5h3M8 4.5h1M10 4.5h6M17 4.5h1M20 4.5h1M22 4.5h3M26 4.5h1M2 5.5h1M4 5.5h3M8 5.5h1M12 5.5h1M14 5.5h2M18 5.5h1M20 5.5h1M22 5.5h3M26 5.5h1M2 6.5h1M4 6.5h3M8 6.5h1M10 6.5h2M13 6.5h1M16 6.5h1M18 6.5h1M20 6.5h1M22 6.5h3M26 6.5h1M2 7.5h1M8 7.5h1M14 7.5h2M18 7.5h1M20 7.5h1M26 7.5h1M2 8.5h7M10 8.5h1M12 8.5h1M14 8.5h1M16 8.5h1M18 8.5h1M20 8.5h7M11 9.5h5M18 9.5h1M2 10.5h1M5 10.5h7M13 10.5h1M16 10.5h2M19 10.5h1M22 10.5h1M24 10.5h3M4 11.5h1M6 11.5h1M10 11.5h3M15 11.5h3M19 11.5h1M21 11.5h5M2 12.5h2M5 12.5h1M7 12.5h3M15 12.5h1M17 12.5h1M19 12.5h5M26 12.5h1M5 13.5h2M12 13.5h1M14 13.5h1M16 13.5h2M19 13.5h2M23 13.5h4M3 14.5h1M5 14.5h2M8 14.5h1M10 14.5h1M12 14.5h1M18 14.5h1M20 14.5h2M26 14.5h1M2 15.5h2M7 15.5h1M10 15.5h2M14 15.5h1M16 15.5h4M22 15.5h1M25 15.5h1M2 16.5h2M5 16.5h2M8 16.5h1M11 16.5h2M15 16.5h3M20 16.5h1M22 16.5h5M2 17.5h1M4 17.5h2M7 17.5h1M12 17.5h1M14 17.5h1M18 17.5h2M21 17.5h1M23 17.5h2M26 17.5h1M2 18.5h1M5 18.5h1M8 18.5h1M13 18.5h10M24 18.5h2M10 19.5h1M13 19.5h1M15 19.5h1M18 19.5h1M22 19.5h1M24 19.5h2M2 20.5h7M10 20.5h1M12 20.5h1M14 20.5h1M18 20.5h1M20 20.5h1M22 20.5h1M26 20.5h1M2 21.5h1M8 21.5h1M10 21.5h4M15 21.5h1M17 21.5h2M22 21.5h1M2 22.5h1M4 22.5h3M8 22.5h1M10 22.5h1M12 22.5h2M15 22.5h1M17 22.5h6M25 22.5h2M2 23.5h1M4 23.5h3M8 23.5h1M10 23.5h3M14 23.5h4M19 23.5h2M25 23.5h2M2 24.5h1M4 24.5h3M8 24.5h1M13 24.5h1M15 24.5h1M17 24.5h1M19 24.5h1M22 24.5h5M2 25.5h1M8 25.5h1M11 25.5h5M17 25.5h1M19 25.5h4M24 25.5h3M2 26.5h7M10 26.5h1M12 26.5h4M18 26.5h1M20 26.5h1M23 26.5h1M26 26.5h1"},"clinique-rdc":{"url":"https://apsasante.com/app/","n":29,"d":"M2 2.5h7M10 2.5h3M16 2.5h1M18 2.5h1M20 2.5h7M2 3.5h1M8 3.5h1M10 3.5h2M13 3.5h1M18 3.5h1M20 3.5h1M26 3.5h1M2 4.5h1M4 4.5h3M8 4.5h1M10 4.5h6M17 4.5h1M20 4.5h1M22 4.5h3M26 4.5h1M2 5.5h1M4 5.5h3M8 5.5h1M12 5.5h1M14 5.5h2M18 5.5h1M20 5.5h1M22 5.5h3M26 5.5h1M2 6.5h1M4 6.5h3M8 6.5h1M10 6.5h1M12 6.5h1M16 6.5h1M18 6.5h1M20 6.5h1M22 6.5h3M26 6.5h1M2 7.5h1M8 7.5h1M11 7.5h1M14 7.5h2M18 7.5h1M20 7.5h1M26 7.5h1M2 8.5h7M10 8.5h1M12 8.5h1M14 8.5h1M16 8.5h1M18 8.5h1M20 8.5h7M11 9.5h3M15 9.5h1M18 9.5h1M2 10.5h1M5 10.5h6M12 10.5h3M16 10.5h2M19 10.5h1M22 10.5h1M24 10.5h3M3 11.5h1M7 11.5h1M9 11.5h3M14 11.5h4M19 11.5h1M21 11.5h5M2 12.5h2M6 12.5h10M17 12.5h1M19 12.5h5M26 12.5h1M3 13.5h1M5 13.5h1M7 13.5h1M9 13.5h3M13 13.5h1M16 13.5h2M19 13.5h2M23 13.5h4M8 14.5h4M13 14.5h2M18 14.5h1M20 14.5h2M26 14.5h1M2 15.5h2M6 15.5h2M10 15.5h1M14 15.5h1M16 15.5h4M22 15.5h1M25 15.5h1M2 16.5h3M7 16.5h2M11 16.5h2M15 16.5h3M20 16.5h1M22 16.5h5M2 17.5h1M4 17.5h4M9 17.5h1M11 17.5h1M13 17.5h1M18 17.5h2M21 17.5h1M23 17.5h2M26 17.5h1M2 18.5h1M8 18.5h2M11 18.5h2M14 18.5h9M24 18.5h2M10 19.5h1M14 19.5h2M18 19.5h1M22 19.5h1M24 19.5h2M2 20.5h7M10 20.5h1M13 20.5h2M18 20.5h1M20 20.5h1M22 20.5h1M26 20.5h1M2 21.5h1M8 21.5h1M10 21.5h2M14 21.5h2M17 21.5h2M22 21.5h1M2 22.5h1M4 22.5h3M8 22.5h1M10 22.5h1M16 22.5h7M2 23.5h1M4 23.5h3M8 23.5h1M10 23.5h1M13 23.5h1M16 23.5h2M19 23.5h2M25 23.5h2M2 24.5h1M4 24.5h3M8 24.5h1M11 24.5h1M13 24.5h2M16 24.5h2M19 24.5h1M22 24.5h5M2 25.5h1M8 25.5h1M13 25.5h2M16 25.5h2M19 25.5h4M24 25.5h3M2 26.5h7M10 26.5h4M18 26.5h1M20 26.5h1M23 26.5h1M26 26.5h1"},"clinique-intl":{"url":"https://apsasante.com/international/app/","n":33,"d":"M2 2.5h7M12 2.5h1M18 2.5h5M24 2.5h7M2 3.5h1M8 3.5h1M12 3.5h3M17 3.5h2M20 3.5h1M22 3.5h1M24 3.5h1M30 3.5h1M2 4.5h1M4 4.5h3M8 4.5h1M10 4.5h1M12 4.5h1M14 4.5h1M16 4.5h1M18 4.5h1M21 4.5h2M24 4.5h1M26 4.5h3M30 4.5h1M2 5.5h1M4 5.5h3M8 5.5h1M10 5.5h1M12 5.5h5M19 5.5h1M21 5.5h1M24 5.5h1M26 5.5h3M30 5.5h1M2 6.5h1M4 6.5h3M8 6.5h1M10 6.5h1M12 6.5h3M16 6.5h1M19 6.5h3M24 6.5h1M26 6.5h3M30 6.5h1M2 7.5h1M8 7.5h1M10 7.5h2M13 7.5h1M17 7.5h1M19 7.5h1M22 7.5h1M24 7.5h1M30 7.5h1M2 8.5h7M10 8.5h1M12 8.5h1M14 8.5h1M16 8.5h1M18 8.5h1M20 8.5h1M22 8.5h1M24 8.5h7M10 9.5h2M17 9.5h2M20 9.5h1M22 9.5h1M2 10.5h1M4 10.5h5M11 10.5h2M14 10.5h3M19 10.5h1M21 10.5h1M24 10.5h5M4 11.5h1M10 11.5h5M16 11.5h1M18 11.5h1M21 11.5h2M24 11.5h3M30 11.5h1M3 12.5h1M5 12.5h1M7 12.5h2M10 12.5h2M14 12.5h1M17 12.5h2M22 12.5h2M25 12.5h2M3 13.5h1M5 13.5h1M9 13.5h1M11 13.5h1M17 13.5h1M20 13.5h3M24 13.5h1M26 13.5h2M29 13.5h1M2 14.5h2M6 14.5h3M10 14.5h1M15 14.5h1M17 14.5h1M19 14.5h1M21 14.5h1M27 14.5h2M12 15.5h1M14 15.5h2M18 15.5h1M20 15.5h7M30 15.5h1M2 16.5h3M6 16.5h1M8 16.5h1M10 16.5h1M13 16.5h5M22 16.5h2M25 16.5h1M27 16.5h2M3 17.5h5M9 17.5h1M11 17.5h1M13 17.5h1M16 17.5h1M18 17.5h1M21 17.5h1M26 17.5h1M29 17.5h1M4 18.5h1M6 18.5h4M11 18.5h1M13 18.5h1M19 18.5h1M25 18.5h1M27 18.5h2M2 19.5h1M4 19.5h1M9 19.5h1M11 19.5h1M14 19.5h2M18 19.5h1M21 19.5h6M28 19.5h1M30 19.5h1M2 20.5h1M5 20.5h1M8 20.5h2M13 20.5h1M15 20.5h6M24 20.5h1M26 20.5h1M28 20.5h1M2 21.5h1M5 21.5h3M11 21.5h2M14 21.5h2M18 21.5h1M20 21.5h5M26 21.5h1M29 21.5h1M2 22.5h1M6 22.5h5M12 22.5h1M14 22.5h1M16 22.5h1M19 22.5h1M21 22.5h6M28 22.5h3M10 23.5h1M12 23.5h2M18 23.5h3M22 23.5h1M26 23.5h5M2 24.5h7M12 24.5h1M17 24.5h3M21 24.5h2M24 24.5h1M26 24.5h3M2 25.5h1M8 25.5h1M10 25.5h2M13 25.5h2M16 25.5h2M20 25.5h1M22 25.5h1M26 25.5h1M29 25.5h1M2 26.5h1M4 26.5h3M8 26.5h1M10 26.5h1M12 26.5h2M19 26.5h1M22 26.5h5M28 26.5h3M2 27.5h1M4 27.5h3M8 27.5h1M10 27.5h7M18 27.5h1M20 27.5h2M25 27.5h1M27 27.5h4M2 28.5h1M4 28.5h3M8 28.5h1M10 28.5h5M16 28.5h2M20 28.5h2M24 28.5h6M2 29.5h1M8 29.5h1M12 29.5h1M17 29.5h2M22 29.5h1M25 29.5h3M29 29.5h1M2 30.5h7M10 30.5h4M16 30.5h4M21 30.5h1M23 30.5h1M26 30.5h1M28 30.5h1"},"kibo":{"url":"https://apsasante.com/kibo/app/","n":33,"d":"M2 2.5h7M11 2.5h1M13 2.5h1M16 2.5h1M19 2.5h3M24 2.5h7M2 3.5h1M8 3.5h1M10 3.5h4M15 3.5h1M21 3.5h2M24 3.5h1M30 3.5h1M2 4.5h1M4 4.5h3M8 4.5h1M12 4.5h1M17 4.5h1M21 4.5h1M24 4.5h1M26 4.5h3M30 4.5h1M2 5.5h1M4 5.5h3M8 5.5h1M11 5.5h5M18 5.5h1M20 5.5h1M24 5.5h1M26 5.5h3M30 5.5h1M2 6.5h1M4 6.5h3M8 6.5h1M10 6.5h1M12 6.5h1M14 6.5h2M18 6.5h5M24 6.5h1M26 6.5h3M30 6.5h1M2 7.5h1M8 7.5h1M13 7.5h2M16 7.5h4M21 7.5h2M24 7.5h1M30 7.5h1M2 8.5h7M10 8.5h1M12 8.5h1M14 8.5h1M16 8.5h1M18 8.5h1M20 8.5h1M22 8.5h1M24 8.5h7M11 9.5h1M13 9.5h1M17 9.5h1M19 9.5h4M2 10.5h1M4 10.5h1M6 10.5h1M8 10.5h1M18 10.5h2M21 10.5h2M26 10.5h1M29 10.5h1M4 11.5h1M11 11.5h5M17 11.5h3M22 11.5h1M24 11.5h1M27 11.5h1M30 11.5h1M2 12.5h1M5 12.5h4M11 12.5h1M13 12.5h2M16 12.5h5M24 12.5h3M28 12.5h3M3 13.5h1M5 13.5h2M9 13.5h1M11 13.5h1M13 13.5h1M15 13.5h2M18 13.5h2M22 13.5h1M24 13.5h2M29 13.5h1M2 14.5h3M8 14.5h4M16 14.5h2M19 14.5h1M21 14.5h4M27 14.5h1M29 14.5h2M2 15.5h1M4 15.5h4M9 15.5h1M11 15.5h1M14 15.5h1M16 15.5h2M22 15.5h3M27 15.5h1M30 15.5h1M4 16.5h2M7 16.5h2M15 16.5h1M19 16.5h1M24 16.5h2M27 16.5h1M29 16.5h2M2 17.5h1M5 17.5h1M7 17.5h1M9 17.5h1M13 17.5h2M17 17.5h1M19 17.5h2M25 17.5h1M27 17.5h1M29 17.5h1M3 18.5h4M8 18.5h2M11 18.5h3M18 18.5h3M22 18.5h4M27 18.5h1M29 18.5h2M5 19.5h3M12 19.5h1M14 19.5h2M17 19.5h2M22 19.5h3M27 19.5h2M30 19.5h1M2 20.5h1M4 20.5h1M6 20.5h5M12 20.5h1M16 20.5h4M22 20.5h2M26 20.5h1M29 20.5h2M3 21.5h1M5 21.5h1M7 21.5h1M14 21.5h3M18 21.5h3M22 21.5h4M27 21.5h1M29 21.5h1M2 22.5h1M5 22.5h1M8 22.5h1M11 22.5h1M16 22.5h4M21 22.5h6M10 23.5h2M13 23.5h1M16 23.5h2M19 23.5h1M21 23.5h2M26 23.5h1M28 23.5h3M2 24.5h7M13 24.5h1M15 24.5h1M20 24.5h3M24 24.5h1M26 24.5h2M29 24.5h2M2 25.5h1M8 25.5h1M12 25.5h3M18 25.5h5M26 25.5h2M30 25.5h1M2 26.5h1M4 26.5h3M8 26.5h1M10 26.5h1M12 26.5h2M17 26.5h3M22 26.5h5M29 26.5h1M2 27.5h1M4 27.5h3M8 27.5h1M11 27.5h1M13 27.5h3M19 27.5h2M26 27.5h1M28 27.5h1M2 28.5h1M4 28.5h3M8 28.5h1M10 28.5h2M15 28.5h2M18 28.5h1M20 28.5h4M25 28.5h3M30 28.5h1M2 29.5h1M8 29.5h1M11 29.5h2M17 29.5h1M19 29.5h1M21 29.5h2M29 29.5h1M2 30.5h7M10 30.5h2M13 30.5h3M19 30.5h1M21 30.5h2M24 30.5h1M26 30.5h1M29 30.5h2"}};
  var intl = /\/international\//.test(location.pathname) || window.APSA_EDITION === "international";
  var APPS = {
    clinique: intl ? { nom: "APSA Clinique", q: "clinique-intl" } : { nom: "APSA Clinique", q: "clinique-rdc" },
    kibo: { nom: "Kibo", q: "kibo" }
  };
  var TX = {
    fr: ["Scannez ou partagez", "Cette application", "Site de l'APSA", "Partager", "Copier le lien", "Lien copié", "Télécharger l'image", "Fermer", "Touchez un QR code pour l'agrandir", "Scannez pour ouvrir"],
    en: ["Scan or share", "This app", "APSA website", "Share", "Copy link", "Link copied", "Download image", "Close", "Tap a QR code to enlarge it", "Scan to open"],
    sw: ["Changanua au shiriki", "Programu hii", "Tovuti ya APSA", "Shiriki", "Nakili kiungo", "Kiungo kimenakiliwa", "Pakua picha", "Funga", "Gusa msimbo wa QR kuukuza", "Changanua ili kufungua"],
    rw: ["Sikana cyangwa usangize", "Iyi porogaramu", "Urubuga rwa APSA", "Sangiza", "Koporora link", "Link yakoporowe", "Kuramo ifoto", "Funga", "Kanda kode ya QR uyigire nini", "Sikana ufungure"],
    ln: ["Scanner to kabola", "Application oyo", "Site ya APSA", "Kabola", "Kopi lien", "Lien ekopiami", "Kitisa elilingi", "Kanga", "Simba QR code mpo ekola monene", "Scanner mpo na kofungola"],
    es: ["Escanee o comparta", "Esta aplicación", "Sitio de APSA", "Compartir", "Copiar enlace", "Enlace copiado", "Descargar imagen", "Cerrar", "Toque un código QR para ampliarlo", "Escanee para abrir"],
    pt: ["Digitalize ou partilhe", "Esta aplicação", "Site da APSA", "Partilhar", "Copiar ligação", "Ligação copiada", "Descarregar imagem", "Fechar", "Toque num código QR para o ampliar", "Digitalize para abrir"]
  };
  function t(i) { var l = (document.documentElement.lang || "fr").slice(0, 2).toLowerCase(); return (TX[l] || (l === "fr" ? TX.fr : TX.en))[i]; }
  function liste() {
    var a = APPS[ds.app] || null, r = [];
    if (a) r.push({ nom: a.nom, titre: 1, q: Q[a.q] });
    r.push({ nom: "APSA", titre: 2, q: Q.site });
    return r;
  }
  function svg(q, px) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + q.n + " " + q.n + '" width="' + px + '" height="' + px + '" role="img" aria-label="QR ' + q.url + '" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h' + q.n + "v" + q.n + "h-" + q.n + 'z"/><path stroke="#14161a" d="' + q.d + '"/></svg>';
  }
  function libelle(e) { return e.titre === 1 ? t(1) + " : " + e.nom : t(2); }
  var css = ".qrA{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:center;margin:10px auto;padding:10px 12px;max-width:560px;background:#fff;color:#14161a;border:1px solid #d6d2cb;border-radius:12px;font:inherit;font-size:.9rem;text-align:center}" +
    ".qrA-t{flex-basis:100%;margin:0;font-weight:700}.qrA-q{display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;padding:0;cursor:zoom-in;color:inherit;font:inherit}" +
    ".qrA-q svg{width:96px;height:96px;display:block;border:1px solid #e3dfd8;border-radius:6px;padding:3px;background:#fff}.qrA-q span{max-width:12em;line-height:1.25}" +
    ".qrA-b{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;flex-basis:100%}.qrA-b button,.qrA-b a{font:inherit;font-weight:700;padding:7px 12px;border-radius:8px;border:1px solid #0b7a4b;background:#0b7a4b;color:#fff;cursor:pointer;text-decoration:none}.qrA-b .s{background:#fff;color:#0b7a4b}" +
    ".qrA-n{flex-basis:100%;margin:0;color:#5c5f66;font-size:.8rem}dialog.qrA-d{border:0;border-radius:14px;padding:18px;max-width:min(94vw,440px);text-align:center;color:#14161a;background:#fff}dialog.qrA-d::backdrop{background:rgba(0,0,0,.55)}" +
    ".qrA-d svg{width:min(78vw,340px);height:auto;display:block;margin:8px auto}.qrA-d h3{margin:0 0 4px;font-size:1.1rem}.qrA-d p{margin:4px 0;word-break:break-all}.qrA-d .qrA-b{margin-top:10px}" +
    "@media print{.qrA-b,.qrA-n{display:none}}";
  function style() { if (document.getElementById("qrA-css")) return; var s = document.createElement("style"); s.id = "qrA-css"; s.textContent = css; document.head.appendChild(s); }
  function png(e) {
    var q = e.q, k = 12, m = 2, w = (q.n + m * 2) * k, h = w + 70, c = document.createElement("canvas");
    c.width = w; c.height = h; var x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.fillStyle = "#14161a";
    q.d.replace(/M(\d+) (\d+)\.5h(\d+)/g, function (_, a, b, n) { x.fillRect((+a + m) * k, (+b + m) * k, +n * k, k); return ""; });
    x.textAlign = "center"; x.font = "bold 22px sans-serif"; x.fillText(e.titre === 1 ? e.nom : "APSA", w / 2, w + 22);
    x.font = "18px sans-serif"; x.fillText(q.url.replace(/^https:\/\//, ""), w / 2, w + 50);
    return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, "image/png"); });
  }
  function nomFichier(e) { return "QR-" + (e.titre === 1 ? e.nom : "APSA").replace(/[^A-Za-z0-9]+/g, "-") + ".png"; }
  function telecharger(e) {
    png(e).then(function (b) { var u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = nomFichier(e); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); });
  }
  function copier(e, btn) {
    var fin = function () { if (btn) { var o = btn.textContent; btn.textContent = t(5); setTimeout(function () { btn.textContent = o; }, 1800); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(e.q.url).then(fin, function () { prompt(t(4), e.q.url); });
    else prompt(t(4), e.q.url);
  }
  function texte(e) { return (e.titre === 1 ? e.nom + " : " : "APSA, Actions pour la Promotion de la Santé en Afrique : ") + e.q.url; }
  function partager(e, btn) {
    var tx = texte(e);
    png(e).then(function (b) {
      var f = null; try { f = new File([b], nomFichier(e), { type: "image/png" }); } catch (_) {}
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: e.nom, text: tx }).catch(function () {});
      if (navigator.share) return navigator.share({ title: e.nom, text: tx, url: e.q.url }).catch(function () {});
      agrandir(e);
    });
  }
  function boutons(e) {
    var d = document.createElement("div"); d.className = "qrA-b";
    var p = document.createElement("button"); p.type = "button"; p.textContent = t(3); p.onclick = function () { partager(e, p); };
    var w = document.createElement("a"); w.className = "s"; w.textContent = "WhatsApp"; w.target = "_blank"; w.rel = "noopener"; w.href = "https://wa.me/?text=" + encodeURIComponent(texte(e));
    var c = document.createElement("button"); c.type = "button"; c.className = "s"; c.textContent = t(4); c.onclick = function () { copier(e, c); };
    var g = document.createElement("button"); g.type = "button"; g.className = "s"; g.textContent = t(6); g.onclick = function () { telecharger(e); };
    d.append(p, w, c, g); return d;
  }
  var dlg = null;
  function agrandir(e) {
    style();
    if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "qrA-d"; document.body.appendChild(dlg); dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.close(); }); }
    dlg.innerHTML = "<h3></h3>" + svg(e.q, 340) + "<p></p>";
    dlg.querySelector("h3").textContent = libelle(e); dlg.querySelector("p").textContent = e.q.url;
    var b = boutons(e), f = document.createElement("button"); f.type = "button"; f.className = "s"; f.textContent = t(7); f.onclick = function () { dlg.close(); }; b.appendChild(f);
    dlg.appendChild(b);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function remplir(el) {
    if (el.getAttribute("data-qr-fait") === document.documentElement.lang) return;
    el.setAttribute("data-qr-fait", document.documentElement.lang);
    style(); el.className = (el.className.replace(/\bqrA\b/g, "") + " qrA").trim(); el.innerHTML = "";
    var h = document.createElement("p"); h.className = "qrA-t"; h.textContent = t(0); el.appendChild(h);
    var L = liste();
    L.forEach(function (e) {
      var b = document.createElement("button"); b.type = "button"; b.className = "qrA-q"; b.title = t(8);
      b.innerHTML = svg(e.q, 96) + "<span></span>"; b.querySelector("span").textContent = libelle(e);
      b.onclick = function () { agrandir(e); }; el.appendChild(b);
    });
    var bp = document.createElement("div"); bp.className = "qrA-b";
    L.forEach(function (e) { var p = document.createElement("button"); p.type = "button"; p.textContent = t(3) + " : " + (e.titre === 1 ? e.nom : t(2)); p.onclick = function () { partager(e, p); }; bp.appendChild(p); });
    el.appendChild(bp);
    var n = document.createElement("p"); n.className = "qrA-n"; n.textContent = t(8); el.appendChild(n);
  }
  function tout() { var l = document.querySelectorAll("[data-qr-apsa]"); for (var i = 0; i < l.length; i++) remplir(l[i]); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tout); else tout();
  new MutationObserver(function () { tout(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["lang"] });
  window.QR_APSA = { agrandir: function (k) { var e = liste().filter(function (x) { return x.titre === (k === "site" ? 2 : 1); })[0]; if (e) agrandir(e); } };
})();
