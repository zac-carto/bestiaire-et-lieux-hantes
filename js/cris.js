/* Les cris : quel son joue quand on ouvre une créature. Fichiers dans sons/cris/ (id.mp3).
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
};
const loups = ['loup2', 'loup1', 'loup3'], eaux = ['dragon_eau1', 'dragon_eau2', 'dragon3'], mer = ['fee_mer1', 'fee_mer2', 'fee3'];
const CRIS_PROPRES = {
  // serpents
  vouivre: CRIS.serpent, vivre: CRIS.serpent, isabit: CRIS.serpent, batz: CRIS.serpent, dard: CRIS.serpent, arassas: CRIS.serpent,
  basilic: ['basilic', 'serpent1', 'serpent4'], herensuge: ['serpent3', 'dragon4', 'dragon2'], coulobre: ['serpent3', 'dragon3', 'dragon1'], graoully: ['dragon2', 'serpent3', 'dragon4'],
  // dragons des fleuves, souffles
  drac: eaux, gargouille: eaux, grandgoule: eaux, machecroute: eaux, ro: eaux, mahwot: eaux, comminges: eaux, tarasque: ['dragon1', 'dragon_eau1', 'dragon4'],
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
};
