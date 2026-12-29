// Les décors, dessinés pour rester dans les marges : le milieu appartient aux mots.
// Chaque pièce a une position de repos, pour qui a demandé moins d’animations.
import { DECOR_CARNET } from './carnet'

const svg = (dedans: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${dedans}</svg>`

/** Une trame de points qui grossissent vers un coin, comme un dégradé d’imprimeur. */
function trame(classe: string, pas: number, angle: number, taille: (x: number, y: number) => number): string {
  const [c, s] = [Math.cos(angle), Math.sin(angle)]
  let points = ''
  for (let i = -70; i < 90; i += 1) {
    for (let j = -70; j < 90; j += 1) {
      const x = 800 + (i * c - j * s) * pas
      const y = 500 + (i * s + j * c) * pas
      if (x < -20 || x > 1620 || y < -20 || y > 1020) continue
      const r = Math.min(pas * 0.62, taille(x, y) * pas)
      if (r < 1.2) continue
      points += `M${(x - r).toFixed(0)} ${y.toFixed(0)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0-${(2 * r).toFixed(1)} 0`
    }
  }
  return `<path class="${classe}" d="${points}"/>`
}

const repere = (x: number, y: number): string =>
  `<g class="trait" transform="translate(${x} ${y})"><circle r="13"/><path d="M-24 0H24M0-24V24"/></g>`

const gamme = (x: number, y: number, teintes: readonly string[]): string =>
  teintes.map((teinte, rang) => `<rect x="${x}" y="${y + rang * 34}" width="34" height="34" fill="${teinte}"/>`).join('')

const TABLE = svg(
  `<style>.fond{fill:#d9dbdd}.trait{fill:none;stroke:#15171a;stroke-width:1.5;opacity:.5}.point{fill:#c3c7ca}.jour{fill:#f5f6f7;opacity:.75;animation:jour 16s ease-in-out infinite alternate}@keyframes jour{from{opacity:.55}to{opacity:.95}}@media (prefers-color-scheme: dark){.fond{fill:#1a1b1d}.trait{stroke:#f1f2f3;opacity:.4}.point{fill:#282a2d}.jour{fill:#222426}}</style>` +
    `<rect class="fond" width="1600" height="1000"/>` +
    trame('point', 24, 0.26, (x, y) => Math.hypot(x - 1600, y - 1000) < 760 ? 0.6 * (1 - Math.hypot(x - 1600, y - 1000) / 760) : 0) +
    `<path class="jour" d="M0 0H620L250 1000H0Z"/>` +
    `<path class="trait" d="M60 0V44M0 60H44M1540 0V44M1600 60H1556M60 1000V956M0 940H44M1540 1000V956M1600 940H1556"/>` +
    repere(60, 500) + repere(1540, 230) +
    gamme(1523, 330, ['#00a0e3', '#e5097f', '#ffed00', '#1d1d1b', '#7fcff1', '#f284bf', '#fff680', '#8e8d8c']),
)

const tirage = (x: number, y: number, l: number, h: number, angle: number, dessin: string, delai: number): string =>
  `<g transform="translate(${x} ${y})"><g class="tirage" style="animation-delay:-${delai}s"><g transform="rotate(${angle})"><path class="papier" d="M${-l / 2} 0H${l / 2}V${h}H${-l / 2}Z"/><g transform="translate(${-l / 2 + 12} 12)">${dessin}</g><path class="pince" d="M-7-20H7V22H-7Z"/></g></g></g>`

const LABO = svg(
  `<style>.papier{fill:#5c211a}.noir{fill:#230d0a}.clair{fill:#8d3a2d}.pince{fill:#c4988c}.fil{fill:none;stroke:#7a3a30;stroke-width:2}.tirage{animation:pend 9s ease-in-out infinite alternate}@keyframes pend{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}.lueur{animation:lueur 18s ease-in-out infinite alternate}@keyframes lueur{from{opacity:.8}to{opacity:1}}</style>` +
    `<defs><radialGradient id="lampe" cx=".86" cy=".02" r=".9"><stop offset="0" stop-color="#8f1f12"/><stop offset=".45" stop-color="#3a100b"/><stop offset="1" stop-color="#170a09"/></radialGradient></defs>` +
    `<rect width="1600" height="1000" fill="#170a09"/><rect class="lueur" width="1600" height="1000" fill="url(#lampe)"/>` +
    `<path class="fil" d="M-10 70Q800 190 1610 60"/>` +
    tirage(150, 92, 150, 196, -2, '<path class="noir" d="M0 0H126V172H0Z"/><circle class="clair" cx="63" cy="74" r="40"/>', 1) +
    tirage(352, 116, 190, 140, 1.5, '<path class="noir" d="M0 0H166V116H0Z"/><path class="clair" d="M0 116L58 40L94 82L122 56L166 116Z"/>', 4) +
    tirage(1190, 112, 130, 176, 2, '<path class="noir" d="M0 0H106V152H0Z"/><path class="clair" d="M20 152V30H40V152M52 152V62H72V152"/>', 6) +
    tirage(1420, 88, 176, 176, -1.5, '<path class="noir" d="M0 0H152V152H0Z"/><path class="clair" d="M0 0L152 152H0Z"/>', 2.5),
)

const RISO = svg(
  `<style>.fond{fill:#f7cfdb}.rose{fill:#ff7a5c;opacity:.55;mix-blend-mode:multiply}.bleu{fill:#2f3fd4;opacity:.42;mix-blend-mode:multiply;animation:cale 24s ease-in-out infinite alternate}@keyframes cale{from{transform:translate(-5px,3px)}to{transform:translate(7px,-4px)}}@media (prefers-color-scheme: dark){.fond{fill:#121743}.rose{opacity:.5;mix-blend-mode:screen}.bleu{fill:#4656f0;opacity:.5;mix-blend-mode:screen}}</style>` +
    `<rect class="fond" width="1600" height="1000"/>` +
    trame('rose', 34, 0.26, (x, y) => 0.62 * (1 - Math.hypot(x - 1520, y - 120) / 620)) +
    trame('bleu', 34, 0.79, (x, y) => 0.62 * Math.max(1 - Math.hypot(x - 40, y - 960) / 640, 1 - Math.hypot(x - 1560, y - 420) / 380)),
)

export const SCENES: Readonly<Record<string, { source: string; alt: string }>> = {
  table: { source: TABLE, alt: 'Une table lumineuse, avec des traits de coupe et une gamme de contrôle' },
  labo: { source: LABO, alt: 'Une chambre noire : des tirages sèchent sur un fil, sous une lampe rouge' },
  riso: { source: RISO, alt: 'Deux trames de points, corail et bleue, imprimées l’une sur l’autre' },
  carnet: DECOR_CARNET,
}
