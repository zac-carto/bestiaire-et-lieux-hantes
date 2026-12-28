/* Langues : le français est dans la page et dans js/donnees.js, les autres dans langues/xx.js (chargées à la demande).
   T('texte français') rend la traduction, ou le français si elle manque. {n} est remplacé par une valeur.
   Dans index.html, data-t traduit le contenu d'un élément, data-tl son étiquette (aria-label et bulle).
   Pour corriger une traduction : donnees/langues/xx.txt et xx.json, puis python construire_langues.py. */
const Langue = (() => {
  const NOMS = NOMS_LANGUES; // js/pays.js
  const HTML = { zh: 'zh-Hans', no: 'nb' };
  let code = 'fr', voulue; // la langue affichée, et celle que le visiteur a choisie : tous les pays n'ont pas toutes les langues
  const offertes = () => Pays.fiche().langues, permise = c => offertes().includes(c) ? c : c === 'br' ? 'fr' : 'en';
  const T = (cle, v = {}, k = cle.replace(/\u00a0/g, ' ').trim()) => (Pays.ui(code, k) ?? LANGUES[code]?.ui[k] ?? DEFAUT[k] ?? cle).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  const DEFAUT = { 'titre-page': 'Bestiaire et lieux hantés', equivalent: 'Image équivalente : une créature ou un lieu proche, d’une autre tradition.' };
  const fiche = id => (code === 'fr' ? null : Pays.paysDe(id) === 'fr' ? LANGUES[code]?.fiches && Object.keys(LANGUES[code].fiches).length ? LANGUES[code].fiches : LANGUES.en?.fiches : DONNEES[Pays.paysDe(id)]?.fiches?.[code] || DONNEES[Pays.paysDe(id)]?.fiches?.en)?.[id]; // [nom, récit, si vous le croisez, ce qu'on en sait, lieu]
  function appliquer() {
    document.documentElement.lang = HTML[code] || code;
    document.querySelectorAll('[data-t]').forEach(e => { e._fr ??= e.innerHTML; const t = T(e.dataset.t || e._fr); e.innerHTML = t === e.dataset.t ? e._fr : t; });
    document.querySelectorAll('[data-tl]').forEach(e => { e.setAttribute('aria-label', T(e.dataset.tl)); if (e.title) e.title = T(e.dataset.tl); });
    document.querySelectorAll('.langues button').forEach(b => { b.setAttribute('aria-pressed', b.value === code); b.hidden = !offertes().includes(b.value); });
    dispatchEvent(new Event('langue'));
  }
  const charger = c => c === 'fr' || LANGUES[c] ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = `langues/${c}.js?` + (document.querySelector('script[src*="js/langues.js"]').src.split('?')[1] || ''); s.onload = ok; s.onerror = ko; document.head.append(s); });
  async function choisir(c, garder = true) {
    if (!NOMS[c]) return;
    voulue = c; const b = permise(c);
    try { await Promise.all([charger(b), Pays.charger(Pays.code(), b)]); } catch { return; }
    if (voulue !== c) return; // une autre langue a été demandée entre-temps
    code = b; if (garder) try { localStorage.setItem('langue', c); } catch {}
    appliquer();
  }
  const pourPays = () => choisir(voulue || 'fr', false); // on vient de changer de pays
  document.querySelectorAll('.langues').forEach(d => {
    d.innerHTML = Object.entries(NOMS).map(([c, n]) => `<button type="button" value="${c}" lang="${HTML[c] || c}" aria-pressed="${c === 'fr'}">${n}</button>`).join('');
    d.querySelectorAll('button').forEach(b => { b.hidden = !offertes().includes(b.value); });
    d.onclick = e => { const b = e.target.closest('button'); if (b) choisir(b.value); };
  });
  const siecle = t => {
    const propres = Pays.donnees()?.mots?.[code]; if (propres?.[t]) return propres[t];
    // // « XIXe siècle (George Sand) » : le siècle et les mots courants se traduisent, le reste ne change pas
    if (code === 'fr' || !t) return t;
    const R = { I: 1, V: 5, X: 10 }, nb = r => [...r].reduce((s, c, i, a) => s + (R[c] < (R[a[i + 1]] || 0) ? -R[c] : R[c]), 0);
    let s = t.replace(/([IVX]+)e-([IVX]+)e siècle/, (_, a, b) => T('siecles', { a: nb(a), b: nb(b), A: a, B: b, c: nb(a) - 1, d: nb(b) - 1 })).replace(/([IVX]+)e siècle/, (_, a) => T('siecle', { a: nb(a), A: a, c: nb(a) - 1, e: ['th', 'st', 'nd', 'rd'][nb(a) % 10 < 4 && (nb(a) < 4 || nb(a) > 20) ? nb(a) % 10 : 0] }));
    for (const m of ['Conte recueilli au', 'Début du', 'début du', 'Fin du', 'fin du', 'Vers l\'an mil', 'Vers', 'vers', 'avant J.-C.', 'Avant', 'avant', 'Depuis', 'Moyen Âge', 'Tradition orale', 'Tradition provençale', 'Tradition lorraine', 'Tradition alsacienne', 'Tradition pyrénéenne', 'Tradition comtoise', 'Tradition bretonne', 'Tradition bigourdane', 'Tradition corse', 'Tradition normande', 'Tradition morvandelle', 'Tradition quercynoise', 'Tradition locale', 'Antiquité', 'selon la légende', 'Légende dorée', 'légende', 'tradition', 'publication', 'premier texte', 'premier témoignage', 'effigie en bois', 'construction', 'ballade publiée', 'procès de Nantes', 'frères Grimm', 'Date inconnue', 'sans date', 'Domaine public', 'Sans restriction connue', 'Licence Art Libre', 'années']) {
      const u = Pays.donnees()?.mots?.[code]?.[m] ?? LANGUES[code].mots?.[m]; if (u !== undefined) s = s.replace(m, u);
    }
    return s.replace(/ {2,}/g, ' ').trim();
  };
  const depart = LANGUE_DEPART; voulue = depart; if (depart !== 'fr') choisir(depart, false);
  if (Pays.code() !== 'fr') addEventListener('DOMContentLoaded', () => { Pays.donnees(); appliquer(); }); // une fois toutes les données lues : un continent en réunit plusieurs
  return { T, choisir, pourPays, charger, permise, voulue: () => voulue, fiche, siecle, code: () => code, appliquer };
})();
const T = Langue.T;
