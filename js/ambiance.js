/* Ambiance sonore : sons/angoisse.mp3 en boucle. Le morceau commence et finit en fondu de 8 s ;
   deux lecteurs se relaient pour que la boucle ne s'entende pas. */
(() => {
  const FONDU = 8, VOLUME = 0.85;
  const bouton = document.querySelector('#son');
  const lecteurs = [0, 1].map(() => { const a = new Audio(); a.preload = 'none'; a.src = 'sons/angoisse.mp3'; a.volume = VOLUME; return a; });
  let actuel = 0, joue = false, voulu = true, enCours = false;
  try { voulu = localStorage.getItem('son') !== 'non'; } catch {}

  const afficher = () => { bouton.textContent = joue ? 'Couper le son' : 'Mettre le son'; };
  lecteurs.forEach((a, i) => a.addEventListener('timeupdate', () => {
    if (!joue || i !== actuel || !a.duration || a.currentTime < a.duration - FONDU) return;
    actuel = 1 - i; lecteurs[actuel].currentTime = 0; lecteurs[actuel].play().catch(() => {});
  }));
  async function lancer() {
    if (joue || enCours) return;
    enCours = true;
    try { await lecteurs[actuel].play(); joue = true; GESTES.forEach(g => removeEventListener(g, auGeste, true)); } catch {} // refusé tant que la page n'a reçu aucun geste
    enCours = false; afficher();
  }
  function couper() { joue = false; lecteurs.forEach(a => a.pause()); afficher(); }
  const retenir = v => { voulu = v; try { localStorage.setItem('son', v ? 'oui' : 'non'); } catch {} };

  // Les navigateurs interdisent le son avant un premier geste : on part donc au premier clic, toucher ou appui de touche.
  const GESTES = ['pointerdown', 'pointerup', 'click', 'keydown'];
  function auGeste(e) { if (voulu && !(e.target instanceof Element && e.target.closest('#son'))) lancer(); }
  GESTES.forEach(g => addEventListener(g, auGeste, true));
  bouton.onclick = () => { if (joue) { retenir(false); couper(); } else { retenir(true); lancer(); } };
  document.addEventListener('visibilitychange', () => { // silence quand l'onglet est caché
    if (!joue) return;
    if (document.hidden) lecteurs.forEach(a => a.pause()); else lecteurs[actuel].play().catch(couper);
  });
  afficher();
  if (voulu) lancer();
})();
