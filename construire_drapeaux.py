"""Range tous les drapeaux dans une seule image, drapeaux.webp, et écrit js/drapeaux.js.
Usage : python construire_drapeaux.py DOSSIER   (un png par drapeau : fr.png, fr-44.png, ch-VS.png...). Demande Pillow.
Pays et territoires : flag-icons (licence MIT). Départements, Länder, cantons, provinces, paroisses, communes : Wikimedia Commons, liste dans donnees/drapeaux.txt."""
import json, math, pathlib, sys
from PIL import Image
ici, src, L, H, C = pathlib.Path(__file__).resolve().parent, pathlib.Path(sys.argv[1]), 80, 60, 14
noms = sorted((p.stem for p in src.glob('*.png')), key=lambda n: (len(n) > 2, n))
im = Image.new('RGBA', (C * L, math.ceil(len(noms) / C) * H))
for i, n in enumerate(noms):
    d = Image.open(src / f'{n}.png').convert('RGBA'); b = d.getbbox(); d = d.crop(b); k = min((L - 4) / d.width, (H - 4) / d.height)
    d = d.resize((max(1, round(d.width * k)), max(1, round(d.height * k))), Image.LANCZOS)
    im.alpha_composite(d, (i % C * L + (L - d.width) // 2, i // C * H + (H - d.height) // 2))
im.save(ici / 'drapeaux.webp', quality=82, method=6)
(ici / 'js' / 'drapeaux.js').write_text('''/* Drapeaux des pays, des départements et des autres régions : une seule image, drapeaux.webp. Fichier généré par construire_drapeaux.py. */
const Drapeau = (() => {
  const L = 80, H = 60, C = %d, ORDRE = '%s'.split(' ');
  const rang = new Map(ORDRE.map((n, i) => [n, i])), v = document.currentScript.src.split('?')[1] || '';
  let image;
  const lire = () => image ??= new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = `drapeaux.webp?${v}`; });
  // Le drapeau en html : « fr », « fr-44 », « ch-VS » ; rien si on ne l'a pas
  const html = n => { const i = rang.get(n); return i === undefined ? '' : `<i class="drapeau" aria-hidden="true" style="background-position:${-(i %% C) * L * 0.4}px ${-Math.floor(i / C) * H * 0.4}px"></i>`; };
  return Object.assign(html, {
    a: n => rang.has(n),
    async poser(carte, id) { // pour la carte : l'image « drapeau:fr-44 » n'est découpée que quand elle sert
      const i = rang.get(id.replace('drapeau:', '')); if (!id.startsWith('drapeau:') || i === undefined) return;
      const im = await lire().catch(() => null); if (!im || carte.hasImage(id)) return;
      const c = document.createElement('canvas'); c.width = L; c.height = H; const g = c.getContext('2d'); g.drawImage(im, i %% C * L, Math.floor(i / C) * H, L, H, 0, 0, L, H);
      carte.addImage(id, g.getImageData(0, 0, L, H), { pixelRatio: 2.8 });
    },
  });
})();
''' % (C, ' '.join(noms)), 'utf8')
print(len(noms), 'drapeaux,', (ici / 'drapeaux.webp').stat().st_size // 1024, 'ko')
