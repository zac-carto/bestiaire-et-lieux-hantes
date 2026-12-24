/* Plein écran. Il se met tout seul au premier toucher ; le menu de départ dit d'avance comment en sortir.
   L'iPhone ne permet pas le plein écran à une page : on propose alors d'ajouter la carte à l'écran d'accueil. */
const Ecran = (() => {
  const racine = document.documentElement, $e = s => document.querySelector(s);
  const demande = racine.requestFullscreen || racine.webkitRequestFullscreen;
  const possible = !!demande && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true);
  const dedans = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const installee = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
  const tactile = matchMedia('(pointer: coarse)').matches;
  const sortie = () => T(!possible ? 'Votre téléphone ne le permet pas depuis une page. Touchez Partager, puis «\u00a0Sur l’écran d’accueil\u00a0»\u00a0: la carte s’ouvrira en grand.'
    : tactile ? 'Pour en sortir\u00a0: retouchez le petit bouton cadre sur la carte. La touche Retour du téléphone, elle, revient à l’action précédente.'
    : 'Pour en sortir\u00a0: touche Échap, ou le même bouton sur la carte.');
  // Au doigt, on garde la barre de navigation du téléphone (retour, accueil, applis)
  const entrer = () => { try { const p = demande.call(racine, { navigationUI: tactile ? 'show' : 'hide' }); p?.catch?.(() => {}); } catch {} };
  let parBouton = false, reprendre = false;
  const sortir = () => { parBouton = refuse = true; return (document.exitFullscreen || document.webkitExitFullscreen)?.call(document); };

  // Le navigateur n'accorde le plein écran qu'après un geste du visiteur : le premier toucher sur le menu de départ suffit.
  // S'il en sort lui-même, on ne le lui impose plus.
  let refuse = false;
  const note = $e('#seuil-note'), noter = () => { note.textContent = (possible ? T('Plein écran') + '. ' : '') + sortie(); };
  if (installee) note.hidden = true;
  $e('#seuil').addEventListener('click', () => { if (possible && !installee && !refuse && !dedans()) entrer(); });

  // Sur la carte : une bulle explique, puis on confirme
  const bouton = $e('#plein-ecran'), bulle = $e('#bulle-plein');
  const fermer = () => { bulle.hidden = true; bouton.setAttribute('aria-expanded', false); };
  function afficher() {
    const d = dedans();
    bouton.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><path d="${d ? 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6' : 'M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6'}"/></svg>`;
    bouton.title = T(d ? 'Quitter le plein écran' : 'Plein écran'); bouton.setAttribute('aria-label', bouton.title);
  }
  if (installee) bouton.hidden = true;
  bouton.onclick = () => {
    if (dedans()) return sortir();
    if (!bulle.hidden) return fermer();
    bulle.querySelector('p').textContent = sortie();
    bulle.querySelector('.oui').textContent = T(possible ? 'Passer en plein écran' : 'Compris');
    bulle.hidden = false; bouton.setAttribute('aria-expanded', true); bulle.querySelector('.oui').focus({ preventScroll: true });
  };
  bulle.querySelector('.oui').onclick = () => { fermer(); refuse = false; if (possible) entrer(); };
  bulle.querySelector('.non').onclick = () => { reprendre = false; fermer(); };
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, afficher);
  /* Sur Android, la touche Retour quitte d'office le plein écran : aucune page ne peut l'empêcher. On en fait un vrai retour
     (l'action précédente) et on y revient aussitôt si le navigateur l'accorde encore (un toucher de moins de cinq secondes),
     sinon au premier toucher, avant même que le doigt ait fini de cliquer. Seul le bouton cadre le quitte pour de bon.
     Une fois la carte installée sur l'écran d'accueil, elle n'a plus de barre d'adresse et Retour n'y change rien. */
  document.addEventListener('fullscreenchange', () => {
    if (dedans()) { parBouton = reprendre = false; return; }
    if (parBouton) { parBouton = false; return; }
    if (!Retour.doigt()) { refuse = true; return; }
    reprendre = true;
    if (navigator.userActivation?.isActive) entrer();
    setTimeout(() => { if (!document.hidden && !Retour.recent()) history.back(); }, 120);
  });
  for (const g of ['pointerup', 'touchend', 'click']) addEventListener(g, e => { if (reprendre && !dedans() && !e.target.closest?.('#plein-ecran, #bulle-plein, a')) entrer(); }, true); // « reprendre » retombe quand le plein écran est là
  // « Installer la carte » : proposé quand le navigateur le permet (Android, Chrome et Edge sur ordinateur)
  let offre;
  const installer = document.querySelectorAll('.installer');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offre = e; installer.forEach(b => { b.hidden = false; }); });
  addEventListener('appinstalled', () => installer.forEach(b => { b.hidden = true; }));
  installer.forEach(b => { b.onclick = async e => { e.stopPropagation(); await offre?.prompt(); offre = null; installer.forEach(x => { x.hidden = true; }); }; });
  afficher(); noter(); addEventListener('langue', () => { afficher(); noter(); fermer(); });
  return { dedans };
})();
