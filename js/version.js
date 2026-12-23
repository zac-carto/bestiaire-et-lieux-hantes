/* Version ordinateur ou téléphone. Chargé dans l'en-tête, avant l'affichage.
   À chaque ouverture, le seuil (#seuil) demande de choisir avant d'entrer ; l'appareil détecté sert à le dessiner
   et à mettre son bouton en avant. Pour changer ensuite : bouton Paramètres, ou retour au menu de départ. */
const Version = (() => {
  const petit = matchMedia('(max-width: 820px), (pointer: coarse) and (max-height: 520px)');
  const vue = document.querySelector('meta[name=viewport]');
  const large = Math.min(screen.width, screen.height) <= 820 ? 'width=1180' : 'width=device-width, initial-scale=1';
  let actuelle;

  const derriere = () => document.querySelectorAll('#panneau, #scene, #commandes'), seuil = () => document.querySelector('#seuil');
  function entrer(v) { // on quitte le menu de départ
    appliquer(v || actuelle);
    derriere().forEach(e => { e.inert = false; });
    seuil().classList.add('franchi');
    setTimeout(() => { if (seuil().classList.contains('franchi')) seuil().hidden = true; }, 900);
  }
  function menu() { // et on y revient
    seuil().hidden = false; derriere().forEach(e => { e.inert = true; });
    seuil().querySelectorAll('.portes button').forEach(b => b.classList.toggle('conseil', b.value === actuelle));
    requestAnimationFrame(() => seuil().classList.remove('franchi'));
  }

  function appliquer(v) {
    const change = actuelle && v !== actuelle;
    actuelle = v;
    document.documentElement.classList.toggle('tel', v === 'tel');
    vue.content = v === 'tel' ? 'width=device-width, initial-scale=1, viewport-fit=cover' : large; // sur un téléphone, page large que l'on peut pincer
    if (change) requestAnimationFrame(() => dispatchEvent(new Event('version')));
  }
  appliquer(petit.matches ? 'tel' : 'ordi');

  document.addEventListener('DOMContentLoaded', () => {
    derriere().forEach(e => { e.inert = true; });
    seuil().querySelectorAll('.portes button').forEach(b => {
      b.classList.toggle('conseil', b.value === actuelle);
      b.onclick = () => entrer(b.value);
    });
    appliquer(actuelle);
  });
  return { tel: () => actuelle === 'tel', appliquer, entrer, menu };
})();
