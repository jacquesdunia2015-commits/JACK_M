"""Fabrique l image de presentation (1024x500) et les captures de la fiche Google Play.
Usage : python3 qualicode-store/outils/visuels_play.py  (captures brutes dans boutique/visuels/brutes)."""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__)); REPO=os.path.abspath(os.path.join(HERE,"..",".."))
OUT=os.path.join(REPO,"qualicode-store","boutique","visuels"); BRUT=os.path.join(OUT,"brutes")
os.makedirs(OUT, exist_ok=True)
F="/usr/share/fonts/opentype/inter/"
def font(w,s): return ImageFont.truetype(F+("Inter-%s.otf"%w), s)
NAVY=(23,51,79); NAVY2=(36,82,124); WHITE=(255,255,255); GOLD=(244,183,64)
logo=Image.open(REPO+"/assets/logo/organisation.png").convert("RGBA")
icon=Image.open(REPO+"/assets/logo/qualicode-icon-1024.png").convert("RGBA")

def degrade(w,h):
    im=Image.new("RGB",(w,h),NAVY); d=ImageDraw.Draw(im)
    for y in range(h):
        t=y/h; c=tuple(int(NAVY[i]*(1-t)+NAVY2[i]*t) for i in range(3))
        d.line([(0,y),(w,y)],fill=c)
    return im

def carte_logo(h):
    # APSA logo on a white rounded card
    lw=int(logo.width*h/logo.height); L=logo.resize((lw,h),Image.LANCZOS)
    pad=int(h*0.12); card=Image.new("RGBA",(lw+2*pad,h+2*pad),(0,0,0,0))
    ImageDraw.Draw(card).rounded_rectangle([0,0,card.width-1,card.height-1],radius=pad*2,fill=WHITE)
    card.paste(L,(pad,pad),L); return card

def coins(im,r):
    m=Image.new("L",im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,im.width-1,im.height-1],radius=r,fill=255)
    o=im.convert("RGBA"); o.putalpha(m); return o

def ombre(base,im,xy,r=30,off=10):
    sh=Image.new("RGBA",(im.width+4*r,im.height+4*r),(0,0,0,0))
    ImageDraw.Draw(sh).rounded_rectangle([2*r,2*r,2*r+im.width,2*r+im.height],radius=r,fill=(0,0,0,110))
    sh=sh.filter(ImageFilter.GaussianBlur(r/1.5))
    base.paste(sh,(xy[0]-2*r,xy[1]-2*r+off),sh); base.paste(im,xy,im)

# --- Feature graphic 1024x500 ---
def feature(lang, titre, slogan, puces, nom):
    W,H=1024,500; im=degrade(W,H).convert("RGBA"); d=ImageDraw.Draw(im)
    ic=coins(icon.resize((170,170),Image.LANCZOS),38); ombre(im,ic,(60,95),r=14,off=6)
    d.text((255,98),"QualiCode",font=font("Bold",68),fill=WHITE)
    d.text((258,182),titre,font=font("Medium",27),fill=(205,222,240))
    d.text((60,300),slogan,font=font("SemiBold",30),fill=GOLD)
    y=350
    for p in puces:
        d.ellipse([62,y+11,72,y+21],fill=GOLD); d.text((86,y),p,font=font("Regular",24),fill=WHITE); y+=36
    c=carte_logo(70); im.paste(c,(W-c.width-36,H-c.height-30),c)
    im.convert("RGB").save(os.path.join(OUT,nom),"PNG")

feature("fr","Analyse qualitative de données","Codez vos entretiens, même hors ligne.",
        ["Codes, mémos, segments, matrices","Nuage de mots, carte conceptuelle, rapports"],"image-presentation-1024x500-FR.png")
feature("en","Qualitative data analysis","Code your interviews, even offline.",
        ["Codes, memos, segments, matrices","Word cloud, concept map, reports"],"feature-graphic-1024x500-EN.png")

# --- Phone screenshots 1080x1920 with caption ---
CAP={"fr":["Lisez et codez vos entretiens","Retrouvez tous les extraits codés","Voyez les thèmes qui reviennent","Repérez les mots les plus fréquents"],
     "en":["Read and code your interviews","Retrieve every coded segment","See which themes come up most","Spot the most frequent words"]}
FICH=["1-texte.png","2-segments.png","3-frequences.png","4-nuage.png"]
for lang in ("fr","en"):
    for i,(f,cap) in enumerate(zip(FICH,CAP[lang]),1):
        W,H=1080,1920; im=degrade(W,H).convert("RGBA"); d=ImageDraw.Draw(im)
        fnt=font("Bold",58); tw=d.textlength(cap,font=fnt)
        if tw>W-100: fnt=font("Bold",50); tw=d.textlength(cap,font=fnt)
        d.text(((W-tw)/2,95),cap,font=fnt,fill=WHITE)
        s=Image.open(os.path.join(BRUT,f)).convert("RGB")
        sh=1560; sw=int(s.width*sh/s.height); s=s.resize((sw,sh),Image.LANCZOS)
        s=coins(s,40); ombre(im,s,((W-sw)//2,250),r=28,off=12)
        im.convert("RGB").save(os.path.join(OUT,"capture-%d-%s.png"%(i,lang.upper())),"PNG")
print(sorted(os.listdir(OUT)))
