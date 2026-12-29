// « En clair » : la ligne d’attente dit en français ce que Claude est en train de faire.
import type { EngineInterface, Register } from 'claude-code'
import { atom, read, update } from 'claude-code'

import { attenteDe } from './ambiances'
import { estVisuel, nomDe } from './fichiers'

const LONGUEUR = 70

const enCours = atom({ plugin: 'studio', key: 'enCours' } as const, '', { shape: 'en-cours-1' })

const ambiance = atom({ plugin: 'studio', key: 'ambiance' } as const, 'projet', { shape: 'ambiance-1' })
const pas = atom({ plugin: 'studio', key: 'pas' } as const, [], { shape: 'pas-1' })

const texte = (valeur: unknown): string => (typeof valeur === 'string' ? valeur.replace(/\s+/g, ' ').trim() : '')

function couper(phrase: string): string {
  return phrase.length <= LONGUEUR ? phrase : `${phrase.slice(0, LONGUEUR - 1).trimEnd()}…`
}

function hoteDe(adresse: string): string {
  return /^https?:\/\/(?:www\.)?([^/:?#]+)/.exec(adresse)?.[1] ?? 'internet'
}

/** « mcp__claude_ai_Gmail__search » donne « Gmail ». Un identifiant illisible ne donne rien. */
function serviceDe(outil: string): string {
  const nom = (outil.split('__')[1] ?? '').replace(/^claude_ai_/, '').replace(/^plugin_[^_]+_/, '').replace(/[_-]+/g, ' ').trim()
  return /[0-9a-f]{8}/i.test(nom) ? '' : nom
}

/** L’action en cours, dite simplement. `undefined` quand il n’y a rien d’utile à en dire. */
export function phrasePour(outil: string, entree: Record<string, unknown>): string | undefined {
  const fichier = nomDe(texte(entree.file_path) || texte(entree.notebook_path))
  switch (outil) {
    case 'Read':
      return couper(estVisuel(fichier) ? `Je regarde ${fichier}` : `Je lis ${fichier}`)
    case 'Write':
      return couper(`J’écris ${fichier}`)
    case 'Edit':
    case 'MultiEdit':
    case 'NotebookEdit':
      return couper(`Je modifie ${fichier}`)
    case 'Glob':
    case 'Grep':
      return 'Je cherche dans vos fichiers'
    case 'WebSearch':
      return couper(`Je cherche sur internet : ${texte(entree.query)}`)
    case 'WebFetch':
      return couper(`Je lis une page de ${hoteDe(texte(entree.url))}`)
    case 'Agent':
    case 'Task':
      return couper(texte(entree.description) ? `Un autre regard travaille : ${texte(entree.description)}` : 'Un autre regard travaille')
    case 'Skill':
      return 'Je relis ma méthode pour ce travail'
    case 'AskUserQuestion':
      return 'J’attends votre réponse'
    case 'Bash':
      return couper(texte(entree.description) || 'Je travaille sur vos fichiers')
    default:
      if (!outil.startsWith('mcp__')) return undefined
      return serviceDe(outil) ? couper(`J’utilise ${serviceDe(outil)}`) : 'J’utilise un de vos services connectés'
  }
}

/** Affiche ce que fait l’action pendant qu’elle a lieu. */
export async function dire<T>($: EngineInterface, outil: string, entree: Record<string, unknown>, action: () => Promise<T>): Promise<T> {
  const phrase = phrasePour(outil, entree) ?? ''
  await update($, enCours, () => phrase)
  try {
    return await action()
  } finally {
    await update($, enCours, vaut => (vaut === phrase ? '' : vaut))
  }
}

export const poserClair: Register = (on, options) => {
  if (options.clair === false) return

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const phrase = await read($, enCours)
    const { mode, message } = e.props
    if (message !== null) return next(e)
    const [decor, rang] = [await read($, ambiance), (await read($, pas)).length]
    const word =
      (mode === 'tool-use' || mode === 'tool-input') && phrase !== ''
        ? phrase
        : mode === 'responding'
          ? (attenteDe(decor, 'reponse', rang) ?? 'J’écris ma réponse')
          : mode === 'thinking' || mode === 'requesting'
            ? (attenteDe(decor, 'reflexion', rang) ?? 'Je réfléchis')
            : e.props.word

    return next({ ...e, props: { ...e.props, word } })
  })
}
