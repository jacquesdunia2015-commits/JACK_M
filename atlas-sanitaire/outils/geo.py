import json,sys
def decode(obj):
    sx,sy=obj['t']['scale'];tx,ty=obj['t']['translate']
    arcs=[]
    for a in obj['a']:
        x=y=0;pts=[]
        for dx,dy in a:
            x+=dx;y+=dy;pts.append((x*sx+tx,y*sy+ty))
        arcs.append(pts)
    out=[]
    for g in obj['g']:
        polys=[]
        for poly in g['m']:
            rings=[]
            for ring in poly:
                pts=[]
                for k,i in enumerate(ring):
                    p=arcs[i] if i>=0 else arcs[~i][::-1]
                    pts.extend(p if k==0 else p[1:])
                rings.append(pts)
            polys.append(rings)
        out.append(dict(n=g['n'],p=g.get('p'),polys=polys))
    return out
LON0,LAT1,K=12.0,5.6,1000/19.6
def proj(lon,lat): return ((lon-LON0)*K,(LAT1-lat)*K)
def path(polys,prec=1):
    s=[]
    for rings in polys:
        for r in rings:
            last=None;seg=[]
            for lon,lat in r:
                x,y=proj(lon,lat);q=(round(x,prec),round(y,prec))
                if q!=last: seg.append(q);last=q
            if len(seg)<3: continue
            f=lambda v:('%.*f'%(prec,v)).rstrip('0').rstrip('.')
            s.append('M'+'L'.join(f(a)+' '+f(b) for a,b in seg)+'Z')
    return ''.join(s)
def centroid(polys):
    # area-weighted centroid of largest polygon
    best=None
    for rings in polys:
        r=[proj(*p) for p in rings[0]];A=cx=cy=0
        for i in range(len(r)-1):
            x0,y0=r[i];x1,y1=r[i+1];c=x0*y1-x1*y0;A+=c;cx+=(x0+x1)*c;cy+=(y0+y1)*c
        if A==0: continue
        if best is None or abs(A)>abs(best[0]): best=(A,cx/(3*A),cy/(3*A))
    return round(best[1],1),round(best[2],1)
