/* Questionnaire : dix questions tirées au sort. On joue ses dix doigts, une erreur en coûte un.
   Q : [créature, question, bonne réponse, trois mauvaises, explication]. La bonne réponse est toujours en premier ici,
   l'ordre est mélangé à l'affichage. Trois questions « portrait » s'ajoutent à partir des œuvres du site.
   L'image de la créature accompagne chaque question ; CACHES liste celles dont le nom donnerait la réponse. */
const Quiz = (() => {
  const Q = [
    ['quasimodo', 'Pourquoi Quasimodo est-il sourd ?', 'À cause des cloches', ['À cause des pigeons', 'D’un coup de crosse', 'Il fait semblant'], 'Elles lui ont pris l’oreille à quatorze ans. Il ne leur en a jamais voulu.'],
    ['fantomeopera', 'Quelle loge faut-il laisser vide au Palais Garnier ?', 'La loge n° 5', ['La loge n° 13', 'La loge royale', 'Celle derrière le pilier'], 'Elle existe, avec une plaque. Personne ne vérifie s’il vient.'],
    ['belphegor', 'Dans quel musée Belphégor se promène-t-il la nuit ?', 'Le Louvre', ['Le musée Grévin', 'Orsay', 'Le musée de la Carte à jouer'], 'Les gardiens de 1927 n’étaient pas assez payés pour ça.'],
    ['dragonmarcel', 'Avec quoi saint Marcel a-t-il chassé le dragon de Paris ?', 'Trois coups de crosse', ['Une lettre recommandée', 'Un seau d’eau de la Bièvre', 'Un sermon de quatre heures'], 'Puis il l’a mené hors de la ville, par son étole. Le stationnement était déjà difficile.'],
    ['loupsparis', 'Quel était le nom du chef des loups entrés dans Paris en 1439 ?', 'Courtaud', ['Isengrin', 'Gros-Louis', 'Croc-Blanc'], 'Il avait perdu sa queue. On l’a promené mort dans une brouette.'],
    ['squadra', 'Que tend le revenant corse à celui qui croise la Squadra d’Arroza ?', 'Un cierge, qui devient un bras d’enfant', ['Une clé rouillée', 'Un verre de myrte', 'Un formulaire'], 'Il fallait remplir les cruches des morts en novembre. Il avait oublié.'],
    ['vivariu', 'Qui était vraiment la Bête de Vivariu ?', 'Un enfant resté seul dans la forêt', ['Un ours échappé d’un cirque', 'Le curé', 'Un sanglier très mécontent'], 'Il est mort au bout de trois mois parmi les hommes.'],
    ['fullettu', 'De quoi sont faites les mains du Fullettu ?', 'Une en étoupe, une en plomb', ['Deux en bois de châtaignier', 'Une en fromage, une en fer', 'Il n’en a pas'], 'Il frappe les dormeurs. Vous saurez vite laquelle.'],
    ['carcas', 'Qu’a jeté Dame Carcas par-dessus les remparts ?', 'Une truie gavée de blé', ['Son mari', 'Un cassoulet bouillant', 'Une lettre d’insultes'], 'Charlemagne a cru qu’ils avaient trop à manger. Il est reparti.'],
    ['corbinien', 'Que porte l’ours de saint Corbinien ?', 'Les bagages de l’âne qu’il a mangé', ['Une couronne', 'Un tonneau de bière', 'Le saint endormi'], 'Jusqu’à Rome, à pied. Mangé, remplacé.'],
    ['garoubeauce', 'Que met le vacher de Beauce pour devenir loup ?', 'Une large ceinture', ['Un manteau de fourrure', 'Un masque de cuir', 'Rien du tout'], 'Un coup jusqu’au sang l’a délivré. Il en avait encore pour trois ans.'],
    ['nideck', 'Qu’a rapporté la petite géante du Nideck dans son tablier ?', 'Un laboureur avec sa charrue', ['Des cerises', 'Le clocher de Strasbourg', 'Un ours apprivoisé'], 'Son père l’a obligée à tout remettre en place.'],
    ['trianon', 'Qui les deux Anglaises croient-elles avoir vu à Trianon, en 1901 ?', 'Marie-Antoinette', ['Napoléon', 'Molière', 'Leur propre fantôme'], 'Elle dessinait dans l’herbe. Elle a levé la tête.'],
    ['greifenstein', 'Que tient dans sa bouche le crapaud du Greifenstein ?', 'Une clé en or', ['Une bague de fiançailles', 'Un œil', 'Un autre crapaud'], 'Il faut l’embrasser pour l’avoir. Le trésor est toujours là.'],
    ['catacombes', 'Qu’a-t-on retrouvé sur Philibert Aspairt, perdu dans les Catacombes ?', 'Ses clés de portier', ['Une carte du métro', 'Une bougie encore allumée', 'Un crâne à son nom'], 'Onze ans plus tard, à quelques mètres d’une sortie.'],
    ['valsr', 'Qui reste prisonnier du Val sans retour ?', 'Les amants infidèles', ['Les randonneurs sans carte', 'Les voleurs de pommes', 'Les rois de Bretagne'], 'Même en pensée. Ils étaient deux cent cinquante-trois.'],
    ['barenton', 'Que se passe-t-il si l’on verse de l’eau sur la pierre de Barenton ?', 'Un orage éclate', ['Un chêne pousse', 'On devient sourd', 'Rien, c’est une pierre'], 'Et ensuite, un chevalier vient demander des comptes.'],
    ['mees', 'Pourquoi les Pénitents des Mées sont-ils en pierre ?', 'Ils ont trop regardé des prisonnières', ['Ils ont parlé pendant la messe', 'Ils ont mangé de la viande un vendredi', 'Ils attendaient l’autocar'], 'Saint Donat a levé la main. Cent mètres de haut, pour l’éternité.'],
    ['tevennec', 'Que crie la voix du phare de Tévennec ?', '« Va-t’en ! »', ['« Terre ! »', '« Encore un verre ! »', '« Fermez la porte ! »'], 'Plus aucun gardien depuis 1910. Le message est passé.'],
    ['ardente', 'Que cuisait-on parfois sur la Fontaine ardente ?', 'Des œufs', ['Des crapauds', 'Le gratin des moines', 'Des hérétiques'], 'C’est du gaz naturel. Première merveille du Dauphiné.'],
    ['bugarach', 'Que devait-il arriver à Bugarach le 21 décembre 2012 ?', 'Être le seul endroit sauvé de la fin du monde', ['Une éruption volcanique', 'L’arrivée du Tour de France', 'La vente du trésor des cathares'], 'Il y eut surtout des journalistes. La montagne n’a rien fait.'],
    ['masque', 'Selon Voltaire, qu’a jeté le Masque de fer par la fenêtre ?', 'Un plat d’argent avec quelques mots', ['Son masque', 'Une corde', 'Une pomme'], 'Le pêcheur qui l’a trouvé ne savait pas lire. Il a eu de la chance.'],
    ['rochechouart', 'Qu’a fait le lion à la vicomtesse Alix ?', 'Il s’est endormi à ses pieds', ['Il l’a mangée le deuxième jour', 'Il lui a parlé', 'Il s’est enfui par la tour'], 'Avec l’intendant qui avait menti, il a été plus rapide.'],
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
    ['gevaudan', 'Combien de victimes compte la Bête du Gévaudan ?', 'Entre 88 et 124', ['Moins de 10', 'Une trentaine', 'Plus de 1 000'], 'Celle-ci a vraiment tué, de 1764 à 1767. Sans doute plusieurs loups.'],
    ['faramine', 'Une fois plumée, à quoi ressemblait la terrible Bête Faramine ?', 'À moins qu’un poulet', ['À un homme déguisé', 'À un dragon maigre', 'À deux aigles empilés'], 'Beaucoup de plumes, très peu de monstre.'],
    ['youdig', 'Qu’y a-t-il au bord du marais du Youdig, porte de l’enfer bretonne ?', 'Une centrale nucléaire à l’arrêt', ['Un parc aquatique', 'Une abbaye engloutie', 'Un péage'], 'La centrale de Brennilis, dans les monts d’Arrée. Ça ne s’invente pas.'],
    ['jetins', 'Comment démasquer un enfant échangé par les Jetins ?', 'Faire bouillir de l’eau dans des coquilles d’œufs', ['Lui lire l’Évangile à l’envers', 'Le peser le soir et le matin', 'Lui demander sa date de naissance'], 'La chose est si surprise qu’elle se met à parler avec une voix d’adulte.'],
    ['tartaro', 'Comment s’échappe-t-on de la grotte du Tartaro ?', 'Caché sous une peau de mouton', ['En lui racontant une histoire', 'Par la cheminée', 'En disant merci et au revoir'], 'Après lui avoir crevé l’œil avec sa propre broche.'],
    ['meneur', 'Un mendiant du Berry vous demande du pain. Pourquoi accepter ?', 'Il commande peut-être aux loups', ['C’est le roi qui voyage incognito', 'Il vous dira l’heure de votre mort', 'Il fait de très bons sandwichs'], 'Et si deux loups vous raccompagnent, ne trébuchez pas.'],
    ['damepalavas', 'Que crie la Dame blanche de Palavas en 1981 ?', '« Attention au virage ! »', ['« Rendez-moi mon enfant ! »', '« Trop tard ! »', '« Prenez l’autoroute ! »'], 'Puis elle disparaît, portières fermées. Les quatre témoins sont allés tout raconter aux gendarmes.'],
    ['machecroute', 'D’où vient la Mâchecroute, à Lyon ?', 'Du Rhône, sous le pont de la Guillotière', ['D’une boulangerie de Fourvière', 'Des égouts de la Croix-Rousse', 'Du dernier métro'], 'Au Carnaval, on promenait son effigie, puis on la jetait à l’eau.'],
    ['chicheface', 'Pourquoi Chicheface est-elle si maigre ?', 'Elle ne mange que des épouses obéissantes', ['Elle ne mange que le vendredi', 'Elle a perdu ses dents contre une armure', 'Elle partage tout avec la Bigorne'], 'La Bigorne, elle, mange les maris obéissants. Elle est énorme.'],
    ['valentre', 'Qu’a-t-on demandé au Diable pour finir le pont Valentré ?', 'De porter de l’eau dans un crible', ['De compter les pierres à voix haute', 'D’aller à la messe', 'De signer en bas de chaque page'], 'Il a perdu. Pour se venger, il faisait desceller une pierre chaque nuit.'],
    ['roccapina', 'Qu’a demandé le seigneur de Roccapina, par amour ?', 'Mourir ou devenir pierre', ['Un plus gros bateau', 'Une vraie crinière', 'Une chambre avec vue sur la mer'], 'La vue sur la mer, il l’a eue aussi.'],
    ['sposata', 'Qu’avait oublié la mariée de la Sposata chez sa mère ?', 'Un racloir', ['Son voile', 'Son mari', 'La pièce montée'], 'Elle l’a envoyé chercher. C’est une malédiction qui est revenue.'],
    ['orcu', 'Quel secret l’ogre corse a-t-il livré aux bergers ?', 'La recette du brocciu', ['L’emplacement d’un trésor', 'Le moyen de voler', 'Un raccourci vers Bastia'], 'Ils l’ont écouté jusqu’au bout, puis ils l’ont tué. Bon appétit.'],
    ['lupeux', 'Le Lupeux ricane dans le noir. Que faut-il faire ?', 'Se taire', ['Lui demander ce qu’il y a', 'Rire plus fort que lui', 'Applaudir'], 'À la troisième question, il vous emmène voir l’étang. De près.'],
    ['argouges', 'Quel mot fallait-il ne jamais dire devant la fée d’Argouges ?', '« Mort »', ['« Balai »', '« Belle-mère »', '« Samedi »'], 'Son mari l’a lâché un jour de fête, par impatience.'],
    ['vaudricourt', 'Combien de garçons montent sur l’âne de Vaudricourt ?', 'Vingt', ['Deux', 'Sept', 'Aucun, il mord'], 'Son échine s’allonge à chaque passager. Terminus : l’abreuvoir.'],
    ['melusine', 'En combien de temps Mélusine a-t-elle bâti la tour de Vouvant ?', 'En une nuit', ['En sept ans', 'En un samedi', 'Les travaux sont en cours'], 'Avec trois brassées de pierres et une gorgée d’eau. Votre maçon n’a plus d’excuse.'],
    ['tarasque', 'Qu’a noué sainte Marthe au cou de la Tarasque ?', 'Une ceinture', ['Une cloche', 'Un collier d’ail', 'Une laisse à enrouleur'], 'La bête l’a suivie, douce comme un chien. C’est la foule qui l’a tuée.'],
    ['graoully', 'Où vivaient les serpents du Graoully, à Metz ?', 'Dans l’amphithéâtre romain', ['Dans les caves à mirabelle', 'Sous la gare', 'Dans le chœur de la cathédrale'], 'Leur souffle empoisonnait l’air jusqu’aux portes de la ville.'],
    ['gargouille', 'Qui a aidé saint Romain contre la Gargouille de Rouen ?', 'Un condamné à mort', ['Le bourreau', 'Trois moines ivres', 'Un marchand de cidre'], 'Il n’avait plus rien à perdre. En souvenir, le clergé graciait un condamné chaque année, jusqu’en 1790.'],
    ['grandgoule', 'Avec quoi un condamné a-t-il affronté la Grand’Goule ?', 'Un masque de verre', ['Une louche bénite', 'Un miroir de poche', 'Le sabre de l’évêque'], 'Le verre s’est brisé. Il a tué la bête, et son haleine l’a tué.'],
    ['coulobre', 'Quel poète aurait tué un Coulobre pour protéger Laure ?', 'Pétrarque', ['Ronsard', 'François Villon', 'Frédéric Mistral'], 'D’un coup d’épée. Laure est morte quand même, de la peste.'],
    ['batz', 'Comment saint Paul Aurélien s’est-il débarrassé du serpent de Batz ?', 'Il lui a ordonné de sauter à la mer', ['Il l’a endormi avec un sermon', 'Il l’a échangé contre une vache', 'Il l’a noyé dans le chouchen'], 'Le serpent a obéi, tenu en laisse par une étole.'],
    ['herensuge', 'Combien de têtes a l’Herensuge ?', 'Sept', ['Trois', 'Neuf', 'Une, mais très grande'], 'Sept têtes, un seul ventre. Le repas dure longtemps.'],
    ['peutebete', 'Par où coule l’eau de la fontaine d’Aujeurres ?', 'Par la gueule de la Peute-Bête', ['Par le nez de saint Georges', 'Par l’œil d’un cheval', 'Par un trou de la mairie'], '« Peute » veut dire laide, et mauvaise. Les gens y boivent depuis des siècles.'],
    ['malebete', 'Pourquoi l’église d’Angles a-t-elle une petite porte de côté ?', 'Pour éviter le regard de la Malebête', ['Pour faire entrer les vaches', 'Pour les retardataires', 'Parce que le curé était petit'], 'Pétrifiée en haut du clocher, elle se nourrit de la beauté de celles qui croisent son regard.'],
    ['carcolh', 'Qu’est-ce que Lou Carcolh, sous la colline d’Hastingues ?', 'Un escargot géant et velu', ['Un crabe à deux têtes', 'Une taupe aveugle', 'Un dragon sans dents'], 'Il n’a pas besoin de courir. Ses tentacules dépassent du trou.'],
    ['ganipote', 'Que fait la Ganipote quand elle vous attrape ?', 'Elle monte sur votre dos et pèse de plus en plus', ['Elle vous rase la tête', 'Elle vous vole vos chaussures', 'Elle vous récite les vêpres'], 'On finit étouffé, à cent mètres de chez soi.'],
    ['raimbaud', 'Comment Raimbaud est-il redevenu un homme ?', 'Un bûcheron lui a coupé un pied', ['Il a mangé une hostie', 'Une bergère l’a embrassé', 'Il a payé ses impôts'], 'Il a même remercié le bûcheron.'],
    ['mallet', 'Que jeter devant le Cheval Mallet pour lui échapper ?', 'Six pièces marquées d’une croix', ['Un sac d’avoine', 'Une botte de poireaux', 'Son propre chapeau'], 'Une médaille de saint Benoît marche aussi. Ne montez pas en selle, de toute façon.'],
    ['gauvin', 'Où une femme de Chamblay a-t-elle croisé le Cheval Gauvin ?', 'Au cimetière', ['Au marché', 'Dans son lit', 'À la foire aux chevaux'], 'Le voir annonce une mort. Le monter en provoque une.'],
    ['korrigan', 'Que devient l’or des korrigans le lendemain ?', 'Des feuilles mortes ou du crin', ['Du plomb', 'Des galettes de sarrasin', 'Des pièces d’un euro'], 'Et si on vous invite à danser, vous avez mieux à faire.'],
    ['fradet', 'Pourquoi les chevaux du fermier vendéen sont-ils épuisés au matin ?', 'Le farfadet les a montés toute la nuit', ['Ils ont rêvé du Gévaudan', 'Ils sont somnambules', 'On leur a servi du café'], 'Déménager ne sert à rien : il est déjà sur la charrette.'],
    ['nuton', 'Comment payait-on les Nutons pour réparer les chaussures ?', 'Avec un pain', ['Avec un lacet neuf', 'Avec une chanson', 'En trois fois sans frais'], 'On laissait tout devant la grotte le soir. Au matin, c’était fait.'],
    ['annequin', 'Vous voyez une petite lumière dans les bois de Puilly. Que faire ?', 'Revenir sur ses pas', ['La suivre', 'Lui demander du feu', 'Souffler dessus'], 'Elle recule juste assez pour que vous avanciez. Et le sol devient mou.'],
    ['bugulnoz', 'Pourquoi le Bugul-noz crie-t-il ?', 'Pour vous prévenir de sa laideur', ['Parce qu’on marche sur son chapeau', 'Pour appeler ses moutons', 'Il s’est coincé un doigt'], 'Son visage est si affreux qu’il préfère que vous partiez. C’est presque gentil.'],
    ['hommerouge', 'Quel palais parisien le Petit Homme rouge hantait-il ?', 'Les Tuileries', ['Versailles', 'L’Élysée', 'Le palais de Tokyo'], 'Il apparaissait avant chaque malheur. Le palais a brûlé en 1871.'],
    ['houeran', 'Que porte le Houéran à l’endroit où il s’assoit ?', 'Une tête de bouc', ['Une queue de renard', 'Un coussin', 'Une bouche qui parle'], 'Et il ramasse les braises à pleines mains.'],
    ['reuze', 'Qu’a fait l’évêque Éloi du géant Allowyn, blessé sur la plage de Dunkerque ?', 'Il l’a soigné et baptisé', ['Il l’a salé', 'Il l’a vendu aux Flamands', 'Il l’a transformé en phare'], 'Le géant a ensuite construit les remparts contre son propre peuple.'],
    ['melusine', 'Qu’annonçaient les cris de Mélusine à Sassenage ?', 'Une mort dans la famille', ['Une avalanche', 'Un mariage', 'L’heure du bain'], 'Ses larmes, elles, soignaient les yeux.'],
    ['dahut', 'Qu’a volé Dahut à son père pendant qu’il dormait ?', 'La clé des portes de la mer', ['Sa couronne', 'Son cheval', 'Sa part de kouign-amann'], 'La ville d’Ys était plus basse que l’océan. Mauvaise idée.'],
    ['leberou', 'Combien de clochers le Lébérou doit-il passer en une nuit ?', 'Sept', ['Un seul, mais très haut', 'Treize', 'Aucun, il a le vertige'], 'S’il n’y arrive pas avant l’aube, il ne redevient pas un homme.'],
    ['simiot', 'À quoi ressemblaient les Simiots d’Arles-sur-Tech ?', 'À des singes', ['À des chèvres', 'À des chats volants', 'À des champignons'], 'Personne n’a jamais expliqué ce qu’ils faisaient dans les Pyrénées.'],
    ['ro', 'Combien de flèches a-t-il fallu contre le Rô ?', 'Sept', ['Une, mais en argent', 'Trois', 'Cent quarante-quatre'], 'Deux dans les yeux, deux dans les oreilles, deux dans les narines, une pour clouer les lèvres.'],
    ['mahwot', 'Que veut dire une sortie du Mahwot hors de la Meuse ?', 'Un malheur se prépare', ['Il va pleuvoir', 'La pêche est ouverte', 'Il cherche une compagne'], 'Guerre, peste ou deuil. Il ne se dérange jamais pour rien.'],
    ['comminges', 'Comment le monstre de Comminges attirait-il ses victimes ?', 'En imitant les pleurs d’un bébé', ['En jouant de la flûte', 'Avec un étal de saucissons', 'En faisant le mort'], 'Il est toujours pendu au mur de la cathédrale. C’est un vrai crocodile.'],
    ['tonneville', 'Que découvre le cavalier quand la Demoiselle de Tonneville sourit ?', 'Des dents d’une longueur démesurée', ['Une moustache', 'Un billet de dette', 'Qu’il est déjà marié'], 'La suite se passe au milieu de l’étang.'],
    ['hellequin', 'Qui le prêtre Walchelin reconnaît-il dans la Mesnie Hellequin ?', 'Des gens qu’il a enterrés', ['Les douze apôtres', 'Le roi d’Angleterre', 'Toute sa belle-famille'], 'L’un d’eux l’a pris à la gorge. Il en a gardé la brûlure.'],
    ['gargantua', 'Pourquoi Gargantua s’est-il cassé une dent au bord de la Rance ?', 'Il a mordu un caillou à la place d’un bébé', ['Il a croqué une huître fermée', 'Il a voulu manger le menhir', 'Son frère lui a jeté une enclume'], 'La « dent » est un menhir de Saint-Suliac.'],
    ['dameverte', 'Que fait la Dame verte au-dessus du Saut des Cuves ?', 'Elle vous balance par les cheveux', ['Elle vous vend du miel', 'Elle vous apprend à nager', 'Elle prend la pose'], 'Puis elle vous repose où elle vous a trouvé, en riant.'],
    ['moinesaire', 'Un homme se noie dans la rade de Cherbourg et crie « Sauve la vie ! ». Que faire ?', 'Rentrer sans lui tendre la main', ['Lui lancer une bouée', 'Sauter à l’eau', 'Lui demander son nom'], 'Si c’est le Moine de Saire, il vous tirera au fond. Si c’est un vrai baigneur, appelez le 196.'],
    ['tantearie', 'Quels pieds a la Tante Arie ?', 'Des pieds d’oie', ['Des sabots d’âne', 'Des pieds en pain d’épices', 'Elle n’en a pas'], 'Des curieux ont répandu de la cendre derrière elle pour le savoir.'],
    ['lupins', 'Que crient les lubins en s’enfuyant ?', '« Robert est mort ! »', ['« Au loup ! »', '« C’est pas nous ! »', '« Rendez le mouton ! »'], 'Personne ne sait qui est Robert. C’est peut-être mieux ainsi.'],
    ['traicousse', 'À quoi ressemble la Traîcousse des Ardennes ?', 'À un crabe d’un mètre aux dents de requin', ['À une loutre barbue', 'À une vieille bassine', 'À un brochet à pattes'], 'Elle attend dans les trous d’eau. Et recrache ce qu’elle ne digère pas.'],
    ['lebraude', 'Combien de fois par jour respire la salamandre qu’on appelle le Souffle ?', 'Une seule fois', ['Sept fois', 'Toutes les heures', 'Jamais, elle boude'], 'Tout ce que touche son haleine tombe raide.'],
    ['grandveneur', 'Quel roi a entendu le Grand Veneur à Fontainebleau ?', 'Henri IV', ['Louis XIV', 'Charlemagne', 'Napoléon III'], '« M’attendez-vous ? », « M’entendez-vous ? » ou « Amendez-vous ! » : la cour n’a jamais tranché.'],
    ['drape', 'Où Lou Drapé emmène-t-il les enfants d’Aigues-Mortes ?', 'Personne ne l’a jamais su', ['À la plage', 'Chez leur grand-mère', 'Au paradis des poneys'], 'Il part vers les marais. Son dos s’allonge à chaque passager.'],
    // Outre-mer
    ['soucougnan', 'Où le soucougnan accroche-t-il sa peau avant de s’envoler ?', 'Aux branches d’un fromager', ['Au portemanteau', 'À la porte de l’église', 'Sur le dos d’un âne'], 'Ajoutez du sel et du piment, puis cachez-vous.'],
    ['diablesse', 'Pourquoi la Diablesse marche-t-elle un pied dans l’herbe ?', 'Pour cacher un sabot', ['Pour ne pas user sa chaussure', 'Elle boite depuis l’enfance', 'Elle cherche une clé'], 'Regardez les chaussures avant le visage.'],
    ['cyparis', 'Qu’est-ce qui a sauvé Cyparis en 1902 ?', 'Son cachot', ['Une barque', 'Un chapeau mouillé', 'Le curé'], 'Trente mille habitants sont morts en une minute.'],
    ['diamant', 'Qu’est-ce que la marine anglaise a inscrit sur la liste de ses navires ?', 'Un rocher', ['Une église', 'Une baleine', 'Une auberge'], 'Il ne bougeait pas et ne coulait pas.'],
    ['partage', 'Comment a-t-on partagé l’île de Saint-Martin, selon la légende ?', 'En marchant autour, chacun de son côté', ['Aux dés', 'À la corde', 'En la sciant'], 'Le genièvre du Hollandais n’a pas aidé.'],
    ['maskilili', 'Où mènent les traces du Maskilili ?', 'À l’opposé de l’endroit où il est allé', ['Au trésor', 'Chez sa mère', 'Nulle part, il vole'], 'Il a les pieds à l’envers.'],
    ['labuse', 'Qu’a lancé La Buse à la foule avant d’être pendu ?', 'Un message chiffré', ['Son chapeau', 'Des pièces', 'Son perroquet'], 'On creuse toujours.'],
    ['fournaise', 'Où la lave s’est-elle arrêtée en 1977, à Sainte-Rose ?', 'Juste après la porte de l’église', ['Au bar', 'Devant un chien', 'À la mairie, au guichet'], 'Puis elle s’est écartée en deux.'],
    ['kerguelen', 'Que manquait-il à la découverte de Kerguelen ?', 'Y avoir mis le pied', ['Un drapeau', 'Le roi', 'Des pingouins'], 'On lui a demandé des nouvelles des diamants.'],
    ['hina', 'D’où vient le cocotier, en Polynésie ?', 'De la tête d’une anguille', ['D’une larme de tortue', 'D’un os de baleine', 'D’une erreur de livraison'], 'Les deux yeux et la bouche y sont encore.'],
    ['kanake', 'Qu’a posé la lune sur le rocher, dans le récit de Téâ Kanaké ?', 'Une de ses dents', ['Son ombre', 'Un œuf', 'Une lampe'], 'Il en est sorti des lézards, des anguilles et un homme.'],
  ];
  const VERDICTS = [
    [10, 'Dix doigts, zéro peur', 'Soit vous avez tout lu, soit vous êtes l’un d’eux. Montrez vos pieds.'],
    [8, 'Vous passerez l’hiver', 'Un meneur de loups vous donnerait du pain. Le basilic, lui, vous attend au tournant.'],
    [5, 'Moitié villageois, moitié casse-croûte', 'Vous savez qu’il faut fuir. Vous ne savez pas toujours dans quel sens.'],
    [2, 'Vous avez suivi la petite lumière', 'Au milieu du marais, quelqu’un vous fait signe avec cinq chandelles.'],
    [0, 'L’Ankou a pris note de votre adresse', 'Wig ha wag. Il manque un coup d’huile sur l’essieu. Il manque aussi vos doigts.'],
  ];
  const CACHES = new Set(['chairsalee']);
  const boite = document.querySelector('#quiz'), $$ = s => boite.querySelector(s);
  const melanger = t => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  /* Le territoire du quiz est réglé à part de la carte : au départ, le pays d'où le visiteur se connecte (Pays.chezLui),
     puis ce qu'il choisit dans le volet de côté : le monde, un continent, un pays ou un territoire (om).
     Un continent et le monde piochent chaque partie dans quatre pays au plus : inutile de tout charger. */
  let portee = { code: Pays.chezLui(), om: null }, lot = new Map(), membres = [];
  const nomDe = id => lot.get(id);
  const nomPortee = () => portee.om ? Pays.OUTRE_MER[portee.om].nom : portee.code === 'monde' ? 'Le monde entier' : Pays.FICHES[portee.code].nom;
  function choisirMembres() {
    const l = portee.code === 'monde' ? Object.keys(Pays.LISTE) : Pays.membresDe(portee.code), poids = p => Math.sqrt(Pays.LISTE[p].creatures + Pays.LISTE[p].lieux); // les pays fournis sortent plus souvent
    return l.map(p => [Math.random() ** (1 / poids(p)), p]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]);
  }
  // Les fiches des pays joués, dans la langue affichée
  function lireLot() {
    lot = new Map();
    for (const p of membres) for (const { properties: f } of DONNEES[p].creatures.features) {
      const t = Langue.fiche(f.id) || [], region = p === 'fr' ? f.departement : DONNEES[p].ui?.[Langue.code()]?.[f.departement] ?? T(f.departement);
      lot.set(f.id, { id: f.id, pays: p, famille: f.famille, equivalent: f.equivalent, code: f.code_dep, nom: t[0] || f.nom, lieu: t[4] || f.lieu, region: membres.length > 1 && p !== 'xw' ? `${region}, ${T(Pays.LISTE[p].nom)}` : region });
    }
  }
  // La France a ses questions ici et dans langues/xx.js ; les autres pays dans leur fichier
  const propre = p => p === 'fr' ? { questions: LANGUES[Langue.code()]?.quiz || Q, verdicts: LANGUES[Langue.code()]?.verdicts || VERDICTS } : DONNEES[p].quiz[Langue.code()] || DONNEES[p].quiz.en;
  const dIci = id => !portee.om || lot.get(id)?.code === portee.om; // un territoire passe d'abord ; s'il est trop petit, son pays complète
  function questions() { // une question de chaque pays à tour de rôle
    const l = membres.map(p => melanger(propre(p).questions)), t = [];
    for (let i = 0; l.some(x => i < x.length); i++) for (const x of l) if (x[i]) t.push(x[i]);
    return t.sort((a, b) => dIci(b[0]) - dIci(a[0]));
  }
  const verdicts = () => propre(melanger(membres)[0]).verdicts;
  let serie = [], rang = 0, doigts = 10, dernieres = new Set();

  function tirer() {
    const ici = portee.om ? [...lot.keys()].filter(dIci).length : 0; // un territoire a peu de questions écrites : plus de portraits, pour rester chez lui
    const ecrites = portee.om ? new Set(questions().filter(q => dIci(q[0])).map(q => q[0])).size : 7, nbTextes = portee.om ? Math.min(7, Math.max(ecrites, 10 - ici)) : 7;
    const textes = [], pris = new Set(), toutes = questions(), neuves = toutes.filter(q => !dernieres.has(q[1]));
    for (const q of [...neuves, ...toutes]) { // d'abord celles que la partie précédente n'a pas posées
      if (textes.length === nbTextes) break;
      if (!pris.has(q[0])) { pris.add(q[0]); textes.push({ id: q[0], q: q[1], ok: q[2], non: q[3], dire: q[4] }); }
    }
    for (const q of toutes) if (textes.length < nbTextes && !textes.some(t => t.q === q[1])) textes.push({ id: q[0], q: q[1], ok: q[2], non: q[3], dire: q[4] });
    dernieres = new Set(textes.map(t => t.q));
    // Portraits : seulement les œuvres qui montrent la créature elle-même, avec des intrus de la même famille
    const tous = [...lot.values()];
    const sorte = c => FAMILLES[c.famille].sorte || 'bete';
    const libres = melanger(tous).sort((a, b) => dIci(b.id) - dIci(a.id) || !!a.equivalent - !!b.equivalent || pris.has(a.id) - pris.has(b.id)); // un petit pays n'a pas dix fiches
    const portraits = libres.slice(0, 10 - textes.length).map(c => {
      const intrus = melanger(tous.filter(x => x !== c && x.famille === c.famille)).concat(melanger(tous.filter(x => x.famille !== c.famille && sorte(x) === sorte(c)))).concat(melanger(tous.filter(x => sorte(x) !== sorte(c)))).filter((x, i, l) => x.nom !== c.nom && l.findIndex(y => y.nom === x.nom) === i).slice(0, 3);
      return { id: c.id, portrait: true, q: T(sorte(c) === 'lieu' ? 'Où êtes-vous ?' : 'Qui vous regarde ?'), ok: c.nom, non: intrus.map(x => x.nom), dire: `${c.lieu}, ${c.region}.` };
    });
    if (portraits.length !== 3) return melanger([...textes, ...portraits]);
    const s = melanger(textes);
    [2, 5, 8].forEach((p, i) => s.splice(p, 0, portraits[i]));
    return s;
  }
// Les deux mains, vues de dos, pouces au centre. Un doigt : [x et y de sa racine, inclinaison, longueur, largeur], du petit doigt au pouce.
  const DOIGTS = [[15, 57, -17, 27, 9.6], [26.5, 51, -7, 36, 10.6], [38.5, 49, 1, 40, 11], [50.5, 51.5, 9, 35, 10.8], [59, 71, 46, 29, 12]];
  function doigt([x, y, a, l, w], perdu) {
    const r = w / 2, b = r * 1.08, o = r * 0.52, m = 7; // m : hauteur du moignon
    return `<g transform="translate(${x} ${y}) rotate(${a})">` + (perdu
      ? `<path class="peau" d="M${-b} 9V${-m}H${b}V9z"/><ellipse class="plaie" cy="${-m}" rx="${b}" ry="2.5"/><circle class="peau" cy="${-m}" r="1.3"/><path class="plaie" d="M${1.2 - b} ${1 - m}q.4 5 1.2 7q1-2 1-6M1 ${1.6 - m}q.5 6 1.5 9q1.2-3 .9-9"/>`
      : `<path class="peau" d="M${-b} 9C${-b} 2 ${-r * 0.94} ${-l * 0.34} ${-r} ${-l * 0.42}S${-r * 0.86} ${-l * 0.7} ${-r * 0.86} ${r - l}A${r * 0.86} ${r * 0.95} 0 0 1 ${r * 0.86} ${r - l}C${r * 0.86} ${-l * 0.7} ${r} ${-l * 0.55} ${r} ${-l * 0.42}S${b} 2 ${b} 9z"/><path class="ongle" d="M${-o} ${r * 1.75 - l}V${r * 0.95 - l}A${o} ${r * 0.6} 0 0 1 ${o} ${r * 0.95 - l}V${r * 1.75 - l}Q0 ${r * 2.15 - l} ${-o} ${r * 1.75 - l}z"/><path class="pli" d="M${-r * 0.55} ${-l * 0.46}q${r * 0.55} -1.5 ${r * 1.1} 0M${-r * 0.5} ${-l * 0.41}q${r * 0.5} -1.2 ${r} 0"/>`) + '</g>';
  }
  const dessinerMain = (reste, droite) => `<g transform="${droite ? 'translate(184 0) scale(-1 1)' : ''}">${[4, 0, 1, 2, 3].map(i => doigt(DOIGTS[i], !reste.includes(i))).join('')}<path class="peau" d="M10 55C8 66 11 78 17 88L18.5 104H47L48.5 92C55 87 63 80 67 71L60 62L56 50C48 45 20 45 10 55z"/><path class="pli" d="M27 63L28.5 74M38 61L38 73M48.5 63L46 74"/></g>`;
  // On perd d'abord la main droite, du petit doigt vers le pouce, puis la gauche
  const ORDRE = [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [1, 3], [1, 2], [1, 1], [1, 0]];
  const main = () => { const la = c => ORDRE.slice(0, doigts).filter(o => o[0] === c).map(o => o[1]); return `<p class="doigts" role="img" aria-label="${T('Il vous reste {n} doigts sur 10', { n: doigts })}"><svg viewBox="0 6 184 98" aria-hidden="true">${dessinerMain(la(0))}${dessinerMain(la(1), true)}</svg></p>`; };

  // La créature dont on parle : son œuvre, et son nom quand il ne donne pas la réponse
  function tableau(s, muette) {
    const c = nomDe(s.id), [x, y] = DONNEES[c.pays].cadrages[s.id] || [50, 30];
    return `<figure><img src="portraits/${s.id}.webp" alt="${muette ? T('Image à reconnaître') : c.nom.replace(/"/g, '')}" style="object-position:${x}% ${y}%"><figcaption${muette ? ' hidden' : ''}><b>${c.nom}</b>${c.lieu}</figcaption></figure>`;
  }
  // En tête : les mains, le territoire joué (il ouvre le volet de côté) et le numéro de la question
  const entete = texte => `<div class="haut">${main()}<div class="cote"><button type="button" class="territoire" aria-expanded="false" aria-label="${T('Territoire du quiz')} : ${T(nomPortee())}" title="${T('Territoire du quiz')}">${portee.code === 'monde' ? GLOBE : portee.om ? Drapeau(Pays.OUTRE_MER[portee.om].pays + '-' + portee.om) : Monde.dessin(portee.code)}<b>${T(nomPortee())}</b>${Monde.CHEVRON}</button><p class="rang">${texte}</p></div></div>`;
  const GLOBE = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c-7 6-7 13 0 19M12 2.5c7 6 7 13 0 19"/></svg>';
  let langueJouee, attente = false, repondu = false, essai = 0;
  async function commencer() {
    const n = ++essai; langueJouee = Langue.code(); Ambiance.bruit('page'); serie = []; rang = 0; doigts = 10; attente = false; membres = choisirMembres();
    if (membres.some(p => !DONNEES[p])) {
      const annoncer = (t, bouton = '') => { $$('.feuille').className = 'feuille en-jeu'; $$('.feuille').innerHTML = `${entete(t)}${bouton}`; };
      annoncer(T('Préparation des questions…'));
      try { await Promise.all(membres.map(Pays.charger)); } catch {
        if (n === essai) { annoncer(T('Pas de connexion. Réessayez.'), `<div class="reponses"><button type="button" class="continuer">${T('Rejouer')}</button></div>`); $$('.continuer').onclick = commencer; }
        return;
      }
      if (n !== essai) return; // un autre territoire a été choisi entre-temps
    }
    lireLot(); serie = tirer(); poser();
  }
  // Le volet de côté : la même liste que « Continent et pays »
  const choix = boite.querySelector('.du-quiz'), plis = {};
  const choixOuvert = () => !choix.hidden;
  const ecrireChoix = () => { const v = choix.querySelector('.volet'), h = v?.scrollTop || 0; choix.innerHTML = `<div class="volet" role="group" aria-label="${T('Territoire du quiz')}"><h2>${T('Territoire du quiz')}</h2>${Monde.liste({ ...portee, ...plis, monde: true })}</div>`; choix.firstChild.scrollTop = h; };
  function fermerChoix() { if (!choixOuvert()) return; choix.hidden = true; $$('.territoire')?.setAttribute('aria-expanded', false); $$('.territoire')?.focus({ preventScroll: true }); }
  function ouvrirChoix() {
    plis.continent = Pays.FICHES[portee.code]?.continent; plis.ailleurs = portee.om ? portee.code : null;
    choix.hidden = false; ecrireChoix(); $$('.territoire').setAttribute('aria-expanded', true); choix.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' });
  }
  choix.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset, plier = (cle, v) => { plis[cle] = plis[cle] === v ? null : v; ecrireChoix(); choix.querySelector(`[data-${cle}="${v}"]`).focus({ preventScroll: true }); Ambiance.bruit('page'); };
    if (d.continent) return plier('continent', d.continent);
    if (d.ailleurs) return plier('ailleurs', d.ailleurs);
    const n = 'monde' in d ? { code: 'monde', om: null } : d.om ? { code: Pays.OUTRE_MER[d.om].pays, om: d.om } : { code: d.pays, om: null };
    const pareil = n.code === portee.code && n.om === portee.om; portee = n; fermerChoix(); if (!pareil || !serie.length) commencer();
  };
  function poser() {
    attente = repondu = false;
    const s = serie[rang];
    $$('.feuille').className = 'feuille en-jeu';
    $$('.feuille').innerHTML = `${entete(T('Question {n} sur 10', { n: rang + 1 }))}
      ${tableau(s, s.portrait || CACHES.has(s.id))}
      <h2 tabindex="-1">${s.q}</h2><div class="reponses"></div>`;
    for (const r of melanger([s.ok, ...s.non])) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = r; b.onclick = () => { if (!repondu) repondre(b, r === s.ok); };
      $$('.reponses').append(b);
    }
    if (serie[rang + 1]) new Image().src = `portraits/${serie[rang + 1].id}.webp`; // la suivante est prête d'avance
    $$('.feuille').scrollTop = 0; $$('h2').focus({ preventScroll: true });
  }
  /* L'explication s'écrit sur l'image : les mains, la question et les quatre choix ne bougent pas, rien ne défile.
     On passe à la suite en touchant l'écran n'importe où, choix compris. */
  function repondre(b, juste) {
    const s = serie[rang], c = nomDe(s.id); repondu = true;
    Ambiance.effet(juste ? 'juste' : 'faux');
    if (!juste) { doigts--; b.classList.add('faux'); $$('.doigts').outerHTML = main(); $$('.doigts').classList.add('coupe'); }
    boite.querySelectorAll('.reponses button').forEach(x => { x.setAttribute('aria-disabled', true); if (x.textContent === s.ok) x.classList.add('juste'); });
    $$('figure').classList.add(juste ? 'juste' : 'faux');
    const f = $$('figcaption'); f.hidden = false; f.setAttribute('aria-live', 'polite');
    f.innerHTML = `<b>${c.nom}</b><p><strong>${T(juste ? 'Exact.' : 'Raté, un doigt en moins.')}</strong> ${s.dire}</p>`;
    $$('.feuille').classList.add('repondu');
    $$('.rang').textContent = T('Touchez l’écran pour continuer');
    setTimeout(() => { attente = true; }, 350); // le toucher qui vient de répondre ne compte pas
  }
  function suivante() { attente = false; rang++; rang < 10 ? poser() : finir(); }
  function finir() {
    const [, titre, texte] = verdicts().find(v => doigts >= v[0]);
    const voir = melanger(serie)[0].id;
    $$('.feuille').className = 'feuille';
    $$('.feuille').innerHTML = `${entete(T(doigts > 1 ? 'Il vous reste {n} doigts sur 10' : 'Il vous reste {n} doigt sur 10', { n: doigts }))}<h2 tabindex="-1">${titre}</h2><p class="verdict">${texte}</p>
      ${tableau({ id: voir })}
      <div class="reponses"><button type="button" class="continuer">${T('Rejouer')}</button><button type="button" id="voir"></button></div>`;
    $$('.continuer').onclick = commencer;
    $$('#voir').textContent = T('Lire la fiche : {n}', { n: nomDe(voir).nom });
    $$('#voir').onclick = async () => { boite.close(); if (!parId.has(voir)) await changerPays(Pays.paysDe(voir)).catch(() => dire(T('Pas de connexion. Réessayez.'))); if (parId.has(voir)) ouvrir(voir); };
    $$('h2').focus({ preventScroll: true });
  }
  document.querySelector('#ouvrir-quiz').onclick = () => { boite.showModal(); Ambiance.attenuer(true); if (!serie.length || rang > 9 || langueJouee !== Langue.code()) commencer(); };
  boite.addEventListener('close', () => { choix.hidden = true; Ambiance.attenuer(false); });
  boite.addEventListener('click', e => {
    if (e.target.closest('.territoire')) { choixOuvert() ? fermerChoix() : ouvrirChoix(); return Ambiance.bruit('clic'); }
    if (e.target.closest('.du-quiz') || !e.target.isConnected) return; // la liste se réécrit quand on la déplie
    if (choixOuvert() && !e.target.closest('#fermer-quiz')) return fermerChoix();
    if (attente && !e.target.closest('#fermer-quiz')) { e.preventDefault(); suivante(); }
  });
  $$('#fermer-quiz').onclick = () => boite.close();
  boite.addEventListener('cancel', e => { if (choixOuvert()) { e.preventDefault(); fermerChoix(); } });
  boite.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); if (choixOuvert()) { e.preventDefault(); fermerChoix(); } } // ne referme pas aussi la fiche
    else if (attente && !choixOuvert() && (e.key === 'Enter' || e.key === ' ') && !document.activeElement.matches('#fermer-quiz, .territoire')) { e.preventDefault(); suivante(); }
  });
  return { choixOuvert, fermerChoix };
})();
