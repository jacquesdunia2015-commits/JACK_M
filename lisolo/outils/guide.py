# Génère les guides d'utilisation de Lisolo (Word), français et anglais. Puis PDF avec LibreOffice.
# Usage : python3 guide.py logo-APSA.png dossier-sortie
import sys, os
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
LOGO, OUT = sys.argv[1], sys.argv[2]
V = RGBColor(0x0C, 0x7A, 0x4E); B = RGBColor(0x12, 0x2E, 0x5A); G = RGBColor(0x55, 0x55, 0x55); R = RGBColor(0xB3, 0x26, 0x1E)
TXT = {
"fr": dict(fichier="Guide-utilisation-Lisolo.docx",
 coords="Tél. et WhatsApp : +243 999 870 833  ·  contact@apsasante.com\nSites : apsasante.jacquesdunia2015.workers.dev  ·  apsasante.com\nAvenue Mulige n° 29, quartier Kasika, commune de Karisimbi, Goma (Nord-Kivu), RD Congo",
 sous="Guide d'utilisation · appels, messages et second numéro",
 alerte="Lisolo ne permet pas d'appeler les numéros d'urgence (police, ambulance, pompiers). Utilisez votre téléphone habituel.",
 S=[
 ("À quoi sert Lisolo ?", ["Lisolo (« conversation » en lingala) permet d'appeler et d'écrire par internet. Chaque compte reçoit un numéro Lisolo à 8 chiffres : donnez-le à vos proches pour qu'ils vous appellent.",
   "Les appels et les messages entre utilisateurs Lisolo sont gratuits avec l'abonnement : seule la connexion internet (wifi ou données) est utilisée.",
   "Bientôt : un second numéro de téléphone (États-Unis, Royaume-Uni, Canada…), les SMS et les appels vers tous les téléphones, payés avec votre solde. Ces fonctions s'ouvriront quand APSA aura branché un fournisseur télécom."]),
 ("Installer et créer son compte", ["1. Ouvrez l'adresse de Lisolo dans Chrome (Android, ordinateur) ou Safari (iPhone).",
   "2. Installez-la : Android, menu ⋮ > « Ajouter à l'écran d'accueil » ; iPhone, bouton Partager > « Sur l'écran d'accueil » ; ordinateur, icône d'installation dans la barre d'adresse.",
   "3. Appuyez sur « Créer un compte » : votre nom, votre adresse e-mail, un mot de passe de 8 caractères au moins. Votre numéro Lisolo s'affiche sur l'écran Clavier.",
   "4. Choisissez la langue en haut à droite (français ou English).",
   "5. Sur un autre téléphone ou un ordinateur, connectez-vous avec la même adresse e-mail : contacts, messages et solde sont gardés.",
   "6. Activez les notifications (Plus > Notifications) pour être averti d'un appel ou d'un message quand Lisolo est fermée."]),
 ("Appeler", ["1. Écran Clavier : tapez le numéro Lisolo à 8 chiffres de la personne. Son nom s'affiche si le numéro existe.",
   "2. Appuyez sur le bouton vert 📞. La première fois, autorisez le micro.",
   "3. Pendant l'appel : 🎤 Muet coupe votre micro, ✕ Raccrocher termine l'appel. La durée s'affiche.",
   "4. Si la personne ne répond pas en 45 secondes, l'appel s'arrête et elle voit un appel manqué.",
   "5. Vous pouvez aussi appeler depuis Contacts, Appels (bouton Rappeler) ou une conversation.",
   "Appels vers les téléphones ordinaires (quand ils seront ouverts) : tapez le numéro avec + et l'indicatif du pays (exemple : +243 …). Le prix par minute et votre solde s'affichent avant l'appel. Choisissez « Appeler avec » : votre second numéro (on peut vous rappeler) ou le numéro partagé APSA (il change à chaque appel, on ne peut pas vous rappeler dessus)."]),
 ("Recevoir un appel", ["L'écran d'appel s'ouvre avec le nom ou le numéro de la personne : appuyez sur 📞 Répondre ou ✕ Refuser.",
   "Si vous êtes connecté sur plusieurs appareils, ils sonnent tous ; quand vous répondez sur un, les autres s'arrêtent.",
   "Si Lisolo est fermée, une notification vous avertit (notifications activées). Touchez-la pour ouvrir l'appel."]),
 ("Messages", ["Écran Messages : écrivez un numéro Lisolo et appuyez sur « Écrire », ou ouvrez une conversation existante.",
   "Les messages arrivent en direct. Le chiffre rouge montre les messages non lus.",
   "SMS (quand ils seront ouverts) : depuis votre second numéro, vers un numéro +…, payés avec le solde."]),
 ("Contacts et blocage", ["Écran Contacts : ajoutez un nom et un numéro (Lisolo ou +…). ✎ pour modifier, 🗑 pour supprimer.",
   "🚫 Bloquer : la personne ne peut plus vous appeler ni vous écrire. ✅ pour débloquer.",
   "Plus > Aide et dépannage > Signaler un abus : envoyez à APSA le numéro et ce qui s'est passé."]),
 ("Abonnement", ["Lisolo est gratuite pendant 30 jours après la création du compte. Ensuite, un abonnement est nécessaire pour appeler et écrire. Vous recevez toujours les appels et les messages.",
   "Prix proposés, à confirmer par APSA : 2 $ par mois ou 20 $ par an.",
   "1. Plus > Abonnement : envoyez le montant par Airtel Money au +243 999 870 833 (bouton « Copier le numéro »), avec votre nom comme motif.",
   "2. Appuyez sur « Envoyer la preuve sur WhatsApp » : le message est prêt avec votre nom et votre numéro Lisolo ; ajoutez la capture du paiement.",
   "3. APSA active votre abonnement, ou vous envoie un code qui commence par LI1 : collez-le dans « J'ai un code d'activation » puis « Activer ».",
   "Visa, M-Pesa, Orange Money, Mastercard, PayPal et MTN Mobile Money seront disponibles plus tard ; un communiqué informera les abonnés."]),
 ("Solde, codes cadeaux et second numéro", ["Plus > Solde et recharge : votre solde en dollars, son historique et la façon de recharger (Airtel Money puis preuve sur WhatsApp). Le solde n'expire pas.",
   "Plus > Code cadeau : un code APSA peut ajouter du crédit ou des jours d'abonnement.",
   "Plus > Mes numéros : quand le second numéro sera ouvert, choisissez un pays, cherchez un numéro, puis « Choisir ». Le prix mensuel est pris sur le solde et renouvelé chaque mois. Si le solde manque, le numéro est mis en pause ; après 30 jours de pause, il est libéré.",
   "Certaines banques et applications refusent les numéros virtuels pour leurs codes de vérification.",
   "Plus > Vérifier mon numéro personnel : un code par SMS ou WhatsApp confirme votre vrai numéro ; il reste privé."]),
 ("Mon compte et mes appareils", ["Plus > Mon compte : changer votre nom ou votre mot de passe. L'adresse e-mail ne peut pas être changée.",
   "Plus > Mes appareils : voir où votre compte est ouvert et déconnecter un appareil perdu.",
   "Supprimer mon compte : le compte est fermé tout de suite ; vous pouvez le récupérer pendant 30 jours en vous reconnectant, ensuite il est effacé."]),
 ("Si ça ne marche pas", ["On ne m'entend pas ou l'appel coupe : vérifiez internet des deux côtés et l'autorisation du micro ; essayez les données mobiles au lieu d'un wifi d'entreprise.",
   "Je ne reçois pas les appels : gardez Lisolo ouverte, ou installez-la et activez les notifications.",
   "« Ce numéro Lisolo n'existe pas » : vérifiez les 8 chiffres avec la personne.",
   "Besoin d'aide : Plus > Aide et dépannage > WhatsApp APSA +243 999 870 833 · contact@apsasante.com"]),
 ]),
"en": dict(fichier="Lisolo-User-Guide.docx",
 coords="Phone and WhatsApp: +243 999 870 833  ·  contact@apsasante.com\nWebsites: apsasante.jacquesdunia2015.workers.dev  ·  apsasante.com\nAvenue Mulige No. 29, Kasika quarter, Karisimbi commune, Goma (North Kivu), DR Congo",
 sous="User guide · calls, messages and second number",
 alerte="Lisolo cannot call emergency numbers (police, ambulance, fire). Use your usual phone.",
 S=[
 ("What is Lisolo for?", ["Lisolo (“conversation” in Lingala) lets you call and message over the internet. Each account gets an 8-digit Lisolo number: give it to your contacts so they can call you.",
   "Calls and messages between Lisolo users are free with the subscription: only your internet connection (wifi or data) is used.",
   "Coming soon: a second phone number (United States, United Kingdom, Canada…), SMS and calls to any phone, paid from your balance. These features will open once APSA has connected a telecom provider."]),
 ("Install and create your account", ["1. Open the Lisolo address in Chrome (Android, computer) or Safari (iPhone).",
   "2. Install it: Android, menu ⋮ > “Add to Home screen”; iPhone, Share button > “Add to Home Screen”; computer, install icon in the address bar.",
   "3. Tap “Create an account”: your name, email address and a password of at least 8 characters. Your Lisolo number appears on the Keypad screen.",
   "4. Choose the language at the top right (Français or English).",
   "5. On another phone or a computer, sign in with the same email address: contacts, messages and balance are kept.",
   "6. Turn on notifications (More > Notifications) to be told about calls and messages when Lisolo is closed."]),
 ("Make a call", ["1. Keypad screen: type the person's 8-digit Lisolo number. Their name appears if the number exists.",
   "2. Tap the green 📞 button. The first time, allow the microphone.",
   "3. During the call: 🎤 Mute turns off your microphone, ✕ Hang up ends the call. The duration is shown.",
   "4. If the person does not answer within 45 seconds, the call stops and they see a missed call.",
   "5. You can also call from Contacts, Calls (Call back button) or a conversation.",
   "Calls to ordinary phones (once open): type the number with + and the country code (example: +243 …). The price per minute and your balance are shown before the call. Choose “Call with”: your second number (people can call you back) or the APSA shared number (it changes with each call; people cannot call you back on it)."]),
 ("Receive a call", ["The call screen opens with the person's name or number: tap 📞 Answer or ✕ Decline.",
   "If you are signed in on several devices, they all ring; when you answer on one, the others stop.",
   "If Lisolo is closed, a notification tells you (notifications on). Tap it to open the call."]),
 ("Messages", ["Messages screen: type a Lisolo number and tap “Write”, or open an existing conversation.",
   "Messages arrive live. The red number shows unread messages.",
   "SMS (once open): from your second number, to a + number, paid from your balance."]),
 ("Contacts and blocking", ["Contacts screen: add a name and a number (Lisolo or +…). ✎ to edit, 🗑 to delete.",
   "🚫 Block: the person can no longer call or message you. ✅ to unblock.",
   "More > Help and troubleshooting > Report abuse: send APSA the number and what happened."]),
 ("Subscription", ["Lisolo is free for 30 days after you create your account. After that, a subscription is needed to call and write. You still receive calls and messages.",
   "Proposed prices, to be confirmed by APSA: $2 per month or $20 per year.",
   "1. More > Subscription: send the amount by Airtel Money to +243 999 870 833 (“Copy the number” button), with your name as the reference.",
   "2. Tap “Send the proof on WhatsApp”: the message is ready with your name and Lisolo number; add the payment screenshot.",
   "3. APSA activates your subscription, or sends you a code starting with LI1: paste it in “I have an activation code” then “Activate”.",
   "Visa, M-Pesa, Orange Money, Mastercard, PayPal and MTN Mobile Money will be available later; subscribers will be informed by a notice."]),
 ("Balance, gift codes and second number", ["More > Balance and top-up: your balance in dollars, its history and how to top up (Airtel Money then proof on WhatsApp). The balance does not expire.",
   "More > Gift code: an APSA code can add credit or subscription days.",
   "More > My numbers: once the second number is open, choose a country, search for a number, then “Choose”. The monthly price is taken from your balance and renewed each month. If the balance is too low, the number is paused; after 30 days on pause, it is released.",
   "Some banks and apps refuse virtual numbers for their verification codes.",
   "More > Verify my personal number: a code by SMS or WhatsApp confirms your real number; it stays private."]),
 ("My account and devices", ["More > My account: change your name or password. The email address cannot be changed.",
   "More > My devices: see where your account is open and sign out a lost device.",
   "Delete my account: the account is closed right away; you can recover it for 30 days by signing in again, after that it is erased."]),
 ("If something doesn't work", ["The other person can't hear me or the call drops: check the internet on both sides and the microphone permission; try mobile data instead of a company wifi.",
   "I don't receive calls: keep Lisolo open, or install it and turn on notifications.",
   "“This Lisolo number does not exist”: check the 8 digits with the person.",
   "Need help: More > Help and troubleshooting > WhatsApp APSA +243 999 870 833 · contact@apsasante.com"]),
 ]),
}
import json
with open(os.path.join(OUT, "..", "guide-texte.js"), "w") as f:
    f.write("/* Lisolo : texte du guide d'utilisation, affiché dans l'application (écran Guide). Généré par outils/guide.py. */\nwindow.LISOLO_GUIDE = " + json.dumps({k: {"sous": v["sous"], "alerte": v["alerte"], "S": v["S"]} for k, v in TXT.items()}, ensure_ascii=False) + ";\n")
for lang, t in TXT.items():
    d = Document(); s = d.sections[0]; s.left_margin = s.right_margin = Cm(2); s.top_margin = Cm(1.5)
    st = d.styles["Normal"]; st.font.name = "Calibri"; st.font.size = Pt(11)
    for n, c in (("Heading 1", B), ("Heading 2", V)):
        d.styles[n].font.name = "Calibri"; d.styles[n].font.color.rgb = c
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.add_run().add_picture(LOGO, width=Cm(7))
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = p.add_run(t["coords"]); r.font.size = Pt(9); r.font.color.rgb = G
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = p.add_run("Lisolo"); r.bold = True; r.font.size = Pt(26); r.font.color.rgb = V
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = p.add_run(t["sous"]); r.font.size = Pt(15); r.font.color.rgb = B
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = p.add_run(t["alerte"]); r.bold = True; r.font.color.rgb = R
    for titre, lignes in t["S"]:
        d.add_heading(titre, level=2)
        for l in lignes: d.add_paragraph(l)
    d.save(os.path.join(OUT, t["fichier"]))
