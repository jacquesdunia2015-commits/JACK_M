// js/apsa.js — Lien avec l'APSA (Actions pour la Promotion de la Santé en Afrique) :
// adresse du site qui réunit toutes ses applications, QR code de ce site, et
// fenêtre « Commencer ici » (par où commencer dans QualiCode).
// Le QR code est fabriqué à l'avance (même tracé que sur apsasante.com) : aucun
// calcul ni réseau, il s'affiche aussi hors ligne. Ne pas modifier le tracé à la main.

export const SITE_APSA = "https://apsasante.com/";
export const MAIL_APSA = "contact@apsasante.com";
const QR_N = 29;
const QR_D = "M2 2.5h7M10 2.5h3M14 2.5h1M16 2.5h1M18 2.5h1M20 2.5h7M2 3.5h1M8 3.5h1M10 3.5h1M18 3.5h1M20 3.5h1M26 3.5h1M2 4.5h1M4 4.5h3M8 4.5h1M10 4.5h6M17 4.5h1M20 4.5h1M22 4.5h3M26 4.5h1M2 5.5h1M4 5.5h3M8 5.5h1M12 5.5h1M14 5.5h2M18 5.5h1M20 5.5h1M22 5.5h3M26 5.5h1M2 6.5h1M4 6.5h3M8 6.5h1M10 6.5h2M13 6.5h1M16 6.5h1M18 6.5h1M20 6.5h1M22 6.5h3M26 6.5h1M2 7.5h1M8 7.5h1M14 7.5h2M18 7.5h1M20 7.5h1M26 7.5h1M2 8.5h7M10 8.5h1M12 8.5h1M14 8.5h1M16 8.5h1M18 8.5h1M20 8.5h7M11 9.5h5M18 9.5h1M2 10.5h1M5 10.5h7M13 10.5h1M16 10.5h2M19 10.5h1M22 10.5h1M24 10.5h3M4 11.5h1M6 11.5h1M10 11.5h3M15 11.5h3M19 11.5h1M21 11.5h5M2 12.5h2M5 12.5h1M7 12.5h3M15 12.5h1M17 12.5h1M19 12.5h5M26 12.5h1M5 13.5h2M12 13.5h1M14 13.5h1M16 13.5h2M19 13.5h2M23 13.5h4M3 14.5h1M5 14.5h2M8 14.5h1M10 14.5h1M12 14.5h1M18 14.5h1M20 14.5h2M26 14.5h1M2 15.5h2M7 15.5h1M10 15.5h2M14 15.5h1M16 15.5h4M22 15.5h1M25 15.5h1M2 16.5h2M5 16.5h2M8 16.5h1M11 16.5h2M15 16.5h3M20 16.5h1M22 16.5h5M2 17.5h1M4 17.5h2M7 17.5h1M12 17.5h1M14 17.5h1M18 17.5h2M21 17.5h1M23 17.5h2M26 17.5h1M2 18.5h1M5 18.5h1M8 18.5h1M13 18.5h10M24 18.5h2M10 19.5h1M13 19.5h1M15 19.5h1M18 19.5h1M22 19.5h1M24 19.5h2M2 20.5h7M10 20.5h1M12 20.5h1M14 20.5h1M18 20.5h1M20 20.5h1M22 20.5h1M26 20.5h1M2 21.5h1M8 21.5h1M10 21.5h4M15 21.5h1M17 21.5h2M22 21.5h1M2 22.5h1M4 22.5h3M8 22.5h1M10 22.5h1M12 22.5h2M15 22.5h1M17 22.5h6M25 22.5h2M2 23.5h1M4 23.5h3M8 23.5h1M10 23.5h3M14 23.5h4M19 23.5h2M25 23.5h2M2 24.5h1M4 24.5h3M8 24.5h1M13 24.5h1M15 24.5h1M17 24.5h1M19 24.5h1M22 24.5h5M2 25.5h1M8 25.5h1M11 25.5h5M17 25.5h1M19 25.5h4M24 25.5h3M2 26.5h7M10 26.5h1M12 26.5h4M18 26.5h1M20 26.5h1M23 26.5h1M26 26.5h1";

/** QR code du site de l'APSA, en SVG (fond blanc, marge comprise). */
export function qrSiteSvg(taille = 132) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${QR_N} ${QR_N}" width="${taille}" height="${taille}" shape-rendering="crispEdges" role="img" aria-label="QR code : ${SITE_APSA}"><path fill="#fff" d="M0 0h${QR_N}v${QR_N}H0z"/><path stroke="#000" d="${QR_D}"/></svg>`;
}

/** Corps HTML de la fenêtre « Commencer ici ». t = fonction de traduction, esc = échappement. */
export function commencerIciHtml(t, esc) {
  return `
    <ol class="start-steps">
      <li><b>${esc(t("start_s1_t"))}</b> ${esc(t("start_s1"))}</li>
      <li><b>${esc(t("start_s2_t"))}</b> ${esc(t("start_s2"))}</li>
      <li><b>${esc(t("start_s3_t"))}</b> ${esc(t("start_s3"))}</li>
    </ol>
    <p class="hint">${esc(t("start_sample"))}</p>
    <div class="start-apsa">
      <a href="${SITE_APSA}" target="_blank" rel="noopener" title="${SITE_APSA}"><img src="assets/logo/organisation.png" alt="APSA" class="start-logo" onerror="this.remove()"></a>
      <a href="${SITE_APSA}" target="_blank" rel="noopener" class="start-qr">${qrSiteSvg()}</a>
      <div class="start-apsa-txt">${esc(t("start_apsa"))}<br><a href="${SITE_APSA}" target="_blank" rel="noopener">apsasante.com</a> · <a href="mailto:${MAIL_APSA}">${MAIL_APSA}</a></div>
    </div>`;
}
