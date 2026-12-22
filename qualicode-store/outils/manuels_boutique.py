#!/usr/bin/env python3
"""Fabrique les deux manuels PDF de la version Google Play de QualiCode (dossier boutique/docs/).

Mêmes textes que GUIDE_UTILISATION.md et MANUEL_DEBUTANT.md (racine du dépôt), avec quatre changements imposés par
les règles de Google Play : pas de prix, pas de moyen de paiement ni de contact pour acheter, pas d'explication
d'installation par le navigateur (l'application vient de Google Play), et la licence décrite de façon neutre.
En tête de chaque manuel : logo APSA, nom de l'application et coordonnées de l'association.

Usage (depuis qualicode-store/) : python3 outils/manuels_boutique.py
Il faut pandoc et LibreOffice (soffice), et python-docx. outils/preparer-web.mjs copie ensuite boutique/docs/
à la place de docs/ dans l'application Android."""
import re, subprocess, sys, tempfile
from pathlib import Path
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

ICI = Path(__file__).resolve().parent.parent
RACINE = ICI.parent
SORTIE = ICI / "boutique" / "docs"
LOGO = RACINE / "assets" / "logo" / "organisation.png"
CONTACTS = ["APSA · Actions pour la Promotion de la Santé en Afrique",
            "WhatsApp et téléphone : +250 789 437 134 · +243 999 870 833",
            "Site : apsasante.jacquesdunia2015.workers.dev"]

LICENCE_GUIDE = """## 18. Accès libre et licence 💳

- QualiCode est **gratuit pour tout le monde jusqu'au 31 décembre 2027**, avec toutes les fonctions. La barre du bas
  l'indique.
- Ensuite, un **essai gratuit complet de 5 jours** démarre ; après l'essai, une **clé de licence** est nécessaire pour
  continuer. Vos données ne sont jamais bloquées : « Exporter mes données » reste disponible.
- Les licences QualiCode sont vendues par APSA, hors de cette application. Si vous en avez une, ouvrez
  **💳 Abonnement**, collez la clé (elle commence par `QC2.`) et touchez **Activer**. L'activation fonctionne
  **hors ligne** et la barre du bas affiche votre formule et sa date de fin.

**Le code de votre appareil**

En haut de la fenêtre « 💳 Abonnement », QualiCode affiche un **code d'appareil** (par exemple `K7QP-3M2X`). Une
licence peut être **réservée à cet appareil** : personne d'autre ne peut l'utiliser. Si vous changez de téléphone, le
code change et la licence doit être refaite pour le nouveau code.

"""

LICENCE_MANUEL = """## Chapitre 14 — Accès libre et licence

1. Jusqu'au **31 décembre 2027**, QualiCode est gratuit pour tout le monde, avec toutes les fonctions.
2. Ensuite, un essai gratuit de 5 jours démarre, puis une **clé de licence** est nécessaire. Vos données ne sont jamais
   bloquées : « Exporter mes données » reste disponible.
3. Les licences sont vendues par APSA, hors de cette application. Si vous avez une clé (elle commence par `QC2.`),
   ouvrez « 💳 Abonnement », collez-la et touchez **Activer**. L'activation fonctionne **hors ligne**.

**Le code de votre appareil.** Dans « 💳 Abonnement », un code s'affiche en gros (par exemple `K7QP-3M2X`). Une
licence peut être réservée à cet appareil, donc inutilisable par quelqu'un d'autre. Si vous changez de téléphone, le
code change et la licence doit être refaite pour le nouveau code.

---

"""

OUVRIR_GUIDE = """## 2. Ouvrir l'application

Touchez l'icône **QualiCode** sur votre téléphone ou votre tablette. L'application est déjà installée : elle s'ouvre
en plein écran et **fonctionne sans internet**. Vos données restent sur l'appareil.

QualiCode existe aussi pour ordinateur (Windows, Mac, Linux) ; un projet passe d'un appareil à l'autre avec
💾 Enregistrer (.projx) puis 📂 Ouvrir (.projx).

"""

OUVRIR_MANUEL = """## Chapitre 2 — Ouvrir QualiCode

### 2.1 Ce qu'il vous faut

- Un téléphone ou une tablette Android avec QualiCode installé depuis Google Play. **Aucun internet nécessaire.**

### 2.2 Premier lancement

1. Touchez l'icône **QualiCode**.
2. L'application démarre avec un **projet exemple** et la barre du bas affiche « 🎁 Accès libre » jusqu'au
   31 décembre 2027.
3. Ensuite, un essai gratuit de 5 jours démarre, puis une **clé de licence** est nécessaire (voir chapitre 14). Vos
   données ne sont jamais bloquées : le bouton « Exporter mes données » reste toujours disponible.

"""

TELEPHONE_GUIDE = """## 19. Se repérer sur téléphone 📱

L'affichage s'adapte tout seul à l'écran : sur une tablette large, vous retrouvez les 4 volets de l'ordinateur.

**Se repérer sur petit écran**
- En bas de l'écran, cinq onglets : **📄 Documents · 🏷️ Codes · 📖 Texte · 🧲 Segments · ☰ Menu**. On ne voit qu'un
  volet à la fois, on passe de l'un à l'autre d'un seul appui.
- **☰ Menu** ouvre le ruban (Accueil, Importer, Analyse…) en bas de l'écran : **toutes** les fonctions y sont. On
  referme avec ✕ ou en tapant au-dessus.
- Quand vous touchez un document dans la liste, QualiCode bascule tout de suite sur le texte.

**Coder au doigt**
1. Appuyez longuement sur un mot du texte, puis faites glisser les poignées pour sélectionner tout le passage.
2. Le bouton **🏷️ Coder la sélection** apparaît en bas de l'écran : touchez-le.
3. La liste de vos codes s'ouvre en grand : touchez le code voulu. C'est fait.

> 💡 Le téléphone sert surtout à **relire et coder** ; pour la transcription et la rédaction, l'ordinateur reste plus
> confortable. Le même projet passe de l'un à l'autre avec 💾 Enregistrer (.projx) puis 📂 Ouvrir (.projx).

"""

TELEPHONE_MANUEL = """## Chapitre 13 bis — QualiCode sur votre téléphone 📱

**Les cinq onglets du bas** — 📄 Documents, 🏷️ Codes, 📖 Texte, 🧲 Segments et ☰ Menu. Un seul volet s'affiche à la
fois (l'écran est petit) ; le ☰ Menu donne accès à tout le reste (importer, analyser, exporter…).

**Coder avec le doigt** — appui long sur un mot → faites glisser pour sélectionner la phrase → touchez
**🏷️ Coder la sélection** → choisissez le code.

**Conseil pratique** : le téléphone est idéal pour **relire et coder** ; la transcription et la rédaction restent plus
confortables sur ordinateur. Transférez le projet dans les deux sens avec 💾 Enregistrer (.projx) et 📂 Ouvrir (.projx).

"""

def remplacer_section(md, titre_regex, nouveau):
    """Remplace la section dont le titre ## correspond, jusqu'au titre ## suivant."""
    m = re.search(r"^## " + titre_regex + r".*?$", md, re.M)
    if not m: sys.exit("Section introuvable : " + titre_regex)
    suite = re.search(r"^## ", md[m.end():], re.M)
    fin = m.end() + suite.start() if suite else len(md)
    return md[:m.start()] + nouveau + md[fin:]

def preparer(nom):
    md = (RACINE / nom).read_text(encoding="utf-8")
    if nom == "GUIDE_UTILISATION.md":
        md = remplacer_section(md, r"2\. Ouvrir l'application", OUVRIR_GUIDE)
        md = remplacer_section(md, r"18\. ", LICENCE_GUIDE)
        md = remplacer_section(md, r"19\. ", TELEPHONE_GUIDE)
        md = md.replace("Vos données restent **sur votre ordinateur**.", "Vos données restent **sur votre appareil**.")
    else:
        md = remplacer_section(md, r"Chapitre 2 — ", OUVRIR_MANUEL)
        md = remplacer_section(md, r"Chapitre 13 bis", TELEPHONE_MANUEL)
        md = remplacer_section(md, r"Chapitre 14 — ", LICENCE_MANUEL)
    md = md.replace("☰", "≡")                       # la police du PDF n'a pas le signe ☰
    interdits = [r"\$\s?\d", r"\d\s?\$", r"mobile money", r"PayPal", r"Stripe", r"Visa", r"Mastercard", r"crypto",
                 r"QC1", r"envoyez la preuve", r"Installer l'application", r"installateurs"]
    restes = [i for i in interdits if re.search(i, md, re.I) and not (i in (r"\$\s?\d", r"\d\s?\$") and "crédit" in md)]
    # Les 5 $ de crédit chez le fournisseur d'IA (clé de l'utilisateur) ne sont pas un paiement de QualiCode.
    lignes_prix = [l for l in md.splitlines() if re.search(r"\$\s?\d|\d\s?\$", l) and "crédit" not in l]
    if lignes_prix or [r for r in restes if r not in (r"\$\s?\d", r"\d\s?\$")]:
        sys.exit(f"{nom} : il reste des mentions interdites dans la version Play : {restes} {lignes_prix[:3]}")
    return md

def entete(docx_path, titre):
    d = Document(docx_path)
    corps = d.element.body
    premier = corps[0]
    def para(texte, taille, gras=False, couleur=None):
        p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_after = Pt(1)
        r = p.add_run(texte); r.font.size = Pt(taille); r.bold = gras
        if couleur: r.font.color.rgb = couleur
        premier.addprevious(p._p)
    pl = d.add_paragraph(); pl.alignment = WD_ALIGN_PARAGRAPH.CENTER; pl.add_run().add_picture(str(LOGO), width=Cm(7))
    premier.addprevious(pl._p)
    for c in CONTACTS: para(c, 9, couleur=RGBColor(0x55, 0x55, 0x55))
    para("QualiCode", 20, True, RGBColor(0x1F, 0x4E, 0x79))
    para(titre + " · version Android (Google Play)", 12, True, RGBColor(0x0B, 0x7A, 0x4B))
    for s in d.sections:
        s.left_margin = s.right_margin = Cm(2); s.top_margin = Cm(1.5); s.bottom_margin = Cm(1.5)
    d.save(docx_path)

def fabriquer(nom_md, nom_pdf, titre):
    SORTIE.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        t = Path(t); src = t / "texte.md"; docx = t / nom_pdf.replace(".pdf", ".docx")
        src.write_text(preparer(nom_md), encoding="utf-8")
        subprocess.run(["pandoc", str(src), "-f", "gfm", "-o", str(docx)], check=True)
        entete(docx, titre)
        subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", str(t), str(docx)],
                       check=True, capture_output=True)
        (SORTIE / nom_pdf).write_bytes((t / nom_pdf).read_bytes())
    print("prêt :", SORTIE / nom_pdf)

fabriquer("GUIDE_UTILISATION.md", "QualiCode_Guide_utilisation.pdf", "Guide d'utilisation")
fabriquer("MANUEL_DEBUTANT.md", "QualiCode_Manuel_debutant.pdf", "Manuel du débutant")
