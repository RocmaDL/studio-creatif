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
  { id: 'carnet', nom: 'Carnet bordeaux' },
  { id: 'aucune', nom: 'Sans décor' },
] as const

export type Ambiance = (typeof AMBIANCES)[number]['id']
type Decor = Exclude<Ambiance, 'projet' | 'aucune'>
type Encres = { accent: string; bulle: string }

const ambiance = atom({ plugin: 'studio', key: 'ambiance' } as const, 'projet', { shape: 'ambiance-1' })

const ROLES = { danger: '#c8322b', success: '#2f7d46', warning: '#a86a10', pro: '#6b4fa0' }

export const GRIS = {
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
  carnet: {
    light: ['#f9b4ca', '#fdd0de', '#fff2f6', undefined, '#3d0f1c', '#6a1630', '#6f2440'],
    dark: ['#4d0f2c', '#5b1636', '#6b1f43', '#75274c', '#fff0f4', '#ffc9d8', '#f7b3c7'],
  },
} as const

const ENCRES: Record<Decor, Encres> = {
  table: { accent: '#2136c4', bulle: '#d9f24f' },
  labo: { accent: '#ff5b3d', bulle: '#ff5b3d' },
  riso: { accent: '#2f3fd4', bulle: '#ff7a5c' },
  carnet: { accent: '#7d1f3a', bulle: '#f27fa5' },
}

/**
 * Le carnet choisit ses couleurs une à une, de jour puis de nuit : des bulles roses
 * à l’encre bordeaux, et des boutons bordeaux le jour, roses la nuit. Le danger reste
 * un vermillon, pour qu’un bouton ordinaire ne ressemble jamais à une suppression.
 */
const RETOUCHES: Partial<Record<Decor, Record<'light' | 'dark', Record<string, string>>>> = {
  carnet: {
    light: {
      'bg-user-message': '#f27fa5',
      'text-user-message': '#3d0f1c',
      'role-accent-fill': '#7d1f3a',
      'role-accent-fill-hover': '#65152d',
      'role-accent-on': '#ffffff',
    },
    dark: {
      'bg-user-message': '#ff94b8',
      'text-user-message': '#330a16',
      'role-accent-fill': '#ffa6c4',
      'role-accent-fill-hover': '#ffc2d7',
      'role-accent-on': '#3d0f1c',
    },
  },
}

/** Le gris neutre glissé sous une image, pour que le rose n’en fausse pas les couleurs. */
export const PASSE_PARTOUT = '#b8b8b8'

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
  const roles = { ...ROLES, ...(decor === 'carnet' ? { danger: '#c4400f' } : {}), accent: encres.accent }
  const { theme, problems } = makeColors({
    label: `Studio ${decor}`,
    roles,
    ...(light === undefined ? { only: 'dark' as const } : { light: mode(light) }),
    dark: mode(dark),
  })
  const bulle = { 'bg-user-message': encres.bulle, 'text-user-message': encreSur(encres.bulle) }
  const inputs = Object.fromEntries(
    Object.entries(theme.inputs).map(([nom, valeurs]) => [nom, { ...valeurs, ...bulle, ...RETOUCHES[decor]?.[nom as 'light' | 'dark'] }]),
  )

  return { theme: { ...theme, inputs } as typeof theme, problems }
}

const STYLE: NonNullable<ThemeSetArgs['style']> = {
  Text: { fontSize: 16, lineHeight: 26 },
  Heading: { fontWeight: 'bold', letterSpacing: -0.3 },
  UserMessage: { backgroundColor: 'bg-user-message', color: 'text-user-message', radius: [2, 18, 2, 18], fontWeight: 'semibold', paddingX: 18, paddingY: 12 },
  AssistantMessage: { backgroundColor: 'surface-2', color: 'text-primary', radius: 2, paddingX: 22, paddingY: 14 },
  ToolUse: { backgroundColor: 'surface-1', color: 'text-secondary', radius: 2, paddingX: 10, paddingY: 4 },
}

type Regle = Extract<NonNullable<ThemeSetArgs['style']>['UserMessage'], { radius?: unknown }>

const BULLE: Regle = {
  backgroundColor: 'bg-user-message',
  color: 'text-user-message',
  radius: [18, 18, 4, 18],
  borderColor: '#7d1f3a59',
  borderWidth: 1,
  shadow: { y: 2, blur: 8, color: '#3d0f1c2b' },
  fontWeight: 'semibold',
  paddingX: 18,
  paddingY: 12,
}

// La réponse est une page du carnet : coins doux et petit signet bordeaux en haut à
// droite. Le milieu reste uni, on y lit.
const STYLE_CARNET: NonNullable<ThemeSetArgs['style']> = {
  Text: { fontSize: 16, lineHeight: 26 },
  Heading: { fontWeight: 'bold', color: 'text-secondary' },
  UserMessage: BULLE,
  AssistantMessage: {
    backgroundColor: 'surface-2',
    color: 'text-primary',
    radius: 12,
    paddingTop: 16,
    paddingBottom: 16,
    paddingLeft: 22,
    paddingRight: 34,
    shadow: { y: 2, blur: 8, color: '#3d0f1c24' },
    fill: {
      vector: {
        viewBox: 96,
        slice: 40,
        paths: [
          { d: 'M12 0H84Q96 0 96 12V84Q96 96 84 96H12Q0 96 0 84V12Q0 0 12 0Z', color: 'surface-2' },
          { d: 'M72 0H84V30L78 24L72 30Z', color: '#a3294a80' },
        ],
      },
    },
  },
  ToolUse: { backgroundColor: 'surface-1', color: 'text-secondary', radius: 8, borderColor: '#a3294a4d', borderWidth: 1, paddingX: 12, paddingY: 5 },
}

// Discrets : un froissement de page à l’envoi, deux clochettes quand c’est prêt.
const SONS_CARNET: NonNullable<ThemeSetArgs['sound']> = {
  cues: {
    send: { layers: [{ wave: 'pink', gain: 0.08, attack: 0.05, release: 0.12, filter: { type: 'bandpass', hz: 1200, to: 3200 } }] },
    done: { reverb: 0.25, layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.12, gain: 0.16, release: 0.7 }] },
    ask: { layers: [{ wave: 'sine', notes: ['A4', 'E5'], step: 0.14, gain: 0.18, release: 0.18 }] },
    error: { layers: [{ wave: 'triangle', notes: ['E4', 'C4'], step: 0.18, gain: 0.15, release: 0.3 }] },
  },
}

/** Ce que dit la ligne d’attente dans le carnet, à la place des mots ordinaires. */
export const ATTENTES = {
  reflexion: ['Je taille mon crayon', 'Je feuillette le carnet', 'Je compare deux roses', 'Je pèse mes mots'],
  reponse: ['Je recopie au propre', 'Je soigne la mise en page'],
} as const

/** `undefined` hors du carnet : la phrase habituelle reste. Le rang fait tourner les mots. */
export function attenteDe(decor: string, moment: keyof typeof ATTENTES, rang: number): string | undefined {
  if (decor !== 'carnet') return undefined
  return ATTENTES[moment][rang % ATTENTES[moment].length]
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
    backdrop: { scene: decor, glass: { blur: decor === 'carnet' ? 10 : 14, opacity: decor === 'carnet' ? 0.84 : 0.82 } },
    ...(decor === 'labo' ? { overrideColorScheme: 'dark' as const } : {}),
    style: decor === 'carnet' ? STYLE_CARNET : STYLE,
    sound: decor === 'carnet' ? SONS_CARNET : SONS,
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
