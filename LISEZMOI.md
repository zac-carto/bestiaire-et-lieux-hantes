# Bestiaire et lieux hantés

Une seule carte, un seul lien, plusieurs pays :

- **France** : 176 créatures et 69 lieux, en six langues, Corse et outre-mer compris. Chaque département de métropole a au moins deux légendes ; les douze territoires d'outre-mer s'ouvrent dans un bandeau dépliant, sous la France, dans le volet des pays.
- **Allemagne** : 108 créatures et 55 lieux, en français, en anglais et en allemand. Chaque Land a au moins trois légendes.
- **Belgique** (16 créatures, 10 lieux), **Suisse** (18 et 8), **Pays-Bas** (19 et 12, îles des Antilles comprises), **Andorre** (5 et 2), **Liechtenstein** (3 et 4), **Monaco** (4 et 1) : en français et en anglais.
- **États-Unis** (165 créatures et 105 lieux : deux fiches ou plus par État, davantage dans les plus grands, plus Porto Rico, les îles Vierges, Guam, les Mariannes et les Samoa), **Canada** (84 et 38, dans toutes les provinces et tous les territoires), **Nauru** (4 et 2) : en français et en anglais.
- **Royaume-Uni** (136 et 49 : tous les comtés d'Angleterre, l'Écosse, le pays de Galles, l'Irlande du Nord, et quatorze îles et territoires dans le bandeau dépliant), **Irlande** (34 et 15, les vingt-six comtés) : en français et en anglais.
- **Suède** (32 créatures, 18 lieux), **Norvège** (27 et 18, avec le Svalbard, Jan Mayen et l'île Bouvet), **Danemark** (23 et 8, avec les Féroé et le Groenland), **Finlande** (14 et 17, avec Åland), **Islande** (20 et 7) : en français et en anglais.
- **Espagne** (49 créatures, 26 lieux, avec les Canaries, Ceuta et Melilla), **Portugal** (22 et 17, avec les Açores et Madère), **Italie** (53 et 29), **Saint-Marin** (3 et 2), **Vatican** (5 et 3) : en français et en anglais. Les districts portugais n'ont pas de blason : c'est celui de leur chef-lieu. Les quatre quartiers du Vatican sont tracés à main levée.
- **Eaux internationales** (26 et 22, code `xw`) : monstres marins, vaisseaux fantômes, îles fantômes. Pas de pays : les « régions » sont les océans, et la ligne « Origine » de la fiche dit d'où vient la légende (colonnes `origine` et `origine_iso` du CSV). Les positions sont en grande partie indicatives.
- **Continents** : toucher « Europe » réunit les fiches de tous ses pays ; l'onglet des départements y montre les pays. Rien à préparer : `js/pays.js` les assemble.

**Pour l'ouvrir : double-clic sur `index.html`.** Aucun serveur ni installation. Une connexion internet sert seulement au fond détaillé (OpenStreetMap), qui apparaît quand on zoome.

## Organisation

| Élément | Rôle |
|---|---|
| `index.html`, `css/style.css`, `js/carte.js` | La page, son habillage, le code de la carte |
| `js/pays.js`, `js/monde.js` | La liste des pays et le volet « Continent et pays ». Au départ, la page ne charge que les données d'un pays |
| `js/monde-fond.js` | Le fond mondial (généré par `construire_monde.py`) |
| `drapeaux.webp`, `js/drapeaux.js` | Les drapeaux et blasons, dans une seule image (`construire_drapeaux.py`) ; origine de chacun dans `donnees/drapeaux.txt` |
| `pays/xx.js`, `donnees/xx/` | Un pays (de, be, ch, nl, ad, mc, li, ca, us, nr, gb, ie, se, no, dk, fi, is, xw). Exemple, l'Allemagne : fichier généré, et ses sources (CSV, textes anglais et allemands, quiz, fonds) |
| `donnees/creatures.csv` | **La table à modifier** (séparateur « ; », UTF-8) |
| `donnees/creatures.geojson` | La même table, à glisser dans QGIS (WGS84) |
| `donnees/*.geojson` | Fond : France, départements, pays voisins, cours d'eau et tracés lissés qui portent leurs noms |
| `donnees/zones.geojson` | Zones des créatures régionales, éclairées sur la carte quand on en choisit une |
| `donnees/departements.geojson` | Départements du fond « Départements » (code, nom, point d'étiquette) |
| `donnees/cadrages.json` | Partie de chaque image à montrer dans le quiz (x et y en %) |
| `donnees/icones.json` | Pictogrammes |
| `construire_donnees.py` | Regénère `creatures.geojson` et `js/donnees.js` depuis le CSV |
| `js/donnees.js` | Fichier généré, à ne pas modifier |
| `portraits/planche-xx.webp` | Tous les médaillons d'un pays dans une seule image (`construire_atlas.py`) ; `de-relief.webp` fait de même pour le relief |
| `donnees/allege/` | Fonds simplifiés, lus par `construire_donnees.py` |
| `portraits/` | Une œuvre par créature (`id.webp`, 832 × 1024) et sa carte de profondeur (`id_profondeur.webp`), qui sert à donner le relief |
| `donnees/vignettes.json` | Le détail de l'œuvre affiché dans les médaillons |
| `js/portrait.js` | L'animation des œuvres (relief, respiration, brume, cendres) |
| `js/brume.js` | La brume, accrochée au terrain : elle glisse et grandit avec la carte |
| `js/ecran.js` | Le plein écran : la façon d'en sortir est expliquée avant d'y entrer (sur iPhone, on propose l'ajout à l'écran d'accueil) |
| `js/retour.js` | La touche « retour » du téléphone : elle défait la dernière action sur la carte, étape par étape, jusqu'au menu de départ. Sur Android, elle coupe d'office le plein écran : la page y revient aussitôt, ou au premier toucher. Installée sur l'écran d'accueil, la carte n'a pas ce défaut |
| `js/apparition.js`, `textures/apparition-*.webp` | La bête qui surgit de temps à autre après deux minutes sans rien toucher ; se coupe dans les Paramètres. Images : `construire_apparitions.py`, sons : `composer_mer.py` |
| `js/reglages.js` | Le bouton Paramètres : langue, musique, bruitages, apparitions, tutoriel, menu de départ |
| `js/langues.js`, `langues/` | Français et anglais partout ; en France aussi espagnol, allemand, breton, chinois ; ailleurs la langue du pays, seulement dans ce pays (champ `langues` de `LISTE`, `js/pays.js`). Les fichiers de `langues/` et `pays/langues/` sont générés |
| `donnees/langues/` | **Les traductions à corriger** : `interface.txt`, `mots.txt`, `fiches_xx.txt`, `quiz_xx.txt` ; pour les autres langues, `interface_xx.txt`, `mots_xx.txt`, `mers_xx.txt`. Puis lancer `python construire_langues.py`. Les fiches d'un pays dans sa langue sont dans `donnees/<pays>/` (`italien.txt`, `suedois.txt`...) : `python construire_pays.py <pays>` |
| `js/tutoriel.js` | Le petit tutoriel fléché : 5 étapes, à la première visite ; les Paramètres le relancent |
| `js/version.js` | Reconnaît seul un ordinateur ou un téléphone, et suit la fenêtre |
| `js/quiz.js` | Le questionnaire : dix questions au hasard parmi une centaine de questions écrites et les portraits. Pour en ajouter une, compléter la liste `Q` en tête du fichier. Le quiz porte d'office sur le pays d'où l'on se connecte ; le bouton à côté des mains ouvre le choix du territoire (monde, continent ou pays, ses territoires lointains compris), sans toucher à la carte. L'image de la créature accompagne chaque question |
| `sons/`, `js/ambiance.js` | Ambiance sonore originale (2 min 30 en boucle) et son lecteur ; `composer_ambiance.py` la recompose. `juste.mp3` et `faux.mp3` sont les sons du quiz (`composer_bruitages.py`) ; la musique baisse pendant le quiz |
| `js/cris.js`, `sons/cris/` | Les cris : quels sons pour chaque famille (dragons et serpents séparés) et pour les créatures très typées. Le son change à chaque clic. `composer_cris.py` les fabrique, `composer_lieux.py` fait les sons des lieux et les petits bruitages (`departement.mp3`, `page.mp3`...), `sons/CREDITS.txt` cite les prises. Deux boutons dans les Paramètres : la note coupe la musique, le loup coupe tous les bruitages |
| `lib/`, `polices/`, `textures/` | MapLibre GL JS 5.24.2, Grenze Gotisch et Alegreya (OFL), brume |

## Ajouter ou corriger une créature ou un lieu

1. Modifier `donnees/creatures.csv`.
2. Lancer `python construire_donnees.py`, ou dans la console Python de QGIS :
```python
exec(open('C:/Users/zakk4/Documents/Creatures_folklore_francais/construire_donnees.py', encoding='utf8').read())
```
3. Ajouter la fiche dans chaque `donnees/langues/fiches_xx.txt` (et une question dans `js/quiz.js` et `quiz_xx.txt`), puis lancer `python construire_langues.py` : il signale les fiches qui manquent. Une fiche non traduite s'affiche en français.
4. Recharger la page.

Colonnes de la fiche : `texte` (récit), `survie` (« Si vous le croisez »), `verite` (« Ce qu'on en sait »), `oeuvre`, `artiste`, `annee`, `licence`, `lien_oeuvre`, `equivalent` (à remplir quand l'image montre une créature d'une autre tradition).

Sans image, la carte affiche le pictogramme. Ouverte par double-clic, la page montre un simple zoom lent : l'animation complète a besoin du site en ligne.

## Paquets et chargement

De loin, les médaillons trop serrés se regroupent en paquets avec leur nombre (`regrouper`, `js/carte.js`) ; ils s'ouvrent quand on les touche, et disparaissent dès que l'échelle marque 200 km ou moins. Chaque pays est coupé en trois sortes de fichiers, chargés seulement au besoin : `pays/xx.js`, `pays/xx-regions.js`, `pays/langues/xx-yy.js`. Les visages ne se chargent que pour les créatures visibles.

## Ajouter un pays

0. Les fonds : un bloc dans `REGLAGES` de `preparer_fonds.py`, puis `python preparer_fonds.py DOSSIER_SOURCES xx` ; il affiche aussi le cadre et la silhouette.
1. Une ligne dans `LISTE`, en tête de `js/pays.js` : nom, continent, langues, cadre, silhouette.
2. Un dossier `donnees/xx/` sur le modèle de `donnees/de/` : `creatures.csv` (identifiants `xx-nom`), `anglais.txt`, `quiz_fr.txt`, `quiz_en.txt`, une autre langue si l'on veut (`allemand.txt` et `quiz_de.txt`, langue à ajouter dans `LISTE`), `pays.json` (mots propres au pays, couleurs, sons) et les fonds, préparés par `preparer_fonds.py`.
3. Les images dans `portraits/`, puis `python construire_atlas.py xx` et `python construire_pays.py xx`, qui signale ce qui manque.
   Les territoires hors métropole se déclarent dans `OUTRE_MER` (`js/pays.js`) : le bandeau dépliant se fait tout seul.
4. `python construire_monde.py` si le pays a besoin d'un contour plus fin sur le fond mondial.

Adresses : `#tarasque` ouvre une fiche de France, `#pays-de` l'Allemagne, `#de-loreley` une fiche d'Allemagne, `#continent-europe` toute l'Europe. Sans adresse, la carte s'ouvre sur le pays du visiteur, déduit du fuseau horaire de son appareil (rien n'est envoyé) ; si ce pays n'a pas de légendes, sur le plus proche qui en a.

## Familles et icônes

Familles du bestiaire : `dragon`, `bete`, `cheval`, `lutin`, `fee`, `geant`, `spectre`, `figure`. Familles de lieux : `chateau`, `sacre`, `foret`, `eau`, `pierre`, `ville`. Un lieu a un médaillon carré. L'icône doit exister dans `icones.json`.

## Choix cartographiques

- **Précision** (`precision`) : `site` = lieu exact ; `commune` = centre de la commune citée ; `indicatif` = créature connue dans toute une région, le point n'est qu'un repère (cercle pointillé sur la carte).
- **Zones** (`zone`) : les départements où une créature régionale est racontée, séparés par des virgules et dans l'ordre du CSV. `BB` désigne la Basse-Bretagne (limite linguistique traditionnelle, de Plouha à la presqu'île de Rhuys, tracée à main levée) et `PB` le Pays basque français (tracé à main levée). Une nouvelle combinaison demande d'ajouter son polygone à `zones.geojson`, avec la même valeur dans l'attribut `zone`.
- **Fond « Départements »** : la teinte donne le nombre de créatures racontées dans le département, créatures régionales comprises. Une créature régionale compte donc dans chacun de ses départements, et le total dépasse le nombre de fiches. Dans un département, une créature régionale dont le repère est ailleurs est placée au centre.
- **Médaillons écartés** : quand deux créatures se touchent, elles s'écartent et un filet les relie à leur vrai point.
- **Noms** : l'eau est en bleu italique, les noms de cours d'eau suivent le tracé, aucun nom ne recouvre un médaillon.
- **Deux fonds** : un fond dessiné, mondial, pour la vue d'ensemble, puis les tuiles vectorielles OpenFreeMap (OpenStreetMap) restylées à partir du zoom 8.
- **Vue Monde** : sous un certain zoom, les médaillons laissent la place aux noms des pays. Un clic sur un pays qui a des légendes l'ouvre.
- La carte n'est pas un inventaire : la densité dépend des sources consultées (Bretagne, Ardennes et Pays basque sont bien documentés).

## Mettre en ligne

Déposer tout le contenu du dossier dans un dépôt GitHub, puis Settings > Pages > branche `main`, dossier racine. Chaque créature a son adresse, par exemple `index.html#tarasque`.

## Sources et licences

- Légendes : textes réécrits d'après Wikipédia et les pages listées dans la colonne `sources`. Ce sont des synthèses : remonter aux collectes d'origine (Sébillot, Le Braz, Luzel, Sand...) avant tout usage savant.
- Images : œuvres de Wikimedia Commons, domaine public ou licences Creative Commons et Art Libre. Titre, auteur, licence et lien sont dans le CSV et sous chaque image. Elles ont été recadrées, assombries et parfois teintées en parchemin. Celle de l'Ankou (gravure d'Alfred Rethel, 1849) a été recolorée en nuit, avec un ciel, une lune et une brume ajoutés. Les versions tirées d'œuvres CC BY-SA ou Art Libre restent sous la même licence.
- Quand aucune image libre du sujet n'existe, une image équivalente la remplace (hydre grecque, Krampus autrichien, trolls de Kittelsen...) et la fiche le dit. Les photos de lieux prises de jour ont été assombries en nuit de lune.
- Récits : mise en scène assumée, détails inventés compris ; la partie « Ce qu'on en sait » donne ce que disent les sources.
- Positions : service de géocodage de la Géoplateforme IGN (France), coordonnées des articles de Wikipédia (Allemagne).
- Fonds : OpenFreeMap et OpenMapTiles, © contributeurs OpenStreetMap, Natural Earth (domaine public), france-geojson de Grégoire David, deutschlandGeoJSON pour les Länder.
- Pictogrammes : game-icons.net, CC BY 3.0 (mention à conserver).
- Cris et sons des lieux : montages sous CC BY-SA 4.0, sources dans `sons/CREDITS.txt`.
- MapLibre GL JS, licence BSD 3 clauses.

Zacharie Bonnin, géomaticien-cartographe, 2026.

## Images

Les fiches de créatures montrent toujours une créature ou un personnage, jamais un paysage : celui de la légende quand une image libre existe, sinon un autre de la même famille (un géant pour un géant, un troll pour un troll), et la fiche le dit (colonne `equivalent`). Les fiches de lieux montrent le lieu. Aucune image ne sert deux fois.

## Icône

`icone-loup.svg` est le dessin d'origine : une tête de loup-garou de face, en aplats gris, sans cadre, dans la brume. `icone-loup.png` et `icone-loup.webp` (onglet) en sont tirées. `icone-loup-masque.png` et `icone-loup-192.png` ont le fond de nuit de la carte : les téléphones découpent l'icône eux-mêmes et mettraient du blanc derrière une image transparente. Pour changer d'icône, donner un nouveau nom aux fichiers : les téléphones gardent longtemps l'ancienne image d'un même nom.

## Le combat de bêtes

Le bouton « Combat », à côté du quiz, ouvre un petit jeu de combat en pixels, façon idle game : huit bêtes de la carte, seul contre la machine (trois niveaux) ou à deux sur le même clavier. « Auto » laisse la bête se battre seule et enchaîne les adversaires, « ×2 » accélère. Il ne se charge qu'au premier clic et n'utilise aucune image : tout est dessiné par la page puis passé en pixels.

- `js/combat/betes.js` : les bêtes, leur force, leur vitesse, leurs coups et leur pouvoir (`FICHES`), et le passage en pixels.
- `js/combat/decors.js` : les huit décors.
- `js/combat/jeu.js` : les règles (`COUPS`, `TIRS`), l'adversaire (`penser`), la caméra (`cadrer`), les commandes et les sons.
- `sons/combat/` : bruitages et musiques du jeu libre Battle for Wesnoth (`CREDITS.txt`, et le détail dans `origine_des_bruitages.txt`).
- `css/combat.css` : la présentation. Les textes sont dans `donnees/langues/interface*.txt`.
