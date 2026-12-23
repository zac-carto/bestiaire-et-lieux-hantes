/* Plein écran. On explique comment en sortir AVANT d'y entrer : sur le seuil, puis dans la bulle du bouton de la carte.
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
  const sortir = () => { parBouton = true; return (document.exitFullscreen || document.webkitExitFullscreen)?.call(document); };

  // Sur le seuil : un interrupteur, lu quand on choisit ordinateur ou téléphone
  const choix = $e('#seuil-plein'), note = $e('#seuil-note');
  let voulu = false;
  if (installee) $e('.plein-seuil').hidden = true;
  choix.onclick = () => { voulu = !voulu && possible; choix.setAttribute('aria-checked', voulu); note.textContent = sortie(); note.hidden = false; };
  document.querySelectorAll('.portes button').forEach(b => b.addEventListener('click', () => { if (voulu) entrer(); }));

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
  bulle.querySelector('.oui').onclick = () => { fermer(); if (possible) entrer(); };
  bulle.querySelector('.non').onclick = () => { reprendre = false; fermer(); };
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, afficher);
  // Sur Android, la touche Retour quitte d'office le plein écran, sans prévenir la page. On en fait un vrai retour
  // (l'action précédente), et le plein écran revient au toucher suivant. Seul le bouton cadre le quitte pour de bon.
  document.addEventListener('fullscreenchange', () => {
    if (dedans()) { parBouton = reprendre = false; return; }
    if (parBouton) { parBouton = false; return; }
    if (!Retour.doigt()) return;
    reprendre = true;
    setTimeout(() => { if (!document.hidden && !Retour.recent()) history.back(); }, 120);
  });
  addEventListener('click', e => { if (reprendre && !dedans() && !e.target.closest?.('#plein-ecran, #bulle-plein, a')) { reprendre = false; entrer(); } }, true);
  afficher(); addEventListener('langue', () => { afficher(); note.textContent = sortie(); fermer(); });
  return { dedans };
})();
