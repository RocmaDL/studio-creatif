// Écrire dans la zone de message, à la place de la personne, sans jamais envoyer.
import type { EngineInterface } from 'claude-code'

import { preparerDemande } from './depart'

/** Écrit une demande dans la zone de message, sans effacer ce qui y est déjà. */
export async function proposer($: EngineInterface, demande: string): Promise<void> {
  const { text } = await $.prompt.read()
  const { refusal } = await $.prompt.fill(
    text.trim() === '' ? { text: demande } : { text: `\n${demande}`, mode: 'append' },
  )
  if (refusal === 'no_composer') $.ui.toast(`À copier dans votre message : ${demande}`, { timeoutMs: 12_000 })
}

/** Envoie la demande tout de suite. Réservé aux boutons dont le nom annonce un départ. */
export async function lancer($: EngineInterface, demande: string, bouton: string): Promise<void> {
  const rappels = await preparerDemande($, demande, false)
  if (rappels.length > 0) {
    await $.session
      .append({ message: { type: 'user', content: [{ type: 'text', text: rappels.join('\n\n') }] } })
      .catch(() => undefined)
  }
  await $.prompt
    .submit({ text: demande, asUser: true, consent: `A cliqué sur « ${bouton} » dans l’atelier` })
    .catch(() => proposer($, demande))
}
