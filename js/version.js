/* Version ordinateur ou téléphone. Chargé dans l'en-tête, avant l'affichage.
   À chaque ouverture, le seuil (#seuil) demande de choisir avant d'entrer ; l'appareil détecté sert à le dessiner
   et à mettre son bouton en avant. Pour changer ensuite, recharger la page. */
const Version = (() => {
  const petit = matchMedia('(max-width: 820px), (pointer: coarse) and (max-height: 520px)');
  const vue = document.querySelector('meta[name=viewport]');
  const large = Math.min(screen.width, screen.height) <= 820 ? 'width=1180' : 'width=device-width, initial-scale=1';
  let actuelle;

  function appliquer(v) {
    const change = actuelle && v !== actuelle;
    actuelle = v;
    document.documentElement.classList.toggle('tel', v === 'tel');
    vue.content = v === 'tel' ? 'width=device-width, initial-scale=1, viewport-fit=cover' : large; // sur un téléphone, page large que l'on peut pincer
    if (change) requestAnimationFrame(() => dispatchEvent(new Event('version')));
  }
  appliquer(petit.matches ? 'tel' : 'ordi');

  document.addEventListener('DOMContentLoaded', () => {
    const seuil = document.querySelector('#seuil'), derriere = document.querySelectorAll('#panneau, #scene, #commandes');
    derriere.forEach(e => { e.inert = true; });
    seuil.querySelectorAll('.portes button').forEach(b => {
      b.classList.toggle('conseil', b.value === actuelle);
      b.onclick = () => {
        appliquer(b.value);
        derriere.forEach(e => { e.inert = false; });
        seuil.classList.add('franchi');
        setTimeout(() => seuil.remove(), 900);
      };
    });
    appliquer(actuelle);
  });
  return { tel: () => actuelle === 'tel' };
})();
