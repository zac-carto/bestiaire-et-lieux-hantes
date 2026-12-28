/* Le combat : règles, adversaire, commandes, affichage. Chargé par js/combat.js au premier clic sur « Combat ».
   Soixante pas par seconde. Trois touches : coup rapide, coup fort, pouvoir ; reculer pare. Deux manches gagnées et c'est fini. */
const JeuCombat = (() => {
  const F = Betes.FICHES, IDS = Object.keys(F), boite = document.querySelector('#combat'), $c = s => boite.querySelector(s);
  const toile = $c('canvas'), G = toile.getContext('2d', { alpha: false }), borne = (v, a, b) => Math.max(a, Math.min(b, v)), alea = (a, b) => a + Math.random() * (b - a), tactile = () => matchMedia('(pointer: coarse)').matches;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Poses ---------- */
  const BASE = { t: 10, n: 0, bf: 38, af: 112, bb: 8, ab: 88, cf: 28, jf: -8, cb: -20, jb: -42, wa: 172, rot: 0 }, P = o => ({ ...BASE, ...o });
  const BAS = { t: 24, bf: 50, af: 125, bb: 25, ab: 110, cf: 86, jf: -30, cb: 36, jb: -80, wa: 150 };
  const POSES = {
    garde: P({}), bas: P(BAS), saut: P({ t: 14, bf: 62, af: 122, bb: -30, ab: 50, cf: 72, jf: -22, cb: 22, jb: -52 }),
    pare: P({ t: -4, n: -4, bf: 76, af: 158, bb: 62, ab: 150, cf: 20, jf: -6, cb: -26, jb: -40, wa: 150 }), parebas: P({ ...BAS, t: 12, bf: 78, af: 158, bb: 64, ab: 150 }),
    touche: P({ t: -22, n: -24, bf: -18, af: 34, bb: -44, ab: 4, cf: 32, jf: 4, cb: -28, jb: -46, wa: 205 }), touchebas: P({ ...BAS, t: -6, n: -20, bf: 0, af: 50 }),
    chute: P({ t: -10, n: -14, bf: 118, af: 130, bb: 60, ab: 100, cf: 52, jf: 20, cb: 20, jb: -10, rot: -84, wa: 210 }), releve: P({ ...BAS, t: 40, bf: 20, af: 40 }),
    victoire: P({ t: -8, n: -20, bf: 152, af: 172, bb: -34, ab: -10, cf: 16, jf: 0, cb: -16, jb: -14, wa: 180 }), attente: P({ t: 4, n: -6, bf: 10, af: 60, bb: -4, ab: 50, cf: 14, jf: 0, cb: -14, jb: -20 }),
    bondA: P({ ...BAS, t: 44, bf: -30, af: 20 }), bondB: P({ t: 60, n: -34, bf: 100, af: 92, bb: 92, ab: 84, cf: -32, jf: -52, cb: -56, jb: -78 }),
    lanceA: P({ t: -14, n: -8, bf: -34, af: 36, bb: -44, ab: 26, wa: 232 }), lanceB: P({ t: 26, bf: 92, af: 94, bb: 78, ab: 84, cf: 42, jf: 0, cb: -36, jb: -50, wa: 84 }),
    criA: P({ t: 26, n: 20, bf: 20, af: 60, bb: 10, ab: 50 }), criB: P({ t: -12, n: -14, bf: -46, af: -14, bb: -60, ab: -24 }),
    solA: P({ t: -16, n: -12, bf: 186, af: 192, bb: 176, ab: 186, cf: 20, jf: 0, cb: -24, jb: -30 }), solB: P({ t: 52, n: -20, bf: 30, af: 18, bb: 34, ab: 22, cf: 74, jf: -22, cb: 8, jb: -64 }),
    piqueA: P({ t: 0, n: -10, bf: 120, af: 140, bb: 110, ab: 130, cf: 30, jf: -20, cb: 10, jb: -40 }), piqueB: P({ t: 30, n: -10, bf: -30, af: -10, bb: -40, ab: -20, cf: 44, jf: 40, cb: 30, jb: 24 }),
  };
  /* Coups : e élan, a actif, r retour (en pas), d dégâts, l portée, b et h bas et haut de la zone touchée, x avancée, g traînée, chute */
  const C = (e, a, r, d, l, b, h, A, B, o = {}) => ({ e, a, r, d, l, b, h, A: P(A), B: P(B), x: 0, g: 'poing', ...o });
  const COUPS = {
    griffe: C(5, 4, 9, 46, 108, 80, 190, { t: 2, bf: -12, af: 96 }, { t: 22, bf: 88, af: 90, bb: -20, ab: 66, cf: 38, jf: 0, cb: -34, jb: -48 }),
    poing: C(6, 4, 10, 50, 112, 80, 190, { t: -2, bf: -34, af: 80 }, { t: 24, bf: 90, af: 90, bb: -24, ab: 60, cf: 40, jf: 0, cb: -36, jb: -50 }),
    griffeHaut: C(12, 5, 18, 96, 122, 40, 235, { t: -16, n: -6, bf: 176, af: 214, bb: -20, ab: 60 }, { t: 36, bf: 58, af: 46, bb: -40, ab: 10, cf: 52, jf: 0, cb: -36, jb: -54 }, { x: 3.6 }),
    marteau: C(15, 5, 20, 108, 122, 30, 235, { t: -18, n: -8, bf: 178, af: 200, bb: 168, ab: 196 }, { t: 40, bf: 64, af: 52, bb: 66, ab: 56, cf: 56, jf: 0, cb: -34, jb: -54 }, { x: 2.8 }),
    pied: C(10, 5, 16, 90, 132, 70, 190, { t: -2, cf: 78, jf: -24, cb: -8, jb: -16 }, { t: -24, n: 10, cf: 98, jf: 96, cb: -8, jb: -16, bf: 10, af: 60 }, { g: 'pied', x: 2 }),
    queue: C(11, 6, 16, 92, 138, 20, 170, { t: 26, bf: 30, af: 90, cf: 40, jf: 0 }, { t: -16, n: 6, cf: 96, jf: 92, bf: 20, af: 70 }, { g: 'pied', x: 1.5 }),
    manche: C(7, 4, 11, 48, 104, 80, 200, { t: 0, bf: 20, af: 70, wa: 200 }, { t: 20, bf: 80, af: 88, wa: 118, cf: 36, jf: 0, cb: -32, jb: -46 }, { g: 'lame' }),
    faux: C(16, 6, 22, 112, 148, 20, 240, { t: -16, bf: 160, af: 196, bb: 60, ab: 120, wa: 262 }, { t: 34, bf: 72, af: 62, bb: 50, ab: 70, wa: 74, cf: 54, jf: 0, cb: -36, jb: -54 }, { g: 'lame', x: 2.2 }),
    griffeBas: C(5, 4, 9, 40, 104, 20, 110, { ...BAS, bf: 0, af: 100 }, { ...BAS, t: 34, bf: 82, af: 82 }), poingBas: C(6, 4, 10, 44, 108, 20, 110, { ...BAS, bf: -20, af: 90 }, { ...BAS, t: 34, bf: 84, af: 84 }),
    griffeBasse: C(10, 5, 18, 80, 122, 0, 90, { ...BAS, t: 6, bf: -30, af: 40 }, { ...BAS, t: 54, bf: 66, af: 60 }, { chute: 1, x: 2 }),
    mancheBas: C(7, 4, 11, 42, 112, 10, 110, { ...BAS, wa: 190 }, { ...BAS, bf: 74, af: 84, wa: 96 }, { g: 'lame' }), fauxBas: C(14, 5, 22, 92, 142, 0, 80, { ...BAS, bf: 10, af: 60, wa: 250 }, { ...BAS, t: 34, bf: 66, af: 76, wa: 66 }, { g: 'lame', chute: 1 }),
    balayage: C(9, 5, 18, 78, 124, 0, 60, { ...BAS, t: 10, cf: 60, jf: -40 }, { ...BAS, t: -8, cf: 82, jf: 84, cb: 38, jb: -82 }, { g: 'pied', chute: 1 }), queueBas: C(10, 5, 18, 80, 136, 0, 66, { ...BAS, t: 30 }, { ...BAS, t: -10, cf: 86, jf: 80 }, { g: 'pied', chute: 1 }),
    griffeAir: C(5, 12, 4, 58, 100, -60, 170, { t: 10, bf: 160, af: 190, cf: 72, jf: -22 }, { t: 36, bf: 56, af: 50, cf: 60, jf: -40, cb: 20, jb: -60 }), piedAir: C(7, 14, 4, 84, 112, -80, 120, { t: 4, cf: 84, jf: -30 }, { t: -6, cf: 62, jf: 62, cb: 58, jb: -64, bf: 20, af: 80 }, { g: 'pied' }),
    queueAir: C(8, 14, 4, 84, 122, -90, 120, { t: 20, cf: 40 }, { t: -8, cf: 78, jf: 60 }, { g: 'pied' }), marteauAir: C(9, 12, 6, 92, 108, -70, 180, { t: -8, bf: 180, af: 196, bb: 172, ab: 190 }, { t: 40, bf: 50, af: 40, bb: 52, ab: 44 }), fauxAir: C(9, 12, 6, 90, 134, -70, 190, { t: -8, bf: 164, af: 190, wa: 250 }, { t: 34, bf: 60, af: 50, wa: 60 }, { g: 'lame' }),
  };
  const TIRS = { lame: { v: 9, y: 78, r: 34, d: 112 }, eau: { v: 9.6, y: 92, r: 30, d: 100 }, cri: { v: 6.4, y: 112, r: 40, d: 96, gros: .55 }, sol: { v: 7.6, y: 14, r: 34, d: 118, chute: 1 }, ancre: { v: 8.6, y: 130, vy: 5.4, p: .24, r: 34, d: 122, chute: 1 } };

  /* ---------- Sons : fabriqués sur place, sans fichier ---------- */
  const Son = (() => {
    let a, bruit, tour, pas = 0;
    const pret = () => { if (!a) { try { a = new (window.AudioContext || webkitAudioContext)(); } catch { return; } bruit = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (a.state === 'suspended') a.resume(); return a; };
    const souffle = (t, dur, f0, f1, v, q = 1, type = 'bandpass') => { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = bruit; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(a.destination); s.start(t, Math.random() * .5); s.stop(t + dur); };
    const grave = (t, dur, f0, f1, v, type = 'sine') => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur); };
    const B = {
      vent: () => souffle(a.currentTime, .14, 700, 2200, .16, 1.4), ventfort: () => souffle(a.currentTime, .24, 300, 1500, .26, 1.2),
      coup: () => { const t = a.currentTime; grave(t, .13, 190, 60, .5); souffle(t, .08, 2400, 700, .34); }, fort: () => { const t = a.currentTime; grave(t, .28, 150, 34, .8); souffle(t, .16, 1700, 260, .5, .7); souffle(t + .015, .06, 4200, 2400, .22); },
      garde: () => { const t = a.currentTime; grave(t, .08, 420, 200, .2, 'triangle'); souffle(t, .07, 1300, 900, .22, 2); }, saut: () => souffle(a.currentTime, .12, 300, 700, .1),
      chute: () => { const t = a.currentTime; grave(t, .3, 90, 30, .7); souffle(t, .25, 500, 120, .34, .6); }, pouvoir: () => { const t = a.currentTime; grave(t, .5, 60, 240, .28, 'sawtooth'); souffle(t, .5, 300, 3200, .24, 2); },
      gong: () => { const t = a.currentTime; [98, 147.3, 211, 283, 391].forEach((f, i) => grave(t, 2.4 - i * .3, f, f * .985, .2 / (i + 1), i ? 'sine' : 'triangle')); souffle(t, .5, 1400, 300, .12); },
    };
    const jouer = n => { if (!Ambiance.bruits() || !pret()) return; B[n](); };
    // Les tambours : une mesure de seize temps, plus serrée quand une bête est presque à terre
    const TAM = '9..5..7.9.5.6.75'; let suite = 0;
    const battre = vite => { if (!Ambiance.musique() || !a || a.state !== 'running') { suite = 0; return; } const t = a.currentTime; if (suite < t) suite = t + .05; while (suite < t + .2) { const v = +TAM[pas % 16] || 0; if (v) { grave(suite, .26, 62 + v * 5, 36, v / 38); souffle(suite, .04, 900, 300, v / 260); } if (pas % 32 === 0) grave(suite, 3.4, 55, 54, .07, 'sawtooth'); pas++; suite += vite ? .118 : .142; } };
    return { jouer, battre, pret };
  })();

  /* ---------- Une bête en jeu ---------- */
  const naitre = (id, x, cote) => ({ id, f: F[id], x, y: 0, vx: 0, vy: 0, cote, pv: 1000, pvL: 1000, jauge: 34, etat: 'attente', t: 0, pose: { ...POSES.attente }, coup: null, touche: false, lag: 0, phase: 0, gardeU: 0, invul: 0, combo: 0, eclat: 0, tampon: {}, k: {}, trace: [], ia: { t: 0, k: {}, vu: null, pare: 0 }, manches: 0 });
  let A, D, tirs = [], grains = [], cam = { x: 0, l: 700 }, secousse = 0, gel = 0, noir = 0, noirDe = null, temps = 0, chrono = 60 * 60, phase = '', sous = '', ts = 0, manche = 1, pause = false, decor = 'margeride', lentement = 0, vue = { l: 700, h: 360, y: 300 };
  let moi = 'gevaudan', lui = null, niveau = 1, deux = false, reglage = 'moi', battus = new Set(), battusDe = '';
  const etat = (c, e) => { c.etat = e; c.t = 0; }, ausol = c => c.y <= 0, libre = c => c.etat === 'libre' || c.etat === 'saut';

  function frapper(c, n) { c.coup = COUPS[n]; c.touche = false; c.trace = []; c.dansSaut = !ausol(c); etat(c, 'coup'); }
  function pouvoir(c) {
    const s = c.jauge >= 100; if (c.jauge < 34 || !ausol(c)) return false;
    c.jauge -= s ? 100 : 34; c.super = s; c.touche = false; c.trace = []; etat(c, 'pouvoir'); Son.jouer('pouvoir');
    if (s) { noir = 46; noirDe = c; gel = 40; Ambiance.crier({ id: c.id, famille: c.f.famille }); } return true;
  }
  const grain = (x, y, vx, vy, vie, r, c, o = {}) => { if (grains.length < 260) grains.push({ x, y, vx, vy, vie, v0: vie, r, c, p: .32, ...o }); };
  const poussiere = (x, n = 8) => { for (let i = 0; i < n; i++) grain(x + alea(-24, 24), alea(0, 8), alea(-2.2, 2.2), alea(.3, 1.8), alea(18, 34), alea(6, 15), '190,180,170', { p: .02, flou: 1 }); };
  function impact(v, x, y, fort, dir, pare) {
    const sang = pare ? '220,235,255' : { ankou: '190,215,235', 'ie-banshee': '170,255,220', 'no-draug': '70,150,140' }[v.id] || '150,12,12';
    grain(x, y, 0, 0, pare ? 8 : 11, fort ? 62 : 40, pare ? '170,210,255' : '255,214,150', { eclair: Math.random() * 6 });
    for (let i = 0; i < (pare ? 7 : fort ? 22 : 11); i++) { const a = alea(-1, 1); grain(x, y, dir * alea(1, fort ? 10 : 6) * (pare ? .8 : 1), a * 5 + alea(0, 4), alea(14, 34), alea(1.2, fort ? 4.4 : 3), sang, { trait: pare || i % 3 === 0 }); }
  }
  // Un coup arrive : parade ou blessure
  function atteindre(a, v, d, o) {
    if (v.invul > 0 || ['chute', 'releve', 'ko', 'victoire'].includes(v.etat)) return false;
    const dir = o.dir || a.cote, x = v.x - dir * 14, y = o.y ?? 120, para = ausol(v) && (libre(v) || v.etat === 'pare') && v.k[v.cote > 0 ? 'g' : 'd'] && v.brise !== 1, fort = d >= 76;
    d *= .62 + a.f.force * .045;
    if (para) { v.gardeU += d; v.pv = Math.max(1, v.pv - (o.magie ? d * .18 : fort ? d * .08 : 0)); v.vx = dir * (fort ? 7 : 4.4); etat(v, 'pare'); v.duree = fort ? 17 : 11; impact(v, x, y, false, dir, true); gel = Math.max(gel, 4); Son.jouer('garde'); a.jauge = Math.min(100, a.jauge + 3); v.jauge = Math.min(100, v.jauge + 4);
      if (v.gardeU > 330) { v.gardeU = 0; etat(v, 'touche'); v.duree = 46; v.eclat = 10; secousse = 9; Son.jouer('fort'); } return true; }
    v.combo = v.etat === 'touche' || v.combo && v.etat === 'vole' ? v.combo + 1 : 1; d *= [1, 1, .85, .72, .6, .5, .42][Math.min(6, v.combo)]; a.serie = v.combo; a.serieT = 70;
    v.pv = Math.max(0, v.pv - d); v.eclat = 7; v.coup = null; a.jauge = Math.min(100, a.jauge + d * .13); v.jauge = Math.min(100, v.jauge + d * .1);
    impact(v, x, y, fort, dir); gel = Math.max(gel, fort ? 9 : 5); secousse = Math.max(secousse, fort ? 9 : 4); Son.jouer(fort ? 'fort' : 'coup'); if (fort && tactile()) navigator.vibrate?.(28);
    if (v.pv <= 0) { etat(v, 'vole'); v.vx = dir * 7; v.vy = 8.5; v.mort = true; gel = 16; lentement = 70; secousse = 16; Ambiance.crier({ id: v.id, famille: v.f.famille }); return true; }
    if (o.chute || !ausol(v)) { etat(v, 'vole'); v.vx = dir * (o.chute ? 5 : 4); v.vy = o.chute ? 7 : 5.4; } else { etat(v, 'touche'); v.duree = fort ? 25 : 16; v.bas = v.accroupi; v.vx = dir * (fort ? 8 : 5); }
    return true;
  }
  const largeur = 30, haut = c => (c.accroupi || c.etat === 'touche' && c.bas ? 132 : 205) * (c.f.ech || 1);

  function avancer(c, v) { // un pas de temps pour la bête c, face à v
    const k = c.k, av = c.cote > 0 ? 'd' : 'g', ar = c.cote > 0 ? 'g' : 'd', vit = 2.5 + c.f.vitesse * .42; c.t++; c.invul--; c.gardeU = Math.max(0, c.gardeU - 1.1); if (c.serieT) c.serieT--; if (c.eclat) c.eclat--;
    for (const n in c.tampon) if (c.tampon[n] > 0) c.tampon[n]--;
    const veut = n => c.tampon[n] > 0 && (c.tampon[n] = 0, true); let cible = POSES.garde, vite = .24; c.bouche = false; c.accroupi = false;
    if (['libre', 'attente'].includes(c.etat) && ausol(c)) c.cote = v.x >= c.x ? 1 : -1;
    switch (c.etat) {
      case 'attente': cible = POSES.attente; vite = .12; c.vx *= .8; break;
      case 'libre': {
        if (veut('p') && pouvoir(c)) break;
        if (veut('l')) { frapper(c, c.f.coups[k.b ? 2 : 0]); Son.jouer('vent'); break; } if (veut('h2')) { frapper(c, c.f.coups[k.b ? 3 : 1]); Son.jouer('ventfort'); break; }
        if (k.h) { c.vy = 12.6; c.vx = k[av] ? c.cote * (vit + 1.4) : k[ar] ? -c.cote * vit : 0; etat(c, 'saut'); Son.jouer('saut'); poussiere(c.x, 5); break; }
        if (k.b) { cible = POSES.bas; c.vx *= .6; c.accroupi = true; vite = .34; break; }
        const m = k[av] ? 1 : k[ar] ? -.78 : 0; c.vx += (m * vit * c.cote - c.vx) * .3;
        if (m) { c.phase += m * vit * .034; const s = Math.sin(c.phase), q = Math.cos(c.phase); cible = P({ t: 12 + m * 3, cf: 6 + 30 * s, jf: 30 * s - 12 - 26 * Math.max(0, q), cb: 4 - 30 * s, jb: -30 * s - 14 - 26 * Math.max(0, -q), bf: 38 - 9 * s, bb: 10 + 9 * s }); vite = .5; }
        break; }
      case 'saut': cible = POSES.saut; if (veut('l')) { frapper(c, c.f.coups[4]); Son.jouer('vent'); } else if (veut('h2')) { frapper(c, c.f.coups[5]); Son.jouer('ventfort'); } break;
      case 'coup': { const m = c.coup, actif = c.t > m.e && c.t <= m.e + m.a; c.accroupi = m.A.cf > 70 && !c.dansSaut; c.bouche = c.t > m.e * .6 && m.d > 76;
        cible = c.t <= m.e ? m.A : c.t <= m.e + m.a + m.r * .45 ? m.B : c.accroupi ? POSES.bas : c.dansSaut ? POSES.saut : POSES.garde; vite = c.t <= m.e ? .42 : c.t <= m.e + m.a ? .72 : .26;
        if (!c.dansSaut) c.vx = c.t > m.e * .4 && c.t < m.e + m.a ? c.cote * m.x : c.vx * .7;
        if (actif && !c.touche) { const l = m.l * (m.g === 'lame' ? 1 : c.f.portee) + largeur, dx = (v.x - c.x) * c.cote; if (dx > -24 && dx < l && c.y + m.h > v.y && c.y + m.b < v.y + haut(v)) c.touche = atteindre(c, v, m.d, { chute: m.chute, y: borne(c.y + (m.b + m.h) / 2, v.y + 24, v.y + 190) }) ? 1 : 0; }
        if (c.touche && !c.dansSaut && c.t > m.e + 2) { if (veut('p') && pouvoir(c)) break; if (m.d < 60 && c.t > m.e + 3) { if (veut('h2')) { frapper(c, c.f.coups[k.b ? 3 : 1]); Son.jouer('ventfort'); break; } if (veut('l')) { frapper(c, c.f.coups[k.b ? 2 : 0]); Son.jouer('vent'); break; } } }
        if (c.t >= m.e + m.a + m.r && !c.dansSaut) etat(c, 'libre'); break; }
      case 'pouvoir': agir(c, v); break;
      case 'pare': cible = k.b ? POSES.parebas : POSES.pare; vite = .5; c.vx *= .82; if (c.t > c.duree) etat(c, 'libre'); break;
      case 'touche': cible = c.bas ? POSES.touchebas : POSES.touche; vite = .5; c.vx *= .85; c.bouche = true; if (c.t > c.duree) { etat(c, 'libre'); c.combo = 0; } break;
      case 'vole': cible = POSES.chute; vite = .16; c.bouche = true; if (ausol(c) && c.t > 6) { etat(c, c.mort ? 'ko' : 'chute'); Son.jouer('chute'); poussiere(c.x, 14); secousse = Math.max(secousse, 6); } break;
      case 'chute': cible = POSES.chute; vite = .4; c.vx *= .84; if (c.t > 26) etat(c, 'releve'); break;
      case 'releve': cible = POSES.releve; vite = .2; c.combo = 0; c.invul = 12; if (c.t > 18) etat(c, 'libre'); break;
      case 'ko': cible = POSES.chute; vite = .4; c.vx *= .86; break;
      case 'victoire': cible = POSES.victoire; vite = .1; c.vx *= .8; c.bouche = c.t > 14; break;
    }
    if (c.etat === 'pouvoir') { cible = c.cible || POSES.garde; vite = c.vite || .3; }
    for (const n in BASE) c.pose[n] += (cible[n] - c.pose[n]) * vite;
    c.x += c.vx; if (!ausol(c) || c.vy > 0) { c.y += c.vy; c.vy -= c.plane ? 0 : .62; if (c.y <= 0) { c.y = 0; c.vy = 0; if (c.etat === 'saut' || c.etat === 'coup' && c.dansSaut) { etat(c, 'libre'); poussiere(c.x, 5); } } }
    c.x = borne(c.x, -640, 640); c.lag += (borne(c.vx * c.cote / 7 + (c.vy ? .1 : 0), -1, 1) - c.lag) * .12;
  }
  /* Les huit pouvoirs */
  function agir(c, v) {
    const p = c.f.pouvoir, s = c.super, m = s ? 2.1 : 1, t = c.t; c.cible = POSES.lanceA; c.vite = .3; c.vx *= .8; c.bouche = t > 8;
    const touche = (l, b, h, d, o) => { const dx = (v.x - c.x) * c.cote; if (!c.touche && dx > -30 && dx < l && c.y + h > v.y && c.y + b < v.y + haut(v)) c.touche = atteindre(c, v, d * m, { magie: 1, y: borne(c.y + (b + h) / 2, v.y + 30, v.y + 170), ...o }); };
    if (p === 'bond') { c.cible = t < 13 ? POSES.bondA : POSES.bondB; c.vite = .4; if (t === 13) { c.vx = c.cote * (s ? 15 : 12.5); c.vy = 5.6; Son.jouer('ventfort'); poussiere(c.x, 12); } if (t > 13 && t < 34) { c.vx = c.cote * (c.touche ? 3 : s ? 15 : 12.5); touche(100, 10, 170, 128, { chute: 1 }); } if (t > 14 && ausol(c)) { c.vx *= .5; if (t > 44) etat(c, 'libre'); } }
    else if (p === 'pique') { c.cible = t < 26 ? POSES.piqueA : POSES.piqueB; c.vite = .3; c.plane = t < 26; if (t === 6) { c.vy = 11; Son.jouer('ventfort'); poussiere(c.x, 12); } if (t > 6 && t < 26) { c.vy *= .9; c.invul = 2; } if (t === 26) { const dx = v.x + v.vx * 8 - c.x; c.cote = dx >= 0 ? 1 : -1; c.vy = -10; c.vx = borne(dx / Math.max(1, c.y / 12), -16, 16); Son.jouer('ventfort'); } if (t > 26 && !ausol(c)) { c.vx /= .8; touche(104, -60, 130, 142, { chute: 1 }); } if (t > 28 && ausol(c)) { if (!c.pose1) { c.pose1 = 1; poussiere(c.x, 16); secousse = 8; Son.jouer('chute'); } if (t > (c.touche ? 40 : 48)) { c.pose1 = 0; etat(c, 'libre'); } } }
    else if (p === 'chaine') { c.cible = t < 12 ? POSES.lanceA : POSES.lanceB; c.vite = t < 12 ? .3 : .6; if (t === 12) { c.chaine = 40; Son.jouer('ventfort'); } if (t > 12 && t < 30 && !c.touche) { c.chaine = Math.min(s ? 560 : 410, c.chaine + 32); touche(c.chaine + 20, 60, 180, 92, {}); if (c.touche && v.etat === 'touche') { v.duree = 28; c.prise = 1; } } if (c.prise && t < 60) { const but = c.x + c.cote * 96; v.x += (but - v.x) * .16; v.vx = 0; c.chaine = Math.abs(v.x - c.x) - 20; } else if (t > 30) c.chaine = Math.max(0, (c.chaine || 0) - 30); if (t > (c.touche ? 44 : 58)) { c.chaine = 0; c.prise = 0; etat(c, 'libre'); } }
    else { const T0 = 18, z = TIRS[p]; c.cible = t < T0 ? (p === 'cri' ? POSES.criA : p === 'sol' ? POSES.solA : POSES.lanceA) : (p === 'cri' ? POSES.criB : p === 'sol' ? POSES.solB : POSES.lanceB); c.vite = t < T0 ? .24 : .6;
      if (t === T0) { tirs.push({ n: p, de: c, vers: v, x: c.x + c.cote * 74, y: z.y, vx: c.cote * z.v * (s ? 1.15 : 1), vy: z.vy || 0, p: z.p || 0, r: z.r * (s ? 1.5 : 1), d: z.d * m, chute: z.chute || s, gros: z.gros || 0, t: 0, s }); if (p === 'sol') { secousse = 9; Son.jouer('chute'); poussiere(c.x + c.cote * 70, 14); } else Son.jouer('ventfort'); if (p === 'cri') Ambiance.crier({ id: c.id, famille: c.f.famille }); }
      if (t > 46) etat(c, 'libre'); }
  }
  function bougerTirs() { for (const z of tirs) { z.t++; z.x += z.vx; z.y += z.vy; z.vy -= z.p; z.r += z.gros; const v = z.vers; if (z.p && z.y < 10) { z.fin = 1; poussiere(z.x, 12); secousse = Math.max(secousse, 5); Son.jouer('chute'); }
      if (!z.fin && Math.abs(z.x - v.x) < z.r + largeur - 8 && z.y - z.r * .8 < v.y + haut(v) && z.y + z.r * .8 > v.y + (z.n === 'sol' ? 0 : 6) && !(z.n === 'sol' && v.y > 34)) { if (atteindre(z.de, v, z.d, { magie: 1, chute: z.chute, dir: Math.sign(z.vx), y: borne(z.y, v.y + 20, v.y + 180) })) z.fin = 1; }
      for (const w of tirs) if (w !== z && w.de !== z.de && !w.fin && !z.fin && Math.abs(w.x - z.x) < w.r + z.r) { if (!w.s || z.s) w.fin = 1; if (!z.s || w.s) z.fin = 1; impact(v, z.x, z.y, true, 1, true); Son.jouer('garde'); }
      if (Math.abs(z.x) > 760) z.fin = 1; if (z.t % 2 === 0) grain(z.x - Math.sign(z.vx) * 14, z.y + alea(-z.r, z.r) * .7, -z.vx * .1, alea(-.5, 1), 18, alea(2, 5), z.de.f.couleur.join(), { p: 0, flou: 1 }); } tirs = tirs.filter(z => !z.fin); }

  /* ---------- L'adversaire ---------- */
  function penser(c, v) {
    const i = c.ia, n = borne([.05, .8, 1.7][niveau] + battus.size * .08, 0, 2.3), reflexe = [20, 13, 7][Math.round(Math.min(2, n))], r = Math.random; i.t--; i.pare--;
    const av = c.cote > 0 ? 'd' : 'g', ar = c.cote > 0 ? 'g' : 'd', dx = Math.abs(v.x - c.x), menace = (v.etat === 'coup' || v.etat === 'pouvoir') && v.t >= Math.min(reflexe, 12) && dx < 210 ? v.coup : tirs.find(z => z.vers === c && Math.abs(z.x - c.x) < 60 + 9 * (22 - reflexe));
    if (menace && i.vu !== menace) { i.vu = menace; if (r() < .16 + n * .27) { if (menace.r && menace.n && r() < .4) i.saute = 1; else i.pare = 24; } } if (!menace) i.vu = null;
    if (i.pare > 0) { c.k = { [ar]: 1, b: r() < .3 }; return; }
    if (i.t <= 0) { i.t = alea(10, 34 - n * 8) | 0; const o = r(), pres = 122 * c.f.portee; i.k = {};
      if (dx > 330) { if (c.jauge >= 34 && o < .25 + n * .14 && !['pique', 'sol'].includes(c.f.pouvoir) | (c.f.pouvoir === 'sol' && dx < 420) && c.f.pouvoir !== 'chaine') i.p = 1; else i.k[av] = 1; }
      else if (dx > pres) { if (c.jauge >= 34 && o < .1 + n * .1) i.p = 1; else if (o < .2 + n * .05) { i.k[av] = 1; i.saute = 1; } else if (o < .86) i.k[av] = 1; else i.k[ar] = 1; }
      else if (o < .2 + n * .17) { i.k.b = r() < .3; r() < .56 ? i.l = 1 : i.h2 = 1; if (n > .8) i.suite = r() < n * .24; } else if (o < .62 + n * .08) i.k[ar] = 1; else i.k = {};
      if (v.etat === 'chute' || v.etat === 'releve') i.k = r() < .5 ? { [ar]: 1 } : {}; }
    c.k = { ...i.k }; if (i.saute) { if (c.etat === 'libre') c.k.h = 1; else i.saute = 0; }
    for (const b of ['l', 'h2', 'p']) if (i[b]) { c.tampon[b] = 8; i[b] = 0; }
    if (i.suite && c.etat === 'coup' && c.touche) { c.tampon[c.jauge >= 34 && r() < .3 ? 'p' : 'h2'] = 8; i.suite = 0; } if (c.etat === 'saut' && c.vy < 2 && dx < 170 && r() < .12 + n * .1) c.tampon[r() < .5 ? 'l' : 'h2'] = 4;
  }

  /* ---------- Le déroulé ---------- */
  const dire = (t, c = '') => { const e = $c('.annonce'); e.textContent = t; e.className = 'annonce ' + c; void e.offsetWidth; e.classList.add('la'); };
  function preparerManche() { for (const [c, x, s] of [[A, -150, 1], [D, 150, -1]]) { const m = c.manches, j = c.jauge; Object.assign(c, naitre(c.id, x, s), { manches: m, jauge: Math.max(34, j) }); } tirs = []; grains = []; chrono = 60 * 60; sous = 'annonce'; ts = 0; lentement = 0; cam.x = 0; dire(T('Manche {n}', { n: manche })); Son.jouer('gong'); hud(true); }
  function commencer() { Son.pret(); if (battusDe !== moi) { battus = new Set(); battusDe = moi; } if (!lui) lui = tirer(); decor = F[lui].decor; A = naitre(moi, -150, 1); D = naitre(lui, 150, -1); manche = 1; changer('jeu'); preparerManche(); }
  const tirer = () => { const r = IDS.filter(i => i !== moi && !battus.has(i)), s = r.length ? r : IDS.filter(i => i !== moi); return s[Math.floor(Math.random() * s.length)]; };
  function finManche(g) { sous = 'ko'; ts = 0; if (g) g.manches++; else { A.manches++; D.manches++; } }
  function regle() { ts++;
    if (sous === 'annonce') { if (ts === 62) dire(T('Combattez\u00a0!'), 'vif'); if (ts === 78) { etat(A, 'libre'); etat(D, 'libre'); sous = 'combat'; } }
    else if (sous === 'combat') { chrono--; if (A.pv <= 0 || D.pv <= 0) { dire('K.-O.', 'vif'); finManche(A.pv > 0 ? A : D.pv > 0 ? D : null); } else if (chrono <= 0) { dire(T('Temps écoulé')); finManche(A.pv === D.pv ? null : A.pv > D.pv ? A : D); } }
    else if (sous === 'ko') { if (ts === 95) { const g = A.pv === D.pv ? null : A.pv > D.pv ? A : D; if (g) etat(g, 'victoire'); for (const c of [A, D]) if (c !== g && !c.mort) etat(c, 'attente'); dire(g ? T('{nom} gagne', { nom: nom(g.id) }) : T('Égalité')); hud(true); } if (ts === 230) { const fin = A.manches > 1 || D.manches > 1; if (!fin) { manche++; preparerManche(); } else finir(); } }
  }
  const nom = id => T(F[id].nom);
  function finir() { sous = 'fin'; const g = A.manches === D.manches ? null : A.manches > D.manches ? A : D, gagne = g === A && !deux; if (gagne) battus.add(lui); const tout = gagne && battus.size === IDS.length - 1, f = $c('.fin'); $c('.annonce').className = 'annonce';
    f.innerHTML = `<h2>${tout ? T('Tout le bestiaire est à terre') : g ? T('{nom} gagne', { nom: nom(g.id) }) : T('Égalité')}</h2>${deux ? '' : `<p class="rangs">${IDS.filter(i => i !== moi).map(i => `<i class="${battus.has(i) ? 'fait' : ''}"></i>`).join('')}<b>${battus.size} / ${IDS.length - 1}</b></p>`}<button type="button" class="suite" value="${gagne && !tout ? 'suivant' : 'revanche'}">${T(gagne && !tout ? 'Adversaire suivant' : 'Revanche')}</button><button type="button" value="choix">${T('Changer de bête')}</button><button type="button" value="fiche">${T('Voir la fiche')}<small>${nom(lui)}</small></button>`; f.hidden = false; f.querySelector('.suite').focus({ preventScroll: true }); if (tout) battusDe = ''; }

  /* ---------- Le dessin ---------- */
  const C1 = document.createElement('canvas'), C2 = document.createElement('canvas'), g1 = C1.getContext('2d'), g2 = C2.getContext('2d'); let ech = 1, contour = true, lent = 0;
  function peindreBete(c, o = 1) {
    const L = 620, H = 470, W = Math.ceil(L * ech), V = Math.ceil(H * ech); if (C1.width !== W || C1.height !== V) { C1.width = C2.width = W; C1.height = C2.height = V; }
    g1.setTransform(1, 0, 0, 1, 0, 0); g1.globalCompositeOperation = 'source-over'; g1.clearRect(0, 0, W, V); g1.setTransform(ech * c.cote, 0, 0, ech, W / 2, V - 60 * ech);
    const fige = c.etat === 'ko' ? .15 : 1; c.h = (c.h || 0) + fige / 60;
    const q = Betes.dessiner(g1, c.id, c.pose, { t: c.h * 1.15 + (c === D ? 2 : 0), lag: c.lag, vy: borne(c.vy, -8, 8), air: !ausol(c), bouche: c.bouche, aile: ausol(c) ? .06 : Math.sin(temps / 5) * .9 });
    g1.setTransform(1, 0, 0, 1, 0, 0); g1.globalCompositeOperation = 'source-atop'; const n = g1.createLinearGradient(0, V * .3, 0, V); n.addColorStop(0, 'rgba(5,7,16,.12)'); n.addColorStop(1, 'rgba(4,5,12,.55)'); g1.fillStyle = n; g1.fillRect(0, 0, W, V);
    if (c.eclat) { g1.fillStyle = `rgba(255,214,170,${c.eclat / 24})`; g1.fillRect(0, 0, W, V); }
    const x = c.x - L / 2, y = -c.y - H + 60;
    const om = G.createRadialGradient(0, 0, 0, 0, 0, 1); om.addColorStop(0, 'rgba(0,0,0,.6)'); om.addColorStop(1, 'rgba(0,0,0,0)'); G.save(); G.translate(c.x, 5); const e = 1 - Math.min(.6, c.y / 400); G.scale((c.etat === 'ko' || c.etat === 'chute' ? 130 : 78) * e, 12 * e); G.fillStyle = om; G.beginPath(); G.arc(0, 0, 1, 0, 7); G.fill(); G.restore();
    G.globalAlpha = o; G.drawImage(C1, x, y, L, H);
    if (contour) { const d = Math.max(1, 1.7 * ech); g2.globalCompositeOperation = 'source-over'; g2.clearRect(0, 0, W, V); g2.drawImage(C1, 0, 0); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = `rgb(${F[lui || moi].halo})`; g2.fillRect(0, 0, W, V); g2.globalCompositeOperation = 'destination-out'; g2.drawImage(C1, -d, d * 1.1); G.globalAlpha = .5 * o; G.drawImage(C2, x, y, L, H); }
    G.globalAlpha = 1; const m = z => [c.x + z[0] * c.cote, -c.y + z[1]]; c.main = m(q.poing); return { poing: m(q.poing), pied: m(q.pied), bouche: m(q.bouche), lame: (() => { const a = c.pose.wa * Math.PI / 180, p = q.poing; return m([p[0] + Math.sin(a) * 122, p[1] + Math.cos(a) * 122]); })() };
  }
  function trainee(c, q) { const m = c.coup; if (c.etat === 'coup' && c.t > m.e * .8 && c.t <= m.e + m.a + 3 || c.etat === 'pouvoir' && c.f.pouvoir === 'bond' && c.t > 13) c.trace.push(q[m && c.etat === 'coup' ? m.g : 'poing']); else c.trace.shift(); if (c.trace.length > 8) c.trace.shift(); const t = c.trace; if (t.length < 3) return; G.save(); G.globalCompositeOperation = 'lighter'; G.lineCap = 'round'; for (let i = 1; i < t.length; i++) { const u = i / t.length; for (const [w, a] of [[20, .13], [7, .4]]) { G.strokeStyle = `rgba(${c.f.lueur},${a * u})`; G.lineWidth = w * u; G.beginPath(); G.moveTo(...t[i - 1]); G.lineTo(...t[i]); G.stroke(); } } G.restore(); }
  function peindreTir(z) { const c = z.de.f.couleur, r = z.r, s = Math.sign(z.vx), t = z.t; G.save(); G.translate(z.x, -z.y); G.scale(s, 1); G.globalCompositeOperation = 'lighter'; const l = G.createRadialGradient(0, 0, 0, 0, 0, r * 2.4); l.addColorStop(0, `rgba(${c},.5)`); l.addColorStop(1, `rgba(${c},0)`); G.fillStyle = l; G.fillRect(-r * 2.4, -r * 2.4, r * 4.8, r * 4.8);
    if (z.n === 'lame') { for (let i = 0; i < 4; i++) { G.fillStyle = `rgba(${i ? c : [235, 248, 255]},${.85 - i * .2})`; G.save(); G.translate(-i * 13, 0); G.beginPath(); G.arc(-r * .5, 0, r * 1.35, -1.25, 1.25); G.quadraticCurveTo(r * .5, 0, -r * .5 + Math.cos(-1.25) * r * 1.35, Math.sin(-1.25) * r * 1.35); G.fill(); G.restore(); } }
    if (z.n === 'eau') { G.globalCompositeOperation = 'source-over'; for (let i = 0; i < 26; i++) { const u = i / 26, a = t * .5 + i * 1.3; G.fillStyle = `rgba(${Betes.teinte([20, 110, 130], [220, 255, 250], (i * .618) % 1)},.72)`; G.beginPath(); G.arc(-u * r * 2.6 + Math.cos(a) * 5, Math.sin(a) * r * (1 - u) * .8, r * (.52 - u * .36), 0, 7); G.fill(); } }
    if (z.n === 'cri') for (let i = 0; i < 5; i++) { G.strokeStyle = `rgba(${c},${.75 - i * .13})`; G.lineWidth = 5 - i * .7; G.beginPath(); G.ellipse(-i * 17 + Math.sin(t * .6 + i) * 3, 0, r * .34, r * (1 - i * .13), 0, -1.7, 1.7); G.stroke(); }
    if (z.n === 'sol') { G.globalCompositeOperation = 'source-over'; for (let i = 0; i < 7; i++) { const x = r * .8 - i * r * .42, h = r * 2.3 * Math.max(0, Math.sin((i + 1 + (t % 5) / 5) / 8 * Math.PI)); const g = G.createLinearGradient(0, 14 - h, 0, 14); g.addColorStop(0, '#d2b98a'); g.addColorStop(1, '#2b2016'); G.fillStyle = g; G.beginPath(); G.moveTo(x - r * .3, 16); G.lineTo(x + ((i * 7) % 5) * 2 - 2, 16 - h); G.lineTo(x + r * .32, 16); G.fill(); } }
    if (z.n === 'ancre') { G.globalCompositeOperation = 'source-over'; G.rotate(t * .24); G.scale(r / 34, r / 34); for (const [w, col] of [[11, '#11181c'], [6, '#6e8890']]) { G.strokeStyle = col; G.lineWidth = w; G.lineCap = 'round'; G.beginPath(); G.moveTo(0, -32); G.lineTo(0, 30); G.moveTo(-15, -18); G.lineTo(15, -18); G.moveTo(-29, 8); G.quadraticCurveTo(-22, 32, 0, 32); G.quadraticCurveTo(22, 32, 29, 8); G.stroke(); G.beginPath(); G.arc(0, -39, 7, 0, 7); G.stroke(); } }
    G.restore(); }
  function peindre() {
    const L = vue.l, k = toile.width / L, s = secousse && !calme ? secousse * .55 : 0, sx = Math.sin(temps * 2.1) * s, sy = Math.cos(temps * 2.7) * s; ech = Math.min(k, 2.2);
    G.setTransform(k, 0, 0, k, toile.width / 2 - (cam.x + sx) * k, (vue.y + sy) * k); Decors.dessiner(G, decor, { ...vue, x: cam.x }, temps / 60);
    if (noir > 0) { G.fillStyle = `rgba(2,2,6,${Math.min(.78, noir / 14)})`; G.fillRect(cam.x - L, -vue.y - 40, 2 * L, vue.h + 80); if (noirDe) { const c = noirDe, r = G.createRadialGradient(c.x, -110, 10, c.x, -110, 260); r.addColorStop(0, `rgba(${c.f.couleur},.55)`); r.addColorStop(1, `rgba(${c.f.couleur},0)`); G.fillStyle = r; G.fillRect(c.x - 270, -380, 540, 420); } }
    const ordre = ['coup', 'pouvoir', 'victoire'].includes(A.etat) ? [D, A] : [A, D];
    for (const c of ordre) { const q = peindreBete(c, c.f.flotte ? .93 : 1); if (phase === 'jeu') trainee(c, q); if (c.chaine > 0) { const [x, y] = q.poing, b = c.x + c.cote * (c.chaine + 24); G.save(); for (const [w, col] of [[7, '#15110f'], [3.6, '#a7a39c']]) { G.lineWidth = w; G.strokeStyle = col; G.setLineDash([8, 5]); G.beginPath(); G.moveTo(x, y); G.quadraticCurveTo((x + b) / 2, y + 14 * Math.sin(temps), b, -120); G.stroke(); } G.setLineDash([]); G.strokeStyle = '#d8d3c8'; G.lineWidth = 5; G.lineCap = 'round'; G.beginPath(); G.arc(b - c.cote * 2, -112, 12, c.cote > 0 ? -1.6 : 0, c.cote > 0 ? 3.1 : 4.7); G.stroke(); G.restore(); } }
    tirs.forEach(peindreTir);
    for (const p of grains) { const u = p.vie / p.v0; if (p.eclair !== undefined) { G.save(); G.globalCompositeOperation = 'lighter'; G.translate(p.x, -p.y); G.rotate(p.eclair); const r = p.r * (1.25 - u * .5); G.fillStyle = `rgba(${p.c},${u})`; G.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, d = i % 2 ? r * .22 : r * (.6 + .4 * ((i * .618) % 1)); G.lineTo(Math.cos(a) * d, Math.sin(a) * d); } G.fill(); G.restore(); } else if (p.flou) { G.fillStyle = `rgba(${p.c},${.16 * u})`; G.beginPath(); G.arc(p.x, -p.y, p.r * (2 - u), 0, 7); G.fill(); } else if (p.trait) { G.strokeStyle = `rgba(${p.c},${u})`; G.lineWidth = p.r * .7; G.beginPath(); G.moveTo(p.x, -p.y); G.lineTo(p.x - p.vx * 2.4, -p.y + p.vy * 2.4); G.stroke(); } else { G.fillStyle = `rgba(${p.c},${Math.min(1, u * 1.6)})`; G.beginPath(); G.arc(p.x, -p.y, p.r, 0, 7); G.fill(); } }
    Decors.meteo(G, decor, { ...vue, x: cam.x }, temps / 60);
    const b = G.createLinearGradient(0, -vue.y, 0, -vue.y + vue.h); b.addColorStop(0, 'rgba(3,4,8,.62)'); b.addColorStop(.3, 'rgba(3,4,8,0)'); b.addColorStop(.8, 'rgba(3,4,8,0)'); b.addColorStop(1, 'rgba(3,4,8,.6)'); G.fillStyle = b; G.fillRect(cam.x - L, -vue.y - 30, 2 * L, vue.h + 60);
  }
  function cadrer(net) { const r = toile.clientWidth / Math.max(1, toile.clientHeight), max = Math.min(1180, 610 * r), min = Math.min(max, Math.max(400, (phase === 'choix' ? 372 : 340) * r)), d = Math.abs(A.x - D.x), but = borne(d + 300, min, max), k = net ? 1 : .08; cam.l += (but - cam.l) * k; const m = 700 - cam.l / 2; cam.x += (borne((A.x + D.x) / 2, -m, m) - cam.x) * (net ? 1 : .14); vue = { l: cam.l, h: cam.l / r }; vue.y = vue.h * (phase === 'choix' ? .9 : .85); ecartMax = max - 130; }
  let ecartMax = 900;
  const HUD = {}; function hud(tout) {
    for (const [c, n] of [[A, 'a'], [D, 'd']]) { const e = HUD[n] ??= { b: $c(`.cote-${n}`), v: {} }, ec = (k, val, f) => { if (e.v[k] !== val || tout) { e.v[k] = val; f(val); } }; c.pvL += (c.pv - c.pvL) * (c.etat === 'touche' || c.etat === 'vole' ? 0 : .07);
      ec('pv', Math.round(c.pv), v => { e.b.querySelector('.vie i').style.transform = `scaleX(${v / 1000})`; e.b.classList.toggle('mal', v < 250); }); ec('pvL', Math.round(c.pvL), v => { e.b.querySelector('.vie u').style.transform = `scaleX(${v / 1000})`; }); ec('j', Math.round(c.jauge), v => { e.b.querySelector('.jauge i').style.transform = `scaleX(${v / 100})`; e.b.querySelector('.jauge').className = 'jauge' + (v >= 100 ? ' pleine' : v >= 34 ? ' prete' : ''); if (n === 'a') $c('.touches [data-k=p]').classList.toggle('prete', v >= 34); });
      ec('n', nom(c.id), v => { e.b.querySelector('b').textContent = v; }); ec('m', c.manches, v => { e.b.querySelectorAll('.manches i').forEach((x, i) => x.classList.toggle('fait', i < v)); }); ec('s', c.serieT > 0 && c.serie > 1 ? c.serie : 0, v => { const x = e.b.querySelector('.serie'); if (v) x.textContent = `× ${v}`; x.classList.toggle('la', !!v); }); }
    const s = Math.max(0, Math.ceil(chrono / 60)); if (HUD.s !== s) { HUD.s = s; $c('.chrono').textContent = s; } }

  /* ---------- La boucle ---------- */
  let avant = 0, reste = 0, tourne = false;
  function pas() { temps++; if (noir > 0) noir--; if (secousse > 0) secousse = Math.max(0, secousse - .7); for (const p of grains) { p.vie--; p.x += p.vx; p.y += p.vy; p.vy -= p.p; if (p.y < 0 && !p.flou) { p.y = 0; p.vx *= .5; p.vy = 0; } } grains = grains.filter(p => p.vie > 0);
    if (phase === 'jeu') { if (gel > 0) { gel--; return; } if (lentement > 0) { lentement--; if (temps % 3) return; } A.k = clavier(1); if (deux) D.k = clavier(2); else if (sous === 'combat') penser(D, A); else D.k = {}; }
    avancer(A, D); avancer(D, A); bougerTirs();
    const d = D.x - A.x, e = 92; if (Math.abs(d) < e && Math.abs(A.y - D.y) < 120 && ![A, D].some(c => ['chute', 'ko', 'vole'].includes(c.etat) || c.etat === 'pouvoir' && c.f.pouvoir === 'bond')) { const p = (e - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); A.x -= p; D.x += p; }
    if (Math.abs(D.x - A.x) > ecartMax) { const s = Math.sign(D.x - A.x), x = (Math.abs(D.x - A.x) - ecartMax) / 2; A.x += s * x; D.x -= s * x; }
    if (phase === 'jeu') regle(); }
  function boucle(t) { if (!tourne) return; requestAnimationFrame(boucle); const dt = Math.min(100, t - avant); avant = t; if (pause) return; reste += dt; let n = 0; while (reste >= 1000 / 60 && n++ < 5) { reste -= 1000 / 60; pas(); } if (!n) return; if (n > 5) reste = 0; cadrer(); peindre(); if (phase === 'jeu') { hud(); Son.battre(Math.min(A.pv, D.pv) < 250); }
    lent += ((dt > 24 ? 1 : 0) - lent) * .02; if (lent > .6 && contour) { contour = false; lent = 0; } else if (lent > .6 && qualite > 1) { qualite = 1; lent = 0; taille(); } } // appareil lent : moins de détails plutôt que des saccades
  let qualite = 2; function taille() { const e = Math.min(devicePixelRatio || 1, qualite), l = Math.round(toile.clientWidth * e), h = Math.round(toile.clientHeight * e); if (l && (toile.width !== l || toile.height !== h)) { toile.width = l; toile.height = h; } if (A) cadrer(true); }
  new ResizeObserver(() => { taille(); if (tourne && A) peindre(); }).observe(toile);

  /* ---------- Commandes ---------- */
  const T1 = { KeyA: 'g', KeyD: 'd', KeyW: 'h', KeyS: 'b', KeyF: 'l', KeyG: 'h2', KeyH: 'p' }, T2 = { ArrowLeft: 'g', ArrowRight: 'd', ArrowUp: 'h', ArrowDown: 'b', KeyK: 'l', KeyL: 'h2', Semicolon: 'p' }, tenu = { 1: {}, 2: {} }, doigts = {};
  const clavier = j => deux ? { ...tenu[j] } : { g: tenu[1].g || tenu[2].g || doigts.g, d: tenu[1].d || tenu[2].d || doigts.d, h: tenu[1].h || tenu[2].h || doigts.h, b: tenu[1].b || tenu[2].b || doigts.b };
  const presser = (c, k) => { c.tampon[k] = 9; };
  addEventListener('keydown', e => { if (phase !== 'jeu' || e.ctrlKey || e.metaKey || e.altKey) return; // sur toute la page : le bouton cliqué disparaît et le focus avec lui
    if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); return sous === 'fin' ? changer('choix') : mettrePause(!pause); } if (pause || sous === 'fin') return; const k = T1[e.code], m = T2[e.code]; if (!k && !m) return; e.preventDefault(); if (e.repeat) return; const j = k ? 1 : 2, n = k || m; if ('gdhb'.includes(n)) tenu[j][n] = 1; else presser(deux && j === 2 ? D : A, n); });
  addEventListener('keyup', e => { const k = T1[e.code], m = T2[e.code]; if (k) tenu[1][k] = 0; if (m) tenu[2][m] = 0; }); const lacher = () => { for (const o of [tenu[1], tenu[2], doigts]) for (const k in o) o[k] = 0; };
  const croix = $c('.croix'); let doigt = null; const viser = e => { const r = croix.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, a = Math.abs(x), b = Math.abs(y), n = { g: x < -.1 && a > b * .42, d: x > .1 && a > b * .42, h: y < -.17 && b > a * .5, b: y > .15 && b > a * .5 }; for (const k in n) { doigts[k] = n[k] ? 1 : 0; croix.classList.toggle('v-' + k, !!n[k]); } }, leve = e => { if (e.pointerId !== doigt) return; doigt = null; for (const k of 'gdhb') { doigts[k] = 0; croix.classList.remove('v-' + k); } };
  croix.addEventListener('pointerdown', e => { e.preventDefault(); doigt = e.pointerId; croix.setPointerCapture(doigt); viser(e); }); croix.addEventListener('pointermove', e => { if (e.pointerId === doigt) viser(e); }); for (const t of ['pointerup', 'pointercancel']) croix.addEventListener(t, leve);
  boite.querySelectorAll('.touches [data-k]').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('v'); if (A && !pause) presser(A, b.dataset.k); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => b.classList.remove('v')); }); boite.addEventListener('contextmenu', e => { if (phase === 'jeu') e.preventDefault(); });
  function mettrePause(o) { if (phase !== 'jeu' || sous === 'fin') return; pause = o; $c('.arret').hidden = !o; lacher(); if (o) $c('.arret button').focus({ preventScroll: true }); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && boite.open) mettrePause(true); });

  /* ---------- L'écran de choix ---------- */
  const vignettes = {}, vignette = id => vignettes[id] ??= (() => { const c = document.createElement('canvas'); c.width = 208; c.height = 180; const g = c.getContext('2d'), [r, v, b] = F[id].couleur, d = g.createLinearGradient(0, 0, 0, 180); d.addColorStop(0, `rgb(${r * .34},${v * .34},${b * .34})`); d.addColorStop(1, '#0a0c10'); g.fillStyle = d; g.fillRect(0, 0, 208, 180); Betes.visage(g, id, 208, 180); return c; })();
  const barres = n => `<span class="note">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  function choisir() {
    const vu = reglage === 'moi' ? moi : lui, touchesClavier = Langue.code() === 'fr' || Langue.code() === 'br' ? ['Z Q S D', 'F G H', 'K L M'] : ['W A S D', 'F G H', 'K L ;'];
    $c('.choix').innerHTML = `<h2>${T('Choisissez votre bête')}</h2><div class="qui"><button type="button" value="moi" aria-pressed="${reglage === 'moi'}"><small>${T(deux ? 'Joueur {n}' : 'Votre bête', { n: 1 })}</small><b>${nom(moi)}</b></button><button type="button" value="lui" aria-pressed="${reglage === 'lui'}"><small>${T(deux ? 'Joueur {n}' : 'Adversaire', { n: 2 })}</small><b>${lui ? nom(lui) : T('Au hasard')}</b></button></div>
      <div class="grille">${IDS.map(i => `<button type="button" data-b="${i}" aria-label="${nom(i)}" title="${nom(i)}" aria-pressed="${i === vu}"${battusDe === moi && battus.has(i) ? ' class="battu"' : ''}></button>`).join('')}</div>
      <div class="notes">${vu ? `<span>${T('Force')} ${barres(F[vu].force)}</span><span>${T('Vitesse')} ${barres(F[vu].vitesse)}</span>` : ''}</div>
      <div class="bas-choix"><div class="niveaux">${['Facile', 'Normal', 'Difficile'].map((n, i) => `<button type="button" data-n="${i}" aria-pressed="${!deux && niveau === i}">${T(n)}</button>`).join('')}${tactile() ? '' : `<button type="button" data-n="deux" aria-pressed="${deux}">${T('2 joueurs')}</button>`}</div><button type="button" class="suite" value="go">${T('Combattre')}</button></div>
      <p class="aide">${T('Reculez pour parer. Votre pouvoir se recharge en frappant.')}${tactile() ? '' : `<br><b>${deux ? T('Joueur {n}', { n: 1 }) + '\u00a0: ' : ''}${touchesClavier[0]}</b> + <b>${touchesClavier[1]}</b>${deux ? `, <b>${T('Joueur {n}', { n: 2 })}\u00a0:` : ' / <b>'} ← ↑ ↓ →</b> + <b>${touchesClavier[2]}</b> (${T('Coup')}, ${T('Fort')}, ${T('Pouvoir')})`}</p>`;
    boite.querySelectorAll('.grille button').forEach(b => b.append(vignette(b.dataset.b)));
    const l = lui || IDS.find(i => i !== moi); decor = F[lui || moi].decor; if (!A || A.id !== moi || phase !== 'choix') A = naitre(moi, -118, 1); if (!D || D.id !== l) D = naitre(l, 118, -1); A.x = -118; D.x = 118; A.cote = 1; D.cote = -1; etat(A, 'libre'); etat(D, 'libre'); A.k = {}; D.k = {}; cadrer(true);
  }
  $c('.choix').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const f = boite.querySelector(':focus');
    if (b.value === 'go') return commencer(); if (b.value) { reglage = b.value; if (b.value === 'lui' && lui && b.getAttribute('aria-pressed') === 'true') lui = null; Ambiance.bruit('clic'); }
    else if (b.dataset.n) { deux = b.dataset.n === 'deux'; if (!deux) niveau = +b.dataset.n; Ambiance.bruit('clic'); }
    else { const i = b.dataset.b; if (reglage === 'moi') { moi = i; if (lui === i && !deux) lui = null; } else lui = i; Ambiance.crier({ id: i, famille: F[i].famille }); }
    const s = $c('.choix').scrollTop; choisir(); $c('.choix').scrollTop = s; if (b.dataset.b) { (reglage === 'moi' ? A : D).tampon.l = 9; $c(`[data-b="${b.dataset.b}"]`)?.focus({ preventScroll: true }); } });
  $c('.fin').addEventListener('click', async e => { const v = e.target.closest('button')?.value; if (!v) return; if (v === 'choix') { lui = null; return changer('choix'); } if (v === 'fiche') { const id = lui; boite.close(); if (!parId.has(id)) await changerPays(Pays.paysDe(id)).catch(() => {}); if (parId.has(id)) ouvrir(id); return; } if (v === 'suivant') lui = tirer(); commencer(); });
  $c('.arret').addEventListener('click', e => { const v = e.target.closest('button')?.value; if (v === 'go') mettrePause(false); if (v === 'choix') changer('choix'); }); $c('.pause').onclick = () => mettrePause(!pause);

  function changer(p) { phase = p; pause = false; lacher(); boite.dataset.phase = p; $c('.fin').hidden = $c('.arret').hidden = true; $c('.annonce').className = 'annonce'; gel = noir = secousse = lentement = 0; tirs = []; grains = []; if (p === 'choix') { A = D = null; choisir(); } taille(); }
  function ouvrirJeu() { document.body.classList.add('en-combat'); Ambiance.attenuer(true); changer('choix'); if (!tourne) { tourne = true; avant = performance.now(); requestAnimationFrame(boucle); } }
  boite.addEventListener('cancel', e => { if (phase === 'jeu') e.preventDefault(); });
  boite.addEventListener('close', () => { tourne = false; phase = ''; lacher(); document.body.classList.remove('en-combat'); Ambiance.attenuer(false); Ambiance.taire(); });
  addEventListener('langue', () => { if (phase === 'choix') choisir(); });
  // Pour régler l'équilibre : deux bêtes jouées par la machine, sans dessin (console : JeuCombat.simuler('ankou', 'melusine'))
  function simuler(a, b, n = 20, na = 1, nb = 1) { const r = { a: 0, b: 0, duree: 0 }, garde = [phase, niveau]; for (let i = 0; i < n; i++) { A = naitre(a, -150, 1); D = naitre(b, 150, -1); etat(A, 'libre'); etat(D, 'libre'); tirs = []; phase = 'essai'; let t = 0; while (t++ < 3600 && A.pv > 0 && D.pv > 0) { niveau = na; penser(A, D); niveau = nb; penser(D, A); pas(); } r.duree += t / 60 / n; if (A.pv > D.pv) r.a++; else if (D.pv > A.pv) r.b++; } [phase, niveau] = garde; return r; }
  const image = n => { pause = true; while (n-- > 0) pas(); cadrer(true); peindre(); hud(); }; // avance de n pas et dessine, jeu arrêté (contrôle des dessins)
  return { image, simuler, ouvrir: ouvrirJeu, changer, phase: () => phase, essai: () => ({ A, D, cam, vue, tirs, sous, contour, qualite }), regler: o => { if (o.moi) moi = o.moi; if (o.lui) lui = o.lui; if (o.niveau !== undefined) niveau = o.niveau; }, commencer };
})();
