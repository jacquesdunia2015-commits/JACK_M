import sys
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, ListFlowable, ListItem
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm
pdfmetrics.registerFont(TTFont('DV','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DVB','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
A='/mnt/project-files/idees-apps/appli-sport/app/'
V=colors.HexColor('#17803d')
n=ParagraphStyle('n',fontName='DV',fontSize=10.5,leading=15)
h1=ParagraphStyle('h1',fontName='DVB',fontSize=20,leading=24,textColor=V,spaceAfter=4)
h2=ParagraphStyle('h2',fontName='DVB',fontSize=13,leading=17,textColor=V,spaceBefore=10,spaceAfter=4)
pt=ParagraphStyle('pt',parent=n,fontSize=9,leading=12,textColor=colors.HexColor('#444444'))
def li(items): return ListFlowable([ListItem(Paragraph(t,n),leftIndent=12) for t in items],bulletType='bullet',start='•',leftIndent=12)
def make(out, enc):
    doc=SimpleDocTemplate(out,pagesize=A4,leftMargin=18*mm,rightMargin=18*mm,topMargin=14*mm,bottomMargin=14*mm,
        title="Guide d'utilisation Makasi",author='APSA',encrypt=enc)
    logo=Image(A+'logo-apsa.png',width=62*mm,height=62*mm*245/640)
    contacts=Paragraph('<link href="mailto:contact@apsasante.com" color="#17803d">contact@apsasante.com</link><br/><link href="https://www.apsasante.com" color="#17803d">www.apsasante.com</link>',pt)
    qr=Image(A+'qr-apsasante.png',width=24*mm,height=24*mm)
    head=Table([[ [logo,Spacer(1,2),contacts], qr ]],colWidths=[140*mm,30*mm])
    head.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('ALIGN',(1,0),(1,0),'RIGHT')]))
    s=[head,Spacer(1,6),Paragraph("Makasi, coach sportif : guide d'utilisation",h1),
       Paragraph("Makasi prépare votre programme sportif (maison ou salle), note vos séances, suit vos progrès et votre alimentation. Une application de l'association APSA, Actions pour la Promotion de la Santé en Afrique.",n),
       Paragraph('1. Installer',h2),
       li(["Android : ouvrez le lien de l'application dans Chrome, puis touchez « Installer l'application » (ou menu ⋮ puis « Installer »).",
           "iPhone : ouvrez le lien dans Safari, touchez Partager, puis « Sur l'écran d'accueil ».",
           "Ordinateur : dans Chrome ou Edge, cliquez sur l'icône d'installation dans la barre d'adresse."]),
       Paragraph('2. Commencer ici',h2),
       Paragraph("Touchez le gros bouton <b>Commencer ici</b>. Répondez à 5 questions : objectif, niveau, matériel, nombre de séances par semaine et durée, puis (facultatif) poids, taille, âge et sexe pour la nutrition. Lisez l'avertissement santé et touchez <b>Créer mon programme</b>.",n),
       Paragraph('3. Faire une séance',h2),
       li(["Onglet <b>Aujourd'hui</b> : touchez <b>Démarrer la séance</b>.",
           "Pour chaque série, notez les kilos et les répétitions puis touchez <b>✓</b>. Le minuteur de repos démarre tout seul (−15 s, +15 s ou Passer).",
           "<b>Remplacer</b> propose un autre exercice pour le même muscle avec votre matériel. <b>+ Série</b> ajoute une série, <b>Voir</b> montre la figure animée et les consignes.",
           "Touchez <b>Terminer la séance</b> : durée, kilos soulevés et nouveaux records s'affichent. Quand vous réussissez toutes vos répétitions, Makasi propose d'augmenter la charge la fois suivante."]),
       Paragraph('4. Suivre vos progrès',h2),
       li(["<b>Progrès</b> : volume par semaine, records personnels, mensurations (poids, tour de taille, tour de bras) et historique.",
           "<b>Carte de récupération</b> (onglet Aujourd'hui) : rouge = muscle en récupération, orange = presque prêt, vert = prêt."]),
       Paragraph('5. Nutrition (gratuite)',h2),
       Paragraph("Ajoutez vos repas d'un geste (fufu, chikwangue, riz, haricots, pondu, poisson, poulet…) ou un autre aliment. Makasi compte les calories, les protéines et les verres d'eau, avec un repère pour la journée. Les valeurs sont approximatives.",n),
       Paragraph('6. Coach',h2),
       Paragraph("Posez vos questions sur l'entraînement, la récupération ou l'alimentation, ou touchez une suggestion.",n),
       Paragraph('7. Essai gratuit et abonnement',h2),
       li(["14 jours d'essai gratuit, sans carte bancaire. Rien n'est prélevé automatiquement. Un rappel s'affiche 3 jours avant la fin.",
           "Après l'essai, le journal de séances, les exercices, la nutrition et les mensurations restent gratuits.",
           "Premium (programme qui s'adapte, coach, statistiques, carte de récupération) : le 1er mois est gratuit si vous enregistrez votre moyen de paiement sur la boutique. Un rappel arrive 3 jours avant le premier prélèvement. Prix de lancement réduit de moitié pour les abonnés des 6 premiers mois, gardé tant qu'ils restent abonnés. Résiliation en 2 clics, à tout moment."]),
       Paragraph('8. Vos données',h2),
       Paragraph("Vos séances et vos mesures restent sur votre téléphone. Le bouton ☰ puis « Aide et contact » permet de nous écrire.",n),
       Spacer(1,8),
       Paragraph("Makasi donne des conseils généraux de sport. Ce n'est pas un avis médical. Consultez un médecin avant de commencer si vous avez une maladie, une douleur, une grossesse, ou si vous n'avez pas fait de sport depuis longtemps.",pt),
       Paragraph("Exercices : base free-exercise-db (domaine public, The Unlicense). Figures et textes : APSA.",pt)]
    doc.build(s)
from reportlab.lib.pdfencrypt import StandardEncryption
enc=StandardEncryption('',ownerPassword='apsa-makasi-'+__import__('secrets').token_hex(8),canPrint=1,canModify=0,canCopy=0,canAnnotate=0)
make(sys.argv[1],enc)
