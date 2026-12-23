/* Paramètres : langue, musique, bruitages, tutoriel, retour au menu de départ. */
const Reglages = (() => {
  const boite = document.querySelector('#reglages'), bouton = document.querySelector('#parametres');
  const ouvert = () => !boite.hidden;
  const ouvrir = () => { Monde.fermer(); document.querySelector('#bulle-plein').hidden = true; boite.hidden = false; boite.scrollTop = 0; bouton.setAttribute('aria-expanded', true); };
  const fermer = () => { boite.hidden = true; bouton.setAttribute('aria-expanded', false); };
  bouton.onclick = () => { ouvert() ? fermer() : ouvrir(); Ambiance.bruit('clic'); };
  document.querySelector('#fermer-reglages').onclick = fermer;
  document.querySelector('#menu-depart').onclick = () => { fermer(); Retour.menu(); };
  document.querySelector('#plein-ecran').addEventListener('click', fermer);
  document.querySelector('#scene').addEventListener('pointerdown', fermer);
  addEventListener('keydown', e => { if (e.key === 'Escape' && ouvert()) { e.stopImmediatePropagation(); fermer(); bouton.focus(); } }, true);
  return { ouvert, ouvrir, fermer };
})();
