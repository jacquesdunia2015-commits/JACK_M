#!/usr/bin/env python3
"""Redessine les icônes et écrans de démarrage Android de QualiCode à partir des logos du dépôt.
Usage (depuis qualicode-store/) : python3 outils/dessin_qualicode.py
Sources : ../assets/logo/qualicode-icon-1024.png (icône) et qualicode-icon-maskable-512.png (icône adaptative)."""
from pathlib import Path
from PIL import Image, ImageDraw

ICI = Path(__file__).resolve().parent.parent
LOGO = ICI.parent / "assets" / "logo"
ICONE = Image.open(LOGO / "qualicode-icon-1024.png").convert("RGBA")
MASQ = Image.open(LOGO / "qualicode-icon-maskable-512.png").convert("RGBA")
FOND = MASQ.getpixel((4, 4))[:3]                 # couleur du fond de l'icône adaptative
RES = ICI / "android" / "app" / "src" / "main" / "res"

def rond(img):
    m = Image.new("L", img.size, 0); ImageDraw.Draw(m).ellipse((0, 0, img.size[0] - 1, img.size[1] - 1), fill=255)
    out = Image.new("RGBA", img.size, (0, 0, 0, 0)); out.paste(img, (0, 0), m); return out

def ecran(w, h, nuit):
    fond = (17, 24, 31, 255) if nuit else (255, 255, 255, 255)
    img = Image.new("RGBA", (w, h), fond)
    c = int(min(w, h) * 0.34); ic = ICONE.resize((c, c), Image.LANCZOS)
    img.paste(ic, ((w - c) // 2, (h - c) // 2), ic); return img

n = 0
for p in RES.glob("mipmap-*/*.png"):
    s = Image.open(p).size[0]
    if p.name == "ic_launcher.png": img = ICONE.resize((s, s), Image.LANCZOS)
    elif p.name == "ic_launcher_round.png": img = rond(ICONE.resize((s, s), Image.LANCZOS))
    elif p.name == "ic_launcher_foreground.png": img = MASQ.resize((s, s), Image.LANCZOS)
    elif p.name == "ic_launcher_background.png": img = Image.new("RGBA", (s, s), FOND + (255,))
    else: continue
    img.save(p); n += 1
for p in RES.glob("drawable*/splash.png"):
    w, h = Image.open(p).size
    ecran(w, h, "night" in p.parent.name).save(p); n += 1
A = ICI / "assets"
ICONE.save(A / "icon-only.png"); MASQ.resize((1024, 1024), Image.LANCZOS).save(A / "icon-foreground.png")
Image.new("RGBA", (1024, 1024), FOND + (255,)).save(A / "icon-background.png")
ecran(2732, 2732, False).save(A / "splash.png"); ecran(2732, 2732, True).save(A / "splash-dark.png")
(RES / "values" / "ic_launcher_background.xml").write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#%02X%02X%02X</color>\n</resources>\n' % FOND, encoding="utf-8")
print(f"{n} images Android redessinées ; fond de l'icône #{FOND[0]:02X}{FOND[1]:02X}{FOND[2]:02X}")
