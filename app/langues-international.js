/* Textes de l'édition internationale de APSA Clinique (paiement par Paddle).
   Traduction automatique (IA) : à faire relire par des locuteurs natifs. Clé : le texte français.
   Les langues absentes ici restent en français. */
(function () {
  const D = window.STOCK_TRADUCTIONS = window.STOCK_TRADUCTIONS || {};
  const M = {
"Paiement en ligne sécurisé": { en: "Secure online payment", es: "Pago en línea seguro", pt: "Pagamento online seguro", sw: "Malipo salama mtandaoni", rw: "Kwishyura kuri interineti mu buryo bwizewe", ar: "دفع آمن عبر الإنترنت" },
"Carte bancaire (Visa, Mastercard…), PayPal, Apple Pay ou Google Pay, selon votre pays. Le paiement est encaissé par Paddle, revendeur agréé des applications APSA.": {
  en: "Bank card (Visa, Mastercard…), PayPal, Apple Pay or Google Pay, depending on your country. Payment is processed by Paddle, authorised reseller of APSA apps.",
  es: "Tarjeta bancaria (Visa, Mastercard…), PayPal, Apple Pay o Google Pay, según su país. El pago lo cobra Paddle, revendedor autorizado de las aplicaciones de APSA.",
  pt: "Cartão bancário (Visa, Mastercard…), PayPal, Apple Pay ou Google Pay, conforme o seu país. O pagamento é processado pela Paddle, revendedora autorizada das aplicações da APSA.",
  sw: "Kadi ya benki (Visa, Mastercard…), PayPal, Apple Pay au Google Pay, kulingana na nchi yako. Malipo yanapokelewa na Paddle, muuzaji aliyeidhinishwa wa programu za APSA.",
  rw: "Ikarita ya banki (Visa, Mastercard…), PayPal, Apple Pay cyangwa Google Pay, bitewe n'igihugu cyawe. Amafaranga yakirwa na Paddle, umucuruzi wemewe w'porogaramu za APSA.",
  ar: "بطاقة مصرفية (Visa وMastercard…) أو PayPal أو Apple Pay أو Google Pay حسب بلدك. تتولى Paddle، البائع المعتمد لتطبيقات APSA، تحصيل المبلغ." },
"Nom du titulaire de l'abonnement": { en: "Name of the subscription holder", es: "Nombre del titular de la suscripción", pt: "Nome do titular da assinatura", sw: "Jina la mwenye usajili", rw: "Izina rya nyir'ifatabuguzi", ar: "اسم صاحب الاشتراك" },
"Le paiement en ligne n'est pas encore ouvert. Contactez APSA pour recevoir un code d'activation.": {
  en: "Online payment is not open yet. Contact APSA to receive an activation code.", es: "El pago en línea aún no está abierto. Contacte con APSA para recibir un código de activación.",
  pt: "O pagamento online ainda não está aberto. Contacte a APSA para receber um código de ativação.", sw: "Malipo ya mtandaoni bado hayajafunguliwa. Wasiliana na APSA kupata msimbo wa kuwezesha.",
  rw: "Kwishyura kuri interineti ntibiratangira. Vugana na APSA uhabwe kode yo gutangiza.", ar: "الدفع عبر الإنترنت غير متاح بعد. تواصل مع APSA للحصول على رمز التفعيل." },
"Après le paiement, revenez dans l'application : l'abonnement s'active tout seul, sans code à recopier.": {
  en: "After paying, come back to the app: the subscription activates by itself, with no code to copy.", es: "Después de pagar, vuelva a la aplicación: la suscripción se activa sola, sin código que copiar.",
  pt: "Depois de pagar, volte à aplicação: a assinatura ativa-se sozinha, sem código para copiar.", sw: "Baada ya kulipa, rudi kwenye programu: usajili unaanza wenyewe, bila msimbo wa kunakili.",
  rw: "Nyuma yo kwishyura, garuka muri porogaramu: ifatabuguzi ritangira ubwaryo, nta kode yo kwandukura.", ar: "بعد الدفع، عد إلى التطبيق: يتفعّل الاشتراك تلقائيًا دون رمز لنسخه." },
"Écrivez le nom du titulaire de l'abonnement.": { en: "Write the name of the subscription holder.", es: "Escriba el nombre del titular de la suscripción.", pt: "Escreva o nome do titular da assinatura.", sw: "Andika jina la mwenye usajili.", rw: "Andika izina rya nyir'ifatabuguzi.", ar: "اكتب اسم صاحب الاشتراك." },
"Ouverture de la page de paiement sécurisée…": { en: "Opening the secure payment page…", es: "Abriendo la página de pago segura…", pt: "A abrir a página de pagamento segura…", sw: "Inafungua ukurasa salama wa malipo…", rw: "Turafungura urupapuro rwo kwishyura rwizewe…", ar: "جارٍ فتح صفحة الدفع الآمنة…" },
"Le service de paiement ne répond pas. Réessayez plus tard.": { en: "The payment service is not responding. Try again later.", es: "El servicio de pago no responde. Inténtelo más tarde.", pt: "O serviço de pagamento não responde. Tente mais tarde.", sw: "Huduma ya malipo haijibu. Jaribu tena baadaye.", rw: "Serivisi yo kwishyura ntisubiza. Ongera ugerageze nyuma.", ar: "خدمة الدفع لا تستجيب. حاول لاحقًا." },
"Pas de connexion au service de paiement. Vérifiez internet.": { en: "No connection to the payment service. Check your internet.", es: "Sin conexión con el servicio de pago. Compruebe internet.", pt: "Sem ligação ao serviço de pagamento. Verifique a internet.", sw: "Hakuna muunganisho na huduma ya malipo. Angalia intaneti.", rw: "Nta murongo uhari na serivisi yo kwishyura. Reba interineti.", ar: "لا يوجد اتصال بخدمة الدفع. تحقق من الإنترنت." },
"3. Code d'activation (si vous l'avez reçu autrement)": { en: "3. Activation code (if you received one another way)", es: "3. Código de activación (si lo recibió de otra forma)", pt: "3. Código de ativação (se o recebeu de outra forma)", sw: "3. Msimbo wa kuwezesha (ikiwa uliupata kwa njia nyingine)", rw: "3. Kode yo gutangiza (niba wayibonye mu bundi buryo)", ar: "3. رمز التفعيل (إذا حصلت عليه بطريقة أخرى)" },
  };
  for (const k in M) D[k] = Object.assign(D[k] || {}, M[k]);
})();
