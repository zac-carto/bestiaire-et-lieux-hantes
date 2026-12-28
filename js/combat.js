/* Le bouton « Combat », à côté du quiz. Le jeu (js/combat/ et css/combat.css, sans aucune image) ne se charge qu'au premier clic.
   js/combat/betes.js : les huit bêtes dessinées ; js/combat/decors.js : les décors ; js/combat/jeu.js : règles, adversaire, commandes ; sons/combat/ : bruitages et musiques. */
const Combat = (() => {
  const boite = document.querySelector('#combat'), bouton = document.querySelector('#ouvrir-combat'), version = document.currentScript.src.split('?')[1] || '';
  let pret;
  const lire = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = `js/combat/${src}.js?${version}`; s.onload = ok; s.onerror = ko; document.head.append(s); });
  const style = () => new Promise((ok, ko) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `css/combat.css?${version}`; l.onload = ok; l.onerror = ko; document.head.append(l); });
  const charger = () => pret ??= Promise.all([style(), lire('betes').then(() => lire('decors')).then(() => lire('jeu'))]).catch(e => { pret = null; throw e; });
  async function ouvrir() {
    bouton.classList.add('charge');
    try { await charger(); } catch { bouton.classList.remove('charge'); return dire(T('Pas de connexion. Réessayez.')); }
    bouton.classList.remove('charge'); if (boite.open) return;
    boite.querySelector('.touches').hidden = !matchMedia('(pointer: coarse)').matches;
    boite.showModal(); JeuCombat.ouvrir(); Retour.noter();
  }
  const phase = () => boite.open ? JeuCombat.phase() === 'jeu' ? 'jeu' : 'choix' : '';
  function aller(p) { // demandé par la touche Retour
    if (!p) { if (boite.open) boite.close(); } else if (!boite.open) ouvrir(); else if (p === 'choix' && phase() === 'jeu') boite.querySelector('.arret [value=choix]').click(); }
  bouton.onclick = () => { Ambiance.bruit('clic'); ouvrir(); };
  boite.querySelector('.fermer-combat').onclick = () => boite.close();
  return { phase, aller };
})();
