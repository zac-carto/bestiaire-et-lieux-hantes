/* Ambiance sonore : sons/angoisse.mp3 en boucle, lancée à l'ouverture de la page.
   Les navigateurs refusent souvent le son avant un premier geste : dans ce cas, elle part au clic qui choisit la version.
   Le morceau commence et finit en fondu de 8 s ; deux lecteurs se relaient pour que la boucle ne s'entende pas.
   Les cris des créatures (js/cris.js) passent par-dessus : la musique baisse le temps du cri.
   Pendant le questionnaire, la musique passe à l'arrière-plan : Ambiance.attenuer(true). */
const Ambiance = (() => {
  const FONDU = 8, VOLUME = 0.85, VOLUME_BAS = 0.16, VOLUME_CRI = 0.38;
  const bouton = document.querySelector('#son');
  const lecteurs = [0, 1].map(() => { const a = new Audio(); a.preload = 'auto'; a.src = 'sons/angoisse.mp3'; a.volume = VOLUME; return a; });
  const effets = Object.fromEntries(['juste', 'faux'].map(n => { const a = new Audio(); a.preload = 'auto'; a.src = `sons/${n}.mp3`; return [n, a]; }));
  lecteurs[0].volume = 0.5; const reglable = lecteurs[0].volume === 0.5; lecteurs[0].volume = VOLUME; // sur iPhone, une page ne peut pas régler le volume
  let bas = false, minuterie;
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
    if (joue || enCours || muet || (bas && !reglable)) return;
    enCours = true;
    try { await lecteurs[actuel].play(); joue = true; GESTES.forEach(g => removeEventListener(g, lancer, true)); if (muet) couper(); } catch {}
    enCours = false;
  }
  function couper() { joue = false; lecteurs.forEach(a => a.pause()); }
  const cri = new Audio(), tours = new Map(); // un seul lecteur : un nouveau cri coupe le précédent
  let crie = false;
  function fondre() {
    if (!reglable) return;
    const depart = lecteurs[0].volume, but = bas ? VOLUME_BAS : crie ? VOLUME_CRI : VOLUME, duree = crie ? 200 : 900, t0 = performance.now();
    clearInterval(minuterie);
    minuterie = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / duree);
      lecteurs.forEach(a => { a.volume = depart + (but - depart) * k; });
      if (k === 1) clearInterval(minuterie);
    }, 40);
  }
  ['ended', 'pause', 'error'].forEach(e => cri.addEventListener(e, () => { if (crie && (e !== 'pause' || cri.paused)) { crie = false; fondre(); } }));
  function crier(c) {
    if (muet || !document.querySelector('#seuil.franchi') && document.querySelector('#seuil')) return;
    const liste = CRIS_PROPRES[c.id] || CRIS[c.famille];
    const n = tours.get(c.id) ?? (CRIS_PROPRES[c.id] ? 0 : Math.floor(Math.random() * liste.length));
    tours.set(c.id, n + 1);
    cri.src = `sons/cris/${liste[n % liste.length]}.mp3`;
    cri.play().then(() => { crie = true; fondre(); }).catch(() => {});
  }
  function attenuer(oui) {
    if (bas === oui) return;
    bas = oui;
    if (!reglable) { if (bas) couper(); else lancer(); return; } // iPhone : la musique se tait le temps du questionnaire
    cri.pause(); fondre();
  }
  function effet(nom) { if (muet) return; const a = effets[nom]; a.currentTime = 0; a.play().catch(() => {}); }
  GESTES.forEach(g => addEventListener(g, lancer, true));
  bouton.onclick = () => { muet = !muet; if (muet) { couper(); cri.pause(); } else lancer(); afficher(); };
  document.addEventListener('visibilitychange', () => { // silence quand l'onglet est caché
    if (document.hidden) cri.pause();
    if (!joue) return;
    if (document.hidden) lecteurs.forEach(a => a.pause()); else lecteurs[actuel].play().catch(() => {});
  });
  afficher();
  lancer();
  return { attenuer, effet, crier };
})();
