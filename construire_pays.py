"""Construit pays/xx.js à partir de donnees/xx/ (tous les pays sauf la France, qui a construire_donnees.py).
    python construire_pays.py de
Dans donnees/xx/ :
  creatures.csv   mêmes colonnes que pour la France, textes français
  anglais.txt, allemand.txt     id | nom | lieu | récit | si vous le croisez | ce qu'on en sait
  quiz_fr.txt, quiz_en.txt, quiz_de.txt   id | question | bonne réponse | trois mauvaises | explication ; lignes « = » pour les verdicts
  pays.json       mots propres au pays (ui), noms traduits (mots), classes de la carte des régions, sons
  *.geojson       fonds préparés par preparer_fonds.py ; planche.json, relief.json et cadrages.json viennent des images
Les zones des créatures régionales sont fabriquées ici à partir de la colonne « zone » (codes de régions séparés par des virgules).
Aucune bibliothèque à installer."""
import csv, json, pathlib, re, sys
code = sys.argv[1] if len(sys.argv) > 1 else 'de'
ici = pathlib.Path(globals().get('__file__', 'C:/Users/zakk4/Documents/Creatures_folklore_francais/construire_pays.py')).parent
src = ici / 'donnees' / code
lire = lambda n: json.loads((src / n).read_text('utf8'))
def lignes(n):
    return [[c.strip() for c in l.split('|')] for l in (src / n).read_text('utf8').splitlines() if l.strip() and not l.startswith('#')]
toutes = json.loads((ici / 'donnees' / 'icones.json').read_text('utf8'))
FAMILLES = {'dragon', 'bete', 'cheval', 'lutin', 'fee', 'geant', 'spectre', 'figure', 'marin', 'chateau', 'sacre', 'foret', 'eau', 'pierre', 'ville', 'navire', 'ile'}
reglages, regions = lire('pays.json'), lire('departements.geojson')
codes = {f['properties']['code']: f for f in regions['features']}
fiches, zones, erreurs = [], {}, []
with open(src / 'creatures.csv', encoding='utf-8-sig', newline='') as f:
    for r in csv.DictReader(f, delimiter=';'):
        i, xy = r['id'], [float(r.pop('lon')), float(r.pop('lat'))]
        if not i.startswith(code + '-'): erreurs.append(f'{i} : l’identifiant doit commencer par {code}-')
        if r['famille'] not in FAMILLES: erreurs.append(f"{i} : famille inconnue {r['famille']}")
        if r['icone'] not in toutes: erreurs.append(f"{i} : icône inconnue {r['icone']}")
        if r['code_dep'] not in codes: erreurs.append(f"{i} : région inconnue {r['code_dep']}")
        if r['zone']:
            morceaux = [p for c in r['zone'].split(',') for p in codes[c]['geometry']['coordinates']]
            zones[r['zone']] = {'type': 'Feature', 'properties': {'zone': r['zone']}, 'geometry': {'type': 'MultiPolygon', 'coordinates': morceaux}}
        fiches.append({'type': 'Feature', 'properties': r, 'geometry': {'type': 'Point', 'coordinates': xy}})
ids = {f['properties']['id'] for f in fiches}
if len(ids) != len(fiches): erreurs.append('identifiant en double')
# Un fichier par langue ; l'allemand (ou une autre) est facultatif. La langue doit aussi figurer dans LISTE, js/pays.js.
FICHIERS = {'en': 'anglais.txt', 'de': 'allemand.txt', 'es': 'espagnol.txt', 'it': 'italien.txt', 'pt': 'portugais.txt', 'nl': 'neerlandais.txt', 'ca': 'catalan.txt', 'sv': 'suedois.txt', 'no': 'norvegien.txt', 'da': 'danois.txt', 'fi': 'finnois.txt', 'is': 'islandais.txt'}
textes = {}
for langue, nom_fichier in FICHIERS.items():
    if langue != 'en' and not (src / nom_fichier).exists(): continue
    t = textes[langue] = {}
    for l in lignes(nom_fichier):
        if len(l) != 6 or l[0] not in ids: erreurs.append(f'{nom_fichier} : {l[0]} ({len(l)} colonnes)'); continue
        i, nom, lieu, recit, survie, su = l; t[i] = [nom, recit, survie, su, lieu]
    if ids - set(t): erreurs.append(nom_fichier + ', manquent : ' + ', '.join(sorted(ids - set(t))))
quiz = {}
for langue in ['fr', *textes]:
    q, v = [], []
    for l in lignes(f'quiz_{langue}.txt'):
        if l[0] == '=': v.append([int(l[1]), l[2], l[3]])
        elif len(l) != 7 or l[0] not in ids: erreurs.append(f'quiz {langue} : {l[0]} ({len(l)} colonnes)')
        else: quiz_ = [l[0], l[1], l[2], l[3:6], l[6]]; q.append(quiz_)
    quiz[langue] = {'questions': q, 'verdicts': v}
planche, cadrages = lire('planche.json'), lire('cadrages.json')
for i in sorted(ids):
    if not (ici / 'portraits' / f'{i}.webp').exists() or i not in planche['ordre']: erreurs.append('image manquante : ' + i)
if erreurs: print('À corriger :', *erreurs, sep='\n  ')
collection = {'type': 'FeatureCollection', 'features': fiches}
(src / 'creatures.geojson').write_text(json.dumps(collection, ensure_ascii=False, indent=1), 'utf8')
fonds = {n: lire(n + '.geojson') for n in ('pays', 'raccord', 'cours_eau_ne', 'cours_eau_etiquettes', 'departements', 'lacs')}
fonds['frontieres'] = lire('frontieres_ne.geojson'); fonds['zones'] = {'type': 'FeatureCollection', 'features': list(zones.values())}
css = (ici / 'js' / 'carte.js').read_text('utf8')
utiles = set(re.findall(r"icone: '([\w-]+)'", css))
# Trois sortes de fichiers, pour ne charger que l'utile : pays/xx.js (fiches en français, fonds), pays/xx-regions.js (les régions,
# inutiles quand on regarde tout un continent) et pays/langues/xx-yy.js (les textes d'une langue).
regions_ = fonds.pop('departements'); ui, mots = reglages.pop('ui', {}), reglages.pop('mots', {})
d = {'creatures': collection, 'icones': {k: toutes[k] for k in sorted(utiles)}, 'fonds': fonds, 'planche': planche, 'relief': lire('relief.json'), 'cadrages': cadrages,
     'fiches': {}, 'quiz': {'fr': quiz['fr']}, 'ui': {'fr': ui.get('fr', {})}, 'mots': {'fr': mots.get('fr', {})}, **reglages}
(ici / 'pays' / 'langues').mkdir(exist_ok=True, parents=True); entete = '// Fichier généré par construire_pays.py : ne pas modifier à la main.\n'; J = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
(ici / 'pays' / f'{code}.js').write_text(f'{entete}DONNEES.{code} = {J(d)};\n', 'utf8')
(ici / 'pays' / f'{code}-regions.js').write_text(f'{entete}DONNEES.{code}.fonds.departements = {J(regions_)};\n', 'utf8')
for lg in textes:
    (ici / 'pays' / 'langues' / f'{code}-{lg}.js').write_text(f"{entete}Pays.textes('{code}', '{lg}', {J(dict(fiches=textes[lg], quiz=quiz[lg], ui=ui.get(lg, {}), mots=mots.get(lg, {})))});\n", 'utf8')
lieux = sum(f['properties']['famille'] in ('chateau', 'sacre', 'foret', 'eau', 'pierre', 'ville', 'navire', 'ile') for f in fiches)
s = (ici / 'js' / 'pays.js').read_text('utf8') # les comptes affichés dans le choix du pays
s = re.sub(rf"(\n    {code}: \{{.*?creatures: )\d+(, lieux: )\d+", rf'\g<1>{len(fiches) - lieux}\g<2>{lieux}', s)
(ici / 'js' / 'pays.js').write_text(s, 'utf8')
print(code, ':', len(fiches) - lieux, 'créatures,', lieux, 'lieux ; quiz', len(quiz['fr']['questions']), 'et', len(quiz['en']['questions']), 'questions')
