/* La touche « retour » du téléphone : elle défait la dernière action faite sur la carte (fiche, département, onglet,
   filtre, quiz, combat, paramètres, image agrandie), une à une, puis ramène au menu de départ (langue, ordinateur ou téléphone).
   Elle ne quitte pas le plein écran : c'est le rôle du petit bouton cadre (voir js/ecran.js).
   Chaque action ajoute une étape à l'historique du navigateur, avec l'état de la carte à ce moment-là. */
const Retour = (() => {
  const doigt = matchMedia('(pointer: coarse)').matches;
  const image = () => document.querySelector('.portrait'), quiz = document.querySelector('#quiz'), volet = () => document.body.classList.contains('deplie');
  const etat = () => ({ pays: Pays.code(), monde: Monde.ouvert(), fond, dep: depChoisi, sel: selection, plein: !!(selection && image()?.classList.contains('plein')), volet: !selection && volet(), quiz: quiz.open, qc: quiz.open && Quiz.choixOuvert(), reg: Reglages.ouvert(), combat: Combat.phase(), fam: actives.size === CLES.length ? '' : [...actives].sort().join() });
  const pareil = (a, b) => !!a && !!b && Object.keys(a).every(k => a[k] === b[k]);
  const adresse = () => location.pathname + location.search + (selection ? '#' + selection : Pays.adresse());
  const vues = new Map(); // position de la carte et de la liste à chaque étape
  let entre = false, attendu = false, dernier = 0;

  // Après chaque geste, on regarde si l'état a changé
  function noter() {
    if (!entre || attendu) return;
    const e = etat(), h = history.state || {};
    if (pareil(e, h.etat)) return;
    if (pareil(e, h.avant)) { attendu = true; return history.back(); } // refermer, c'est revenir : pas d'étape en double
    history.pushState({ n: (h.n || 0) + 1, etat: e, avant: h.etat || null }, '', adresse());
  }
  const bientot = () => setTimeout(noter, 0);
  for (const t of ['click', 'pointerup', 'keyup']) addEventListener(t, bientot, true);
  quiz.addEventListener('close', bientot); document.querySelector('#combat').addEventListener('close', bientot);

  // Remet la carte dans l'état d'une étape
  function remettre(e, n) {
    if (e.pays !== Pays.code()) { attendu = true; return changerPays(e.pays).then(() => { attendu = false; remettre(e, n); }, () => { attendu = false; }); }
    if (!e.monde) Monde.fermer();
    if (quiz.open && !e.quiz) quiz.close();
    if (!e.qc) Quiz.fermerChoix();
    if (Combat.phase() !== (e.combat || '')) Combat.aller(e.combat);
    if (Reglages.ouvert() !== !!e.reg) e.reg ? Reglages.ouvrir() : Reglages.fermer();
    const fam = e.fam ? e.fam.split(',') : CLES;
    if (fam.length !== actives.size || fam.some(f => !actives.has(f))) { actives.clear(); fam.forEach(f => actives.add(f)); Ambiance.bruit('famille'); filtrer(); }
    if (selection && !e.sel) fermer();
    if (fond !== e.fond) changerFond(e.fond);
    if (depChoisi !== e.dep) choisirDep(e.dep, !e.sel);
    if (e.sel && selection !== e.sel) ouvrir(e.sel);
    if (e.sel && image() && image().classList.contains('plein') !== e.plein) document.querySelector('#agrandir').click();
    if (!e.sel) {
      deplier(e.volet);
      const v = vues.get(n);
      if (v) { document.querySelector('#panneau').scrollTop = e.volet ? v.liste : 0; if (v.centre && !e.dep) carte.easeTo({ center: v.centre, zoom: v.zoom, padding: 0, duration: calme ? 0 : 700 }); }
    }
    if (e.quiz && !quiz.open) document.querySelector('#ouvrir-quiz').click();
  }
  addEventListener('popstate', ev => {
    dernier = Date.now();
    const h = ev.state;
    if (attendu) { attendu = false; return bientot(); }
    if (!h) return; // adresse tapée à la main : hashchange s'en occupe
    if (h.n > 0 && !entre) { entre = true; Version.entrer(); } // « suivant » depuis le menu de départ
    if (!entre) return;
    if (Tutoriel.ouvert()) { Tutoriel.arreter(); return history.forward(); }
    if (h.n === 0) { if (quiz.open) quiz.close(); Combat.aller(''); Reglages.fermer(); Monde.fermer(); entre = false; return Version.menu(); }
    if (h.etat && !pareil(h.etat, etat())) remettre(h.etat, h.n);
  });

  // Mémoire de la position, étape par étape
  const suivre = () => {
    if (typeof carte === 'undefined' || !carte) return setTimeout(suivre, 300);
    carte.on('moveend', () => { const n = history.state?.n; if (n && !selection) vues.set(n, { ...vues.get(n), centre: carte.getCenter(), zoom: carte.getZoom() }); });
    document.querySelector('#panneau').addEventListener('scroll', e => { const n = history.state?.n; if (n && !selection && volet() && history.state.etat?.volet) vues.set(n, { ...vues.get(n), liste: e.target.scrollTop }); }, { passive: true });
  };
  suivre();

  // On entre : l'étape zéro, derrière, est le menu de départ
  document.querySelectorAll('.portes button').forEach(b => b.addEventListener('click', () => {
    entre = true;
    history.replaceState({ n: 0 }, '', adresse());
    history.pushState({ n: 1, etat: etat(), avant: null }, '', adresse());
  }));
  const menu = () => history.state?.n > 0 ? history.go(-history.state.n) : Version.menu();
  return { menu, noter: bientot, doigt: () => mobile() || doigt, recent: () => Date.now() - dernier < 400 };
})();
