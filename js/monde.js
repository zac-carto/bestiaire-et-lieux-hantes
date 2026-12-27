/* Le petit volet « continent et pays ». Deux exemplaires : sur le menu de départ et sur la carte. */
const Monde = (() => {
  const dessin = c => Drapeau(c) || `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${Pays.FICHES[c].dessin}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
  const CHEVRON = '<svg class="chevron" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
  const boites = [...document.querySelectorAll('.monde:not(.du-quiz)')];
  let continent = Pays.fiche().continent; // le continent déplié
  let ailleurs = null; // le pays dont les territoires lointains sont dépliés
  const pluriel = (n, un, des) => T(n > 1 ? des : un, { n });

  // Sous un pays, ses territoires lointains : un bandeau fermé, qu'on déplie
  function bandeau(c, p, v) {
    const l = Pays.territoires(c), o = v.ailleurs === c; if (!l.length) return '';
    return `<div class="outre-mer"><button type="button" class="bandeau" data-ailleurs="${c}" aria-expanded="${o}"><b>${T(p.ailleurs)}</b><small>${l.length}</small>${CHEVRON}</button><div${o ? '' : ' hidden'}>${l.map(([k, t]) => `<button type="button" data-om="${k}" aria-pressed="${v.om === k}">${Drapeau(c + '-' + k)}<b>${T(t.nom)}</b></button>`).join('')}</div></div>`;
  }
  // La liste monde, continents, pays, territoires. v : { code et om choisis, continent et ailleurs dépliés, monde : ligne « le monde entier » }. Le quiz s'en sert aussi.
  const comptes = f => `<small>${pluriel(f.creatures, '{n} créature', '{n} créatures')}, ${pluriel(f.lieux, '{n} lieu', '{n} lieux')}</small>`;
  const liste = v => `${v.monde ? `<button type="button" class="tout" data-monde aria-pressed="${v.code === 'monde'}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c-7 6-7 13 0 19M12 2.5c7 6 7 13 0 19"/></svg><b>${T('Le monde entier')}</b></button>` : ''}${Pays.CONTINENTS.map(([cle, nom]) => {
    const pays = Object.entries(Pays.LISTE).filter(([, p]) => p.continent === cle), deplie = cle === v.continent && pays.length, choisi = c => c === v.code && !v.om;
    if (cle === 'mers') return `<div class="continent"><div class="tete-continent"><button type="button" class="un-pays seul" data-pays="xw" aria-pressed="${choisi('xw')}">${dessin('xw')}<b>${T(nom)}</b>${comptes(pays[0][1])}</button></div></div>`;
    return `<div class="continent${pays.length ? '' : ' vide'}">${pays.length ? `<div class="tete-continent"><button type="button" class="un-pays" data-pays="${cle}" aria-pressed="${choisi(cle)}">${dessin(cle)}<b>${T(nom)}</b>${comptes(Pays.FICHES[cle])}</button><button type="button" data-continent="${cle}" aria-expanded="${!!deplie}" aria-label="${T(nom)}">${CHEVRON}</button></div>` : `<button type="button" disabled><b>${T(nom)}</b><span>${T('bientôt')}</span></button>`}
      <div class="ses-pays"${deplie ? '' : ' hidden'}>${pays.sort((a, b) => T(a[1].nom).localeCompare(T(b[1].nom), Langue.code())).map(([c, p]) => `<button type="button" class="un-pays" data-pays="${c}" aria-pressed="${choisi(c)}">${dessin(c)}<b>${T(p.nom)}</b>${comptes(p)}</button>${bandeau(c, p, v)}`).join('')}</div></div>`;
  }).join('')}`;
  function ecrire() {
    for (const m of boites) {
      const ouvert = m.classList.contains('ouvert');
      m.innerHTML = `<button type="button" class="ici" aria-expanded="${ouvert}" aria-label="${T('Changer de pays')}" title="${T('Changer de pays')}">${dessin(Pays.code())}<b>${T(Pays.fiche().nom)}</b>${CHEVRON}</button>
        <div class="volet" role="dialog" aria-label="${T('Continent et pays')}"${ouvert ? '' : ' hidden'}><h2>${T('Continent et pays')}</h2>${liste({ code: Pays.code(), continent, ailleurs, monde: !m.closest('#seuil') })}</div>`;
    }
  }
  const ouvert = () => boites.some(m => m.classList.contains('ouvert'));
  function fermer() { if (!ouvert()) return; boites.forEach(m => m.classList.remove('ouvert')); ecrire(); }
  boites.forEach(m => {
    m.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('ici')) { const o = !m.classList.contains('ouvert'); fermer(); if (o) { Reglages.fermer(); document.querySelector('#bulle-plein').hidden = true; continent = Pays.fiche().continent; ailleurs = null; m.classList.add('ouvert'); } ecrire(); m.querySelector('.ici').focus({ preventScroll: true }); return Ambiance.bruit('clic'); }
      if ('monde' in b.dataset) { fermer(); return leMonde(); }
      if (b.dataset.continent) { continent = continent === b.dataset.continent ? null : b.dataset.continent; ecrire(); m.querySelector(`[data-continent="${b.dataset.continent}"]`).focus({ preventScroll: true }); return Ambiance.bruit('page'); }
      if (b.dataset.ailleurs) { ailleurs = ailleurs === b.dataset.ailleurs ? null : b.dataset.ailleurs; const h = m.querySelector('.volet').scrollTop; ecrire(); m.querySelector('.volet').scrollTop = h; m.querySelector(`[data-ailleurs="${b.dataset.ailleurs}"]`).focus({ preventScroll: true }); return Ambiance.bruit('page'); }
      if (b.dataset.om) { fermer(); return voirOutreMer(b.dataset.om); }
      if (b.dataset.pays) {
        const c = b.dataset.pays;
        if (c === Pays.code()) return fermer();
        b.classList.add('charge'); Ambiance.bruit('page');
        try { await changerPays(c); fermer(); m.querySelector('.ici').focus({ preventScroll: true }); } catch (err) { console.warn(err); b.classList.remove('charge'); b.querySelector('small').textContent = T('Pas de connexion. Réessayez.'); }
      }
    };
  });
  addEventListener('langue', ecrire);
  document.addEventListener('pointerdown', e => { if (ouvert() && !e.target.closest('.monde')) fermer(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && ouvert()) { e.stopImmediatePropagation(); fermer(); } }, true);
  ecrire();
  return { ouvert, fermer, ecrire, liste, dessin, CHEVRON };
})();
