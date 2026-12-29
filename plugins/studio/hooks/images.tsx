// Une image que Claude fait ou regarde apparaît sous l’action, dans la conversation.
import { atom, read } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { PASSE_PARTOUT } from './ambiances'

import { estVisuel, nomDe } from './fichiers'
import { distributeur, preparer } from './vignettes'
import type { Source } from './vignettes'

const COTE = 480
const COLONNES = 46
const GARDEES = 40
const montrees = new Map<string, Source>()
const ambiance = atom({ plugin: 'studio', key: 'ambiance' } as const, 'projet', { shape: 'ambiance-1' })

export async function montrerImage($: EngineInterface, outil: string, id: string, entree: Record<string, unknown>): Promise<void> {
  const chemin = String(entree.file_path ?? '')
  if (!['Read', 'Write', 'Edit'].includes(outil) || !estVisuel(chemin)) return
  const etat = await $.fs.stat(chemin).catch(() => undefined)
  if (etat === undefined) return
  const source = { chemin, mtimeMs: etat.mtimeMs, taille: etat.size }
  montrees.set(id, source)
  for (const cle of montrees.keys()) {
    if (montrees.size <= GARDEES) break
    montrees.delete(cle)
  }
  await preparer($, [source], COTE)
}

export const poserImages: Register = (on, options) => {
  if (options.images === false) return

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const source = montrees.get(e.props.tool_use_id)
    if (source === undefined || e.surface === 'terminal') return next(e)
    const png = distributeur()(source, COTE)
    if (png === undefined) return next(e)
    const { Box, Image } = $.ui.resolve(e)
    const vignette = <Image source={{ png }} columns={COLONNES} rows={Math.ceil(COLONNES / 2)} alt={nomDe(source.chemin)} />
    const estCarnet = (await read($, ambiance)) === 'carnet'

    return (
      <Box flexDirection="column" gap="sm">
        {await next(e)}
        {estCarnet ? <Box backgroundColor={PASSE_PARTOUT} padding="sm">{vignette}</Box> : vignette}
      </Box>
    )
  })
}
