/* Pays : une seule carte, un seul lien, un fichier de données par pays, chargé seulement quand on le choisit.
   France : js/donnees.js (construire_donnees.py). Les autres : pays/xx.js (construire_pays.py xx), avec leurs textes en français et en anglais.
   Pour ajouter un pays : une ligne dans LISTE, un dossier donnees/xx/, puis python construire_pays.py xx (voir LISEZMOI.md).
   Adresses : #tarasque (France), #pays-de (l'Allemagne), #de-loreley (une fiche d'Allemagne), #continent-europe (toutes les fiches d'Europe). */
const DONNEES = {}, LANGUES = {};
// Les langues du site. Le français, l'anglais et parfois l'allemand partout ; les autres seulement dans leur pays (champ « langues » de LISTE).
const NOMS_LANGUES = { fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch', br: 'Brezhoneg', zh: '中文', it: 'Italiano', pt: 'Português', nl: 'Nederlands', ca: 'Català', sv: 'Svenska', no: 'Norsk', da: 'Dansk', fi: 'Suomi', is: 'Íslenska' };
// Première visite : la langue du navigateur, si on l'a ; sinon l'anglais. Ensuite, celle que le visiteur a choisie.
const LANGUE_DEPART = (() => { try { const l = localStorage.getItem('langue'); if (NOMS_LANGUES[l]) return l; } catch {} return (navigator.languages || [navigator.language || 'fr']).map(x => x.slice(0, 2).replace(/^n[bn]$/, 'no')).find(x => NOMS_LANGUES[x]) || 'en'; })();
const Pays = (() => {
  const CONTINENTS = [['europe', 'Europe'], ['afrique', 'Afrique'], ['asie', 'Asie'], ['nord', 'Amérique du Nord'], ['sud', 'Amérique du Sud'], ['oceanie', 'Océanie'], ['mers', 'Eaux internationales']];
  // vue : cadre du pays. dessin : sa silhouette, pour les boutons. ailleurs : titre du volet de ses territoires lointains (OUTRE_MER).
  const LISTE = {
    fr: { nom: 'France', continent: 'europe', fichier: 'js/donnees.js', langues: ['fr', 'en', 'es', 'de', 'br', 'zh'], ailleurs: 'Outre-mer', creatures: 176, lieux: 69, vue: [[-5.4, 41.3], [9.7, 51.2]],
      dessin: 'M2.0 8.5L4.4 7.5L5.2 8.3L7.1 8.0L6.4 5.5L7.4 5.5L7.6 6.3L9.4 6.4L9.9 6.1L9.7 5.5L11.9 4.4L11.8 2.7L13.3 2.2L13.7 3.1L14.2 2.9L15.1 4.1L15.8 4.1L15.8 4.9L16.9 4.4L16.8 5.3L17.8 6.0L19.0 6.0L19.7 6.8L22.0 7.2L21.0 9.2L21.0 10.4L20.1 10.6L18.5 13.5L19.8 13.1L20.2 14.2L19.8 14.6L20.4 15.3L19.5 15.9L20.2 16.8L20.1 17.8L21.2 18.0L20.9 18.8L18.8 20.4L15.5 19.3L14.1 20.3L14.2 21.6L13.5 21.8L10.4 20.7L9.3 21.1L7.1 20.3L6.6 19.7L7.8 16.9L7.4 17.0L7.7 14.9L8.1 15.4L8.3 16.0L8.5 16.1L8.1 15.2L7.5 14.6L7.6 13.3L6.6 12.9L5.6 10.6L4.6 10.7L4.6 10.1L3.3 9.7L2.7 9.9L2.1 9.3L2.8 9.2L2.4 9.1L2.4 8.7L2.9 8.8z' },
    de: { nom: 'Allemagne', continent: 'europe', fichier: 'pays/de.js', langues: ['fr', 'en', 'de'], creatures: 108, lieux: 55, vue: [[5.7, 47.2], [15.2, 55.1]],
      dessin: 'M4.6 12.7L5.2 11.9L4.8 10.7L6.0 10.5L6.6 9.6L5.9 8.8L6.9 7.6L6.5 6.2L8.1 5.7L8.5 6.6L9.0 5.3L9.8 5.3L9.4 4.9L9.6 4.1L9.0 4.1L9.0 3.9L9.5 3.8L9.6 3.5L9.0 2.5L8.5 2.9L8.5 2.4L8.7 2.0L8.7 2.5L9.4 2.4L10.4 2.7L10.6 2.5L11.2 2.8L10.8 3.5L11.3 3.1L11.0 3.7L11.6 3.7L11.5 4.1L13.1 3.8L12.7 5.0L13.6 5.2L15.3 3.6L15.5 3.7L16.0 3.7L16.0 3.7L16.0 3.7L16.0 3.7L16.0 3.7L15.8 3.8L15.5 3.8L15.2 3.9L15.1 4.2L16.1 3.7L16.8 4.7L17.4 4.6L17.3 4.8L17.6 5.1L17.4 5.3L17.8 4.9L17.3 4.9L17.4 4.7L17.3 4.4L18.0 5.1L17.4 5.3L18.2 6.0L17.9 8.0L18.7 8.7L19.2 12.9L18.8 13.3L18.2 12.7L18.3 13.1L14.6 14.7L15.5 16.8L17.4 18.4L15.7 20.0L16.1 21.5L14.9 20.9L13.3 21.7L12.0 21.3L12.0 21.6L11.5 22.0L9.7 20.7L10.0 21.1L9.0 20.7L9.0 21.2L7.5 21.4L7.4 20.0L8.4 17.9L6.0 17.4L5.4 16.7L5.7 15.8L5.0 15.2L5.4 14.2z' },
    gb: { nom: 'Royaume-Uni', continent: 'europe', fichier: 'pays/gb.js', langues: ['fr', 'en'], ailleurs: 'Îles et territoires d’outre-mer', creatures: 129, lieux: 56, vue: [[-8.621, 49.91], [1.771, 60.848]],
      dessin: 'M7.1 6.5L7.8 5.9L7.2 4.1L8.2 4.1L7.7 3.5L7.8 3.1L8.4 3.2L8.3 2.1L9.0 2.6L11.0 2.1L9.6 4.0L9.1 3.9L9.6 4.2L9.9 4.1L9.7 4.5L9.3 4.5L9.1 4.8L12.3 4.5L12.6 5.0L11.6 7.2L10.5 7.7L11.1 7.5L11.4 8.1L9.9 8.4L11.5 8.5L12.8 9.6L13.4 11.8L14.9 13.0L14.7 13.2L15.2 14.1L15.2 14.1L15.2 14.2L14.6 13.9L14.1 13.9L14.0 13.9L15.3 14.6L15.0 15.7L16.3 15.6L17.2 16.1L17.1 17.5L15.5 18.9L16.9 19.0L16.3 20.0L13.9 20.4L13.0 20.0L11.7 20.8L10.4 20.5L10.1 21.5L9.4 21.0L8.1 22.0L7.4 21.8L9.3 19.4L10.9 19.4L11.8 18.2L10.6 19.0L9.3 18.6L9.2 18.1L8.4 18.6L8.5 18.1L8.3 18.3L8.0 18.3L9.7 16.5L9.5 15.7L8.6 16.0L9.4 15.0L10.9 15.0L10.9 14.5L11.1 14.9L11.4 14.7L10.8 14.3L11.2 12.7L10.8 13.1L10.1 12.1L10.9 11.0L9.6 11.5L9.1 11.2L9.1 11.7L8.5 11.3L8.4 11.7L8.1 10.9L8.8 9.8L8.5 8.8L9.0 8.8L8.5 8.6L8.6 8.1L7.9 8.9L8.4 7.9L7.7 8.6L7.9 9.1L7.3 10.3L7.6 7.8L8.3 6.9L7.4 7.4L7.0 7.1L7.6 6.9L6.7 6.9L7.2 6.8L7.4 6.5z' },
    ie: { nom: 'Irlande', continent: 'europe', fichier: 'pays/ie.js', langues: ['fr', 'en'], creatures: 34, lieux: 15, vue: [[-10.478, 51.446], [-5.994, 55.386]],
      dessin: 'M5.2 18.5L6.5 17.8L6.8 18.1L7.5 18.1L6.8 17.3L7.8 17.0L7.7 16.5L8.9 16.4L10.4 16.0L9.9 15.5L8.8 16.4L7.9 16.0L6.9 16.5L8.2 15.6L8.9 13.6L10.0 13.2L7.8 13.1L8.0 12.4L7.3 12.8L7.3 12.2L6.1 12.2L6.6 11.9L6.1 11.5L7.6 11.3L6.9 11.1L6.9 10.5L8.0 10.3L8.0 9.8L6.8 9.9L7.3 9.7L7.2 8.7L6.8 8.8L6.6 8.1L6.3 8.8L6.3 8.0L6.7 7.7L6.9 8.2L7.3 7.5L8.9 7.7L9.3 8.5L9.5 7.8L11.2 8.2L10.7 7.4L12.1 6.7L12.3 5.9L11.3 6.3L11.4 5.9L10.3 5.7L11.7 4.9L11.3 4.0L11.9 3.2L12.8 2.9L13.1 3.3L13.3 2.7L13.3 3.0L13.6 3.5L13.4 2.9L13.8 2.6L14.1 3.4L13.7 4.3L14.4 3.7L14.2 2.5L15.0 2.5L14.5 2.0L15.9 2.7L14.6 3.9L14.1 5.4L12.9 5.6L13.6 6.1L12.2 6.9L13.1 8.2L14.7 8.7L15.7 7.1L16.9 9.0L17.7 8.7L18.4 9.2L17.6 9.6L18.5 11.5L18.2 12.0L18.6 12.5L18.1 12.6L18.8 14.5L17.7 17.6L17.3 17.5L17.7 18.3L16.4 18.0L15.9 18.7L16.0 18.4L15.7 17.9L15.7 18.6L13.9 18.8L14.0 19.3L13.2 19.4L12.7 20.2L11.4 19.9L11.8 20.4L11.0 20.7L11.1 21.2L7.3 22.0L8.0 21.2L7.1 21.5L8.4 20.7L6.2 21.3L7.9 19.9L6.3 20.6L5.5 19.9L7.4 18.6z' },
    se: { nom: 'Suède', continent: 'europe', fichier: 'pays/se.js', langues: ['fr', 'en', 'sv'], creatures: 32, lieux: 18, vue: [[11.108, 55.343], [24.163, 69.036]],
      dessin: 'M7.8 18.4L7.6 17.5L8.0 17.6L8.8 14.3L8.3 13.8L8.3 11.1L9.7 10.2L9.3 9.6L9.9 7.1L10.6 6.9L11.4 4.0L12.2 3.9L12.5 2.9L13.6 3.3L14.0 2.0L16.0 4.0L16.4 7.6L14.8 7.8L15.1 8.0L14.3 9.2L14.6 9.8L14.0 10.8L12.4 12.3L12.2 12.2L12.1 12.0L12.0 12.0L11.7 15.2L13.0 16.5L12.2 17.7L12.0 17.3L11.0 18.0L11.5 18.1L10.8 21.1L10.1 21.0L9.7 21.9L8.8 22.0L8.9 20.6z' },
    no: { nom: 'Norvège', continent: 'europe', fichier: 'pays/no.js', langues: ['fr', 'en', 'no'], ailleurs: 'Îles lointaines', creatures: 27, lieux: 18, vue: [[4.645, 57.995], [31.077, 71.165]],
      dessin: 'M3.6 17.7L4.2 17.6L3.7 17.4L3.9 17.0L4.3 17.2L4.8 17.0L4.6 17.1L4.3 17.0L4.0 17.0L3.8 17.0L3.7 16.6L4.6 16.8L4.8 16.2L4.9 16.7L5.0 16.7L5.1 16.7L5.2 16.5L4.5 16.1L5.7 15.9L4.9 15.6L5.9 16.0L5.5 15.5L6.0 15.7L6.0 14.9L6.7 14.6L6.8 15.0L7.0 15.1L7.8 14.4L7.8 13.9L7.1 14.7L6.6 14.5L8.3 12.7L7.7 12.8L8.3 12.6L8.5 12.4L8.8 12.1L8.3 12.2L8.9 11.2L8.6 10.9L9.3 10.8L9.5 10.5L8.8 10.7L9.2 9.5L10.5 9.1L9.6 9.0L10.1 8.7L10.0 8.7L9.9 8.6L10.1 8.5L10.0 8.6L10.4 8.6L10.5 9.0L10.5 8.9L10.5 8.1L9.9 8.0L10.6 7.9L10.3 7.7L10.7 7.3L10.7 7.7L10.9 7.9L11.0 8.1L10.9 7.1L11.6 7.4L11.9 7.1L11.0 6.9L11.8 6.6L12.1 5.2L12.6 5.5L12.3 5.2L12.5 5.0L12.8 5.5L12.9 5.6L12.6 4.9L13.1 4.5L13.0 5.3L13.5 4.2L13.2 5.5L14.1 4.1L14.6 4.7L14.3 3.6L15.4 4.3L16.3 2.3L17.1 2.5L16.5 3.2L16.7 3.3L16.5 3.7L16.5 4.0L17.5 2.4L17.4 3.5L17.8 3.3L18.2 2.0L18.7 2.3L18.2 3.0L18.6 2.8L18.4 4.0L18.9 2.5L20.3 3.3L19.8 4.0L19.2 3.9L18.8 3.8L18.8 3.8L19.5 4.2L19.3 4.8L19.9 4.4L20.3 4.8L19.1 5.9L19.1 4.8L18.2 4.0L17.1 4.8L16.4 6.8L14.8 6.5L14.1 5.5L13.3 6.0L13.3 7.1L12.3 6.7L11.9 7.8L11.2 7.9L10.4 10.6L9.8 10.8L9.2 13.2L9.5 13.8L8.6 14.1L8.2 15.1L8.7 17.7L7.9 20.9L7.3 19.6L7.1 20.7L6.6 20.6L5.7 21.8L4.7 21.9L4.0 21.1L4.7 20.7L4.2 20.7L4.7 20.1L4.0 20.4L3.8 20.1L5.0 18.9L4.2 19.5L3.8 19.0L4.2 18.6L3.8 18.8L3.6 18.5L4.0 18.7L3.7 18.1L4.6 18.2L4.7 18.0L5.0 18.4L5.4 17.9L5.3 17.6L4.9 18.1L4.8 17.7L3.8 18.1L4.1 17.7z' },
    dk: { nom: 'Danemark', continent: 'europe', fichier: 'pays/dk.js', langues: ['fr', 'en', 'da'], ailleurs: 'Îles Féroé et Groenland', creatures: 23, lieux: 8, vue: [[8.094, 54.569], [15.151, 57.751]],
      dessin: 'M6.9 15.4L6.7 14.1L7.0 15.3L7.7 14.7L7.2 13.5L6.7 13.9L6.7 10.3L7.1 9.2L7.4 10.3L8.4 10.1L8.8 10.8L8.8 9.8L10.2 8.5L10.7 9.2L10.2 10.2L10.6 9.6L11.2 10.5L11.2 9.3L10.6 9.4L10.9 9.0L10.8 7.7L13.5 6.8L13.0 6.5L10.9 7.2L10.4 6.8L8.8 7.6L8.2 9.3L7.8 9.4L8.5 9.4L8.4 10.0L7.2 8.8L7.1 9.1L7.3 8.3L7.9 7.2L8.6 6.4L11.6 6.1L13.6 3.1L16.1 2.0L15.4 3.3L15.8 5.6L15.1 7.2L13.8 6.6L13.5 6.8L15.0 7.4L15.1 9.2L14.3 9.2L13.0 9.7L15.0 9.3L15.1 9.9L14.6 10.3L14.5 10.9L15.0 10.0L17.4 11.1L16.6 13.0L16.1 12.5L15.7 13.4L15.1 12.7L15.6 12.6L15.4 12.0L14.7 12.8L14.5 15.2L13.3 15.1L13.9 15.3L13.8 16.1L12.1 16.0L13.2 16.6L11.9 17.5L12.5 17.5L12.7 19.1L11.6 20.5L12.8 20.7L12.8 21.8L12.3 21.1L11.2 22.0L8.7 21.4L8.8 19.8L8.0 20.0L8.1 19.4L8.8 19.8L8.6 17.9L7.5 16.9L7.4 17.6L6.6 17.1z' },
    fi: { nom: 'Finlande', continent: 'europe', fichier: 'pays/fi.js', langues: ['fr', 'en', 'fi'], ailleurs: 'Archipel d’Åland', creatures: 14, lieux: 17, vue: [[20.623, 59.811], [31.57, 70.075]],
      dessin: 'M8.1 18.4L8.3 16.2L8.9 16.1L10.7 13.2L11.5 12.9L11.4 11.9L10.0 10.4L10.0 6.8L7.5 4.4L8.4 3.9L9.0 5.2L10.2 4.9L11.0 5.5L11.8 4.5L11.9 2.9L13.4 2.0L14.6 3.4L13.9 5.6L15.2 7.4L14.4 9.0L15.3 11.5L14.9 13.0L15.6 14.3L15.2 15.2L16.5 16.7L13.3 20.9L12.4 21.0L12.5 20.6L11.9 21.3L9.5 22.0L9.5 21.1L9.1 21.4L8.2 20.7z' },
    is: { nom: 'Islande', continent: 'europe', fichier: 'pays/is.js', langues: ['fr', 'en', 'is'], creatures: 20, lieux: 7, vue: [[-24.54, 63.397], [-13.503, 66.564]],
      dessin: 'M3.8 12.9L3.3 13.2L2.9 12.5L4.5 12.0L4.6 12.4L5.3 11.7L5.2 11.9L5.6 12.1L6.9 11.9L7.1 11.4L5.6 11.3L7.1 10.1L6.4 9.8L6.1 10.2L6.4 9.5L5.7 9.9L5.2 9.3L5.3 9.9L4.9 9.4L3.2 10.3L2.0 9.9L2.4 9.3L3.1 9.8L3.3 9.7L2.8 8.6L3.8 9.4L4.3 9.1L3.8 8.9L4.3 8.8L4.4 8.6L3.2 8.2L4.4 8.4L3.3 7.6L4.1 7.7L3.6 7.2L4.0 7.2L4.0 6.8L5.1 8.1L5.4 7.4L5.4 8.4L5.7 7.8L5.8 8.4L5.9 7.2L4.8 6.6L5.9 6.5L4.5 6.2L4.9 5.6L5.8 5.6L7.2 7.6L7.4 7.2L7.8 7.6L7.3 7.9L7.9 8.0L7.8 8.8L7.0 8.7L7.8 9.4L7.6 10.1L8.0 10.2L8.3 11.3L8.6 9.4L9.0 9.1L9.4 9.9L9.7 9.2L9.5 7.3L10.1 7.1L11.2 8.9L11.2 7.4L12.4 6.8L13.7 9.3L13.3 6.9L14.0 7.0L14.7 8.1L15.4 6.7L15.8 7.2L16.7 7.0L16.5 5.5L17.2 5.3L18.6 7.0L19.4 6.0L20.1 6.0L19.0 7.2L20.0 7.7L19.5 8.7L20.5 8.6L20.1 9.9L20.7 9.2L21.8 9.8L21.1 10.8L21.9 10.9L21.0 11.2L21.8 11.2L22.0 11.8L20.7 11.9L21.6 12.4L21.0 12.3L21.5 12.7L21.0 13.3L20.5 13.3L20.3 13.0L20.2 12.9L20.6 13.5L20.0 13.8L20.5 13.7L20.1 14.6L19.4 15.2L18.9 15.2L18.9 15.0L18.7 15.0L18.6 14.7L18.5 14.7L18.4 14.6L18.6 15.1L16.1 17.1L15.7 16.6L15.7 17.1L14.4 17.2L13.9 18.2L12.5 18.7L9.9 18.1L9.2 17.4L9.7 17.4L9.5 16.9L9.2 17.4L9.0 16.8L8.7 17.2L8.1 16.8L8.3 16.5L5.3 17.0L5.4 15.9L5.7 16.3L6.5 16.1L7.0 14.9L7.6 14.7L6.4 15.0L7.5 13.5L6.3 14.3L5.9 12.8z' },
    be: { nom: 'Belgique', continent: 'europe', fichier: 'pays/be.js', langues: ['fr', 'en'], creatures: 16, lieux: 10, vue: [[2.522, 49.495], [6.375, 51.496]],
      dessin: 'M2.0 7.2L6.3 4.8L6.7 6.0L7.6 5.5L9.3 6.2L10.8 4.9L11.2 5.7L11.0 4.9L11.8 5.0L11.6 4.3L12.3 4.0L12.9 4.5L13.6 3.8L13.6 4.5L14.4 4.7L15.2 4.1L16.0 5.8L17.4 5.6L17.8 6.2L19.2 6.7L18.1 9.3L21.3 11.1L20.9 11.9L21.8 12.2L22.0 13.6L20.9 14.3L20.7 15.1L19.9 14.8L18.6 17.0L19.5 19.0L19.2 19.6L17.2 20.1L16.2 18.6L14.1 17.8L13.9 14.8L13.0 16.2L11.9 16.7L10.4 16.3L10.7 14.0L9.7 13.3L8.1 13.7L7.6 12.2L5.9 11.8L5.2 9.8L3.4 10.2L2.3 9.2z' },
    nl: { nom: 'Pays-Bas', continent: 'europe', fichier: 'pays/nl.js', langues: ['fr', 'en', 'nl'], ailleurs: 'Antilles néerlandaises', creatures: 19, lieux: 12, vue: [[3.349, 50.748], [7.199, 53.558]],
      dessin: 'M3.5 16.2L5.3 15.8L6.5 17.0L7.3 17.0L6.0 15.9L6.9 15.9L6.8 15.2L5.4 14.3L6.4 14.1L6.1 13.0L8.3 10.4L9.4 5.7L10.0 6.2L10.9 5.8L13.2 3.2L15.0 2.4L18.8 2.1L20.5 3.6L19.8 8.1L18.4 8.2L18.1 8.9L18.3 9.5L19.5 9.6L19.8 10.2L19.7 11.2L18.1 12.5L18.7 13.2L16.6 14.2L15.6 13.7L15.8 14.1L14.8 14.3L16.0 16.9L15.3 18.7L15.7 19.1L14.4 19.9L15.4 20.9L15.0 22.0L13.7 22.0L13.4 21.4L14.3 19.1L12.8 18.1L11.5 18.3L10.7 16.7L10.1 17.4L9.5 17.2L9.5 16.6L8.9 17.2L8.2 16.8L7.6 17.6L6.0 16.9L5.2 17.4z' },
    ch: { nom: 'Suisse', continent: 'europe', fichier: 'pays/ch.js', langues: ['fr', 'en'], creatures: 18, lieux: 8, vue: [[5.955, 45.821], [10.467, 47.801]],
      dessin: 'M2.0 16.0L2.6 15.7L2.7 13.5L4.1 12.4L4.2 11.2L6.8 8.7L6.0 8.5L6.5 7.6L7.7 8.1L9.5 6.9L13.6 7.0L13.8 6.5L12.8 6.5L13.5 5.6L14.2 6.3L16.3 6.4L17.9 7.3L18.4 8.2L17.6 10.4L19.3 10.7L19.4 11.3L20.4 11.8L21.6 10.9L22.0 11.2L21.6 13.0L21.9 13.8L20.8 13.2L20.1 13.9L20.5 15.8L19.6 14.9L17.9 15.4L17.4 14.1L16.7 14.2L16.5 15.8L15.5 17.0L15.5 18.4L14.5 17.4L14.7 16.7L13.0 15.8L13.0 14.4L11.5 15.5L11.6 16.5L10.3 17.8L9.0 17.4L6.9 18.0L5.6 16.4L5.7 14.6L4.9 14.4L3.4 14.9L3.4 15.7L2.8 16.3L2.0 16.4z' },
    es: { nom: 'Espagne', continent: 'europe', fichier: 'pays/es.js', langues: ['fr', 'en', 'es'], ailleurs: 'Canaries, Ceuta et Melilla', creatures: 49, lieux: 26, vue: [[-9.292, 36.006], [4.337, 43.793]],
      dessin: 'M3.6 4.6L4.5 3.9L5.6 4.6L7.5 4.2L9.6 4.8L13.9 4.8L15.8 6.2L17.9 6.0L18.9 6.3L19.0 6.9L22.0 7.1L21.4 8.4L17.9 10.3L16.2 13.0L17.1 14.6L15.9 15.4L15.6 16.9L14.1 17.4L13.4 18.6L9.8 18.7L7.8 20.1L6.6 18.8L6.9 18.2L6.6 18.5L5.9 17.5L5.0 17.7L4.8 16.9L5.7 15.7L5.1 15.2L5.7 14.0L4.8 12.7L5.6 12.7L5.7 9.9L6.9 8.7L6.3 7.9L3.8 8.2L3.7 7.5L2.7 8.0L2.9 6.3L2.4 6.7L2.6 6.0L2.0 5.5z' },
    pt: { nom: 'Portugal', continent: 'europe', fichier: 'pays/pt.js', langues: ['fr', 'en', 'pt'], ailleurs: 'Açores et Madère', creatures: 22, lieux: 17, vue: [[-9.497, 36.966], [-6.206, 42.154]],
      dessin: 'M8.9 10.3L9.3 8.0L9.9 7.6L9.6 7.2L9.3 8.0L9.6 6.0L9.1 3.9L9.5 3.7L8.9 3.6L9.3 2.7L10.9 2.0L11.0 3.4L15.8 2.8L15.9 4.0L16.9 4.3L14.7 6.5L15.2 9.1L14.4 9.8L14.8 11.1L14.4 11.7L12.9 11.8L14.6 14.1L13.5 16.5L14.2 17.5L14.7 17.4L13.0 19.8L13.3 21.3L12.1 22.0L9.8 21.5L8.6 21.9L9.3 19.2L8.7 16.4L9.2 16.6L9.7 16.6L9.3 16.0L7.9 16.6L7.8 15.7L8.3 15.7L8.7 15.2L8.5 14.7L9.3 14.0L8.8 14.2L8.3 15.0L8.2 15.5L7.2 15.5L7.1 15.1L7.4 12.9L8.0 12.8z' },
    it: { nom: 'Italie', continent: 'europe', fichier: 'pays/it.js', langues: ['fr', 'en', 'it'], creatures: 53, lieux: 29, vue: [[6.603, 35.489], [18.517, 47.085]],
      dessin: 'M4.1 9.1L2.9 8.2L3.1 7.2L2.4 6.6L3.3 5.9L2.8 4.9L4.4 4.7L5.3 3.5L6.3 4.9L6.7 3.4L8.0 4.0L8.6 2.5L9.5 2.7L11.4 2.0L11.8 2.9L13.8 3.3L13.3 3.9L14.1 5.4L12.9 5.1L11.5 5.8L11.7 8.6L13.7 10.0L14.4 12.2L15.5 13.3L17.7 13.6L17.5 14.6L20.7 16.3L21.6 17.4L21.4 18.1L20.5 17.1L19.1 16.7L18.3 18.2L19.4 18.9L19.4 19.9L18.5 20.2L17.7 21.9L17.0 22.0L17.3 20.5L17.9 20.0L16.9 17.5L16.3 17.6L15.6 16.3L14.9 16.5L15.1 16.2L14.4 16.0L13.9 15.1L12.8 15.1L10.6 12.9L9.7 12.6L8.7 11.4L8.0 9.0L5.9 8.1L4.6 9.4L3.9 9.5z' },
    li: { nom: 'Liechtenstein', continent: 'europe', fichier: 'pays/li.js', langues: ['fr', 'en', 'de'], creatures: 3, lieux: 4, vue: [[9.472, 47.048], [9.636, 47.271]],
      dessin: 'M7.0 20.8L9.5 18.7L9.9 17.7L9.4 14.5L7.8 10.0L10.6 2.0L12.8 4.6L11.9 6.2L12.9 6.6L13.9 7.9L12.7 11.0L13.6 11.0L14.6 11.7L15.2 12.9L16.1 12.7L16.4 13.2L16.3 14.4L17.0 14.8L16.1 16.4L16.9 17.3L16.9 18.9L15.5 19.2L15.3 20.9L12.3 22.0L11.1 20.5L8.2 21.3L7.8 21.9z' },
    ad: { nom: 'Andorre', continent: 'europe', fichier: 'pays/ad.js', langues: ['fr', 'en', 'ca'], creatures: 5, lieux: 2, vue: [[1.408, 42.429], [1.787, 42.656]],
      dessin: 'M2.0 16.0L5.2 14.3L4.3 12.2L3.6 11.9L2.3 12.5L2.9 10.9L4.0 10.2L3.0 8.8L3.8 7.6L4.6 7.7L5.7 6.9L5.2 5.7L5.8 4.2L7.9 4.6L9.5 3.9L10.8 4.4L12.2 6.0L14.1 5.7L15.5 6.5L16.6 6.1L19.3 6.8L18.8 8.7L21.7 9.1L22.0 9.7L19.5 11.0L19.2 13.0L18.6 13.8L18.8 14.7L18.0 15.6L15.5 15.5L15.2 17.3L13.8 17.7L12.0 17.4L11.2 18.6L10.1 18.0L9.6 19.9L7.5 20.1L4.4 19.5L3.8 19.0L3.8 16.8z' },
    mc: { nom: 'Monaco', continent: 'europe', fichier: 'pays/mc.js', langues: ['fr', 'en'], creatures: 4, lieux: 1, vue: [[7.409, 43.725], [7.44, 43.752]],
      dessin: 'M3.8 18.5L4.6 17.3L5.9 16.9L5.7 14.7L10.8 9.7L12.0 10.1L12.8 9.4L13.9 7.9L15.3 4.1L18.1 3.4L19.0 2.5L18.6 2.0L19.5 2.4L20.2 5.9L19.2 6.1L18.5 5.2L18.1 6.1L17.6 5.8L16.6 6.5L16.9 9.1L15.9 10.9L15.4 10.9L15.7 10.1L15.2 10.2L14.6 12.5L15.0 13.4L16.1 13.4L13.3 17.7L11.1 18.6L11.8 19.6L8.8 22.0z' },
    sm: { nom: 'Saint-Marin', continent: 'europe', fichier: 'pays/sm.js', langues: ['fr', 'en', 'it'], creatures: 3, lieux: 2, vue: [[12.402, 43.894], [12.517, 43.992]],
      dessin: 'M3.6 9.9L3.9 9.4L5.6 10.0L6.1 8.9L8.6 9.2L10.1 7.3L13.5 4.9L16.8 3.9L18.2 3.1L18.6 2.2L20.0 2.2L20.2 3.5L19.4 4.3L19.7 5.9L18.8 6.3L19.3 8.0L18.8 8.9L20.4 12.4L19.0 13.8L18.4 15.9L17.5 16.1L16.9 17.0L17.2 18.8L16.1 21.4L13.5 21.2L12.4 22.0L11.3 21.9L9.4 19.5L8.0 20.4L7.3 19.8L6.0 20.6L4.6 20.3L5.1 18.8L4.4 16.3L5.5 14.5L5.1 13.1L4.0 12.1z' },
    va: { nom: 'Vatican', continent: 'europe', fichier: 'pays/va.js', langues: ['fr', 'en', 'it'], creatures: 5, lieux: 3, vue: [[12.446, 41.9], [12.458, 41.907]],
      dessin: 'M2.0 15.9L3.3 15.1L3.7 15.4L5.2 13.8L5.2 13.0L6.6 12.4L7.3 10.2L7.0 9.3L7.8 9.3L9.5 7.7L9.5 6.2L10.9 6.1L11.0 6.5L14.8 5.6L14.8 5.2L17.3 4.3L17.7 6.7L20.9 7.7L20.4 13.0L21.7 14.0L22.0 15.3L21.9 16.6L20.9 17.5L19.7 17.5L18.6 16.5L15.8 17.0L15.9 19.7L13.2 19.1L13.1 19.5L10.0 18.9L10.0 18.3L6.8 18.0L5.4 18.6L5.4 17.9L3.5 16.3L3.2 16.6z' },
    ca: { nom: 'Canada', continent: 'nord', fichier: 'pays/ca.js', langues: ['fr', 'en'], creatures: 84, lieux: 38, vue: [[-141, 41.7], [-52.6, 70]],
      dessin: 'M2.3 6.7L3.4 7.3L4.7 6.3L3.9 7.0L3.8 7.2L3.8 7.3L3.9 7.3L5.0 6.0L5.6 6.9L5.9 6.3L8.1 7.2L8.1 7.9L9.2 7.8L9.9 8.8L10.2 7.2L11.1 7.9L12.6 7.6L12.4 8.3L12.6 8.6L12.6 8.6L12.7 5.1L14.5 8.3L15.0 6.6L15.8 6.7L15.9 8.4L14.6 9.3L14.0 9.0L13.6 9.0L14.6 9.4L14.2 10.1L13.1 10.0L13.8 10.6L12.8 11.8L12.9 12.9L15.8 14.2L15.8 15.4L16.4 15.9L16.8 10.9L18.7 11.6L18.8 13.1L19.9 11.9L21.6 14.4L20.8 14.8L22.0 15.4L19.5 16.1L18.4 16.7L17.5 17.9L19.7 16.4L20.7 17.8L19.6 18.4L20.2 17.8L18.8 17.1L18.4 17.8L15.7 19.0L15.7 17.8L14.3 16.8L6.2 16.5L3.4 12.3L2.0 11.9z' },
    us: { nom: 'États-Unis', continent: 'nord', fichier: 'pays/us.js', langues: ['fr', 'en'], ailleurs: 'Alaska, Hawaï et îles', creatures: 161, lieux: 109, vue: [[-124.8, 24.5], [-66.9, 49.4]],
      dessin: 'M2.1 9.7L2.0 7.2L2.7 7.8L2.7 6.8L14.6 7.2L16.6 8.7L16.6 10.5L20.7 8.7L21.2 7.6L22.0 9.0L20.9 9.5L21.0 10.5L19.6 10.6L18.9 12.5L18.9 11.4L18.5 11.7L18.4 12.4L18.9 12.6L19.0 13.1L17.0 14.9L17.5 16.7L17.3 17.3L17.1 17.4L16.1 15.4L12.3 15.6L11.5 17.1L8.3 14.7L4.6 14.4L2.3 11.7z' },
    nr: { nom: 'Nauru', continent: 'oceanie', fichier: 'pays/nr.js', langues: ['fr', 'en'], creatures: 4, lieux: 2, vue: [[166.905, -0.556], [166.963, -0.5]],
      dessin: 'M2.3 12.4L3.9 9.8L12.2 2.1L17.9 2.8L20.2 4.7L21.5 7.2L21.6 9.2L18.8 13.2L18.2 18.4L12.5 21.7L8.6 21.9L4.7 19.1L2.4 15.7z' },
    // Les eaux internationales : pas de pays, mais une fiche comme les autres ; son « continent » n'a qu'elle
    xw: { nom: 'Eaux internationales', continent: 'mers', fichier: 'pays/xw.js', langues: ['fr', 'en'], creatures: 26, lieux: 22, vue: [[-179, -64], [179, 82]],
      dessin: 'M2 7.5c2.5-2.6 4.2-2.6 6.7 0s4.2 2.6 6.7 0s4.2-2.6 6.6 0M2 12.5c2.5-2.6 4.2-2.6 6.7 0s4.2 2.6 6.7 0s4.2-2.6 6.6 0M2 17.5c2.5-2.6 4.2-2.6 6.7 0s4.2 2.6 6.7 0s4.2-2.6 6.6 0' },
  };
  // Les mers du monde : français, longitude, latitude, zoom à partir duquel on les nomme, puis anglais, espagnol, allemand, breton, chinois
  const MERS = [['Océan Atlantique', -32, 30, 0, 'Atlantic Ocean', 'Océano Atlántico', 'Atlantischer Ozean', 'Meurvor Atlantel', '大西洋'], ['Océan Atlantique', -5.6, 45.6, 3.6, 'Atlantic Ocean', 'Océano Atlántico', 'Atlantischer Ozean', 'Meurvor Atlantel', '大西洋'], ['Océan Atlantique', -15, -25, 0, 'Atlantic Ocean', 'Océano Atlántico', 'Atlantischer Ozean', 'Meurvor Atlantel', '大西洋'],
    ['Océan Pacifique', -140, 10, 0, 'Pacific Ocean', 'Océano Pacífico', 'Pazifischer Ozean', 'Meurvor Habask', '太平洋'], ['Océan Pacifique', 165, 20, 0, 'Pacific Ocean', 'Océano Pacífico', 'Pazifischer Ozean', 'Meurvor Habask', '太平洋'], ['Océan Indien', 78, -25, 0, 'Indian Ocean', 'Océano Índico', 'Indischer Ozean', 'Meurvor Indez', '印度洋'], ['Océan Arctique', 0, 82, 0, 'Arctic Ocean', 'Océano Ártico', 'Arktischer Ozean', 'Meurvor Arktik', '北冰洋'],
    ['Manche', -2.6, 49.95, 3.8, 'English Channel', 'Canal de la Mancha', 'Ärmelkanal', 'Mor Breizh', '英吉利海峡'], ['Mer Méditerranée', 5.6, 42.2, 3.6, 'Mediterranean Sea', 'Mar Mediterráneo', 'Mittelmeer', 'Mor Kreizdouar', '地中海'], ['Mer Méditerranée', 18, 34.5, 2.6, 'Mediterranean Sea', 'Mar Mediterráneo', 'Mittelmeer', 'Mor Kreizdouar', '地中海'], ['Océan Atlantique', -11.3, 39.6, 4.4, 'Atlantic Ocean', 'Océano Atlántico', 'Atlantischer Ozean', 'Meurvor Atlantel', '大西洋'], ['Mer Adriatique', 15.6, 43.4, 4, 'Adriatic Sea', 'Mar Adriático', 'Adria', 'Mor Adriatek', '亚得里亚海'], ['Mer Tyrrhénienne', 11.7, 39.35, 4, 'Tyrrhenian Sea', 'Mar Tirreno', 'Tyrrhenisches Meer', 'Mor Tirrenia', '第勒尼安海'], ['Mer Ionienne', 18.1, 37.3, 4, 'Ionian Sea', 'Mar Jónico', 'Ionisches Meer', 'Mor Ionia', '伊奥尼亚海'],
    ['Mer du Nord', 3.2, 56, 3, 'North Sea', 'Mar del Norte', 'Nordsee', 'Mor an Hanternoz', '北海'], ['Mer du Nord', 6.6, 54.6, 5, 'North Sea', 'Mar del Norte', 'Nordsee', 'Mor an Hanternoz', '北海'],
    ['Mer Baltique', 18.8, 56.4, 3.4, 'Baltic Sea', 'Mar Báltico', 'Ostsee', 'Mor Baltel', '波罗的海'], ['Mer Baltique', 14.9, 54.95, 5, 'Baltic Sea', 'Mar Báltico', 'Ostsee', 'Mor Baltel', '波罗的海'], ['Mer Noire', 34.5, 43.3, 3, 'Black Sea', 'Mar Negro', 'Schwarzes Meer', 'Mor Du', '黑海'], ['Mer Caspienne', 50.6, 41.8, 3.4, 'Caspian Sea', 'Mar Caspio', 'Kaspisches Meer', 'Mor Kaspia', '里海'], ['Mer Rouge', 38, 20.5, 3.4, 'Red Sea', 'Mar Rojo', 'Rotes Meer', 'Mor Ruz', '红海'],
    ['Mer d’Arabie', 64, 15, 2.6, 'Arabian Sea', 'Mar Arábigo', 'Arabisches Meer', 'Mor Arabia', '阿拉伯海'], ['Golfe du Bengale', 88, 14, 2.8, 'Bay of Bengal', 'Golfo de Bengala', 'Golf von Bengalen', 'Pleg-mor Bengal', '孟加拉湾'], ['Mer de Chine méridionale', 114, 14, 2.8, 'South China Sea', 'Mar de China Meridional', 'Südchinesisches Meer', 'Mor Su China', '南海'], ['Mer du Japon', 135, 40, 3, 'Sea of Japan', 'Mar del Japón', 'Japanisches Meer', 'Mor Japan', '日本海'],
    ['Mer des Caraïbes', -75, 15, 2.8, 'Caribbean Sea', 'Mar Caribe', 'Karibisches Meer', 'Mor Karib', '加勒比海'], ['Golfe du Mexique', -90, 25, 3, 'Gulf of Mexico', 'Golfo de México', 'Golf von Mexiko', 'Pleg-mor Mec’hiko', '墨西哥湾'], ['Baie d’Hudson', -85, 59.5, 3, 'Hudson Bay', 'Bahía de Hudson', 'Hudson Bay', 'Bae Hudson', '哈得孙湾'], ['Mer de Corail', 155, -17, 3, 'Coral Sea', 'Mar del Coral', 'Korallenmeer', 'Mor ar C’houral', '珊瑚海'], ['Mer de Tasman', 160, -38, 3, 'Tasman Sea', 'Mar de Tasmania', 'Tasmansee', 'Mor Tasman', '塔斯曼海']];
  // MERS_LANGUES (langues/xx.js) complète cette table pour les autres langues ; à défaut, l'anglais
  const RANG = { fr: 0, en: 4, es: 5, de: 6, br: 7, zh: 8 }, NOMS = { fr: 0, en: 1, es: 2, de: 3, br: 0, zh: 4 };
  const version = document.currentScript.src.split('?')[1] || '';
  const deAdresse = () => { const h = decodeURIComponent(location.hash.slice(1)), k = h.match(/^continent-(\w+)$/)?.[1]; if (DEDANS[k]) return k; const c = (h.match(/^pays-([a-z]{2})$/) || h.match(/^([a-z]{2})-/))?.[1]; return LISTE[c] ? c : h ? 'fr' : null; };
  // Le pays du visiteur, d'après le fuseau horaire de son appareil : rien n'est demandé, rien ne sort de chez lui.
  // Si ce pays n'a pas encore de légendes, on ouvre celui qui parle la langue du visiteur, sinon le plus proche.
  // Les territoires lointains d'un pays (la France, si « pays » manque) : cadre de chacun, fuseaux horaires et, s'il en a un, code à part dans Natural Earth.
  const OUTRE_MER = {
    971: { nom: 'Guadeloupe', vue: [[-61.82, 15.82], [-60.99, 16.52]], z: ['America/Guadeloupe'] }, 972: { nom: 'Martinique', vue: [[-61.24, 14.38], [-60.8, 14.89]], z: ['America/Martinique'] },
    973: { nom: 'Guyane', vue: [[-54.6, 2.1], [-51.6, 5.8]], z: ['America/Cayenne'] }, 974: { nom: 'La Réunion', vue: [[55.21, -21.4], [55.85, -20.86]], z: ['Indian/Reunion'] },
    975: { nom: 'Saint-Pierre-et-Miquelon', vue: [[-56.42, 46.74], [-56.1, 47.15]], z: ['America/Miquelon'], iso: 'pm' }, 976: { nom: 'Mayotte', vue: [[45.01, -13.01], [45.31, -12.63]], z: ['Indian/Mayotte'] },
    977: { nom: 'Saint-Barthélemy', vue: [[-62.88, 17.87], [-62.78, 17.94]], z: ['America/St_Barthelemy'], iso: 'bl' }, 978: { nom: 'Saint-Martin', vue: [[-63.16, 18.02], [-63, 18.13]], z: ['America/Marigot'], iso: 'mf' },
    984: { nom: 'Terres australes et antarctiques', vue: [[48.5, -50.2], [79, -37]], z: ['Indian/Kerguelen'], iso: 'tf' }, 986: { nom: 'Wallis-et-Futuna', vue: [[-178.3, -14.45], [-176, -13.1]], z: ['Pacific/Wallis'], iso: 'wf' },
    987: { nom: 'Polynésie française', vue: [[-152.2, -18], [-148.9, -16.2]], z: ['Pacific/Tahiti', 'Pacific/Marquesas', 'Pacific/Gambier'], iso: 'pf' }, 988: { nom: 'Nouvelle-Calédonie', vue: [[163.5, -22.8], [168.2, -19.5]], z: ['Pacific/Noumea'], iso: 'nc' },
    AW: { pays: 'nl', nom: 'Aruba', vue: [[-70.07, 12.41], [-69.86, 12.64]], z: ['America/Aruba'], iso: 'aw' },
    CW: { pays: 'nl', nom: 'Curaçao', vue: [[-69.18, 12.03], [-68.73, 12.4]], z: ['America/Curacao'], iso: 'cw' },
    BO: { pays: 'nl', nom: 'Bonaire', vue: [[-68.43, 12.01], [-68.18, 12.32]], z: ['America/Kralendijk'] },
    SX: { pays: 'nl', nom: 'Sint Maarten', vue: [[-63.13, 18], [-63, 18.07]], z: ['America/Lower_Princes'], iso: 'sx' },
    SA: { pays: 'nl', nom: 'Saba', vue: [[-63.26, 17.61], [-63.2, 17.66]], z: [] },
    SE: { pays: 'nl', nom: 'Saint-Eustache', vue: [[-63.01, 17.46], [-62.94, 17.53]], z: [] },
    AK: { pays: 'us', nom: 'Alaska', vue: [[-170, 54], [-130, 71.4]], z: ['America/Anchorage', 'America/Juneau', 'America/Sitka', 'America/Nome', 'America/Yakutat', 'America/Metlakatla', 'America/Adak'] },
    HI: { pays: 'us', nom: 'Hawaï', vue: [[-160.3, 18.9], [-154.8, 22.3]], z: ['Pacific/Honolulu'] },
    PR: { pays: 'us', nom: 'Porto Rico', vue: [[-67.95, 17.9], [-65.2, 18.53]], z: ['America/Puerto_Rico'], iso: 'pr' },
    VI: { pays: 'us', nom: 'Îles Vierges américaines', vue: [[-65.1, 17.67], [-64.55, 18.42]], z: ['America/St_Thomas'], iso: 'vi' },
    GU: { pays: 'us', nom: 'Guam', vue: [[144.61, 13.23], [144.96, 13.66]], z: ['Pacific/Guam'], iso: 'gu' },
    MP: { pays: 'us', nom: 'Îles Mariannes du Nord', vue: [[145.1, 14.1], [145.9, 15.3]], z: ['Pacific/Saipan'], iso: 'mp' },
    AS: { pays: 'us', nom: 'Samoa américaines', vue: [[-170.87, -14.38], [-169.4, -14.15]], z: ['Pacific/Pago_Pago'], iso: 'as' },
    IOM: { pays: 'gb', nom: 'Île de Man', vue: [[-4.86, 54.03], [-4.28, 54.43]], z: ['Europe/Isle_of_Man'], iso: 'im' },
    JEY: { pays: 'gb', nom: 'Jersey', vue: [[-2.27, 49.15], [-1.99, 49.28]], z: ['Europe/Jersey'], iso: 'je' },
    GGY: { pays: 'gb', nom: 'Guernesey', vue: [[-2.69, 49.4], [-2.15, 49.74]], z: ['Europe/Guernsey'], iso: 'gg' },
    GIB: { pays: 'gb', nom: 'Gibraltar', vue: [[-5.37, 36.1], [-5.33, 36.16]], z: ['Europe/Gibraltar'], iso: 'gi' },
    BMU: { pays: 'gb', nom: 'Bermudes', vue: [[-64.9, 32.24], [-64.64, 32.4]], z: ['Atlantic/Bermuda'], iso: 'bm' },
    CYM: { pays: 'gb', nom: 'Îles Caïmans', vue: [[-81.45, 19.25], [-79.7, 19.78]], z: ['America/Cayman'], iso: 'ky' },
    VGB: { pays: 'gb', nom: 'Îles Vierges britanniques', vue: [[-64.79, 18.31], [-64.25, 18.77]], z: ['America/Tortola'], iso: 'vg' },
    AIA: { pays: 'gb', nom: 'Anguilla', vue: [[-63.2, 18.14], [-62.9, 18.3]], z: ['America/Anguilla'], iso: 'ai' },
    MSR: { pays: 'gb', nom: 'Montserrat', vue: [[-62.25, 16.66], [-62.13, 16.84]], z: ['America/Montserrat'], iso: 'ms' },
    TCA: { pays: 'gb', nom: 'Îles Turks-et-Caïcos', vue: [[-72.5, 21.27], [-71.1, 21.98]], z: ['America/Grand_Turk'], iso: 'tc' },
    FLK: { pays: 'gb', nom: 'Îles Malouines', vue: [[-61.4, -52.45], [-57.6, -51]], z: ['Atlantic/Stanley'], iso: 'fk' },
    SHN: { pays: 'gb', nom: 'Sainte-Hélène, Ascension et Tristan da Cunha', vue: [[-5.8, -16.03], [-5.63, -15.89]], z: ['Atlantic/St_Helena'], iso: 'sh' },
    PCN: { pays: 'gb', nom: 'Îles Pitcairn', vue: [[-130.16, -25.11], [-130.05, -25.03]], z: ['Pacific/Pitcairn'], iso: 'pn' },
    SGS: { pays: 'gb', nom: 'Géorgie du Sud', vue: [[-38.2, -55], [-35.7, -53.9]], z: ['Atlantic/South_Georgia'], iso: 'gs' },
    SV: { pays: 'no', nom: 'Svalbard', vue: [[10, 76.4], [28.5, 80.9]], z: ['Arctic/Longyearbyen'], iso: 'sj' },
    JM: { pays: 'no', nom: 'Jan Mayen', vue: [[-9.2, 70.78], [-7.85, 71.2]], z: ['Atlantic/Jan_Mayen'] },
    BV: { pays: 'no', nom: 'Île Bouvet', vue: [[3.25, -54.49], [3.52, -54.36]], z: [], iso: 'bv' },
    FO: { pays: 'dk', nom: 'Îles Féroé', vue: [[-7.75, 61.36], [-6.2, 62.42]], z: ['Atlantic/Faroe', 'Atlantic/Faeroe'], iso: 'fo' },
    GL: { pays: 'dk', nom: 'Groenland', vue: [[-73, 59.6], [-16, 80]], z: ['America/Nuuk', 'America/Godthab', 'America/Scoresbysund', 'America/Danmarkshavn', 'America/Thule'], iso: 'gl' },
    AX: { pays: 'fi', nom: 'Îles Åland', vue: [[19.4, 59.85], [21.2, 60.5]], z: ['Europe/Mariehamn'], iso: 'ax' },
    ICA: { pays: 'es', nom: 'Îles Canaries', vue: [[-18.17, 27.64], [-13.42, 29.29]], z: ['Atlantic/Canary'] },
    CEU: { pays: 'es', nom: 'Ceuta', vue: [[-5.4, 35.85], [-5.28, 35.92]], z: ['Africa/Ceuta'] },
    MEL: { pays: 'es', nom: 'Melilla', vue: [[-2.98, 35.26], [-2.91, 35.33]], z: [] },
    ACO: { pays: 'pt', nom: 'Açores', vue: [[-31.28, 36.93], [-25.01, 39.73]], z: ['Atlantic/Azores'] },
    MAD: { pays: 'pt', nom: 'Madère', vue: [[-17.27, 32.62], [-16.27, 33.12]], z: ['Atlantic/Madeira'] },
  };
  for (const o of Object.values(OUTRE_MER)) o.pays ??= 'fr';
  const fuseau = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {} };
  const territoire = () => Object.keys(OUTRE_MER).find(c => OUTRE_MER[c].z.includes(fuseau())); // le visiteur est outre-mer : la carte s'ouvre chez lui
  function chezLui() {
    const z = fuseau(); if (territoire()) return OUTRE_MER[territoire()].pays;
    const g = Object.entries(MONDE.fuseaux).find(([, l]) => l.includes(z))?.[0].split(','); if (!g) return 'fr';
    if (LISTE[g[0]]) return g[0];
    const parle = (navigator.language || '').slice(0, 2); if (LISTE[parle]) return parle;
    const r = Math.PI / 180, loin = c => { const [[a, b], [d, e]] = LISTE[c].vue, x = (a + d) / 2, y = (b + e) / 2; return -(Math.sin(y * r) * Math.sin(g[2] * r) + Math.cos(y * r) * Math.cos(g[2] * r) * Math.cos((x - g[1]) * r)); };
    return Object.keys(LISTE).filter(c => c !== 'xw').sort((a, b) => loin(a) - loin(b))[0];
  }
  /* Un continent se consulte comme un pays : les fiches de tous ses pays, réunies. L'onglet des régions y montre les pays.
     Il faut les données de chacun ; assembler() les réunit à la première ouverture. */
  const DEDANS = Object.fromEntries(CONTINENTS.map(([c]) => [c, Object.keys(LISTE).filter(p => LISTE[p].continent === c)]).filter(([c, l]) => l.length && c !== 'mers'));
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
    return { nom: CONTINENTS.find(x => x[0] === c)[1], continent: c, dessin: GLOBE, langues: ['fr', 'en', ...(l.some(p => p !== LISTE.fr && p.langues.includes('de')) ? ['de'] : [])], creatures: l.reduce((s, p) => s + p.creatures, 0), lieux: l.reduce((s, p) => s + p.lieux, 0),
      vue: [[Math.min(...v.map(b => b[0][0])), Math.min(...v.map(b => b[0][1]))], [Math.max(...v.map(b => b[1][0])), Math.max(...v.map(b => b[1][1]))]] };
  }
  const FICHES = { ...LISTE, ...Object.fromEntries(Object.keys(DEDANS).map(c => [c, ficheContinent(c)])) };
  function assembler(c) {
    const l = DEDANS[c], tous = l.map(p => [p, DONNEES[p]]), joindre = f => ({ type: 'FeatureCollection', features: tous.flatMap(([p, d]) => f(p, d) || []) }), fond = n => joindre((p, d) => d.fonds[n]?.features);
    const mots = {}, ui = {};
    ['fr', 'en', 'de'].forEach((lg, i) => { // refait quand une langue arrive : voir charger()
      mots[lg] = Object.assign({}, ...tous.map(([p, d]) => d.mots?.[lg] || p !== 'fr' && d.mots?.en)); ui[lg] = Object.assign({}, ...tous.map(([p, d]) => d.ui?.[lg] || p !== 'fr' && d.ui?.en));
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
        departements: joindre((p, d) => [{ type: 'Feature', properties: { code: p, nom: LISTE[p].nom, x: MONDE.pays[p][5], y: MONDE.pays[p][6] }, geometry: { type: 'MultiPolygon', coordinates: d.fonds.pays.features.filter(f => !f.properties.om).flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) } }]),
        zones: joindre((p, d) => d.fonds.zones.features.map(f => ({ ...f, properties: { ...f.properties, zone: p + ':' + f.properties.zone } }))),
      },
    };
  }
  let courant = deAdresse() || chezLui();
  /* Un pays tient en trois sortes de fichiers : pays/xx.js (fiches en français et fonds), pays/xx-regions.js (ses régions, inutiles
     dans la vue d'un continent) et pays/langues/xx-yy.js (ses textes dans une langue). On ne charge que ce qui sert. */
  const attentes = {}, fichier = (src, ecrire) => attentes[src] ??= ecrire ? (document.write(`<script src="${src}?${version}"><\/script>`), Promise.resolve()) : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = `${src}?${version}`; s.onload = ok; s.onerror = e => { delete attentes[src]; ko(e); }; document.head.append(s); });
  const parlee = (p, lg) => p === 'fr' || lg === 'fr' || !lg || lg === 'br' ? null : LISTE[p].langues.includes(lg) ? lg : 'en'; // la langue des fiches d'un pays : celle du visiteur, ou l'anglais
  async function charger(c, lg, sansRegions = !!DEDANS[c], ecrire = false) {
    if (DEDANS[c] && lg && lg !== 'br' && !FICHES[c].langues.includes(lg)) lg = 'en';
    await Promise.all(membresDe(c).map(async p => {
      const base = fichier(LISTE[p].fichier, ecrire), l = parlee(p, lg); if (!ecrire) await base;
      await Promise.all([p !== 'fr' && !sansRegions && fichier(`pays/${p}-regions.js`, ecrire), l && fichier(`pays/langues/${p}-${l}.js`, ecrire)]);
    }));
    if (!ecrire && DEDANS[c] && DONNEES[c]) { const { ui, mots } = assembler(c); Object.assign(DONNEES[c], { ui, mots }); }
  }
  charger(courant, LANGUE_DEPART, undefined, true); // au départ, seulement les données demandées
  return {
    textes(p, lg, t) { for (const k in t) DONNEES[p][k][lg] = t[k]; }, // appelé par pays/langues/xx-yy.js
    LISTE, CONTINENTS, OUTRE_MER, charger, territoires: c => Object.entries(OUTRE_MER).filter(([, o]) => o.pays === c), deAdresse,
    depart: () => !location.hash && OUTRE_MER[territoire()]?.pays === courant && OUTRE_MER[territoire()].vue, // cadre d'arrivée, s'il n'est pas celui du pays
    code: () => courant, fiche: () => FICHES[courant], donnees: () => DONNEES[courant] ??= assembler(courant),
    CONT: DEDANS, FICHES, paysDe, chezLui, membresDe, membres: () => membresDe(courant), continent: () => !!DEDANS[courant], a: iso => membresDe(courant).includes(iso),
    fixer(c) { courant = c; },
    ui: (langue, cle) => DONNEES[courant]?.ui?.[langue]?.[cle] ?? (langue === 'fr' || courant === 'fr' ? undefined : DONNEES[courant]?.ui?.en?.[cle]), // les mots propres au pays (« Länder »...)
    mers: langue => MERS.map(m => ({ nom: LANGUES[langue]?.mers?.[m[0]] || m[RANG[langue] ?? 4], x: m[1], y: m[2], z: m[3] })),
    nom: (iso, langue) => LANGUES[langue]?.pays?.[iso] || MONDE.pays[iso]?.[NOMS[langue] ?? 1] || '',
    adresse: () => courant === 'fr' ? '' : (DEDANS[courant] ? '#continent-' : '#pays-') + courant,
  };
})();
