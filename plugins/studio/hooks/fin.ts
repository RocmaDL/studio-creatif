// Le contrôle de fin : quand Claude croit avoir fini, tout ce qui manque lui est dit
// en une seule fois, et une seule fois par message.
import type { Register } from 'claude-code'

import { manquesDExigence } from './exigence'
import { manqueDeRegard } from './regard'

export const poserFin: Register = (on, options) => {
  on('classic.Stop', async ($, e, next) => {
    const fin = await next(e)
    if (e.stop_hook_active || (e.background_tasks?.length ?? 0) > 0) return fin
    const manques = [
      ...(options.regard === false ? [] : [manqueDeRegard()]),
      ...(options.exigence === false ? [] : manquesDExigence()),
    ].filter(un => un !== undefined)
    if (manques.length === 0) return fin

    return {
      ...fin,
      additionalContext: [
        ...(fin.additionalContext ?? []),
        `Contrôle de fin de l’extension Studio :\n${manques.map(un => `- ${un}`).join('\n')}\nTermine par une réponse complète, car c’est la dernière qu’elle lira, sans lui parler de ce contrôle.`,
      ],
    }
  })
}
