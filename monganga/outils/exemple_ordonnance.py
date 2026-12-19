# Dessine un exemple d'ordonnance Monganga (cas fictif) en PDF, à partir des données produites par l'application.
# Usage : python3 exemple_ordonnance.py donnees.json logo.png sortie.pdf
import sys, json, datetime
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.units import cm
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
from reportlab.lib.utils import simpleSplit

D, LOGO, OUT = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
pdfmetrics.registerFont(TTFont("DV", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("DVB", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"))
VERT, BLEU, GRIS, ROUGE = HexColor("#0C7A4E"), HexColor("#122E5A"), HexColor("#555555"), HexColor("#B3261E")
W, H = A4; M = 1.8 * cm
c = canvas.Canvas(OUT, pagesize=A4); c.setTitle("Exemple d'ordonnance Monganga (cas fictif)")
sig = D["sig"]; t = datetime.datetime.fromisoformat(sig["t"].replace("Z", "+00:00")) + datetime.timedelta(hours=2)
quand = t.strftime("%d/%m/%Y à %H:%M:%S")

def texte(x, y, s, f="DV", taille=10, coul=None, larg=None, inter=1.3):
    c.setFont(f, taille); c.setFillColor(coul or HexColor("#111111"))
    lignes = simpleSplit(s, f, taille, larg) if larg else [s]
    for l in lignes: c.drawString(x, y, l); y -= taille * inter
    return y

# Filigranes
c.saveState(); c.translate(W / 2, H / 2); c.rotate(32)
c.setFillColor(Color(0.70, 0.15, 0.12, alpha=0.16)); c.setFont("DVB", 36); c.drawCentredString(0, 30, "EXEMPLE · NE PAS UTILISER")
c.setFont("DVB", 15); c.drawCentredString(0, -10, "Cas fictif · prototype Monganga non autorisé"); c.restoreState()

# En-tête : logo APSA + structure
y = H - M
c.drawImage(LOGO, M, y - 1.6 * cm, width=5.2 * cm, height=1.6 * cm, preserveAspectRatio=True, mask="auto")
x2 = M + 5.8 * cm
texte(x2, y - 0.45 * cm, sig["structure"], "DVB", 11.5, BLEU)
texte(x2, y - 0.95 * cm, "Avenue de l'Exemple n° 1, quartier Fictif, Goma", taille=9, coul=GRIS)
texte(x2, y - 1.35 * cm, "Tél. : +243 000 000 000", taille=9, coul=GRIS)
y -= 1.9 * cm; c.setStrokeColor(VERT); c.setLineWidth(2); c.line(M, y, W - M, y)

# Titre, numéro, date, QR
y -= 0.9 * cm
texte(M, y, "ORDONNANCE MÉDICALE", "DVB", 17, BLEU)
texte(M, y - 0.75 * cm, "N° " + sig["numero"], "DVB", 10.5)
texte(M, y - 1.25 * cm, "Date et heure : " + quand, taille=10)
noms = ", ".join(l["dci"] or l["nom"] for l in D["ordo"])
qr_txt = "\n".join(["ORDONNANCE MONGANGA (PROTOTYPE APSA)", "N° " + sig["numero"], "Date : " + quand, "Prescripteur : " + sig["nom"] + " · Ordre " + sig["ordre"],
                    "Patient : P.E. · " + D["age"], "Médicaments : " + noms, "Vérification en ligne : pas encore disponible", "EXEMPLE FICTIF"])
w = QrCodeWidget(qr_txt); w.barLevel = "M"; b = w.getBounds(); taille = 3.0 * cm
d = Drawing(taille, taille, transform=[taille / (b[2] - b[0]), 0, 0, taille / (b[3] - b[1]), 0, 0]); d.add(w)
renderPDF.draw(d, c, W - M - taille, y - taille + 1.0 * cm)

# Cadres prescripteur et patient
y -= 2.5 * cm; hc = 2.6 * cm; lc = (W - 2 * M - 0.5 * cm) / 2
c.setStrokeColor(HexColor("#CCCCCC")); c.setLineWidth(0.8)
c.roundRect(M, y - hc, lc, hc, 6); c.roundRect(M + lc + 0.5 * cm, y - hc, lc, hc, 6)
yy = texte(M + 0.3 * cm, y - 0.5 * cm, "Prescripteur", "DVB", 10, VERT)
yy = texte(M + 0.3 * cm, yy - 2, sig["nom"], taille=9.5)
yy = texte(M + 0.3 * cm, yy, "Qualité : " + sig["profession"], taille=9.5)
texte(M + 0.3 * cm, yy, "N° d'inscription à l'Ordre : " + sig["ordre"], taille=9.5)
xp = M + lc + 0.8 * cm
yy = texte(xp, y - 0.5 * cm, "Patient", "DVB", 10, VERT)
yy = texte(xp, yy - 2, "Patient Exemple", taille=9.5)
yy = texte(xp, yy, "Homme · " + D["age"] + " · Poids : 65 kg", taille=9.5)
texte(xp, yy, "Allergies : aucune connue", taille=9.5)

# Médicaments
y -= hc + 0.8 * cm; larg = W - 2 * M - 0.8 * cm
for i, l in enumerate(D["ordo"], 1):
    texte(M, y, f"{i}.", "DVB", 11)
    y = texte(M + 0.6 * cm, y, (l["dci"] or l["nom"]).upper() + (", " + l["forme"] if l["forme"] else ""), "DVB", 11, larg=larg)
    for lab, val in (("Posologie", l["poso"]), ("Voie", l["voie"]), ("Durée du traitement", l["duree"]), ("Quantité à délivrer", l["qte"])):
        if val: y = texte(M + 0.6 * cm, y - 1, lab + " : " + val, "DVB" if lab == "Quantité à délivrer" else "DV", 9.8, larg=larg)
    y -= 0.35 * cm

# Fin d'ordonnance et zone barrée
n = len(D["ordo"]); en_lettres = {1: "un", 2: "deux", 3: "trois", 4: "quatre", 5: "cinq"}.get(n, str(n))
y = texte(M, y - 0.1 * cm, f"Fin de l'ordonnance : {n} ({en_lettres}) médicament{'s' if n > 1 else ''}. Aucune ligne ne peut être ajoutée en dessous.", taille=9.5, coul=GRIS)
hz = 2.2 * cm; y -= 0.2 * cm
c.setStrokeColor(HexColor("#999999")); c.rect(M, y - hz, W - 2 * M, hz)
p = c.beginPath(); xx = M
c.saveState(); pth = c.beginPath(); pth.rect(M, y - hz, W - 2 * M, hz); c.clipPath(pth, stroke=0)
c.setStrokeColor(HexColor("#BBBBBB")); c.setLineWidth(0.6)
while xx < W - M + hz: c.line(xx, y - hz, xx - hz, y); xx += 0.35 * cm
c.restoreState()
y -= hz + 0.8 * cm

# Signature et cachet
texte(M, y, "Signé électroniquement le " + quand, taille=9.5)
c.setDash(3, 3); c.setStrokeColor(HexColor("#888888")); c.roundRect(W - M - 7 * cm, y - 3.2 * cm, 7 * cm, 3.6 * cm, 6); c.setDash()
texte(W - M - 5.9 * cm, y - 3 * cm, "Signature et cachet du prescripteur", taille=8, coul=GRIS)

# Pied de page
yb = M + 1.2 * cm
yb = texte(M, yb, "Le code QR reprend le numéro, la date, le prescripteur et les médicaments. La vérification en ligne de l'ordonnance n'existe pas encore dans ce prototype.", taille=7.5, coul=GRIS, larg=W - 2 * M)
texte(M, yb, "Ordonnance préparée avec Monganga (APSA), prototype non autorisé. Doses tirées d'une table provisoire, à valider par le comité scientifique APSA. Structure, prescripteur et patient fictifs.", taille=7.5, coul=ROUGE, larg=W - 2 * M)
c.showPage(); c.save(); print("ok", OUT)
