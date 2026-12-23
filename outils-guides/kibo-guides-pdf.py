"""Fabrique les guides PDF de Kibo à partir des pages complètes de kibo/guide-sources/ :
retire les liens de navigation et les scripts, met l'en-tête APSA (logo, e-mail, site, nom de l'application),
puis convertit avec LibreOffice. Usage : python3 outils-guides/kibo-guides-pdf.py DOSSIER_DE_SORTIE
Ensuite : python3 outils-guides/verrouiller-pdf.py DOSSIER_DE_SORTIE/*.pdf, puis copier dans kibo/app/."""
import base64, glob, os, re, subprocess, sys, tempfile

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.abspath(sys.argv[1])
os.makedirs(SORTIE, exist_ok=True)
LOGO = base64.b64encode(open(os.path.join(RACINE, "kibo", "app", "logo-apsa.png"), "rb").read()).decode()
tmp = tempfile.mkdtemp()
noms = {}
for src in sorted(glob.glob(os.path.join(RACINE, "kibo", "guide-sources", "guide*.html"))):
    s = open(src, encoding="utf-8").read()
    pdf = re.search(r'<p class="back">.*?href="([^"]+\.pdf)"', s).group(1)
    app = re.search(r'<p class="app">(.*?)</p>', s).group(1)
    s = re.sub(r'<p class="back">.*?</p>', "", s, flags=re.S)
    s = re.sub(r'<nav class="(langs|toc)".*?</nav>', "", s, flags=re.S)
    s = re.sub(r'<script[^>]*>.*?</script>', "", s, flags=re.S)
    s = re.sub(r'<link rel="stylesheet"[^>]*>', "", s)
    entete = (f'<p align="center" style="text-align:center"><img src="data:image/png;base64,{LOGO}" width="200" height="77" alt="APSA"></p>'
              '<p align="center" style="text-align:center;font-size:10pt;margin:2pt 0">contact@apsasante.com<br>www.apsasante.com</p>'
              f'<p align="center" style="text-align:center;font-size:14pt;font-weight:bold;color:#0a3161;margin:4pt 0 10pt">{app}</p>')
    s = re.sub(r'<div class="apsa">.*?</div>', entete, s, count=1, flags=re.S)
    rtl = 'dir="rtl"' in s[:400]
    police = "'Noto Naskh Arabic','Noto Sans Arabic'" if rtl else "'Liberation Sans'"
    s = s.replace('font:17px/1.6 "Schibsted Grotesk",system-ui,sans-serif', f"font:11pt/1.45 {police},sans-serif")
    if rtl:  # LibreOffice : aligner à droite les textes arabes
        s = s.replace("</style>", "body,p,li,h1,h2,h3,div{text-align:right;direction:rtl}</style>", 1)
    s = s.replace('</style>', f"h1,h2,h3{{font-family:{police},sans-serif}}</style>", 1)
    base = os.path.splitext(os.path.basename(pdf))[0]
    open(os.path.join(tmp, base + ".html"), "w", encoding="utf-8").write(s)
subprocess.run(["soffice", "--headless", "--infilter=HTML (StarWriter)", "--convert-to", "pdf:writer_pdf_Export",
                "--outdir", SORTIE] + sorted(glob.glob(os.path.join(tmp, "*.html"))), check=True, capture_output=True)
print(len(glob.glob(os.path.join(SORTIE, "*.pdf"))), "PDF dans", SORTIE)
