// « La fadeur » : après l’écriture d’une page, d’un SVG ou d’un texte, compter les
// signes d’un travail passe-partout et le dire à Claude, une fois par fichier et par
// message. Les signes sont ceux de references/signes-ia.md et du skill redaction.
import { extensionDe, nomDe } from './fichiers'

const DESSINES = new Set(['svg', 'html', 'htm'])
const REDIGES = new Set(['md', 'txt'])

/** Notes de travail et planches : elles citent les clichés, elles n’en sont pas. */
const DE_TRAVAIL = /(^|\/)(Studio-Claude|inspiration|\.claude|skills|node_modules)\/|(^|\/)[^/]*(planche|vignette|brief|direction|idees|lecons|sources|profil|client|readme|skill|claude)[^/]*$/i

const POLICES =
  /font-family\s*[:=]\s*["']?\s*["']?(Inter|Roboto|Poppins|Montserrat|DM Sans|Outfit|Space Grotesk|Space Mono|IBM Plex \w+|Syne|Bebas Neue|Anton|Playfair Display|Cormorant(?: Garamond)?|Fraunces|Instrument Serif|Lora)\b/i

const TOURNURES =
  /dans un monde (?:en constante|où)|plong(?:ez|eons) (?:dans|au c)|sublim(?:e|er|ez|ant)|incontournable|alli(?:e|ant|ez) (?:tradition|authenticité|élégance|modernité)|sans compromis|bien plus qu['’]|savoir-faire (?:unique|ancestral|d['’]exception)|solutions? (?:sur mesure|innovantes?)|à votre écoute|expérience (?:unique|inoubliable)|n['’]hésitez pas|ravie?s? de vous (?:annoncer|présenter)|découvrez (?:notre|nos)|laissez-vous (?:séduire|tenter|porter)|au cœur de (?:votre|notre|nos)|où (?:chaque|tradition)[^.!?]{0,40}(?:raconte|rencontre)/gi

const EN_TEXTE = /<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]+>/gi

/** Les deux couleurs qui trahissent le plus : une seule suffit à prévenir. */
const CREME = 'un fond crème'
const VIOLET = 'un dégradé violet'

function rvbDe(hex: string): [number, number, number] {
  const plein = hex.length === 3 ? [...hex].map(c => c + c).join('') : hex
  return [0, 2, 4].map(i => parseInt(plein.slice(i, i + 2), 16)) as [number, number, number]
}

function estCreme([r, v, b]: [number, number, number]): boolean {
  return r >= 238 && v >= 226 && b >= 200 && r >= v && v > b && r - b >= 8 && r - b <= 48
}

function estViolette([r, v, b]: [number, number, number]): boolean {
  return b > 150 && b > v + 50 && r > v && b >= r
}

function signesDuDessin(code: string): string[] {
  const signes: string[] = []
  const police = POLICES.exec(code)?.[1]
  if (police) signes.push(`la police ${police}, que les IA prennent par réflexe`)
  const fonds = [...code.matchAll(/(?:background(?:-color)?\s*:\s*|--(?:papier|fond|bg)[\w-]*\s*:\s*)#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)]
  // Dans un SVG, le fond est le premier rectangle.
  const premier = /<rect\b[^>]*?\bfill\s*=\s*["']#([0-9a-f]{6}|[0-9a-f]{3})["']/i.exec(code)
  if (/^\s*(<\?xml[^>]*>\s*)?<svg/i.test(code) && premier) fonds.push(premier)
  if (fonds.some(un => estCreme(rvbDe(un[1]!)))) signes.push(CREME)
  const degrades = code.match(/(?:linear|radial)-gradient\([^;]*/gi) ?? []
  if (degrades.some(un => [...un.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].some(hex => estViolette(rvbDe(hex[1]!))))) signes.push(VIOLET)
  const arrondis = [...code.matchAll(/border-radius\s*:\s*(\d+)px/gi)].filter(un => Number(un[1]) >= 12 && Number(un[1]) < 100)
  if (arrondis.length >= 2 && /box-shadow\s*:/i.test(code)) signes.push('des cartes arrondies avec une ombre')
  if (/text-transform\s*:\s*uppercase/i.test(code) && /letter-spacing\s*:\s*(?:0?\.(?:0[8-9]|[1-9])\d*em|[2-9](?:\.\d+)?px)/i.test(code)) signes.push('de petites capitales très espacées')
  if (/<h1[^>]*>[\s\S]{0,300}<(?:em|i|span)\b/i.test(code)) signes.push('un mot du titre traité à part')

  return signes
}

function signesDuTexte(texte: string): string[] {
  const vues = new Set([...texte.replace(EN_TEXTE, ' ').matchAll(TOURNURES)].map(une => une[0].toLowerCase()))
  return [...vues].slice(0, 5).map(une => `« ${une} »`)
}

/** Les signes de fadeur d’un fichier : une couleur qui trahit, ou deux signes ; sinon une liste vide. */
export function fadeursDe(chemin: string, contenu: string): string[] {
  const extension = extensionDe(chemin)
  if (DE_TRAVAIL.test(chemin)) return []
  const signes = [...(DESSINES.has(extension) ? signesDuDessin(contenu) : []), ...(DESSINES.has(extension) || REDIGES.has(extension) ? signesDuTexte(contenu) : [])]

  return signes.length >= 2 || signes.includes(CREME) || signes.includes(VIOLET) ? signes : []
}

let signales = new Set<string>()

export function oublierFadeur(): void {
  signales = new Set()
}

/** La note à joindre au résultat, ou `undefined`. Une seule par fichier et par message. */
export function noteDeFadeur(outil: string, entree: Record<string, unknown>): string | undefined {
  if (outil !== 'Write') return undefined
  const chemin = String(entree.file_path ?? '')
  if (signales.has(chemin)) return undefined
  const signes = fadeursDe(chemin, String(entree.content ?? ''))
  if (signes.length === 0) return undefined
  signales.add(chemin)

  return `Contrôle ajouté par l’extension Studio : ${nomDe(chemin)} contient des signes d’un travail passe-partout : ${signes.join(', ')}. Garde ceux que la charte du client, son texte validé ou un fait du projet justifient. Pour les autres, ne prends pas le synonyme ou la couleur d’à côté : reviens à ce que ce client est seul à pouvoir montrer ou dire, et refais ce passage à partir de là.`
}
