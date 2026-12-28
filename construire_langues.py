"""Assemble les traductions de donnees/langues/ en langues/xx.js.
interface.txt et mots.txt : une ligne par texte, une colonne par langue. fiches_xx.txt : id | nom | récit | si vous le croisez | ce qu'on en sait.
Les langues parlées seulement hors de France (it, pt, nl, ca, sv, no, da, fi, is) n'ont que interface_xx.txt, mots_xx.txt et mers_xx.txt (mers et pays
du monde) : une ligne « français | traduction ». Leurs fiches sont dans donnees/<pays>/ et se construisent avec construire_pays.py.
quiz_xx.txt : id | question | bonne réponse | trois mauvaises | explication ; lignes « = » pour les verdicts."""
import csv, json, pathlib, sys
ici = pathlib.Path(globals().get('__file__', 'C:/Users/zakk4/Documents/Creatures_folklore_francais/construire_langues.py')).parent
src, LANGUES = ici / 'donnees' / 'langues', ['en', 'es', 'de', 'br', 'zh']
def lignes(f):
    if not f.exists(): return []
    return [[c.strip() for c in l.split('|')] for l in f.read_text('utf8').splitlines() if l.strip() and not l.startswith('#')]
ids = {r['id'] for r in csv.DictReader(open(ici / 'donnees' / 'creatures.csv', encoding='utf-8-sig'), delimiter=';')}
for i, code in enumerate(LANGUES, 1):
    ui = {l[0]: l[i] for l in lignes(src / 'interface.txt')}
    mots = {l[0]: l[i] for l in lignes(src / 'mots.txt')}
    fiches, quiz, verdicts = {}, [], []
    for l in lignes(src / f'fiches_{code}.txt'):
        if l[0] not in ids or len(l) != 5: print(code, 'ligne à revoir :', l[0], len(l)); continue
        fiches[l[0]] = l[1:]
    for l in lignes(src / f'quiz_{code}.txt'):
        if l[0] == '=': verdicts.append([int(l[1]), l[2], l[3]])
        elif len(l) != 7 or l[0] not in ids: print(code, 'question à revoir :', l[0], len(l))
        else: quiz.append([l[0], l[1], l[2], l[3:6], l[6]])
    d = {'ui': ui, 'mots': mots, 'fiches': fiches}
    if quiz: d['quiz'] = quiz
    if verdicts: d['verdicts'] = verdicts
    (ici / 'langues').mkdir(exist_ok=True)
    (ici / 'langues' / f'{code}.js').write_text(f'LANGUES.{code} = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n', 'utf8')
    print(code, len(ui), 'textes,', len(fiches), 'fiches,', len(quiz), 'questions ; manquent :', *sorted(ids - set(fiches))[:12])
for code in ['it', 'pt', 'nl', 'ca', 'sv', 'no', 'da', 'fi', 'is']:
    ui, mots, lieux = ({l[0]: l[1] for l in lignes(src / f'{n}_{code}.txt')} for n in ('interface', 'mots', 'mers'))
    d = {'ui': ui, 'mots': mots, 'mers': {k: v for k, v in lieux.items() if len(k) > 2}, 'pays': {k: v for k, v in lieux.items() if len(k) == 2}}
    (ici / 'langues' / f'{code}.js').write_text(f'LANGUES.{code} = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n', 'utf8')
    print(code, len(ui), 'textes')
