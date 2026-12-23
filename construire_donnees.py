"""Regénère les données de la webmap à partir de donnees/creatures.csv.

Après avoir modifié le CSV (séparateur « ; », UTF-8), lancer :
    python construire_donnees.py
ou, dans la console Python de QGIS :
    exec(open('C:/Users/zakk4/Documents/Creatures_folklore_francais/construire_donnees.py', encoding='utf8').read())

Produit donnees/creatures.geojson (pour QGIS) et js/donnees.js (lu par index.html).
Aucune bibliothèque à installer.
"""
import csv, json, os

try:
    ICI = os.path.dirname(os.path.abspath(__file__))
    if not os.path.exists(os.path.join(ICI, 'donnees', 'creatures.csv')):
        raise NameError
except NameError:  # console Python de QGIS
    ICI = 'C:/Users/zakk4/Documents/Creatures_folklore_francais'

FAMILLES = {'dragon', 'bete', 'cheval', 'lutin', 'fee', 'geant', 'spectre', 'figure',
            'chateau', 'sacre', 'foret', 'eau', 'pierre', 'ville'}  # seconde ligne : les lieux
FONDS = ['france', 'pays_voisins_ne', 'limites_departements', 'frontieres_ne', 'cours_eau_ne', 'cours_eau_etiquettes', 'zones', 'departements']


def lire(nom):
    with open(os.path.join(ICI, 'donnees', nom), encoding='utf-8') as f:
        return json.load(f)


icones = lire('icones.json')
zones = {z['properties']['zone'] for z in lire('zones.geojson')['features']}
entites, vus = [], set()
with open(os.path.join(ICI, 'donnees', 'creatures.csv'), encoding='utf-8-sig', newline='') as f:
    for n, ligne in enumerate(csv.DictReader(f, delimiter=';'), start=2):
        lon, lat = (float(ligne.pop(c).replace(',', '.')) for c in ('lon', 'lat'))
        if ligne['id'] in vus:
            raise ValueError(f"Ligne {n} : identifiant en double ({ligne['id']})")
        if ligne['famille'] not in FAMILLES:
            raise ValueError(f"Ligne {n} : famille inconnue ({ligne['famille']})")
        if ligne['icone'] not in icones:
            raise ValueError(f"Ligne {n} : icône absente de icones.json ({ligne['icone']})")
        if ligne['zone'] and ligne['zone'] not in zones:
            raise ValueError(f"Ligne {n} : zone absente de zones.geojson ({ligne['zone']})")
        if not (-6 < lon < 10 and 41 < lat < 52):
            raise ValueError(f"Ligne {n} : point hors de France métropolitaine")
        vus.add(ligne['id'])
        entites.append({'type': 'Feature', 'properties': ligne,
                        'geometry': {'type': 'Point', 'coordinates': [lon, lat]}})

collection = {'type': 'FeatureCollection', 'features': entites}
with open(os.path.join(ICI, 'donnees', 'creatures.geojson'), 'w', encoding='utf-8') as f:
    json.dump(collection, f, ensure_ascii=False, indent=1)

vignettes = lire('vignettes.json')  # sans vignette, la carte affiche le pictogramme

fonds = {nom: lire(nom + '.geojson') for nom in FONDS}
with open(os.path.join(ICI, 'js', 'donnees.js'), 'w', encoding='utf-8') as f:
    f.write('// Fichier généré par construire_donnees.py : ne pas modifier à la main.\n')
    for var, val in (('CREATURES', collection), ('ICONES', icones), ('FONDS', fonds), ('VIGNETTES', vignettes), ('CADRAGES', lire('cadrages.json'))):
        f.write(f'const {var} = ' + json.dumps(val, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(entites), 'créatures et lieux écrits,', len(vignettes), 'portraits')
