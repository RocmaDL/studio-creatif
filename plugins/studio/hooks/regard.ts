// « Le regard » : un visuel écrit en code (SVG, HTML) se juge en image. Si Claude
// s’arrête sans l’avoir regardé, il y est renvoyé une seule fois par message.
import { estVisuel, extensionDe, nomDe } from './fichiers'

const DESSINES = new Set(['svg', 'html', 'htm'])
const CAPTURE = /screenshot|preview_file|render|browser_batch|computer/i

/** Vrai quand cette action montre une image à Claude. Lire le code d’un SVG n’en montre pas. */
export function estUnRegard(outil: string, entree: Record<string, unknown>): boolean {
  if (outil === 'Read') {
    const chemin = String(entree.file_path ?? '')
    return estVisuel(chemin) && extensionDe(chemin) !== 'svg'
  }
  if (outil === 'Agent' || outil === 'Task') return String(entree.subagent_type ?? '').includes('critique-visuelle')
  if (/computer$/.test(outil)) return ['screenshot', 'zoom'].includes(String(entree.action ?? ''))

  return outil.startsWith('mcp__') && CAPTURE.test(outil)
}

let aRegarder = new Set<string>()

export function oublierRegard(): void {
  aRegarder = new Set()
}

/** À appeler après chaque action réussie de la conversation principale. */
export function noterRegard(outil: string, entree: Record<string, unknown>): void {
  const chemin = String(entree.file_path ?? '')
  if (['Write', 'Edit'].includes(outil) && DESSINES.has(extensionDe(chemin))) aRegarder.add(chemin)
  if (estUnRegard(outil, entree)) aRegarder.clear()
}

/** Ce qui manque quand un visuel dessiné n’a pas été regardé ; dit une seule fois. */
export function manqueDeRegard(): string | undefined {
  if (aRegarder.size === 0) return undefined
  const noms = [...aRegarder].map(nomDe).join(', ')
  aRegarder = new Set()

  return `Tu as modifié ${noms} sans le regarder. Rends-le en image, ouvre cette image et corrige ce qui heurte : texte coupé, chevauchement, contraste, alignement. Si aucun rendu n’est possible ici, dis-le-lui en une phrase. Si ce fichier n’est pas un visuel, passe.`
}
