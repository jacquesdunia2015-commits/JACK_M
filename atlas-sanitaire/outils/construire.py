# Refait atlas-sanitaire/index.html à partir de donnees.py et des contours de carte/COD.json.
# Usage : python3 atlas-sanitaire/outils/construire.py [chemin-version-autonome.html]
import json,re,sys,html
import os
ICI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,ICI)
from geo import *;import donnees as d
REPO=os.path.abspath(os.path.join(ICI,'..','..'))
g=json.load(open(REPO+'/carte/COD.json'))
P=decode(g['n'][0]);T=decode(g['n'][1])
assert [p['n'] for p in P]==d.PROV
prov=[]
for i,p in enumerate(P):
    terr=sorted([dict(n=t['n'],d=path(t['polys'],1)) for t in T if t['p']==i],key=lambda x:x['n'])
    OFF={'Kasaï-Central':(-40,40),'Kasaï-Oriental':(4,-30),'Lomami':(40,25),'Kinshasa (ville-province)':(-5,-12)}
    cx,cy=centroid(p['polys']);ox,oy=OFF.get(p['n'],(0,0))
    prov.append(dict(n=p['n'],ch=d.CHEF[p['n']],d=path(p['polys'],1),c=[round(cx+ox,1),round(cy+oy,1)],t=terr))
val={k:[v[d.ORD.index(n)] for n in d.PROV] for k,v in d.RAW.items()}
A=dict(prov=prov,ind=[dict(id=a,l=b,d=c,u=u,s=s,g=gr) for a,b,c,u,s,gr in d.IND],val=val,nat=d.NAT,notenat=d.NOTE_NAT,
  eb26=dict(p=d.EBOLA26,**d.EBOLA26_TOT),ebh=[list(e) for e in d.EBOLA_HIST],eb18=d.EBOLA_2018_AUSSI,
  chol=dict(top=d.CHOL_TOP,**d.CHOL),mpox=d.MPOX,src=dict(eds=d.SRC_EDS,don=d.SRC_DON,cdc=d.SRC_CDC,chol=d.SRC_CHOL,mpox=d.SRC_MPOX))
# en-tête et pied repris de la page verifier
v=open(REPO+'/verifier/index.html').read()
head=re.search(r'<header class="haut">.*?</header>',v,re.S).group(0)
logo=re.search(r'<svg class="logo".*?</svg>',re.search(r'<footer>.*?</footer>',v,re.S).group(0),re.S).group(0)
qr=open(ICI+'/qr.svg').read();qr=qr[qr.index('<svg'):].replace('width="116" height="116"','viewBox="0 0 116 116" role="img" aria-label="QR code du site www.apsasante.com"')
opts='<optgroup label="Épidémies"><option value="eb26" selected>Ebola 2026, épidémie en cours (cas confirmés)</option><option value="ebh">Ebola, épidémies passées (1976 à 2025)</option><option value="chol">Choléra 2026</option></optgroup>'
grp={}
for a,b,c,u,s,gr in d.IND: grp.setdefault(gr,[]).append((a,b))
for gr,l in grp.items(): opts+='<optgroup label="'+gr+' (EDS-RDC 2023-2024)">'+''.join('<option value="%s">%s</option>'%(a,html.escape(b)) for a,b in l)+'</optgroup>'
css=open(ICI+'/page.css').read();js=open(ICI+'/page.js').read()
TITRE='Atlas sanitaire de la RDC'
DESC='Carte interactive des maladies, des épidémies et des indicateurs de santé des 26 provinces de la République démocratique du Congo, avec la source et la date de chaque chiffre.'
def page(standalone):
    hd=head if not standalone else head.replace('href="/"','href="https://www.apsasante.com/" target="_blank" rel="noopener"').replace('<span class="lgslot" data-apsa-langue></span><span class="insslot" data-apsa-installer data-compact></span>','<a class="lgslot" href="https://www.apsasante.com/" target="_blank" rel="noopener">www.apsasante.com</a>')
    meta='' if standalone else ('<meta property="og:type" content="website"><meta property="og:site_name" content="APSA"><meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="https://www.apsasante.com/atlas-sanitaire/"><meta property="og:image" content="https://www.apsasante.com/logo-apsa-complet.png"><meta name="twitter:card" content="summary">\n<meta name="theme-color" content="#0B7A4B"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="icon" href="/icone-192.png"><link rel="canonical" href="https://www.apsasante.com/atlas-sanitaire/">\n<script src="/i18n/i18n.js"></script>'%(TITRE,DESC))
    site='https://www.apsasante.com/'
    retour='' if standalone else '<p><a href="/">Retour au site de l’APSA</a></p>'
    scripts='' if standalone else '<script src="/apsa-installer.js"></script>\n<script src="/visites/compteur.js" defer></script>'
    body=f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>{TITRE} · APSA</title>{'<meta name="claude:search" content="Carte interactive des 26 provinces de la République démocratique du Congo, colorée selon une maladie, une épidémie ou un indicateur de santé. On choisit un sujet, puis on touche une province pour zoomer sur ses territoires et voir ses chiffres et leurs sources. Aussi appelée cartographie sanitaire ou atlas épidémiologique.">' if standalone else ''}
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="{DESC}">
{meta}
<style>{css}</style>
</head>
<body>
{hd}
<main class="in">
<p class="sur">Cartographie sanitaire</p>
<h1>{TITRE}</h1>
<p class="intro">Maladies, épidémies et indicateurs de santé des 26 provinces de la République démocratique du Congo. Chaque chiffre vient d’une source publique officielle, indiquée avec sa date.</p>
<span class="essai">Version d’essai · données lues le 25 décembre 2026</span>

<div class="cmd"><label for="couche">Que voulez-vous voir sur la carte ?<select id="couche">{opts}</select></label></div>
<div class="zone">
<div><div class="carte" id="carte"><nav class="fil" id="fil" aria-label="Niveau affiché"></nav>
<svg id="m" viewBox="0 0 1000 985" role="group" aria-label="Carte des 26 provinces de la RDC"></svg>
<div class="bulle" id="bulle" hidden></div>
<p class="def" id="ct" style="font-weight:700;color:var(--ink);margin:0"></p>
<div class="leg" id="leg"></div><p class="def" id="cd"></p><p class="def" id="cs"></p></div></div>
<aside class="pan" id="pan" aria-live="polite"></aside>
</div>

<h2>Les 26 provinces</h2>
<p class="note" id="tt"></p>
<p><button type="button" class="tri" id="tri">Trier : du plus élevé au plus bas</button></p>
<div class="tabw"><table><thead><tr><th>Rang</th><th>Province</th><th>Chef-lieu</th><th style="text-align:end">Valeur</th></tr></thead><tbody id="tb"></tbody></table></div>

<h2>Jusqu’où va la carte</h2>
<p>Vous pouvez descendre de la RDC à la province, puis au territoire ou à la ville. Les données sanitaires, elles, ne descendent pas encore aussi bas.</p>
<div class="niv">
<div><b>Pays et provinces</b><span class="ok">Disponible</span><br>Indicateurs de l’EDS-RDC 2023-2024, Ebola, choléra et mpox.</div>
<div><b>Zones de santé</b><span class="ko">Prochaine étape</span><br>Les cas d’épidémie sont publiés par zone de santé. Il faut ajouter les contours des zones de santé à la carte.</div>
<div><b>Territoires et villes</b><span class="ko">Contours seulement</span><br>Ils sont sur la carte pour se repérer, mais aucune statistique sanitaire publique n’est publiée à ce niveau.</div>
<div><b>Communes, chefferies, groupements, villages</b><span class="ko">Pas de données publiques</span><br>Plus tard : les centres de santé et une estimation de la population pourront être placés sur la carte.</div>
</div>

<h2>Sources</h2>
<ol class="srcs">
<li><a href="{d.SRC_EDS['u']}" target="_blank" rel="noopener">{html.escape(d.SRC_EDS['t'])}</a></li>
<li><a href="{d.SRC_DON['u']}" target="_blank" rel="noopener">{html.escape(d.SRC_DON['t'])}</a></li>
<li><a href="{d.SRC_CDC['u']}" target="_blank" rel="noopener">{html.escape(d.SRC_CDC['t'])}</a></li>
<li><a href="{d.SRC_CHOL['u']}" target="_blank" rel="noopener">{html.escape(d.SRC_CHOL['t'])}</a></li>
<li><a href="{d.SRC_MPOX['u']}" target="_blank" rel="noopener">{html.escape(d.SRC_MPOX['t'])}</a></li>
<li>Contours des provinces et des territoires : geoBoundaries (licence CC BY 4.0).</li>
</ol>
<p class="note">Cette carte informe et sensibilise. Elle ne remplace pas les communiqués officiels du ministère de la Santé de la RDC. Une erreur ou une donnée plus récente ? Écrivez à <a href="mailto:contact@apsasante.com">contact@apsasante.com</a>.</p>
</main>

<footer><div class="in"><a class="lg" href="{site}" aria-label="APSA : ouvrir le site">{logo}</a>
<div><p>Actions pour la Promotion de la Santé en Afrique</p>
<p><a href="mailto:contact@apsasante.com">contact@apsasante.com</a></p>
<p><a href="{site}" target="_blank" rel="noopener">www.apsasante.com</a></p>{retour}</div>
<div class="qr">{qr}<span>Scannez pour ouvrir<br>www.apsasante.com</span></div></div></footer>
<script>window.ATLAS={json.dumps(A,ensure_ascii=False,separators=(',',':'))};</script>
<script>{js}</script>
{scripts}</body></html>'''
    return body
open(REPO+'/atlas-sanitaire/index.html','w').write(page(False))
if len(sys.argv)>1: open(sys.argv[1],'w').write(page(True))   # version autonome (aperçu hors du site)
print('atlas-sanitaire/index.html refait')
