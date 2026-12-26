"""France : regénère les données de la webmap à partir de donnees/creatures.csv.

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

FAMILLES = {'dragon', 'bete', 'cheval', 'lutin', 'fee', 'geant', 'spectre', 'figure', 'marin',
            'chateau', 'sacre', 'foret', 'eau', 'pierre', 'ville', 'navire', 'ile'}  # seconde ligne : les lieux
# Tracés allégés pour l'écran (dossier allege/), le reste tel quel
FONDS = {'departements': 'allege/departements', 'zones': 'allege/zones', 'pays': 'allege/pays', 'raccord': 'allege/raccord', 'frontieres': 'frontieres_ne', 'cours_eau_ne': 'cours_eau_ne', 'cours_eau_etiquettes': 'cours_eau_etiquettes'}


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
        if ligne["code_dep"][:2] != "97" and ligne["code_dep"][:2] != "98" and not (-6 < lon < 10 and 41 < lat < 52):
            raise ValueError(f"Ligne {n} : point hors de France métropolitaine")
        vus.add(ligne['id'])
        entites.append({'type': 'Feature', 'properties': ligne,
                        'geometry': {'type': 'Point', 'coordinates': [lon, lat]}})

collection = {'type': 'FeatureCollection', 'features': entites}
with open(os.path.join(ICI, 'donnees', 'creatures.geojson'), 'w', encoding='utf-8') as f:
    json.dump(collection, f, ensure_ascii=False, indent=1)

planche = lire('planche.json')  # les visages, rangés par construire_atlas.py

import re
with open(os.path.join(ICI, 'js', 'carte.js'), encoding='utf-8') as f:
    utiles = set(re.findall(r"icone: '([\w-]+)'", f.read())) | {e['properties']['icone'] for e in entites if e['properties']['id'] not in planche['ordre']}
fonds = {nom: lire(f + '.geojson') for nom, f in FONDS.items()}
with open(os.path.join(ICI, 'js', 'donnees.js'), 'w', encoding='utf-8') as f:
    f.write('// Fichier généré par construire_donnees.py : ne pas modifier à la main.\n')
    f.write('DONNEES.fr = ' + json.dumps({'creatures': collection, 'icones': {k: v for k, v in icones.items() if k in utiles}, 'fonds': fonds, 'planche': planche, 'cadrages': lire('cadrages.json')}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(entites), "créatures et lieux écrits,", len(planche["ordre"]), "visages")
