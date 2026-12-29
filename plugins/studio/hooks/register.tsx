// Mod « studio » : des idées à portée de clic, un rappel de méthode joint aux
// demandes, et un filet autour des suppressions, des originaux et des envois.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { ecrasementDans, envoiDans, suppressionDans } from './commandes'
import { rappelPour } from './demandes'
import type { Recherche } from './demandes'
import { FAMILLES, ideesEnTexte } from './idees'

const VOLET = 'studio-idees'
const TITRE = 'Que puis-je demander ?'
const JOURS_ENTRE_VEILLES = 14
const JOUR = 86_400_000

const familleActive = atom({ plugin: 'studio', key: 'famille' } as const, 'marque', { shape: 'famille-1' })
const estMasque = atom({ plugin: 'studio', key: 'estMasque' } as const, false, { shape: 'masque-1' })
const aPreciser = atom({ plugin: 'studio', key: 'aPreciser' } as const, false, { shape: 'preciser-1' })
const aProfil = atom({ plugin: 'studio', key: 'aProfil' } as const, true, { shape: 'profil-1' })

/** Messages qui ne viennent pas de la personne : aucun rappel à y joindre. */
const ORIGINES_AUTOMATIQUES = new Set([
  'task-notification',
  'scheduled-trigger',
  'peer',
  'peer-send-message',
  'projects-relay',
  'channel',
  'plugin',
])

async function lire($: EngineInterface, chemin: string): Promise<string | undefined> {
  try {
    return await $.fs.read(chemin)
  } catch {
    return undefined
  }
}

/** Écrit une demande dans la zone de message, sans effacer ce qui y est déjà. */
async function proposer($: EngineInterface, demande: string): Promise<void> {
  const { text } = await $.prompt.read()
  const { refusal } = await $.prompt.fill(
    text.trim() === '' ? { text: demande } : { text: `\n${demande}`, mode: 'append' },
  )
  if (refusal === 'no_composer') $.ui.toast(`À copier dans votre message : ${demande}`, { timeoutMs: 12_000 })
}

/** Regarde si le profil existe et si la dernière veille est ancienne. */
async function accueillir($: EngineInterface): Promise<void> {
  const maison = await $.env.get('HOME')
  if (!maison) return
  const profil = await lire($, `${maison}/Studio-Claude/profil.md`)
  await update($, aProfil, () => profil !== undefined)
  if (profil === undefined) return

  const veille = await lire($, `${maison}/Studio-Claude/veille.md`)
  const date = /Dernier passage\s*:\s*(\d{4}-\d{2}-\d{2})/.exec(veille ?? '')?.[1]
  if (!date) return
  const maintenant = await $.clock.now()
  const jours = Math.floor((maintenant - Date.parse(date)) / JOUR)
  const dernierRappel = Number((await $.store.get('dernierRappelDeVeille')) ?? 0)
  if (jours < JOURS_ENTRE_VEILLES || maintenant - dernierRappel < 3 * JOUR) return
  await $.store.set('dernierRappelDeVeille', maintenant)
  $.ui.toast(`Dernière veille il y a ${jours} jours. Dites « fais ma veille » quand vous voulez.`)
}

export const register: Register = (on, options) => {
  const recherche = (options.recherche ?? 'auto') as Recherche
  const estGarde = options.garde !== false
  const aBandeau = options.bandeau !== false

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'studio', description: 'Des idées de demandes, classées par métier' })
    await accueillir($)

    return next(e)
  })

  on('command.run', { command: 'studio' }, async $ => {
    const { isPlaced } = await $.ui.open({ id: VOLET, title: TITRE })

    return { text: isPlaced ? 'Les idées sont ouvertes à côté de la conversation.' : ideesEnTexte() }
  })

  on('prompt.submit', async ($, e, next) => {
    if (e.command || e.isMeta || ORIGINES_AUTOMATIQUES.has(e.origin.kind)) return next(e)
    const doitPreciser = await read($, aPreciser)
    if (doitPreciser) await update($, aPreciser, () => false)
    const rappel = rappelPour(e.text, recherche, doitPreciser)

    return next(rappel === undefined ? e : { ...e, context: [...(e.context ?? []), rappel] })
  })

  // Un contrôle qui échoue demande l’accord au lieu de tout bloquer.
  on('tool.check', { tool: ['Bash', 'Monitor'] }, async ($, e, next) => {
    const verdict = await next(e)
    if (!estGarde || verdict.decision === 'deny') return verdict
    const commande = (e.input as { command?: unknown } | undefined)?.command
    if (typeof commande !== 'string') return verdict

    const consigne = ecrasementDans(commande)
    if (consigne) return { decision: 'deny', reason: consigne }
    const cibles = suppressionDans(commande)
    if (cibles) {
      return {
        decision: 'ask',
        reason: `Suppression définitive : ${cibles.slice(0, 6).join(', ')}${cibles.length > 6 ? '…' : ''}. Refusez pour garder, ou demandez à Claude de mettre à la corbeille.`,
      }
    }
    return verdict
  }).catch(() => ({ decision: 'ask', reason: 'Le contrôle du studio n’a pas pu lire cette commande. Relisez-la avant d’accepter.' }))

  on('tool.check', { tool: /^mcp__/ }, async ($, e, next) => {
    const verdict = await next(e)
    if (!estGarde || verdict.decision === 'deny') return verdict
    const question = envoiDans(e.tool, e.input)

    return question ? { decision: 'ask', reason: question } : verdict
  }).catch(() => ({ decision: 'ask', reason: 'Le contrôle du studio n’a pas pu lire cette action. Relisez-la avant d’accepter.' }))

  on('ui.render', { component: 'Pane', requestId: VOLET }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const active = await read($, familleActive)
    const famille = FAMILLES.find(une => une.id === active) ?? FAMILLES[0]!

    return (
      <Box flexDirection="column" gap="md">
        <Text dimColor>Cliquez sur une idée, complétez les crochets, puis envoyez.</Text>
        <Box flexWrap="wrap" gap="sm">
          {FAMILLES.map(une => (
            <Button
              key={`famille-${une.id}`}
              label={une.nom}
              variant={une.id === famille.id ? 'primary' : 'secondary'}
              onPress={() => update($, familleActive, () => une.id)}
            />
          ))}
        </Box>
        <Box flexDirection="column" gap="sm">
          {famille.idees.map(idee => (
            <Button key={`idee-${idee.titre}`} label={idee.titre} plain onPress={() => proposer($, idee.demande)}>
              <Box flexDirection="column">
                <Text weight="semibold">{idee.titre}</Text>
                <Text dimColor>{idee.demande}</Text>
              </Box>
            </Button>
          ))}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!aBandeau || e.props.hasSurvey || e.props.isWorking || (await read($, estMasque))) return next(e)
    const { Box, Button } = $.ui.resolve(e)
    const [doitPreciser, estConnue] = [await read($, aPreciser), await read($, aProfil)]

    return (
      <Box flexWrap="wrap" gap="sm">
        {!estConnue && (
          <Button key="commencer" label="Commencer" variant="primary" onPress={() => proposer($, '/studio:demarrer')} />
        )}
        <Button key="idees" label="Idées" onPress={() => $.ui.open({ id: VOLET, title: TITRE })} />
        <Button
          key="preciser"
          label={doitPreciser ? 'Je préciserai votre prochain message' : 'Préciser ma demande'}
          variant={doitPreciser ? 'primary' : 'secondary'}
          onPress={() => update($, aPreciser, vaut => !vaut)}
        />
        <Button
          key="relire"
          label="Relire"
          onPress={() => proposer($, 'Relis ton dernier résultat avant que je l’envoie.')}
        />
        <Button key="masquer" label="Masquer" plain dimColor onPress={() => update($, estMasque, () => true)} />
      </Box>
    )
  })
}
