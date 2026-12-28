/* Les bêtes du combat : petits personnages trapus à grosse tête, dessinés à l'ouverture du jeu, sans image à télécharger,
   puis passés en pixels (`pixeliser`) : couleurs franches, contour sombre.
   Chaque bête est un squelette articulé (tronc, tête, bras, jambes) habillé de morceaux peints une fois pour toutes
   (pelage, écailles, drap, os), plus ce qui flotte : queue, cheveux, cape, ailes. Unité : une bête debout mesure environ 230.
   Angles en degrés : 0 vers le bas, 90 devant, 180 vers le haut. La bête regarde à droite. */
const Betes = (() => {
  const CPU = { willReadFrequently: true }; // toutes les petites toiles restent au même endroit que celle du jeu : les faire passer par la puce graphique donnait des carrés noirs sur certains téléphones
  const R = 1.4, rad = a => a * Math.PI / 180, mix = (a, b, k) => a + (b - a) * k;
  let graine = 7; const h = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }, al = (a, b) => a + (b - a) * h();
  const teinte = (a, b, k) => a.map((v, i) => Math.round(mix(v, b[i], Math.max(0, Math.min(1, k))))), css = (c, o = 1) => `rgba(${c[0]},${c[1]},${c[2]},${o})`;

  /* ---------- Peindre une forme ---------- */
  function courbe(p, ferme = true, pas = 7) { // courbe lisse par les points ; un 3e nombre marque un angle vif
    const n = p.length, q = [], a = i => p[ferme ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (ferme ? n : n - 1); i++) {
      const p1 = a(i), p2 = a(i + 1), p0 = p1[2] ? p1 : a(i - 1), p3 = p2[2] ? p2 : a(i + 2);
      for (let k = 0; k < pas; k++) { const t = k / pas, u = t * t, v = u * t; q.push([0, 1].map(j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * v))); }
    }
    if (!ferme) q.push(p[n - 1]); return q;
  }
  const trace = (g, q, ferme = true) => { g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (ferme) g.closePath(); };
  function poil(g, x, y, a, l, w, c) { const cx = Math.cos(a), sx = Math.sin(a), b = al(-0.3, 0.3) * l; g.fillStyle = c; g.beginPath(); g.moveTo(x - sx * w, y + cx * w); g.quadraticCurveTo(x + cx * l * 0.5 - sx * b, y + sx * l * 0.5 + cx * b, x + cx * l, y + sx * l); g.quadraticCurveTo(x + cx * l * 0.5 - sx * b, y + sx * l * 0.5 + cx * b, x + sx * w, y - cx * w); g.fill(); }
  // m : matière { c couleur, s ombre, l lumière, t type, L longueur des poils, d densité } ; o.sens : direction du poil ou du pli
  function peindre(g, pts, m, o = {}) {
    const q = o.brut ? pts : courbe(pts), xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), L = m.L || 9, sens = rad(o.sens ?? 90);
    let aire = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length]; aire += p[0] * r[1] - r[0] * p[1]; }); const tour = Math.sign(aire) || 1; aire = Math.abs(aire / 2);
    const lum = (x, y) => 0.5 * (x - x0) / (x1 - x0 || 1) + 0.5 * (1 - (y - y0) / (y1 - y0 || 1)), W = x1 - x0, H = y1 - y0;
    const chemin = (dx = 0, dy = 0) => { const c = new Path2D(); q.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)); c.closePath(); return c; }, forme = chemin(), vif = teinte(m.c, m.l, 0.12), ombre = teinte(m.c, m.s, 0.62), clair = teinte(m.c, m.l, 0.62);
    if (m.t === 'poil' && !o.net) for (let i = 0; i < q.length; i += 2) { const p = q[i], n = q[(i + 1) % q.length], dx = n[0] - p[0], dy = n[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = dy / d * tour, ny = -dx / d * tour, l = lum(p[0], p[1]); poil(g, p[0] - nx * 4, p[1] - ny * 4, Math.atan2(ny + Math.sin(sens) * 0.9, nx + Math.cos(sens) * 0.9) + al(-0.2, 0.2), 6 + L * al(0.5, 0.95), 3.4, css(l > 0.62 ? clair : l > 0.36 ? vif : ombre)); }
    g.save(); g.fillStyle = css(vif); g.fill(forme); g.clip(forme);
    const hors = (dx, dy, c) => { const k = new Path2D(); k.rect(x0 - 40, y0 - 40, W + 80, H + 80); k.addPath(chemin(dx, dy)); g.fillStyle = css(c); g.fill(k, 'evenodd'); };
    hors(Math.min(9, W * 0.2), -Math.min(11, H * 0.16), ombre); hors(-Math.min(5, W * 0.12), Math.min(6, H * 0.1), clair);
    const touffes = (n, f) => { for (let i = 0; i < n; i++) f(al(x0, x1), al(y0, y1)); };
    if (m.t === 'poil' || m.t === 'plume') touffes(aire / 330, (x, y) => poil(g, x, y, sens + al(-0.3, 0.3), al(0.7, 1.1) * L + 3, 2.6, css(lum(x, y) + al(-0.3, 0.3) > 0.55 ? clair : ombre)));
    if (m.t === 'ecaille') { const e = (m.e || 5) * 2.1; for (let y = y0, k = 0; y < y1 + e; y += e * 0.7, k++) for (let x = x0 + (k % 2) * e / 2; x < x1 + e; x += e) { g.strokeStyle = css(lum(x, y) > 0.5 ? ombre : m.s, 0.8); g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, e * 0.5, 0.2, 2.9); g.stroke(); } }
    if (m.t === 'drap') touffes(aire / 620, (x, y) => { g.strokeStyle = css(ombre); g.lineWidth = 2.6; const l = al(16, 34); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(sens) * l, y + Math.sin(sens) * l); g.stroke(); });
    g.restore();
  }
  const morceau = (x0, y0, x1, y1, f) => { const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * R); c.height = Math.ceil((y1 - y0) * R); const g = c.getContext('2d', CPU); g.scale(R, R); g.translate(-x0, -y0); f(g); return { c, x0, y0, l: x1 - x0, h: y1 - y0 }; };
  const assombrir = m => { const c = document.createElement('canvas'); c.width = m.c.width; c.height = m.c.height; const g = c.getContext('2d', CPU); g.drawImage(m.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(4,5,10,.5)'; g.fillRect(0, 0, c.width, c.height); return { ...m, c }; };
  // Un membre : longueur, puis largeurs [position 0-1, arrière, avant]
  const membre = (L, pro, m, plus, sens = 90) => morceau(-46, -26, 62, L + 52, g => { peindre(g, [...pro.map(([t, a]) => [-a, t * L]), ...[...pro].reverse().map(([t, , b]) => [b, t * L])], m, { sens }); plus?.(g, L); });
  const cerner = m => { const f = (s, c) => { const t = document.createElement('canvas'); t.width = s.width; t.height = s.height; c(t.getContext('2d', CPU), t); return t; }, n = f(m.c, (g, t) => { g.drawImage(m.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(14,8,18,.8)'; g.fillRect(0, 0, t.width, t.height); }); return { ...m, c: f(m.c, g => { for (const [x, y] of [[-3, 0], [3, 0], [0, 3], [0, -3]]) g.drawImage(n, x, y); g.drawImage(m.c, 0, 0); }) }; }; // un liseré sombre détache les bras du corps
  const griffes = (g, x, y, n, l, a0, a1, c = [236, 228, 204], w = 2.2) => { for (let i = 0; i < Math.min(3, n); i++) { const N = Math.min(3, n), a = rad(mix(a0, a1, i / (N - 1))), px = x + i * 5 - N * 2.2; w = 3.2; g.fillStyle = css(c); g.beginPath(); g.moveTo(px - w, y); g.quadraticCurveTo(px + Math.cos(a) * l * 0.6 + w, y + Math.sin(a) * l * 0.5, px + Math.cos(a) * l, y + Math.sin(a) * l); g.quadraticCurveTo(px + Math.cos(a) * l * 0.3 - w, y + Math.sin(a) * l * 0.7, px + w, y); g.fill(); } };
  const oeil = (g, x, y, r, c) => { g.fillStyle = '#0d0a10'; g.beginPath(); g.ellipse(x, y, r * 2.5, r * 2, 0, 0, 7); g.fill(); g.fillStyle = css(c); g.beginPath(); g.ellipse(x + r * 0.2, y, r * 1.9, r * 1.45, 0, 0, 7); g.fill(); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(x + r * 0.7, y - r * 0.4, r * 0.75, 0, 7); g.fill(); };
  const dents = (g, p, l, bas, c = '#e2d8bd') => { g.fillStyle = c; p.forEach(([x, y, k = 1]) => { g.beginPath(); g.moveTo(x - 2.4, y); g.lineTo(x + 2.4, y); g.lineTo(x, y + (bas ? -1 : 1) * (l + 2) * k); g.fill(); }); };
  const main = (g, L, m, r = 8, o = {}) => { peindre(g, [[-r, L - 4], [-r * 0.9, L + r * 0.9], [r * 0.2, L + r * 1.6], [r * 1.05, L + r * 0.9], [r * 0.9, L - 3]], m, o); g.strokeStyle = css(m.s, 0.8); g.lineWidth = 1.1; for (let i = 0; i < 3; i++) { const x = -r * 0.4 + i * r * 0.45; g.beginPath(); g.moveTo(x, L + r * 0.7); g.lineTo(x + 0.8, L + r * 1.5); g.stroke(); } };
  const sabot = m => morceau(-22, -12, 34, 18, g => { peindre(g, [[-10, -9], [-9, 2], [-7, 9, 1], [17, 9, 1], [11, -2], [7, -10]], m, { net: 1 }); g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(9, -3); g.lineTo(6, 9); g.stroke(); });
  const patte = (m, l = 26, gr = 1) => morceau(-24, -16, 56, 20, g => { peindre(g, [[-10, -9], [-12, 4], [-8, 9, 1], [l, 9, 1], [l + 3, 4], [l * 0.6, -3], [8, -10]], m, { sens: 20 }); if (gr) griffes(g, l - 1, 4, 3, 9, 5, 35); });
  const M = (c, s, l, t, L, plus) => ({ c, s, l, t, L, ...plus });
  const OS = M([188, 178, 150], [58, 48, 38], [240, 232, 208], 'os'), CORNE = M([92, 74, 56], [22, 16, 14], [196, 172, 134], 'os');
  const boule = (m, r = 20) => morceau(-r - 14, -r - 14, r + 14, r + 14, g => { const p = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.push([Math.cos(a) * r, Math.sin(a) * r]); } peindre(g, p, m, { sens: 180 }); });

  /* ---------- Les huit combattants ---------- */
  const FICHES = {
    gevaudan: { nom: 'La Bête du Gévaudan', famille: 'bete', force: 3, vitesse: 5, decor: 'margeride', lueur: [255, 170, 60], halo: [255, 214, 160], T: 80, C: 44, J: 46, B: 40, A: 42, voute: 16, coups: ['griffe', 'griffeHaut', 'griffeBas', 'balayage', 'griffeAir', 'piedAir'], portee: 1, pouvoir: 'bond', couleur: [200, 60, 30],
      peindre(k) {
        const f = M([92, 46, 24], [18, 8, 6], [190, 106, 56], 'poil', 11), n = M([40, 18, 12], [10, 5, 5], [104, 56, 34], 'poil', 15);
        k.tronc = morceau(-62, -112, 62, 34, g => { peindre(g, [[-17, 10], [-21, -20], [-31, -52], [-24, -82], [-4, -92], [16, -84], [29, -58], [22, -28], [15, 10], [0, 18]], f, { sens: 100 }); peindre(g, [[-19, 0], [-26, -34], [-33, -58], [-25, -84], [-8, -93], [-14, -70], [-18, -40]], n, { sens: 120 }); peindre(g, [[12, -74], [22, -58], [18, -34], [10, -40]], M([150, 92, 58], [70, 34, 20], [214, 150, 104], 'poil', 8), { sens: 95 }); });
        const tete = o => morceau(-50, -84, 84, 34, g => {
          peindre(g, [[-13, -36], [-20, -66, 1], [0, -44]], n, { sens: 250 });
          if (o) { peindre(g, [[12, -10], [30, 4], [47, 13], [50, 18], [40, 20], [20, 14], [4, 2]], f, { sens: 170 }); g.fillStyle = '#4a0a0a'; g.beginPath(); g.moveTo(14, -12); g.lineTo(48, -13); g.lineTo(46, 13); g.lineTo(28, 3); g.fill(); g.fillStyle = '#a43434'; g.beginPath(); g.moveTo(22, -3); g.quadraticCurveTo(40, -2, 46, 6); g.quadraticCurveTo(40, 11, 26, 2); g.fill(); dents(g, [[34, 5, 1], [39, 9, 1], [45, 13, 1.7]], 8, 1); }
          else { peindre(g, [[10, -10], [34, -7], [48, -8], [46, -1], [24, 4], [4, 2]], f, { sens: 170 }); }
          peindre(g, [[-18, 8], [-26, -14], [-18, -38], [0, -45], [16, -38], [26, -29], [46, -25], [57, -21], [58, -14], [52, -10], [30, -9], [14, -4], [4, 10]], f, { sens: 170 });
          dents(g, [[24, -10, .6], [30, -10, .7], [36, -10, .7], [41, -10, .7], [49, -11, o ? 1.9 : 1.4]], 8);
          peindre(g, [[0, -40], [2, -72, 1], [15, -39]], f, { sens: 260 }); g.fillStyle = 'rgba(60,20,14,.8)'; g.beginPath(); g.moveTo(4, -42); g.lineTo(4, -62); g.lineTo(11, -40); g.fill();
          g.fillStyle = '#0c0808'; g.beginPath(); g.ellipse(56, -19, 4.4, 3.6, .3, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,8,6,.7)'; g.lineWidth = 1.4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(34 + i * 5, -24 + i); g.quadraticCurveTo(35 + i * 5, -20, 32 + i * 5, -17); g.stroke(); }
          oeil(g, 21, -28, 2.7, [255, 160, 40], .35);
        });
        k.tete = tete(0); k.teteO = tete(1);
        k.bras = membre(40, [[-.2, 11, 12], [.3, 12, 13], [1, 8, 8], [1.12, 5, 5]], f); k.avant = membre(42, [[-.1, 8, 8], [.35, 9, 9], [.95, 6, 7]], f, (g, L) => { main(g, L, n, 8.5, { sens: 90 }); griffes(g, 2, L + 11, 4, 15, 100, 50); });
        k.cuisse = membre(44, [[-.25, 15, 16], [.3, 17, 17], [1, 9, 10], [1.1, 5, 5]], f); k.tibia = membre(46, [[-.1, 9, 10], [.3, 10, 8], [.9, 6, 6], [1.05, 5, 6]], f); k.pied = patte(n, 24);
        k.anneau = boule(f, 14); k.anneau2 = boule(n, 12);
      },
      dos(g, k, p, s) { const q = []; for (let i = 0; i < 26; i++) { const u = i / 25; q.push([s.hx - 14 - 74 * u - s.lag * 14 * u, s.hy - 6 + 46 * u * (1 - u) - 34 * u * u + Math.sin(s.t * 4 - u * 5) * 9 * u]); } q.forEach((c, i) => tampon(g, i > 19 ? k.anneau2 : k.anneau, c[0], c[1], 0.62 - Math.abs(i - 9) / 60, Math.PI + 0.3)); } },

    ankou: { nom: 'L’Ankou', famille: 'spectre', force: 4, vitesse: 2, decor: 'chapelle', lueur: [150, 220, 255], halo: [170, 205, 255], T: 82, C: 46, J: 48, B: 40, A: 42, voute: 6, coups: ['manche', 'faux', 'mancheBas', 'fauxBas', 'manche', 'fauxAir'], portee: 1.32, pouvoir: 'lame', couleur: [120, 190, 235],
      peindre(k) {
        const d = M([34, 36, 46], [6, 7, 12], [112, 120, 146], 'drap'), b = M([24, 24, 32], [5, 5, 9], [84, 90, 112], 'drap');
        k.tronc = morceau(-60, -112, 60, 36, g => { peindre(g, [[-6, 0], [-14, -40], [-10, -80], [12, -82], [20, -50], [10, -4]], OS, {}); g.strokeStyle = 'rgba(20,14,12,.85)'; g.lineWidth = 3.4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(1, -72 + i * 10); g.quadraticCurveTo(14, -70 + i * 10, 19, -63 + i * 9); g.stroke(); } peindre(g, [[-16, 16], [-20, -30], [-25, -66], [-14, -90], [6, -94], [13, -84], [2, -62], [-1, -30], [8, 14]], d, { sens: 95 }); peindre(g, [[10, 12], [16, -24], [23, -62], [16, -84], [27, -72], [28, -40], [19, 10]], d, { sens: 95 }); peindre(g, [[-18, -4], [19, -8], [20, 0], [-18, 5]], M([74, 54, 36], [24, 16, 10], [130, 100, 66], 'peau')); });
        const tete = o => morceau(-64, -84, 72, 36, g => {
          if (o) peindre(g, [[-2, -4], [8, 6], [22, 9], [25, 3], [12, -3], [2, -12]], OS); else peindre(g, [[-2, -8], [8, -2], [22, 1], [25, -5], [12, -9]], OS);
          peindre(g, [[-14, -6], [-19, -26], [-12, -44], [6, -50], [22, -42], [26, -28], [22, -20], [27, -14], [24, -9], [8, -9], [-4, -2]], OS);
          g.fillStyle = '#0a0709'; g.beginPath(); g.ellipse(13, -27, 6.4, 6.8, .2, 0, 7); g.fill(); g.beginPath(); g.moveTo(24, -22); g.lineTo(20, -15); g.lineTo(26, -16); g.fill(); g.beginPath(); g.ellipse(1, -14, 4, 7, .5, 0, 7); g.fill();
          g.strokeStyle = '#2a201a'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(9 + i * 2.7, -13); g.lineTo(9 + i * 2.7, -7); g.stroke(); } oeil(g, 14, -27, 2.2, [130, 215, 255], 0);
          peindre(g, [[-18, -40], [-13, -62], [-6, -70], [12, -70], [18, -60], [21, -41]], b, { sens: 100 }); peindre(g, [[-52, -30], [-30, -40], [0, -44], [28, -43], [50, -34], [30, -35], [0, -36], [-28, -31]], b, { sens: 175 });
          g.strokeStyle = 'rgba(150,120,80,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-17, -45); g.quadraticCurveTo(2, -50, 20, -46); g.stroke();
        });
        k.tete = tete(0); k.teteO = tete(1);
        k.bras = membre(40, [[-.2, 12, 13], [.4, 11, 12], [1.05, 13, 12]], d); k.avant = membre(42, [[.3, 3, 3], [.9, 3, 3.4]], OS, (g, L) => { g.strokeStyle = css(OS.l); g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, L); g.lineTo(-6 + i * 4, L + 7); g.lineTo(-3 + i * 3.4, L + 15); g.stroke(); } peindre(g, [[-12, -4], [-15, 14], [-13, 28, 1], [-5, 21, 1], [2, 30, 1], [8, 20, 1], [15, 27, 1], [12, -4]], d); });
        k.cuisse = membre(46, [[-.1, 12, 13], [.5, 11, 12], [1.05, 10, 10]], b); k.tibia = membre(48, [[-.1, 5, 5], [.2, 3.4, 3.4], [.9, 3, 3], [1, 4, 5]], OS); k.pied = morceau(-20, -14, 40, 18, g => peindre(g, [[-7, -8], [-9, 8, 1], [25, 9, 1], [22, 4], [6, -4]], OS));
        k.arme = morceau(-70, -150, 90, 80, g => { const w = M([86, 58, 36], [26, 16, 10], [160, 118, 76], 'os'); peindre(g, [[-2.6, 70], [-3.4, 0], [-2, -128], [2.4, -128], [2.8, 0], [3, 70]], w); // la lame est montée à l'envers, tranchant dehors
          peindre(g, [[-4, -122], [20, -136], [52, -128], [82, -98, 1], [54, -112], [24, -114], [4, -110]], M([140, 150, 164], [44, 50, 62], [246, 250, 255], 'os')); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(4, -128); g.quadraticCurveTo(48, -138, 81, -99); g.stroke(); });
        k.etoffe = [d, b];
      },
      dos(g, k, p, s) { cape(g, s, [s.nx - 6, s.ny + 4], [s.hx - 18, s.hy], 62, [18, 19, 28], [74, 82, 108], 0.95); cheveux(g, s, s.tx - 6, s.ty - 24, 16, 46, [220, 220, 214], [120, 120, 124], 9); },
      devant(g, k, p, s) { robe(g, s, 58, [22, 23, 33], [92, 100, 126]); } },

    basajaun: { nom: 'Le Basajaun', famille: 'geant', force: 5, vitesse: 1, decor: 'pyrenees', lueur: [255, 226, 120], halo: [255, 232, 180], T: 88, C: 46, J: 44, B: 46, A: 48, voute: 10, ech: 1.1, coups: ['poing', 'marteau', 'poingBas', 'balayage', 'griffeAir', 'marteauAir'], portee: 1.02, pouvoir: 'sol', couleur: [215, 165, 70],
      peindre(k) {
        const f = M([112, 78, 42], [30, 18, 10], [206, 158, 94], 'poil', 15), c = M([150, 112, 62], [52, 32, 18], [232, 190, 124], 'poil', 22), p = M([150, 104, 78], [66, 36, 28], [220, 170, 134], 'peau');
        k.tronc = morceau(-78, -126, 78, 40, g => { peindre(g, [[-24, 12], [-31, -26], [-41, -64], [-30, -94], [-4, -104], [26, -96], [42, -66], [35, -28], [25, 12], [0, 22]], f, { sens: 92 }); peindre(g, [[-22, 2], [24, 2], [28, 16], [10, 26], [-12, 26], [-25, 15]], M([84, 56, 40], [30, 18, 12], [150, 110, 80], 'poil', 10)); });
        const tete = o => morceau(-54, -84, 60, 62, g => {
          peindre(g, [[-24, 14], [-32, -18], [-22, -48], [2, -60], [22, -50], [28, -32], [18, 0], [0, 18]], f, { sens: 110 });
          peindre(g, [[2, -40], [20, -42], [28, -32], [27, -26], [35, -18], [30, -13], [24, -8], [8, -6], [0, -20]], p); g.strokeStyle = 'rgba(50,24,18,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(10, -35); g.lineTo(27, -31); g.stroke();
          oeil(g, 20, -28.5, 2.1, [255, 210, 90], .15); if (o) { g.fillStyle = '#2a0908'; g.beginPath(); g.ellipse(23, -4, 8, 8, 0, 0, 7); g.fill(); dents(g, [[18, -10], [23, -11], [28, -10]], 4); }
          peindre(g, [[-6, -16], [8, -9], [30, -12], [33, o ? 6 : 0], [28, 26], [16, 50, 1], [6, 30], [-8, 14]], c, { sens: 92 }); if (o) { g.fillStyle = '#2a0908'; g.beginPath(); g.ellipse(24, -3, 7, 6, 0, 0, 7); g.fill(); dents(g, [[20, -8], [24, -8], [28, -8]], 5); }
          for (let i = 0; i < 60; i++) poil(g, al(-26, 14), al(-58, -34), rad(al(95, 170)), al(18, 40), al(.8, 1.5), css(teinte(c.s, c.l, h())));
        });
        k.tete = tete(0); k.teteO = tete(1);
        k.bras = membre(46, [[-.25, 15, 17], [.3, 17, 17], [1, 11, 12], [1.1, 7, 7]], f); k.avant = membre(48, [[-.1, 12, 12], [.35, 14, 13], [.95, 9, 10]], f, (g, L) => main(g, L, p, 12.5));
        k.cuisse = membre(46, [[-.25, 19, 20], [.4, 19, 19], [1, 13, 14], [1.1, 8, 8]], f); k.tibia = membre(44, [[-.1, 13, 13], [.3, 15, 12], [.9, 11, 11], [1.05, 9, 10]], f); k.pied = patte(f, 26, 0);
      },
      dos(g, k, p, s) { cheveux(g, s, s.tx - 10, s.ty - 34, 44, 78, [226, 184, 118], [66, 42, 22], 22); } },

    melusine: { nom: 'Mélusine', famille: 'fee', force: 3, vitesse: 4, decor: 'lusignan', lueur: [120, 255, 220], halo: [170, 240, 235], T: 70, C: 44, J: 46, B: 36, A: 38, voute: 2, ech: 1.03, coups: ['griffe', 'queue', 'griffeBas', 'queueBas', 'griffeAir', 'queueAir'], portee: 1.02, pouvoir: 'eau', couleur: [60, 200, 180],
      peindre(k) {
        const p = M([206, 164, 138], [96, 58, 56], [250, 220, 196], 'peau'), e = M([34, 104, 98], [6, 26, 34], [136, 226, 190], 'ecaille', 0, { e: 6 }), v = M([204, 184, 120], [92, 74, 40], [250, 236, 184], 'ecaille', 0, { e: 8 });
        k.tronc = morceau(-50, -98, 50, 34, g => { peindre(g, [[-13, 12], [-11, -18], [-16, -48], [-13, -68], [-2, -78], [10, -70], [14, -56], [11, -40], [9, -18], [13, 12], [0, 18]], p); peindre(g, [[-14, 14], [-12, -16], [-16, -44], [-10, -52], [8, -54], [19, -46], [17, -36], [10, -26], [10, -8], [14, 14], [0, 20]], e); g.strokeStyle = css([230, 200, 110]); g.lineWidth = 2; g.beginPath(); g.moveTo(-15, -47); g.quadraticCurveTo(2, -50, 18, -46); g.stroke(); });
        const tete = o => morceau(-46, -76, 50, 26, g => {
          peindre(g, [[-6, 8], [-6, -8], [6, -8], [6, 8]], p); peindre(g, [[-12, -12], [-15, -30], [-6, -46], [9, -46], [17, -37], [17, -30], [22, -23], [18, -20], [19, -15], [14, o ? -4 : -8], [2, -6]], p);
          g.fillStyle = '#7c1f24'; g.beginPath(); g.ellipse(15.5, o ? -13 : -14, 3.6, o ? 4.4 : 1.5, 0, 0, 7); g.fill(); if (o) dents(g, [[14, -16.5], [17, -16.5]], 3.4);
          g.strokeStyle = '#4a2218'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(8, -34); g.lineTo(16, -32); g.stroke(); oeil(g, 12.5, -28.5, 1.8, [110, 255, 210], 0);
          for (let i = 0; i < 90; i++) { const a = rad(al(170, 285)); poil(g, 1 + Math.cos(a) * al(8, 15), -30 + Math.sin(a) * al(10, 18), rad(al(100, 165)), al(16, 40), al(.9, 1.7), css(teinte([92, 28, 14], [236, 130, 58], h()))); }
          peindre(g, [[-12, -42, 1], [-14, -56, 1], [-7, -49, 1], [-2, -64, 1], [4, -51, 1], [11, -61, 1], [13, -45, 1], [0, -47]], M([204, 160, 66], [92, 60, 20], [255, 236, 160], 'os')); g.fillStyle = '#7ff0dd'; g.beginPath(); g.arc(1, -51, 2.4, 0, 7); g.fill();
        });
        k.tete = tete(0); k.teteO = tete(1);
        k.bras = membre(36, [[-.15, 7, 7], [.4, 7, 7], [1, 5, 5], [1.1, 3, 3]], p); k.avant = membre(38, [[-.1, 5, 5], [.4, 6, 6], [.95, 4, 4]], e, (g, L) => { main(g, L, p, 5.6); griffes(g, 1, L + 7, 4, 11, 95, 60, [170, 255, 226], 1.5); });
        k.anneau = boule(e, 20); k.anneau2 = boule(v, 14);
        k.aile = aile([18, 66, 70], [90, 200, 178]);
      },
      dos(g, k, p, s) { ailes(g, k.aile, s, 0.86); cheveux(g, s, s.tx - 8, s.ty - 28, 40, 86, [240, 134, 60], [90, 26, 14], 16); },
      jambes(g, k, p, s) { // une queue de serpent à la place des jambes ; elle fouette quand la pose lance la jambe
        const u = Math.max(0, Math.min(1, (p.cf - 62) / 30)) * (p.jf > 40 ? 1 : 0), f = s.pied, w = Math.sin(s.t * 3) * 6, y = s.sol;
        const pts = courbe([[s.hx, s.hy - 4], [s.hx + 6, s.hy + (y - s.hy) * 0.38], [mix(s.hx + 16, s.hx - 16, u), mix(y - 28, y - 30, u)], [mix(s.hx - 12, s.hx - 6, u), y - 14], [mix(s.hx - 66, s.hx + 34, u), mix(y - 13, mix(y - 16, f[1], .55), u)], [mix(s.hx - 104 - s.lag * 12, mix(s.hx, f[0], .82), u), mix(y - 30 + w, f[1] - 4, u)], [mix(s.hx - 88 - s.lag * 22, f[0] + 10, u), mix(y - 62 + w * 1.6, f[1] - 12, u)]], false, 9);
        pts.forEach((c, i) => { const t = i / (pts.length - 1), r = (1 - t) ** 0.7 * 0.88 + 0.1; tampon(g, k.anneau, c[0], c[1], r, t * 5); if (t < 0.62) tampon(g, k.anneau2, c[0] + 7 * r, c[1] + 4, r * 0.72, t * 5); });
      } },

    'de-krampus': { nom: 'Le Krampus', famille: 'bete', force: 4, vitesse: 3, decor: 'alpes', lueur: [255, 80, 40], halo: [255, 190, 170], T: 82, C: 45, J: 46, B: 41, A: 43, voute: 10, coups: ['griffe', 'griffeHaut', 'griffeBas', 'balayage', 'griffeAir', 'piedAir'], portee: 1.02, pouvoir: 'chaine', couleur: [230, 50, 40],
      peindre(k) {
        const f = M([46, 38, 40], [8, 6, 9], [142, 118, 114], 'poil', 14), p = M([112, 62, 52], [34, 14, 14], [204, 134, 110], 'peau');
        k.tronc = morceau(-64, -114, 64, 38, g => { peindre(g, [[-18, 12], [-22, -24], [-31, -58], [-23, -85], [-4, -94], [18, -86], [30, -60], [23, -26], [17, 12], [0, 20]], f, { sens: 95 }); g.strokeStyle = '#8d8a86'; g.lineWidth = 3; g.setLineDash([5, 3.4]); g.beginPath(); g.moveTo(-24, -78); g.quadraticCurveTo(6, -40, 24, -26); g.stroke(); g.setLineDash([]); g.strokeStyle = '#4a3018'; g.lineWidth = 6; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(0, 7, 19, -1); g.stroke(); for (const x of [-9, 4, 14]) { g.fillStyle = css([190, 150, 70]); g.beginPath(); g.arc(x, 8, 5, 0, 7); g.fill(); g.fillStyle = '#2a1c08'; g.fillRect(x - .8, 8, 1.6, 5); } });
        const tete = o => morceau(-70, -122, 66, 44, g => {
          const corne = d => peindre(g, [[-4 + d, -40], [-15 + d, -58], [-34 + d, -76], [-36 + d, -98], [-20 + d, -114, 1], [-25 + d, -96], [-20 + d, -80], [-2 + d, -62], [10 + d, -42]], CORNE); corne(12);
          peindre(g, [[-16, 10], [-24, -14], [-18, -38], [0, -47], [16, -42], [22, -30], [16, -4], [2, 12]], f, { sens: 130 });
          if (o) peindre(g, [[6, -8], [16, 6], [30, 12], [33, 6], [20, -4]], p);
          peindre(g, [[2, -38], [18, -42], [26, -34], [24, -29], [38, -19], [37, -12], [30, -10], [29, -5], [14, -6], [2, -14]], p); if (!o) peindre(g, [[6, -8], [28, -7], [31, 1], [20, 5], [8, 0]], p);
          g.strokeStyle = 'rgba(24,6,6,.8)'; g.lineWidth = 1.8; for (const [a, b, c, d] of [[8, -37, 25, -31], [22, -22, 27, -12], [10, -20, 16, -10]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 2, (b + d) / 2 - 2, c, d); g.stroke(); }
          g.fillStyle = css([190, 30, 34]); g.beginPath(); g.moveTo(26, -7); g.quadraticCurveTo(46, -4, 44, 20); g.quadraticCurveTo(43, 34, 50, 36); g.quadraticCurveTo(36, 40, 36, 20); g.quadraticCurveTo(36, 4, 22, -2); g.fill(); g.strokeStyle = 'rgba(90,6,12,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(28, -4); g.quadraticCurveTo(41, 2, 40, 22); g.stroke();
          dents(g, [[18, -7], [23, -8, 1.3], [30, -9, 1.1]], 7); oeil(g, 20, -30, 2.5, [255, 90, 40], .3); peindre(g, [[-6, -28], [-26, -34, 1], [-8, -20]], p); corne(0);
          for (let i = 0; i < 26; i++) poil(g, al(4, 18), al(2, 6), rad(al(75, 110)), al(12, 26), 1.3, css(teinte(f.s, f.l, h())));
        });
        k.tete = tete(0); k.teteO = tete(1);
        k.bras = membre(41, [[-.2, 12, 12], [.3, 12, 13], [1, 8, 8], [1.1, 5, 5]], f); k.avant = membre(43, [[-.1, 9, 9], [.35, 10, 9], [.95, 6, 7]], f, (g, L) => { main(g, L, p, 8.5); griffes(g, 2, L + 11, 4, 14, 100, 55, [90, 80, 74]); });
        k.cuisse = membre(45, [[-.25, 16, 17], [.35, 18, 16], [1, 10, 10], [1.1, 6, 6]], f); k.tibia = membre(46, [[-.1, 10, 10], [.3, 10, 8], [.8, 6, 6], [1, 9, 8]], f); k.pied = sabot(M([44, 34, 30], [10, 8, 8], [140, 116, 96], 'os')); k.anneau = boule(f, 11);
      },
      dos(g, k, p, s) { for (let i = 0; i < 22; i++) { const u = i / 21; tampon(g, k.anneau, s.hx - 12 - 58 * u - s.lag * 12 * u, s.hy + 2 + 38 * Math.sin(u * 3) - 30 * u + Math.sin(s.t * 5 - u * 5) * 7 * u, (i > 18 ? 0.55 : 0.36) - u * 0.1, 3); } } },

    'ie-banshee': { nom: 'La Banshee', famille: 'spectre', force: 2, vitesse: 4, decor: 'irlande', lueur: [150, 255, 210], halo: [190, 255, 230], T: 72, C: 44, J: 46, B: 38, A: 42, voute: 8, flotte: 1, coups: ['griffe', 'griffeHaut', 'griffeBas', 'griffeBasse', 'griffeAir', 'griffeAir'], portee: 1.08, pouvoir: 'cri', couleur: [150, 240, 200],
      peindre(k) {
        const d = M([118, 138, 132], [28, 40, 44], [222, 238, 226], 'drap'), p = M([176, 190, 178], [66, 80, 82], [238, 246, 232], 'peau');
        k.tronc = morceau(-48, -100, 48, 34, g => { peindre(g, [[-14, 14], [-12, -20], [-18, -50], [-13, -70], [0, -80], [12, -70], [17, -52], [11, -22], [14, 14]], d, { sens: 95 }); peindre(g, [[-5, -66], [3, -78], [10, -68], [7, -56]], p); g.strokeStyle = 'rgba(40,54,56,.6)'; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-1, -68 + i * 4); g.lineTo(8, -66 + i * 4); g.stroke(); } });
        const tete = o => morceau(-44, -72, 46, 30, g => {
          peindre(g, [[-4, 8], [-5, -8], [5, -8], [5, 8]], p); peindre(g, [[-11, -10], [-15, -28], [-7, -46], [8, -47], [17, -36], [16, -29], [21, -21], [17, -18], [17, o ? 4 : -7], [9, o ? 8 : -2], [0, -4]], p);
          g.fillStyle = '#0b1214'; g.beginPath(); g.ellipse(11, -29, 5.4, 5, .1, 0, 7); g.fill(); g.beginPath(); g.ellipse(13, o ? -5 : -12, o ? 4.4 : 3.2, o ? 9.5 : 1.6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(40,58,60,.55)'; g.beginPath(); g.ellipse(4, -15, 3, 7, .4, 0, 7); g.fill(); oeil(g, 12, -28.6, 1.9, [140, 255, 205], 0);
          g.strokeStyle = 'rgba(20,30,34,.6)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(9 + i * 2, -24); g.lineTo(8 + i * 2, -16 + i); g.stroke(); }
          for (let i = 0; i < 80; i++) { const a = rad(al(170, 290)); poil(g, 0 + Math.cos(a) * al(8, 15), -31 + Math.sin(a) * al(9, 18), rad(al(110, 175)), al(16, 42), al(.7, 1.4), css(teinte([92, 112, 112], [246, 252, 246], h()), .9)); }
        });
        k.tete = tete(0); k.teteO = tete(1);
        k.bras = membre(38, [[-.15, 8, 8], [.5, 9, 9], [1.05, 11, 10]], d); k.avant = membre(42, [[-.05, 4, 4], [.4, 4, 4], [.95, 3.4, 3.4]], p, (g, L) => { griffes(g, 0, L - 1, 5, 22, 102, 68, [220, 238, 224], 1.6); peindre(g, [[-9, -5], [-13, 16], [-12, 36, 1], [-4, 22, 1], [3, 32, 1], [9, 14], [9, -5]], d); });
      },
      dos(g, k, p, s) { cheveux(g, s, s.tx - 6, s.ty - 28, 52, 104, [240, 250, 242], [82, 104, 106], 20); },
      jambes(g, k, p, s) { robe(g, s, s.sol - s.hy + 4, [70, 92, 92], [206, 230, 218], 1); } },

    'no-draug': { nom: 'Le Draug', famille: 'marin', force: 4, vitesse: 2, decor: 'lofoten', lueur: [90, 220, 255], halo: [160, 230, 255], T: 84, C: 46, J: 46, B: 42, A: 44, voute: 12, ech: 1.05, coups: ['poing', 'marteau', 'poingBas', 'balayage', 'griffeAir', 'marteauAir'], portee: 1.06, pouvoir: 'ancre', couleur: [70, 180, 215],
      peindre(k) {
        const p = M([92, 126, 118], [18, 38, 44], [190, 220, 196], 'peau'), d = M([84, 66, 34], [20, 16, 14], [188, 156, 84], 'drap'), a = M([42, 62, 36], [10, 18, 14], [124, 156, 84], 'poil', 18), n = M([36, 40, 48], [8, 10, 14], [104, 114, 126], 'drap');
        const algues = (g, x0, x1, y0, y1, n, l) => { for (let i = 0; i < n; i++) poil(g, al(x0, x1), al(y0, y1), rad(al(80, 105)), al(.6, 1.3) * l, al(1.2, 2.6), css(teinte(a.s, a.l, h()))); };
        k.tronc = morceau(-66, -116, 66, 58, g => { peindre(g, [[-22, 40, 1], [-24, -20], [-33, -60], [-25, -86], [-4, -96], [20, -88], [33, -62], [27, -24], [26, 36, 1], [12, 28, 1], [0, 42, 1], [-10, 30, 1]], d, { sens: 92 }); peindre(g, [[6, -88], [14, -60], [10, -20], [2, -60]], p); g.fillStyle = '#c9a95a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(17 - i, -66 + i * 17, 2.4, 0, 7); g.fill(); } g.strokeStyle = css([170, 150, 110]); g.lineWidth = 5; g.setLineDash([4, 2]); g.beginPath(); g.moveTo(-24, -10); g.quadraticCurveTo(2, 0, 27, -12); g.stroke(); g.setLineDash([]); algues(g, -30, 24, -92, -70, 40, 34); });
        const tete = o => morceau(-48, -80, 52, 46, g => {
          peindre(g, [[-8, 10], [-10, -8], [8, -8], [9, 10]], p); if (o) peindre(g, [[-2, -6], [8, 8], [23, 11], [26, 3], [14, -5]], p);
          peindre(g, [[-15, -6], [-20, -26], [-11, -46], [7, -50], [21, -42], [24, -31], [21, -26], [28, -18], [24, -13], [25, o ? -9 : 0], [10, o ? -7 : 3], [-4, 0]], p);
          g.fillStyle = '#06181c'; g.beginPath(); g.ellipse(14, -29, 6.2, 5.4, .1, 0, 7); g.fill(); oeil(g, 15, -28.6, 2.6, [80, 220, 255], .1); g.fillStyle = '#081416'; g.beginPath(); g.moveTo(8, -10); g.lineTo(25, -11); g.lineTo(25, o ? 3 : -6); g.lineTo(10, o ? 0 : -5); g.fill(); dents(g, [[12, -10], [16, -10, .7], [21, -11]], 4.6, 0, '#b9b48c'); dents(g, [[14, o ? 2 : -5], [20, o ? 3 : -5]], 4, 1, '#b9b48c');
          algues(g, -18, 12, -50, -34, 60, 34); algues(g, 6, 22, 1, 4, 16, 26);
          peindre(g, [[-22, -38], [-18, -56], [0, -64], [18, -56], [25, -42], [36, -38], [20, -37], [-6, -38], [-30, -28]], n, { sens: 170 });
        });
        k.tete = tete(0); k.teteO = tete(1);
        k.bras = membre(42, [[-.2, 14, 14], [.4, 13, 13], [1.05, 11, 11]], d); k.avant = membre(44, [[-.1, 10, 10], [.4, 10, 10], [.7, 9, 9], [.95, 7, 7]], p, (g, L) => { main(g, L, p, 10); griffes(g, 2, L + 13, 4, 7, 95, 65, [60, 70, 60]); peindre(g, [[-12, -6], [-14, 16], [-10, 24, 1], [0, 18, 1], [10, 25, 1], [13, 14], [12, -6]], d); algues(g, -10, 8, 16, 24, 9, 26); });
        k.cuisse = membre(46, [[-.2, 15, 16], [.4, 14, 14], [1, 11, 11], [1.1, 7, 7]], n); k.tibia = membre(46, [[-.1, 10, 10], [.3, 11, 10], [1, 10, 10]], n, g => algues(g, -9, 8, 0, 20, 8, 28)); k.pied = morceau(-24, -16, 44, 20, g => peindre(g, [[-11, -10], [-12, 9, 1], [28, 9, 1], [26, 1], [10, -5], [9, -11]], M([40, 32, 28], [10, 8, 10], [120, 104, 86], 'peau')));
      },
      dos(g, k, p, s) { cheveux(g, s, s.tx - 8, s.ty - 24, 20, 58, [120, 150, 80], [14, 26, 18], 14); } },

    'us-mothman': { nom: 'Mothman', famille: 'bete', force: 3, vitesse: 4, decor: 'pont', lueur: [255, 40, 30], halo: [255, 180, 170], T: 80, C: 46, J: 50, B: 38, A: 40, voute: 8, coups: ['griffe', 'pied', 'griffeBas', 'balayage', 'griffeAir', 'piedAir'], portee: 1.05, pouvoir: 'pique', couleur: [240, 40, 40],
      peindre(k) {
        const f = M([66, 60, 62], [14, 12, 16], [178, 166, 158], 'poil', 10), n = M([92, 82, 78], [28, 22, 24], [212, 198, 184], 'poil', 18);
        k.tronc = morceau(-60, -116, 60, 34, g => { peindre(g, [[-13, 12], [-17, -26], [-26, -60], [-20, -86], [0, -95], [19, -86], [26, -60], [16, -26], [12, 12], [0, 18]], f, { sens: 92 }); peindre(g, [[-24, -72], [-18, -92], [0, -99], [20, -92], [27, -72], [12, -56], [0, -52], [-12, -56]], n, { sens: 95 }); });
        const tete = o => morceau(-46, -92, 54, 34, g => {
          for (const [x, a] of [[2, -60], [9, -42]]) { g.strokeStyle = css(n.l, .9); g.lineWidth = 1.6; const q = courbe([[x, -40], [x + 8 + (a + 60) * .3, -62], [x + 22 + (a + 60) * .4, -80]], false, 12); trace(g, q, false); g.stroke(); q.forEach((c, i) => { if (i > 4) for (const d of [-1, 1]) poil(g, c[0], c[1], rad(-55 + d * 75), 9 * Math.sin(i / q.length * 3) + 2, .8, css(n.l, .8)); }); }
          peindre(g, [[-18, 6], [-22, -16], [-14, -36], [2, -44], [17, -37], [24, -20], [18, -2], [4, 10]], f, { sens: 100 });
          for (const [x, y, r] of [[15, -24, 7.4], [-1, -25, 5.6]]) { g.fillStyle = '#1a0305'; g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.fill(); const d = g.createRadialGradient(x + 1.5, y - 2, 0, x, y, r); d.addColorStop(0, '#ffd2b0'); d.addColorStop(.3, '#ff3b22'); d.addColorStop(1, '#8a0608'); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); const e = g.createRadialGradient(x, y, r * .5, x, y, r * 3); e.addColorStop(0, 'rgba(255,40,20,.45)'); e.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = e; g.fillRect(x - 24, y - 24, 48, 48); }
          if (o) { g.fillStyle = '#1a0406'; g.beginPath(); g.ellipse(15, -5, 6, 7, 0, 0, 7); g.fill(); dents(g, [[11, -10], [15, -11], [19, -10]], 4); } for (let i = 0; i < 40; i++) poil(g, al(-20, 14), al(-4, 6), rad(al(75, 115)), al(8, 18), 1.4, css(teinte(n.s, n.l, h())));
        });
        k.tete = tete(0); k.teteO = tete(1);
        k.bras = membre(38, [[-.15, 9, 9], [.4, 8, 8], [1, 6, 6], [1.1, 4, 4]], f); k.avant = membre(40, [[-.1, 6, 6], [.4, 6, 6], [.95, 4, 4]], f, (g, L) => griffes(g, 0, L - 1, 4, 20, 100, 60, [70, 60, 60], 2.4));
        k.cuisse = membre(46, [[-.2, 12, 13], [.35, 12, 12], [1, 7, 7], [1.1, 4, 4]], f); k.tibia = membre(50, [[-.1, 7, 7], [.3, 6, 6], [.9, 4, 4], [1, 4, 4]], f); k.pied = patte(M([54, 46, 46], [14, 12, 12], [140, 124, 112], 'peau'), 24);
        k.aile = aile([52, 44, 44], [196, 170, 146], 1);
      },
      dos(g, k, p, s) { ailes(g, k.aile, s, 1.02); } },
  };

  /* ---------- Ce qui flotte ---------- */
  function tampon(g, m, x, y, e, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(e, e); g.drawImage(m.c, m.x0, m.y0, m.l, m.h); g.restore(); }
  function cheveux(g, s, x, y, n, L, clair, fonce, large) {
    g.lineCap = 'round'; n = Math.min(11, n); L *= 0.9; large *= 1.5; for (let i = 0; i < n; i++) { const u = i / n, v = (i * 0.618) % 1, l = L * (0.6 + 0.5 * v), o = Math.sin(s.t * 2.6 + i * 1.7) * 5, x0 = x - large * 0.4 + u * large, y0 = y + v * 12, ex = x0 - 14 - l * 0.22 - s.lag * l * 0.55 + o, ey = y0 + l * (1 - Math.min(0.75, Math.abs(s.lag) * 0.5)) - s.vy * 2; g.strokeStyle = css(teinte(fonce, clair, [0.35, 0.75, 1][i % 3])); g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 - 16, y0 + l * 0.2, x0 - 8 - s.lag * l * 0.2, y0 + l * 0.55, ex, ey); g.stroke(); } }
  function etoffe(g, s, haut, bas, sombre, clair) { // haut : de l'arrière vers l'avant ; bas : idem, déchiré
    const xs = [...haut, ...bas].map(p => p[0]), ys = [...haut, ...bas].map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    g.fillStyle = css(teinte(sombre, clair, 0.4)); g.beginPath(); haut.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); for (let i = bas.length - 1; i >= 0; i--) { const p = bas[i], d = 5 + 9 * ((i * 0.618) % 1); g.lineTo(p[0], p[1] - (i % 2 ? d : 0)); } g.closePath(); g.fill();
    for (let i = 1; i < bas.length - 1; i += 2) { const u = i / (bas.length - 1), a = haut[0], b = haut[haut.length - 1], hx = mix(a[0], b[0], u), hy = mix(a[1], b[1], u); g.strokeStyle = css(i % 4 === 1 ? sombre : clair, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy + 8); g.quadraticCurveTo(mix(hx, bas[i][0], 0.4), mix(hy, bas[i][1], 0.55), bas[i][0], bas[i][1] - 11); g.stroke(); } }
  function cape(g, s, h1, h2, L, sombre, clair) { const n = 11, bas = []; for (let i = 0; i < n; i++) { const u = i / (n - 1); bas.push([h2[0] - 40 + u * 44 - s.lag * 46 + Math.sin(s.t * 3 + u * 5) * 5, h2[1] + L - Math.abs(s.lag) * 26 * (1 - u) - s.vy * 3 + Math.sin(s.t * 2.4 + u * 7) * 3]); } etoffe(g, s, [[h1[0] - 16, h1[1] + 14], [h1[0] - 6, h1[1]], [h1[0] + 12, h1[1] + 6]], bas, sombre, clair); }
  function robe(g, s, L, sombre, clair, spectre) { const n = spectre ? 15 : 13, bas = []; for (let i = 0; i < n; i++) { const u = i / (n - 1); bas.push([s.hx - 30 + u * 56 - s.lag * (spectre ? 40 : 18) + Math.sin(s.t * 3 + u * 6) * (spectre ? 7 : 2.5), s.hy + L + (spectre ? Math.sin(s.t * 2 + u * 9) * 8 - 10 : 0) - s.vy * 2]); }
    if (!spectre) { etoffe(g, s, [[s.hx - 17, s.hy - 6], [s.hx + 17, s.hy - 6]], bas, sombre, clair); return; }
    g.save(); g.globalAlpha *= 0.4; etoffe(g, s, [[s.hx - 15, s.hy - 6], [s.hx + 14, s.hy - 6]], bas.map(([x, y], i) => [x - 12 - s.lag * 12, y + 6 * Math.sin(i)]), sombre, clair); g.restore(); etoffe(g, s, [[s.hx - 15, s.hy - 6], [s.hx + 14, s.hy - 6]], bas.map(([x, y]) => [mix(x, s.hx, 0.12), y - 9]), sombre, clair); }
  function aile(sombre, clair, papillon) { return morceau(-190, -150, 20, 110, g => {
    const doigts = papillon ? [[-60, -128], [-138, -118], [-172, -70], [-150, -14], [-104, 34], [-62, 84]] : [[-52, -128], [-136, -120], [-176, -56], [-150, 14], [-98, 52], [-44, 60]], b = [[4, 0, 1], [-18, -70], ...doigts.flatMap((d, i) => { const n = doigts[i + 1]; return n && i ? [[...d, 1], papillon ? [mix(d[0], n[0], .5) + 4, mix(d[1], n[1], .5) + 2] : [mix(d[0], n[0], .5) + 20, mix(d[1], n[1], .5) - 6]] : [[...d, i ? 1 : 0]]; }), [-14, 28]];
    peindre(g, b, { c: teinte(sombre, clair, .25), s: teinte(sombre, [0, 0, 0], .6), l: clair, t: papillon ? 'plume' : 'peau', L: 13 }, { sens: 165 });
    for (const [i, d] of doigts.entries()) { if (!i) continue; g.strokeStyle = css(teinte(sombre, [0, 0, 0], .4), .85); g.lineWidth = papillon ? 2 : 4.4; g.beginPath(); g.moveTo(-4, -4); g.quadraticCurveTo(-46, i < 3 ? -92 : -30, d[0], d[1]); g.stroke(); g.strokeStyle = css(clair, .5); g.lineWidth = 1.2; g.stroke(); }
    if (papillon) for (const [x, y, r] of [[-116, -66, 15], [-78, 10, 11]]) { g.fillStyle = 'rgba(20,8,10,.85)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(214,150,96,.9)'; g.lineWidth = 2.6; g.stroke(); g.fillStyle = 'rgba(210,60,40,.85)'; g.beginPath(); g.arc(x + 2, y - 2, r * .4, 0, 7); g.fill(); }
  }); }
  function ailes(g, m, s, e) { const b = s.aile ?? 0; for (const [d, o] of [[14, 0.72], [0, 1]]) { g.save(); g.translate(s.nx - 8 + d, s.ny + 16); g.rotate(rad(s.tr * 0.5 - 6 + b * 26 + Math.sin(s.t * 2.2) * 2.5 + d * 1.2)); g.scale(e * (0.52 + 0.42 * Math.abs(b) + 0.03 * Math.sin(s.t * 2.2) - d * 0.006), e * (1 - 0.1 * Math.abs(b))); g.globalAlpha *= o; g.drawImage(m.c, m.x0, m.y0, m.l, m.h); g.restore(); } }

  /* ---------- Assembler ---------- */
  const faites = {};
  function preparer(id) { if (faites[id]) return faites[id]; graine = 7 + id.length * 101; const f = FICHES[id], k = {}; f.peindre(k); for (const n of ['bras', 'avant', 'cuisse', 'tibia', 'pied']) if (k[n]) k[n + 'D'] = assombrir(k[n]); for (const n of ['bras', 'avant']) k[n] = cerner(k[n]); return faites[id] = k; }
  const pose = (g, m, x, y, a, sx = 1, sy = 1) => { g.save(); g.translate(x, y); g.rotate(-rad(a)); g.scale(sx, sy); g.drawImage(m.c, m.x0, m.y0, m.l, m.h); g.restore(); };
  // p : pose (angles), s : { t temps, lag traîne, vy, bouche, aile } ; origine aux pieds. Rend les points utiles : poing, bouche, pied
  const TETES = { gevaudan: 1.42, ankou: 1.42, basajaun: 1.34, melusine: 1.62, 'de-krampus': 1.3, 'ie-banshee': 1.62, 'no-draug': 1.42, 'us-mothman': 1.5 }, kT = 0.72, kJ = 0.6, kB = 0.76, GROS = 1.16;
  function dessiner(g, id, p, s) {
    const f0 = FICHES[id], f = { ...f0, T: f0.T * kT, C: f0.C * kJ, J: f0.J * kJ, B: f0.B * kB, A: f0.A * kB }, k = preparer(id), e = (f.ech || 1) * GROS, kt = TETES[id], pt = (x, y, a, l) => [x + Math.sin(rad(a)) * l, y + Math.cos(rad(a)) * l];
    g.save(); g.scale(e, e);
    const gf = pt(0, 0, p.cf, f.C), pf = pt(...gf, p.jf, f.J), gb = pt(0, 0, p.cb, f.C), pb = pt(...gb, p.jb, f.J), bas = Math.max(pf[1], pb[1]) + 9;
    const hx = 0, hy = -bas - (f.flotte ? 6 + Math.sin(s.t * 2.2) * 4 : 0) + Math.sin(s.t * 3.1) * 1.2, tr = p.t + f.voute, [nx, ny] = [hx + Math.sin(rad(tr)) * f.T, hy - Math.cos(rad(tr)) * f.T], te = tr * 0.35 + p.n;
    const o = { ...s, hx, hy, nx, ny, tx: nx, ty: ny, tr, sol: 0, pied: [hx + pf[0], hy + pf[1]] };
    const ep = [mix(hx, nx, 0.86), mix(hy, ny, 0.86) + 2], bb = [ep[0] + 5, ep[1]], bf = [ep[0] - 4, ep[1] + 2];
    if (p.rot) { g.translate(0, -30 * Math.abs(p.rot) / 90); g.rotate(rad(p.rot)); g.translate(0, 0); }
    const cb = pt(...bb, p.bb, f.B), cf = pt(...bf, p.bf, f.B), mb = pt(...cb, p.ab, f.A), mf = pt(...cf, p.af, f.A);
    f.dos?.(g, k, p, o);
    pose(g, k.avantD, ...cb, p.ab, 1.1, kB); pose(g, k.brasD, ...bb, p.bb, 1, kB);
    if (f.jambes) f.jambes(g, k, p, o);
    else for (const [c, t, pi, x, a, b, ge, pd] of [[k.cuisseD, k.tibiaD, k.piedD, 5, p.cb, p.jb, gb, pb], [k.cuisse, k.tibia, k.pied, -3, p.cf, p.jf, gf, pf]]) { const plat = s.air || b > 45 ? b * 0.9 : 0; pose(g, pi, hx + x + pd[0], hy + pd[1], plat); pose(g, t, hx + x + ge[0], hy + ge[1], b, 1, kJ); pose(g, c, hx + x, hy, a, 1, kJ); }
    pose(g, k.tronc, hx, hy, -tr, 1, kT); if (f.devant) f.devant(g, k, p, o);
    pose(g, s.bouche ? k.teteO : k.tete, nx, ny + 6, -te, kt, kt);
    if (k.arme) pose(g, k.arme, ...pt(...mf, p.af, 5), (p.wa ?? 172) - 180, 1.25, 0.86);
    pose(g, k.bras, ...bf, p.bf, 1, kB); pose(g, k.avant, ...cf, p.af, 1.1, kB);
    g.restore(); const z = q => [q[0] * e, q[1] * e];
    return { poing: z(mf), pied: z([hx + pf[0], hy + pf[1]]), bouche: z([nx + 30, ny - 14]), haut: z([nx, ny - 60 * kt]), centre: z([mix(hx, nx, .5), mix(hy, ny, .5)]) };
  }
  /* Passage en pixels : bords nets, couleurs regroupées, contour sombre d'un pixel */
  function pixeliser(g, l, h2, contour = true) {
    const im = g.getImageData(0, 0, l, h2), d = im.data, n = l * h2, plein = new Uint8Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) { if (d[j + 3] > 118) { plein[i] = 1; d[j + 3] = 255; d[j] = Math.min(255, Math.round(d[j] * 1.1 / 26) * 26); d[j + 1] = Math.min(255, Math.round(d[j + 1] * 1.1 / 26) * 26); d[j + 2] = Math.min(255, Math.round(d[j + 2] * 1.1 / 26) * 26); } else d[j + 3] = 0; }
    if (contour) for (let y = 0, i = 0, j = 0; y < h2; y++) for (let x = 0; x < l; x++, i++, j += 4) if (!plein[i] && (x && plein[i - 1] || x < l - 1 && plein[i + 1] || y && plein[i - l] || y < h2 - 1 && plein[i + l])) { d[j] = 20; d[j + 1] = 13; d[j + 2] = 26; d[j + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  return { FICHES, preparer, dessiner, pixeliser, teinte, css };
})();
