# Génère le guide d'utilisation de Monganga (Word), puis PDF avec LibreOffice.
# Usage : python3 guide.py logo-APSA.png Guide-utilisation-Monganga.docx
import sys
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
LOGO, OUT = sys.argv[1], sys.argv[2]
V = RGBColor(0x0C, 0x7A, 0x4E); B = RGBColor(0x12, 0x2E, 0x5A); G = RGBColor(0x55, 0x55, 0x55); R = RGBColor(0xB3, 0x26, 0x1E)
d = Document(); s = d.sections[0]; s.left_margin = s.right_margin = Cm(2); s.top_margin = Cm(1.5)
st = d.styles["Normal"]; st.font.name = "Calibri"; st.font.size = Pt(11)
for n, c in (("Heading 1", B), ("Heading 2", V)):
    d.styles[n].font.name = "Calibri"; d.styles[n].font.color.rgb = c
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.add_run().add_picture(LOGO, width=Cm(7))
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Tél. et WhatsApp : +243 999 870 833  ·  contact@apsasante.com\nSites : apsasante.jacquesdunia2015.workers.dev  ·  apsasante.com\nAvenue Mulige n° 29, quartier Kasika, commune de Karisimbi, Goma (Nord-Kivu), RD Congo"); r.font.size = Pt(9); r.font.color.rgb = G
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = p.add_run("Monganga"); r.bold = True; r.font.size = Pt(26); r.font.color.rgb = V
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = p.add_run("Guide d'utilisation · aide à la consultation médicale"); r.font.size = Pt(15); r.font.color.rgb = B
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("PROTOTYPE non autorisé : Monganga ne remplace pas un médecin ni un infirmier. En cas d'urgence, allez tout de suite au centre de santé ou à l'hôpital le plus proche."); r.bold = True; r.font.color.rgb = R
S = [
 ("À quoi sert Monganga ?", ["Monganga (« médecin » en lingala) aide à savoir s'il faut consulter, où et quand, et propose des pistes de diagnostic, les examens utiles et leur lecture.",
   "Version patients : tri et orientation, pistes expliquées, examens suggérés, résumé à montrer au soignant. Jamais d'ordonnance sans médecin.",
   "Version soignants (infirmiers, médecins) : hypothèses, examens, traitement et posologie calculés, que le soignant accepte ou refuse ; filet de sécurité vert, jaune, rouge ; ordonnance et lettre de référence.",
   "Le contenu médical est provisoire : il doit être validé par le comité scientifique d'APSA avant toute utilisation réelle."]),
 ("Installer et ouvrir", ["1. Ouvrez l'adresse de Monganga dans Chrome, puis menu ⋮ > « Ajouter à l'écran d'accueil ».",
   "2. Choisissez votre langue en haut à droite : français, English, Kiswahili, Lingala (en partie). Tshiluba et kikongo arrivent bientôt.",
   "3. La première fois, choisissez un code secret de 4 à 8 chiffres : il chiffre vos dossiers sur le téléphone. Si vous l'oubliez, les dossiers sont perdus.",
   "4. Pour un simple essai, appuyez sur « Essayer sans enregistrer » : rien n'est gardé.",
   "5. Monganga se verrouille seule après 10 minutes sans activité. Elle marche sans internet, sauf la reconnaissance de la voix."]),
 ("Une consultation, pas à pas", ["1. Qui consulte : choisissez la personne ou créez-la (âge, sexe, poids, grossesse, maladies connues, allergies).",
   "2. Signes de danger : cochez ce qui est vrai maintenant. Si un signe est coché, Monganga affiche une alerte rouge : allez tout de suite au centre de santé ou à l'hôpital.",
   "3. Ce qui ne va pas : appuyez sur « Dire ce qui ne va pas » et parlez, ou touchez les images. Monganga vous relit ce qu'elle a compris : décochez ce qui est faux, puis confirmez.",
   "4. Où ça fait mal : touchez l'endroit sur la silhouette (face, dos, tête agrandie, ventre en 9 zones). Pour chaque endroit : type de douleur, force de 0 à 10, depuis quand, si elle va ailleurs, ce qui l'aggrave. Les couleurs montrent la force : jaune, orange, rouge.",
   "5. Questions : répondez Oui, Non ou Je ne sais pas. Le bouton 🔊 lit la question.",
   "6. Mesures : température, respiration (minuteur de 60 secondes), pouls, oxygène, tension, glycémie, poids, périmètre brachial de l'enfant, photos pour le soignant.",
   "7. Pistes et examens : niveau d'urgence de 1 à 5, pistes classées avec ce qui va pour et contre, et d'abord 3 examens au plus, les plus utiles et les moins chers.",
   "8. Résultats : entrez les résultats rapportés du laboratoire, même un seul. Monganga les compare aux valeurs normales, met à jour les pistes et dit ce qui reste incertain.",
   "9. Que faire : version patients, l'orientation et le résumé pour le soignant ; version soignants, la conduite à tenir et les documents.",
   "10. Terminez : la consultation est gardée dans le dossier, avec la date et l'heure de chaque action, et un contrôle est proposé 2 jours plus tard si besoin."]),
 ("Version soignants", ["Dans Réglages, choisissez « Version soignants » (réservée aux professionnels de santé) et remplissez votre nom, profession, numéro d'Ordre et structure.",
   "Retenez ou écartez chaque hypothèse (avec la raison) ; acceptez ou refusez chaque traitement : la dose est calculée selon le poids et l'âge.",
   "Lisez le filet de sécurité : une alerte rouge doit être cochée « lue » avant d'imprimer l'ordonnance. Notez la référence si un signe de danger est présent.",
   "Dans Réglages, ajoutez aussi l'adresse et le téléphone de la structure : ils s'impriment en haut de l'ordonnance."]),
 ("L'ordonnance (version soignants)", ["1. Acceptez les traitements proposés : l'ordonnance se remplit seule (nom générique, forme, posologie, voie, durée, quantité à délivrer).",
   "2. Modifiez ce qu'il faut, retirez un médicament ou ajoutez-en un à la main. Une ligne ajoutée à la main n'est pas vérifiée par Monganga.",
   "3. Lisez les alertes : allergie, grossesse, reins, interaction, quantité manquante. Les stupéfiants et psychotropes sont refusés.",
   "4. Appuyez sur « Signer l'ordonnance ». Monganga donne un numéro unique, la date et l'heure, et ajoute un code QR. Si vous modifiez après, il faut signer de nouveau.",
   "5. Imprimez ou enregistrez en PDF, puis signez et mettez le cachet sur la feuille."]),
 ("Demander une ordonnance à un médecin (version patients)", ["1. À la fin de la consultation, appuyez sur « Demander une ordonnance à un médecin ». Monganga prépare un code.",
   "2. Envoyez ce code à votre médecin par WhatsApp avec « Partager » ou « Copier le code ».",
   "3. Le médecin ouvre le code dans Monganga, version soignants, page « Téléconsultations ». Il valide en un clic, corrige, ou vous demande de venir.",
   "4. Il vous renvoie un code de réponse : collez-le dans Monganga et appuyez sur « Ouvrir la réponse ». L'ordonnance s'affiche avec une explication simple pour chaque médicament.",
   "5. Si quelqu'un a changé une dose dans le code, Monganga le refuse. En cas d'urgence, n'attendez pas : allez au centre de santé."]),
 ("Abonnement", ["Monganga est gratuite pendant 30 jours à partir du premier jour d'utilisation. Ensuite, un abonnement mensuel est nécessaire pour faire de nouvelles consultations. Vos dossiers restent toujours consultables, et le conseil d'urgence reste affiché.",
   "Prix proposés, à confirmer par APSA : Monganga Patient 1 $ par mois, Monganga Pro (soignants) 5 $ par mois. Un abonnement Pro ouvre aussi la version patients.",
   "1. Ouvrez « Abonnement » sur l'accueil et écrivez le nom du titulaire (votre nom ou celui de la structure).",
   "2. Envoyez le montant par Airtel Money au +243 999 870 833 (bouton « Copier le numéro »), avec votre nom comme motif.",
   "3. Appuyez sur « Envoyer la preuve sur WhatsApp » : le message est prêt, ajoutez la capture du paiement.",
   "4. APSA vous envoie un code d'activation qui commence par MG1. Collez-le dans « J'ai un code d'activation » puis appuyez sur « Activer ».",
   "Visa, M-Pesa, Orange Money, Mastercard, PayPal et MTN Mobile Money seront disponibles plus tard ; un communiqué informera les abonnés."]),
 ("Confidentialité", ["Les dossiers sont chiffrés sur le téléphone avec votre code secret. Rien n'est envoyé sur internet.",
   "Le résumé n'est partagé que si vous appuyez vous-même sur « Partager ». Vous pouvez tout effacer dans Réglages."]),
 ("Langues et voix", ["La voix marche bien en français, en anglais et en kiswahili, avec internet. En lingala, elle dépend du téléphone ; en tshiluba et en kikongo, utilisez les images et l'écrit pour l'instant.",
   "Les traductions sont provisoires et seront relues par des soignants de langue maternelle."]),
 ("Besoin d'aide ?", ["WhatsApp APSA : +243 999 870 833 · contact@apsasante.com"]),
]
for t, lignes in S:
    d.add_heading(t, level=2)
    for l in lignes: d.add_paragraph(l)
d.save(OUT)
