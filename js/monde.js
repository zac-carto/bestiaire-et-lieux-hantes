/* Le petit volet « continent et pays ». Deux exemplaires : sur le menu de départ et sur la carte. */
const Monde = (() => {
  const dessin = c => Drapeau(c) || `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${Pays.FICHES[c].dessin}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
  const CHEVRON = '<svg class="chevron" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
  const boites = [...document.querySelectorAll('.monde')];
  let continent = Pays.fiche().continent; // le continent déplié
  const pluriel = (n, un, des) => T(n > 1 ? des : un, { n });

  function ecrire() {
    for (const m of boites) {
      const ouvert = m.classList.contains('ouvert');
      m.innerHTML = `<button type="button" class="ici" aria-expanded="${ouvert}" aria-label="${T('Changer de pays')}" title="${T('Changer de pays')}">${dessin(Pays.code())}<b>${T(Pays.fiche().nom)}</b>${CHEVRON}</button>
        <div class="volet" role="dialog" aria-label="${T('Continent et pays')}"${ouvert ? '' : ' hidden'}><h2>${T('Continent et pays')}</h2>${m.closest('#seuil') ? '' : `<button type="button" class="tout" data-monde><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c-7 6-7 13 0 19M12 2.5c7 6 7 13 0 19"/></svg><b>${T('Le monde entier')}</b></button>`}${Pays.CONTINENTS.map(([cle, nom]) => {
        const pays = Object.entries(Pays.LISTE).filter(([, p]) => p.continent === cle), deplie = cle === continent && pays.length;
        return `<div class="continent${pays.length ? '' : ' vide'}">${pays.length ? `<div class="tete-continent"><button type="button" class="un-pays" data-pays="${cle}" aria-pressed="${cle === Pays.code()}">${dessin(cle)}<b>${T(nom)}</b><small>${pluriel(Pays.FICHES[cle].creatures, '{n} créature', '{n} créatures')}, ${pluriel(Pays.FICHES[cle].lieux, '{n} lieu', '{n} lieux')}</small></button><button type="button" data-continent="${cle}" aria-expanded="${!!deplie}" aria-label="${T(nom)}">${CHEVRON}</button></div>` : `<button type="button" disabled><b>${T(nom)}</b><span>${T('bientôt')}</span></button>`}
          <div class="ses-pays"${deplie ? '' : ' hidden'}>${pays.sort((a, b) => T(a[1].nom).localeCompare(T(b[1].nom), Langue.code())).map(([c, p]) => `<button type="button" class="un-pays" data-pays="${c}" aria-pressed="${c === Pays.code()}">${dessin(c)}<b>${T(p.nom)}</b><small>${pluriel(p.creatures, '{n} créature', '{n} créatures')}, ${pluriel(p.lieux, '{n} lieu', '{n} lieux')}</small></button>${c === 'fr' ? `<div class="outre-mer"><span>${T('Outre-mer')}</span>${Object.entries(Pays.OUTRE_MER).map(([k, o]) => `<button type="button" data-om="${k}">${Drapeau('fr-' + k)}<b>${T(o.nom)}</b></button>`).join('')}</div>` : ''}`).join('')}</div></div>`;
      }).join('')}</div>`;
    }
  }
  const ouvert = () => boites.some(m => m.classList.contains('ouvert'));
  function fermer() { if (!ouvert()) return; boites.forEach(m => m.classList.remove('ouvert')); ecrire(); }
  boites.forEach(m => {
    m.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('ici')) { const o = !m.classList.contains('ouvert'); fermer(); if (o) { Reglages.fermer(); document.querySelector('#bulle-plein').hidden = true; continent = Pays.fiche().continent; m.classList.add('ouvert'); } ecrire(); m.querySelector('.ici').focus({ preventScroll: true }); return Ambiance.bruit('clic'); }
      if ('monde' in b.dataset) { fermer(); return leMonde(); }
      if (b.dataset.continent) { continent = continent === b.dataset.continent ? null : b.dataset.continent; ecrire(); m.querySelector(`[data-continent="${b.dataset.continent}"]`).focus({ preventScroll: true }); return Ambiance.bruit('page'); }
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
  return { ouvert, fermer, ecrire };
})();
