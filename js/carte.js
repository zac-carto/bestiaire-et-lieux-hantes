/* Bestiaire et lieux hantés. Les données viennent du pays choisi (js/pays.js) : créatures, pictogrammes, fonds, vignettes. */
const FAMILLES = {
  dragon:  { nom: 'Dragons et serpents',           couleur: '#c8402c', icone: 'spiked-dragon-head' },
  bete:    { nom: 'Loups et bêtes étranges',       couleur: '#a06a3a', icone: 'direwolf' },
  cheval:  { nom: 'Chevaux enchantés',             couleur: '#4a86c0', icone: 'horse-head' },
  lutin:   { nom: 'Lutins et petit peuple',        couleur: '#5b9450', icone: 'pointy-hat' },
  fee:     { nom: 'Fées et dames des eaux',        couleur: '#c0588c', icone: 'mermaid' },
  geant:   { nom: 'Géants et ogres',               couleur: '#d08a26', icone: 'giant' },
  spectre: { nom: 'Revenants et croque-mitaines',  couleur: '#8d93a8', icone: 'grim-reaper' },
  marin:   { nom: 'Monstres des mers et des lacs', couleur: '#3f8fa8', icone: 'sea-serpent' },
  figure:  { nom: 'Figures de roman et d’histoire', couleur: '#d9c36a', icone: 'duality-mask' },
  // Lieux : mêmes règles, mais un médaillon carré
  chateau: { nom: 'Châteaux et prisons',            couleur: '#e08a7d', icone: 'castle',        sorte: 'lieu' },
  sacre:   { nom: 'Abbayes et cimetières',          couleur: '#a98be0', icone: 'tombstone',     sorte: 'lieu' },
  foret:   { nom: 'Forêts enchantées',              couleur: '#8fbf3f', icone: 'evil-tree',     sorte: 'lieu' },
  eau:     { nom: 'Lacs, fontaines et phares',      couleur: '#43c0c4', icone: 'well',          sorte: 'lieu' },
  pierre:  { nom: 'Grottes et rochers du Diable',   couleur: '#c79b72', icone: 'cave-entrance', sorte: 'lieu' },
  ville:   { nom: 'Rues et maisons maudites',       couleur: '#efe3c0', icone: 'spooky-house',  sorte: 'lieu' },
  navire:  { nom: 'Vaisseaux fantômes et épaves',    couleur: '#7f9fd6', icone: 'caravel',       sorte: 'lieu' },
  ile:     { nom: 'Îles fantômes et terres englouties', couleur: '#5fc79a', icone: 'island',     sorte: 'lieu' },
};
const SORTES = { bete: { nom: 'Bestiaire', icone: 'spiked-dragon-head' }, lieu: { nom: 'Lieux', icone: 'castle' } };
const sorteDe = cle => FAMILLES[cle].sorte || 'bete', estLieu = c => sorteDe(c.famille) === 'lieu';
const CLES = Object.keys(FAMILLES), clesDe = sorte => CLES.filter(k => sorteDe(k) === sorte);
const OS = '#e4ddcc', NUIT = '#07090c', TERRE = '#202725', MER = '#0a1219', EAU = '#6ea9c9', RIVE = '#2a5468';
const Z_DETAIL = 8; // au-delà, le fond dessiné laisse place aux tuiles détaillées, d'après OpenStreetMap, pour le monde entier

const $ = s => document.querySelector(s);
const sansAccent = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/ß/g, 'ss').replace(/’/g, "'").toLowerCase();
const cleTri = c => sansAccent(c.nom).replace(/^(les |la |le |lou |l'|the |die |der |das |los |las |el |ar |an |al )/, '');
const etendue = f => { const b = [[180, 90], [-180, -90]]; f.geometry.coordinates.flat(2).forEach(([x, y]) => { b[0][0] = Math.min(b[0][0], x); b[0][1] = Math.min(b[0][1], y); b[1][0] = Math.max(b[1][0], x); b[1][1] = Math.max(b[1][1], y); }); return b; };
const dedans = ([x, y], anneaux) => anneaux.some(a => { let d = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) d = !d; return d; });

// Les données du pays affiché ; lirePays() les remplace quand on en change
const ICONES = {}, CLASSES_FR = [[0, '#171d1d', 'aucune'], [1, '#3d2a21', '1 ou 2'], [3, '#6b3825', '3'], [4, '#a5482a', '4 ou 5'], [6, '#e2602c', '6 et plus']];
let creatures, parId, FR, CADRAGES, FONDS, zones, deps, listeDeps, CLASSES;
// Tous les visages d'un pays tiennent dans une seule image, la planche : un fichier au lieu de deux cents
const Planche = (() => {
  // Une planche par pays ; un continent en ouvre plusieurs. Une planche déjà chargée est gardée.
  let rangs; const vues = new Map();
  const lire = d => { if (!vues.has(d.fichier)) { const im = new Image(); im.decoding = 'async'; im.src = d.fichier; vues.set(d.fichier, (im.decode ? im.decode() : new Promise(ok => { im.onload = ok; })).then(() => im, () => { vues.delete(d.fichier); return null; })); } return vues.get(d.fichier).then(im => [d, im]); };
  return {
    ouvrir(l) { rangs = new Map(l.flatMap(d => d.ordre.map((id, i) => [id, [d, i]]))); },
    prete: ids => Promise.all([...new Set(ids.filter(i => rangs.has(i)).map(i => rangs.get(i)[0]))].map(lire)).then(x => new Map(x)), // les planches où sont ces visages
    a: id => rangs.has(id),
    ou: id => { const [p, n] = rangs.get(id); return [p, n % p.colonnes * p.cote, Math.floor(n / p.colonnes) * p.cote, p.cote]; },
    style(id, l) { const [p, n] = rangs.get(id); return `background-image:url(${p.fichier});background-size:${p.colonnes * l}px auto;background-position:${-(n % p.colonnes) * l}px ${-Math.floor(n / p.colonnes) * l}px`; },
  };
})();
const ENTIERS = { fr: { BB: '29,22,56', PB: '64' } }; // zones françaises dessinées à main levée
function lirePays() {
  const d = Pays.donnees(), entiers = ENTIERS[Pays.code()] || {};
  Object.assign(ICONES, d.icones); Object.assign(CRIS_PROPRES, d.cris);
  ({ cadrages: CADRAGES, fonds: FONDS } = d);
  Planche.ouvrir(d.planches || [d.planche]);
  CLASSES = d.classes || CLASSES_FR;
  creatures = d.creatures.features.map(f => ({ ...f.properties, pays: Pays.paysDe(f.properties.id), lngLat: f.geometry.coordinates }));
  parId = new Map(creatures.map(c => [c.id, c]));
  FR = new Map(creatures.map(c => [c.id, { nom: c.nom, texte: c.texte, survie: c.survie, verite: c.verite, lieu: c.lieu }]));
  // Créatures régionales : la zone où on les raconte, et son étendue
  zones = new Map(FONDS.zones.features.map(f => [f.properties.zone, etendue(f)]));
  // Régions (départements, Länder...) où chaque créature est racontée : la sienne, et celles de sa zone si elle est régionale
  deps = new Map(FONDS.departements.features.map(f => { const p = f.properties; return [p.code, { code: p.code, nom: p.nom, centre: [p.x, p.y], bornes: etendue(f), contours: f.geometry.coordinates.map(q => q[0]) }]; }));
  creatures.forEach(c => { c.deps = Pays.continent() ? new Set([c.pays]) : new Set(`${c.code_dep},${entiers[c.zone] || c.zone || ''}`.split(',').map(x => x.trim()).filter(x => deps.has(x))); });
  traduireFiches();
}
const cleDrapeau = code => Pays.continent() ? code : `${Pays.code()}-${code}`, drapeauDep = code => Drapeau(cleDrapeau(code));
const nomDep = d => Pays.code() === 'fr' ? d.nom : T(d.nom);
const regionDe = c => c.pays === 'fr' ? c.departement : T(c.departement); // le département ou la région d'une fiche
function traduireFiches() { // les textes de la langue choisie, ou le français
  creatures.forEach(c => {
    const f = FR.get(c.id), t = Langue.fiche(c.id) || [];
    c.nom = t[0] || f.nom; c.texte = t[1] || f.texte; c.survie = t[2] || f.survie; c.verite = t[3] || f.verite; c.lieu = t[4] || f.lieu;
    c.index = sansAccent([c.nom, f.nom, c.autres_noms, c.lieu, f.lieu, c.commune, c.departement, regionDe(c), c.region, c.origine || '', c.origine ? T(c.origine) : ''].join(' ')); // on trouve aussi par le nom français
  });
  creatures.sort((a, b) => cleTri(a).localeCompare(cleTri(b), Langue.code()));
  listeDeps = [...deps.values()].sort((a, b) => nomDep(a).localeCompare(nomDep(b), Langue.code()));
}
lirePays();

const actives = new Set(CLES);
const toutActiver = () => CLES.forEach(k => actives.add(k));
let carte, toutLePays, pretes = false;
let selection = null, visibles = creatures;
let fond = 'creatures', depChoisi = null; // fond « départements » : aucune créature tant qu'on n'a pas choisi un département
const affichees = () => fond === 'creatures' ? visibles : depChoisi ? visibles.filter(c => c.deps.has(depChoisi)) : [];
// Dans un département, une créature régionale dont le repère est ailleurs se place au centre
const lieuDe = c => { if (!depChoisi || !c.zone) return c.lngLat; const d = deps.get(depChoisi); return dedans(c.lngLat, d.contours) ? c.lngLat : d.centre; };
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => Version.tel();
const couche = () => matchMedia('(max-height: 520px) and (min-aspect-ratio: 7/5)').matches; // téléphone tenu à l'horizontale
// Partie de la carte que le volet et les boutons laissent libre
function marges() {
  if (!mobile()) return { top: 44, right: 108, bottom: 44, left: 84 }; // place pour les noms de Bretagne et de Corse
  const b = document.body;
  if (couche()) return { top: 10, right: 12, bottom: 10, left: b.clientWidth * 0.44 + 12 };
  return { top: 104, right: 8, bottom: selection ? 8 : depChoisi ? 142 : 92, left: 8 };
}

/* ---------- Pictogrammes ---------- */
function medaillon(icone, couleur, lieu) { // pictogramme d'une famille : rond pour une créature, carré pour un lieu
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
    ${lieu ? `<rect x="5" y="5" width="54" height="54" rx="7" fill="${NUIT}" stroke="${couleur}" stroke-width="4"/>` : `<circle cx="32" cy="32" r="29" fill="${NUIT}" stroke="${couleur}" stroke-width="4"/>`}
    <svg x="14" y="14" width="36" height="36" viewBox="0 0 512 512">${ICONES[icone].replaceAll('currentColor', couleur)}</svg></svg>`;
}
// Médaillon de la carte : le visage du monstre, cerclé de la couleur de sa famille ; carré pour un lieu, tirets si le repère est indicatif
const toileJeton = document.createElement('canvas'); toileJeton.width = toileJeton.height = 128;
const g2 = toileJeton.getContext('2d', { willReadFrequently: true });
function jeton(c, choisi, planche) {
  const lieu = estLieu(c), g = g2, forme = d => { g.beginPath(); if (lieu) g.roundRect ? g.roundRect(64 - d, 64 - d, 2 * d, 2 * d, d / 5) : g.rect(64 - d, 64 - d, 2 * d, 2 * d); else g.arc(64, 64, d, 0, 2 * Math.PI); };
  const [bord, trait, visage] = lieu ? [57, 48, 43] : [60, 52, 46];
  g.clearRect(0, 0, 128, 128); g.setLineDash([]);
  g.fillStyle = choisi ? '#e2602c' : NUIT; forme(bord); g.fill();
  const [quelle, x, y, l] = planche && Planche.a(c.id) ? Planche.ou(c.id) : [], im = quelle && planche.get(quelle);
  if (im) { g.save(); forme(visage); g.clip(); g.drawImage(im, x, y, l, l, 64 - visage, 64 - visage, 2 * visage, 2 * visage); g.restore(); }
  g.strokeStyle = NUIT; g.lineWidth = 10; forme(trait - 1); g.stroke();
  g.strokeStyle = choisi ? '#ffd9b8' : FAMILLES[c.famille].couleur; g.lineWidth = 7; if (c.precision === 'indicatif') g.setLineDash([11.5, 6.65]); forme(trait); g.stroke();
  return g.getImageData(0, 0, 128, 128);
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
/* Fond allégé. Sur téléphone, on se passe de ce qui coûte le plus à dessiner et se voit le moins : les larges lueurs des côtes,
   le bâti, les petites rues, les marais. La définition de la carte est aussi un peu réduite. */
const LEGER = mobile(), TROP = new Set(LEGER ? ['osm-marais', 'osm-bati', 'osm-batiments', 'osm-rues'] : ['osm-batiments', 'osm-marais']);
const source = data => ({ type: 'geojson', data, tolerance: LEGER ? 0.7 : 0.3, buffer: LEGER ? 32 : 64 });
const osm = (id, couche, reste) => ({ id: 'osm-' + id, source: 'osm', 'source-layer': couche, minzoom: Z_DETAIL, ...reste });
const parmi = (champ, ...v) => ['in', ['get', champ], ['literal', v]];
const collection = features => ({ type: 'FeatureCollection', features });
const points = (l, f) => collection(l.map(o => { const [xy, properties] = f(o); return { type: 'Feature', properties, geometry: { type: 'Point', coordinates: xy } }; }));
const mers = () => points(Pays.mers(Langue.code()), m => [[m.x, m.y], { nom: m.nom, z: m.z }]);
// Les noms des pays du monde ; ceux qui ont des légendes sont mis en avant, avec leur compte
const PARTIES = new Set(Object.values(Pays.OUTRE_MER).map(o => o.iso)); // des territoires que la carte du monde compte à part
const nomsPays = () => points([...Object.entries(MONDE.pays).filter(([iso]) => !PARTIES.has(iso)), ...Object.entries(Pays.OUTRE_MER)], ([iso, p]) => { if (p.vue) { const [[a, b], [d, e]] = p.vue; return [[(a + d) / 2, (b + e) / 2], { iso: p.pays, om: iso, nom: T(p.nom), z: 2.2, dispo: true, n: T(Pays.LISTE[p.pays].nom), drapeau: p.pays + '-' + iso }]; } const l = Pays.LISTE[iso]; return [[p[5], p[6]], { iso, drapeau: l ? iso : '', nom: Pays.nom(iso, Langue.code()), z: l ? 0 : Math.max(0, p[7] - 0.9), dispo: !!l, n: l ? `${l.creatures + l.lieux} ${T('légendes')}` : '' }]; });
const VIDE = collection([]);
const DEDANS = () => ['in', ['get', 'iso'], ['literal', Pays.membres()]];
const autres = () => ['!', ['all', DEDANS(), ['==', ['get', 'm'], 1]]]; // tout, sauf le pays affiché, que son fichier dessine en détail
const DISPO = ['in', ['get', 'iso'], ['literal', Object.keys(Pays.LISTE)]];
// Le drapeau au-dessus du nom, quand il y a la place
const BANNIERE = { 'icon-image': ['step', ['zoom'], '', 5.6, ['get', 'drapeau']], 'icon-anchor': 'bottom', 'icon-offset': [0, -36], 'icon-optional': true, 'icon-padding': 0 };
const couleurMonde = (a, b, c, d) => ['interpolate', ['linear'], ['zoom'], 2.6 + recul, ['case', DISPO, a, b], 4.4 + recul, ['case', DISPO, c, d]];
const couleurPays = () => ['interpolate', ['linear'], ['zoom'], 2.6 + recul, '#5a3021', 3.6 + recul, TERRE];
const fabriquerStyle = () => ({
  version: 8,
  sources: {
    monde: { ...source(MONDE.terres), tolerance: LEGER ? 0.9 : 0.5 }, 'monde-lacs': source(MONDE.lacs), 'monde-points': source(nomsPays()),
    raccord: source(FONDS.raccord), pays: source(FONDS.pays), lacs: source(FONDS.lacs || VIDE), frontieres: source(FONDS.frontieres),
    fleuves: source(FONDS.cours_eau_ne), zones: source(FONDS.zones),
    deps: { ...source(FONDS.departements), promoteId: 'code' },
    'deps-noms': source({ type: 'FeatureCollection', features: [] }),
    // Tracés lissés, invisibles : ils portent les noms des cours d'eau
    'fleuves-noms': source(FONDS.cours_eau_etiquettes),
    mers: source(mers()),
    osm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }, // le monde entier, d'après OpenStreetMap ; ses mentions viennent avec
  },
  layers: [
    { id: 'mer', type: 'background', paint: { 'background-color': MER } },
    // Lueur froide le long des côtes
    ...(LEGER ? [[14, '#0e1e28'], [4, '#234b59']] : [[30, '#0b151d'], [18, '#0e1e28'], [9, '#17333f'], [4, '#234b59']]).flatMap(([l, c], i) =>
      ['monde', 'pays'].filter(s => i % 2 || s === 'pays').map(s => ({ id: `cote-${s}-${i}`, type: 'line', source: s, maxzoom: Z_DETAIL, ...(s === 'monde' ? { filter: autres() } : {}),
        layout: { 'line-join': 'round' }, paint: { 'line-color': c, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, l / 5, 4.5, l] } }))),
    { id: 'monde', type: 'fill', source: 'monde', maxzoom: Z_DETAIL, filter: autres(), paint: { 'fill-color': couleurMonde('#5a3021', '#1c2425', '#0e1113', '#0e1113'), 'fill-antialias': false } },
    { id: 'monde-lacs', type: 'fill', source: 'monde-lacs', maxzoom: Z_DETAIL, paint: { 'fill-color': MER } },
    { id: 'monde-trait', type: 'line', source: 'monde', maxzoom: Z_DETAIL, filter: autres(), paint: { 'line-color': couleurMonde('#e2602c', '#3b484b', '#7a4a35', '#262d2f'), 'line-width': 0.8 } },
    { id: 'raccord', type: 'fill', source: 'raccord', maxzoom: Z_DETAIL, minzoom: 4, paint: { 'fill-color': '#0e1113', 'fill-antialias': false } },
    { id: 'pays', type: 'fill', source: 'pays', maxzoom: Z_DETAIL, paint: { 'fill-color': couleurPays() } },
    { id: 'lacs', type: 'fill', source: 'lacs', maxzoom: Z_DETAIL, minzoom: 3.4, paint: { 'fill-color': MER, 'fill-outline-color': RIVE } },
    osm('bois', 'landcover', { type: 'fill', filter: parmi('class', 'wood'), paint: { 'fill-color': '#17211c' } }),
    osm('marais', 'landcover', { type: 'fill', filter: parmi('class', 'wetland'), paint: { 'fill-color': '#152420' } }),
    osm('bati', 'landuse', { type: 'fill', maxzoom: 15, filter: parmi('class', 'residential', 'suburb', 'neighbourhood'), paint: { 'fill-color': '#332a22', 'fill-opacity': 0.8 } }),
    osm('batiments', 'building', { type: 'fill', minzoom: 14, paint: { 'fill-color': '#4a3a2c' } }),
    osm('eau', 'water', { type: 'fill', paint: { 'fill-color': MER, 'fill-outline-color': '#3b6a80' } }),
    osm('rivieres', 'waterway', { type: 'line', paint: { 'line-color': RIVE, 'line-width': ['match', ['get', 'class'], 'river', 1.6, 0.8] } }),
    osm('routes', 'transportation', { type: 'line', minzoom: 9.5, filter: parmi('class', 'motorway', 'trunk', 'primary', 'secondary'), paint: { 'line-color': '#4d4335', 'line-width': ['interpolate', ['linear'], ['zoom'], 9.5, 0.5, 14, 2.4] } }),
    osm('rues', 'transportation', { type: 'line', minzoom: 12.5, filter: parmi('class', 'tertiary', 'minor', 'service', 'track', 'path'), paint: { 'line-color': '#38322a', 'line-width': ['interpolate', ['linear'], ['zoom'], 12.5, 0.4, 16, 2] } }),
    osm('frontieres', 'boundary', { type: 'line', filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': '#7d9296', 'line-width': 1.1 } }),
    { id: 'departements', type: 'line', source: 'deps', maxzoom: Z_DETAIL, minzoom: 3.4, paint: { 'line-color': '#303836', 'line-width': 0.8 } },
    { id: 'fleuves', type: 'line', source: 'fleuves', maxzoom: Z_DETAIL, minzoom: 3.4, filter: ['<=', ['get', 'rang'], 10], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': RIVE, 'line-width': ['match', ['get', 'rang'], 4, 2, 5, 2, 6, 1.8, 1.1] } },
    { id: 'frontieres', type: 'line', source: 'frontieres', maxzoom: Z_DETAIL, paint: { 'line-color': '#2b3335', 'line-width': 1 } },
    { id: 'pays-trait', type: 'line', source: 'pays', maxzoom: Z_DETAIL, layout: { 'line-join': 'round' }, paint: { 'line-color': '#7d9296', 'line-width': 1.1 } },

    // Fond « départements »
    { id: 'dep-fond', type: 'fill', source: 'deps', layout: { visibility: 'none' }, paint: { 'fill-antialias': false, 'fill-opacity': 0.82, 'fill-color': TERRE } },
    { id: 'dep-trait', type: 'line', source: 'deps', layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': '#07090c', 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 1.2, 9, 2.4] } },
    { id: 'dep-survol', type: 'line', source: 'deps', filter: ['==', ['get', 'code'], ''], layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': OS, 'line-width': 2.2 } },
    { id: 'dep-halo', type: 'line', source: 'deps', filter: ['==', ['get', 'code'], ''], layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': '#e2602c', 'line-width': 22, 'line-blur': 18, 'line-opacity': 0.75 } },
    { id: 'dep-choisi', type: 'line', source: 'deps', filter: ['==', ['get', 'code'], ''], layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': '#ffd9b8', 'line-width': 2 } },
    { id: 'dep-nombres', type: 'symbol', source: 'deps-noms', maxzoom: 9, layout: { visibility: 'none', 'text-field': ['to-string', ['get', 'n']], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 4.8, 14, 7, 20], 'text-padding': 0 },
      paint: { 'text-color': OS, 'text-halo-color': 'rgba(7,9,12,.9)', 'text-halo-width': 1.6 } }, // seul quand le nom ne tient pas
    { id: 'dep-noms', type: 'symbol', source: 'deps-noms', maxzoom: 9, layout: { visibility: 'none', ...BANNIERE, 'text-field': ['format', ['get', 'nom'], {}, '\n', {}, ['get', 'n'], { 'font-scale': 1.35 }], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 4.8, 11.5, 7, 16], 'text-max-width': 7, 'text-line-height': 1.05, 'text-padding': 1, 'symbol-sort-key': ['-', 0, ['get', 'n']] },
      paint: { 'text-color': OS, 'text-halo-color': 'rgba(7,9,12,.9)', 'text-halo-width': 1.6 } },

    // Étendue d'une créature régionale, éclairée quand on la choisit ou qu'on la survole
    { id: 'zone-halo', type: 'line', source: 'zones', filter: ['==', ['get', 'zone'], ''], layout: { 'line-join': 'round' }, paint: { 'line-color': OS, 'line-width': 16, 'line-blur': 14, 'line-opacity': 0.5 } },
    { id: 'zone-fond', type: 'fill', source: 'zones', filter: ['==', ['get', 'zone'], ''], paint: { 'fill-color': OS, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.24, 10, 0.08], 'fill-antialias': false } },
    { id: 'zone-trait', type: 'line', source: 'zones', filter: ['==', ['get', 'zone'], ''], layout: { 'line-join': 'round' }, paint: { 'line-color': OS, 'line-width': 1.6, 'line-dasharray': [3, 2], 'line-opacity': 0.9 } },

    { id: 'nom-mers', type: 'symbol', source: 'mers', maxzoom: Z_DETAIL, filter: ['>=', ['zoom'], ['get', 'z']], layout: { 'text-field': ['get', 'nom'], 'text-font': ['Eau Italic'], 'text-size': ['interpolate', ['linear'], ['zoom'], 1, 13, 4.5, 20], 'text-letter-spacing': 0.08, 'text-max-width': 7 }, paint: { 'text-color': EAU, 'text-halo-color': MER, 'text-halo-width': 2 } },
    { id: 'monde-nom-ici', type: 'symbol', source: 'monde-points', maxzoom: Z_DETAIL, filter: ['>=', ['zoom'], ['get', 'z']], layout: { 'text-field': ['format', ['get', 'nom'], {}, ['case', ['get', 'dispo'], ['concat', '\n', ['get', 'n']], ''], { 'font-scale': 0.8, 'text-color': '#f08a5c' }], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['case', ['get', 'dispo'], 15, 11], 5, ['case', ['get', 'dispo'], 19, 14]], 'text-max-width': 8, 'text-padding': 2, 'text-variable-anchor': ['center', 'left', 'bottom-left', 'bottom', 'right', 'top-right', 'top', 'bottom-right', 'top-left'], 'text-radial-offset': 1.1, 'text-justify': 'auto', 'symbol-sort-key': ['case', ['get', 'dispo'], 0, ['+', 1, ['get', 'z']]] },
      paint: { 'text-color': ['case', ['get', 'dispo'], OS, '#8f9897'], 'text-halo-color': 'rgba(7,9,12,.9)', 'text-halo-width': 1.4 } }, // le pays ouvert : son nom ne sert que vu de loin
    { id: 'monde-noms', type: 'symbol', source: 'monde-points', maxzoom: Z_DETAIL, filter: ['>=', ['zoom'], ['get', 'z']], layout: { 'text-field': ['format', ['get', 'nom'], {}, ['case', ['get', 'dispo'], ['concat', '\n', ['get', 'n']], ''], { 'font-scale': 0.8, 'text-color': '#f08a5c' }], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['case', ['get', 'dispo'], 15, 11], 5, ['case', ['get', 'dispo'], 19, 14]], 'text-max-width': 8, 'text-padding': 2, 'text-variable-anchor': ['center', 'left', 'bottom-left', 'bottom', 'right', 'top-right', 'top', 'bottom-right', 'top-left'], 'text-radial-offset': 1.1, 'text-justify': 'auto', 'symbol-sort-key': ['case', ['get', 'dispo'], 0, ['+', 1, ['get', 'z']]] },
      paint: { 'text-color': ['case', ['get', 'dispo'], OS, '#8f9897'], 'text-halo-color': 'rgba(7,9,12,.9)', 'text-halo-width': 1.4 } },
    { id: 'nom-fleuves', type: 'symbol', source: 'fleuves-noms', maxzoom: Z_DETAIL,
      layout: { 'symbol-placement': 'line', 'text-field': nomFleuve(), 'text-font': ['Eau Italic'], 'text-size': 13.5, 'symbol-spacing': 200, 'text-max-angle': 65, 'text-offset': [0, -0.7], 'text-letter-spacing': 0.04, 'text-padding': 2 },
      paint: { 'text-color': EAU, 'text-halo-color': TERRE, 'text-halo-width': 1.4 } },
    osm('nom-eau', 'waterway', { type: 'symbol', filter: ['==', ['get', 'class'], 'river'], layout: { 'symbol-placement': 'line', 'text-field': nomOsm(), 'text-font': ['Eau Italic'], 'text-size': 14, 'symbol-spacing': 420, 'text-max-angle': 40 }, paint: { 'text-color': EAU, 'text-halo-color': TERRE, 'text-halo-width': 1.4 } }),
    osm('nom-lacs', 'water_name', { type: 'symbol', layout: { 'text-field': nomOsm(), 'text-font': ['Eau Italic'], 'text-size': 14, 'text-max-width': 7 }, paint: { 'text-color': EAU, 'text-halo-color': MER, 'text-halo-width': 1.4 } }),
    osm('nom-lieux', 'place', { type: 'symbol', filter: parmi('class', 'city', 'town', 'village'), layout: { 'text-field': nomOsm(), 'text-font': ['Carte Medium'], 'text-size': 13, 'text-padding': 6, 'symbol-sort-key': ['coalesce', ['get', 'rank'], 20] }, paint: { 'text-color': '#a9aea6', 'text-halo-color': 'rgba(7,9,12,.85)', 'text-halo-width': 1.3 } }),
  ].filter(c => !TROP.has(c.id)),
});
const nomOsm = () => ['coalesce', ['get', 'name:' + Langue.code()], ['get', 'name:latin'], ['get', 'name']];
const nomFleuve = () => Langue.code() === 'fr' ? ['get', 'nom'] : ['coalesce', ['get', 'nom_en'], ['get', 'nom']];
// Sous ce zoom, on ne voit plus un pays mais le monde : les médaillons s'effacent, les noms des pays prennent leur place
let zMonde = 3.4, recul = 0; // recul : les très grands pays se regardent de plus loin, tous les seuils de zoom reculent d'autant
const COUCHES_PAYS = ['lueurs', 'filets', 'ancres', 'noms', 'creatures', 'paquets'];
function reglerMonde() {
  const c = carte.cameraForBounds(Pays.fiche().vue, { padding: marges() });
  const large = Pays.code() === 'xw', z = c?.zoom ?? 4.4, r = Math.max(large ? -3.7 : -2.6, Math.min(0, z - 4)); zMonde = large ? 0 : Math.max(0.9, Math.min(7, z - 0.75)); // les eaux internationales occupent toute la planète
  if (r !== recul) {
    recul = r; plans.clear(); if (carte.getLayer('creatures')) carte.setLayoutProperty('creatures', 'icon-size', tailleIcone());
    for (const [id, m] of [['raccord', 4], ['lacs', 3.4], ['departements', 3.4], ['fleuves', 3.4]]) carte.setLayerZoomRange(id, m + r, Z_DETAIL);
    carte.setPaintProperty('monde', 'fill-color', couleurMonde('#5a3021', '#1c2425', '#0e1113', '#0e1113')); carte.setPaintProperty('monde-trait', 'line-color', couleurMonde('#e2602c', '#3b484b', '#7a4a35', '#262d2f')); carte.setPaintProperty('pays', 'fill-color', couleurPays());
  }
  for (const id of COUCHES_PAYS) if (carte.getLayer(id)) carte.setLayerZoomRange(id, zMonde, 24);
  for (const id of ['dep-noms', 'dep-nombres']) carte.setLayerZoomRange(id, zMonde, Math.max(9, zMonde + 5)); // les plus petits pays se regardent de tout près
  carte.setFilter('monde-noms', ['all', ['>=', ['zoom'], ['get', 'z']], ['any', ['has', 'om'], ['!', DEDANS()]]]);
  carte.setFilter('monde-nom-ici', ['all', DEDANS(), ['!', ['has', 'om']]]); carte.setLayerZoomRange('monde-nom-ici', 0, zMonde); carte.setLayerZoomRange('monde-noms', large ? 3 : 0, Z_DETAIL);
}

/* ---------- Paquets et écartement des médaillons ----------
   De loin, les médaillons qui se marcheraient dessus forment un paquet, avec leur nombre ; il s'ouvre quand on s'approche.
   De près, deux créatures peuvent encore partager un lieu (Metz) ou se toucher : elles s'écartent, et un filet les relie à leur vrai point. */
// Rayon selon le zoom. Quand un filtre laisse peu de monde, les médaillons grandissent.
const PALIERS = [[3.6, 5.5], [4.2, 7], [4.8, 10.5], [5.6, 14.5], [6.6, 19], [8.6, 32]], PALIERS_PAQUETS = [[3.6, 13], [4.8, 14.5], [5.6, 16.5], [6.6, 20], [8.6, 32]];
// Les paquets s'arrêtent dès que l'échelle, en bas de la carte, marque 200 km ou moins (elle passe de 300 à 200 quand sa largeur couvre moins de 300 km)
const ECHELLE = 130, zoomSansPaquets = lat => Math.log2(ECHELLE * 78.2715 * Math.cos(lat * Math.PI / 180) / 300);
let enPaquets = false;
// Mesure faite au même endroit et de la même façon que l'échelle affichée, pour ne jamais la contredire
function auLoin() {
  const e = carte.getContainer(), x = e.clientWidth / 2, y = e.clientHeight / 2;
  return carte.unproject([x - ECHELLE / 2, y]).distanceTo(carte.unproject([x + ECHELLE / 2, y])) >= 300000;
}
const ampleur = () => affichees().length > 130 ? 1 : affichees().length > 60 ? 1.1 : 1.25;
const paliers = () => (enPaquets ? PALIERS_PAQUETS : PALIERS).map(([z, r]) => [z + recul, Math.min(32, r * ampleur())]);
const rayon = z => { const p = paliers(); if (z <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (z < p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (z - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return 32; };
const versPixel = ([lon, lat], ech) => [(lon + 180) / 360 * ech, (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * ech];
const versLngLat = ([x, y], ech) => [x / ech * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y / ech))) * 180 / Math.PI];
const rayonPaquet = (n, z) => Math.min(30, rayon(z) * 0.62 + 5 + 3.2 * Math.log2(n));

// Les regroupements valent pour un demi-niveau de zoom ; la créature ouverte et les fiches d'un département choisi restent seules
const plans = new Map(); let planDe = '';
function regrouper(k) {
  const cle = 'g' + k; if (plans.has(cle)) return plans.get(cle);
  const z = k / 2, ech = 512 * 2 ** z, liste = affichees(), seuls = depChoisi || !enPaquets || liste.length < 13, portee = 2.35 * rayon(z), articles = [], pris = new Set();
  const pts = liste.map(c => ({ c, p: versPixel(lieuDe(c), ech) }));
  if (!seuls) {
    const voisins = pts.map((a, i) => pts.reduce((l, b, j) => { if (a.c.id !== selection && b.c.id !== selection && Math.abs(a.p[0] - b.p[0]) < portee && Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) < portee) l.push(j); return l; }, []));
    for (const i of [...pts.keys()].sort((a, b) => voisins[b].length - voisins[a].length)) { // les endroits les plus chargés d'abord
      if (pris.has(i)) continue;
      const l = voisins[i].filter(j => !pris.has(j)); if (l.length < 3) continue;
      l.forEach(j => pris.add(j));
      const m = [0, 1].map(d => l.reduce((s, j) => s + pts[j].p[d], 0) / l.length);
      articles.push({ liste: l.map(j => pts[j].c), ll: versLngLat(m, ech), r: z => rayonPaquet(l.length, z) });
    }
  }
  pts.forEach(({ c }, i) => { if (!pris.has(i)) articles.push({ c, ll: lieuDe(c), r: rayon }); });
  plans.set(cle, articles); return articles;
}
// Les écarts sont calculés une fois pour chaque quart de zoom, puis gardés : entre deux, on fait la moyenne. Un filtre les efface.
function plan(pas, k) {
  const cle = pas + '/' + k; if (plans.has(cle)) return plans.get(cle);
  const z = pas / 4, ech = 512 * 2 ** z, liste = regrouper(k), n = liste.length, R = liste.map(a => a.r(z) + 1), large = 4.4 * Math.max(...R, 1);
  const ax = new Float64Array(n), ay = new Float64Array(n), x = new Float64Array(n), y = new Float64Array(n);
  liste.forEach((c, i) => { const a = versPixel(c.ll, ech); ax[i] = a[0]; ay[i] = a[1]; x[i] = a[0] + 0.01 * Math.cos(i * 2.4); y[i] = a[1] + 0.01 * Math.sin(i * 2.4); });
  let paires = []; const portee = large ** 2;
  for (let t = 0; t < 160; t++) {
    if (t % 20 === 0) { paires = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = x[j] - x[i], dy = y[j] - y[i]; if (dx * dx + dy * dy < portee) paires.push(i, j); } if (!paires.length) break; }
    if (t < 120) for (let i = 0; i < n; i++) { x[i] += (ax[i] - x[i]) * 0.06; y[i] += (ay[i] - y[i]) * 0.06; }
    for (let q = 0; q < paires.length; q += 2) {
      const i = paires[q], j = paires[q + 1], dx = x[j] - x[i], dy = y[j] - y[i], d2 = dx * dx + dy * dy, mini = R[i] + R[j];
      if (d2 >= mini * mini) continue;
      const d = Math.sqrt(d2) || 0.001, e = (mini - d) / 2 / d;
      x[i] -= dx * e; y[i] -= dy * e; x[j] += dx * e; y[j] += dy * e;
    }
  }
  const p = { x: x.map((v, i) => v - ax[i]), y: y.map((v, i) => v - ay[i]) };
  plans.set(cle, p); return p;
}
let paquetsVus = [];
function placer(z) {
  if (planDe !== (selection || '')) { planDe = selection || ''; plans.clear(); }
  const ech = 512 * 2 ** z, k = Math.floor(z * 2), bas = Math.floor(z * 4), f = z * 4 - bas, A = plan(bas, k), B = f > 0.001 ? plan(bas + 1, k) : A;
  const points = [], filets = [], paquets = [], manquent = []; paquetsVus = [];
  regrouper(k).forEach((o, i) => {
    const a = versPixel(o.ll, ech), p = [a[0] + A.x[i] * (1 - f) + B.x[i] * f, a[1] + A.y[i] * (1 - f) + B.y[i] * f], pos = versLngLat(p, ech), c = o.c;
    if (o.liste) { paquets.push({ type: 'Feature', properties: { k: paquetsVus.push(o.liste) - 1, n: String(o.liste.length), t: rayonPaquet(o.liste.length, z) / 32 }, geometry: { type: 'Point', coordinates: pos } }); return; }
    if (!carte.hasImage(c.id)) manquent.push(c);
    else points.push({ type: 'Feature', properties: { id: c.id, nom: c.nom, image: c.id, choisi: c.id === selection && carte.hasImage(c.id + '-choisi'), couleur: FAMILLES[c.famille].couleur }, geometry: { type: 'Point', coordinates: pos } });
    if (Math.hypot(p[0] - a[0], p[1] - a[1]) > rayon(z) * 0.55) filets.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [o.ll, pos] } },
                             { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: o.ll } });
  });
  return { points: collection(points), filets: collection(filets), paquets: collection(paquets), manquent };
}
const tailleIcone = () => ['interpolate', ['linear'], ['zoom'], ...paliers().flatMap(([z, r]) => [z, r / 32])];
let ampleurVue = 0, zDessine = -9;
// Pendant un zoom, on ne redessine que tous les cinquièmes de niveau (tiers sur un téléphone), puis une dernière fois à l'arrivée
const auZoom = () => { const z = carte.getZoom(); if (z > zMonde - 0.3 && (Math.abs(z - zDessine) >= (mobile() ? 0.34 : 0.2) || auLoin() !== enPaquets)) dessiner(); };
function dessiner() {
  if (!pretes) return;
  zDessine = carte.getZoom();
  const loin = auLoin(); if (loin !== enPaquets) { enPaquets = loin; plans.clear(); ampleurVue = 0; }
  if (ampleurVue !== ampleur()) { ampleurVue = ampleur(); carte.setLayoutProperty('creatures', 'icon-size', tailleIcone()); }
  const d = placer(carte.getZoom());
  carte.getSource('creatures').setData(d.points);
  carte.getSource('filets').setData(d.filets);
  carte.getSource('paquets').setData(d.paquets);
  if (d.manquent.length) poserImages(d.manquent); // les visages arrivent quand on en a besoin
}
// Un paquet touché s'ouvre : on s'approche jusqu'à ce que ses créatures se séparent
function ouvrirPaquet(liste) {
  const b = [[180, 90], [-180, -90]], z = carte.getZoom();
  for (const c of liste) { const [x, y] = lieuDe(c); b[0][0] = Math.min(b[0][0], x); b[0][1] = Math.min(b[0][1], y); b[1][0] = Math.max(b[1][0], x); b[1][1] = Math.max(b[1][1], y); }
  Ambiance.bruit('page');
  const m = marges(), v = carte.cameraForBounds(b, { padding: { top: m.top + 30, right: m.right + 30, bottom: m.bottom + 30, left: m.left + 30 }, maxZoom: 8 });
  carte.easeTo({ center: v?.center || b[0], zoom: Math.max(z + 0.6, zoomSansPaquets((b[0][1] + b[1][1]) / 2) + 0.15, Math.min(v?.zoom ?? 8, z + 4)), animate: !calme, duration: 900 });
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

// Deux grandes familles, Bestiaire et Lieux ; chacune se déplie sur ses familles
const compter = f => creatures.filter(f).length;
for (const [sorte, g] of Object.entries(SORTES)) {
  const cles = clesDe(sorte), coul = sorte === 'lieu' ? '#e08a7d' : '#c8402c';
  const bloc = el(`<div class="groupe" data-sorte="${sorte}"><div class="sur">
    <button type="button" class="montrer" aria-pressed="true" data-cle="sorte-${sorte}">${medaillon(g.icone, coul, sorte === 'lieu')}<b>${g.nom}</b><span></span></button>
    <button type="button" class="ouvre" aria-expanded="false" aria-label="Déplier les familles"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></button></div>
    <div class="dedans" hidden></div></div>`);
  const pli = bloc.querySelector('.ouvre'), dedans_ = bloc.querySelector('.dedans');
  pli.onclick = () => { const o = dedans_.hidden; dedans_.hidden = !o; pli.setAttribute('aria-expanded', o); Ambiance.bruit('page'); };
  bloc.querySelector('.montrer').onclick = () => {
    const seule = cles.every(k => actives.has(k)) && actives.size === cles.length;
    // Premier clic : cette grande famille seule. Second clic : tout revient.
    if (seule) toutActiver();
    else if (actives.size === CLES.length || !cles.some(k => actives.has(k))) { if (actives.size === CLES.length) actives.clear(); cles.forEach(k => actives.add(k)); }
    else cles.forEach(k => actives.delete(k));
    if (!actives.size) toutActiver();
    Ambiance.bruit('famille'); filtrer();
  };
  for (const cle of cles) {
    const f = FAMILLES[cle], b = el(`<button type="button" class="famille" aria-pressed="true">${medaillon(f.icone, f.couleur, sorte === 'lieu')}<b>${f.nom}</b><span></span></button>`);
    b.dataset.cle = cle;
    b.onclick = () => {
      // Premier clic : isoler la famille. Ensuite : ajouter ou retirer.
      if (actives.size === CLES.length) { actives.clear(); actives.add(cle); }
      else if (actives.has(cle)) { actives.delete(cle); if (!actives.size) toutActiver(); }
      else actives.add(cle);
      Ambiance.bruit('famille'); filtrer();
    };
    dedans_.append(b);
  }
  $('#familles').append(bloc);
}
function compterFamilles() { // une famille sans personne dans ce pays disparaît de la liste
  document.querySelectorAll('.groupe').forEach(g => { g.querySelector('.montrer span').textContent = compter(c => sorteDe(c.famille) === g.dataset.sorte); });
  document.querySelectorAll('.famille').forEach(b => { const n = compter(c => c.famille === b.dataset.cle); b.querySelector('span').textContent = n; b.hidden = !n; });
}
compterFamilles();
$('#toutes').onclick = () => { toutActiver(); $('#recherche').value = ''; Ambiance.bruit('famille'); filtrer(); };
/* Le champ de recherche. On attend une courte pause avant de filtrer, et on ne touche pas au champ pendant la frappe :
   certains claviers de téléphone remettent alors le curseur au début, et les lettres s'écrivent à l'envers.
   Par sûreté, le curseur est ramené à la fin tant que le visiteur ne l'a pas déplacé lui-même. */
{
  const champ = $('#recherche'); let avant = '', deplace = false, minuterie;
  champ.addEventListener('pointerdown', () => { deplace = document.activeElement === champ && champ.value !== ''; });
  champ.addEventListener('keydown', e => { if (/^(Arrow|Home|End)/.test(e.key)) deplace = true; });
  champ.addEventListener('input', () => {
    let v = champ.value; if (!v) deplace = false;
    if (!deplace && avant && v.length === avant.length + 1 && v.slice(1) === avant && v !== avant + v[0]) champ.value = v = avant + v[0]; // la lettre est arrivée devant
    if (!deplace && champ.selectionStart !== v.length) champ.setSelectionRange(v.length, v.length);
    avant = v; clearTimeout(minuterie); minuterie = setTimeout(filtrer, 160);
  });
}
$('#hasard').onclick = () => {
  const choix = visibles.length ? visibles : creatures;
  ouvrir(choix[Math.floor(Math.random() * choix.length)].id);
};

const tete = c => Planche.a(c.id) ? `<i class="tete${estLieu(c) ? ' lieu' : ''}" style="${Planche.style(c.id, 52)}"></i>` : medaillon(c.icone, FAMILLES[c.famille].couleur, estLieu(c));
/* ---------- Fond « départements » ---------- */
const legender = () => { $('.cle-dep').innerHTML = `<p>${T('Nombre de légendes par département : créatures (régionales comprises) et lieux')}</p><div>${CLASSES.map(([, c, t]) => `<span><i style="background:${c}"></i>${T(t)}</span>`).join('')}</div>`; };
legender();
const combien = code => visibles.reduce((n, c) => n + c.deps.has(code), 0);
// « 3 créatures, 1 lieu »
const decompte = liste => {
  const l = liste.filter(estLieu).length, c = liste.length - l;
  return [c && T(c > 1 ? '{n} créatures' : '{n} créature', { n: c }), l && T(l > 1 ? '{n} lieux' : '{n} lieu', { n: l })].filter(Boolean).join(', ') || T('rien, pour l’instant');
};
const racontees = code => visibles.filter(c => c.deps.has(code));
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
  carte.getSource('deps-noms').setData({ type: 'FeatureCollection', features: listeDeps.filter(d => d.code !== depChoisi && !depChoisi).map(d => ({ type: 'Feature', properties: { nom: nomDep(d), drapeau: Drapeau.a(cleDrapeau(d.code)) ? 'drapeau:' + cleDrapeau(d.code) : '', n: comptes.get(d.code) }, geometry: { type: 'Point', coordinates: d.centre } })) });
}
function cadrerDep() {
  const m = marges(), b = 60;
  if (depChoisi) carte.fitBounds(deps.get(depChoisi).bornes, { padding: { top: m.top + b / 3, right: m.right + b, bottom: m.bottom + b / 3, left: m.left + b }, maxZoom: 10.5, animate: !calme, duration: 1300 });
  else toutLePays();
}
function choisirDep(code, bouger = true) {
  if (selection) fermer(false);
  Ambiance.bruit(code ? 'departement' : 'fermer');
  depChoisi = code; survolerDep(''); $('#recherche').value = '';
  document.body.classList.toggle('dans-dep', !!code);
  filtrer(); $('#panneau').scrollTop = 0; if (mobile()) deplier(false);
  if (bouger) cadrerDep();
}
function changerFond(f) {
  if (f === fond) { // onglet déjà choisi : on ressort de la fiche ou du département, vers le pays entier
    if (depChoisi) return choisirDep(null);
    if (selection) fermer();
    return toutLePays();
  }
  if (selection) fermer(false);
  Ambiance.bruit('page');
  fond = f; depChoisi = null; $('#recherche').value = '';
  document.body.classList.toggle('deps', f === 'deps'); document.body.classList.remove('dans-dep');
  document.querySelectorAll('#fond button').forEach(b => b.setAttribute('aria-pressed', b.value === f));
  survolerDep(''); filtrer(); toutLePays();
}
let depSurvole = '';
function survolerDep(code) {
  if (!pretes || code === depSurvole) return;
  depSurvole = code; carte.setFilter('dep-survol', ['==', ['get', 'code'], code]);
  const d = deps.get(code); $('#bulle').hidden = !d;
  if (d) $('#bulle').innerHTML = `${drapeauDep(code)}<b>${txt(nomDep(d))}</b> ${decompte(racontees(code))}`;
}
document.querySelectorAll('#fond button').forEach(b => { b.onclick = () => changerFond(b.value); });
$('#tous-deps').onclick = () => choisirDep(null);

function listerDeps(q) { // liste des départements, à la place des créatures
  const trouves = listeDeps.map(d => ({ d, n: combien(d.code), parNom: q && sansAccent(d.nom + ' ' + nomDep(d) + ' ' + d.code).includes(q) })).filter(x => q ? x.parNom || x.n : actives.size === CLES.length || x.n);
  if (q) trouves.sort((a, b) => b.parNom - a.parNom);
  $('#compte').textContent = T(trouves.length ? 'Choisissez un département' : 'Aucun département ne correspond.');
  $('#liste').replaceChildren(...trouves.map(({ d, n }) => {
    const li = el(`<li><button type="button" class="item dep"><i style="background:${CLASSES.findLast(c => n >= c[0])[1]}">${d.code}</i><span><b>${txt(nomDep(d))}</b><small>${decompte(racontees(d.code))}</small></span>${drapeauDep(d.code)}</button></li>`);
    li.firstChild.onclick = () => choisirDep(d.code);
    return li;
  }));
}

function filtrer() {
  plans.clear();
  const q = sansAccent($('#recherche').value.trim());
  visibles = creatures.filter(c => actives.has(c.famille) && q.split(/\s+/).every(m => c.index.includes(m)));
  document.querySelectorAll('.famille').forEach(b => b.setAttribute('aria-pressed', actives.has(b.dataset.cle)));
  document.querySelectorAll('.groupe').forEach(g => {
    const n = clesDe(g.dataset.sorte).filter(k => actives.has(k)).length, b = g.querySelector('.montrer');
    b.setAttribute('aria-pressed', n ? n === clesDe(g.dataset.sorte).length ? 'true' : 'mixed' : 'false');
  });
  $('#toutes').hidden = actives.size === CLES.length && !q;
  peindreDeps(); dessiner();
  const invite = T(fond === 'deps' && !depChoisi ? 'Département, créature, lieu' : 'Créature, lieu ou commune');
  if ($('#recherche').placeholder !== invite) $('#recherche').placeholder = invite;
  $('#titre-dep').hidden = !depChoisi;
  if (depChoisi) $('#titre-dep h2').innerHTML = drapeauDep(depChoisi) + `<span>${txt(nomDep(deps.get(depChoisi)))}</span>`;
  if (fond === 'deps' && !depChoisi) return listerDeps(q);
  const ici = affichees();
  $('#compte').textContent = ici.length ? decompte(ici) : T(depChoisi && visibles.length === creatures.length ? 'Rien de recensé ici. Du moins, personne n’est revenu en parler.' : 'Rien ne correspond. Essayez une commune ou un département voisin.');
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
  commune: 'Repère au centre de la commune citée',
  indicatif: 'Repère indicatif : l’endroit exact n’est pas donné',
};
const position = c => !c.zone ? T(PRECISIONS[c.precision])
  : /^(fr:)?BB$/.test(c.zone) && c.pays === 'fr' ? T('Créature régionale\u00a0: la zone éclairée est la Basse-Bretagne, limite traditionnelle tracée à main levée')
  : /^(fr:)?PB$/.test(c.zone) && c.pays === 'fr' ? T('Créature régionale\u00a0: la zone éclairée est le Pays basque français, tracé à main levée')
  : T('Créature régionale\u00a0: la zone éclairée montre les départements où on la raconte');
const OUVRAGES = {
  lefolkloredefran01sbuoft: 'Paul Sébillot, Le Folk-lore de France, t. I', lefolkloredefran02sbuoft: 'Paul Sébillot, Le Folk-lore de France, t. II', lefolkloredefran03sbuoft: 'Paul Sébillot, Le Folk-lore de France, t. III',
  'Chapiseau': 'Félix Chapiseau, Le Folk-lore de la Beauce et du Perche',
  'ebooks/17911': 'George Sand, Légendes rustiques', 'abookofcreatures.com': 'A Book of Creatures (en anglais)',
};
const titre = u => Object.entries(OUVRAGES).find(([k]) => u.includes(k))?.[1] || new URL(u).hostname.replace('www.', '');
/* L'auteur et la licence n'apparaissent que sur l'image agrandie, sans lien ; les licences Creative Commons demandent, elles,
   de renvoyer à l'œuvre : la ligne y mène, sans rien ajouter à l'écran. Tout est aussi dans creatures.csv. */
function credit(c) {
  const t = `${[c.artiste.replace(/^photo /, ''), Langue.siecle(c.annee)].filter(Boolean).map(txt).join(', ')}. ${txt(Langue.siecle(c.licence))}.`;
  return `<p class="credit">${/^CC|Libre/i.test(c.licence) && !/^CC0/.test(c.licence) ? `<a href="${txt(c.lien_oeuvre)}" target="_blank" rel="noopener">${t}</a>` : t}${c.equivalent ? ' ' + txt(T('equivalent')) : ''}</p>`;
}
let defilement = 0;
function ouvrir(id, bouger = true) {
  const c = parId.get(id); if (!c) return;
  if (bouger !== 'muet') Ambiance.crier(c);
  if (!selection) defilement = $('#panneau').scrollTop;
  selection = id;
  if (fond === 'deps' && !(depChoisi && c.deps.has(depChoisi))) { // la fiche ouvre le département de la créature
    depChoisi = [...c.deps][0]; document.body.classList.add('dans-dep'); filtrer();
  }
  if (!visibles.includes(c)) { toutActiver(); $('#recherche').value = ''; filtrer(); }
  const f = FAMILLES[c.famille];
  const voisines = creatures.filter(x => x !== c).map(x => [distance(c.lngLat, x.lngLat), x]).sort((a, b) => a[0] - b[0]).slice(0, 3);
  const liens = c.sources.split(' ; ').map(u => `<a href="${txt(u)}" target="_blank" rel="noopener">${u.includes('wikipedia') ? (u.includes('//de.') ? 'Wikipédia (de), «' : u.includes('//en.') ? 'Wikipédia (en), «' : 'Wikipédia, «').replace('é', Langue.code() === 'fr' ? 'é' : 'e') + '\u00a0' + txt(decodeURIComponent(u.split('/wiki/')[1]).replaceAll('_', ' ')) + '\u00a0»' : txt(titre(u))}</a>`).join('<br>');
  $('#fiche').innerHTML = `
    <div class="portrait"><button type="button" id="retour">${T('Retour')}</button><button type="button" id="agrandir">${T('Agrandir')}</button>${credit(c)}</div>
    <div class="corps">
      <h2 class="nom">${txt(c.nom)}</h2>
      ${c.autres_noms && sansAccent(c.autres_noms) !== sansAccent(c.nom).replace(/^\W+/, '') && sansAccent(c.autres_noms) !== sansAccent(c.nom) ? `<p class="alias">${txt(c.autres_noms)}</p>` : ''}
      <p class="texte">${txt(c.texte)}</p>
      ${c.survie ? `<p class="survie"><b>${T(estLieu(c) ? 'Si vous y allez' : 'Si vous le croisez')}</b>${txt(c.survie)}</p>` : ''}
      ${c.verite ? `<p class="vrai"><b>${T('Ce qu’on en sait.')}</b> ${txt(c.verite)}</p>` : ''}
      <dl>
        ${c.origine ? `<div><dt>${T('Origine')}</dt><dd>${Drapeau(c.origine_iso)}${txt(T(c.origine))}</dd></div>` : ''}
        <div><dt>${T('Lieu')}</dt><dd>${txt(c.lieu)}<br>${Drapeau(c.pays + '-' + c.code_dep)}${Pays.continent() ? Drapeau(c.pays) : ''}${txt(regionDe(c))}${c.pays === 'xw' ? '' : ` (${txt(c.code_dep)})`}${Pays.continent() ? ', ' + txt(T(Pays.LISTE[c.pays].nom)) : ''}</dd></div>
        <div><dt>${T('Famille')}</dt><dd>${f.nom}</dd></div>
        ${c.attestation ? `<div><dt>${T('Repère')}</dt><dd>${txt(Langue.siecle(c.attestation))}</dd></div>` : ''}
        <div><dt>${T('Position')}</dt><dd>${position(c)}</dd></div>
        <div><dt>${T('Source')}</dt><dd>${liens}</dd></div>
      </dl>
      <h2>${T('Ce qui rôde à côté')}</h2><ul class="voisines"></ul>
    </div>`;
  const boite = $('.portrait');
  boite.style.cssText = Planche.a(c.id) ? Planche.style(c.id, boite.clientWidth || 390) : ''; // le visage de la planche, tout de suite, en attendant l'œuvre
  Portrait.montrer(boite, c.id, c.nom);
  Portrait.preparerSuite(voisines.map(v => v[1].id));
  $('#agrandir').onclick = () => { $('#agrandir').textContent = T(boite.classList.toggle('plein') ? 'Réduire' : 'Agrandir'); };
  $('#retour').onclick = () => boite.classList.contains('plein') ? $('#agrandir').click() : fermer();
  $('.voisines').append(...voisines.map(([d, x]) => {
    const li = el(`<li><button type="button" class="item">${tete(x)}<span><b>${txt(x.nom)}</b><small>${d < 1 ? T('au même endroit') : T('à {n} km à vol d’oiseau', { n: Math.round(d) })}</small></span></button></li>`);
    li.firstChild.onclick = () => ouvrir(x.id);
    return li;
  }));
  document.body.classList.add('lecture');
  $('#accueil').hidden = true; $('#fiche').hidden = false;
  deplier(false);
  $('#panneau').scrollTop = 0;
  $('#fiche').focus({ preventScroll: true });
  poserChoisi(c).then(dessiner); eclairer(c);
  if (mobile()) carte.resize();
  if (bouger === true) viser(c);
}
function viser(c) {
  if (fond === 'deps') return cadrerDep();
  const m = marges();
  if (c.zone) { // on cadre toute la région
    const b = mobile() ? 14 : 50;
    return carte.fitBounds(zones.get(c.zone), { padding: { top: m.top + b / 3, right: m.right + b, bottom: m.bottom + b / 3, left: m.left + b }, maxZoom: 9, animate: !calme, duration: 1400 });
  }
  const offset = mobile() ? [(m.left - m.right) / 2, (m.top - m.bottom) / 2] : [0, 0];
  carte.flyTo({ center: c.lngLat, offset, zoom: Math.max(carte.getZoom(), c.pays === 'xw' ? 3.4 : 8.6), animate: !calme, duration: 1400 });
}
function fermer(bruit = true) {
  if (!selection) return;
  Ambiance.taire(); if (bruit) Ambiance.bruit('fermer');
  selection = null;
  Portrait.arreter(); document.body.classList.remove('lecture');
  $('#fiche').hidden = true; $('#accueil').hidden = false;
  deplier(false);
  $('#panneau').scrollTop = mobile() ? 0 : defilement;
  if (mobile()) { carte.resize(); if (depChoisi) cadrerDep(); }
  dessiner(); eclairer(null);
}
addEventListener('keydown', e => { if (e.key !== 'Escape') return; const p = $('.portrait.plein'); if (p) $('#agrandir').click(); else if (selection) fermer(); else if (depChoisi) choisirDep(null); });
const depuisAdresse = async () => { const id = decodeURIComponent(location.hash.slice(1)), p = Pays.deAdresse(); if (p && p !== Pays.code() && !Pays.a(p)) await changerPays(p).catch(() => {}); if (parId.has(id)) { if (id !== selection) ouvrir(id); } else if (selection) fermer(); };

/* ---------- Volet du téléphone ---------- */
function deplier(oui) {
  document.body.classList.toggle('deplie', oui);
  $('#poignee').setAttribute('aria-expanded', oui);
  if (!oui) $('#panneau').scrollTop = 0;
}
/* Le volet suit le doigt, sans animation tant qu'on le tient ; lâché, il rejoint le cran le plus proche, ou celui vers lequel on le lance.
   Crans : replié, 62 % quand une fiche est ouverte, déplié. Déplié, le même geste continue en défilement. */
{
  const p = $('#poignee'), v = $('#panneau');
  let geste = null, glisse = false;
  const sur = () => mobile() && !couche();
  const haut = () => v.parentElement.clientHeight - 60;
  const crans = () => selection ? [0, v.parentElement.clientHeight * 0.62, haut()] : [parseFloat(getComputedStyle(document.body).getPropertyValue('--repli')) || 84, haut()];
  const debut = (x, y, t, poignee) => { geste = sur() ? { x, y, poignee, h0: v.offsetHeight, h: v.offsetHeight, tenu: false, traces: [[t, y]] } : null; glisse = false; };
  let image = 0;
  function suivre(x, y, t) { // rend vrai quand le geste est pour le volet
    const g = geste; if (!g) return false;
    const dy = y - g.y;
    if (!g.tenu) {
      if (g.non || Math.hypot(x - g.x, dy) < 6) return false;
      const plein = g.h0 >= haut() - 2;
      if (Math.abs(x - g.x) > Math.abs(dy) && !g.poignee || plein && !g.poignee && !(dy > 0 && v.scrollTop <= 0)) { g.non = true; return false; }
      g.tenu = glisse = true; g.y = y; v.classList.add('tenu'); return true;
    }
    g.traces.push([t, y]); if (g.traces.length > 6) g.traces.shift();
    const voulu = g.h0 - (y - g.y);
    g.h = Math.max(selection ? 40 : crans()[0] * 0.8, Math.min(haut(), voulu)); g.reste = Math.max(0, voulu - haut());
    if (!image) image = requestAnimationFrame(() => { image = 0; if (geste?.tenu) { v.style.height = geste.h + 'px'; v.scrollTop = geste.reste; } });
    return true;
  }
  function lacher() {
    const g = geste; geste = null; if (!g?.tenu) return;
    cancelAnimationFrame(image); image = 0;
    const [t0, y0] = g.traces[0], [t1, y1] = g.traces.at(-1), vitesse = (y1 - y0) / Math.max(1, t1 - t0); // pixels par milliseconde
    const c = crans(), vise = g.h - vitesse * 180, but = c.reduce((a, b) => Math.abs(b - vise) < Math.abs(a - vise) ? b : a);
    v.style.height = g.h + 'px'; v.classList.remove('tenu'); v.offsetHeight; // l'animation part de l'endroit où l'on a lâché
    const reste = but === haut() ? g.reste || 0 : 0;
    if (but === 0) fermer(); else deplier(but === haut());
    v.style.height = ''; if (reste) v.scrollTop = reste;
    Retour.noter();
  }
  const T0 = e => e.timeStamp;
  v.addEventListener('touchstart', e => { if (e.touches.length === 1) debut(e.touches[0].clientX, e.touches[0].clientY, T0(e), e.target === p); else geste = null; }, { passive: true });
  v.addEventListener('touchmove', e => { if (suivre(e.touches[0].clientX, e.touches[0].clientY, T0(e)) && e.cancelable) e.preventDefault(); }, { passive: false });
  v.addEventListener('touchend', lacher); v.addEventListener('touchcancel', lacher);
  // À la souris, dans une fenêtre étroite : par la poignée
  p.onpointerdown = e => { if (e.pointerType !== 'mouse') return; debut(e.clientX, e.clientY, T0(e), true); p.setPointerCapture(e.pointerId); };
  p.onpointermove = e => { if (e.pointerType === 'mouse' && geste) suivre(e.clientX, e.clientY, T0(e)); };
  p.onpointerup = e => { if (e.pointerType === 'mouse') lacher(); };
  v.addEventListener('click', e => { if (glisse) { glisse = false; e.stopPropagation(); e.preventDefault(); } }, true); // un glissé n'est pas un clic
  p.onclick = () => deplier(!document.body.classList.contains('deplie'));
  $('#recherche').addEventListener('focus', () => { if (mobile()) deplier(true); });
  $('#recherche').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  const loupe = el('<button type="button" id="loupe" aria-label="Chercher"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg></button>');
  loupe.onclick = () => { deplier(true); $('#recherche').focus({ preventScroll: true }); };
  $('#familles').prepend(loupe);
}
addEventListener('hashchange', depuisAdresse);
filtrer();
function nommer() { carte.getSource('mers').setData(mers()); carte.getSource('monde-points').setData(nomsPays()); carte.setLayoutProperty('nom-fleuves', 'text-field', nomFleuve()); for (const id of ['nom-eau', 'nom-lacs', 'nom-lieux']) carte.setLayoutProperty('osm-' + id, 'text-field', nomOsm()); }
addEventListener('langue', () => { // tout ce que la carte écrit, dans la nouvelle langue
  traduireFiches(); compterFamilles();
  if (pretes) nommer();
  titrer();
  for (const k of CLES) { FAMILLES[k].fr ??= FAMILLES[k].nom; FAMILLES[k].nom = T(FAMILLES[k].fr); document.querySelector(`.famille[data-cle="${k}"] b`).textContent = FAMILLES[k].nom; }
  for (const [k, g] of Object.entries(SORTES)) document.querySelector(`[data-cle="sorte-${k}"] b`).textContent = T(g.nom);
  document.querySelectorAll('.ouvre').forEach(b => b.setAttribute('aria-label', T('Déplier les familles')));
  legender(); filtrer();
  if (selection) { const p = $('#panneau').scrollTop; ouvrir(selection, 'muet'); $('#panneau').scrollTop = p; }
});

const titrer = () => { // le titre de l'onglet et le bouton « tout le pays »
  document.title = `${T('titre-page')} : ${T(Pays.fiche().nom)}`;
  const b = $('#tout-le-pays'); if (b) { b.title = T('Voir tout le pays'); b.setAttribute('aria-label', b.title); b.querySelector('path').setAttribute('d', Pays.fiche().dessin); }
};
titrer();

/* ---------- Changer de pays ---------- */
// Une image par médaillon ; la version « choisie » n'est dessinée que pour la créature qu'on ouvre
const enAttente = new Set(); let suite = 0;
async function poserImages(liste) {
  const l = liste.filter(c => !enAttente.has(c.id)); if (!l.length) return; l.forEach(c => enAttente.add(c.id));
  const planche = await Planche.prete(l.map(c => c.id)); let n = 0;
  for (const c of l) { enAttente.delete(c.id); if (!carte.hasImage(c.id)) carte.addImage(c.id, jeton(c, false, planche), { pixelRatio: 2 }); if (++n % 40 === 0) await new Promise(r => setTimeout(r)); }
  if (!suite) suite = requestAnimationFrame(() => { suite = 0; dessiner(); });
}
function imagePaquet() { // une pile de médaillons vue de face : disque sombre, deux anneaux de braise
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), rond = (r, c, l) => { g.beginPath(); g.arc(64, 64, r, 0, 2 * Math.PI); if (l) { g.strokeStyle = c; g.lineWidth = l; g.stroke(); } else { g.fillStyle = c; g.fill(); } };
  rond(62, NUIT); rond(58, '#8a3a1c', 4); rond(49, '#3a1a10'); rond(49, '#e2602c', 6); return g.getImageData(0, 0, 128, 128);
}
async function poserChoisi(c) { if (!pretes || carte.hasImage(c.id + '-choisi')) return; const p = await Planche.prete([c.id]); if (!carte.hasImage(c.id + '-choisi')) carte.addImage(c.id + '-choisi', jeton(c, true, p), { pixelRatio: 2 }); }
let minuterieMot;
function dire(texte) { const m = $('#mot'); m.textContent = texte; m.hidden = false; clearTimeout(minuterieMot); minuterieMot = setTimeout(() => { m.hidden = true; }, 3200); }
const leMonde = () => { if (selection) fermer(); if (fond === 'deps') changerFond('creatures'); deplier(false); carte.fitBounds([[-125, -42], [155, 70]], { padding: { ...marges(), left: 20, right: 20 }, animate: !calme, duration: 1600 }); };
let enVoyage = false;
const voirOutreMer = async c => { // un territoire d'outre-mer, depuis le volet
  const { vue: v, pays } = Pays.OUTRE_MER[c], b = () => carte.fitBounds(v, { padding: marges(), maxZoom: 12, animate: !calme, duration: 1800 });
  if (Pays.code() !== pays) await changerPays(pays, v).catch(() => dire(T('Pas de connexion. Réessayez.')));
  else { if (depChoisi || fond === 'deps') changerFond('creatures'); else if (selection) fermer(); deplier(false); b(); }
  Ambiance.bruit('page');
};
async function changerPays(code, vue) {
  if (code === Pays.code() || enVoyage) return;
  enVoyage = true; $('#scene').classList.add('en-voyage');
  try { await Pays.charger(code, Langue.voulue()); } catch (e) { enVoyage = false; $('#scene').classList.remove('en-voyage'); throw e; }
  if (selection) fermer(false);
  eclairer(null); survolerDep(''); depChoisi = null; fond = 'creatures'; toutActiver(); $('#recherche').value = ''; ampleurVue = 0;
  document.body.classList.remove('deps', 'dans-dep'); deplier(false);
  document.querySelectorAll('#fond button').forEach(b => b.setAttribute('aria-pressed', b.value === 'creatures'));
  const prete = pretes; pretes = false; // rien ne se dessine tant que tout n'est pas en place
  Pays.fixer(code); lirePays();
  if (prete) {
    for (const [s, d] of Object.entries({ raccord: FONDS.raccord, pays: FONDS.pays, lacs: FONDS.lacs || VIDE, frontieres: FONDS.frontieres, fleuves: FONDS.cours_eau_ne, zones: FONDS.zones, deps: FONDS.departements, 'deps-noms': VIDE, 'fleuves-noms': FONDS.cours_eau_etiquettes })) carte.getSource(s).setData(d);
    for (const { id } of carte.getStyle().layers) if (/^monde(-trait)?$|^cote-monde/.test(id)) carte.setFilter(id, autres());
    carte.setLayoutProperty('nom-fleuves', 'visibility', 'visible'); reglerMonde(); pretes = true;
  }
  await Langue.pourPays(); // réécrit toute la page, liste et médaillons compris
  if (prete) carte.fitBounds(vue || Pays.fiche().vue, { padding: marges(), animate: !calme, duration: 1600 });
  enVoyage = false; $('#scene').classList.remove('en-voyage');
  Retour.noter();
}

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
  container: 'carte', style: fabriquerStyle(), bounds: Pays.depart() || Pays.fiche().vue, fitBoundsOptions: { padding: marges() },
  minZoom: 0.4, maxZoom: 16, pixelRatio: Math.min(devicePixelRatio || 1, LEGER ? 1.5 : 2), fadeDuration: LEGER ? 0 : 150, maxTileCacheSize: LEGER ? 40 : 120, refreshExpiredTiles: false, maxPitch: 0, dragRotate: false, pitchWithRotate: false, touchPitch: false,
  attributionControl: { compact: true },
  locale: { 'NavigationControl.ZoomIn': 'Zoomer', 'NavigationControl.ZoomOut': 'Dézoomer', 'AttributionControl.ToggleAttribution': 'Sources du fond' },
});
carte.touchZoomRotate.disableRotation();
carte.keyboard.disableRotation();
carte.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
carte.addControl({ // retour au pays entier
  onAdd() {
    const d = document.createElement('div'); d.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    d.innerHTML = '<button type="button" id="tout-le-pays"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" style="margin:auto;display:block"><path/></svg></button>';
    d.firstChild.onclick = () => { fermer(); if (depChoisi) choisirDep(null); else toutLePays(); };
    return d;
  }, onRemove() {},
}, 'top-right');
carte.addControl({ onAdd: () => el('<div class="maplibregl-ctrl credit-carte">Crédit : Zacharie Bonnin</div>'), onRemove() {} }, 'bottom-right');
carte.addControl(new maplibregl.ScaleControl({ maxWidth: ECHELLE }), 'bottom-left');
toutLePays = () => carte.fitBounds(Pays.fiche().vue, { padding: marges(), animate: !calme });

/* ---------- Couches des créatures et des lieux ---------- */
carte.on('load', async () => {
  Brume.attacher(carte, $('#scene'), calme);
  carte.on('error', e => console.warn(e.error?.message || e)); // une tuile manquante ne doit rien casser
  carte.addImage('mer', motifMer(), { pixelRatio: 2 });
  carte.addImage('terre', { width: 8, height: 8, data: new Uint8Array(256).map((_, i) => [0x20, 0x27, 0x25, 255][i % 4]) });
  titrer();
  carte.on('styleimagemissing', e => Drapeau.poser(carte, e.id));
  carte.addImage('paquet', imagePaquet(), { pixelRatio: 2 });
  const vide = { type: 'FeatureCollection', features: [] };
  carte.addSource('filets', { type: 'geojson', data: vide });
  carte.addSource('creatures', { type: 'geojson', data: vide }); carte.addSource('paquets', { type: 'geojson', data: vide });
  carte.addLayer({ id: 'filets', type: 'line', source: 'filets', paint: { 'line-color': '#b9b4a4', 'line-width': 1 } });
  carte.addLayer({ id: 'ancres', type: 'circle', source: 'filets', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 2.6, 'circle-color': OS } });
  carte.addLayer({ id: 'lueurs', type: 'circle', source: 'creatures', paint: { 'circle-color': ['case', ['get', 'choisi'], '#e2602c', ['get', 'couleur']], 'circle-blur': 1, 'circle-opacity': ['case', ['get', 'choisi'], 0.75, 0.3], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 4.2, 12, 4.8, 19, 6.6, 36, 8.6, 62] } });
  carte.addLayer({ id: 'noms', type: 'symbol', source: 'creatures', layout: {
    'text-field': ['get', 'nom'], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 4.8, 12.5, 8.6, 17],
    'text-variable-anchor': ['left', 'right', 'top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right'], 'text-radial-offset': ['interpolate', ['linear'], ['zoom'], 4.8, 1.25, 6.6, 1.7, 8.6, 2.25], 'text-justify': 'auto', 'text-max-width': 8, 'text-line-height': 1, 'text-padding': 3,
    'symbol-sort-key': ['case', ['get', 'choisi'], 0, 1] },
    paint: { 'text-color': OS, 'text-halo-color': 'rgba(7,9,12,.92)', 'text-halo-width': 1.8 } });
  carte.addLayer({ id: 'creatures', type: 'symbol', source: 'creatures', layout: {
    'icon-image': ['case', ['get', 'choisi'], ['concat', ['get', 'image'], '-choisi'], ['get', 'image']],
    'icon-size': tailleIcone(), 'icon-allow-overlap': true, 'icon-padding': 0, 'symbol-sort-key': ['case', ['get', 'choisi'], 1, 0] } });
  carte.addLayer({ id: 'paquets', type: 'symbol', source: 'paquets', layout: {
    'icon-image': 'paquet', 'icon-size': ['get', 't'], 'icon-allow-overlap': true, 'icon-ignore-placement': false, 'text-allow-overlap': true,
    'text-field': ['get', 'n'], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['get', 't'], 0.45, 14, 0.95, 24], 'text-offset': [0, 0.04] }, paint: { 'text-color': '#ffe3c8', 'text-halo-color': 'rgba(7,9,12,.8)', 'text-halo-width': 1.2 } });
  // Le fond détaillé remplace le fond dessiné quand on s'approche
  carte.setPaintProperty('mer', 'background-pattern', ['step', ['zoom'], 'mer', Z_DETAIL, 'terre']);
  reglerMonde(); pretes = true;
  nommer(); peindreDeps(); dessiner(); // la langue a pu arriver pendant que la carte se préparait
  carte.on('zoom', auZoom); carte.on('moveend', () => { if (carte.getZoom() !== zDessine || auLoin() !== enPaquets) dessiner(); });
  carte.on('mousemove', 'creatures', e => { carte.getCanvas().style.cursor = 'pointer'; const c = parId.get(e.features[0].properties.id); eclairer(c.zone ? c : parId.get(selection)); });
  carte.on('mousemove', 'paquets', e => { carte.getCanvas().style.cursor = 'pointer'; const l = paquetsVus[e.features[0].properties.k]; if (!l) return; const b = $('#bulle'); b.hidden = false; b.textContent = decompte(l); b.style.transform = `translate(${e.point.x + 16}px,${e.point.y + 18}px)`; });
  carte.on('mouseleave', 'paquets', () => { carte.getCanvas().style.cursor = ''; $('#bulle').hidden = true; });
  carte.on('mouseleave', 'creatures', () => { carte.getCanvas().style.cursor = ''; eclairer(parId.get(selection)); });
  carte.on('click', e => {
    const m = mobile() ? 20 : 4; // un doigt est moins précis qu'une souris : on prend le médaillon le plus proche
    const ecart = f => { const p = carte.project(f.geometry.coordinates); return Math.hypot(p.x - e.point.x, p.y - e.point.y); };
    const trouve = carte.queryRenderedFeatures([[e.point.x - m, e.point.y - m], [e.point.x + m, e.point.y + m]], { layers: ['creatures', 'noms', 'paquets'] });
    const f = mobile() ? trouve.sort((a, b) => ecart(a) - ecart(b))[0] : trouve[0];
    if (f?.layer.id === 'paquets') { $('#bulle').hidden = true; const l = paquetsVus[f.properties.k]; return l && ouvrirPaquet(l); }
    if (f) return ouvrir(f.properties.id);
    if (fond === 'deps') {
      const d = carte.queryRenderedFeatures(e.point, { layers: ['dep-fond'] })[0]?.properties.code;
      if (d && carte.getZoom() > zMonde) { if (d !== depChoisi) choisirDep(d); else if (selection) fermer(); return; }
      if (selection) return fermer();
      if (depChoisi) return choisirDep(null);
    } else if (selection) return fermer();
    // Un pays : le sien quand on voit le monde, ou un voisin qui a des légendes
    const p = carte.queryRenderedFeatures(e.point, { layers: ['monde-nom-ici', 'monde-noms', 'pays', 'monde'] })[0]; if (!p) return;
    if (p.properties.om) return voirOutreMer(p.properties.om);
    const iso = p.properties.iso || Pays.code();
    if (Pays.a(iso)) { if (carte.getZoom() < zMonde) iso === Pays.code() ? toutLePays() : changerPays(iso).catch(() => dire(T('Pas de connexion. Réessayez.'))); }
    else if (Pays.LISTE[iso]) changerPays(iso).catch(() => dire(T('Pas de connexion. Réessayez.')));
    else if (carte.getZoom() < 6) dire(T('{p} : pas encore de légendes ici.', { p: Pays.nom(iso, Langue.code()) }));
  });
  if (matchMedia('(hover: hover)').matches) {
    carte.on('mousemove', 'dep-fond', e => {
      const d = e.features[0].properties.code; carte.getCanvas().style.cursor = 'pointer';
      survolerDep(d === depChoisi ? '' : d);
      $('#bulle').style.transform = `translate(${e.point.x + 16}px,${e.point.y + 18}px)`;
    });
    carte.on('mouseleave', 'dep-fond', () => { survolerDep(''); carte.getCanvas().style.cursor = ''; });
  }
  const recadrer = () => { carte.resize(); reglerMonde(); const c = parId.get(selection); if (c) viser(c); else if (depChoisi) cadrerDep(); else toutLePays(); };
  addEventListener('version', () => { deplier(false); setTimeout(recadrer, 60); });
  matchMedia('(orientation: portrait)').addEventListener('change', () => { if (mobile()) setTimeout(recadrer, 250); });
  depuisAdresse();
  document.body.dataset.pret = '1';
});

}
demarrer();
