// Le clic droit de l’application : comprendre, reformuler ou retenir un passage.
import type { Register } from 'claude-code'

import { proposer } from './message'

const LONGUEUR = 600

/** Le passage choisi, sur une ligne, coupé s’il est très long. */
export function citer(passage: string): string {
  const propre = passage.replace(/\s+/g, ' ').trim()
  return propre.length <= LONGUEUR ? propre : `${propre.slice(0, LONGUEUR).trimEnd()}…`
}

const GESTES = [
  { id: 'expliquer', titre: 'Explique-moi ça', detail: 'Avec des mots simples', debut: 'Explique-moi ceci simplement, avec un exemple tiré de mon métier' },
  { id: 'reformuler', titre: 'Reformule ce passage', detail: 'Plus court et plus clair', debut: 'Reformule ce passage, plus court et plus clair, sans changer le sens' },
  { id: 'retenir', titre: 'Retiens ça', detail: 'Pour les prochaines fois', debut: 'Retiens ceci pour la prochaine fois' },
] as const

export const poserClicDroit: Register = on => {
  on('ui.render', { component: 'ContextMenu' }, ($, e, next) => {
    const passage = citer(e.props.selection?.text ?? '')
    if (passage === '') return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {GESTES.map(geste => (
          <Button key={geste.id} onPress={() => proposer($, `${geste.debut} : « ${passage} »`)}>
            {geste.titre} <Text dimColor>{geste.detail}</Text>
          </Button>
        ))}
      </Box>
    )
  })
}
