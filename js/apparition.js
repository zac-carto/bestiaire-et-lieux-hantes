/* L'apparition : quand personne n'a touché la page depuis deux minutes, une ombre de bête surgit de temps à autre
   dans un nuage de sang, avec un cri, puis plus rien. Un réglage la coupe (Paramètres). Elle ne vient jamais pendant
   le quiz, sur le menu de départ, dans un onglet caché, ni chez qui demande moins de mouvement ; elle se tait si les bruitages sont coupés.
   Une seule montée et une seule disparition : l'écran ne clignote pas. */
const Apparition = (() => {
  const ATTENTE = 120000, scene = document.querySelector('#scene'), bouton = document.querySelector('#apparitions');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let non = false; try { non = localStorage.getItem('sans-apparitions') === '1'; } catch {}
  let geste = performance.now(), prochaine = 0, encore = false, toile;
  const alea = (a, b) => a + Math.random() * (b - a);
  const remettre = () => { geste = performance.now(); prochaine = geste + ATTENTE + alea(2000, 45000); };
  remettre();
  for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll']) addEventListener(t, remettre, { passive: true, capture: true });

  // Les ombres sont des images (construire_apparitions.py), chargées seulement quand le visiteur ne bouge plus depuis un moment
  const BETES = ['loup', 'cornu', 'rampant'].map(n => { const i = new Image(); i.alt = ''; i.dataset.src = `textures/apparition-${n}.webp`; return i; });
  const preparer = () => { for (const i of BETES) if (!i.src) i.src = i.dataset.src; };
  let derniere = Math.floor(Math.random() * 3);
  function nuage(l, h) { // le sang : des bouffées sombres au bord, vives au centre, et des gouttes
    toile ??= document.createElement('canvas'); toile.width = l * 0.75; toile.height = h * 0.75; const g = toile.getContext('2d'), L = toile.width, H = toile.height, R = Math.min(L, H) * 0.35;
    g.clearRect(0, 0, L, H);
    const tache = (x, y, r, c, a) => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(0.5, `rgba(${c},${a * 0.55})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
    for (let i = 0; i < 95; i++) { const a = alea(0, 7), d = R * Math.sqrt(Math.random()) * 0.8; tache(L / 2 + Math.cos(a) * d * 1.15, H / 2 + Math.sin(a) * d, R * alea(0.12, 0.42), i % 3 ? '96,5,8' : '168,12,12', alea(0.3, 0.7)); }
    for (let i = 0; i < 46; i++) { const a = alea(0, 7), d = R * alea(0.55, 1.25), r = R * alea(0.005, 0.028); g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,8,8' : '78,4,6'},.9)`; g.beginPath(); g.ellipse(L / 2 + Math.cos(a) * d * 1.1, H / 2 + Math.sin(a) * d, r * alea(1, 3.4), r, a, 0, 7); g.fill(); }
    return toile;
  }
  function surgir() {
    if (encore) return; encore = true;
    preparer(); derniere = (derniere + 1 + Math.floor(Math.random() * 2)) % 3;
    const l = scene.clientWidth, h = scene.clientHeight, t = Math.min(Math.max(l * 0.8, Math.min(l * 1.15, h * 0.8)), h, 900);
    const x = l / 2 + alea(-0.4, 0.4) * Math.max(0, l - t), y = h / 2 + alea(-0.5, 0.5) * Math.max(0, h - t);
    const d = document.createElement('div'); d.className = 'apparition'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = `width:${t}px;height:${t}px;left:${x - t / 2}px;top:${y - t / 2}px`;
    d.append(nuage(t, t), BETES[derniere]); scene.append(d);
    Ambiance.surgir();
    navigator.vibrate?.([40, 30, 160]);
    setTimeout(() => { d.remove(); encore = false; }, 1500);
  }
  const permis = () => !non && !calme && !document.hidden && !document.querySelector('dialog[open]') && document.querySelector('#seuil')?.hidden && document.querySelector('#tutoriel')?.hidden && document.body.dataset.pret;
  setInterval(() => {
    const n = performance.now(); if (n - geste > ATTENTE / 2 && permis()) preparer(); if (n < prochaine) return;
    if (!permis()) { prochaine = n + 20000; return; }
    surgir(); prochaine = n + alea(110000, 300000); // puis de temps à autre, tant que personne ne bouge
  }, 1000);
  function afficher() {
    bouton.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><g${non ? ' opacity=".45"' : ''}><path d="M5 3c0 7 1 12 4 18M12 2c-.5 8 0 13 1.5 20M19 3c-1 7-1 12-.5 17"/></g>${non ? '<path d="M2 22L22 2" stroke="#0e1214" stroke-width="6"/><path d="M2 22L22 2" stroke="#f08a5c" stroke-width="2.4"/>' : ''}</svg><b>${T('Apparitions')}</b><i>${T(non ? 'coupé' : 'activé')}</i>`;
    bouton.setAttribute('aria-pressed', !non); bouton.hidden = calme;
  }
  bouton.onclick = () => { non = !non; try { localStorage.setItem('sans-apparitions', non ? '1' : '0'); } catch {} afficher(); Ambiance.bruit('famille'); };
  afficher(); addEventListener('langue', afficher);
  return { surgir };
})();
