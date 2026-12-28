/* Les cris : quel son joue quand on ouvre une créature ou un lieu. Fichiers dans sons/cris/ (id.mp3).
   Chaque famille a ses sons ; une créature très typée (bouc, âne, charrette de l'Ankou...) a d'abord les siens.
   À chaque clic, on passe au son suivant de la liste. */
const CRIS = {
  dragon: ['dragon1', 'dragon2', 'dragon3', 'dragon4', 'dragon_feu'],
  serpent: ['serpent1', 'serpent2', 'serpent3', 'serpent4'], // famille « Dragons et serpents » : les rampants sifflent
  bete: ['fauve1', 'fauve2', 'loup1'],
  cheval: ['cheval1', 'cheval2', 'cheval3', 'cheval4'],
  lutin: ['lutin1', 'lutin2', 'lutin3', 'lutin4'],
  fee: ['fee1', 'fee2', 'fee3', 'fee4'],
  geant: ['geant1', 'geant2', 'geant3', 'geant4'],
  spectre: ['spectre1', 'spectre2', 'spectre3', 'spectre4'],
  figure: ['spectre4', 'spectre2'],
  marin: ['lac1', 'serpent_mer1', 'lac3', 'serpent_mer3'], // la mer a ses propres sons (composer_mer.py)
  // lieux (composer_lieux.py)
  chateau: ['chateau1', 'chateau2', 'chateau3'], sacre: ['sacre1', 'sacre2', 'sacre3'], foret: ['foret1', 'foret2', 'foret3'],
  eau: ['eau1', 'eau2', 'eau3'], pierre: ['pierre1', 'pierre2', 'pierre3'], ville: ['ville1', 'ville2', 'ville3'],
  navire: ['navire1', 'navire2', 'navire3', 'navire4'], ile: ['ile1', 'ile2', 'ile3'],
};
const loups = ['loup2', 'loup1', 'loup3'], eaux = ['dragon_eau1', 'dragon_eau2', 'dragon3'], mer = ['fee_mer1', 'fee_mer2', 'fee3'];
const CRIS_PROPRES = {
  // serpents
  vouivre: CRIS.serpent, vivre: CRIS.serpent, isabit: CRIS.serpent, dard: CRIS.serpent, arassas: CRIS.serpent,
  basilic: ['basilic', 'serpent1', 'serpent4'], herensuge: ['serpent3', 'dragon4', 'dragon2'], coulobre: ['serpent3', 'dragon3', 'dragon1'], graoully: ['dragon2', 'serpent3', 'dragon4'],
  batz: ['serpent_mer2', 'serpent_mer3', 'serpent_mer1'], ro: ['serpent_mer3', 'serpent_mer1', 'serpent_mer2'], kerguelen: ['ile2', 'banquise'],
  // dragons des fleuves, souffles
  drac: eaux, gargouille: eaux, grandgoule: eaux, machecroute: eaux, mahwot: eaux, comminges: eaux, tarasque: ['dragon1', 'dragon_eau1', 'dragon4'],
  lebraude: ['dragon_feu', 'dragon3'],
  // bêtes
  gevaudan: ['loup1', 'loup3', 'loup2'], vosges: loups, ganipote: loups, voirloup: loups, raimbaud: loups, leberou: loups, lupins: loups,
  faramine: ['corbeau1', 'corbeau2', 'fauve1'], bitard: ['corbeau2', 'corbeau1'], dahu: ['chevre1', 'chevre2'], matagot: ['chat1', 'chat2'], grandbete: ['taureau1', 'taureau2'],
  carcolh: ['baveux1', 'baveux2'], traicousse: ['baveux2', 'baveux1'], simiot: ['singe1', 'fauve2'], mourioche: ['lutin3', 'loup1', 'cheval1'], bigorne: ['ogre2', 'fauve1'],
  // chevaux
  vaudricourt: ['ane1', 'ane2'], drape: ['cheval_eau', 'cheval2', 'cheval1'], gauvin: ['cheval_eau', 'cheval4', 'cheval3'],
  // lutins et fées de l'eau
  lupeux: ['lutin_eau', 'lutin1', 'lutin3'], laminak: ['lutin_eau', 'lutin4', 'lutin2'], morganes: mer, dahut: mer, groach: ['fee_mer2', 'fee_mer1'], grouette: ['fee_mer2', 'lutin3'],
  // ogres
  becut: ['ogre1', 'geant4', 'ogre2'], gargantua: ['ogre1', 'ogre2', 'geant1'], orcu: ['ogre2', 'ogre1', 'geant3'], tartaro: ['geant4', 'ogre1', 'geant1'],
  // revenants et croque-mitaines
  ankou: ['ankou', 'spectre3', 'spectre2'], gallery: ['chasse1', 'chasse2'], grandveneur: ['chasse2', 'chasse1'], hellequin: ['chasse1', 'ankou', 'chasse2'], mazzeru: ['chasse2', 'spectre1'],
  youdig: ['meute', 'loup3', 'spectre1'], meneur: ['loup2', 'meute', 'spectre2'], yangant: ['diable', 'spectre4'], valentre: ['diable', 'spectre4'], lavandieres: ['lavoir', 'spectre1'],
  hommerouge: ['hachoir', 'spectre4'], hanstrapp: ['chaines1', 'hachoir'], fouettard: ['fouet', 'chaines1'], moinesaire: ['noyade', 'spectre3'], casseubois: ['bucheron', 'spectre2'], camacruse: ['spectre2', 'ogre1'],
  squadra: ['sacre2', 'spectre3'], moinebourru: ['chaines1', 'spectre1'], hugon: ['chaines1', 'spectre4'], thibault: ['chasse2', 'chasse1'], volante: ['chasse1', 'meute'], nachtjager: ['foret1', 'chasse2'],
  valory: ['chasse2', 'spectre3'], spectrepont: ['sacre3', 'dragon_feu'], chauchevieille: ['spectre2', 'spectre1'], ramponneau: ['ville1', 'fouet'], mans: ['cheval3', 'spectre1'],
  // figures
  quasimodo: ['bourdon', 'geant3'], fantomeopera: ['orgue', 'spectre4'], belphegor: ['louvre', 'spectre2'], gillesderais: ['chateau1', 'chateau3'], carcas: ['bourdon', 'singe1'], robertdiable: ['diable', 'loup3'],
  soufflaculs: ['soufflet', 'lutin4'],
  // nouvelles bêtes et créatures
  loupsparis: loups, chaingy: loups, benais: loups, garoubeauce: loups, picarde: loups, veyreau: loups, cevennes: ['loup3', 'loup1'], lyonnais: ['fauve1', 'loup3'], auxerrois: ['fauve2', 'loup1'], noth: ['chat2', 'fauve2'],
  boeufslaon: ['taureau1', 'taureau2'], warabouc: ['chevre2', 'diable'], chevredor: ['chevre1', 'chevre2'], corbinien: ['fauve2', 'fauve1'], vivariu: ['singe1', 'fauve1'], chameau: ['baveux1', 'ane2'], poulain: ['cheval1', 'cheval3'],
  honorat: CRIS.serpent, nicaise: ['serpent3', 'dragon_eau1'], dragonmarcel: ['serpent3', 'dragon2'], mesmin: ['dragon_feu', 'dragon4'],
  baracci: ['fee3', 'fee1'], enchantees: mer, soucelles: ['fee4', 'fee1'], martes: ['spectre4', 'fee2'], trottesvieilles: ['spectre4', 'fee4'], culards: ['lutin_eau', 'lutin1'], hohneck: ['pierre1', 'geant3'],
  // lieux très typés
  roccapina: ['fauve2', 'fauve1'], sposata: ['cheval3', 'spectre4'],
  tevennec: ['eau3', 'spectre1'], barenton: ['eau2', 'eau1'], grandlieu: ['noyade', 'eau1'], ardente: ['dragon_feu', 'eau2'], rochechouart: ['fauve1', 'chateau1'], sallenoves: ['cheval3', 'chateau2'], castelbouc: ['chevre2', 'chateau3'],
  arras: ['cheval2', 'chateau3'], combourg: ['chateau2', 'chat2'], manthes: ['chasse2', 'sacre2'], bondy: ['foret2', 'ville1'], noyers: ['ville2', 'hachoir'], peyreb: ['ville2', 'hachoir'], vauvert: ['diable', 'ville3'], mortemer: ['sacre2', 'spectre1'],
};
