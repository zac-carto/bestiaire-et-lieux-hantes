/* Ambiance sonore : sons/angoisse.mp3 en boucle, lancée à l'ouverture de la page.
   Les navigateurs refusent souvent le son avant un premier geste : dans ce cas, elle part au clic qui choisit la version.
   Le morceau commence et finit en fondu de 8 s ; deux lecteurs se relaient pour que la boucle ne s'entende pas.
   Deux boutons dans les Paramètres : la musique (#son) et les bruitages (#bruitages : cris, sons des lieux, clics, quiz). Le choix est gardé d'une visite à l'autre.
   Les cris des créatures (js/cris.js) passent par-dessus : la musique baisse le temps du cri.
   Pendant le questionnaire, la musique passe à l'arrière-plan : Ambiance.attenuer(true). */
const Ambiance = (() => {
  const FONDU = 8, VOLUME = 0.85, VOLUME_BAS = 0.16, VOLUME_CRI = 0.6;
  const bouton = document.querySelector('#son'), boutonBruits = document.querySelector('#bruitages');
  const lire = k => { try { return localStorage.getItem(k) === '1'; } catch { return false; } }, garder = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch {} };
  const lecteurs = [0, 1].map(() => { const a = new Audio(); a.preload = 'none'; a.src = 'sons/angoisse.mp3'; a.volume = VOLUME; return a; });
  const effets = Object.fromEntries(['juste', 'faux', 'clic', 'page', 'departement', 'fermer', 'famille'].map(n => { const a = new Audio(); a.preload = 'none'; a.src = `sons/${n}.mp3`; return [n, a]; }));
  lecteurs[0].volume = 0.5; const reglable = lecteurs[0].volume === 0.5; lecteurs[0].volume = VOLUME; // sur iPhone, une page ne peut pas régler le volume
  let bas = false, minuterie, retenu = false; // retenu : le combat a ses propres musiques
  let actuel = 0, joue = false, muet = lire('sans-musique'), sansBruits = lire('sans-bruitages'), enCours = false;
  // Note de musique, tête de loup ; barrées quand le son est coupé
  const NOTE = '<path d="M9 18V5l11-2v13" fill="none"/><ellipse cx="6.3" cy="18" rx="2.9" ry="2.3" fill="currentColor"/><ellipse cx="17.3" cy="16" rx="2.9" ry="2.3" fill="currentColor"/>';
  const LOUP = '<path d="M3 2.5l5.2 3.7h7.6L21 2.5l.4 9.2-3.9 4.4-3.6 5.4h-3.8l-3.6-5.4-3.9-4.4z" fill="currentColor" stroke-linejoin="round"/><path d="M7.4 11.4l3 1.5M16.6 11.4l-3 1.5" stroke="#0e1214"/><path d="M10.6 18.3h2.8l-1.4 1.7z" fill="#0e1214" stroke="none"/>';
  const icone = (dessin, coupe) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><g${coupe ? ' opacity=".45"' : ''}>${dessin}</g>${coupe ? '<path d="M2 22L22 2" stroke="#0e1214" stroke-width="6"/><path d="M2 22L22 2" stroke="#f08a5c" stroke-width="2.4"/>' : ''}</svg>`;

  function afficher() {
    for (const [b, dessin, coupe, nom] of [[bouton, NOTE, muet, 'Musique'], [boutonBruits, LOUP, sansBruits, 'Bruitages']]) {
      b.innerHTML = `${icone(dessin, coupe)}<b>${T(nom)}</b><i>${T(coupe ? 'coupé' : 'activé')}</i>`;
      b.setAttribute('aria-pressed', !coupe);
    }
  }
  lecteurs.forEach((a, i) => a.addEventListener('timeupdate', () => {
    if (!joue || i !== actuel || !a.duration || a.currentTime < a.duration - FONDU) return;
    actuel = 1 - i; lecteurs[actuel].currentTime = 0; lecteurs[actuel].play().catch(() => {});
  }));
  const GESTES = ['pointerdown', 'pointerup', 'click', 'keydown'];
  async function lancer() {
    if (joue || enCours || muet || retenu || (bas && !reglable)) return;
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
    if (sansBruits || !document.querySelector('#seuil.franchi') && document.querySelector('#seuil')) return;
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
  const suspendre = o => { retenu = o; cri.pause(); if (o) couper(); else lancer(); };
  const taire = () => { cri.pause(); };
  function effet(nom) { if (sansBruits) return; const a = effets[nom]; a.currentTime = 0; a.play().catch(() => {}); }
  let tour = Math.floor(Math.random() * 2);
  const surgir = () => { if (sansBruits) return; const a = new Audio(`sons/apparition${1 + tour++ % 2}.mp3`); a.play().catch(() => {}); }; // js/apparition.js
  GESTES.forEach(g => addEventListener(g, lancer, true));
  bouton.onclick = () => { muet = !muet; garder('sans-musique', muet); if (muet) couper(); else lancer(); afficher(); };
  boutonBruits.onclick = () => { sansBruits = !sansBruits; garder('sans-bruitages', sansBruits); if (sansBruits) cri.pause(); afficher(); effet('famille'); };
  document.addEventListener('visibilitychange', () => { // silence quand l'onglet est caché
    if (document.hidden) cri.pause();
    if (!joue) return;
    if (document.hidden) lecteurs.forEach(a => a.pause()); else lecteurs[actuel].play().catch(() => {});
  });
  afficher(); addEventListener('langue', afficher);
  // La carte d'abord : les sons ne se chargent qu'une fois qu'elle est dessinée
  const ensuite = () => { if (!document.body.dataset.pret) return setTimeout(ensuite, 300); lancer(); Object.values(effets).forEach(e => { e.preload = 'auto'; e.load(); }); };
  ensuite();
  return { suspendre, attenuer, effet, bruit: effet, crier, taire, surgir, bruits: () => !sansBruits, musique: () => !muet };
})();
