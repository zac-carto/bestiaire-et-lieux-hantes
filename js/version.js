/* Ordinateur ou téléphone : la page le reconnaît seule et suit la fenêtre (rotation, réduction). Chargé dans l'en-tête,
   avant l'affichage. Le menu de départ (#seuil) sert à choisir la langue, puis à entrer. */
const Version = (() => {
  const doigt = matchMedia('(pointer: coarse)'), etroit = matchMedia('(max-width: 820px)');
  const vue = document.querySelector('meta[name=viewport]');
  // Un écran tactile de la taille d'une main, même si le navigateur demande la « version pour ordinateur » ; ou une fenêtre étroite
  const detecter = () => doigt.matches && Math.min(screen.width, screen.height) <= 600 || etroit.matches ? 'tel' : 'ordi';
  let actuelle;

  const derriere = () => document.querySelectorAll('#panneau, #scene, #commandes'), seuil = () => document.querySelector('#seuil');
  function entrer() { // on quitte le menu de départ
    derriere().forEach(e => { e.inert = false; });
    seuil().classList.add('franchi');
    setTimeout(() => { if (seuil().classList.contains('franchi')) seuil().hidden = true; }, 900);
  }
  function menu() { // et on y revient
    seuil().hidden = false; derriere().forEach(e => { e.inert = true; });
    requestAnimationFrame(() => seuil().classList.remove('franchi'));
  }
  function appliquer() {
    const v = detecter(); if (v === actuelle) return;
    const change = !!actuelle; actuelle = v;
    document.documentElement.classList.toggle('tel', v === 'tel');
    vue.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
    if (change) requestAnimationFrame(() => dispatchEvent(new Event('version')));
  }
  appliquer();
  for (const m of [doigt, etroit]) m.addEventListener('change', appliquer);

  document.addEventListener('DOMContentLoaded', () => {
    derriere().forEach(e => { e.inert = true; });
    seuil().querySelector('.portes button').onclick = entrer;
  });
  return { tel: () => actuelle === 'tel', entrer, menu };
})();
