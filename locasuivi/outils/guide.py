# Génère les guides d'utilisation de LocaSuivi (Word), puis PDF avec LibreOffice.
# Usage : python3 guide.py ../app/logo-apsa.png ../app/guide
import sys, os, subprocess
sys.path.insert(0, os.path.dirname(__file__))
from guides import GUIDE
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
LOGO, DOSSIER = sys.argv[1], sys.argv[2]
V = RGBColor(0x0B, 0x6B, 0x45); B = RGBColor(0x12, 0x2E, 0x5A); G = RGBColor(0x55, 0x55, 0x55)
CONTACT = {"fr": "Tél. et WhatsApp : +243 999 870 833  ·  contact@apsasante.com\nSites : apsasante.jacquesdunia2015.workers.dev  ·  apsasante.com\nAvenue Mulige n° 29, quartier Kasika, commune de Karisimbi, Goma (Nord-Kivu), RD Congo",
           "en": "Phone and WhatsApp: +243 999 870 833  ·  contact@apsasante.com\nWebsites: apsasante.jacquesdunia2015.workers.dev  ·  apsasante.com\nAvenue Mulige no. 29, Kasika, Karisimbi, Goma (North Kivu), DR Congo"}
for lg, g in GUIDE.items():
    d = Document(); s = d.sections[0]; s.left_margin = s.right_margin = Cm(2); s.top_margin = Cm(1.5)
    st = d.styles["Normal"]; st.font.name = "Calibri"; st.font.size = Pt(11)
    for n, c in (("Heading 1", B), ("Heading 2", V)): d.styles[n].font.name = "Calibri"; d.styles[n].font.color.rgb = c
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.add_run().add_picture(LOGO, width=Cm(7))
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(CONTACT.get(lg, CONTACT["fr"])); r.font.size = Pt(9); r.font.color.rgb = G
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = p.add_run("LocaSuivi"); r.bold = True; r.font.size = Pt(26); r.font.color.rgb = V
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = p.add_run(g["sousTitre"]); r.font.size = Pt(14); r.font.color.rgb = B
    for titre, lignes in g["sections"]:
        d.add_heading(titre, level=2)
        for l in lignes: d.add_paragraph(l, style="List Bullet")
    out = os.path.join(DOSSIER, f"Guide-LocaSuivi-{lg}.docx"); d.save(out)
    subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", DOSSIER, out], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
    print("ok", lg)
