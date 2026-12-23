/* Questionnaire : dix questions tirées au sort. On joue ses dix doigts, une erreur en coûte un.
   Q : [créature, question, bonne réponse, trois mauvaises, explication]. La bonne réponse est toujours en premier ici,
   l'ordre est mélangé à l'affichage. Trois questions « portrait » s'ajoutent à partir des œuvres du site. */
(() => {
  const Q = [
    ['velue', 'Pourquoi la Velue en veut-elle à tout le monde ?', 'On ne l’a pas prise sur l’Arche de Noé', ['On s’est moqué de sa coupe', 'Un moine lui a volé son œuf', 'Elle a raté le dernier bac sur l’Huisne'], 'Refusée à bord, elle a survécu au Déluge dans une grotte. Rancunière, on la comprend.'],
    ['velue', 'Où frapper la Velue pour la tuer ?', 'À la queue', ['Au cœur', 'Entre les deux yeux', 'Au talon'], 'Partout ailleurs, la lame ne sert à rien.'],
    ['chairsalee', 'Qu’ont fait les Troyens du dragon une fois mort ?', 'Ils l’ont salé, comme un porc', ['Ils l’ont enterré sous la cathédrale', 'Ils l’ont offert au roi', 'Ils l’ont fumé au bois de hêtre'], 'D’où son nom : la Chair-Salée.'],
    ['camacruse', 'De quoi est faite la Came-Cruse ?', 'D’une jambe, avec un œil au genou', ['D’une main et d’une bouche', 'De trois bras cousus ensemble', 'D’une tête posée sur deux pieds'], 'Son nom veut dire « jambe crue ». Elle dévore les gens sans bouche, et personne n’a d’explication.'],
    ['vivre', 'Tous les combien faut-il retuer la Vivre de Couches ?', 'Tous les vingt ans', ['Chaque Mardi gras', 'Tous les sept ans', 'À chaque pleine lune'], 'La prochaine fois est prévue en 2028. Il est encore temps de poser vos congés.'],
    ['isabit', 'Qu’a-t-on fait avaler à l’Isabit pour s’en débarrasser ?', 'Une enclume chauffée à blanc', ['Un mouton empoisonné', 'Une croix en argent', 'Douze fromages de brebis'], 'Il a bu tous les torrents pour éteindre l’incendie. C’est devenu un lac.'],
    ['basilic', 'Comment naît un basilic ?', 'D’un œuf de vieux coq, couvé par un crapaud', ['D’un cheveu trempé dans du vinaigre', 'D’un serpent qui a mangé une hostie', 'D’une graine, au soleil, sur le balcon'], 'Son regard tue. Celui du balcon, lui, ne risque que les pucerons.'],
    ['babau', 'Qu’a pris le Babau à Rivesaltes, en une nuit de 1290 ?', 'Six nourrissons', ['Toutes les cloches', 'Le vin de l’année', 'Le bourreau'], 'Son os est conservé sur place. Ce serait plutôt une côte de baleine.'],
    ['drac', 'Pourquoi ne faut-il pas saluer le Drac au marché ?', 'Il vous arrache l’œil qui le voit', ['Il vous suit jusque chez vous', 'Il vous fait payer sa tournée', 'Il prend votre voix'], 'Il demande d’abord poliment de quel œil il s’agit.'],
    ['vouivre', 'Que pose la vouivre avant de boire ?', 'La pierre rouge qu’elle porte au front', ['Ses ailes', 'Ses dents', 'Son chapeau'], 'De quoi acheter un royaume, à condition de courir plus vite qu’une chose qui vole.'],
    ['ankou', 'Qui devient l’Ankou de la paroisse ?', 'Le dernier mort de l’année', ['Le fossoyeur', 'Le plus vieux des pendus', 'Celui qui a perdu au jeu avec le curé'], 'Évitez donc de mourir un 31 décembre.'],
    ['ankou', 'Qu’a de particulier la faux de l’Ankou ?', 'Sa lame est montée à l’envers', ['Elle est en bois', 'Elle chante quand elle coupe', 'Elle est dentelée comme une scie'], 'Il ne la ramène pas vers lui : il la lance en avant.'],
    ['lavandieres', 'Une lavandière de nuit vous tend un drap à tordre. Que faire ?', 'Tordre dans le même sens qu’elle', ['Tordre dans l’autre sens, plus fort', 'Lui dire que c’est encore sale', 'Demander à quelle heure ça ferme'], 'Dans l’autre sens, ce sont vos os qui s’essorent. Fuir vers une terre labourée marche aussi.'],
    ['matagot', 'Que donner au matagot pour qu’il double votre bourse ?', 'La première bouchée de chaque repas', ['Une souris vivante', 'Une goutte de sang le vendredi', 'Des croquettes sans céréales'], 'Un sorcier de Gascogne a oublié. On l’a retrouvé étranglé dans son lit.'],
    ['melusine', 'Quel jour est-il interdit de regarder Mélusine ?', 'Le samedi', ['Le lundi', 'Le vendredi 13', 'Le jour de la Toussaint'], 'C’est le jour du bain. Et de la queue de serpent.'],
    ['laminak', 'Pourquoi ne faut-il pas regarder sous les robes des Laminak ?', 'Elles ont des pattes d’oie', ['Elles n’ont rien en dessous des genoux', 'Elles ont des roulettes', 'Elles ont des sabots de bouc'], 'Ou de poule, selon les récits. De toute façon, on n’en parle pas.'],
    ['bitard', 'De quoi est composé le Bitard de Poitiers ?', 'Fouine, carpe, lièvre et paon', ['Ours, truite, chèvre et corbeau', 'Loup, anguille, poule et étudiant', 'Blaireau, brochet, âne et dindon'], 'Des étudiants en cape partent encore le chasser la nuit, en chantant.'],
    ['dahu', 'Que faut-il refuser absolument pendant une chasse au dahu ?', 'Le sac', ['La lampe', 'Le sifflet', 'La raclette'], 'Celui qui tient le sac attend seul, dans le noir. Les autres sont déjà rentrés.'],
    ['blanque', 'Que fait le dos de la Blanque Jument quand on monte ?', 'Il s’allonge pour faire de la place', ['Il devient brûlant', 'Il se couvre d’épines', 'Il se plaint'], 'Pratique à sept, jusqu’à la rivière.'],
    ['mazzeru', 'Le mazzeru chasse un sanglier en rêve. Que voit-il sur la bête morte ?', 'Le visage de quelqu’un du village', ['Son propre nom', 'La date de sa mort', 'Une étiquette de charcuterie'], 'Cette personne mourra dans l’année. Il la croise le lendemain et ne dit rien.'],
    ['fouettard', 'Selon la légende de saint Nicolas, quel était le métier du Père Fouettard ?', 'Boucher', ['Instituteur', 'Notaire', 'Vannier'], 'Il avait mis trois enfants au saloir. Saint Nicolas les a ressuscités.'],
    ['hanstrapp', 'Hans Trapp a-t-il existé ?', 'Oui, c’était un chevalier excommunié', ['Non, c’est une réclame de 1920', 'Oui, c’était un évêque de Strasbourg', 'Non, c’est un épouvantail'], 'Hans von Trotha, seigneur près de Wissembourg. Le cannibalisme, lui, est une légende.'],
    ['yangant', 'Que porte Yan-gant-y-tan au bout des doigts ?', 'Une chandelle par doigt', ['Un dé à coudre par doigt', 'Un œil par doigt', 'Des bagues volées aux noyés'], 'Une petite roue de feu au loin, sur la route. Ne la suivez pas.'],
    ['bayard', 'Qui a ordonné de noyer le cheval Bayard ?', 'Charlemagne', ['Louis XI', 'Clovis', 'Le chevalier Bayard'], 'Aucun rapport avec le chevalier. Et le cheval, dit-on, n’est pas mort.'],
    ['gobelin', 'Où le mot « gobelin » est-il écrit pour la première fois ?', 'À propos d’un démon d’Évreux, vers 1140', ['Dans un roman anglais de 1937', 'Sur une tapisserie de Paris', 'Dans un procès de Rouen en 1431'], 'Le moine Orderic Vital note que le peuple l’appelle ainsi. Il était plutôt inoffensif.'],
    ['gevaudan', 'Combien de morts attribue-t-on à la Bête du Gévaudan ?', 'Entre 88 et 124', ['Moins de 10', 'Une trentaine', 'Plus de 1 000'], 'Celle-ci a vraiment tué, de 1764 à 1767. Sans doute plusieurs loups.'],
    ['faramine', 'Une fois plumée, à quoi ressemblait la terrible Bête Faramine ?', 'À moins qu’un poulet', ['À un homme déguisé', 'À un dragon maigre', 'À deux aigles empilés'], 'Beaucoup de plumes, très peu de monstre.'],
    ['youdig', 'Qu’y a-t-il au bord du marais du Youdig, porte de l’enfer bretonne ?', 'Une centrale nucléaire à l’arrêt', ['Un parc aquatique', 'Une abbaye engloutie', 'Un péage'], 'La centrale de Brennilis, dans les monts d’Arrée. Ça ne s’invente pas.'],
    ['jetins', 'Comment démasquer un enfant échangé par les Jetins ?', 'Faire bouillir de l’eau dans des coquilles d’œufs', ['Lui lire l’Évangile à l’envers', 'Le peser le soir et le matin', 'Lui demander sa date de naissance'], 'La chose est si surprise qu’elle se met à parler avec une voix d’adulte.'],
    ['tartaro', 'Comment s’échappe-t-on de la grotte du Tartaro ?', 'Caché sous une peau de mouton', ['En lui racontant une histoire', 'Par la cheminée', 'En disant merci et au revoir'], 'Après lui avoir crevé l’œil avec sa propre broche.'],
    ['meneur', 'Un mendiant du Berry vous demande du pain. Pourquoi accepter ?', 'Il commande peut-être aux loups', ['C’est le roi qui voyage incognito', 'Il vous dira l’heure de votre mort', 'Il fait de très bons sandwichs'], 'Et si deux loups vous raccompagnent, ne trébuchez pas.'],
    ['damepalavas', 'Que crie la Dame blanche de Palavas en 1981 ?', '« Attention au virage ! »', ['« Rendez-moi mon enfant ! »', '« Trop tard ! »', '« Prenez l’autoroute ! »'], 'Puis elle disparaît, portières fermées. Les quatre témoins sont allés tout raconter aux gendarmes.'],
    ['machecroute', 'D’où vient la Mâchecroute, à Lyon ?', 'Du Rhône, sous le pont de la Guillotière', ['D’une boulangerie de Fourvière', 'Des égouts de la Croix-Rousse', 'Du dernier métro'], 'Au Carnaval, on promenait son effigie, puis on la jetait à l’eau.'],
    ['chicheface', 'Pourquoi Chicheface est-elle si maigre ?', 'Elle ne mange que des épouses obéissantes', ['Elle ne mange que le vendredi', 'Elle a perdu ses dents contre une armure', 'Elle partage tout avec la Bigorne'], 'La Bigorne, elle, mange les maris obéissants. Elle est énorme.'],
    ['valentre', 'Qu’a-t-on demandé au Diable pour finir le pont Valentré ?', 'De porter de l’eau dans un crible', ['De compter les pierres à voix haute', 'D’aller à la messe', 'De signer en bas de chaque page'], 'Il a perdu. Pour se venger, il faisait desceller une pierre chaque nuit.'],
    ['orcu', 'Quel secret l’ogre corse a-t-il livré aux bergers ?', 'La recette du brocciu', ['L’emplacement d’un trésor', 'Le moyen de voler', 'Un raccourci vers Bastia'], 'Ils l’ont écouté jusqu’au bout, puis ils l’ont tué. Bon appétit.'],
    ['lupeux', 'Le Lupeux ricane dans le noir. Que faut-il faire ?', 'Se taire', ['Lui demander ce qu’il y a', 'Rire plus fort que lui', 'Applaudir'], 'À la troisième question, il vous emmène voir l’étang. De près.'],
    ['argouges', 'Quel mot fallait-il ne jamais dire devant la fée d’Argouges ?', '« Mort »', ['« Balai »', '« Belle-mère »', '« Samedi »'], 'Son mari l’a lâché un jour de fête, par impatience.'],
    ['vaudricourt', 'Combien de garçons montent sur l’âne de Vaudricourt ?', 'Vingt', ['Deux', 'Sept', 'Aucun, il mord'], 'Son échine s’allonge à chaque passager. Terminus : l’abreuvoir.'],
    ['melusinevouvant', 'En combien de temps Mélusine a-t-elle bâti la tour de Vouvant ?', 'En une nuit', ['En sept ans', 'En un samedi', 'Les travaux sont en cours'], 'Avec trois brassées de pierres et une gorgée d’eau. Votre maçon n’a plus d’excuse.'],
  ];
  const VERDICTS = [
    [10, 'Dix doigts, zéro peur', 'Soit vous avez tout lu, soit vous êtes l’un d’eux. Montrez vos pieds.'],
    [8, 'Vous passerez l’hiver', 'Un meneur de loups vous donnerait du pain. Le basilic, lui, vous attend au tournant.'],
    [5, 'Moitié villageois, moitié casse-croûte', 'Vous savez qu’il faut fuir. Vous ne savez pas toujours dans quel sens.'],
    [2, 'Vous avez suivi la petite lumière', 'Au milieu du marais, quelqu’un vous fait signe avec cinq chandelles.'],
    [0, 'L’Ankou a pris note de votre adresse', 'Wig ha wag. Il manque un coup d’huile sur l’essieu. Il manque aussi vos doigts.'],
  ];
  const boite = document.querySelector('#quiz'), $$ = s => boite.querySelector(s);
  const melanger = t => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const nomDe = id => CREATURES.features.find(f => f.properties.id === id).properties;
  let serie = [], rang = 0, doigts = 10, dernieres = new Set();

  function tirer() {
    const textes = [], pris = new Set();
    for (const q of [...melanger(Q.filter(q => !dernieres.has(q[1]))), ...melanger(Q)]) { // d'abord celles que la partie précédente n'a pas posées
      if (textes.length === 7) break;
      if (!pris.has(q[0])) { pris.add(q[0]); textes.push({ id: q[0], q: q[1], ok: q[2], non: q[3], dire: q[4] }); }
    }
    dernieres = new Set(textes.map(t => t.q));
    // Portraits : seulement les œuvres qui montrent la créature elle-même, avec des intrus de la même famille
    const tous = CREATURES.features.map(f => f.properties);
    const portraits = melanger(tous.filter(c => !c.equivalent && !pris.has(c.id))).slice(0, 3).map(c => {
      const intrus = melanger(tous.filter(x => x !== c && x.famille === c.famille)).concat(melanger(tous.filter(x => x.famille !== c.famille))).slice(0, 3);
      return { id: c.id, image: true, q: 'Qui vous regarde ?', ok: c.nom, non: intrus.map(x => x.nom), dire: `${c.lieu}, ${c.departement}.` };
    });
    const s = melanger(textes);
    [2, 5, 8].forEach((p, i) => s.splice(p, 0, portraits[i]));
    return s;
  }
  const main = () => `<p class="doigts" aria-label="Il vous reste ${doigts} doigts sur 10">${Array.from({ length: 10 }, (_, i) => `<i class="${i < doigts ? '' : 'perdu'}"></i>`).join('')}</p>`;

  function commencer() { serie = tirer(); rang = 0; doigts = 10; poser(); }
  function poser() {
    const s = serie[rang];
    $$('.feuille').innerHTML = `${main()}<p class="rang">Question ${rang + 1} sur 10</p>
      ${s.image ? `<img src="portraits/${s.id}.webp" alt="Portrait à reconnaître">` : ''}
      <h2 tabindex="-1">${s.q}</h2><div class="reponses"></div><div class="suite" aria-live="polite"></div>`;
    for (const r of melanger([s.ok, ...s.non])) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = r; b.onclick = () => repondre(b, r === s.ok);
      $$('.reponses').append(b);
    }
    $$('.feuille').scrollTop = 0; $$('h2').focus({ preventScroll: true });
  }
  function repondre(b, juste) {
    const s = serie[rang];
    if (!juste) { doigts--; b.classList.add('faux'); $$('.doigts').outerHTML = main(); $$('.doigts').classList.add('coupe'); }
    boite.querySelectorAll('.reponses button').forEach(x => { x.disabled = true; if (x.textContent === s.ok) x.classList.add('juste'); });
    $$('.suite').innerHTML = `<p><b>${juste ? 'Exact.' : 'Raté, un doigt en moins.'}</b> ${s.dire}</p><button type="button" class="continuer">${rang === 9 ? 'Voir le verdict' : 'Question suivante'}</button>`;
    const c = $$('.continuer'); c.onclick = () => { rang++; rang < 10 ? poser() : finir(); };
    c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function finir() {
    const [, titre, texte] = VERDICTS.find(v => doigts >= v[0]);
    const voir = melanger(serie)[0].id;
    $$('.feuille').innerHTML = `${main()}<p class="rang">Il vous reste ${doigts} doigt${doigts > 1 ? 's' : ''} sur 10</p><h2 tabindex="-1">${titre}</h2><p class="verdict">${texte}</p>
      <div class="reponses"><button type="button" class="continuer">Rejouer</button><button type="button" id="voir"></button></div>`;
    $$('.continuer').onclick = commencer;
    $$('#voir').textContent = 'Lire la fiche : ' + nomDe(voir).nom;
    $$('#voir').onclick = () => { boite.close(); ouvrir(voir); };
    $$('h2').focus({ preventScroll: true });
  }
  document.querySelector('#ouvrir-quiz').onclick = () => { boite.showModal(); if (!serie.length || rang > 9) commencer(); };
  $$('#fermer-quiz').onclick = () => boite.close();
  boite.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); }); // ne referme pas aussi la fiche
})();
