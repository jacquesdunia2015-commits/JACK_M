"""Verrouille les guides d'utilisation en PDF : ils s'ouvrent, se lisent et s'impriment
sans mot de passe, mais les lecteurs de PDF refusent de les modifier, d'y ajouter des notes
ou d'en copier le texte. Usage : python3 outils-guides/verrouiller-pdf.py fichier.pdf [...]
Les guides se refabriquent à partir de leurs sources (app/guide.js, kibo/guide-sources/)."""
import secrets
import sys

from pypdf import PdfReader, PdfWriter
from pypdf.constants import UserAccessPermissions as P

PERMIS = P.PRINT | P.PRINT_TO_REPRESENTATION | P.EXTRACT_TEXT_AND_GRAPHICS  # imprimer + lecteurs d'écran

for chemin in sys.argv[1:]:
    lecteur = PdfReader(chemin)
    if lecteur.is_encrypted:
        print("déjà verrouillé :", chemin)
        continue
    ecrivain = PdfWriter(clone_from=lecteur)
    ecrivain.encrypt(user_password="", owner_password=secrets.token_urlsafe(24),
                     permissions_flag=PERMIS, algorithm="AES-128")
    with open(chemin, "wb") as f:
        ecrivain.write(f)
    print("verrouillé :", chemin)
