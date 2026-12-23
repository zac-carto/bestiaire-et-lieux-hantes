"""Range les visages d'un pays dans une seule image (la planche) : portraits/planche-xx.webp et donnees/.../planche.json.
Usage : python construire_atlas.py fr   (ou de...). Demande Pillow. Les visages viennent de vignettes.json."""
import base64, io, json, math, pathlib, sys
from PIL import Image
code = sys.argv[1]; ici = pathlib.Path(__file__).parent; src = ici / 'donnees' / ('' if code == 'fr' else code)
V = json.loads((src / 'vignettes.json').read_text('utf8')); COTE, COL = 96, 16
ids = sorted(V); im = Image.new('RGB', (COL * COTE, math.ceil(len(ids) / COL) * COTE))
for n, i in enumerate(ids):
    im.paste(Image.open(io.BytesIO(base64.b64decode(V[i].split(',')[1]))).convert('RGB').resize((COTE, COTE), Image.LANCZOS), (n % COL * COTE, n // COL * COTE))
f = ici / 'portraits' / f'planche-{code}.webp'; im.save(f, quality=72, method=6)
(src / 'planche.json').write_text(json.dumps({'fichier': f'portraits/planche-{code}.webp', 'cote': COTE, 'colonnes': COL, 'ordre': ids}), 'utf8')
print(len(ids), 'visages,', f.stat().st_size // 1024, 'ko')
