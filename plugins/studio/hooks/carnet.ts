// Le carnet bordeaux : un beau cahier d’atelier, toile bordeaux et papier rose,
// avec son signet, son élastique, une carte de spécimen et un nuancier. Une seule
// mignonnerie : un tube de gouache qui veille. La nuit, la lampe s’allume au-dessus
// de lui et il s’endort. Rien ne passe au milieu, où l’on lit.

/** Les couleurs de jour, puis celles de nuit, sous les mêmes noms. */
const TEINTES = `.fond{fill:#f6dbe0}.pointe{fill:#8a2944;opacity:.22}.toile{fill:#6e1a32}.trame{fill:none;stroke:#fff;stroke-width:1;opacity:.09}.couture{fill:none;stroke:#f3b6c5;stroke-width:2.5;stroke-dasharray:11 9;stroke-linecap:round}.signet{fill:#7d1f3a}.pli{fill:#5c1328}.elastique{fill:#6e1a32}.carte{fill:#fffaf8}.ombre{fill:#4d0f22;opacity:.13}.ombre-bord{fill:#4d0f22;stroke:#4d0f22;stroke-width:16;stroke-linejoin:round;opacity:.13}.bord{fill:#fffdfc;stroke:#fffdfc;stroke-width:14;stroke-linejoin:round}.lettre{fill:none;stroke:#6e1a32;stroke-width:13;stroke-linecap:round;stroke-linejoin:round}.regle{fill:none;stroke:#6e1a32;stroke-width:1.5;opacity:.45}.lie{fill:#6e1a32}.framboise{fill:#b3365a}.rose{fill:#e27f97}.poudre{fill:#f4b9c6}.lait{fill:#fbe3e8}.creme{fill:#fff4ee}.encre{fill:#3d0f1c}.trait{fill:none;stroke:#3d0f1c;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.joue{fill:#d9476c;opacity:.45}.reflet{fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round;opacity:.6}.ruban{fill:#d9708a;opacity:.5}.lampe{fill:#8a2944}.bras{fill:none;stroke:#8a2944;stroke-width:8;stroke-linecap:round;stroke-linejoin:round}.ampoule{fill:#e6c3cb}.nuit{display:none}`

const NUIT = `.fond{fill:#2a0b17}.pointe{fill:#ffb3c6;opacity:.16}.toile{fill:#57112a}.couture{stroke:#f39ab1}.signet{fill:#ee9db2}.pli{fill:#c96a83}.elastique{fill:#d97a93}.carte{fill:#4a1a2b}.ombre,.ombre-bord{fill:#000;stroke:#000;opacity:.3}.bord{fill:#ffe3ea;stroke:#ffe3ea}.lettre{stroke:#ffc3d2}.regle{stroke:#ffc3d2;opacity:.4}.lie{fill:#8d2a48}.framboise{fill:#c4476a}.rose{fill:#ee92a9}.poudre{fill:#f8c3d0}.lait{fill:#fde6ec}.lampe{fill:#ee9db2}.bras{stroke:#c96a83}.ampoule{fill:#fff0d9}.jour{display:none}.nuit{display:inline}`

const MOUVEMENT = `.flotte{animation:flotte 13s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}@keyframes flotte{from{transform:rotate(-1.4deg)}to{transform:rotate(1.4deg)}}.halo{animation:halo 12s ease-in-out infinite alternate}@keyframes halo{from{opacity:.75}to{opacity:1}}`

const FEUILLE = `<style>${TEINTES}${MOUVEMENT}@media (max-width: 1699px){.etabli{display:none}}@media (prefers-color-scheme: dark){${NUIT}}</style>`

/** Des yeux ouverts et un sourire le jour ; les paupières closes la nuit. */
const VISAGE =
  '<g class="jour"><circle class="encre" cx="-19" cy="-30" r="5"/><circle class="encre" cx="19" cy="-30" r="5"/><path class="trait" d="M-7-22q7 8 14 0"/></g>' +
  '<g class="nuit"><path class="trait" d="M-26-31q7 7 14 0M12-31q7 7 14 0M-5-17q5 3 10 0"/></g>' +
  '<ellipse class="joue" cx="-28" cy="-18" rx="8" ry="5"/><ellipse class="joue" cx="28" cy="-18" rx="8" ry="5"/>'

// Le tube est centré sur (0 0), dans une boîte d’environ 140 sur 230.
const CONTOUR = '<path d="M-46-62H46L58 76H-58Z"/><path d="M-62 76H62V98H-62Z"/><path d="M-21-90H21V-62H-21Z"/>'

/** Un tube de gouache bordeaux, découpé en autocollant. */
const TUBE =
  `<g class="ombre-bord" transform="translate(4 8)">${CONTOUR}</g><g class="bord">${CONTOUR}</g>` +
  '<path class="creme" d="M-46-62H46L58 76H-58Z"/><path class="lie" d="M-51 6H51L58 76H-58Z"/><path class="poudre" d="M-62 76H62V98H-62Z"/><path class="regle" d="M-40 79V95M-20 79V95M0 79V95M20 79V95M40 79V95M-30 40H30"/><path class="lie" d="M-21-90H21V-62H-21Z"/><path class="reflet" d="M-38-48L-41-6M-11-84V-70"/>' +
  VISAGE

const tube = `<g transform="translate(166 832) rotate(-8) scale(.82)">${TUBE}</g>`
/** La noisette de gouache qu’il a laissée sur la page. */
const NOISETTE = '<path class="framboise" d="M232 920c22-18 58-12 62 6s-20 22-34 16s-20 8-34 0s-8-12 6-22Z"/><path class="reflet" d="M246 918q14-8 30-4"/>'

/** La lampe d’établi : éteinte le jour, allumée le soir au-dessus du tube. */
const LAMPE =
  '<g class="nuit"><path class="halo" fill="url(#lueur)" d="M188 560L268 604L372 1000H10Z"/></g>' +
  '<path class="bras" d="M58 690L84 520L196 560"/><path class="lampe" d="M40 678h28q8 0 8 8v10q0 8-8 8H40Z"/><circle class="lampe" cx="84" cy="520" r="11"/><circle class="ampoule" cx="232" cy="590" r="17"/><path class="lampe" d="M180 566C188 526 226 510 252 526S284 578 272 608Z"/>'

/** La carte de spécimen : une esperluette tracée, entre deux filets. */
const SPECIMEN =
  '<g class="regle"><path d="M330 26v34M270 70h50"/></g><g transform="translate(182 196) rotate(-5)"><path class="ombre" d="M-96-122h200v260h-200Z"/><path class="carte" d="M-100-130h200v260h-200Z"/><path class="regle" d="M-78-92H78M-78 86H78M-78 104H26M-78 116H52"/><path class="lettre" d="M46 62L-26-22C-44-44-34-70-8-70S24-42-2-26L-20-14C-52 6-50 62-8 62C20 62 40 40 46 8"/></g>' +
  '<path class="ruban" transform="translate(132 50) rotate(-9)" d="M0 0H104l-6 8 6 8-6 8 6 8H0l6-8-6-8 6-8Z"/>'

/** Un nuancier en éventail : cinq roses, du lait au bordeaux. */
const LAMELLES: readonly (readonly [string, number])[] = [['lait', -50], ['poudre', -25], ['rose', 0], ['framboise', 25], ['lie', 50]]
const lamelle = (angle: number): string => `<path transform="rotate(${angle} 0 96)" d="M-25-90Q-25-100-15-100H15Q25-100 25-90V96Q25 121 0 121T-25 96Z"/>`
const NUANCIER =
  '<g transform="translate(1408 812) rotate(-14)">' +
  `<g class="ombre" transform="translate(5 9)">${LAMELLES.map(([, angle]) => lamelle(angle)).join('')}</g>` +
  LAMELLES.map(([teinte, angle]) => `<g class="${teinte}">${lamelle(angle)}</g><path class="regle" transform="rotate(${angle} 0 96)" d="M-25-90Q-25-100-15-100H15Q25-100 25-90V96M-25-52H25"/>`).join('') +
  '<circle class="creme" cx="0" cy="96" r="10"/><circle class="encre" cx="0" cy="96" r="3.5"/></g>'

/** La reliure en toile, à gauche, et sa couture au fil rose. */
const RELIURE =
  '<path class="toile" d="M0 0H44V1000H0Z"/><path class="trame" d="' +
  Array.from({ length: 100 }, (_, i) => `M0 ${i * 10 + 4}H44`).join('') +
  '"/><path class="couture" d="M32 6V1000"/>'

/** L’élastique, le signet à queue fendue et deux onglets, à droite. */
const FERMETURE =
  '<path class="lie" d="M1600 396h-15q-10 0-10 10v62q0 10 10 10h15Z"/><path class="rose" d="M1600 490h-15q-10 0-10 10v62q0 10 10 10h15Z"/>' +
  '<path class="ombre" d="M1539 0h18v1000h-18Z"/><path class="elastique" d="M1532 0h18v1000h-18Z"/>' +
  '<g class="flotte"><path class="ombre" d="M1432 0h54v318l-27-28-27 28Z"/><path class="signet" d="M1424 0h54v312l-27-28-27 28Z"/><path class="pli" d="M1424 0h54v16h-54Z"/></g>'

/** La mire de calage et les traits de coupe : le métier, en filigrane. */
const REPERES =
  '<g class="regle"><circle cx="1330" cy="92" r="15"/><path d="M1304 92h52M1330 66v52M1262 944h40M1312 954v36"/></g>'

/** Une couche collée à un bord : la reliure reste à gauche et l’élastique à droite, quelle que soit la fenêtre. */
const couche = (bord: 'xMin' | 'xMax', dedans: string): string =>
  `<svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="${bord}YMid slice">${dedans}</svg>`

/**
 * La barre latérale couvre la gauche du décor et trancherait les objets en deux : ils se
 * posent après elle, dans la marge d’un grand écran. Sur un portable, il n’y a pas de
 * marge : ils se retirent, et le tube reste dans l’atelier.
 */
const BARRE = 300

const CARNET =
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">${FEUILLE}` +
  '<defs><pattern id="points" width="28" height="28" patternUnits="userSpaceOnUse"><circle class="pointe" cx="14" cy="14" r="1.7"/></pattern>' +
  '<linearGradient id="lueur" x1=".6" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#ffb9c9" stop-opacity=".42"/><stop offset="1" stop-color="#ffb9c9" stop-opacity=".03"/></linearGradient></defs>' +
  '<rect class="fond" width="100%" height="100%"/><rect width="100%" height="100%" fill="url(#points)"/>' +
  couche('xMin', RELIURE) +
  `<svg class="etabli" x="${BARRE}" width="250" height="100%" viewBox="30 0 345 1000" preserveAspectRatio="xMinYMid meet">${SPECIMEN}${LAMPE}${tube}${NOISETTE}</svg>` +
  couche('xMax', `${REPERES}${FERMETURE}`) +
  // À taille fixe dans le coin : l’atelier le couvre en entier, ou le laisse voir en entier.
  `<svg x="100%" y="100%" overflow="visible"><g transform="translate(-1440 -900) scale(.9)">${NUANCIER}</g></svg>` +
  '</svg>'

/** Le tube de l’atelier, à côté du nom du projet. */
export const MASCOTTE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-74 -102 148 214">${FEUILLE}${TUBE}</svg>`

export const DECOR_CARNET = {
  source: CARNET,
  alt: 'Un carnet relié de toile bordeaux : une carte de spécimen, une lampe, un tube de gouache et un nuancier',
}
