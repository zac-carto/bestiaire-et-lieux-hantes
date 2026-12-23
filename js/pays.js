/* Pays : une seule carte, un seul lien, un fichier de données par pays, chargé seulement quand on le choisit.
   France : js/donnees.js (construire_donnees.py). Les autres : pays/xx.js (construire_pays.py xx), avec leurs textes en français et en anglais.
   Pour ajouter un pays : une ligne dans LISTE, un dossier donnees/xx/, puis python construire_pays.py xx (voir LISEZMOI.md).
   Adresses : #tarasque (France), #pays-de (l'Allemagne), #de-loreley (une fiche d'Allemagne), #continent-europe (toutes les fiches d'Europe). */
const DONNEES = {};
const Pays = (() => {
  const CONTINENTS = [['europe', 'Europe'], ['afrique', 'Afrique'], ['asie', 'Asie'], ['nord', 'Amérique du Nord'], ['sud', 'Amérique du Sud'], ['oceanie', 'Océanie']];
  // vue : cadre du pays. dessin : sa silhouette, pour les boutons.
  const LISTE = {
    fr: { nom: 'France', continent: 'europe', fichier: 'js/donnees.js', langues: ['fr', 'en', 'es', 'de', 'br', 'zh'], creatures: 157, lieux: 60, vue: [[-5.4, 41.3], [9.7, 51.2]],
      dessin: 'M2.0 8.5L4.4 7.5L5.2 8.3L7.1 8.0L6.4 5.5L7.4 5.5L7.6 6.3L9.4 6.4L9.9 6.1L9.7 5.5L11.9 4.4L11.8 2.7L13.3 2.2L13.7 3.1L14.2 2.9L15.1 4.1L15.8 4.1L15.8 4.9L16.9 4.4L16.8 5.3L17.8 6.0L19.0 6.0L19.7 6.8L22.0 7.2L21.0 9.2L21.0 10.4L20.1 10.6L18.5 13.5L19.8 13.1L20.2 14.2L19.8 14.6L20.4 15.3L19.5 15.9L20.2 16.8L20.1 17.8L21.2 18.0L20.9 18.8L18.8 20.4L15.5 19.3L14.1 20.3L14.2 21.6L13.5 21.8L10.4 20.7L9.3 21.1L7.1 20.3L6.6 19.7L7.8 16.9L7.4 17.0L7.7 14.9L8.1 15.4L8.3 16.0L8.5 16.1L8.1 15.2L7.5 14.6L7.6 13.3L6.6 12.9L5.6 10.6L4.6 10.7L4.6 10.1L3.3 9.7L2.7 9.9L2.1 9.3L2.8 9.2L2.4 9.1L2.4 8.7L2.9 8.8z' },
    de: { nom: 'Allemagne', continent: 'europe', fichier: 'pays/de.js', langues: ['fr', 'en', 'de'], creatures: 108, lieux: 55, vue: [[5.7, 47.2], [15.2, 55.1]],
      dessin: 'M4.6 12.7L5.2 11.9L4.8 10.7L6.0 10.5L6.6 9.6L5.9 8.8L6.9 7.6L6.5 6.2L8.1 5.7L8.5 6.6L9.0 5.3L9.8 5.3L9.4 4.9L9.6 4.1L9.0 4.1L9.0 3.9L9.5 3.8L9.6 3.5L9.0 2.5L8.5 2.9L8.5 2.4L8.7 2.0L8.7 2.5L9.4 2.4L10.4 2.7L10.6 2.5L11.2 2.8L10.8 3.5L11.3 3.1L11.0 3.7L11.6 3.7L11.5 4.1L13.1 3.8L12.7 5.0L13.6 5.2L15.3 3.6L15.5 3.7L16.0 3.7L16.0 3.7L16.0 3.7L16.0 3.7L16.0 3.7L15.8 3.8L15.5 3.8L15.2 3.9L15.1 4.2L16.1 3.7L16.8 4.7L17.4 4.6L17.3 4.8L17.6 5.1L17.4 5.3L17.8 4.9L17.3 4.9L17.4 4.7L17.3 4.4L18.0 5.1L17.4 5.3L18.2 6.0L17.9 8.0L18.7 8.7L19.2 12.9L18.8 13.3L18.2 12.7L18.3 13.1L14.6 14.7L15.5 16.8L17.4 18.4L15.7 20.0L16.1 21.5L14.9 20.9L13.3 21.7L12.0 21.3L12.0 21.6L11.5 22.0L9.7 20.7L10.0 21.1L9.0 20.7L9.0 21.2L7.5 21.4L7.4 20.0L8.4 17.9L6.0 17.4L5.4 16.7L5.7 15.8L5.0 15.2L5.4 14.2z' },
  };
  // Les mers du monde : français, longitude, latitude, zoom à partir duquel on les nomme, puis anglais, espagnol, allemand, breton, chinois
  const MERS = [['Océan Atlantique', -32, 30, 0, 'Atlantic Ocean', 'Océano Atlántico', 'Atlantischer Ozean', 'Meurvor Atlantel', '大西洋'], ['Océan Atlantique', -5.6, 45.6, 3.6, 'Atlantic Ocean', 'Océano Atlántico', 'Atlantischer Ozean', 'Meurvor Atlantel', '大西洋'], ['Océan Atlantique', -15, -25, 0, 'Atlantic Ocean', 'Océano Atlántico', 'Atlantischer Ozean', 'Meurvor Atlantel', '大西洋'],
    ['Océan Pacifique', -140, 10, 0, 'Pacific Ocean', 'Océano Pacífico', 'Pazifischer Ozean', 'Meurvor Habask', '太平洋'], ['Océan Pacifique', 165, 20, 0, 'Pacific Ocean', 'Océano Pacífico', 'Pazifischer Ozean', 'Meurvor Habask', '太平洋'], ['Océan Indien', 78, -25, 0, 'Indian Ocean', 'Océano Índico', 'Indischer Ozean', 'Meurvor Indez', '印度洋'], ['Océan Arctique', 0, 82, 0, 'Arctic Ocean', 'Océano Ártico', 'Arktischer Ozean', 'Meurvor Arktik', '北冰洋'],
    ['Manche', -2.6, 49.95, 3.8, 'English Channel', 'Canal de la Mancha', 'Ärmelkanal', 'Mor Breizh', '英吉利海峡'], ['Mer Méditerranée', 5.6, 42.2, 3.6, 'Mediterranean Sea', 'Mar Mediterráneo', 'Mittelmeer', 'Mor Kreizdouar', '地中海'], ['Mer Méditerranée', 18, 34.5, 2.6, 'Mediterranean Sea', 'Mar Mediterráneo', 'Mittelmeer', 'Mor Kreizdouar', '地中海'], ['Mer du Nord', 3.2, 56, 3, 'North Sea', 'Mar del Norte', 'Nordsee', 'Mor an Hanternoz', '北海'], ['Mer du Nord', 6.6, 54.6, 5, 'North Sea', 'Mar del Norte', 'Nordsee', 'Mor an Hanternoz', '北海'],
    ['Mer Baltique', 18.8, 56.4, 3.4, 'Baltic Sea', 'Mar Báltico', 'Ostsee', 'Mor Baltel', '波罗的海'], ['Mer Baltique', 14.9, 54.95, 5, 'Baltic Sea', 'Mar Báltico', 'Ostsee', 'Mor Baltel', '波罗的海'], ['Mer Noire', 34.5, 43.3, 3, 'Black Sea', 'Mar Negro', 'Schwarzes Meer', 'Mor Du', '黑海'], ['Mer Caspienne', 50.6, 41.8, 3.4, 'Caspian Sea', 'Mar Caspio', 'Kaspisches Meer', 'Mor Kaspia', '里海'], ['Mer Rouge', 38, 20.5, 3.4, 'Red Sea', 'Mar Rojo', 'Rotes Meer', 'Mor Ruz', '红海'],
    ['Mer d’Arabie', 64, 15, 2.6, 'Arabian Sea', 'Mar Arábigo', 'Arabisches Meer', 'Mor Arabia', '阿拉伯海'], ['Golfe du Bengale', 88, 14, 2.8, 'Bay of Bengal', 'Golfo de Bengala', 'Golf von Bengalen', 'Pleg-mor Bengal', '孟加拉湾'], ['Mer de Chine méridionale', 114, 14, 2.8, 'South China Sea', 'Mar de China Meridional', 'Südchinesisches Meer', 'Mor Su China', '南海'], ['Mer du Japon', 135, 40, 3, 'Sea of Japan', 'Mar del Japón', 'Japanisches Meer', 'Mor Japan', '日本海'],
    ['Mer des Caraïbes', -75, 15, 2.8, 'Caribbean Sea', 'Mar Caribe', 'Karibisches Meer', 'Mor Karib', '加勒比海'], ['Golfe du Mexique', -90, 25, 3, 'Gulf of Mexico', 'Golfo de México', 'Golf von Mexiko', 'Pleg-mor Mec’hiko', '墨西哥湾'], ['Baie d’Hudson', -85, 59.5, 3, 'Hudson Bay', 'Bahía de Hudson', 'Hudson Bay', 'Bae Hudson', '哈得孙湾'], ['Mer de Corail', 155, -17, 3, 'Coral Sea', 'Mar del Coral', 'Korallenmeer', 'Mor ar C’houral', '珊瑚海'], ['Mer de Tasman', 160, -38, 3, 'Tasman Sea', 'Mar de Tasmania', 'Tasmansee', 'Mor Tasman', '塔斯曼海']];
  const RANG = { fr: 0, en: 4, es: 5, de: 6, br: 7, zh: 8 }, NOMS = { fr: 0, en: 1, es: 2, de: 3, br: 0, zh: 4 };
  const version = document.currentScript.src.split('?')[1] || '';
  const deAdresse = () => { const h = decodeURIComponent(location.hash.slice(1)), k = h.match(/^continent-(\w+)$/)?.[1]; if (DEDANS[k]) return k; const c = (h.match(/^pays-([a-z]{2})$/) || h.match(/^([a-z]{2})-/))?.[1]; return LISTE[c] ? c : h ? 'fr' : null; };
  // Le pays du visiteur, d'après le fuseau horaire de son appareil : rien n'est demandé, rien ne sort de chez lui.
  // Si ce pays n'a pas encore de légendes, on ouvre celui qui parle la langue du visiteur, sinon le plus proche.
  const OUTRE_MER = /^(Indian\/(Reunion|Mayotte|Kerguelen)|America\/(Martinique|Guadeloupe|Cayenne|Miquelon|Marigot|St_Barthelemy)|Pacific\/(Noumea|Tahiti|Marquesas|Gambier|Wallis))$/;
  function chezLui() {
    let z; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
    if (OUTRE_MER.test(z)) return 'fr';
    const g = Object.entries(MONDE.fuseaux).find(([, l]) => l.includes(z))?.[0].split(','); if (!g) return 'fr';
    if (LISTE[g[0]]) return g[0];
    const parle = (navigator.language || '').slice(0, 2); if (LISTE[parle]) return parle;
    const r = Math.PI / 180, loin = c => { const [[a, b], [d, e]] = LISTE[c].vue, x = (a + d) / 2, y = (b + e) / 2; return -(Math.sin(y * r) * Math.sin(g[2] * r) + Math.cos(y * r) * Math.cos(g[2] * r) * Math.cos((x - g[1]) * r)); };
    return Object.keys(LISTE).sort((a, b) => loin(a) - loin(b))[0];
  }
  /* Un continent se consulte comme un pays : les fiches de tous ses pays, réunies. L'onglet des régions y montre les pays.
     Il faut les données de chacun ; assembler() les réunit à la première ouverture. */
  const DEDANS = Object.fromEntries(CONTINENTS.map(([c]) => [c, Object.keys(LISTE).filter(p => LISTE[p].continent === c)]).filter(([, l]) => l.length));
  const membresDe = c => DEDANS[c] || [c], paysDe = id => { const c = id.slice(0, 2); return id[2] === '-' && LISTE[c] ? c : 'fr'; };
  const GLOBE = 'M12 2.5a9.5 9.5 0 1 0 .01 0zM2.5 12h19M12 2.5c-7 6-7 13 0 19M12 2.5c7 6 7 13 0 19';
  const DE = { europe: ['d’Europe', 'of Europe', 'Europas'], afrique: ['d’Afrique', 'of Africa', 'Afrikas'], asie: ['d’Asie', 'of Asia', 'Asiens'], nord: ['d’Amérique du Nord', 'of North America', 'Nordamerikas'], sud: ['d’Amérique du Sud', 'of South America', 'Südamerikas'], oceanie: ['d’Océanie', 'of Oceania', 'Ozeaniens'] };
  const MOTS = [
    ['Départements', 'Pays', 'Countries', 'Länder'], ['Département', 'Pays', 'Country', 'Land'], ['Tous les départements', 'Tous les pays', 'All countries', 'Alle Länder'], ['Choisissez un département', 'Choisissez un pays', 'Choose a country', 'Wählen Sie ein Land'],
    ['Aucun département ne correspond.', 'Aucun pays ne correspond.', 'No country matches.', 'Kein passendes Land.'], ['Département, créature, lieu', 'Pays, créature, lieu', 'Country, creature, place', 'Land, Wesen, Ort'],
    ['Nombre de légendes par département : créatures (régionales comprises) et lieux', 'Nombre de légendes par pays : créatures et lieux', 'Number of legends per country: creatures and places', 'Zahl der Sagen je Land: Wesen und Orte'],
    ['« Départements » : choisissez le vôtre, la nuit tombe sur les autres.', '« Pays » : choisissez-en un, la nuit tombe sur les autres.', '“Countries”: pick one, and night falls on the others.', '„Länder“: Wählen Sie eines, über die anderen fällt die Nacht.'],
    ['Créature régionale : la zone éclairée montre les départements où on la raconte', 'Créature régionale : la zone éclairée montre les régions où on la raconte', 'Regional creature: the lit area shows the regions where it is told', 'Regionales Wesen: Das beleuchtete Gebiet zeigt, wo man von ihm erzählt'],
    ['Voir tout le pays', 'Voir tout le continent', 'See the whole continent', 'Ganzen Kontinent zeigen'],
    ['moins de 100', 'moins de 100', 'under 100', 'unter 100'], ['100 à 199', '100 à 199', '100 to 199', '100 bis 199'], ['200 et plus', '200 et plus', '200 and more', '200 und mehr'],
  ];
  function ficheContinent(c) {
    const l = DEDANS[c].map(p => LISTE[p]), v = l.map(p => p.vue);
    return { nom: CONTINENTS.find(x => x[0] === c)[1], continent: c, dessin: GLOBE, langues: l[0].langues.filter(x => l.every(p => p.langues.includes(x))), creatures: l.reduce((s, p) => s + p.creatures, 0), lieux: l.reduce((s, p) => s + p.lieux, 0),
      vue: [[Math.min(...v.map(b => b[0][0])), Math.min(...v.map(b => b[0][1]))], [Math.max(...v.map(b => b[1][0])), Math.max(...v.map(b => b[1][1]))]] };
  }
  const FICHES = { ...LISTE, ...Object.fromEntries(Object.keys(DEDANS).map(c => [c, ficheContinent(c)])) };
  function assembler(c) {
    const l = DEDANS[c], tous = l.map(p => [p, DONNEES[p]]), joindre = f => ({ type: 'FeatureCollection', features: tous.flatMap(([p, d]) => f(p, d) || []) }), fond = n => joindre((p, d) => d.fonds[n]?.features);
    const mots = {}, ui = {};
    ['fr', 'en', 'de'].forEach((lg, i) => {
      mots[lg] = Object.assign({}, ...tous.map(([, d]) => d.mots?.[lg])); ui[lg] = Object.assign({}, ...tous.map(([, d]) => d.ui?.[lg]));
      const nom = [['Bestiaire', 'et lieux hantés'], ['Bestiary', 'and haunted places'], ['Bestiarium', 'und Spukorte']][i], de = DE[c][i];
      ui[lg]['titre-seuil'] = `${nom[0]} <small>${nom[1]}<br>${de}</small>`; ui[lg]['titre-carte'] = `${nom[0]} <small>${nom[1]} <span>${de}</span></small>`;
      for (const m of MOTS) ui[lg][m[0]] = m[i + 1];
    });
    return {
      creatures: joindre((p, d) => d.creatures.features.map(f => ({ ...f, properties: { ...f.properties, zone: f.properties.zone && p + ':' + f.properties.zone } }))),
      icones: Object.assign({}, ...tous.map(([, d]) => d.icones)), cris: Object.assign({}, ...tous.map(([, d]) => d.cris)), cadrages: Object.assign({}, ...tous.map(([, d]) => d.cadrages)),
      planches: tous.map(([, d]) => d.planche), mots, ui, classes: [[0, '#171d1d', 'aucune'], [1, '#6b3825', 'moins de 100'], [100, '#a5482a', '100 à 199'], [200, '#e2602c', '200 et plus']],
      fonds: {
        ...Object.fromEntries(['raccord', 'lacs', 'frontieres', 'cours_eau_ne', 'cours_eau_etiquettes'].map(n => [n, fond(n)])),
        pays: joindre((p, d) => d.fonds.pays.features.map(f => ({ ...f, properties: { iso: p } }))),
        departements: joindre((p, d) => [{ type: 'Feature', properties: { code: p, nom: LISTE[p].nom, x: MONDE.pays[p][5], y: MONDE.pays[p][6] }, geometry: { type: 'MultiPolygon', coordinates: d.fonds.pays.features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) } }]),
        zones: joindre((p, d) => d.fonds.zones.features.map(f => ({ ...f, properties: { ...f.properties, zone: p + ':' + f.properties.zone } }))),
      },
    };
  }
  let courant = deAdresse() || chezLui();
  for (const p of membresDe(courant)) document.write(`<script src="${LISTE[p].fichier}?${version}"><\/script>`); // au départ, seulement les données demandées
  const charger = c => DEDANS[c] ? Promise.all(DEDANS[c].map(charger)) : DONNEES[c] ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = `${LISTE[c].fichier}?${version}`; s.onload = ok; s.onerror = ko; document.head.append(s); });
  return {
    LISTE, CONTINENTS, charger, deAdresse,
    code: () => courant, fiche: () => FICHES[courant], donnees: () => DONNEES[courant] ??= assembler(courant),
    CONT: DEDANS, FICHES, paysDe, membres: () => membresDe(courant), continent: () => !!DEDANS[courant], a: iso => membresDe(courant).includes(iso),
    fixer(c) { courant = c; },
    ui: (langue, cle) => DONNEES[courant]?.ui?.[langue]?.[cle], // les mots propres au pays (« Länder »...)
    mers: langue => MERS.map(m => ({ nom: m[RANG[langue]] || m[0], x: m[1], y: m[2], z: m[3] })),
    nom: (iso, langue) => MONDE.pays[iso]?.[NOMS[langue]] || '',
    adresse: () => courant === 'fr' ? '' : (DEDANS[courant] ? '#continent-' : '#pays-') + courant,
  };
})();
