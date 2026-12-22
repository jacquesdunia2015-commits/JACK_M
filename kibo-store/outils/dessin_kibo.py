# Dessine l'icône Kibo (mêmes formes que kibo/app/icons/icon.svg) à n'importe quelle taille.
import sys
from PIL import Image, ImageDraw

FOND = (20, 18, 16, 255)

def formes(d, s, ox, oy):
    P = lambda x, y: (ox + x * s, oy + y * s)
    d.polygon([P(20, 440), P(170, 228), P(312, 440)], fill=(125, 34, 19, 255))
    d.polygon([P(60, 440), P(256, 150), P(452, 440)], fill=(200, 55, 30, 255))
    w = int(24 * s)
    pts = [P(122, 392), P(196, 322), P(240, 352), P(322, 250)]
    d.line(pts, fill="white", width=w, joint="curve")
    for a, b in [((322, 250), (290, 252)), ((322, 250), (320, 282))]:
        d.line([P(*a), P(*b)], fill="white", width=w)
    for x, y in pts + [P(290, 252), P(320, 282)]:
        r = w / 2; d.ellipse([x - r, y - r, x + r, y + r], fill="white")
    cx, cy = P(256, 104)
    r = 50 * s; d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 207, 102, 255))
    r = 31 * s; d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(185, 150, 76, 255), width=int(8 * s))

def icone(taille, fond=True, echelle=1.0):
    k = 4; T = taille * k
    im = Image.new("RGBA", (T, T), FOND if fond else (0, 0, 0, 0))
    s = T / 512 * echelle
    off = (T - 512 * s) / 2
    formes(ImageDraw.Draw(im), s, off, off)
    return im.resize((taille, taille), Image.LANCZOS)

if __name__ == "__main__":
    out = sys.argv[1]
    icone(1024).save(f"{out}/icon-only.png")
    icone(1024, fond=False, echelle=0.62).save(f"{out}/icon-foreground.png")
    Image.new("RGBA", (1024, 1024), FOND).save(f"{out}/icon-background.png")
    sp = Image.new("RGBA", (2732, 2732), FOND)
    ic = icone(800, fond=False)
    sp.alpha_composite(ic, ((2732 - 800) // 2, (2732 - 800) // 2))
    sp.save(f"{out}/splash.png"); sp.save(f"{out}/splash-dark.png")
