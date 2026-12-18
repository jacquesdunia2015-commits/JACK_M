/* Guide d'utilisation de Stock Clinique RDC (français, kiswahili, anglais ; le texte kinyarwanda de la v16 reste dans le fichier mais n'est plus affiché).
   Même contenu pour l'onglet « Guide » de l'application et pour les fichiers
   GUIDE-UTILISATION (Word, PDF, texte). Les mots entre « » sont les boutons. */
window.STOCK_GUIDE = {
fr: {
  titre: "Guide d'utilisation",
  intro: "Cette application aide à suivre le stock de la clinique : ce qui entre, ce qui sort, les dates de péremption et les appareils. Suivez les étapes ci-dessous, dans l'ordre.",
  sections: [
    { t: "1. Ouvrir l'application et se connecter", e: [
      "La première fois, créez le compte : choisissez un nom d'utilisateur et un mot de passe, écrivez le mot de passe deux fois, puis touchez « Créer le compte ».",
      "Les fois suivantes, écrivez le nom d'utilisateur et le mot de passe, puis touchez « Se connecter ».",
      "Pour fermer l'application quand vous partez, touchez le cadenas 🔒 en haut. Elle se ferme aussi seule après 30 minutes sans utilisation.",
      "Gardez bien le mot de passe. Si vous l'oubliez, il faut effacer les données de l'appareil puis les remettre avec une sauvegarde." ] },
    { t: "2. Installer l'application sur l'ordinateur ou le téléphone", e: [
      "Ordinateur ou téléphone Android : ouvrez l'adresse de l'application, touchez « 📲 Installer » en haut, puis confirmez. Une icône apparaît.",
      "iPhone : ouvrez l'adresse dans Safari, touchez le bouton Partager, puis « Sur l'écran d'accueil ».",
      "Après l'installation, l'application marche même sans internet." ] },
    { t: "3. Choisir la langue", e: [
      "En haut de l'écran, choisissez la langue : Français, English, Kiswahili, Lingála, Tshiluba, Kikongo, Español, हिन्दी, 中文, Bamanankan, Wolof. Toute l'application change de langue." ] },
    { t: "4. Ajouter les articles", e: [
      "Un article est un produit que la clinique garde : médicament, réactif, consommable, etc.",
      "Pour mettre toute la liste du laboratoire d'un coup : « Réglages & sauvegarde », puis « Ajouter la liste du laboratoire ».",
      "Pour ajouter un seul article : « Articles & stock », puis « + Article ». Écrivez le nom, l'unité et le seuil d'alerte (la quantité minimum), puis « Enregistrer »." ] },
    { t: "5. Enregistrer ce qui arrive (entrée)", e: [
      "Quand un produit arrive, allez dans « Entrées », puis « + Nouvelle entrée ».",
      "Choisissez l'article, écrivez le numéro de lot, la date de fabrication, la date d'expiration et la quantité reçue.",
      "Touchez « Enregistrer ». Le stock augmente tout seul." ] },
    { t: "6. Enregistrer ce qui sort (sortie)", e: [
      "Quand un produit est utilisé ou donné, allez dans « Sorties », puis « − Nouvelle sortie ».",
      "Choisissez l'article : l'application propose d'abord le lot qui expire le plus tôt.",
      "Écrivez la quantité et le motif (délivré au patient, usage interne, périmé, perte…), puis « Enregistrer ». Le stock diminue tout seul." ] },
    { t: "7. Surveiller les dates de péremption", e: [
      "Vert : le produit expire dans plus de 3 mois. Tout va bien.",
      "Orange : il reste 3 mois ou moins. Utilisez ce lot en premier.",
      "Rouge : il reste 1 mois ou moins. Attention, à utiliser tout de suite.",
      "Noir : le produit est périmé. Ne l'utilisez pas ; enregistrez une sortie avec le motif « Périmé ».",
      "L'onglet « Péremptions » montre tous les lots par couleur." ] },
    { t: "8. Les équipements", e: [
      "Allez dans « Équipements », puis « + Nouvel équipement ». Choisissez le service (laboratoire, dentisterie, maternité…), écrivez le nom, l'état et la date de la prochaine maintenance.",
      "Pour noter le travail fait avec un appareil, touchez « + Actes réalisés ».",
      "Partout où l'on choisit un service (articles, sorties, équipements, réquisitions), la liste comprend aussi Urgences, Hospitalisation, Pédiatrie, Bloc opératoire, Médecine interne et Vaccination. Si votre service n'y est pas, choisissez « Autre » et écrivez son nom (par exemple Ophtalmologie) : il sera proposé dans la liste les fois suivantes. Vous pouvez aussi les ajouter d'avance dans « Réglages & sauvegarde », partie « Services de la clinique »." ] },
    { t: "9. Faire une réquisition (demande d'articles)", e: [
      "Allez dans « Réquisitions », puis « + Nouvelle réquisition ».",
      "Écrivez la date, le service, votre nom et à qui la demande est adressée.",
      "Partie 1 : cochez les articles de l'application dont vous avez besoin et écrivez la quantité demandée. Utilisez la recherche pour trouver un article vite.",
      "Partie 2 : pour un article qui n'est pas dans l'application, touchez « + Ajouter un autre article » et écrivez son nom, l'unité et la quantité.",
      "Touchez « Enregistrer ». La réquisition reçoit un numéro (par exemple REQ-2026-001).",
      "Dans la liste, touchez « 📄 Word » pour un fichier que vous pouvez modifier, « 📕 PDF » pour un fichier à envoyer, ou « 🖨 Imprimer ».",
      "Le document a des cases pour la signature de la personne qui demande, de celle qui approuve et de celle qui reçoit." ] },
    { t: "10. Sauvegarder les données", e: [
      "Les données sont gardées dans l'appareil. Une fois par semaine, allez dans « Réglages & sauvegarde » et touchez « Télécharger une sauvegarde ».",
      "Gardez ce fichier dans un lieu sûr (clé USB, e-mail).",
      "Pour remettre les données, ou pour les copier sur un autre appareil : « Restaurer une sauvegarde… » et choisissez le fichier." ] },
    { t: "11. Conseils", e: [
      "Enregistrez chaque entrée et chaque sortie le jour même.",
      "Regardez le « Tableau de bord » chaque matin : il montre les produits qui vont expirer et les stocks trop bas.",
      "« Exporter (Excel) » donne un fichier pour faire un rapport." ] },
    { t: "12. L'abonnement", e: [
      "Au début, l'application est gratuite pendant une période d'essai. Le haut de l'écran montre combien de jours il reste.",
      "Pour payer : touchez « S'abonner » (ou « Renouveler l'abonnement »), choisissez la formule, puis payez par Airtel Money (+243 999 870 833).",
      "Prix : 30 jours gratuits, puis 5 $ par mois pendant les 6 premiers mois, puis 10 $ par mois. Avec réduction : 3 mois 27 $ (−10 %), 6 mois 48 $ (−20 %), 12 mois 84 $ (−30 %), 2 ans 156 $ (−35 %), 4 ans 288 $ (−40 %), 5 ans 300 $ (−50 %).",
      "Envoyez au fournisseur le numéro de transaction reçu par SMS (bouton WhatsApp). Il vous envoie un code d'activation.",
      "Collez ce code dans « Code d'activation » et touchez « Activer ». Le code marche même sans internet.",
      "Avant la fin, l'application vous prévient. Si l'abonnement se termine, vous avez encore quelques jours ; ensuite, on peut seulement regarder, imprimer et sauvegarder, jusqu'au renouvellement. Les données ne sont jamais effacées." ] },
    { t: "13. Les rapports et la réquisition proposée", e: [
      "Allez dans « Rapports ». Tout est calculé seul à partir des entrées et des sorties que vous avez enregistrées.",
      "Choisissez le rapport : « 📉 Consommation » (ce qui a été utilisé), « 📥 Entrées reçues » (ce qui est venu des dépôts et fournisseurs), « ⚖️ Entrées et sorties » (stock au début, entrées, sorties, stock à la fin).",
      "Choisissez la période : « Semaine », « Mois », « Trimestre » ou « Année ». Les flèches ◀ ▶ montrent la période d'avant ou d'après.",
      "Pour la consommation d'un seul service, choisissez le service dans la liste. Avec « Tous les services », vous voyez aussi un résumé par service.",
      "Pour les entrées d'un seul dépôt ou fournisseur, choisissez-le dans la liste.",
      "« 📝 Réquisition mensuelle proposée » : l'application regarde la consommation des 3 derniers mois complets, calcule la moyenne par mois et propose la quantité à demander.",
      "Choisissez « Toute la clinique (commande au dépôt) » pour commander au dépôt : le stock encore utilisable est déduit. Ou choisissez un service pour sa demande à la pharmacie.",
      "Touchez « 📝 Créer la réquisition » : le formulaire s'ouvre déjà rempli. Vérifiez et changez les quantités si besoin, puis « Enregistrer » ou « 🖨 Imprimer ».",
      "Chaque rapport se télécharge en « Excel », « 📄 Word » ou « 📕 PDF », ou s'imprime avec « 🖨 Imprimer ».",
      "Après 3 mois d'utilisation, le tableau de bord affiche « Commandes proposées par l'application » : pour chaque produit, la quantité à commander est calculée selon sa consommation moyenne des 3 derniers mois, moins le stock encore utilisable. Touchez « Voir la proposition » pour vérifier, puis « 📝 Créer la réquisition » pour valider." ] },
    { t: "14. L'inventaire (compter le stock)", e: [
      "Une fois par mois (ou par trimestre), comptez ce qui est vraiment sur les étagères. Allez dans « Inventaire », puis « 📋 Commencer un inventaire ».",
      "Pour compter sur papier : « 🖨 Imprimer la fiche de comptage ». Sinon, comptez directement avec le téléphone.",
      "Pour chaque lot, écrivez la quantité trouvée. L'application montre tout de suite l'écart : « manquant » (rouge) ou « en trop » (orange). Le travail est gardé même si vous fermez l'application.",
      "À la fin, touchez « ✓ Valider l'inventaire ». Le stock est corrigé et les écarts sont enregistrés dans « Sorties » avec le motif « Écart d'inventaire ».",
      "Le compte rendu se trouve dans « Inventaires terminés » : imprimez-le ou téléchargez-le en PDF ou en Word." ] },
    { t: "15. Résumé WhatsApp, maintenance et rappels", e: [
      "Sur le « Tableau de bord », « 💬 Résumé WhatsApp » prépare un message avec les produits périmés, ceux qui expirent bientôt, les stocks bas et les appareils en panne. Corrigez-le si besoin, puis « Ouvrir WhatsApp » pour l'envoyer au responsable.",
      "Écrivez la date de la prochaine maintenance de chaque appareil : le tableau de bord montre les maintenances en retard ou dans les 30 prochains jours.",
      "Si aucune sauvegarde n'a été téléchargée depuis plus de 7 jours, un rappel apparaît sur le tableau de bord. Gardez la sauvegarde ailleurs (WhatsApp, clé USB, e-mail)." ] },
  ],
},
en: {
  titre: "User guide",
  intro: "This app helps you follow the clinic's stock: what comes in, what goes out, expiry dates and equipment. Follow the steps below, in order.",
  sections: [
    { t: "1. Open the app and sign in", e: [
      "The first time, create the account: choose a username and a password, type the password twice, then tap « Create account ».",
      "The next times, type the username and the password, then tap « Sign in ».",
      "To close the app when you leave, tap the padlock 🔒 at the top. It also closes by itself after 30 minutes without use.",
      "Keep the password safe. If you forget it, the data on the device must be erased and then put back from a backup." ] },
    { t: "2. Install the app on the computer or the phone", e: [
      "Computer or Android phone: open the app's address, tap « 📲 Install » at the top, then confirm. An icon appears.",
      "iPhone: open the address in Safari, tap the Share button, then « Add to Home Screen ».",
      "Once installed, the app works even without internet." ] },
    { t: "3. Choose the language", e: [
      "At the top of the screen, choose the language: Français, English, Kiswahili, Lingála, Tshiluba, Kikongo, Español, हिन्दी, 中文, Bamanankan, Wolof. The whole app changes language." ] },
    { t: "4. Add the items", e: [
      "An item is a product the clinic keeps: medicine, reagent, consumable, etc.",
      "To add the whole laboratory list at once: « Settings & backup », then « Add the laboratory list ».",
      "To add one item: « Items & stock », then « + Item ». Type the name, the unit and the alert threshold (the minimum quantity), then « Save »." ] },
    { t: "5. Record what arrives (stock in)", e: [
      "When a product arrives, go to « Stock in », then « + New stock in ».",
      "Choose the item, type the batch number, the manufacturing date, the expiry date and the quantity received.",
      "Tap « Save ». The stock goes up by itself." ] },
    { t: "6. Record what goes out (stock out)", e: [
      "When a product is used or given, go to « Stock out », then « − New stock out ».",
      "Choose the item: the app first suggests the batch that expires soonest.",
      "Type the quantity and the reason (given to patient, internal use, expired, loss…), then « Save ». The stock goes down by itself." ] },
    { t: "7. Watch the expiry dates", e: [
      "Green: the product expires in more than 3 months. All is well.",
      "Orange: 3 months or less are left. Use this batch first.",
      "Red: 1 month or less is left. Careful, use it right away.",
      "Black: the product has expired. Do not use it; record a stock out with the reason « Expired ».",
      "The « Expiry » tab shows all batches by colour." ] },
    { t: "8. Equipment", e: [
      "Go to « Equipment », then « + New equipment ». Choose the department (laboratory, dentistry, maternity…), type the name, the condition and the date of the next maintenance.",
      "To note the work done with a device, tap « + Procedures done ».",
      "Wherever you choose a department (items, issues, equipment, requisitions), the list also includes Emergency, Inpatient ward, Paediatrics, Operating theatre, Internal medicine and Vaccination. If your department is not there, choose « Other » and type its name (for example Ophthalmology): it will appear in the list next time. You can also add them in advance in « Settings & backup », under « Clinic departments »." ] },
    { t: "9. Make a requisition (request for items)", e: [
      "Go to « Requisitions », then « + New requisition ».",
      "Type the date, the department, your name and who the request is addressed to.",
      "Part 1: tick the items from the app that you need and type the quantity requested. Use the search to find an item quickly.",
      "Part 2: for an item that is not in the app, tap « + Add another item » and type its name, the unit and the quantity.",
      "Tap « Save ». The requisition gets a number (for example REQ-2026-001).",
      "In the list, tap « 📄 Word » for a file you can edit, « 📕 PDF » for a file to send, or « 🖨 Print ».",
      "The document has boxes for the signature of the person who requests, the person who approves and the person who receives." ] },
    { t: "10. Back up the data", e: [
      "The data is kept on the device. Once a week, go to « Settings & backup » and tap « Download a backup ».",
      "Keep this file in a safe place (USB key, e-mail).",
      "To put the data back, or to copy it to another device: « Restore a backup… » and choose the file." ] },
    { t: "11. Tips", e: [
      "Record each stock in and each stock out on the same day.",
      "Look at the « Dashboard » every morning: it shows the products that will expire and the stocks that are too low.",
      "« Export (Excel) » gives a file to make a report." ] },
    { t: "12. The subscription", e: [
      "At first, the app is free for a trial period. The top of the screen shows how many days are left.",
      "To pay: tap « Subscribe » (or « Renew the subscription »), choose the plan, then pay by Airtel Money (+243 999 870 833).",
      "Prices: 30 days free, then 5 $ a month for the first 6 months, then 10 $ a month. With a discount: 3 months 27 $ (−10 %), 6 months 48 $ (−20 %), 12 months 84 $ (−30 %), 2 years 156 $ (−35 %), 4 years 288 $ (−40 %), 5 years 300 $ (−50 %).",
      "Send the provider the transaction number received by SMS (WhatsApp button). They send you an activation code.",
      "Paste this code in « Activation code » and tap « Activate ». The code works even without internet.",
      "Before the end, the app warns you. If the subscription ends, you still have a few days; after that, you can only view, print and back up, until renewal. The data is never erased." ] },
    { t: "13. Reports and the suggested requisition", e: [
      "Go to « Reports ». Everything is calculated automatically from the stock in and stock out you recorded.",
      "Choose the report: « 📉 Consumption » (what was used), « 📥 Items received » (what came from depots and suppliers), « ⚖️ In and out » (opening stock, stock in, stock out, closing stock).",
      "Choose the period: « Week », « Month », « Quarter » or « Year ». The arrows ◀ ▶ show the period before or after.",
      "For the consumption of one department only, choose the department in the list. With « All departments », you also see a summary by department.",
      "For the stock in from one depot or supplier only, choose it in the list.",
      "« 📝 Suggested monthly requisition »: the app looks at the consumption of the last 3 full months, calculates the average per month and suggests the quantity to request.",
      "Choose « Whole clinic (order from the depot) » to order from the depot: the stock still usable is subtracted. Or choose a department for its request to the pharmacy.",
      "Touch « 📝 Create the requisition »: the form opens already filled in. Check and change the quantities if needed, then « Save » or « 🖨 Print ».",
      "Each report can be downloaded in « Excel », « 📄 Word » or « 📕 PDF », or printed with « 🖨 Print ».",
      "After 3 months of use, the dashboard shows « Orders suggested by the app »: for each product, the quantity to order is calculated from its average consumption over the last 3 months, minus the stock still usable. Tap « See the suggestion » to check it, then « 📝 Create the requisition » to approve it." ] },
    { t: "14. Stock count (inventory)", e: [
      "Once a month (or every quarter), count what is really on the shelves. Go to « Inventory », then « 📋 Start an inventory ».",
      "To count on paper: « 🖨 Print the counting sheet ». Otherwise, count directly with the phone.",
      "For each batch, type the quantity found. The app shows the difference at once: « missing » (red) or « extra » (orange). Your work is kept even if you close the app.",
      "At the end, tap « ✓ Validate the inventory ». The stock is corrected and the differences are recorded in « Stock out » with the reason « Inventory difference ».",
      "The report is in « Finished inventories »: print it or download it as PDF or Word." ] },
    { t: "15. WhatsApp summary, maintenance and reminders", e: [
      "On the « Dashboard », « 💬 WhatsApp summary » prepares a message with expired products, products expiring soon, low stock and broken devices. Correct it if needed, then « Open WhatsApp » to send it to the person in charge.",
      "Enter the next maintenance date of each device: the dashboard shows maintenance that is late or due within 30 days.",
      "If no backup has been downloaded for more than 7 days, a reminder appears on the dashboard. Keep the backup somewhere else (WhatsApp, USB stick, e-mail)." ] },
  ],
},
rw: {
  titre: "Imfashanyigisho y'ikoreshwa",
  intro: "Iyi porogaramu ifasha gukurikirana ububiko bw'ivuriro: ibyinjiye, ibisohotse, amatariki yo kurangira n'ibikoresho. Kurikiza intambwe ziri hano hasi, uko zikurikirana.",
  sections: [
    { t: "1. Gufungura porogaramu no kwinjira", e: [
      "Ubwa mbere, fungura konti: hitamo izina ukoresha n'ijambo ry'ibanga, andika ijambo ry'ibanga kabiri, hanyuma ukande « Fungura konti ».",
      "Ubutaha, andika izina ukoresha n'ijambo ry'ibanga, hanyuma ukande « Injira ».",
      "Kugira ngo ufunge porogaramu igihe ugiye, kanda ingufuri 🔒 iri hejuru. Inafunga yonyine nyuma y'iminota 30 idakoreshwa.",
      "Bika neza ijambo ry'ibanga. Niba uryibagiwe, ugomba gusiba amakuru yo ku gikoresho hanyuma ukayagarura ukoresheje kopi y'ububiko." ] },
    { t: "2. Gushyira porogaramu kuri mudasobwa cyangwa kuri telefoni", e: [
      "Mudasobwa cyangwa telefoni ya Android: fungura aderesi ya porogaramu, kanda « 📲 Shyiramo » hejuru, hanyuma wemeze. Ikimenyetso (icone) kiragaragara.",
      "iPhone: fungura aderesi muri Safari, kanda buto yo Gusangiza (Partager), hanyuma « Sur l'écran d'accueil ».",
      "Imaze gushyirwamo, porogaramu ikora n'iyo nta interineti ihari." ] },
    { t: "3. Guhitamo ururimi", e: [
      "Hejuru kuri ecran, hitamo ururimi: Français, English, Ikinyarwanda cyangwa Kiswahili." ] },
    { t: "4. Kongeramo ibicuruzwa", e: [
      "Igicuruzwa ni ikintu ivuriro ribika: umuti, igipimisho (réactif), ibikoreshwa rimwe, n'ibindi.",
      "Kugira ngo ushyiremo urutonde rwose rwa laboratwari icyarimwe: « Igenamiterere n'ububiko bwa kopi », hanyuma « Ongeramo urutonde rwa laboratwari ».",
      "Kongeramo igicuruzwa kimwe: « Ibicuruzwa n'ububiko », hanyuma « + Igicuruzwa ». Andika izina, igipimo n'umubare wo kuburira (umubare muto ushoboka), hanyuma « Bika »." ] },
    { t: "5. Kwandika ibyinjiye", e: [
      "Iyo igicuruzwa kigeze, jya muri « Ibyinjiye », hanyuma « + Icyinjiye gishya ».",
      "Hitamo igicuruzwa, andika nimero ya lot, itariki yakorewe, itariki yo kurangira n'umubare wakiriwe.",
      "Kanda « Bika ». Ububiko bwiyongera bwonyine." ] },
    { t: "6. Kwandika ibisohotse", e: [
      "Iyo igicuruzwa gikoreshejwe cyangwa gitanzwe, jya muri « Ibisohotse », hanyuma « − Igisohotse gishya ».",
      "Hitamo igicuruzwa: porogaramu ibanza kukwereka lot izarangira mbere.",
      "Andika umubare n'impamvu (cyahawe umurwayi, gukoreshwa imbere, cyarangiye, cyatakaye…), hanyuma « Bika ». Ububiko bugabanuka bwonyine." ] },
    { t: "7. Gukurikirana amatariki yo kurangira", e: [
      "Icyatsi: igicuruzwa kizarangira nyuma y'amezi arenga 3. Nta kibazo.",
      "Orange: hasigaye amezi 3 cyangwa munsi yayo. Banza ukoreshe iyi lot.",
      "Umutuku: hasigaye ukwezi 1 cyangwa munsi yako. Witondere, gikoreshe ako kanya.",
      "Umukara: igicuruzwa cyararangiye. Ntugikoreshe; andika igisohotse ufite impamvu « Cyarangiye ».",
      "Igice « Itariki zo kurangira » cyerekana lot zose hakurikijwe ibara." ] },
    { t: "8. Ibikoresho", e: [
      "Jya muri « Ibikoresho », hanyuma « + Igikoresho gishya ». Hitamo serivisi (laboratwari, ubuvuzi bw'amenyo, ububyaza…), andika izina, uko kimeze n'itariki yo kugisuzuma ubutaha.",
      "Kugira ngo wandike akazi kakozwe n'igikoresho, kanda « + Serivisi zakozwe »." ] },
    { t: "9. Gukora ibisabwa (gusaba ibicuruzwa)", e: [
      "Jya muri « Ibisabwa », hanyuma « + Ibisabwa bishya ».",
      "Andika itariki, serivisi, izina ryawe n'uwo usaba.",
      "Igice cya 1: shyira akamenyetso ku bicuruzwa byo muri porogaramu ukeneye, hanyuma wandike umubare usaba. Koresha gushakisha kugira ngo ubone igicuruzwa vuba.",
      "Igice cya 2: ku gicuruzwa kitari muri porogaramu, kanda « + Ongeramo ikindi gicuruzwa », hanyuma wandike izina ryacyo, igipimo n'umubare.",
      "Kanda « Bika ». Ibisabwa bihabwa nimero (urugero REQ-2026-001).",
      "Ku rutonde, kanda « 📄 Word » ubone dosiye ushobora guhindura, « 📕 PDF » ubone dosiye yo kohereza, cyangwa « 🖨 Capa ».",
      "Inyandiko ifite ahantu ho gusinyira usaba, uwemeza n'uwakira." ] },
    { t: "10. Kubika kopi y'amakuru", e: [
      "Amakuru abikwa ku gikoresho. Rimwe mu cyumweru, jya muri « Igenamiterere n'ububiko bwa kopi », hanyuma ukande « Kuramo kopi ».",
      "Bika iyo dosiye ahantu hizewe (flash disk, e-mail).",
      "Kugarura amakuru, cyangwa kuyashyira ku kindi gikoresho: « Garura kopi… », hanyuma uhitemo dosiye." ] },
    { t: "11. Inama", e: [
      "Andika buri cyinjiye na buri gisohotse uwo munsi nyine.",
      "Reba « Incamake » buri gitondo: yerekana ibicuruzwa bigiye kurangira n'ububiko buri hasi cyane.",
      "« Kohereza (Excel) » iguha dosiye yo gukora raporo." ] },
    { t: "12. Ifatabuguzi", e: [
      "Mu ntangiriro, porogaramu ni ubuntu mu gihe cy'igerageza. Hejuru kuri ecran herekana iminsi isigaye.",
      "Kwishyura: kanda « Kwiyandikisha » (cyangwa « Kongera ifatabuguzi »), hitamo ifatabuguzi, hanyuma wishyure ukoresheje MTN Mobile Money, Airtel Money cyangwa ikarita ya Visa / Mastercard.",
      "Oherereza utanga serivisi nimero y'igikorwa wakiriye kuri SMS (buto ya WhatsApp). Azakoherereza kode yo gufungura.",
      "Shyira iyo kode muri « Kode yo gufungura » hanyuma ukande « Fungura ». Kode ikora n'iyo nta interineti ihari.",
      "Mbere y'uko rirangira, porogaramu irakuburira. Iyo ifatabuguzi rirangiye, uba ugifite iminsi mike; nyuma yaho, ushobora kureba, gucapa no kubika kopi gusa, kugeza ryongerewe. Amakuru ntajya asibwa." ] },
    { t: "13. Raporo n'ibisabwa byateganyijwe", e: [
      "Jya kuri « Raporo ». Byose bibarwa ubwabyo hashingiwe ku byinjiye n'ibisohotse mwanditse.",
      "Hitamo raporo: « 📉 Ibyakoreshejwe », « 📥 Ibyakiriwe » (ibyaturutse kuri depo n'abatanga), « ⚖️ Ibyinjiye n'ibisohotse » (ububiko bwo gutangira, ibyinjiye, ibisohotse, ububiko bwo gusoza).",
      "Hitamo igihe: « Icyumweru », « Ukwezi », « Igihembwe » cyangwa « Umwaka ». Imyambi ◀ ▶ yerekana igihe kibanziriza cyangwa gikurikira.",
      "Ku byakoreshejwe na serivisi imwe gusa, hitamo serivisi ku rutonde. Uhisemo « Serivisi zose », ubona n'incamake kuri buri serivisi.",
      "Ku byinjiye biturutse kuri depo imwe cyangwa uwabitanze umwe, muhitemo ku rutonde.",
      "« 📝 Ibisabwa bya buri kwezi byateganyijwe »: porogaramu ireba ibyakoreshejwe mu mezi 3 yuzuye ashize, ikabara impuzandengo ya buri kwezi, ikagaragaza ingano yo gusaba.",
      "Hitamo « Ivuriro ryose (gutumiza kuri depo) » kugira ngo utumize kuri depo: ububiko bugishobora gukoreshwa buravanwamo. Cyangwa hitamo serivisi ku byo isaba farumasi.",
      "Kanda « 📝 Kora ibisabwa »: ifishi ifunguka yuzuye. Genzura uhindure ingano niba bikenewe, hanyuma « Bika » cyangwa « 🖨 Capa ».",
      "Buri raporo ishobora gukurwamo muri « Excel », « 📄 Word » cyangwa « 📕 PDF », cyangwa igacapwa na « 🖨 Capa »." ] },
  ],
},
sw: {
  titre: "Mwongozo wa matumizi",
  intro: "Programu hii inasaidia kufuatilia akiba ya kliniki: kinachoingia, kinachotoka, tarehe za kuisha muda na vifaa. Fuata hatua zilizo hapa chini, kwa mpangilio.",
  sections: [
    { t: "1. Kufungua programu na kuingia", e: [
      "Mara ya kwanza, unda akaunti: chagua jina la mtumiaji na nenosiri, andika nenosiri mara mbili, kisha gusa « Unda akaunti ».",
      "Mara zinazofuata, andika jina la mtumiaji na nenosiri, kisha gusa « Ingia ».",
      "Ili kufunga programu unapoondoka, gusa kufuli 🔒 iliyo juu. Pia hujifunga yenyewe baada ya dakika 30 bila kutumika.",
      "Hifadhi nenosiri vizuri. Ukilisahau, data za kifaa lazima zifutwe kisha zirudishwe kutoka kwa nakala ya akiba." ] },
    { t: "2. Kusakinisha programu kwenye kompyuta au simu", e: [
      "Kompyuta au simu ya Android: fungua anwani ya programu, gusa « 📲 Sakinisha » juu, kisha thibitisha. Aikoni inaonekana.",
      "iPhone: fungua anwani kwenye Safari, gusa kitufe cha Kushiriki (Share), kisha « Add to Home Screen ».",
      "Baada ya kusakinisha, programu inafanya kazi hata bila intaneti." ] },
    { t: "3. Kuchagua lugha", e: [
      "Juu ya skrini, chagua lugha: Français, English, Kiswahili, Lingála, Tshiluba, Kikongo, Español, हिन्दी, 中文, Bamanankan, Wolof. Programu yote inabadilika lugha." ] },
    { t: "4. Kuongeza bidhaa", e: [
      "Bidhaa ni kitu ambacho kliniki inahifadhi: dawa, kitendanishi, bidhaa ya matumizi, n.k.",
      "Kuongeza orodha yote ya maabara mara moja: « Mipangilio na nakala », kisha « Ongeza orodha ya maabara ».",
      "Kuongeza bidhaa moja: « Bidhaa na akiba », kisha « + Bidhaa ». Andika jina, kipimo na kiwango cha tahadhari (kiasi cha chini kabisa), kisha « Hifadhi »." ] },
    { t: "5. Kuandika kinachoingia", e: [
      "Bidhaa inapofika, nenda kwenye « Zilizoingia », kisha « + Upokeaji mpya ».",
      "Chagua bidhaa, andika namba ya bechi, tarehe ya utengenezaji, tarehe ya kuisha muda na kiasi kilichopokelewa.",
      "Gusa « Hifadhi ». Akiba inaongezeka yenyewe." ] },
    { t: "6. Kuandika kinachotoka", e: [
      "Bidhaa inapotumika au kutolewa, nenda kwenye « Zilizotoka », kisha « − Utoaji mpya ».",
      "Chagua bidhaa: programu inapendekeza kwanza bechi inayoisha muda mapema zaidi.",
      "Andika kiasi na sababu (imetolewa kwa mgonjwa, matumizi ya ndani, imeisha muda, imepotea…), kisha « Hifadhi ». Akiba inapungua yenyewe." ] },
    { t: "7. Kufuatilia tarehe za kuisha muda", e: [
      "Kijani: bidhaa itaisha muda baada ya zaidi ya miezi 3. Kila kitu kiko sawa.",
      "Machungwa: imebaki miezi 3 au chini. Tumia bechi hii kwanza.",
      "Nyekundu: umebaki mwezi 1 au chini. Kuwa makini, itumie mara moja.",
      "Nyeusi: bidhaa imeisha muda. Usiitumie; andika utoaji wenye sababu « Imeisha muda ».",
      "Kichupo cha « Kuisha muda » kinaonyesha bechi zote kwa rangi." ] },
    { t: "8. Vifaa", e: [
      "Nenda kwenye « Vifaa », kisha « + Kifaa kipya ». Chagua kitengo (maabara, meno, uzazi…), andika jina, hali yake na tarehe ya matengenezo yajayo.",
      "Kuandika kazi iliyofanywa na kifaa, gusa « + Huduma zilizofanywa ».",
      "Kila mahali unapochagua idara (bidhaa, utoaji, vifaa, maombi), orodha pia ina Dharura, Wodi ya wagonjwa, Watoto, Chumba cha upasuaji, Tiba ya ndani na Chanjo. Ikiwa idara yako haipo, chagua « Nyingine » na uandike jina lake (kwa mfano Macho): itaonekana kwenye orodha mara zijazo. Unaweza pia kuziongeza mapema katika « Mipangilio na nakala », sehemu ya « Idara za kliniki »." ] },
    { t: "9. Kufanya ombi la bidhaa", e: [
      "Nenda kwenye « Maombi », kisha « + Ombi jipya ».",
      "Andika tarehe, kitengo, jina lako na ombi linapelekwa kwa nani.",
      "Sehemu ya 1: weka alama kwenye bidhaa za programu unazohitaji na uandike kiasi kinachoombwa. Tumia utafutaji kupata bidhaa haraka.",
      "Sehemu ya 2: kwa bidhaa ambayo haipo kwenye programu, gusa « + Ongeza bidhaa nyingine » na uandike jina lake, kipimo na kiasi.",
      "Gusa « Hifadhi ». Ombi linapewa namba (kwa mfano REQ-2026-001).",
      "Kwenye orodha, gusa « 📄 Word » kupata faili unayoweza kubadilisha, « 📕 PDF » kupata faili ya kutuma, au « 🖨 Chapisha ».",
      "Hati ina nafasi za sahihi ya anayeomba, anayeidhinisha na anayepokea." ] },
    { t: "10. Kuhifadhi nakala ya data", e: [
      "Data zinahifadhiwa kwenye kifaa. Mara moja kwa wiki, nenda kwenye « Mipangilio na nakala » na ugusa « Pakua nakala ».",
      "Hifadhi faili hiyo mahali salama (flash, barua pepe).",
      "Kurudisha data, au kuzinakili kwenye kifaa kingine: « Rejesha nakala… » na uchague faili." ] },
    { t: "11. Ushauri", e: [
      "Andika kila kinachoingia na kila kinachotoka siku hiyo hiyo.",
      "Angalia « Dashibodi » kila asubuhi: inaonyesha bidhaa zitakazoisha muda na akiba iliyo chini sana.",
      "« Hamisha (Excel) » inakupa faili ya kutengeneza ripoti." ] },
    { t: "12. Usajili", e: [
      "Mwanzoni, programu ni bure kwa kipindi cha majaribio. Juu ya skrini inaonyesha siku zilizobaki.",
      "Kulipa: gusa « Jisajili » (au « Fanya upya usajili »), chagua mpango, kisha lipa kwa Airtel Money (+243 999 870 833).",
      "Bei: siku 30 bure, kisha 5 $ kwa mwezi kwa miezi 6 ya kwanza, kisha 10 $ kwa mwezi. Kwa punguzo: miezi 3 27 $ (−10 %), miezi 6 48 $ (−20 %), miezi 12 84 $ (−30 %), miaka 2 156 $ (−35 %), miaka 4 288 $ (−40 %), miaka 5 300 $ (−50 %).",
      "Mtumie mtoa huduma namba ya muamala uliyopokea kwa SMS (kitufe cha WhatsApp). Atakutumia msimbo wa kuwezesha.",
      "Bandika msimbo huo kwenye « Msimbo wa kuwezesha » na ugusa « Wezesha ». Msimbo unafanya kazi hata bila intaneti.",
      "Kabla ya mwisho, programu inakuonya. Usajili ukiisha, bado una siku chache; baada ya hapo, unaweza kuangalia, kuchapisha na kuhifadhi nakala tu, hadi usajili ufanywe upya. Data hazifutwi kamwe." ] },
    { t: "13. Ripoti na ombi lililopendekezwa", e: [
      "Nenda kwenye « Ripoti ». Kila kitu huhesabiwa kiotomatiki kutokana na bidhaa zilizoingia na kutoka ulizorekodi.",
      "Chagua ripoti: « 📉 Matumizi » (kilichotumika), « 📥 Bidhaa zilizopokelewa » (zilizotoka kwenye bohari na wasambazaji), « ⚖️ Zilizoingia na kutoka » (akiba cha mwanzo, zilizoingia, zilizotoka, akiba cha mwisho).",
      "Chagua kipindi: « Wiki », « Mwezi », « Robo mwaka » au « Mwaka ». Mishale ◀ ▶ inaonyesha kipindi kilichopita au kijacho.",
      "Kwa matumizi ya kitengo kimoja tu, chagua kitengo kwenye orodha. Ukichagua « Vitengo vyote », unaona pia muhtasari kwa kila kitengo.",
      "Kwa bidhaa zilizoingia kutoka bohari au msambazaji mmoja tu, mchague kwenye orodha.",
      "« 📝 Ombi la mwezi lililopendekezwa »: programu inaangalia matumizi ya miezi 3 kamili iliyopita, inahesabu wastani kwa mwezi na kupendekeza kiasi cha kuomba.",
      "Chagua « Kliniki nzima (agizo kutoka bohari) » kuagiza kutoka bohari: akiba kinachoweza kutumika bado kinatolewa. Au chagua kitengo kwa ombi lake kwa famasia.",
      "Gusa « 📝 Tengeneza ombi »: fomu inafunguka ikiwa imejazwa. Kagua na ubadilishe kiasi ikiwa inahitajika, kisha « Hifadhi » au « 🖨 Chapisha ».",
      "Kila ripoti inaweza kupakuliwa kwa « Excel », « 📄 Word » au « 📕 PDF », au kuchapishwa kwa « 🖨 Chapisha ».",
      "Baada ya miezi 3 ya matumizi, dashibodi inaonyesha « Maagizo yanayopendekezwa na programu »: kwa kila bidhaa, idadi ya kuagiza inahesabiwa kwa wastani wa matumizi yake ya miezi 3 iliyopita, ukiondoa hifadhi ambayo bado inaweza kutumika. Gusa « Ona pendekezo » ili kukagua, kisha « 📝 Tengeneza ombi » ili kuthibitisha." ] },
    { t: "14. Kuhesabu akiba (orodha ya mali)", e: [
      "Mara moja kwa mwezi (au kila robo mwaka), hesabu kilicho kweli kwenye rafu. Nenda kwenye « Hesabu ya akiba », kisha « 📋 Anza kuhesabu akiba ».",
      "Kuhesabu kwenye karatasi: « 🖨 Chapisha fomu ya kuhesabu ». Vinginevyo, hesabu moja kwa moja kwa simu.",
      "Kwa kila kundi (lot), andika kiasi kilichopatikana. Programu inaonyesha tofauti mara moja: « kinachokosekana » (nyekundu) au « kilichozidi » (machungwa). Kazi yako inahifadhiwa hata ukifunga programu.",
      "Mwishoni, gusa « ✓ Thibitisha hesabu ya akiba ». Akiba kinarekebishwa na tofauti zinarekodiwa kwenye « Zilizotoka » kwa sababu « Tofauti ya hesabu ya akiba ».",
      "Ripoti iko kwenye « Hesabu zilizokamilika »: ichapishe au uipakue kwa PDF au Word." ] },
    { t: "15. Muhtasari wa WhatsApp, matengenezo na vikumbusho", e: [
      "Kwenye « Dashibodi », « 💬 Muhtasari wa WhatsApp » huandaa ujumbe wenye bidhaa zilizoisha muda, zinazokaribia kuisha, akiba kidogo na vifaa vilivyoharibika. Urekebishe ikiwa inahitajika, kisha « Fungua WhatsApp » kumtumia msimamizi.",
      "Andika tarehe ya matengenezo yanayofuata ya kila kifaa: dashibodi inaonyesha matengenezo yaliyochelewa au ndani ya siku 30.",
      "Ikiwa hakuna nakala iliyopakuliwa kwa zaidi ya siku 7, kikumbusho kinaonekana kwenye dashibodi. Weka nakala mahali pengine (WhatsApp, flash, barua pepe)." ] },
  ],
},
};
