// Écrire dans la zone de message, à la place de la personne, sans jamais envoyer.
import type { EngineInterface } from 'claude-code'

/** Écrit une demande dans la zone de message, sans effacer ce qui y est déjà. */
export async function proposer($: EngineInterface, demande: string): Promise<void> {
  const { text } = await $.prompt.read()
  const { refusal } = await $.prompt.fill(
    text.trim() === '' ? { text: demande } : { text: `\n${demande}`, mode: 'append' },
  )
  if (refusal === 'no_composer') $.ui.toast(`À copier dans votre message : ${demande}`, { timeoutMs: 12_000 })
}
