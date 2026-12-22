/* Bestiaire de France. Données : js/donnees.js (CREATURES, ICONES, FONDS). */
const FAMILLES = {
  dragon:  { nom: 'Dragons et serpents',           couleur: '#c23a2b', icone: 'spiked-dragon-head' },
  bete:    { nom: 'Loups et bêtes étranges',       couleur: '#7b4a21', icone: 'direwolf' },
  cheval:  { nom: 'Chevaux enchantés',             couleur: '#25629f', icone: 'horse-head' },
  lutin:   { nom: 'Lutins et petit peuple',        couleur: '#3c7b3f', icone: 'pointy-hat' },
  fee:     { nom: 'Fées et dames des eaux',        couleur: '#b9437a', icone: 'mermaid' },
  geant:   { nom: 'Géants et ogres',               couleur: '#b96a0c', icone: 'giant' },
  spectre: { nom: 'Revenants et croque-mitaines',  couleur: '#34364f', icone: 'grim-reaper' },
};
const ENCRE = '#1f2438', PAPIER = '#fbfaf4', PAILLE = '#f4e2a0', MER = '#a9cddc', EAU = '#2b6a94';
const VUE_FRANCE = [[-5.4, 41.3], [9.7, 51.2]];
const Z_IGN = 8; // au-delà, le fond dessiné laisse place aux tuiles de l'IGN

const $ = s => document.querySelector(s);
const creatures = CREATURES.features.map(f => ({ ...f.properties, lngLat: f.geometry.coordinates }));
const parId = new Map(creatures.map(c => [c.id, c]));
const sansAccent = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/’/g, "'").toLowerCase();
creatures.forEach(c => { c.index = sansAccent([c.nom, c.autres_noms, c.lieu, c.commune, c.departement, c.region].join(' ')); });
const cleTri = c => sansAccent(c.nom).replace(/^(les |la |le |lou |l')/, '');
creatures.sort((a, b) => cleTri(a).localeCompare(cleTri(b), 'fr'));

const actives = new Set(Object.keys(FAMILLES));
let carte, touteLaFrance, pretes = false;
let selection = null, visibles = creatures;
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => matchMedia('(max-width: 820px)').matches;

/* ---------- Pictogrammes ---------- */
function medaillon(icone, couleur, tirets = false, choisi = false) {
  const corps = ICONES[icone].replaceAll('currentColor', '#fff');
  const bord = tirets ? 'stroke-dasharray="5.2 3.4"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
    <circle cx="32" cy="32" r="31" fill="${choisi ? '#f2b705' : PAPIER}"/>
    <circle cx="32" cy="32" r="28.5" fill="none" stroke="${ENCRE}" stroke-width="3" ${bord}/>
    <circle cx="32" cy="32" r="25" fill="${couleur}"/>
    <svg x="14" y="14" width="36" height="36" viewBox="0 0 512 512">${corps}</svg></svg>`;
}
const medaillonDe = (c, choisi) => medaillon(c.icone, FAMILLES[c.famille].couleur, c.precision === 'indicatif', choisi);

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
function motifMer() { // hachures ondulées, comme une mer gravée sur bois
  const cv = document.createElement('canvas'); cv.width = 96; cv.height = 48;
  const g = cv.getContext('2d'); g.fillStyle = MER; g.fillRect(0, 0, 96, 48);
  g.strokeStyle = '#8dbacd'; g.lineWidth = 1.6;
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
    fleuves: source(FONDS.cours_eau_ne),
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
    // Lignes d'eau autour des côtes, de la plus large à la plus étroite
    ...[[26, '#9cc5d6'], [20, MER], [14, '#8dbacd'], [9, MER], [5, '#74a9c0']].flatMap(([l, c], i) =>
      ['voisins', 'france'].map(s => ({ id: `cote-${s}-${i}`, type: 'line', source: s, maxzoom: Z_IGN,
        layout: { 'line-join': 'round' }, paint: { 'line-color': c, 'line-width': l } }))),
    { id: 'voisins', type: 'fill', source: 'voisins', maxzoom: Z_IGN, paint: { 'fill-color': '#ebe8db', 'fill-antialias': false } },
    { id: 'voisins-trait', type: 'line', source: 'voisins', maxzoom: Z_IGN, paint: { 'line-color': '#9a9a94', 'line-width': 0.7 } },
    { id: 'france', type: 'fill', source: 'france', maxzoom: Z_IGN, paint: { 'fill-color': PAILLE } },
    ign('bois', 'ocs_vegetation_surf', { type: 'fill', filter: parmi('symbo', 'ZONE_BOISEE', 'ZONE_FORET_FERMEE_FEUIL', 'ZONE_FORET_FERMEE_CONI', 'ZONE_FORET_FERMEE_MIXTE', 'ZONE_FORET_OUVERTE', 'ZONE_PEUPLERAIE'), paint: { 'fill-color': '#b9cb86' } }),
    ign('marais', 'ocs_vegetation_surf', { type: 'fill', filter: parmi('symbo', 'ZONE_MARAIS', 'ZONE_MARAIS_SALANT'), paint: { 'fill-color': '#cfdcb4' } }),
    ign('bati', 'bati_zone_surf', { type: 'fill', maxzoom: 15, paint: { 'fill-color': '#e3b98d' } }),
    ign('batiments', 'bati_surf', { type: 'fill', minzoom: 14, paint: { 'fill-color': '#d39b70' } }),
    ign('eau', 'hydro_surf', { type: 'fill', filter: parmi('symbo', 'SURFACE_D_EAU', 'BASSIN', 'ZONE_MARINE'), paint: { 'fill-color': MER } }),
    ign('rivieres', 'hydro_reseau', { type: 'line', filter: parmi('symbo', 'COURS_D_EAU', 'COURS_D_EAU_MOY', 'COURS_D_EAU_LAR', 'CANAL'), paint: { 'line-color': '#5f9dbb', 'line-width': ['match', ['get', 'symbo'], 'COURS_D_EAU_LAR', 2, 'COURS_D_EAU_MOY', 1.3, 0.8] } }),
    ign('routes', 'routier_route', { type: 'line', minzoom: 9.5, filter: ['any', ['in', 'PRINCIPALE', ['get', 'symbo']], ['in', 'REGIONALE', ['get', 'symbo']], ['in', 'AUTOROU', ['get', 'symbo']]], paint: { 'line-color': '#a8805a', 'line-width': ['interpolate', ['linear'], ['zoom'], 9.5, 0.5, 14, 2.4] } }),
    ign('rues', 'routier_route', { type: 'line', minzoom: 12.5, filter: ['any', ['in', 'LOCALE', ['get', 'symbo']], ['in', 'NON_CLASSEE', ['get', 'symbo']]], paint: { 'line-color': '#c3a27e', 'line-width': ['interpolate', ['linear'], ['zoom'], 12.5, 0.4, 16, 2] } }),
    { id: 'departements', type: 'line', source: 'departements', maxzoom: Z_IGN, paint: { 'line-color': '#c9ab58', 'line-width': 0.8 } },
    { id: 'fleuves', type: 'line', source: 'fleuves', maxzoom: Z_IGN, filter: ['<=', ['get', 'rang'], 10], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#5f9dbb', 'line-width': ['match', ['get', 'rang'], 4, 2, 5, 2, 6, 1.8, 1.1] } },
    { id: 'frontieres', type: 'line', source: 'frontieres', maxzoom: Z_IGN, paint: { 'line-color': '#9a9a94', 'line-width': 1 } },
    { id: 'france-trait', type: 'line', source: 'france', maxzoom: Z_IGN, layout: { 'line-join': 'round' }, paint: { 'line-color': ENCRE, 'line-width': 1.6 } },

    { id: 'nom-mers', type: 'symbol', source: 'mers', maxzoom: Z_IGN, layout: { 'text-field': ['get', 'nom'], 'text-font': ['Eau Italic'], 'text-size': 20, 'text-letter-spacing': 0.08, 'text-max-width': 7 }, paint: { 'text-color': EAU, 'text-halo-color': MER, 'text-halo-width': 2 } },
    { id: 'nom-fleuves', type: 'symbol', source: 'fleuves-noms', maxzoom: Z_IGN,
      layout: { 'symbol-placement': 'line', 'text-field': ['get', 'nom'], 'text-font': ['Eau Italic'], 'text-size': 13.5, 'symbol-spacing': 200, 'text-max-angle': 65, 'text-offset': [0, -0.7], 'text-letter-spacing': 0.04, 'text-padding': 2 },
      paint: { 'text-color': EAU, 'text-halo-color': PAILLE, 'text-halo-width': 1.4 } },
    ign('nom-eau', 'toponyme_hydro_lin', { type: 'symbol', layout: { 'symbol-placement': 'line', 'text-field': ['get', 'texte'], 'text-font': ['Eau Italic'], 'text-size': 14, 'symbol-spacing': 420, 'text-max-angle': 40 }, paint: { 'text-color': EAU, 'text-halo-color': PAILLE, 'text-halo-width': 1.4 } }),
    ign('nom-lieux', 'toponyme_localite_ponc', { type: 'symbol',
      filter: ['any', ['in', 'COMMUNE', ['get', 'txt_typo']], ['in', 'CHEF_LIEU', ['get', 'txt_typo']], ['in', 'commune', ['get', 'txt_typo']], parmi('txt_typo', 'TYPO_A_1', 'TYPO_A_2', 'TYPO_A_3', 'TYPO_A_4', 'TYPO_A_5')],
      layout: { 'text-field': ['get', 'texte'], 'text-font': ['Carte Medium'], 'text-size': 13, 'text-padding': 6 }, paint: { 'text-color': '#4a4640', 'text-halo-color': 'rgba(251,250,244,.8)', 'text-halo-width': 1.3 } }),
  ],
};

/* ---------- Écartement des médaillons ----------
   Deux créatures peuvent partager un lieu (Metz) ou se toucher à petite échelle.
   Les médaillons s'écartent alors, et un filet les relie à leur vrai point. */
const rayon = z => z < 4.8 ? Math.max(8.5, 14 - (4.8 - z) * 9) : 14 + 5 * Math.min(1, (z - 4.8) / 4.2);
const versPixel = ([lon, lat], ech) => [(lon + 180) / 360 * ech, (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * ech];
const versLngLat = ([x, y], ech) => [x / ech * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y / ech))) * 180 / Math.PI];

function placer(z) {
  const ech = 512 * 2 ** z, mini = 2 * rayon(z) + 2;
  const pts = visibles.map((c, i) => {
    const a = versPixel(c.lngLat, ech);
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
    if (deplace) filets.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [c.lngLat, pos] } },
                             { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c.lngLat } });
  }
  return { points: { type: 'FeatureCollection', features: points }, filets: { type: 'FeatureCollection', features: filets } };
}
function dessiner() {
  if (!pretes) return;
  const d = placer(carte.getZoom());
  carte.getSource('creatures').setData(d.points);
  carte.getSource('filets').setData(d.filets);
}

/* ---------- Panneau ---------- */
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const txt = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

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

function filtrer() {
  const q = sansAccent($('#recherche').value.trim());
  visibles = creatures.filter(c => actives.has(c.famille) && q.split(/\s+/).every(m => c.index.includes(m)));
  document.querySelectorAll('.famille').forEach(b => b.setAttribute('aria-pressed', actives.has(b.dataset.cle)));
  $('#toutes').hidden = actives.size === 7 && !q;
  $('#compte').textContent = visibles.length ? `${visibles.length} créature${visibles.length > 1 ? 's' : ''}` : 'Aucune créature ne correspond. Essayez une commune ou un département voisin.';
  $('#liste').replaceChildren(...visibles.map(c => {
    const li = el(`<li><button type="button" class="item">${medaillonDe(c)}<span><b>${txt(c.nom)}</b><small>${txt(c.lieu)}</small></span></button></li>`);
    li.firstChild.onclick = () => ouvrir(c.id);
    return li;
  }));
  dessiner();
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
let defilement = 0;
function ouvrir(id, bouger = true) {
  const c = parId.get(id); if (!c) return;
  if (!selection) defilement = mobile() ? scrollY : $('#panneau').scrollTop;
  selection = id;
  if (!visibles.includes(c)) { Object.keys(FAMILLES).forEach(k => actives.add(k)); $('#recherche').value = ''; filtrer(); }
  const f = FAMILLES[c.famille];
  const voisines = creatures.filter(x => x !== c).map(x => [distance(c.lngLat, x.lngLat), x]).sort((a, b) => a[0] - b[0]).slice(0, 3);
  const liens = c.sources.split(' ; ').map(u => `<a href="${txt(u)}" target="_blank" rel="noopener">${u.includes('wikipedia') ? 'Wikipédia, «\u00a0' + txt(decodeURIComponent(u.split('/wiki/')[1]).replaceAll('_', ' ')) + '\u00a0»' : txt(new URL(u).hostname.replace('www.', ''))}</a>`).join('<br>');
  $('#fiche').innerHTML = `
    <button type="button" class="lien" id="retour">Retour à la liste</button>
    <div class="vignette" style="background:${f.couleur}"><svg viewBox="0 0 512 512" aria-hidden="true">${ICONES[c.icone].replaceAll('currentColor', '#fff')}</svg></div>
    <h2 class="nom">${txt(c.nom)}</h2>
    ${c.autres_noms ? `<p class="alias">${txt(c.autres_noms)}</p>` : ''}
    <p class="texte">${txt(c.texte)}</p>
    <dl>
      <div><dt>Lieu</dt><dd>${txt(c.lieu)}<br>${txt(c.departement)} (${txt(c.code_dep)})</dd></div>
      <div><dt>Famille</dt><dd>${f.nom}</dd></div>
      ${c.attestation ? `<div><dt>Repère</dt><dd>${txt(c.attestation)}</dd></div>` : ''}
      <div><dt>Position</dt><dd>${PRECISIONS[c.precision]}</dd></div>
      <div><dt>Source</dt><dd>${liens}</dd></div>
    </dl>
    <h2>Les plus proches</h2><ul id="voisines" style="list-style:none;margin:0;padding:0"></ul>`;
  $('#retour').onclick = fermer;
  $('#voisines').append(...voisines.map(([d, x]) => {
    const li = el(`<li><button type="button" class="item">${medaillonDe(x)}<span><b>${txt(x.nom)}</b><small>${d < 1 ? 'au même endroit' : 'à ' + Math.round(d) + ' km à vol d’oiseau'}</small></span></button></li>`);
    li.firstChild.onclick = () => ouvrir(x.id);
    return li;
  }));
  $('#accueil').hidden = true; $('#fiche').hidden = false;
  if (mobile()) scrollTo({ top: 0 }); else $('#panneau').scrollTop = 0;
  $('#fiche').focus({ preventScroll: true });
  history.replaceState(null, '', '#' + id);
  dessiner();
  if (bouger) carte.flyTo({ center: c.lngLat, zoom: Math.max(carte.getZoom(), 8.6), animate: !calme, duration: 1400 });
}
function fermer() {
  if (!selection) return;
  selection = null;
  $('#fiche').hidden = true; $('#accueil').hidden = false;
  if (mobile()) scrollTo({ top: defilement }); else $('#panneau').scrollTop = defilement;
  history.replaceState(null, '', location.pathname + location.search);
  dessiner();
}
addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
const depuisAdresse = () => { const id = decodeURIComponent(location.hash.slice(1)); if (parId.has(id)) ouvrir(id); };
addEventListener('hashchange', depuisAdresse);
filtrer();

/* ---------- Carte ---------- */
async function demarrer() {
  // MapLibre dessine les étiquettes avec les polices de la page : elles doivent être prêtes avant lui.
  await Promise.all(['700 16px "Carte Bold"', '500 16px "Carte Medium"', 'italic 16px "Eau Italic"'].map(f => document.fonts.load(f, 'éàœ')));
carte = new maplibregl.Map({
  container: 'carte', style, bounds: VUE_FRANCE, fitBoundsOptions: { padding: 24 },
  minZoom: 4, maxZoom: 16, maxBounds: [[-16, 37], [20, 55.5]], dragRotate: false, pitchWithRotate: false, touchPitch: false,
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
    d.firstChild.onclick = () => { fermer(); touteLaFrance(); };
    return d;
  }, onRemove() {},
}, 'top-right');
carte.addControl(new maplibregl.ScaleControl({ maxWidth: 130 }), 'bottom-left');
touteLaFrance = () => carte.fitBounds(VUE_FRANCE, { padding: 24, animate: !calme });

/* ---------- Couches des créatures ---------- */
carte.on('load', async () => {
  carte.addImage('mer', motifMer(), { pixelRatio: 2 });
  carte.addImage('terre', { width: 8, height: 8, data: new Uint8Array(256).map((_, i) => [0xf4, 0xe2, 0xa0, 255][i % 4]) });
  await Promise.all(creatures.flatMap(c => [
    chargerImage(medaillonDe(c, false), 128).then(i => carte.addImage(c.id, i, { pixelRatio: 2 })),
    chargerImage(medaillonDe(c, true), 128).then(i => carte.addImage(c.id + '-choisi', i, { pixelRatio: 2 })),
  ]));
  const vide = { type: 'FeatureCollection', features: [] };
  carte.addSource('filets', { type: 'geojson', data: vide });
  carte.addSource('creatures', { type: 'geojson', data: vide });
  const taille = ['interpolate', ['linear'], ['zoom'], 4.2, 17 / 64, 4.8, 28 / 64, 9, 38 / 64];
  carte.addLayer({ id: 'filets', type: 'line', source: 'filets', paint: { 'line-color': ENCRE, 'line-width': 1.3 } });
  carte.addLayer({ id: 'ancres', type: 'circle', source: 'filets', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 2.6, 'circle-color': ENCRE } });
  carte.addLayer({ id: 'noms', type: 'symbol', source: 'creatures', layout: {
    'text-field': ['get', 'nom'], 'text-font': ['Carte Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 5, 13, 9, 16],
    'text-variable-anchor': ['left', 'right', 'top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right'], 'text-radial-offset': 1.35, 'text-justify': 'auto', 'text-max-width': 8, 'text-line-height': 1, 'text-padding': 3,
    'symbol-sort-key': ['case', ['get', 'choisi'], 0, 1] },
    paint: { 'text-color': ENCRE, 'text-halo-color': PAPIER, 'text-halo-width': 1.8 } });
  carte.addLayer({ id: 'creatures', type: 'symbol', source: 'creatures', layout: {
    'icon-image': ['case', ['get', 'choisi'], ['concat', ['get', 'image'], '-choisi'], ['get', 'image']],
    'icon-size': taille, 'icon-allow-overlap': true, 'icon-padding': 0, 'symbol-sort-key': ['case', ['get', 'choisi'], 1, 0] } });
  // Le fond IGN détaillé remplace le fond dessiné quand on s'approche
  carte.setPaintProperty('mer', 'background-pattern', ['step', ['zoom'], 'mer', Z_IGN, 'terre']);
  pretes = true;
  dessiner();
  carte.on('zoom', dessiner);
  carte.on('mousemove', 'creatures', () => { carte.getCanvas().style.cursor = 'pointer'; });
  carte.on('mouseleave', 'creatures', () => { carte.getCanvas().style.cursor = ''; });
  carte.on('click', e => {
    const m = 4, f = carte.queryRenderedFeatures([[e.point.x - m, e.point.y - m], [e.point.x + m, e.point.y + m]], { layers: ['creatures', 'noms'] })[0];
    if (f) ouvrir(f.properties.id); else if (selection) fermer();
  });
  depuisAdresse();
  document.body.dataset.pret = '1';
});

}
demarrer();
