import sys
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
LOGO, OUT = sys.argv[1], sys.argv[2]
V = RGBColor(0x0C,0x7A,0x4E); B = RGBColor(0x12,0x2E,0x5A); G = RGBColor(0x55,0x55,0x55)
d = Document(); s = d.sections[0]; s.left_margin = s.right_margin = Cm(2); s.top_margin = Cm(1.5)
st = d.styles["Normal"]; st.font.name = "Calibri"; st.element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri"); st.font.size = Pt(11)
for n, c in (("Heading 1", B), ("Heading 2", V)):
    h = d.styles[n]; h.font.name = "Calibri"; h.font.color.rgb = c
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.add_run().add_picture(LOGO, width=Cm(7))
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Tél. et WhatsApp : +243 999 870 833  ·  contact@apsasante.com\nSites : apsasante.jacquesdunia2015.workers.dev  ·  apsasante.com\nAvenue Mulige n° 29, quartier Kasika, commune de Karisimbi, Goma (Nord-Kivu), RDC"); r.font.size = Pt(9); r.font.color.rgb = G
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Boyekoli"); r.bold = True; r.font.size = Pt(26); r.font.color.rgb = V
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Guide d'utilisation"); r.font.size = Pt(16); r.font.color.rgb = B
S = [
 ("À quoi sert Boyekoli ?", ["Boyekoli aide les élèves de la 6e primaire et de la 4e année des humanités (ancienne 6e secondaire) à réviser : leçons alignées sur les programmes officiels de la RDC, exercices corrigés, examens blancs de l'ENAFEP et de l'Examen d'État, cours d'enseignants vérifiés par APSA et cours en direct.", "Les 12 leçons actuelles sont provisoires : écrites par APSA, elles attendent la validation d'enseignants de carrière."]),
 ("Installer l'application", ["1. Ouvre l'adresse de Boyekoli dans Chrome.", "2. Menu ⋮ puis « Ajouter à l'écran d'accueil ».", "3. Les leçons déjà ouvertes restent disponibles sans internet."]),
 ("Élève", ["1. Appuie sur « Je suis élève », écris ton nom, ton numéro, ta classe, ton option et un code secret de 4 à 6 chiffres. Tu as 7 jours d'essai gratuit de la formule Plus.", "2. Ouvre « Mon programme de la semaine » et lis la leçon : À retenir, explication pas à pas, exemples résolus.", "3. Réponds aux 10 questions, appuie sur « Valider » : les bonnes réponses s'affichent en vert.", "4. Dans « Examens blancs », passe un examen chronométré de 20 questions.", "5. Imprime ta fiche de résultat : elle porte la date, l'heure et un code de vérification."]),
 ("Parent", ["1. Appuie sur « Je suis parent » et crée ton compte avec ton numéro.", "2. Inscris chaque enfant : il reçoit un code de connexion qui commence par E-. Il se connecte avec ce code et son code secret, sans adresse e-mail.", "3. Appuie sur « Payer l'abonnement », choisis la formule, envoie le montant par Airtel Money au +243 999 870 833 (APSA), écris la référence et envoie la preuve par WhatsApp.", "Les autres moyens de paiement (Visa, M-Pesa, Orange Money, Mastercard, PayPal, MTN Mobile Money et autres) seront disponibles ultérieurement. Un communiqué sera adressé aux abonnés.", "4. APSA te répond avec un code d'activation : colle-le et appuie sur « Activer ».", "5. Suis les notes de chaque enfant et partage son rapport de la semaine sur WhatsApp."]),
 ("Enseignant", ["1. Appuie sur « Je suis enseignant » : matières, classes, ville, diplômes, langues et tarifs.", "2. APSA vérifie ton profil : pièce d'identité, diplômes, test écrit et leçon de démonstration de 10 minutes.", "3. « Nouveau cours » : titre, classe, matière, chapitre du programme, fichiers (PDF, Word, PowerPoint, audio, vidéo) et questions. Les fichiers partent par petites parties : si la connexion coupe, l'envoi reprend. APSA valide, puis les élèves abonnés lisent, écoutent et regardent ton cours sur leur téléphone.", "4. Cours en direct : programme la date, l'heure et la classe. Le jour venu, ouvre ta salle et appuie sur « Démarrer le cours en direct ». Choisis « Vidéo légère » si la connexion est faible. Tu peux montrer ton écran, donner la parole à un élève qui lève la main et enregistrer le cours pour les absents.", "5. Ton abonnement d'enseignant est retenu sur tes gains, jamais payé d'avance."]),
 ("Administrateur APSA", ["1. Sur l'accueil, appuie sur « Espace administrateur ».", "2. La première fois, crée le compte administrateur : ton nom, un identifiant et un mot de passe que tu choisis toi-même (au moins 8 caractères).", "3. Ensuite, entre avec cet identifiant et ce mot de passe. Dans « Administrateurs », ajoute d'autres administrateurs avec un mot de passe provisoire : ils choisiront le leur à la première connexion.", "4. Dans « Paiements », vérifie chaque paiement dans ton relevé Airtel Money, puis appuie sur « Paiement vérifié : activer » : l'abonnement s'ouvre tout de suite. Les codes d'activation restent possibles pour les paiements reçus par WhatsApp.", "5. Dans « Enseignants » et « Cours », vérifie les profils et valide les cours avant qu'ils soient visibles par les élèves."]),
 ("Cours en direct (élève)", ["1. Le cours en direct fait partie de l'accompagnement en direct (formule Plus, et pendant l'essai gratuit).", "2. Ouvre « En direct », entre dans la salle à l'heure du cours et appuie sur « Rejoindre le cours ».", "3. Avec une petite connexion, coche « Son seulement » : tu entends l'enseignant en consommant peu de données.", "4. Écris tes questions, ou lève la main : quand l'enseignant te donne la parole, appuie sur « Parler »."]),
 ("Formules et tarifs (propositions APSA)", ["Découverte : gratuite et limitée.", "Essentiel : 7 000 FC par mois (tous les cours). Plus : 16 000 FC par mois (Essentiel + accompagnement en direct). Réductions : 3 mois −10 %, 6 mois −20 %, 12 mois −30 %. 2e enfant et suivants : −30 %.", "Pack ENAFEP : 15 000 FC pour 3 mois. Pack Examen d'État : 23 000 FC pour 3 mois. Année complète Examen d'État : 50 000 FC.", "Enseignant Publieur : 5 000 FC par mois, Enseignant Accompagnateur : 11 000 FC par mois, retenus sur les gains."]),
 ("Bon à savoir", ["Ton compte, tes résultats et les cours sont gardés sur le serveur Boyekoli : tu les retrouves sur n'importe quel téléphone, avec ton numéro (ou le code E-… de l'enfant) et ton code secret.", "Besoin d'aide ? WhatsApp APSA : +243 999 870 833."]),
]
for t, lignes in S:
    d.add_heading(t, level=2)
    for l in lignes: d.add_paragraph(l)
d.save(OUT)
