/* Petit tutoriel : cinq flèches, trois secondes chacune (15 s). « Passer » l'arrête, un clic ailleurs avance.
   Il part tout seul à la première visite ; les Paramètres le relancent. */
const Tutoriel = (() => {
  const DUREE = 3200, calme = matchMedia('(prefers-reduced-motion: reduce)').matches, $t = s => document.querySelector(s);
  const boite = $t('#tutoriel'), trou = boite.querySelector('.trou'), carton = boite.querySelector('.carton'), fleche = boite.querySelector('.fleche path'), pointe = boite.querySelector('.pointe');
  const marque = lieu => `<i class="rond${lieu ? ' carre' : ''}"></i>`;
  const ETAPES = [
    { ou: medaillonVu, texte: () => `<b>${T('Touchez un médaillon')}</b><span>${marque()} ${T('une créature')}</span><span>${marque(1)} ${T('un lieu')}</span><small>${T('Son histoire s’ouvre, avec son bruit.')}</small>` },
    { ou: () => cadre($t('#familles')), texte: () => `<b>${T('Triez')}</b>${T('Touchez Bestiaire ou Lieux pour n’en voir qu’un. La petite flèche déplie les familles.')}` },
    { ou: () => cadre($t('#fond')), texte: () => `<b>${T('Cherchez près de chez vous')}</b>${T('«\u00a0Départements\u00a0»\u00a0: choisissez le vôtre, la nuit tombe sur les autres.')}` },
    { ou: () => cadre($t('#commandes .monde .ici')), texte: () => `<b>${T('Voyagez')}</b>${T('Ce bouton change de pays.')}` },
    { ou: () => cadre($t('#parametres'), $t('#plein-ecran')), texte: () => `<b>${T('Réglez')}</b>${T('Paramètres\u00a0: la langue, l’affichage, la musique et les bruitages. À côté, le plein écran.')}` },
  ];
  let rang = -1, minuterie, fini = true;
  function cadre(...els) { const r = els.filter(e => e && !e.hidden).map(e => e.getBoundingClientRect()), g = Math.max(6, Math.min(...r.map(x => x.left))), h = Math.min(...r.map(x => x.top)), d = Math.min(innerWidth - 6, Math.max(...r.map(x => x.right))), b = Math.max(...r.map(x => x.bottom)); return { x: g - 5, y: h - 5, l: d - g + 10, h: b - h + 10 }; }
  function medaillonVu() { // un médaillon bien visible, assez loin des bords
    const s = $t('#carte').getBoundingClientRect(), bas = mobile() ? s.bottom - 200 : s.bottom;
    let mieux = null, note = Infinity;
    if (pretes) for (const f of placer(carte.getZoom()).points.features) {
      const p = carte.project(f.geometry.coordinates), x = s.left + p.x, y = s.top + p.y, e = Math.hypot(x - (s.left + s.right) / 2, y - (s.top + (bas - s.top) * 0.42));
      if (e < note) { note = e; mieux = { x, y }; }
    }
    if (!mieux) mieux = { x: (s.left + s.right) / 2, y: (s.top + bas) / 2 };
    const r = Math.max(20, rayon(pretes ? carte.getZoom() : 5) + 8);
    return { x: mieux.x - r, y: mieux.y - r, l: 2 * r, h: 2 * r, rond: true };
  }
  function montrer() {
    const e = ETAPES[rang], c = e.ou(), base = document.body.getBoundingClientRect(), tel = mobile();
    const X = tel ? base.left : 0, Y = tel ? base.top : 0, L = tel ? base.width : innerWidth, H = tel ? base.height : innerHeight;
    c.x -= X; c.y -= Y;
    trou.style.cssText = `left:${c.x}px;top:${c.y}px;width:${c.l}px;height:${c.h}px;border-radius:${c.rond ? '50%' : '4px'}`;
    carton.querySelector('.dire').innerHTML = e.texte();
    boite.querySelectorAll('.pas i').forEach((i, n) => { i.className = n < rang ? 'vu' : n === rang ? 'en-cours' : ''; });
    // Le carton se met du côté où il y a de la place, la flèche va de lui à la cible
    const l = carton.offsetWidth, h = carton.offsetHeight, cx = c.x + c.l / 2, cy = c.y + c.h / 2, ecart = 74;
    let x, y, de, vers;
    if (!tel && c.x + c.l + ecart + l < L - 16 && c.l < 460 && cx < L * 0.35) { x = c.x + c.l + ecart; y = Math.max(16, Math.min(H - h - 16, cy - h / 2)); de = [x - 6, y + h / 2]; vers = [c.x + c.l + 8, cy]; }
    else {
      const dessous = c.y + c.h + ecart + h < H - 12;
      x = Math.max(12, Math.min(L - l - 12, cx - l / 2 + (tel ? 0 : 60))); y = dessous ? c.y + c.h + ecart : Math.max(12, c.y - ecart - h);
      de = [Math.max(x + 24, Math.min(x + l - 24, cx + 46)), dessous ? y - 6 : y + h + 6]; vers = [Math.max(16, Math.min(L - 16, cx)), dessous ? c.y + c.h + 9 : c.y - 9];
    }
    carton.style.left = x + 'px'; carton.style.top = y + 'px';
    const courbe = de[0] === vers[0] ? 0 : Math.abs(de[1] - vers[1]) > Math.abs(de[0] - vers[0]) ? 1 : 2;
    const q = courbe === 2 ? [(de[0] + vers[0]) / 2, Math.min(de[1], vers[1]) - 26] : [de[0], (de[1] * 0.35 + vers[1] * 0.65)];
    fleche.setAttribute('d', `M${de} Q${q} ${vers}`);
    pointe.setAttribute('transform', `translate(${vers}) rotate(${Math.atan2(vers[1] - q[1], vers[0] - q[0]) * 180 / Math.PI})`);
    clearTimeout(minuterie); if (!calme) minuterie = setTimeout(suivant, DUREE);
    if (rang) Ambiance.bruit('clic');
  }
  function suivant() { if (fini) return; if (++rang >= ETAPES.length) return arreter(); montrer(); }
  function arreter() { fini = true; clearTimeout(minuterie); boite.hidden = true; document.body.classList.remove('en-tuto'); try { localStorage.setItem('tutoriel-vu', '1'); } catch {} }
  function lancer() {
    if (selection) fermer(); if (depChoisi || fond === 'deps') changerFond('creatures');
    deplier(false); $t('#panneau').scrollTop = 0; $t('#bulle-plein').hidden = true; Reglages.fermer(); Monde.fermer();
    fini = false; rang = -1; boite.hidden = false; document.body.classList.add('en-tuto'); suivant();
  }
  boite.onclick = e => { if (e.target.closest('.passer')) arreter(); else suivant(); };
  addEventListener('keydown', e => { if (!fini && ['Escape', 'Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); e.key === 'Escape' ? arreter() : suivant(); } }, true);
  addEventListener('resize', () => { if (!fini) montrer(); });
  $t('#aide').onclick = lancer;
  document.querySelectorAll('.portes button').forEach(b => b.addEventListener('click', () => {
    let vu = false; try { vu = localStorage.getItem('tutoriel-vu') === '1'; } catch {}
    if (vu || location.hash.length > 1) return;
    const attendre = () => document.body.dataset.pret ? setTimeout(lancer, 1100) : setTimeout(attendre, 200); // la carte doit être dessinée
    attendre();
  }));
  return { lancer, arreter, ouvert: () => !fini };
})();
