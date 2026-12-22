/* APSA : bouton « Installer » du site et des pages de présentation des applications.
 * Installe le site (ou l'application) sur le téléphone ou l'ordinateur, en deux gestes au plus :
 *  - Android, ordinateur (Chrome, Edge, Opera, Samsung Internet…) : la fenêtre d'installation du navigateur s'ouvre directement ;
 *  - iPhone, iPad, Safari sur Mac, Firefox, navigateurs intégrés à WhatsApp ou Facebook : de courtes étapes illustrées s'affichent.
 * Le bouton se cache quand le site est déjà ouvert comme une application installée.
 * Utilisation : <script src="https://raw.githack.com/jacquesdunia2015-commits/JACK_M/f37f2c808883dff80331cad2f18112aaf7f956cc/apsa-installer.js" defer></script>, puis un ou plusieurs emplacements <span data-apsa-installer></span>.
 * Réglages facultatifs sur la balise script :
 *   data-nom : nom affiché (« APSA » par défaut) ;
 *   data-app : adresse de l'application à installer quand elle n'est pas cette page (ex. /app/) : le bouton y mène,
 *              avec ?installer=1 pour que l'application ouvre tout de suite sa propre aide d'installation.
 * Une page ouverte avec ?installer=1 affiche l'aide d'installation dès l'arrivée.
 * Langue : celle de <html lang> (mise à jour quand elle change). Textes traduits par l'IA, à faire relire.
 * Les libellés des menus du téléphone (« Sur l'écran d'accueil »…) sont donnés tels que le téléphone les affiche. */
(function () {
  "use strict";
  var D = document, H = D.documentElement, W = window, S = D.currentScript || {}, ds = S.dataset || {};
  var NOM = ds.nom || "APSA", APP = ds.app || "";
  var K = ["b", "t", "i", "go", "ios1", "ios2", "ios3", "and1", "and2", "andw", "mac1", "mac2", "ff", "pc1", "pc2", "copy", "copied", "done", "x"];
  var T = {
    fr: ["Installer", "Installer {n}", "Ajoutez {n} à l’écran d’accueil de votre téléphone ou à votre ordinateur. Elle s’ouvrira ensuite comme une application, d’un seul toucher.", "Installer maintenant",
      "Touchez le bouton Partager (un carré avec une flèche vers le haut), en bas ou en haut de l’écran.", "Faites défiler et touchez « Sur l’écran d’accueil ».", "Touchez « Ajouter » : l’icône apparaît sur votre écran d’accueil.",
      "Ouvrez le menu du navigateur (⋮ en haut à droite, ou ☰ en bas).", "Touchez « Installer l’application » ou « Ajouter à l’écran d’accueil », puis confirmez.",
      "Lien ouvert depuis WhatsApp ou Facebook ? Choisissez d’abord « Ouvrir dans le navigateur » ou « Ouvrir dans Chrome » dans le menu ⋮.",
      "Dans Safari, ouvrez le menu Fichier et choisissez « Ajouter au Dock ».", "Cliquez sur « Ajouter » : l’application apparaît dans le Dock et dans le Launchpad.",
      "Firefox ne peut pas installer de site sur un ordinateur. Copiez le lien et ouvrez-le avec Chrome, Edge ou Opera, puis cliquez sur Installer.",
      "Cliquez sur l’icône d’installation, à droite de la barre d’adresse (un écran avec une flèche).", "Ou ouvrez le menu du navigateur (⋮ ou …) et choisissez « Installer {n} ».",
      "Copier le lien", "Lien copié", "C’est fait : {n} est installée. Son icône est sur votre écran d’accueil.", "Fermer"],
    en: ["Install", "Install {n}", "Add {n} to your phone’s home screen or to your computer. It will then open like an app, in one tap.", "Install now",
      "Tap the Share button (a square with an arrow pointing up), at the bottom or top of the screen.", "Scroll down and tap “Add to Home Screen”.", "Tap “Add”: the icon appears on your home screen.",
      "Open the browser menu (⋮ at the top right, or ☰ at the bottom).", "Tap “Install app” or “Add to Home screen”, then confirm.",
      "Opened this link from WhatsApp or Facebook? First choose “Open in browser” or “Open in Chrome” in the ⋮ menu.",
      "In Safari, open the File menu and choose “Add to Dock”.", "Click “Add”: the app appears in the Dock and in Launchpad.",
      "Firefox cannot install websites on a computer. Copy the link and open it in Chrome, Edge or Opera, then click Install.",
      "Click the install icon at the right of the address bar (a screen with an arrow).", "Or open the browser menu (⋮ or …) and choose “Install {n}”.",
      "Copy link", "Link copied", "Done: {n} is installed. Its icon is on your home screen.", "Close"],
    es: ["Instalar", "Instalar {n}", "Añada {n} a la pantalla de inicio de su teléfono o a su ordenador. Después se abrirá como una aplicación, con un solo toque.", "Instalar ahora",
      "Toque el botón Compartir (un cuadrado con una flecha hacia arriba), abajo o arriba de la pantalla.", "Desplácese y toque «Añadir a pantalla de inicio».", "Toque «Añadir»: el icono aparece en su pantalla de inicio.",
      "Abra el menú del navegador (⋮ arriba a la derecha, o ☰ abajo).", "Toque «Instalar aplicación» o «Añadir a pantalla de inicio» y confirme.",
      "¿Abrió este enlace desde WhatsApp o Facebook? Elija primero «Abrir en el navegador» o «Abrir en Chrome» en el menú ⋮.",
      "En Safari, abra el menú Archivo y elija «Añadir al Dock».", "Haga clic en «Añadir»: la aplicación aparece en el Dock y en el Launchpad.",
      "Firefox no puede instalar sitios en un ordenador. Copie el enlace, ábralo con Chrome, Edge u Opera y haga clic en Instalar.",
      "Haga clic en el icono de instalación, a la derecha de la barra de direcciones (una pantalla con una flecha).", "O abra el menú del navegador (⋮ o …) y elija «Instalar {n}».",
      "Copiar el enlace", "Enlace copiado", "Listo: {n} está instalada. Su icono está en la pantalla de inicio.", "Cerrar"],
    pt: ["Instalar", "Instalar {n}", "Adicione {n} ao ecrã principal do seu telemóvel ou ao seu computador. Depois abre-se como uma aplicação, com um só toque.", "Instalar agora",
      "Toque no botão Partilhar (um quadrado com uma seta para cima), em baixo ou em cima do ecrã.", "Deslize e toque em «Adicionar ao ecrã principal».", "Toque em «Adicionar»: o ícone aparece no ecrã principal.",
      "Abra o menu do navegador (⋮ em cima à direita, ou ☰ em baixo).", "Toque em «Instalar aplicação» ou «Adicionar ao ecrã principal» e confirme.",
      "Abriu este link a partir do WhatsApp ou do Facebook? Escolha primeiro «Abrir no navegador» ou «Abrir no Chrome» no menu ⋮.",
      "No Safari, abra o menu Ficheiro e escolha «Adicionar à Dock».", "Clique em «Adicionar»: a aplicação aparece na Dock e no Launchpad.",
      "O Firefox não consegue instalar sites num computador. Copie o link, abra-o com o Chrome, o Edge ou o Opera e clique em Instalar.",
      "Clique no ícone de instalação, à direita da barra de endereço (um ecrã com uma seta).", "Ou abra o menu do navegador (⋮ ou …) e escolha «Instalar {n}».",
      "Copiar o link", "Link copiado", "Pronto: {n} está instalada. O ícone está no ecrã principal.", "Fechar"],
    de: ["Installieren", "{n} installieren", "Fügen Sie {n} dem Startbildschirm Ihres Telefons oder Ihrem Computer hinzu. Danach öffnet es sich wie eine App, mit einem Fingertipp.", "Jetzt installieren",
      "Tippen Sie auf die Schaltfläche Teilen (ein Quadrat mit einem Pfeil nach oben), unten oder oben auf dem Bildschirm.", "Scrollen Sie und tippen Sie auf „Zum Home-Bildschirm“.", "Tippen Sie auf „Hinzufügen“: Das Symbol erscheint auf Ihrem Startbildschirm.",
      "Öffnen Sie das Browsermenü (⋮ oben rechts oder ☰ unten).", "Tippen Sie auf „App installieren“ oder „Zum Startbildschirm hinzufügen“ und bestätigen Sie.",
      "Link aus WhatsApp oder Facebook geöffnet? Wählen Sie zuerst „Im Browser öffnen“ oder „In Chrome öffnen“ im Menü ⋮.",
      "Öffnen Sie in Safari das Menü Ablage und wählen Sie „Zum Dock hinzufügen“.", "Klicken Sie auf „Hinzufügen“: Die App erscheint im Dock und im Launchpad.",
      "Firefox kann auf einem Computer keine Websites installieren. Kopieren Sie den Link, öffnen Sie ihn in Chrome, Edge oder Opera und klicken Sie auf Installieren.",
      "Klicken Sie auf das Installationssymbol rechts in der Adressleiste (ein Bildschirm mit einem Pfeil).", "Oder öffnen Sie das Browsermenü (⋮ oder …) und wählen Sie „{n} installieren“.",
      "Link kopieren", "Link kopiert", "Fertig: {n} ist installiert. Das Symbol ist auf Ihrem Startbildschirm.", "Schließen"],
    nl: ["Installeren", "{n} installeren", "Voeg {n} toe aan het startscherm van je telefoon of aan je computer. Daarna opent het als een app, met één tik.", "Nu installeren",
      "Tik op de knop Deel (een vierkant met een pijl omhoog), onderaan of bovenaan het scherm.", "Scrol en tik op ‘Zet op beginscherm’.", "Tik op ‘Voeg toe’: het pictogram verschijnt op je beginscherm.",
      "Open het menu van de browser (⋮ rechtsboven, of ☰ onderaan).", "Tik op ‘App installeren’ of ‘Toevoegen aan startscherm’ en bevestig.",
      "Link geopend vanuit WhatsApp of Facebook? Kies eerst ‘Openen in browser’ of ‘Openen in Chrome’ in het menu ⋮.",
      "Open in Safari het menu Archief en kies ‘Voeg toe aan Dock’.", "Klik op ‘Voeg toe’: de app verschijnt in het Dock en in Launchpad.",
      "Firefox kan geen websites installeren op een computer. Kopieer de link, open hem in Chrome, Edge of Opera en klik op Installeren.",
      "Klik op het installatiepictogram rechts in de adresbalk (een scherm met een pijl).", "Of open het menu van de browser (⋮ of …) en kies ‘{n} installeren’.",
      "Link kopiëren", "Link gekopieerd", "Klaar: {n} is geïnstalleerd. Het pictogram staat op je startscherm.", "Sluiten"],
    ar: ["تثبيت", "تثبيت {n}", "أضف {n} إلى الشاشة الرئيسية لهاتفك أو إلى حاسوبك. بعد ذلك يُفتح مثل التطبيق بلمسة واحدة.", "ثبّت الآن",
      "المس زر المشاركة (مربع به سهم إلى الأعلى) أسفل الشاشة أو أعلاها.", "مرّر للأسفل والمس «إضافة إلى الشاشة الرئيسية».", "المس «إضافة»: تظهر الأيقونة على شاشتك الرئيسية.",
      "افتح قائمة المتصفح (⋮ في الأعلى أو ☰ في الأسفل).", "المس «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» ثم أكّد.",
      "فتحت هذا الرابط من واتساب أو فيسبوك؟ اختر أولًا «فتح في المتصفح» أو «فتح في Chrome» من القائمة ⋮.",
      "في Safari، افتح قائمة «ملف» واختر «إضافة إلى Dock».", "انقر «إضافة»: يظهر التطبيق في Dock وفي Launchpad.",
      "لا يستطيع Firefox تثبيت المواقع على الحاسوب. انسخ الرابط وافتحه في Chrome أو Edge أو Opera، ثم انقر «تثبيت».",
      "انقر أيقونة التثبيت في طرف شريط العنوان (شاشة بها سهم).", "أو افتح قائمة المتصفح (⋮ أو …) واختر «تثبيت {n}».",
      "نسخ الرابط", "تم نسخ الرابط", "تم: {n} مثبّت الآن. أيقونته على شاشتك الرئيسية.", "إغلاق"],
    zh: ["安装", "安装 {n}", "将 {n} 添加到手机主屏幕或电脑上。之后只需轻点一下，就能像应用一样打开。", "立即安装",
      "点按“分享”按钮（一个带向上箭头的方框），位于屏幕底部或顶部。", "向下滑动，点按“添加到主屏幕”。", "点按“添加”：图标会出现在主屏幕上。",
      "打开浏览器菜单（右上角的 ⋮，或底部的 ☰）。", "点按“安装应用”或“添加到主屏幕”，然后确认。",
      "是从 WhatsApp 或 Facebook 打开的链接？请先在 ⋮ 菜单中选择“在浏览器中打开”或“在 Chrome 中打开”。",
      "在 Safari 中打开“文件”菜单，选择“添加到程序坞”。", "点按“添加”：应用会出现在程序坞和启动台中。",
      "Firefox 无法在电脑上安装网站。请复制链接，用 Chrome、Edge 或 Opera 打开，然后点按“安装”。",
      "点按地址栏右侧的安装图标（一个带箭头的屏幕）。", "或打开浏览器菜单（⋮ 或 …），选择“安装 {n}”。",
      "复制链接", "链接已复制", "完成：{n} 已安装，图标在主屏幕上。", "关闭"],
    hi: ["इंस्टॉल करें", "{n} इंस्टॉल करें", "{n} को अपने फ़ोन की होम स्क्रीन या अपने कंप्यूटर पर जोड़ें। फिर यह एक टैप में ऐप की तरह खुलेगा।", "अभी इंस्टॉल करें",
      "शेयर बटन (ऊपर की ओर तीर वाला चौकोर) टैप करें, जो स्क्रीन के नीचे या ऊपर है।", "नीचे स्क्रॉल करें और “होम स्क्रीन में जोड़ें” टैप करें।", "“जोड़ें” टैप करें: आइकन आपकी होम स्क्रीन पर आ जाएगा।",
      "ब्राउज़र का मेनू खोलें (ऊपर दाईं ओर ⋮, या नीचे ☰)।", "“ऐप इंस्टॉल करें” या “होम स्क्रीन में जोड़ें” टैप करें, फिर पुष्टि करें।",
      "यह लिंक WhatsApp या Facebook से खोला? पहले ⋮ मेनू में “ब्राउज़र में खोलें” या “Chrome में खोलें” चुनें।",
      "Safari में फ़ाइल मेनू खोलें और “Dock में जोड़ें” चुनें।", "“जोड़ें” पर क्लिक करें: ऐप Dock और Launchpad में दिखेगा।",
      "Firefox कंप्यूटर पर वेबसाइट इंस्टॉल नहीं कर सकता। लिंक कॉपी करें, उसे Chrome, Edge या Opera में खोलें, फिर इंस्टॉल पर क्लिक करें।",
      "पता बार के दाईं ओर इंस्टॉल आइकन (तीर वाली स्क्रीन) पर क्लिक करें।", "या ब्राउज़र मेनू (⋮ या …) खोलें और “{n} इंस्टॉल करें” चुनें।",
      "लिंक कॉपी करें", "लिंक कॉपी हो गया", "हो गया: {n} इंस्टॉल हो गया है। इसका आइकन आपकी होम स्क्रीन पर है।", "बंद करें"],
    ln: ["Kotya", "Kotya {n}", "Bakisa {n} na ekran ya liboso ya telefone na yo to na ordinatɛ na yo. Na nsima ekofungwama lokola application, na kobeta mbala moko.", "Kotya sikoyo",
      "Beta bouton Kabola (karé na flèche oyo ezali kotala likoló), na nse to na likoló ya ekran.", "Kitisa mpe beta « Sur l’écran d’accueil ».", "Beta « Ajouter » : elembo ekobima na ekran ya liboso.",
      "Fungola menu ya navigateur (⋮ na likoló, to ☰ na nse).", "Beta « Installer l’application » to « Ajouter à l’écran d’accueil », na nsima ndima.",
      "Ofungolaki lien oyo na WhatsApp to Facebook ? Pona liboso « Ouvrir dans le navigateur » to « Ouvrir dans Chrome » na menu ⋮.",
      "Na Safari, fungola menu Fichier mpe pona « Ajouter au Dock ».", "Beta « Ajouter » : application ekobima na Dock mpe na Launchpad.",
      "Firefox ekoki te kotya site na ordinatɛ. Kopia lien, fungola yango na Chrome, Edge to Opera, na nsima beta Installer.",
      "Beta elembo ya kotya, na nsuka ya barre d’adresse (ekran na flèche).", "To fungola menu ya navigateur (⋮ to …) mpe pona « Installer {n} ».",
      "Kopia lien", "Lien ekopiami", "Esili : {n} etyami. Elembo na yango ezali na ekran ya liboso.", "Kanga"],
    sw: ["Sakinisha", "Sakinisha {n}", "Ongeza {n} kwenye skrini ya mwanzo ya simu yako au kwenye kompyuta yako. Baadaye itafunguka kama programu, kwa mguso mmoja.", "Sakinisha sasa",
      "Gusa kitufe cha Shiriki (mraba wenye mshale unaoelekea juu), chini au juu ya skrini.", "Sogeza chini na uguse « Ongeza kwenye Skrini ya Mwanzo ».", "Gusa « Ongeza »: aikoni itaonekana kwenye skrini yako ya mwanzo.",
      "Fungua menyu ya kivinjari (⋮ juu kulia, au ☰ chini).", "Gusa « Sakinisha programu » au « Ongeza kwenye skrini ya mwanzo », kisha uthibitishe.",
      "Umefungua kiungo hiki kutoka WhatsApp au Facebook? Kwanza chagua « Fungua kwenye kivinjari » au « Fungua kwenye Chrome » kwenye menyu ⋮.",
      "Katika Safari, fungua menyu ya Faili na uchague « Ongeza kwenye Dock ».", "Bofya « Ongeza »: programu itaonekana kwenye Dock na Launchpad.",
      "Firefox haiwezi kusakinisha tovuti kwenye kompyuta. Nakili kiungo, kifungue kwa Chrome, Edge au Opera, kisha ubofye Sakinisha.",
      "Bofya aikoni ya kusakinisha upande wa kulia wa upau wa anwani (skrini yenye mshale).", "Au fungua menyu ya kivinjari (⋮ au …) na uchague « Sakinisha {n} ».",
      "Nakili kiungo", "Kiungo kimenakiliwa", "Imekamilika: {n} imesakinishwa. Aikoni yake iko kwenye skrini yako ya mwanzo.", "Funga"],
    rw: ["Shyiraho", "Shyiraho {n}", "Ongeraho {n} kuri ekara y’ibanze ya telefoni yawe cyangwa kuri mudasobwa yawe. Nyuma izajya ifunguka nka porogaramu, ukanze rimwe.", "Shyiraho ubu",
      "Kanda buto ya Sangiza (kare irimo umwambi ureba hejuru), hasi cyangwa hejuru kuri ekara.", "Manura maze ukande « Add to Home Screen » (ekara y’ibanze).", "Kanda « Add »: ikirango kigaragara kuri ekara y’ibanze.",
      "Fungura menu ya mushakisha (⋮ hejuru iburyo, cyangwa ☰ hasi).", "Kanda « Install app » cyangwa « Add to Home screen », hanyuma wemeze.",
      "Wafunguye iyi link uvuye kuri WhatsApp cyangwa Facebook? Banza uhitemo « Open in browser » cyangwa « Open in Chrome » muri menu ⋮.",
      "Muri Safari, fungura menu File maze uhitemo « Add to Dock ».", "Kanda « Add »: porogaramu igaragara muri Dock no muri Launchpad.",
      "Firefox ntishobora gushyira imbuga kuri mudasobwa. Koporora link, uyifungure muri Chrome, Edge cyangwa Opera, hanyuma ukande Shyiraho.",
      "Kanda ikirango cyo gushyiraho, iburyo bw’aho wandika aderesi (ekara irimo umwambi).", "Cyangwa fungura menu ya mushakisha (⋮ cyangwa …) maze uhitemo « Install {n} ».",
      "Koporora link", "Link yakoporowe", "Byarangiye: {n} yashyizweho. Ikirango cyayo kiri kuri ekara y’ibanze.", "Funga"]
  };
  /* Langues pour lesquelles seuls les mots courts sont traduits : les étapes restent dans la langue du téléphone
     le plus courant (français ou anglais), parce qu'elles citent les menus tels que le téléphone les affiche. */
  var REPLI = { lua: "fr", kg: "fr", bm: "fr", wo: "fr", ff: "fr", ht: "fr", mfe: "fr", kea: "fr", rn: "fr", ha: "en", yo: "en", tw: "en", ig: "en" };
  var COURT = { /* b, copy, copied, x */
    lua: [null, "Kopia lien", "Lien mukopia", "Jibula"], kg: [null, "Kopia lien", "Lien me kopiama", "Kanga"],
    bm: [null, "Lien kopi", "Lien kopira", "A datugu"], wo: [null, "Duppi lien bi", "Lien bi duppi nañu ko", "Tëj"],
    ff: [null, "Natto jokkol", "Jokkol ngol nattaama", "Uddu"], ht: ["Enstale", "Kopye lyen an", "Lyen an kopye", "Fèmen"],
    mfe: ["Installe", null, null, null], kea: ["Instala", null, null, null],
    ha: ["Shigar", "Kwafi hanyar haɗi", "An kwafi hanyar haɗi", "Rufe"], yo: [null, "Da ìjápọ̀ kọ", "A ti da ìjápọ̀ kọ", "Pa á dé"],
    tw: [null, "Twa link no", "Wɔatwa link no", "To mu"]
  };
  function langue() { var l = (H.getAttribute("lang") || "fr").toLowerCase(), b = l.split("-")[0]; return T[l] ? l : (T[b] || REPLI[b]) ? b : "en"; }
  function tx(k) {
    var l = langue(), i = K.indexOf(k), base = T[l] || T[REPLI[l]] || T.en, c = COURT[l], s = base[i];
    if (c) { var j = ["b", "copy", "copied", "x"].indexOf(k); if (j >= 0 && c[j]) s = c[j]; }
    return s.replace(/\{n\}/g, NOM);
  }
  function rtl() { return /^(ar|ur|fa|he)/.test(langue()); }

  /* ---------- l'appareil ---------- */
  var UA = navigator.userAgent || "";
  var IOS = /iphone|ipad|ipod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  var ANDROID = /android/i.test(UA);
  var INTEGRE = /FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|Snapchat|; wv\)/i.test(UA);
  var MAC_SAFARI = !IOS && /Macintosh/.test(UA) && /Safari/.test(UA) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(UA);
  var FIREFOX_PC = !IOS && !ANDROID && /Firefox/.test(UA);
  function installe() {
    try { return matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: window-controls-overlay)").matches || matchMedia("(display-mode: minimal-ui)").matches || navigator.standalone === true; } catch (e) { return false; }
  }
  var invite = null, boutons = [];
  W.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); invite = e; maj(); if (DLG && !DLG.hasAttribute("data-fini")) fenetre(false); });
  W.addEventListener("appinstalled", function () { invite = null; maj(); fenetre(true); });

  /* ---------- styles ---------- */
  var ICO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 19h14"/></svg>';
  function style() {
    if (D.getElementById("apsa-ins-css")) return;
    var s = D.createElement("style"); s.id = "apsa-ins-css";
    s.textContent =
      ".apsa-ins{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;min-width:40px;padding:0 14px;border-radius:999px;border:2px solid #F59A23;background:#F59A23;color:#12305A;font:700 15px/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap;text-decoration:none}" +
      ".apsa-ins:hover{filter:brightness(1.05)}.apsa-ins:focus-visible{outline:3px solid #0B7A4B;outline-offset:2px}.apsa-ins svg{flex:none}.apsa-ins[hidden]{display:none}" +
      "@media(max-width:480px){.apsa-ins.compact{padding:0;width:40px}.apsa-ins.compact span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}" +
      ".apsa-insd{position:fixed;inset:0;z-index:2147483600;background:rgba(10,30,22,.55);display:flex;align-items:flex-end;justify-content:center;padding:12px}" +
      "@media(min-width:640px){.apsa-insd{align-items:center}}" +
      ".apsa-insd>div{background:#fff;color:#142a22;border-radius:18px;max-width:520px;width:100%;max-height:calc(100vh - 24px);overflow:auto;padding:20px 20px 16px;font:16px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.3)}" +
      ".apsa-insd h2{font:700 21px/1.25 system-ui,sans-serif;margin:0 44px 8px 0;color:#0B5D3A}[dir=rtl] .apsa-insd h2,.apsa-insd[dir=rtl] h2{margin:0 0 8px 44px}" +
      ".apsa-insd p{margin:0 0 12px}.apsa-insd ol{margin:0 0 12px;padding-inline-start:0;list-style:none;counter-reset:e}" +
      ".apsa-insd li{counter-increment:e;display:grid;grid-template-columns:32px 1fr;gap:10px;align-items:start;margin:0 0 10px}" +
      ".apsa-insd li::before{content:counter(e);display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#0B7A4B;color:#fff;font-weight:700}" +
      ".apsa-insd .ic{display:inline-grid;place-items:center;vertical-align:middle;width:28px;height:28px;margin:0 2px;border:1px solid #d5e2db;border-radius:7px;background:#f6faf8;color:#0B5D3A}" +
      ".apsa-insd .note{font-size:14px;color:#4b6159;background:#fff6e8;border-radius:10px;padding:8px 10px}" +
      ".apsa-insd .x{float:inline-end;width:40px;height:40px;border-radius:50%;border:0;background:#eef4f1;font:700 22px/1 system-ui;cursor:pointer;color:#142a22}" +
      ".apsa-insd .bas{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.apsa-insd .bas button{min-height:44px;padding:0 16px;border-radius:999px;border:2px solid #0B7A4B;background:#fff;color:#0B5D3A;font:700 15px system-ui,sans-serif;cursor:pointer}" +
      ".apsa-insd .bas .pri{background:#0B7A4B;color:#fff}" +
      "@media (prefers-color-scheme:dark){.apsa-insd>div{background:#10231c;color:#eaf3ee}.apsa-insd h2{color:#7fdcaf}.apsa-insd .note{background:#2a2414;color:#e9dcc0}.apsa-insd .x{background:#1d3a30;color:#eaf3ee}.apsa-insd .ic{background:#1d3a30;border-color:#2e5246;color:#bfe9d4}.apsa-insd .bas button{background:transparent;color:#bfe9d4;border-color:#58c797}.apsa-insd .bas .pri{background:#0B7A4B;color:#fff}}" +
      "@media print{.apsa-ins,.apsa-insd{display:none!important}}";
    D.head.appendChild(s);
  }

  /* ---------- la fenêtre d'aide ---------- */
  var PARTAGE_IOS = '<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg></span>';
  var PLUS_IOS = '<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg></span>';
  var MENU = '<span class="ic" aria-hidden="true">⋮</span>';
  var ECRAN = '<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 7v6M9 10l3 3 3-3M8 21h8"/></svg></span>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function li(ic, k) { return "<li><span>" + (ic || "") + " " + esc(tx(k)) + "</span></li>"; }
  function etapes() {
    if (IOS) return "<ol>" + li(PARTAGE_IOS, "ios1") + li(PLUS_IOS, "ios2") + li("", "ios3") + "</ol>";
    if (ANDROID) return (INTEGRE ? '<p class="note">' + esc(tx("andw")) + "</p>" : "") + "<ol>" + li(MENU, "and1") + li(ECRAN, "and2") + "</ol>" + (INTEGRE ? "" : '<p class="note">' + esc(tx("andw")) + "</p>");
    if (MAC_SAFARI) return "<ol>" + li("", "mac1") + li("", "mac2") + "</ol>";
    if (FIREFOX_PC) return '<p class="note">' + esc(tx("ff")) + "</p>";
    return "<ol>" + li(ECRAN, "pc1") + li(MENU, "pc2") + "</ol>";
  }
  var DLG = null;
  function fermer() { if (DLG) { DLG.remove(); DLG = null; } }
  function fenetre(fini) {
    style(); fermer();
    DLG = D.createElement("div"); DLG.className = "apsa-insd notranslate"; DLG.setAttribute("data-i18n-non", "");
    DLG.setAttribute("role", "dialog"); DLG.setAttribute("aria-modal", "true"); DLG.setAttribute("aria-labelledby", "apsa-ins-t");
    if (rtl()) DLG.dir = "rtl";
    if (fini) DLG.setAttribute("data-fini", "");
    var corps;
    if (fini) corps = "<p>" + esc(tx("done")) + "</p>";
    else if (invite) corps = "<p>" + esc(tx("i")) + "</p>";
    else corps = "<p>" + esc(tx("i")) + "</p>" + etapes();
    DLG.innerHTML = '<div><button type="button" class="x" aria-label="' + esc(tx("x")) + '">×</button><h2 id="apsa-ins-t">' + esc(tx(fini ? "b" : "t")) + "</h2>" + corps +
      '<div class="bas">' + (!fini && invite ? '<button type="button" class="pri" data-go>' + ICO + " " + esc(tx("go")) + "</button>" : "") +
      (!fini && !invite ? '<button type="button" data-copie>' + esc(tx("copy")) + "</button>" : "") +
      '<button type="button" data-fermer>' + esc(tx("x")) + "</button></div></div>";
    DLG.addEventListener("click", function (e) { if (e.target === DLG) fermer(); });
    DLG.querySelector(".x").onclick = fermer; DLG.querySelector("[data-fermer]").onclick = fermer;
    var go = DLG.querySelector("[data-go]"); if (go) go.onclick = lancer;
    var cp = DLG.querySelector("[data-copie]");
    if (cp) cp.onclick = function () {
      var u = location.href.replace(/[?&]installer=1\b/, "").split("#")[0];
      var ok = function () { cp.textContent = tx("copied"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { W.prompt(tx("copy"), u); });
      else W.prompt(tx("copy"), u);
    };
    D.addEventListener("keydown", function k(e) { if (e.key === "Escape") { fermer(); D.removeEventListener("keydown", k); } });
    D.body.appendChild(DLG);
    (go || DLG.querySelector(".x")).focus();
  }
  function lancer() {
    if (!invite) { fenetre(false); return; }
    var e = invite; invite = null; fermer();
    try { e.prompt(); e.userChoice.then(function () { maj(); }, function () {}); } catch (x) { fenetre(false); }
  }
  function clic() {
    if (APP) {                                                     /* l'application s'installe depuis sa propre page */
      var u = new URL(APP, location.href); u.searchParams.set("installer", "1"); location.href = u.href; return;
    }
    if (invite) lancer(); else fenetre(false);
  }

  /* ---------- les boutons ---------- */
  function maj() {
    var cache = installe() && !APP;
    boutons.forEach(function (b) { b.hidden = cache; b.lastChild.textContent = tx(b.hasAttribute("data-long") ? "t" : "b"); b.title = tx("t"); b.setAttribute("aria-label", tx("t")); });
  }
  function demarrer() {
    style();
    var places = D.querySelectorAll("[data-apsa-installer]");
    for (var i = 0; i < places.length; i++) {
      var p = places[i];
      if (p.querySelector(".apsa-ins")) continue;
      var b = D.createElement("button"); b.type = "button";
      b.className = "apsa-ins notranslate" + (p.hasAttribute("data-compact") ? " compact" : "");
      b.setAttribute("data-i18n-non", "");
      if (p.hasAttribute("data-long")) b.setAttribute("data-long", "");
      b.innerHTML = ICO + "<span></span>";
      b.onclick = clic; p.appendChild(b); boutons.push(b);
    }
    maj();
    new MutationObserver(function () { maj(); if (DLG) fenetre(false); }).observe(H, { attributes: true, attributeFilter: ["lang"] });
    if (/[?&]installer=1\b/.test(location.search) && !installe() && !APP) setTimeout(function () { fenetre(false); }, 500);
  }
  W.APSAInstaller = { ouvrir: function () { clic(); } };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", demarrer); else demarrer();
})();
