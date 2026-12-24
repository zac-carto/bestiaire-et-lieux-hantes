"""Construit js/monde-fond.js : tous les pays du monde (Natural Earth, 1:50 000 000), leurs noms, et le pays de chaque fuseau horaire.
Usage : python construire_monde.py DOSSIER_SOURCES. Demande shapely. À relancer seulement quand on ajoute un pays à js/pays.js."""
import json, re, sys, pathlib
from shapely.geometry import shape, mapping, box, MultiPolygon, Polygon
S, ici = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent
lire = lambda n: json.loads((S / n).read_text('utf8'))['features']
js = (ici / 'js' / 'pays.js').read_text('utf8')
VUES = {c: box(*map(float, v)) for c, *v in re.findall(r"\n    (\w\w): \{.*?vue: \[\[([-\d.]+), ([-\d.]+)\], \[([-\d.]+), ([-\d.]+)\]\]", js)}
arr = lambda g, n=2: json.loads(json.dumps(mapping(g)), parse_float=lambda x: round(float(x), n))
CONT = {'Africa': 'afrique', 'Asia': 'asie', 'Europe': 'europe', 'North America': 'nord', 'South America': 'sud', 'Oceania': 'oceanie'}
PARTIES = {i: (re.search(r"pays: '(\w\w)'", l) or [0, 'fr'])[1] for l in js.split('\n') for l in re.findall(r"\{ (?:pays|nom): .*?\}", l) for i in re.findall(r"iso: '(\w\w)' \}", l)} # territoires que Natural Earth compte à part : leur pays
LOIN = {'fr', *PARTIES.values()} # les pays qui en ont
feats, infos = [], {}
for f in lire('ne_50m_admin_0_countries.json'):
    p, g = f['properties'], shape(f['geometry']).buffer(0)
    iso = p['ISO_A2_EH'].lower() if p['ISO_A2_EH'] != '-99' else 'x' + p['ADM0_A3'].lower()
    if p['CONTINENT'] == 'Antarctica': g = g.intersection(box(-180, -84, 180, 0))
    t = min(.06, max(.012, g.area ** .5 / 170)); g = g.simplify(t)
    morceaux = [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon']
    france = iso in LOIN or iso in PARTIES # tout ce qui est loin du pays est redessiné en détail avec le reste
    if len(morceaux) > 1 and not france: morceaux = [q for q in morceaux if q.area > .004] or morceaux[:1]
    dedans = [q for q in morceaux if france or iso in VUES and q.intersects(VUES[iso])]
    for m, l in ((1, dedans), (0, [q for q in morceaux if q not in dedans])): # m : la partie que le fichier du pays redessine en détail
        if l: feats.append({'type': 'Feature', 'properties': {'iso': PARTIES.get(iso, iso), 'm': m}, 'geometry': arr(MultiPolygon(l))})
    infos[iso] = [p['NAME_FR'], p['NAME_EN'], p['NAME_ES'], p['NAME_DE'], p['NAME_ZH'], round(p['LABEL_X'], 1), round(p['LABEL_Y'], 1), round(p['MIN_LABEL'], 1), CONT.get(p['CONTINENT'], '')]
lacs = [{'type': 'Feature', 'properties': {}, 'geometry': arr(shape(f['geometry']).simplify(.02))} for f in lire('ne_50m_lakes.json') if shape(f['geometry']).area > .12]
def deg(s): # +4852+00220
    a, b = re.match(r'([+-]\d+)([+-]\d+)', s).groups()
    d = lambda x, n: (int(x[1:1 + n]) + int(x[1 + n:3 + n]) / 60) * (-1 if x[0] == '-' else 1)
    return round(d(b, 3)), round(d(a, 2))
fuseaux = {}
for l in open('/usr/share/zoneinfo/zone.tab'):
    if l[0] != '#': c, xy, z = l.split('\t')[:3]; fuseaux[z.strip()] = [c.lower(), *deg(xy)]
for l in open('/usr/share/zoneinfo/tzdata.zi'): # anciens noms (Asia/Calcutta...)
    m = l.split()
    if m and m[0] == 'L' and m[1] in fuseaux and '/' in m[2]: fuseaux.setdefault(m[2], fuseaux[m[1]])
groupes = {}
for z, (c, x, y) in fuseaux.items(): groupes.setdefault(f'{c},{x},{y}', []).append(z)
d = {'terres': {'type': 'FeatureCollection', 'features': feats}, 'lacs': {'type': 'FeatureCollection', 'features': lacs}, 'pays': infos, 'fuseaux': groupes}
s = '// Fichier généré par construire_monde.py : ne pas modifier à la main.\nconst MONDE = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n'
(ici / 'js' / 'monde-fond.js').write_text(s, 'utf8')
import gzip; print(len(infos), 'pays,', len(fuseaux), 'fuseaux,', len(s.encode()) // 1024, 'ko,', len(gzip.compress(s.encode())) // 1024, 'ko compressé', list(VUES))
