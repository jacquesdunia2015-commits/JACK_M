#!/usr/bin/env python3
"""Génère js/data-territoires.js : provinces, territoires et villes de la RDC,
localités (villages, quartiers) et points des langues.

Sources (téléchargées à part, jamais modifiées) :
  - geoBoundaries gbOpen, RDC (COD), niveaux ADM1 (26 provinces) et ADM2
    (145 territoires et 44 villes), via le paquet DuckDB museado/geoboundaries-duckdb.
    Runfola D. et al. (2020), PLoS ONE 15(4): e0231866. Licence CC BY 4.0.
  - GeoNames (lieux habités de la RDC), via museado/geonames-data. Licence CC BY 4.0.
  - Glottolog CLDF (languages.csv) : position de référence de chaque langue.
    Hammarström, Forkel, Haspelmath, Bank. Licence CC BY 4.0.

Usage : python3 outils/generer-geo.py COD.duckdb CD.sqlite languages.csv
La projection est celle de l'application : x = (lon - 12) * 30, y = (5.6 - lat) * 30.
"""
import csv, json, math, sqlite3, sys
import duckdb
from shapely.geometry import Polygon, MultiPolygon, Point
from shapely.prepared import prep

LON0, LAT0, ECH = 12, 5.6, 30

PROV = {'Central Kasai': 'kasai-central', 'Haut-Katanga': 'haut-katanga', 'Haut-Lomami': 'haut-lomami', 'Ituri': 'ituri',
        'Kasai': 'kasai', 'Kasai-Oriental': 'kasai-oriental', 'Kinshasa': 'kinshasa', 'Kongo-Central': 'kongo-central',
        'Kwango': 'kwango', 'Kwilu': 'kwilu', 'Lomami': 'lomami', 'Lower Uele': 'bas-uele', 'Lualaba': 'lualaba',
        'Mai-Ndombe': 'mai-ndombe', 'Maniema': 'maniema', 'Mongala': 'mongala', 'Nord-Ubangi': 'nord-ubangi',
        'North Kivu': 'nord-kivu', 'Sankuru': 'sankuru', 'South Kivu': 'sud-kivu', 'Sud-Ubangi': 'sud-ubangi',
        'Tanganyika': 'tanganyika', 'Tshopo': 'tshopo', 'Tshuapa': 'tshuapa', 'Upper Uele': 'haut-uele', 'Équateur': 'equateur'}
# Unités de niveau 2 qui sont des villes (les autres sont les 145 territoires).
VILLES = set("""Kinshasa Matadi Boma Bangu Inkisi Kikwit Bandundu Dibaya-Lubwe Mangai Nioki Mbandaka Zongo Gbadolite Kisangani
Yangambi Dingila Isiro Aba Bunia Ariwara Ingbokolo Mongwalu Beni Butembo Goma Bukavu Baraka Kamituga Kindu Kalima Namoya
Lubumbashi Likasi Kolwezi Kasaji Kaoze Mwene-Ditu Bena-Dibele Tshumbe Mbuji-Mayi Lukalaba Kananga Tshimbulu Tshikapa""".split())
RENOMMER = {'Oïcha': ('Beni (territoire)', 'Le chef-lieu du territoire de Beni est Oïcha.')}


def slug(s):
    import unicodedata
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
    return ''.join(c if c.isalnum() else '-' for c in s).strip('-').replace('--', '-')


def geom(coords):
    polys = []
    for poly in coords:
        rings = [[(p[0], p[1]) for p in r] for r in poly if len(r) >= 4]
        if rings:
            polys.append(Polygon(rings[0], rings[1:]))
    g = MultiPolygon(polys) if len(polys) > 1 else polys[0]
    return g if g.is_valid else g.buffer(0)


def chemin(g):
    """Chemin SVG compact (dixièmes d'unité, déplacements relatifs)."""
    out = []
    polys = list(g.geoms) if hasattr(g, 'geoms') else [g]
    for p in polys:
        for ring in [p.exterior] + list(p.interiors):
            pts = [(round((x - LON0) * ECH * 10), round((LAT0 - y) * ECH * 10)) for x, y in ring.coords]
            ded = [pts[0]] + [q for i, q in enumerate(pts[1:]) if q != pts[i]]
            if len(ded) < 4:
                continue
            s = 'M%s %s' % (ded[0][0] / 10, ded[0][1] / 10)
            parts = []
            for a, b in zip(ded, ded[1:]):
                parts.append('%g %g' % ((b[0] - a[0]) / 10, (b[1] - a[1]) / 10))
            out.append(s + 'l' + ' '.join(parts) + 'z')
    return ''.join(out).replace(' -', '-')


def boite(g):
    x0, y0, x1, y1 = g.bounds
    return [round((x0 - LON0) * ECH, 1), round((LAT0 - y1) * ECH, 1), round((x1 - LON0) * ECH, 1), round((LAT0 - y0) * ECH, 1)]


def echantillon(points, n):
    """Garde d'abord les lieux peuplés, puis répartit les autres sur tout le territoire."""
    pts = sorted(points, key=lambda p: (p[4] != 'PPLX', -p[3], p[0]))
    choix = [p for p in pts if p[3] > 0 or p[4] == 'PPLX'][:n]
    reste = [p for p in pts if p not in choix]
    while len(choix) < n and reste:
        if not choix:
            choix.append(reste.pop(0)); continue
        i = max(range(len(reste)), key=lambda k: min((reste[k][1] - c[1]) ** 2 + (reste[k][2] - c[2]) ** 2 for c in choix))
        choix.append(reste.pop(i))
    return choix


def main(cod, cdsql, langcsv, sortie):
    con = duckdb.connect(cod, read_only=True)
    rows = con.sql('select id, level, name, parent_id, coordinates from boundary where level in (1,2)').fetchall()
    provs, unites = {}, []
    for i, lev, name, parent, coords in rows:
        if lev == 1:
            provs[i] = {'id': PROV[name], 'g': geom(coords)}
    for i, lev, name, parent, coords in rows:
        if lev == 2:
            unites.append({'nom': name, 'prov': provs[parent]['id'], 'g': geom(coords)})
    # Localités GeoNames
    db = sqlite3.connect('file:' + cdsql + '?mode=ro', uri=True)
    lieux = [(n, la, lo, p or 0, fc) for n, la, lo, p, fc in db.execute(
        "select name, latitude, longitude, population, feature_code from city where feature_class='P' and feature_code not in ('PPLH','PPLQ')")]
    # Langues Glottolog
    lang = list(csv.DictReader(open(langcsv, encoding='utf-8')))
    familles = {r['ID']: r['Name'] for r in lang if r['Level'] == 'family'}
    from shapely.ops import unary_union
    rdc = prep(unary_union([p['g'] for p in provs.values()]).buffer(0.05))

    sortie_prov = {}
    for p in provs.values():
        gs = p['g'].simplify(0.012, preserve_topology=True)
        sortie_prov[p['id']] = {'d': chemin(gs), 'bb': boite(p['g'])}
    out_u = []
    vus = set()
    for u in sorted(unites, key=lambda u: (u['prov'], u['nom'])):
        nom, note = RENOMMER.get(u['nom'], (u['nom'], ''))
        ident = slug(nom.replace(' (territoire)', '-territoire'))
        if ident in vus:
            ident = ident + '-' + u['prov']
        vus.add(ident)
        g = u['g']
        pg = prep(g)
        dedans = [l for l in lieux if pg.contains(Point(l[2], l[1]))]
        ville = u['nom'] in VILLES
        n = 40 if u['nom'] == 'Kinshasa' else (24 if ville else 14)
        loc = [[l[0], round(l[1], 3), round(l[2], 3)] for l in echantillon(dedans, n)]
        rp = g.representative_point()
        tol = 0.002 if ville else 0.008
        out_u.append({'id': ident, 'nom': nom, 'prov': u['prov'], 'type': 'ville' if ville else 'territoire',
                      'd': chemin(g.simplify(tol, preserve_topology=True)), 'bb': boite(g),
                      'c': [round(rp.y, 3), round(rp.x, 3)], 'nloc': len(dedans), 'loc': loc, 'note': note, '_g': pg, '_brut': g})
    langues = []
    for r in lang:
        if r['Level'] != 'language' or 'CD' not in (r['Countries'] or '').split(';') or not r['Latitude']:
            continue
        la, lo = float(r['Latitude']), float(r['Longitude'])
        if not rdc.contains(Point(lo, la)):
            continue
        pt = Point(lo, la)
        u = next((x['id'] for x in out_u if x['_g'].contains(pt)), '')
        if not u:  # point posé sur une frontière ou un lac : unité la plus proche
            u = min(out_u, key=lambda x: x['_brut'].distance(pt))['id']
        fam = familles.get(r['Family_ID'], 'isolat' if r['Is_Isolate'] == 'True' else '')
        if fam == 'Bookkeeping':  # entrées d'archivage de Glottolog, pas des langues distinctes
            continue
        langues.append([r['Name'], round(la, 3), round(lo, 3), r['Glottocode'], r['ISO639P3code'], fam, u])
    for x in out_u:
        del x['_g'], x['_brut']
    js = ('/* ==========================================================================\n'
          '   Découpage administratif de la RDC : 26 provinces, 145 territoires, 44 villes,\n'
          '   localités (GeoNames) et position de référence des langues (Glottolog).\n'
          '   Fichier généré par outils/generer-geo.py — ne pas modifier à la main.\n'
          '   Sources (CC BY 4.0) : geoBoundaries (Runfola et al. 2020), GeoNames, Glottolog.\n'
          '   ========================================================================== */\n'
          'window.TERRITOIRES = ' + json.dumps({'provinces': sortie_prov, 'unites': out_u, 'langues': langues}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(sortie, 'w', encoding='utf-8').write(js)
    print('provinces', len(sortie_prov), 'unites', len(out_u), 'langues', len(langues), 'octets', len(js.encode()))
    print('lieux par unite (min/max)', min(x['nloc'] for x in out_u), max(x['nloc'] for x in out_u))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else 'js/data-territoires.js')
