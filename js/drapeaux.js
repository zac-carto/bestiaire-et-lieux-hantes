/* Drapeaux des pays, des départements et des autres régions : une seule image, drapeaux.webp. Fichier généré par construire_drapeaux.py. */
const Drapeau = (() => {
  const L = 80, H = 60, C = 14, ORDRE = 'ad be ca ch de fr li mc nl nr us ad-AN ad-CA ad-EE ad-EN ad-MA ad-OR ad-SJ be-BRU be-VAN be-VBR be-VLI be-VOV be-VWV be-WBR be-WHT be-WLG be-WLX be-WNA ca-AB ca-BC ca-MB ca-NB ca-NL ca-NS ca-NT ca-NU ca-ON ca-PE ca-QC ca-SK ca-YT ch-AG ch-AI ch-AR ch-BE ch-BL ch-BS ch-FR ch-GE ch-GL ch-GR ch-JU ch-LU ch-NE ch-NW ch-OW ch-SG ch-SH ch-SO ch-SZ ch-TG ch-TI ch-UR ch-VD ch-VS ch-ZG ch-ZH de-BB de-BE de-BW de-BY de-HB de-HE de-HH de-MV de-NI de-NW de-RP de-SH de-SL de-SN de-ST de-TH fr-01 fr-02 fr-03 fr-04 fr-05 fr-06 fr-07 fr-08 fr-09 fr-10 fr-11 fr-12 fr-13 fr-14 fr-15 fr-16 fr-17 fr-18 fr-19 fr-21 fr-22 fr-23 fr-24 fr-25 fr-26 fr-27 fr-28 fr-29 fr-2A fr-2B fr-30 fr-31 fr-32 fr-33 fr-34 fr-35 fr-36 fr-37 fr-38 fr-39 fr-40 fr-41 fr-42 fr-43 fr-44 fr-45 fr-46 fr-47 fr-48 fr-49 fr-50 fr-51 fr-52 fr-53 fr-54 fr-55 fr-56 fr-57 fr-58 fr-59 fr-60 fr-61 fr-62 fr-63 fr-64 fr-65 fr-66 fr-67 fr-68 fr-69 fr-70 fr-71 fr-72 fr-73 fr-74 fr-75 fr-76 fr-77 fr-78 fr-79 fr-80 fr-81 fr-82 fr-83 fr-84 fr-85 fr-86 fr-87 fr-88 fr-89 fr-90 fr-91 fr-92 fr-93 fr-94 fr-95 fr-971 fr-972 fr-973 fr-974 fr-975 fr-976 fr-977 fr-978 fr-984 fr-986 fr-987 fr-988 li-BA li-ES li-GA li-MA li-PL li-RU li-SB li-SN li-TB li-TN li-VA mc-CO mc-FO mc-JA mc-LA mc-MG mc-MO mc-MV mc-RO mc-SD nl-AW nl-BO nl-CW nl-DR nl-FL nl-FR nl-GE nl-GR nl-LI nl-NB nl-NH nl-OV nl-SA nl-SE nl-SX nl-UT nl-ZE nl-ZH nr-AB nr-AI nr-AN nr-AR nr-BA nr-BO nr-BU nr-DE nr-EW nr-IJ nr-ME nr-NI nr-UA nr-YA us-AK us-AL us-AR us-AS us-AZ us-CA us-CO us-CT us-DC us-DE us-FL us-GA us-GU us-HI us-IA us-ID us-IL us-IN us-KS us-KY us-LA us-MA us-MD us-ME us-MI us-MN us-MO us-MP us-MS us-MT us-NC us-ND us-NE us-NH us-NJ us-NM us-NV us-NY us-OH us-OK us-OR us-PA us-PR us-RI us-SC us-SD us-TN us-TX us-UT us-VA us-VI us-VT us-WA us-WI us-WV us-WY'.split(' ');
  const rang = new Map(ORDRE.map((n, i) => [n, i])), v = document.currentScript.src.split('?')[1] || '';
  let image;
  const lire = () => image ??= new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = `drapeaux.webp?${v}`; });
  // Le drapeau en html : « fr », « fr-44 », « ch-VS » ; rien si on ne l'a pas
  const html = n => { const i = rang.get(n); return i === undefined ? '' : `<i class="drapeau" aria-hidden="true" style="background-position:${-(i % C) * L * 0.4}px ${-Math.floor(i / C) * H * 0.4}px"></i>`; };
  return Object.assign(html, {
    a: n => rang.has(n),
    async poser(carte, id) { // pour la carte : l'image « drapeau:fr-44 » n'est découpée que quand elle sert
      const i = rang.get(id.replace('drapeau:', '')); if (!id.startsWith('drapeau:') || i === undefined) return;
      const im = await lire().catch(() => null); if (!im || carte.hasImage(id)) return;
      const c = document.createElement('canvas'); c.width = L; c.height = H; const g = c.getContext('2d'); g.drawImage(im, i % C * L, Math.floor(i / C) * H, L, H, 0, 0, L, H);
      carte.addImage(id, g.getImageData(0, 0, L, H), { pixelRatio: 2.8 });
    },
  });
})();
