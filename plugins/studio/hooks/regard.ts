// « Le regard » : un visuel écrit en code (SVG, HTML) se juge en image. Si Claude
// s’arrête sans l’avoir regardé, il y est renvoyé une seule fois par message.
import type { Register } from 'claude-code'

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

export const poserRegard: Register = (on, options) => {
  if (options.regard === false) return

  on('classic.Stop', async ($, e, next) => {
    const fin = await next(e)
    if (aRegarder.size === 0 || e.stop_hook_active || (e.background_tasks?.length ?? 0) > 0) return fin
    const noms = [...aRegarder].map(nomDe).join(', ')
    aRegarder = new Set()

    return {
      ...fin,
      additionalContext: [
        ...(fin.additionalContext ?? []),
        `Tu as modifié ${noms} sans le regarder. Rends-le en image, ouvre cette image et corrige ce qui heurte : texte coupé, chevauchement, contraste, alignement. Si aucun rendu n’est possible ici, dis-le-lui en une phrase. Termine par une réponse complète, car c’est la dernière qu’elle lira. Si ce fichier n’est pas un visuel, dis simplement que tu as fini.`,
      ],
    }
  })
}
