/* Ambiance sonore : sons/angoisse.mp3 en boucle, lancée à l'ouverture de la page.
   Les navigateurs refusent souvent le son avant un premier geste : dans ce cas, elle part au clic qui choisit la version.
   Le morceau commence et finit en fondu de 8 s ; deux lecteurs se relaient pour que la boucle ne s'entende pas. */
(() => {
  const FONDU = 8, VOLUME = 0.85;
  const bouton = document.querySelector('#son');
  const lecteurs = [0, 1].map(() => { const a = new Audio(); a.preload = 'auto'; a.src = 'sons/angoisse.mp3'; a.volume = VOLUME; return a; });
  let actuel = 0, joue = false, muet = false, enCours = false;
  const HP = '<path d="M3 9v6h4l5 5V4L7 9z" fill="currentColor"/>';
  const icone = trait => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${HP}<path d="${trait}"/></svg>`;

  function afficher() {
    bouton.innerHTML = icone(muet ? 'M16 9l6 6M22 9l-6 6' : 'M15.5 9a4.5 4.5 0 0 1 0 6M18.5 6a9 9 0 0 1 0 12');
    bouton.title = muet ? 'Remettre le son' : 'Couper le son';
    bouton.setAttribute('aria-label', bouton.title);
  }
  lecteurs.forEach((a, i) => a.addEventListener('timeupdate', () => {
    if (!joue || i !== actuel || !a.duration || a.currentTime < a.duration - FONDU) return;
    actuel = 1 - i; lecteurs[actuel].currentTime = 0; lecteurs[actuel].play().catch(() => {});
  }));
  const GESTES = ['pointerdown', 'pointerup', 'click', 'keydown'];
  async function lancer() {
    if (joue || enCours || muet) return;
    enCours = true;
    try { await lecteurs[actuel].play(); joue = true; GESTES.forEach(g => removeEventListener(g, lancer, true)); if (muet) couper(); } catch {}
    enCours = false;
  }
  function couper() { joue = false; lecteurs.forEach(a => a.pause()); }
  GESTES.forEach(g => addEventListener(g, lancer, true));
  bouton.onclick = () => { muet = !muet; if (muet) couper(); else lancer(); afficher(); };
  document.addEventListener('visibilitychange', () => { // silence quand l'onglet est caché
    if (!joue) return;
    if (document.hidden) lecteurs.forEach(a => a.pause()); else lecteurs[actuel].play().catch(() => {});
  });
  afficher();
  lancer();
})();
