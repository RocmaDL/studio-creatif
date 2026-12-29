// Les ambiances : l’application prend l’air d’un atelier d’imprimeur. Les gris de
// « Table lumineuse » restent neutres, pour ne pas fausser les couleurs d’une image.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { estTropVaste } from './fichiers'
import { makeColors } from './make-colors.js'
import { SCENES } from './scenes'

export const AMBIANCES = [
  { id: 'projet', nom: 'Couleurs du projet' },
  { id: 'table', nom: 'Table lumineuse' },
  { id: 'labo', nom: 'Chambre noire' },
  { id: 'riso', nom: 'Atelier riso' },
  { id: 'aucune', nom: 'Sans décor' },
] as const

export type Ambiance = (typeof AMBIANCES)[number]['id']
type Decor = Exclude<Ambiance, 'projet' | 'aucune'>
type Encres = { accent: string; bulle: string }

const ambiance = atom({ plugin: 'studio', key: 'ambiance' } as const, 'projet', { shape: 'ambiance-1' })

const ROLES = { danger: '#c8322b', success: '#2f7d46', warning: '#a86a10', pro: '#6b4fa0' }

const GRIS = {
  table: {
    light: ['#d9dbdd', '#e6e8e9', '#f5f6f7', undefined, '#15171a', '#3d4248', '#535a62'],
    dark: ['#1a1b1d', '#222426', '#2a2c2f', '#303236', '#f1f2f3', '#c9ccd0', '#a6abb1'],
  },
  labo: {
    light: undefined,
    dark: ['#170a09', '#200f0d', '#2a1512', '#311916', '#ffe9e2', '#e8c0b5', '#c4988c'],
  },
  riso: {
    light: ['#f7cfdb', '#fbdfe7', '#fff1f4', undefined, '#17205c', '#333c7c', '#4b5283'],
    dark: ['#121743', '#181e54', '#1f2664', '#262d6e', '#fff0f4', '#e6c9dc', '#bfb0d2'],
  },
} as const

const ENCRES: Record<Decor, Encres> = {
  table: { accent: '#2136c4', bulle: '#d9f24f' },
  labo: { accent: '#ff5b3d', bulle: '#ff5b3d' },
  riso: { accent: '#2f3fd4', bulle: '#ff7a5c' },
}

const NOMS = ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'text-primary', 'text-secondary', 'text-muted'] as const

function mode(teintes: readonly (string | undefined)[]) {
  const anchors = Object.fromEntries(NOMS.map((nom, rang) => [nom, teintes[rang]]).filter(([, teinte]) => teinte !== undefined))
  return { gray: { anchors: anchors as { 'surface-0': string; 'text-primary': string } } }
}

const composantes = (hex: string): number[] => [1, 3, 5].map(rang => parseInt(hex.slice(rang, rang + 2), 16) / 255)

function clarte(hex: string): number {
  const [r, v, b] = composantes(hex).map(une => (une <= 0.04045 ? une / 12.92 : ((une + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * v! + 0.0722 * b!
}

/** Le noir ou le blanc, selon ce qui se lit le mieux sur une couleur. */
export function encreSur(hex: string): string {
  const fond = clarte(hex)
  return (fond + 0.05) / 0.05 >= 1.05 / (fond + 0.05) ? '#000000' : '#ffffff'
}

/** Les deux couleurs vives les plus citées d’un texte : celles du client. */
export function encresDans(texte: string): Encres | undefined {
  const comptes = new Map<string, number>()
  for (const [trouve] of texte.matchAll(/#[0-9a-f]{6}(?![0-9a-f])/gi)) {
    const hex = trouve.toLowerCase()
    const valeurs = composantes(hex)
    if (Math.max(...valeurs) - Math.min(...valeurs) < 0.25) continue
    comptes.set(hex, (comptes.get(hex) ?? 0) + 1)
  }
  const [accent, bulle] = [...comptes].sort((a, b) => b[1] - a[1]).map(([hex]) => hex)

  return accent === undefined ? undefined : { accent, bulle: bulle ?? accent }
}

/** Ce qui empêcherait l’application de peindre l’ambiance ; vide quand tout va bien. */
export function defautsDe(decor: Decor, encres: Encres = ENCRES[decor]): string[] {
  return couleursDe(decor, encres).problems.filter(un => un.startsWith('Desktop won’t') || un.startsWith("Desktop won't"))
}

function couleursDe(decor: Decor, encres: Encres) {
  const { light, dark } = GRIS[decor]
  const roles = { ...ROLES, accent: encres.accent }
  const { theme, problems } = makeColors({
    label: `Studio ${decor}`,
    roles,
    ...(light === undefined ? { only: 'dark' as const } : { light: mode(light) }),
    dark: mode(dark),
  })
  const bulle = { 'bg-user-message': encres.bulle, 'text-user-message': encreSur(encres.bulle) }
  const inputs = Object.fromEntries(Object.entries(theme.inputs).map(([nom, valeurs]) => [nom, { ...valeurs, ...bulle }]))

  return { theme: { ...theme, inputs } as typeof theme, problems }
}

const STYLE: NonNullable<ThemeSetArgs['style']> = {
  Text: { fontSize: 16, lineHeight: 26 },
  Heading: { fontWeight: 'bold', letterSpacing: -0.3 },
  UserMessage: { backgroundColor: 'bg-user-message', color: 'text-user-message', radius: [2, 18, 2, 18], fontWeight: 'semibold', paddingX: 18, paddingY: 12 },
  AssistantMessage: { backgroundColor: 'surface-2', color: 'text-primary', radius: 2, paddingX: 22, paddingY: 14 },
  ToolUse: { backgroundColor: 'surface-1', color: 'text-secondary', radius: 2, paddingX: 10, paddingY: 4 },
}

/** Rien ne sonne tant que la personne n’a pas touché le haut-parleur de la fenêtre. */
const SONS: NonNullable<ThemeSetArgs['sound']> = {
  cues: {
    done: { reverb: 0.2, layers: [{ wave: 'bell', notes: ['G4', 'D5'], step: 0.14, gain: 0.22, release: 0.9 }] },
    ask: { layers: [{ wave: 'triangle', notes: ['D5', 'D5'], step: 0.16, gain: 0.18, release: 0.2 }] },
  },
}

export function habitDe(decor: Decor, encres: Encres = ENCRES[decor]): ThemeSetArgs {
  return {
    colors: couleursDe(decor, encres).theme,
    backdrop: { scene: decor, glass: { blur: 14, opacity: 0.82 } },
    ...(decor === 'labo' ? { overrideColorScheme: 'dark' as const } : {}),
    style: STYLE,
    sound: SONS,
  }
}

const SOURCES = ['charte.md', 'client.md', 'direction.md', 'brief.md']

async function encresDuProjet($: EngineInterface): Promise<Encres | undefined> {
  const dossier = await $.session.cwd()
  if (estTropVaste(dossier, await $.env.get('HOME'))) return undefined
  for (const nom of SOURCES) {
    const encres = encresDans(await $.fs.read(`${dossier}/${nom}`).catch(() => ''))
    // Une couleur que l’application refuserait de peindre laisse la place à la table.
    if (encres !== undefined && defautsDe('table', encres).length === 0) return encres
  }
  return undefined
}

let portee = ''

/** Pose l’ambiance choisie. Une version plus ancienne de l’application garde au moins les couleurs. */
export async function habiller($: EngineInterface): Promise<void> {
  const choix = await read($, ambiance)
  if (choix === 'aucune') return
  const encres = choix === 'projet' ? await encresDuProjet($) : undefined
  const cle = `${choix}${encres?.accent ?? ''}${encres?.bulle ?? ''}`
  if (cle === portee) return
  const { style, sound, ...simple } = habitDe(choix === 'projet' ? 'table' : (choix as Decor), encres)
  await $.theme
    .set({ ...simple, style, sound })
    .catch(() => $.theme.set({ ...simple, style }))
    .catch(() => $.theme.set(simple))
  portee = cle
}

const estAmbiance = (valeur: unknown): valeur is Ambiance => AMBIANCES.some(une => une.id === valeur)

/** Le choix fait dans l’atelier l’emporte sur le réglage de départ. */
export async function demarrerAmbiance($: EngineInterface, reglage: unknown): Promise<void> {
  const garde = await $.store.get('ambiance').catch(() => undefined)
  const choix = estAmbiance(garde) ? garde : estAmbiance(reglage) ? reglage : 'projet'
  portee = ''
  await update($, ambiance, () => choix)
  await habiller($)
}

export async function choisirAmbiance($: EngineInterface, choix: Ambiance): Promise<void> {
  await update($, ambiance, () => choix)
  await $.store.set('ambiance', choix).catch(() => undefined)
  portee = ''
  if (choix === 'aucune') await $.theme.clear()
  else await habiller($)
}

export const poserAmbiance: Register = on => {
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const scene = e.props.plugin === 'studio' ? SCENES[e.props.scene] : undefined
    if (scene === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) return next(e)
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene.source} alt={scene.alt} isInteractive />
  })
}
