"""Prépare les fonds d'un pays (contour, régions, voisins, fleuves, lacs), ou de l'outre-mer français.
Usage : python preparer_fonds.py DOSSIER_SOURCES xx     (xx : be, ch, nl, ad, mc, li, ou fr pour l'outre-mer). Demande shapely.
Sources : Natural Earth 1:10 000 000 (régions : adm1.json) ; Andorre, Liechtenstein et Monaco, trop petits pour lui : OpenStreetMap (osm.json, ODbL) ;
départements d'outre-mer : france-geojson. Pour un nouveau pays, ajouter un bloc à REGLAGES : cadre, régions (code, nom français, nom local), fleuves."""
import json, math, os, pathlib, sys
import shapely
from shapely.geometry import shape, mapping, box, MultiPolygon, Polygon, LineString, Point
from shapely.ops import unary_union, linemerge, polylabel
S, code = sys.argv[1:3]
ici = pathlib.Path(__file__).resolve().parent
R = lambda t: {l.split('|')[0]: l.split('|')[1:] for l in t.strip().split('\n')}
REGLAGES = {
 'be': dict(iso='BEL', nom='Belgique', vue=(2.4, 49.4, 6.5, 51.6), regions=R("""VWV|Flandre-Occidentale|West Flanders|VWV
VOV|Flandre-Orientale|East Flanders
VAN|Anvers|Antwerp
VLI|Limbourg|Limburg
VBR|Brabant flamand|Flemish Brabant
BRU|Bruxelles|Brussels
WBR|Brabant wallon|Walloon Brabant
WHT|Hainaut|Hainaut
WNA|Namur|Namur
WLG|Liège|Liège
WLX|Luxembourg|Luxembourg""")),
 'ch': dict(iso='CHE', nom='Suisse', vue=(5.8, 45.7, 10.6, 47.9), regions=R("""ZH|Zurich|Zurich
BE|Berne|Bern
LU|Lucerne|Lucerne
UR|Uri|Uri
SZ|Schwytz|Schwyz
OW|Obwald|Obwalden
NW|Nidwald|Nidwalden
GL|Glaris|Glarus
ZG|Zoug|Zug
FR|Fribourg|Fribourg
SO|Soleure|Solothurn
BS|Bâle-Ville|Basel City
BL|Bâle-Campagne|Basel Country
SH|Schaffhouse|Schaffhausen
AR|Appenzell Rhodes-Extérieures|Appenzell Outer Rhodes
AI|Appenzell Rhodes-Intérieures|Appenzell Inner Rhodes
SG|Saint-Gall|St. Gallen
GR|Grisons|Grisons
AG|Argovie|Aargau
TG|Thurgovie|Thurgau
TI|Tessin|Ticino
VD|Vaud|Vaud
VS|Valais|Valais
NE|Neuchâtel|Neuchâtel
GE|Genève|Geneva
JU|Jura|Jura""")),
 'nl': dict(iso='NLD', nom='Pays-Bas', vue=(3.2, 50.7, 7.3, 53.6), regions=R("""GR|Groningue|Groningen
FR|Frise|Friesland
DR|Drenthe|Drenthe
OV|Overijssel|Overijssel
FL|Flevoland|Flevoland
GE|Gueldre|Gelderland
UT|Utrecht|Utrecht
NH|Hollande-Septentrionale|North Holland
ZH|Hollande-Méridionale|South Holland
ZE|Zélande|Zeeland
NB|Brabant-Septentrional|North Brabant
LI|Limbourg|Limburg""")),
 'ad': dict(iso='AND', nom='Andorre', osm=1, vue=(1.4, 42.42, 1.8, 42.66), regions=R("""CA|Canillo|Canillo|Canillo
EN|Encamp|Encamp|Encamp
OR|Ordino|Ordino|Ordino
MA|La Massana|La Massana|La Massana
AN|Andorre-la-Vieille|Andorra la Vella|Andorra la Vella
SJ|Sant Julià de Lòria|Sant Julià de Lòria|Sant Julià de Lòria
EE|Escaldes-Engordany|Escaldes-Engordany|Escaldes-Engordany""")),
 'li': dict(iso='LIE', nom='Liechtenstein', osm=1, vue=(9.46, 47.04, 9.65, 47.28), regions=R('\n'.join(f'{c}|{n}|{n}|{n}' for c, n in zip('BA TN TB VA SN PL ES MA GA RU SB'.split(), 'Balzers Triesen Triesenberg Vaduz Schaan Planken Eschen Mauren Gamprin Ruggell Schellenberg'.split())))),
 'mc': dict(iso='MCO', nom='Monaco', osm=1, vue=(7.408, 43.723, 7.441, 43.752), regions=R("""MV|Monaco-Ville|Monaco-Ville|Monaco-Ville
MO|Monte-Carlo|Monte Carlo|Monte-Carlo
CO|La Condamine|La Condamine|La Condamine
FO|Fontvieille|Fontvieille|Fontvieille
LA|Larvotto|Larvotto|Larvotto
MG|Les Moneghetti|Les Moneghetti|Les Moneghetti
RO|La Rousse|La Rousse|La Rousse
JA|Jardin exotique|Jardin Exotique|Jardin Exotique
SD|Ravin de Sainte-Dévote|Ravin de Sainte-Dévote|Ravin de Sainte-Dévote""")),
}
FLEUVES = [ # noms dans Natural Earth, français, anglais, rang (petit = large)
 (('Rhine', 'Rhin', 'Rhein', 'Nederrijn', 'Waal', 'Lek'), 'Rhin', 'Rhine', 4), (('Maas', 'Meuse'), 'Meuse', 'Meuse', 5), (('Schelde', 'Escaut', 'Scheldt'), 'Escaut', 'Scheldt', 5), (('IJssel', 'Ijssel'), 'IJssel', 'IJssel', 6), (('Leie', 'Lys'), 'Lys', 'Lys', 8), (('Sambre',), 'Sambre', 'Sambre', 8), (('Ourthe',), 'Ourthe', 'Ourthe', 8), (('Semois',), 'Semois', 'Semois', 9), (('Dender', 'Dendre'), 'Dendre', 'Dender', 9),
 (('Rhone', 'Rhône'), 'Rhône', 'Rhône', 5), (('Aare',), 'Aar', 'Aare', 6), (('Reuss',), 'Reuss', 'Reuss', 7), (('Inn',), 'Inn', 'Inn', 7), (('Ticino',), 'Tessin', 'Ticino', 7), (('Limmat',), 'Limmat', 'Limmat', 9), (('Doubs',), 'Doubs', 'Doubs', 8), (('Vecht',), 'Vecht', 'Vecht', 9)]
arr = lambda g, n: json.loads(json.dumps(mapping(g)), parse_float=lambda x: round(float(x), n))
lit = lambda n: [f for f in json.load(open(f'{S}/{n}.json'))['features'] if f['geometry']]
polys = lambda g: MultiPolygon([p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon'])
centre = lambda g: polylabel(max(g.geoms, key=lambda p: p.area), max(g.area ** .5 / 60, 1e-4))
def ecrire(D, n, fs, dec=4):
    D.mkdir(exist_ok=True, parents=True); p = D / f'{n}.geojson'
    p.write_text(json.dumps({'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': q, 'geometry': arr(g, dec)} for g, q in fs]}, ensure_ascii=False, separators=(',', ':')), 'utf8'); print(n, len(fs), p.stat().st_size // 1024, 'ko')
def sil(g): # silhouette pour les boutons, dans un carré de 24
    g = max(g.geoms, key=lambda p: p.area); m = lambda x, y: (x * math.pi / 180, math.asinh(math.tan(y * math.pi / 180)))
    c = LineString([m(*q) for q in g.exterior.coords]); x0, y0, x1, y1 = c.bounds; k = 20 / max(x1 - x0, y1 - y0)
    c = LineString([(12 + (x - (x0 + x1) / 2) * k, 12 - (y - (y0 + y1) / 2) * k) for x, y in c.coords]).simplify(.35)
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in c.coords[:-1]) + 'z'
adm = lambda iso: {f['properties']['iso_3166_2']: shape(f['geometry']).buffer(0) for f in lit('adm1') if f['properties']['iso_a2'] == iso.upper()}
def raccorder(pays, cadre, iso, jeu): # la bande de terres voisines qui touche le pays : aucune mer ne se glisse entre les deux
    v = [shape(f['geometry']).buffer(0).intersection(cadre) for f in lit('ne_10m_admin_0_countries') if f['properties']['ADM0_A3'] != iso]
    v = unary_union([g for g in v if not g.is_empty]).intersection(pays.buffer(jeu * 40))
    return polys(unary_union([v, pays]).buffer(jeu).buffer(-jeu).difference(pays.buffer(-jeu)).simplify(jeu / 5))

if code == 'fr': # Outre-mer : ajouté aux fonds de la métropole (dossier allege/)
    D = ici / 'donnees' / 'allege'; pm, pf, nc, wf, bl, mf, tf = (adm(c) for c in ('pm', 'pf', 'nc', 'wf', 'bl', 'mf', 'tf')); tf = {k: g for k, g in tf.items() if g.centroid.y < -30}
    T = [('971', 'Guadeloupe', '971-guadeloupe'), ('972', 'Martinique', '972-martinique'), ('973', 'Guyane', '973-guyane'), ('974', 'La Réunion', '974-la-reunion'), ('976', 'Mayotte', '976-mayotte'),
         ('975', 'Saint-Pierre-et-Miquelon', pm), ('977', 'Saint-Barthélemy', bl), ('978', 'Saint-Martin', mf), ('984', 'Terres australes et antarctiques', tf), ('986', 'Wallis-et-Futuna', wf), ('987', 'Polynésie française', pf), ('988', 'Nouvelle-Calédonie', nc)]
    regs = []
    for c, n, s in T:
        g = shape(json.load(open(f'{S}/{s}.json')).get('geometry')) if isinstance(s, str) else unary_union(list(s.values()))
        g = polys(shapely.make_valid(g.buffer(0))); g = polys(shapely.make_valid(g.simplify({'973': .006, '988': .004, '984': .006}.get(c, .0012)))); m = max(p.area for p in g.geoms)
        g = MultiPolygon([p for p in g.geoms if p.area > (0 if c in ('987', '986') else m * 2e-4)]); p = centre(g) if c != '987' else Point(-149.45, -17.65)
        regs.append((g, {'code': c, 'nom': n, 'x': round(p.x, 3), 'y': round(p.y, 3), 'om': 1}))
    for n, plus in (('departements', regs), ('pays', [(polys(unary_union([p for g, _ in regs for p in g.geoms])), {'om': 1})])):
        f = D / f'{n}.geojson'; d = json.loads(f.read_text('utf8')); d['features'] = [x for x in d['features'] if not x['properties'].get('om')] + [{'type': 'Feature', 'properties': q, 'geometry': arr(g, 4)} for g, q in plus]
        f.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), 'utf8'); print(n, len(d['features']), f.stat().st_size // 1024, 'ko')
    g = next(g for g, q in regs if q['code'] == '973'); f = D / 'raccord.geojson'; d = json.loads(f.read_text('utf8'))
    d['features'] = [x for x in d['features'] if not x['properties'].get('om')] + [{'type': 'Feature', 'properties': {'om': 1}, 'geometry': arr(raccorder(g, box(-60, 0, -48, 9), 'FRA', .02), 4)}]
    f.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), 'utf8')
    for g, q in regs: print(q['code'], [round(v, 2) for v in g.bounds], sil(g)[:40])
    sys.exit()

P = REGLAGES[code]; D = ici / 'donnees' / code; petit = P.get('osm'); jeu = .0006 if petit else .015; vue = box(*P['vue'])
x0, y0, x1, y1 = P['vue']; cadre = box(x0 - 8, y0 - 6, x1 + 8, y1 + 6)
if petit:
    o = json.load(open(f'{S}/osm.json')); G = [polys(shape(o[f'{code}|{v[2]}']).buffer(0)) for v in P['regions'].values()]
    if code == 'mc': # les quartiers d'OpenStreetMap se recouvrent parfois d'un trait, et débordent sur le port
        for i in range(len(G)): G[i] = polys(G[i].difference(unary_union(G[:i])).buffer(0)) if i else G[0]
else:
    a = adm(code); pre = {k.split('-')[1]: g for k, g in a.items()}; G = [polys(pre[c]) for c in P['regions']]
G = [polys(shapely.make_valid(g)) for g in shapely.coverage_simplify([g for g in G], {'mc': 1e-5}.get(code, 2e-4) if petit else .002)]
regions = []
for (c, (fr, en, *_)), g in zip(P['regions'].items(), G):
    g = MultiPolygon([p for p in g.geoms if p.area > (1e-9 if petit else 1e-5)]); p = centre(g)
    regions.append((g, {'code': c, 'nom': fr, 'nom_en': en, 'x': round(p.x, 4), 'y': round(p.y, 4)}))
e = jeu / 20; pays = polys(unary_union([g.buffer(e) for g, _ in regions]).buffer(-e))
pays = MultiPolygon([Polygon(p.exterior, [i for i in p.interiors if Polygon(i).area > (1e-6 if petit else .002)]) for p in pays.geoms]); dec = 5 if petit else 4
ecrire(D, 'departements', regions, dec); ecrire(D, 'pays', [(pays, {'nom': P['nom']})], dec); ecrire(D, 'raccord', [(raccorder(pays, cadre, P['iso'], jeu), {})], dec)
fr = [shape(f['geometry']).intersection(cadre).difference(pays.buffer(jeu * 3)) for f in lit('ne_10m_admin_0_boundary_lines_land')]
ecrire(D, 'frontieres_ne', [(g.simplify(.004), {}) for g in fr if not g.is_empty and 'Line' in g.geom_type])
riv = [(f['properties'].get('name'), shape(f['geometry'])) for n in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe') for f in lit(n)]
def lisse(c, k=3):
    for _ in range(k): c = [c[0]] + [q for a, b in zip(c, c[1:]) for q in ((.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]), (.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1]))] + [c[-1]]
    return c
eau, noms = [], []
for ns, f, en, rang in FLEUVES:
    g = [x.intersection(cadre) for n, x in riv if n in ns]; g = [x for x in g if x.intersects(vue)]
    if not g: continue
    g = unary_union(g); g = linemerge(g) if g.geom_type == 'MultiLineString' else g; q = {'nom': f, 'nom_en': en, 'rang': rang}; eau.append((g.simplify(.002), q))
    dans = g.intersection(pays.buffer(.05)); dans = linemerge(dans) if dans.geom_type == 'MultiLineString' else dans
    noms += [(LineString(lisse(list(l.simplify(.025).coords))), q) for l in getattr(dans, 'geoms', [dans]) if l.geom_type == 'LineString' and l.length > .35]
ecrire(D, 'cours_eau_ne', eau); ecrire(D, 'cours_eau_etiquettes', noms); print([q['nom'] for _, q in eau], sorted({n for n, x in riv if n and x.intersects(vue)}))
ecrire(D, 'lacs', [(shape(f['geometry']).simplify(.002), {}) for n in ('ne_10m_lakes', 'ne_10m_lakes_europe') for f in lit(n) if shape(f['geometry']).intersects(vue) and shape(f['geometry']).area > .002])
print('dessin', sil(pays)); print('vue', [round(v, 3) for v in pays.bounds]) # à recopier dans LISTE, js/pays.js
