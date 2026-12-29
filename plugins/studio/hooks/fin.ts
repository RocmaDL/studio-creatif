// Le contrôle de fin : quand Claude croit avoir fini, tout ce qui manque lui est dit
// en une seule fois. Un second renvoi n’existe que pour une réponse qui, après l’audit,
// énumère encore des défauts.
import type { Register } from 'claude-code'

import { aveuRestant, manquesDAudit } from './audit'
import { manquesDExigence } from './exigence'
import { manqueDeRegard } from './regard'
import { manqueDeSuivi } from './reprise'

export const poserFin: Register = (on, options) => {
  on('classic.Stop', async ($, e, next) => {
    const fin = await next(e)
    if ((e.background_tasks?.length ?? 0) > 0) return fin
    const reponse = e.last_assistant_message ?? ''
    const estAudite = options.audit !== false
    const manques = e.stop_hook_active ? [estAudite ? aveuRestant(reponse) : undefined] : [
      ...(options.regard === false ? [] : [manqueDeRegard()]),
      ...(estAudite ? manquesDAudit(reponse) : []),
      ...(options.exigence === false ? [] : manquesDExigence()),
    ]
    const dits = manques.filter(un => un !== undefined)
    if (dits.length === 0) return fin
    // Jamais un renvoi pour le seul suivi : il profite d’un retour déjà décidé.
    const suivi = e.stop_hook_active ? undefined : manqueDeSuivi()
    if (suivi !== undefined) dits.push(suivi)

    return {
      ...fin,
      additionalContext: [
        ...(fin.additionalContext ?? []),
        `Contrôle de fin de l’extension Studio :\n${dits.map(un => `- ${un}`).join('\n')}\nTermine par une réponse complète, car c’est la dernière qu’elle lira, sans lui parler de ce contrôle.`,
      ],
    }
  })
}
