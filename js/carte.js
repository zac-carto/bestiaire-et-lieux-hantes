/* Bestiaire de France. Données : js/donnees.js (CREATURES, ICONES, FONDS, VIGNETTES). */
const FAMILLES = {
  dragon:  { nom: 'Dragons et serpents',           couleur: '#c8402c', icone: 'spiked-dragon-head' },
  bete:    { nom: 'Loups et bêtes étranges',       couleur: '#a06a3a', icone: 'direwolf' },
  cheval:  { nom: 'Chevaux enchantés',             couleur: '#4a86c0', icone: 'horse-head' },
  lutin:   { nom: 'Lutins et petit peuple',        couleur: '#5b9450', icone: 'pointy-hat' },
  fee:     { nom: 'Fées et dames des eaux',        couleur: '#c0588c', icone: 'mermaid' },
  geant:   { nom: 'Géants et ogres',               couleur: '#d08a26', icone: 'giant' },
  spectre: { nom: 'Revenants et croque-mitaines',  couleur: '#8d93a8', icone: 'grim-reaper' },
};
const OS = '#e4ddcc', NUIT = '#07090c', TERRE = '#202725', MER = '#0a1219', EAU = '#6ea9c9', RIVE = '#2a5468';
const VUE_FRANCE = [[-5.4, 41.3], [9.7, 51.2]];
const Z_IGN = 8; // au-delà, le fond dessiné laisse place aux tuiles de l'IGN

const $ = s => document.querySelector(s);
const creatures = CREATURES.features.map(f => ({ ...f.properties, lngLat: f.geometry.coordinates }));
const parId = new Map(creatures.map(c => [c.id, c]));
const sansAccent = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/’/g, "'").toLowerCase();
creatures.forEach(c => { c.index = sansAccent([c.nom, c.autres_noms, c.lieu, c.commune, c.departement, c.region].join(' ')); });
const cleTri = c => sansAccent(c.nom).replace(/^(les |la |le |lou |l')/, '');
creatures.sort((a, b) => cleTri(a).localeCompare(cleTri(b), 'fr'));

// Créatures régionales : la zone où on les raconte, et son étendue
const zones = new Map(FONDS.zones.features.map(f => {
  const b = [[180, 90], [-180, -90]];
  f.geometry.coordinates.flat(2).forEach(([x, y]) => { b[0][0] = Math.min(b[0][0], x); b[0][1] = Math.min(b[0][1], y); b[1][0] = Math.max(b[1][0], x); b[1][1] = Math.max(b[1][1], y); });
  return [f.properties.zone, b];
}));

// Départements où chaque créature est racontée : le sien, et ceux de sa zone si elle est régionale
const deps = new Map(FONDS.departements.features.map(f => {
  const b = [[180, 90], [-180, -90]], p = f.properties;
  f.geometry.coordinates.flat(2).forEach(([x, y]) => { b[0][0] = Math.min(b[0][0], x); b[0][1] = Math.min(b[0][1], y); b[1][0] = Math.max(b[1][0], x); b[1][1] = Math.max(b[1][1], y); });
  return [p.code, { code: p.code, nom: p.nom, centre: [p.x, p.y], bornes: b, contours: f.geometry.coordinates.map(q => q[0]) }];
}));
const ENTIERS = { BB: '29,22,56', PB: '64' };
creatures.forEach(c => { c.deps = new Set(`${c.code_dep},${ENTIERS[c.zone] || c.zone || ''}`.split(',').map(x => x.trim()).filter(x => deps.has(x))); });
const listeDeps = [...deps.values()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
const dedans = ([x, y], anneaux) => anneaux.some(a => { let d = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) d = !d; return d; });

const actives = new Set(Object.keys(FAMILLES));
let carte, touteLaFrance, pretes = false;
let selection = null, visibles = creatures;
let fond = 'creatures', depChoisi = null; // fond « départements » : aucune créature tant qu'on n'a pas choisi un département
const affichees = () => fond === 'creatures' ? visibles : depChoisi ? visibles.filter(c => c.deps.has(depChoisi)) : [];
// Dans un département, une créature régionale dont le repère est ailleurs se place au centre
const lieuDe = c => { if (!depChoisi || !c.zone) return c.lngLat; const d = deps.get(depChoisi); return dedans(c.lngLat, d.contours) ? c.lngLat : d.centre; };
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => Version.tel();
const couche = () => matchMedia('(max-height: 520px)').matches; // téléphone tenu à l'horizontale
// Partie de la carte que le volet et les boutons laissent libre
function marges() {
  if (!mobile()) return { top: 44, right: 66, bottom: 44, left: 84 }; // place pour les noms de Bretagne et de Corse
  const b = document.body;
  if (couche()) return { top: 10, right: 12, bottom: 10, left: b.clientWidth * 0.44 + 12 };
  return { top: 58, right: 8, bottom: selection ? 8 : 200, left: 8 };
}

/* ---------- Pictogrammes ---------- */
function medaillon(icone, couleur) { // pictogramme d'une famille
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
    <circle cx="32" cy="32" r="29" fill="${NUIT}" stroke="${couleur}" stroke-width="4"/>
    <svg x="14" y="14" width="36" height="36" viewBox="0 0 512 512">${ICONES[icone].replaceAll('currentColor', couleur)}</svg></svg>`;
}
function jeton(c, choisi) { // médaillon de la carte : le visage du monstre, cerclé de la couleur de sa famille
  const coul = FAMILLES[c.famille].couleur, r = 46;
  const image = VIGNETTES[c.id]
    ? `<clipPath id="k"><circle cx="64" cy="64" r="${r}"/></clipPath><image href="${VIGNETTES[c.id]}" x="${64 - r}" y="${64 - r}" width="${2 * r}" height="${2 * r}" clip-path="url(#k)" preserveAspectRatio="xMidYMid slice"/>`
    : `<svg x="34" y="34" width="60" height="60" viewBox="0 0 512 512">${ICONES[c.icone].replaceAll('currentColor', coul)}</svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
    <circle cx="64" cy="64" r="60" fill="${choisi ? '#e2602c' : NUIT}"/>${image}
    <circle cx="64" cy="64" r="51" fill="none" stroke="${NUIT}" stroke-width="10"/>
    <circle cx="64" cy="64" r="52" fill="none" stroke="${choisi ? '#ffd9b8' : coul}" stroke-width="7" ${c.precision === 'indicatif' ? 'stroke-dasharray="11.5 6.65"' : ''}/></svg>`;
}

function chargerImage(svg, taille) {
  return new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => {
      const cv = document.createElement('canvas'); cv.width = cv.height = taille;
      const g = cv.getContext('2d'); g.drawImage(im, 0, 0, taille, taille);
      ok(g.getImageData(0, 0, taille, taille));
    };
    im.onerror = ko;
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
function motifMer() { // houle à peine visible
  const cv = document.createElement('canvas'); cv.width = 96; cv.height = 48;
  const g = cv.getContext('2d'); g.fillStyle = MER; g.fillRect(0, 0, 96, 48);
  g.strokeStyle = '#0f1c26'; g.lineWidth = 1.6;
  for (const [y, d] of [[12, 0], [36, 48]]) {
    g.beginPath();
    for (let x = -4; x <= 100; x += 2) g.lineTo(x, y + 3 * Math.sin((x + d) / 96 * Math.PI * 4));
    g.stroke();
  }
  return g.getImageData(0, 0, 96, 48);
}

/* ---------- Fond de carte ---------- */
const source = data => ({ type: 'geojson', data, tolerance: 0.2 });
const ign = (id, couche, reste) => ({ id: 'ign-' + id, source: 'ign', 'source-layer': couche, minzoom: Z_IGN, ...reste });
const parmi = (champ, ...v) => ['in', ['get', champ], ['literal', v]];
const style = {
  version: 8,
  sources: {
    voisins: source(FONDS.pays_voisins_ne), france: source(FONDS.france),
    departements: source(FONDS.limites_departements), frontieres: source(FONDS.frontieres_ne),
    fleuves: source(FONDS.cours_eau_ne), zones: source(FONDS.zones),
    deps: { ...source(FONDS.departements), promoteId: 'code' },
    'deps-noms': source({ type: 'FeatureCollection', features: [] }),
    // Tracés lissés, invisibles : ils portent les noms des cours d'eau
    'fleuves-noms': source(FONDS.cours_eau_etiquettes),
    mers: source({ type: 'FeatureCollection', features: [
      ['Océan Atlantique', -4.3, 45.6], ['Manche', -2.6, 49.95], ['Mer Méditerranée', 5.6, 42.2], ['Mer du Nord', 2.5, 51.75],
    ].map(([nom, x, y]) => ({ type: 'Feature', properties: { nom }, geometry: { type: 'Point', coordinates: [x, y] } })) }),
    ign: { type: 'vector', tiles: ['https://data.geopf.fr/tms/1.0.0/PLAN.IGN/{z}/{x}/{y}.pbf'], minzoom: 0, maxzoom: 18,
           bounds: [-6, 41, 10, 51.5], attribution: '© <a href="https://www.ign.fr/">IGN</a>, Plan IGN' },
  },
  layers: [
    { id: 'mer', type: 'background', paint: { 'background-color': MER } },
    // Lueur froide le long des côtes
    ...[[34, '#0b151d'], [24, '#0d1b25'], [15, '#10242f'], [8, '#17333f'], [4, '#234b59']].flatMap(([l, c], i) =>
      ['voisins', 'france'].map(s => ({ id: `cote-${s}-${i}`, type: 'line', source: s, maxzoom: Z_IGN,
        layout: { 'line-join': 'round' }, paint: { 'line-color': c, 'line-width': l } }))),
    { id: 'voisins', type: 'fill', source: 'voisins', maxzoom: Z_IGN, paint: { 'fill-color': '#0e1113', 'fill-antialias': false } },
    { id: 'voisins-trait', type: 'line', source: 'voisins', maxzoom: Z_IGN, paint: { 'line-color': '#23292b', 'line-width': 0.7 } },
    { id: 'france', type: 'fill', source: 'france', maxzoom: Z_IGN, paint: { 'fill-color': TERRE } },
    ign('bois', 'ocs_vegetation_surf', { type: 'fill', filter: parmi('symbo', 'ZONE_BOISEE', 'ZONE_FORET_FERMEE_FEUIL', 'ZONE_FORET_FERMEE_CONI', 'ZONE_FORET_FERMEE_MIXTE', 'ZONE_FORET_OUVERTE', 'ZONE_PEUPLERAIE'), paint: { 'fill-color': '#17211c' } }),
    ign('marais', 'ocs_vegetation_surf', { type: 'fill', filter: parmi('symbo', 'ZONE_MARAIS', 'ZONE_MARAIS_SALANT'), paint: { 'fill-color': '#152420' } }),
    ign('bati', 'bati_zone_surf', { type: 'fill', maxzoom: 15, paint: { 'fill-color': '#332a22' } }),
    ign('batiments', 'bati_surf', { type: 'fill', minzoom: 14, paint: { 'fill-color': '#4a3a2c' } }),
    ign('eau', 'hydro_surf', { type: 'fill', filter: parmi('symbo', 'SURFACE_D_EAU', 'BASSIN', 'ZONE_MARINE'), paint: { 'fill-color': MER, 'fill-outline-color': '#3b6a80' } }),
    ign('rivieres', 'hydro_reseau', { type: 'line', filter: parmi('symbo', 'COURS_D_EAU', 'COURS_D_EAU_MOY', 'COURS_D_EAU_LAR', 'CANAL'), paint: { 'line-color': RIVE, 'line-width': ['match', ['get', 'symbo'], 'COURS_D_EAU_LAR', 2, 'COURS_D_EAU_MOY', 1.3, 0.8] } }),
    ign('routes', 'routier_route', { type: 'line', minzoom: 9.5, filter: ['any', ['in', 'PRINCIPALE', ['get', 'symbo']], ['in', 'REGIONALE', ['get', 'symbo']], ['in', 'AUTOROU', ['get', 'symbo']]], paint: { 'line-color': '#4d4335', 'line-width': ['interpolate', ['linear'], ['zoom'], 9.5, 0.5, 14, 2.4] } }),
    ign('rues', 'routier_route', { type: 'line', minzoom: 12.5, filter: ['any', ['in', 'LOCALE', ['get', 'symbo']], ['in', 'NON_CLASSEE', ['get', 'symbo']]], paint: { 'line-color': '#38322a', 'line-width': ['interpolate', ['linear'], ['zoom'], 12.5, 0.4, 16, 2] } }),
    { id: 'departements', type: 'line', source: 'departements', maxzoom: Z_IGN, paint: { 'line-color': '#303836', 'line-width': 0.8 } },
    { id: 'fleuves', type: 'line', source: 'fleuves', maxzoom: Z_IGN, filter: ['<=', ['get', 'rang'], 10], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': RIVE, 'line-width': ['match', ['get', 'rang'], 4, 2, 5, 2, 6, 1.8, 1.1] } },
    { id: 'frontieres', type: 'line', source: 'frontieres', maxzoom: Z_IGN, paint: { 'line-color': '#2b3335', 'line-width': 1 } },
    { id: 'france-trait', type: 'line', source: 'france', maxzoom: Z_IGN, layout: { 'line-join': 'round' }, paint: { 'line-color': '#7d9296', 'line-width': 1.1 } },

    // Fond « départements »
    { id: 'dep-fond', type: 'fill', source: 'deps', layout: { visibility: 'none' }, paint: { 'fill-antialias': false, 'fill-opacity': 0.82, 'fill-color': TERRE } },
    { id: 'dep-trait', type: 'line', source: 'deps', layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': '#07090c', 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 1.2, 9, 2.4] } },
    { id: 'dep-survol', type: 'line', source: 'deps', filter: ['==', ['get', 'code'], ''], layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': OS, 'line-width': 2.2 } },
    { id: 'dep-halo', type: 'line', source: 'deps', filter: ['==', ['get', 'code'], ''], layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': '#e2602c', 'line-width': 22, 'line-blur': 18, 'line-opacity': 0.75 } },
    { id: 'dep-choisi', type: 'line', source: 'deps', filter: ['==', ['get', 'code'], ''], layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': '#ffd9b8', 'line-width': 2 } },
    { id: 'dep-nombres', type: 'symbol', source: 'deps-noms', maxzoom: 9, layout: { visibility: 'none', 'text-field': ['to-string', ['get', 'n']], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 4.8, 14, 7, 20], 'text-padding': 0 },
      paint: { 'text-color': OS, 'text-halo-color': 'rgba(7,9,12,.9)', 'text-halo-width': 1.6 } }, // seul quand le nom ne tient pas
    { id: 'dep-noms', type: 'symbol', source: 'deps-noms', maxzoom: 9, layout: { visibility: 'none', 'text-field': ['format', ['get', 'nom'], {}, '\n', {}, ['get', 'n'], { 'font-scale': 1.35 }], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 4.8, 11.5, 7, 16], 'text-max-width': 7, 'text-line-height': 1.05, 'text-padding': 1, 'symbol-sort-key': ['-', 0, ['get', 'n']] },
      paint: { 'text-color': OS, 'text-halo-color': 'rgba(7,9,12,.9)', 'text-halo-width': 1.6 } },

    // Étendue d'une créature régionale, éclairée quand on la choisit ou qu'on la survole
    { id: 'zone-halo', type: 'line', source: 'zones', filter: ['==', ['get', 'zone'], ''], layout: { 'line-join': 'round' }, paint: { 'line-color': OS, 'line-width': 16, 'line-blur': 14, 'line-opacity': 0.5 } },
    { id: 'zone-fond', type: 'fill', source: 'zones', filter: ['==', ['get', 'zone'], ''], paint: { 'fill-color': OS, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.24, 10, 0.08], 'fill-antialias': false } },
    { id: 'zone-trait', type: 'line', source: 'zones', filter: ['==', ['get', 'zone'], ''], layout: { 'line-join': 'round' }, paint: { 'line-color': OS, 'line-width': 1.6, 'line-dasharray': [3, 2], 'line-opacity': 0.9 } },

    { id: 'nom-mers', type: 'symbol', source: 'mers', maxzoom: Z_IGN, layout: { 'text-field': ['get', 'nom'], 'text-font': ['Eau Italic'], 'text-size': 20, 'text-letter-spacing': 0.08, 'text-max-width': 7 }, paint: { 'text-color': EAU, 'text-halo-color': MER, 'text-halo-width': 2 } },
    { id: 'nom-fleuves', type: 'symbol', source: 'fleuves-noms', maxzoom: Z_IGN,
      layout: { 'symbol-placement': 'line', 'text-field': ['get', 'nom'], 'text-font': ['Eau Italic'], 'text-size': 13.5, 'symbol-spacing': 200, 'text-max-angle': 65, 'text-offset': [0, -0.7], 'text-letter-spacing': 0.04, 'text-padding': 2 },
      paint: { 'text-color': EAU, 'text-halo-color': TERRE, 'text-halo-width': 1.4 } },
    ign('nom-eau', 'toponyme_hydro_lin', { type: 'symbol', layout: { 'symbol-placement': 'line', 'text-field': ['get', 'texte'], 'text-font': ['Eau Italic'], 'text-size': 14, 'symbol-spacing': 420, 'text-max-angle': 40 }, paint: { 'text-color': EAU, 'text-halo-color': TERRE, 'text-halo-width': 1.4 } }),
    ign('nom-lieux', 'toponyme_localite_ponc', { type: 'symbol',
      filter: ['any', ['in', 'COMMUNE', ['get', 'txt_typo']], ['in', 'CHEF_LIEU', ['get', 'txt_typo']], ['in', 'commune', ['get', 'txt_typo']], parmi('txt_typo', 'TYPO_A_1', 'TYPO_A_2', 'TYPO_A_3', 'TYPO_A_4', 'TYPO_A_5')],
      layout: { 'text-field': ['get', 'texte'], 'text-font': ['Carte Medium'], 'text-size': 13, 'text-padding': 6 }, paint: { 'text-color': '#a9aea6', 'text-halo-color': 'rgba(7,9,12,.85)', 'text-halo-width': 1.3 } }),
  ],
};

/* ---------- Écartement des médaillons ----------
   Deux créatures peuvent partager un lieu (Metz) ou se toucher à petite échelle.
   Les médaillons s'écartent alors, et un filet les relie à leur vrai point. */
const rayon = z => z < 4.8 ? Math.max(9, 17 - (4.8 - z) * 12) : 17 + 15 * Math.min(1, (z - 4.8) / 3.8);
const versPixel = ([lon, lat], ech) => [(lon + 180) / 360 * ech, (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * ech];
const versLngLat = ([x, y], ech) => [x / ech * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y / ech))) * 180 / Math.PI];

function placer(z) {
  const ech = 512 * 2 ** z, mini = 2 * rayon(z) + 2;
  const pts = affichees().map((c, i) => {
    const a = versPixel(lieuDe(c), ech);
    return { c, a, p: [a[0] + 0.01 * Math.cos(i * 2.4), a[1] + 0.01 * Math.sin(i * 2.4)] };
  });
  for (let k = 0; k < 160; k++) {
    if (k < 120) for (const q of pts) { q.p[0] += (q.a[0] - q.p[0]) * 0.06; q.p[1] += (q.a[1] - q.p[1]) * 0.06; }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[j].p[0] - pts[i].p[0], dy = pts[j].p[1] - pts[i].p[1], d = Math.hypot(dx, dy) || 0.001;
      if (d >= mini) continue;
      const e = (mini - d) / 2 / d;
      pts[i].p[0] -= dx * e; pts[i].p[1] -= dy * e; pts[j].p[0] += dx * e; pts[j].p[1] += dy * e;
    }
  }
  const points = [], filets = [];
  for (const { c, a, p } of pts) {
    const deplace = Math.hypot(p[0] - a[0], p[1] - a[1]) > rayon(z) * 0.55;
    const pos = versLngLat(p, ech);
    points.push({ type: 'Feature', properties: { id: c.id, nom: c.nom, image: c.id, choisi: c.id === selection, couleur: FAMILLES[c.famille].couleur }, geometry: { type: 'Point', coordinates: pos } });
    if (deplace) filets.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [lieuDe(c), pos] } },
                             { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: lieuDe(c) } });
  }
  return { points: { type: 'FeatureCollection', features: points }, filets: { type: 'FeatureCollection', features: filets } };
}
function dessiner() {
  if (!pretes) return;
  const d = placer(carte.getZoom());
  carte.getSource('creatures').setData(d.points);
  carte.getSource('filets').setData(d.filets);
}

let zoneVue = '';
function eclairer(c) { // allume la zone d'une créature régionale, ou l'éteint
  if (fond === 'deps') c = null; // le département choisi est déjà éclairé
  const cle = c?.zone ? c.id : '';
  if (!pretes || cle === zoneVue) return;
  zoneVue = cle;
  for (const id of ['zone-halo', 'zone-fond', 'zone-trait']) {
    carte.setFilter(id, ['==', ['get', 'zone'], c?.zone || '']);
    if (cle) carte.setPaintProperty(id, (id === 'zone-fond' ? 'fill' : 'line') + '-color', FAMILLES[c.famille].couleur);
  }
}

/* ---------- Panneau ---------- */
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const txt = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  .replace(/« /g, '«\u00a0').replace(/ ([»:;!?])/g, '\u00a0$1'); // pas de guillemet ni de deux-points seul en début de ligne

for (const [cle, f] of Object.entries(FAMILLES)) {
  const b = el(`<button type="button" class="famille" aria-pressed="true">${medaillon(f.icone, f.couleur)}<b>${f.nom}</b><span>${creatures.filter(c => c.famille === cle).length}</span></button>`);
  b.dataset.cle = cle;
  b.onclick = () => {
    // Premier clic : isoler la famille. Ensuite : ajouter ou retirer.
    if (actives.size === 7) { actives.clear(); actives.add(cle); }
    else if (actives.has(cle)) { actives.delete(cle); if (!actives.size) Object.keys(FAMILLES).forEach(k => actives.add(k)); }
    else actives.add(cle);
    filtrer();
  };
  $('#familles').append(b);
}
$('#toutes').onclick = () => { Object.keys(FAMILLES).forEach(k => actives.add(k)); $('#recherche').value = ''; filtrer(); };
$('#recherche').oninput = filtrer;
$('#hasard').onclick = () => {
  const choix = visibles.length ? visibles : creatures;
  ouvrir(choix[Math.floor(Math.random() * choix.length)].id);
};

const tete = c => VIGNETTES[c.id] ? `<img src="${VIGNETTES[c.id]}" alt="" width="52" height="52">` : medaillon(c.icone, FAMILLES[c.famille].couleur);
/* ---------- Fond « départements » ---------- */
const CLASSES = [[0, '#171d1d', 'aucune'], [1, '#3d2a21', '1'], [2, '#6b3825', '2 ou 3'], [4, '#a5482a', '4 ou 5'], [6, '#e2602c', '6 et plus']];
$('.cle-dep').innerHTML = `<p>Nombre de créatures racontées dans chaque département, créatures régionales comprises</p><div>${CLASSES.map(([, c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`;
const combien = code => visibles.reduce((n, c) => n + c.deps.has(code), 0);
const pluriel = (n, vide = 'aucune créature') => n ? `${n} créature${n > 1 ? 's' : ''}` : vide;
function peindreDeps() {
  if (!pretes) return;
  const actif = fond === 'deps', comptes = new Map(listeDeps.map(d => [d.code, combien(d.code)]));
  for (const id of ['dep-fond', 'dep-trait', 'dep-survol', 'dep-halo', 'dep-choisi', 'dep-noms', 'dep-nombres']) carte.setLayoutProperty(id, 'visibility', actif ? 'visible' : 'none');
  carte.setLayoutProperty('nom-fleuves', 'visibility', actif && !depChoisi ? 'none' : 'visible');
  if (!actif) return;
  for (const [code, n] of comptes) carte.setFeatureState({ source: 'deps', id: code }, { n });
  const n = ['coalesce', ['feature-state', 'n'], 0];
  // Un département choisi : on l'éclaire en plongeant les autres dans la nuit
  carte.setPaintProperty('dep-fond', 'fill-color', depChoisi ? NUIT : ['step', n, ...CLASSES.flatMap(([min, c], i) => i ? [min, c] : [c])]);
  carte.setPaintProperty('dep-fond', 'fill-opacity', depChoisi ? ['case', ['==', ['get', 'code'], depChoisi], 0, 0.78] : 0.82);
  for (const id of ['dep-halo', 'dep-choisi']) carte.setFilter(id, ['==', ['get', 'code'], depChoisi || '']);
  carte.getSource('deps-noms').setData({ type: 'FeatureCollection', features: listeDeps.filter(d => d.code !== depChoisi && !depChoisi).map(d => ({ type: 'Feature', properties: { nom: d.nom, n: comptes.get(d.code) }, geometry: { type: 'Point', coordinates: d.centre } })) });
}
function cadrerDep() {
  const m = marges(), b = 60;
  if (depChoisi) carte.fitBounds(deps.get(depChoisi).bornes, { padding: { top: m.top + b / 3, right: m.right + b, bottom: m.bottom + b / 3, left: m.left + b }, maxZoom: 10.5, animate: !calme, duration: 1300 });
  else touteLaFrance();
}
function choisirDep(code, bouger = true) {
  if (selection) fermer();
  depChoisi = code; survolerDep(''); $('#recherche').value = '';
  document.body.classList.toggle('dans-dep', !!code);
  filtrer(); $('#panneau').scrollTop = 0; if (mobile()) deplier(false);
  if (bouger) cadrerDep();
}
function changerFond(f) {
  if (f === fond) return;
  if (selection) fermer();
  fond = f; depChoisi = null; $('#recherche').value = '';
  document.body.classList.toggle('deps', f === 'deps'); document.body.classList.remove('dans-dep');
  document.querySelectorAll('#fond button').forEach(b => b.setAttribute('aria-pressed', b.value === f));
  survolerDep(''); filtrer(); touteLaFrance();
}
let depSurvole = '';
function survolerDep(code) {
  if (!pretes || code === depSurvole) return;
  depSurvole = code; carte.setFilter('dep-survol', ['==', ['get', 'code'], code]);
  const d = deps.get(code); $('#bulle').hidden = !d;
  if (d) $('#bulle').innerHTML = `<b>${txt(d.nom)}</b> ${pluriel(combien(code))}`;
}
document.querySelectorAll('#fond button').forEach(b => { b.onclick = () => changerFond(b.value); });
$('#tous-deps').onclick = () => choisirDep(null);

function listerDeps(q) { // liste des départements, à la place des créatures
  const trouves = listeDeps.map(d => ({ d, n: combien(d.code), parNom: q && sansAccent(d.nom + ' ' + d.code).includes(q) })).filter(x => q ? x.parNom || x.n : actives.size === 7 || x.n);
  if (q) trouves.sort((a, b) => b.parNom - a.parNom);
  $('#compte').textContent = trouves.length ? 'Choisissez un département' : 'Aucun département ne correspond.';
  $('#liste').replaceChildren(...trouves.map(({ d, n }) => {
    const li = el(`<li><button type="button" class="item dep"><i style="background:${CLASSES.findLast(c => n >= c[0])[1]}">${d.code}</i><span><b>${txt(d.nom)}</b><small>${pluriel(n)}</small></span></button></li>`);
    li.firstChild.onclick = () => choisirDep(d.code);
    return li;
  }));
}

function filtrer() {
  const q = sansAccent($('#recherche').value.trim());
  visibles = creatures.filter(c => actives.has(c.famille) && q.split(/\s+/).every(m => c.index.includes(m)));
  document.querySelectorAll('.famille').forEach(b => b.setAttribute('aria-pressed', actives.has(b.dataset.cle)));
  $('#toutes').hidden = actives.size === 7 && !q;
  peindreDeps(); dessiner();
  $('#recherche').placeholder = fond === 'deps' && !depChoisi ? 'Département ou créature' : 'Créature ou lieu';
  $('#titre-dep').hidden = !depChoisi;
  if (depChoisi) $('#titre-dep h2').textContent = deps.get(depChoisi).nom;
  if (fond === 'deps' && !depChoisi) return listerDeps(q);
  const ici = affichees();
  $('#compte').textContent = ici.length ? pluriel(ici.length) : depChoisi && visibles.length === creatures.length ? 'Aucune créature recensée ici. Du moins, personne n’est revenu en parler.' : 'Aucune créature ne correspond. Essayez une commune ou un département voisin.';
  $('#liste').replaceChildren(...ici.map(c => {
    const li = el(`<li><button type="button" class="item">${tete(c)}<span><b>${txt(c.nom)}</b><small>${txt(c.lieu)}</small></span></button></li>`);
    li.firstChild.onclick = () => ouvrir(c.id);
    return li;
  }));
}

const distance = (a, b) => {
  const r = Math.PI / 180, dl = (b[1] - a[1]) * r, dg = (b[0] - a[0]) * r;
  return 12742 * Math.asin(Math.sqrt(Math.sin(dl / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dg / 2) ** 2));
};
const PRECISIONS = {
  site: 'Site précis cité par la légende',
  commune: 'Placée au centre de la commune citée',
  indicatif: 'Repère indicatif : la créature est connue dans toute la région',
};
const position = c => !c.zone ? PRECISIONS[c.precision]
  : c.zone === 'BB' ? 'Créature régionale\u00a0: la zone éclairée est la Basse-Bretagne, limite traditionnelle tracée à main levée'
  : c.zone === 'PB' ? 'Créature régionale\u00a0: la zone éclairée est le Pays basque français, tracé à main levée'
  : 'Créature régionale\u00a0: la zone éclairée montre les départements où on la raconte';
const OUVRAGES = {
  lefolkloredefran01sbuoft: 'Paul Sébillot, Le Folk-lore de France, t. I', lefolkloredefran02sbuoft: 'Paul Sébillot, Le Folk-lore de France, t. II',
  'ebooks/17911': 'George Sand, Légendes rustiques', 'abookofcreatures.com': 'A Book of Creatures (en anglais)',
};
const titre = u => Object.entries(OUVRAGES).find(([k]) => u.includes(k))?.[1] || new URL(u).hostname.replace('www.', '');
let defilement = 0;
function ouvrir(id, bouger = true) {
  const c = parId.get(id); if (!c) return;
  const deja = selection;
  Ambiance.crier(c);
  if (!selection) defilement = $('#panneau').scrollTop;
  selection = id;
  if (fond === 'deps' && !(depChoisi && c.deps.has(depChoisi))) { // la fiche ouvre le département de la créature
    depChoisi = [...c.deps][0]; document.body.classList.add('dans-dep'); filtrer();
  }
  if (!visibles.includes(c)) { Object.keys(FAMILLES).forEach(k => actives.add(k)); $('#recherche').value = ''; filtrer(); }
  const f = FAMILLES[c.famille];
  const voisines = creatures.filter(x => x !== c).map(x => [distance(c.lngLat, x.lngLat), x]).sort((a, b) => a[0] - b[0]).slice(0, 3);
  const liens = c.sources.split(' ; ').map(u => `<a href="${txt(u)}" target="_blank" rel="noopener">${u.includes('wikipedia') ? 'Wikipédia, «\u00a0' + txt(decodeURIComponent(u.split('/wiki/')[1]).replaceAll('_', ' ')) + '\u00a0»' : txt(titre(u))}</a>`).join('<br>');
  $('#fiche').innerHTML = `
    <div class="portrait"><button type="button" id="retour">Retour</button><button type="button" id="agrandir">Plein écran</button></div>
    <div class="corps">
      <p class="credit"><a href="${txt(c.lien_oeuvre)}" target="_blank" rel="noopener">${txt(c.oeuvre)}</a>, ${txt(c.artiste)}, ${txt(c.annee)}. ${txt(c.licence)}.${c.equivalent ? `<br><b>Image équivalente\u00a0:</b> ${txt(c.equivalent)}.` : ''}</p>
      <h2 class="nom">${txt(c.nom)}</h2>
      ${c.autres_noms ? `<p class="alias">${txt(c.autres_noms)}</p>` : ''}
      <p class="texte">${txt(c.texte)}</p>
      ${c.survie ? `<p class="survie"><b>Si vous le croisez</b>${txt(c.survie)}</p>` : ''}
      ${c.verite ? `<p class="vrai"><b>Ce qu’on en sait.</b> ${txt(c.verite)}</p>` : ''}
      <dl>
        <div><dt>Lieu</dt><dd>${txt(c.lieu)}<br>${txt(c.departement)} (${txt(c.code_dep)})</dd></div>
        <div><dt>Famille</dt><dd>${f.nom}</dd></div>
        ${c.attestation ? `<div><dt>Repère</dt><dd>${txt(c.attestation)}</dd></div>` : ''}
        <div><dt>Position</dt><dd>${position(c)}</dd></div>
        <div><dt>Source</dt><dd>${liens}</dd></div>
      </dl>
      <h2>Ce qui rôde à côté</h2><ul class="voisines"></ul>
    </div>`;
  const boite = $('.portrait');
  Portrait.montrer(boite, c.id, c.nom);
  $('#agrandir').onclick = () => { $('#agrandir').textContent = boite.classList.toggle('plein') ? 'Réduire' : 'Plein écran'; };
  $('#retour').onclick = () => boite.classList.contains('plein') ? $('#agrandir').click() : fermer();
  $('.voisines').append(...voisines.map(([d, x]) => {
    const li = el(`<li><button type="button" class="item">${tete(x)}<span><b>${txt(x.nom)}</b><small>${d < 1 ? 'au même endroit' : 'à ' + Math.round(d) + ' km à vol d’oiseau'}</small></span></button></li>`);
    li.firstChild.onclick = () => ouvrir(x.id);
    return li;
  }));
  document.body.classList.add('lecture');
  $('#accueil').hidden = true; $('#fiche').hidden = false;
  deplier(false);
  $('#panneau').scrollTop = 0;
  $('#fiche').focus({ preventScroll: true });
  // Au téléphone, la touche « retour » referme la fiche au lieu de quitter le site
  if (mobile() && !deja && location.hash !== '#' + id) history.pushState({ fiche: true }, '', '#' + id);
  else history.replaceState(history.state, '', '#' + id);
  dessiner(); eclairer(c);
  if (mobile()) carte.resize();
  if (bouger) viser(c);
}
function viser(c) {
  if (fond === 'deps') return cadrerDep();
  const m = marges();
  if (c.zone) { // on cadre toute la région
    const b = mobile() ? 14 : 50;
    return carte.fitBounds(zones.get(c.zone), { padding: { top: m.top + b / 3, right: m.right + b, bottom: m.bottom + b / 3, left: m.left + b }, maxZoom: 9, animate: !calme, duration: 1400 });
  }
  const offset = mobile() ? [(m.left - m.right) / 2, (m.top - m.bottom) / 2] : [0, 0];
  carte.flyTo({ center: c.lngLat, offset, zoom: Math.max(carte.getZoom(), 8.6), animate: !calme, duration: 1400 });
}
function fermer() {
  if (!selection) return;
  selection = null;
  Portrait.arreter(); document.body.classList.remove('lecture');
  $('#fiche').hidden = true; $('#accueil').hidden = false;
  deplier(false);
  $('#panneau').scrollTop = mobile() ? 0 : defilement;
  if (history.state?.fiche && location.hash) history.back();
  else history.replaceState(null, '', location.pathname + location.search);
  if (mobile()) { carte.resize(); if (depChoisi) cadrerDep(); }
  dessiner(); eclairer(null);
}
addEventListener('keydown', e => { if (e.key !== 'Escape') return; const p = $('.portrait.plein'); if (p) $('#agrandir').click(); else if (selection) fermer(); else if (depChoisi) choisirDep(null); });
const depuisAdresse = () => { const id = decodeURIComponent(location.hash.slice(1)); if (parId.has(id)) { if (id !== selection) ouvrir(id); } else if (selection) fermer(); };

/* ---------- Volet du téléphone ---------- */
function deplier(oui) {
  document.body.classList.toggle('deplie', oui);
  $('#poignee').setAttribute('aria-expanded', oui);
  if (!oui) $('#panneau').scrollTop = 0;
}
{
  const p = $('#poignee'); let y0 = null, glisse = false;
  p.onpointerdown = e => { y0 = e.clientY; glisse = false; p.setPointerCapture(e.pointerId); };
  p.onpointermove = e => { if (y0 !== null && Math.abs(e.clientY - y0) > 12) glisse = true; };
  p.onpointerup = e => {
    const d = e.clientY - y0; y0 = null;
    if (!glisse) return;
    if (d < 0) deplier(true); else if (document.body.classList.contains('deplie')) deplier(false); else fermer();
  };
  p.onclick = () => { if (!glisse) deplier(!document.body.classList.contains('deplie')); glisse = false; };
  $('#panneau').addEventListener('scroll', () => { // lire la suite d'une fiche l'agrandit
    if (mobile() && selection && $('#panneau').scrollTop > 24 && !document.body.classList.contains('deplie')) { document.body.classList.add('deplie'); p.setAttribute('aria-expanded', true); }
  }, { passive: true });
  $('#recherche').addEventListener('focus', () => { if (mobile()) deplier(true); });
  $('#recherche').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
}
addEventListener('hashchange', depuisAdresse);
filtrer();

/* La nuit s'écarte autour du curseur */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const l = $('.lanterne');
  $('#scene').addEventListener('pointermove', e => {
    const r = l.getBoundingClientRect();
    l.style.cssText = `--x:${e.clientX - r.left}px;--y:${e.clientY - r.top}px;--r:46vmax`;
  });
  $('#scene').addEventListener('pointerleave', () => { l.style.cssText = ''; });
}

/* ---------- Carte ---------- */
async function demarrer() {
  // MapLibre dessine les étiquettes avec les polices de la page : elles doivent être prêtes avant lui.
  await Promise.all(['700 16px "Carte Bold"', '500 16px "Carte Medium"', 'italic 16px "Eau Italic"'].map(f => document.fonts.load(f, 'éàœ')));
carte = new maplibregl.Map({
  container: 'carte', style, bounds: VUE_FRANCE, fitBoundsOptions: { padding: marges() },
  minZoom: 3.6, maxZoom: 16, maxBounds: [[-34, 16], [38, 68]], dragRotate: false, pitchWithRotate: false, touchPitch: false,
  attributionControl: { compact: true },
  locale: { 'NavigationControl.ZoomIn': 'Zoomer', 'NavigationControl.ZoomOut': 'Dézoomer', 'AttributionControl.ToggleAttribution': 'Sources du fond' },
});
carte.touchZoomRotate.disableRotation();
carte.keyboard.disableRotation();
carte.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
carte.addControl({ // retour à la France entière
  onAdd() {
    const d = document.createElement('div'); d.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    d.innerHTML = '<button type="button" title="Voir toute la France" aria-label="Voir toute la France"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" style="margin:auto;display:block"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>';
    d.firstChild.onclick = () => { fermer(); if (depChoisi) choisirDep(null); else touteLaFrance(); };
    return d;
  }, onRemove() {},
}, 'top-right');
carte.addControl({ onAdd: () => el('<div class="maplibregl-ctrl credit-carte">Crédit : Zacharie Bonnin</div>'), onRemove() {} }, 'bottom-right');
carte.addControl(new maplibregl.ScaleControl({ maxWidth: 130 }), 'bottom-left');
touteLaFrance = () => carte.fitBounds(VUE_FRANCE, { padding: marges(), animate: !calme });

/* ---------- Couches des créatures ---------- */
carte.on('load', async () => {
  Brume.attacher(carte, $('#scene'), calme);
  carte.addImage('mer', motifMer(), { pixelRatio: 2 });
  carte.addImage('terre', { width: 8, height: 8, data: new Uint8Array(256).map((_, i) => [0x20, 0x27, 0x25, 255][i % 4]) });
  await Promise.all(creatures.flatMap(c => [
    chargerImage(jeton(c, false), 128).then(i => carte.addImage(c.id, i, { pixelRatio: 2 })),
    chargerImage(jeton(c, true), 128).then(i => carte.addImage(c.id + '-choisi', i, { pixelRatio: 2 })),
  ]));
  const vide = { type: 'FeatureCollection', features: [] };
  carte.addSource('filets', { type: 'geojson', data: vide });
  carte.addSource('creatures', { type: 'geojson', data: vide });
  const taille = ['interpolate', ['linear'], ['zoom'], 4.13, 18 / 64, 4.8, 34 / 64, 8.6, 1];
  carte.addLayer({ id: 'filets', type: 'line', source: 'filets', paint: { 'line-color': '#b9b4a4', 'line-width': 1 } });
  carte.addLayer({ id: 'ancres', type: 'circle', source: 'filets', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 2.6, 'circle-color': OS } });
  carte.addLayer({ id: 'lueurs', type: 'circle', source: 'creatures', paint: { 'circle-color': ['case', ['get', 'choisi'], '#e2602c', ['get', 'couleur']], 'circle-blur': 1, 'circle-opacity': ['case', ['get', 'choisi'], 0.75, 0.3], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 4.2, 16, 4.8, 30, 8.6, 62] } });
  carte.addLayer({ id: 'noms', type: 'symbol', source: 'creatures', layout: {
    'text-field': ['get', 'nom'], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 4.8, 13.5, 8.6, 17],
    'text-variable-anchor': ['left', 'right', 'top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right'], 'text-radial-offset': ['interpolate', ['linear'], ['zoom'], 4.8, 1.55, 8.6, 2.25], 'text-justify': 'auto', 'text-max-width': 8, 'text-line-height': 1, 'text-padding': 3,
    'symbol-sort-key': ['case', ['get', 'choisi'], 0, 1] },
    paint: { 'text-color': OS, 'text-halo-color': 'rgba(7,9,12,.92)', 'text-halo-width': 1.8 } });
  carte.addLayer({ id: 'creatures', type: 'symbol', source: 'creatures', layout: {
    'icon-image': ['case', ['get', 'choisi'], ['concat', ['get', 'image'], '-choisi'], ['get', 'image']],
    'icon-size': taille, 'icon-allow-overlap': true, 'icon-padding': 0, 'symbol-sort-key': ['case', ['get', 'choisi'], 1, 0] } });
  // Le fond IGN détaillé remplace le fond dessiné quand on s'approche
  carte.setPaintProperty('mer', 'background-pattern', ['step', ['zoom'], 'mer', Z_IGN, 'terre']);
  pretes = true;
  peindreDeps(); dessiner();
  carte.on('zoom', dessiner);
  carte.on('mousemove', 'creatures', e => { carte.getCanvas().style.cursor = 'pointer'; const c = parId.get(e.features[0].properties.id); eclairer(c.zone ? c : parId.get(selection)); });
  carte.on('mouseleave', 'creatures', () => { carte.getCanvas().style.cursor = ''; eclairer(parId.get(selection)); });
  carte.on('click', e => {
    const m = mobile() ? 20 : 4; // un doigt est moins précis qu'une souris : on prend le médaillon le plus proche
    const ecart = f => { const p = carte.project(f.geometry.coordinates); return Math.hypot(p.x - e.point.x, p.y - e.point.y); };
    const trouve = carte.queryRenderedFeatures([[e.point.x - m, e.point.y - m], [e.point.x + m, e.point.y + m]], { layers: ['creatures', 'noms'] });
    const f = mobile() ? trouve.sort((a, b) => ecart(a) - ecart(b))[0] : trouve[0];
    if (f) return ouvrir(f.properties.id);
    if (fond === 'deps') {
      const d = carte.queryRenderedFeatures(e.point, { layers: ['dep-fond'] })[0]?.properties.code;
      if (d && d !== depChoisi) choisirDep(d); else if (selection) fermer(); else if (!d && depChoisi) choisirDep(null);
    } else if (selection) fermer();
  });
  if (matchMedia('(hover: hover)').matches) {
    carte.on('mousemove', 'dep-fond', e => {
      const d = e.features[0].properties.code; carte.getCanvas().style.cursor = 'pointer';
      survolerDep(d === depChoisi ? '' : d);
      $('#bulle').style.transform = `translate(${e.point.x + 16}px,${e.point.y + 18}px)`;
    });
    carte.on('mouseleave', 'dep-fond', () => { survolerDep(''); carte.getCanvas().style.cursor = ''; });
  }
  const recadrer = () => { carte.resize(); const c = parId.get(selection); if (c) viser(c); else if (depChoisi) cadrerDep(); else touteLaFrance(); };
  addEventListener('version', () => { deplier(false); setTimeout(recadrer, 60); });
  matchMedia('(orientation: portrait)').addEventListener('change', () => { if (mobile()) setTimeout(recadrer, 250); });
  depuisAdresse();
  document.body.dataset.pret = '1';
});

}
demarrer();
