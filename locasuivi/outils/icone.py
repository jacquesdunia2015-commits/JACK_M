import sys
from PIL import Image, ImageDraw
emb = Image.open(sys.argv[1]).convert("RGBA")
def icone(n, out):
    S = 4*n; im = Image.new("RGBA", (S, S), (0,0,0,0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0,0,S-1,S-1], radius=int(S*.22), fill=(11,107,69,255))
    # maison blanche
    cx = S/2; top = S*.17; base = S*.80; w = S*.62
    d.polygon([(cx, top), (cx+w/2+S*.06, S*.44), (cx-w/2-S*.06, S*.44)], fill="white")
    d.rectangle([cx-w/2, S*.42, cx+w/2, base], fill="white")
    # emblème APSA dans la maison
    e = emb.resize((int(S*.40), int(S*.40)), Image.LANCZOS)
    im.alpha_composite(e, (int(cx - e.width/2), int(S*.43)))
    # coche verte « payé »
    im = im.resize((n, n), Image.LANCZOS); im.save(out)
for n in (192, 512): icone(n, f"{sys.argv[2]}/icone-{n}.png")
print("ok")
