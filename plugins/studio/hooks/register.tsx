// Mod « studio » : la méthode donnée à Claude, des idées à portée de clic, et un
// filet autour des suppressions, des originaux et des envois. Les autres volets
// ont chacun leur fichier.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { demarrerAmbiance, poserAmbiance } from './ambiances'
import { accueillirFenetre, commencerTravail, demarrerAtelier, noterPas, ouvrirAtelier, poserAtelier } from './atelier'
import { noterAudit } from './audit'
import { CONSIGNE_CORBEILLE, ecrasementDans, envoiDans, peutAllerALaCorbeille, suppressionDans } from './commandes'
import { preparerDemande, reglerDemande } from './depart'
import { dire, poserClair } from './clair'
import { poserClicDroit } from './clic-droit'
import { estVisuel } from './fichiers'
import { noterExigence, refusAvantRecherche } from './exigence'
import { noteDeFadeur, oublierFadeur } from './fadeur'
import { poserFin } from './fin'
import { FAMILLES, GARDER, REUSSI, champsDe, ideesEnTexte, remplir } from './idees'
import type { Idee } from './idees'
import { montrerImage, poserImages } from './images'
import { proposer } from './message'
import { ID_METHODE, METHODE } from './methode'
import { demarrerPlanche, ouvrirPlanche, poserPlanche, rafraichir } from './planche'
import { noterRegard, oublierRegard } from './regard'
import { noterSuivi, redonnerSuivi } from './reprise'
import { demarrerVersions, garderRecents, ouvrirVersions, poserVersions } from './versions'

const VOLET = 'studio-idees'
const TITRE = 'Que puis-je demander ?'
const JOURS_ENTRE_VEILLES = 14
const LECONS_AVANT_BILAN = 40
const JOUR = 86_400_000

const familleActive = atom({ plugin: 'studio', key: 'famille' } as const, 'marque', { shape: 'famille-1' })
const ideeOuverte = atom({ plugin: 'studio', key: 'ideeOuverte' } as const, '', { shape: 'idee-1' })
const estMasque = atom({ plugin: 'studio', key: 'estMasque' } as const, false, { shape: 'masque-1' })
const aPreciser = atom({ plugin: 'studio', key: 'aPreciser' } as const, false, { shape: 'preciser-1' })
const aProfil = atom({ plugin: 'studio', key: 'aProfil' } as const, true, { shape: 'profil-1' })

// Écrites par la planche et par les versions, lues ici pour le bandeau.
const nouveaux = atom({ plugin: 'studio', key: 'nouveaux' } as const, 0, { shape: 'nouveaux-1' })
const copies = atom({ plugin: 'studio', key: 'copies' } as const, [], { shape: 'copies-1' })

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

/** Réponses de la fiche ouverte. Elles ne quittent pas la séance. */
let reponses: Record<string, string> = {}

/** Sur un écran sans champ de saisie, l’idée part telle quelle, avec ses crochets. */
async function choisirIdee($: EngineInterface, idee: Idee, aUneFiche: boolean): Promise<void> {
  if (!aUneFiche) return proposer($, idee.demande)
  reponses = {}
  await update($, ideeOuverte, () => idee.titre)
}

/** Regarde si le profil existe et si la dernière veille est ancienne. */
async function accueillir($: EngineInterface): Promise<void> {
  const maison = await $.env.get('HOME')
  if (!maison) return
  const profil = await lire($, `${maison}/Studio-Claude/profil.md`)
  await update($, aProfil, () => profil !== undefined)
  if (profil === undefined) return

  const maintenant = await $.clock.now()
  const lecons = ((await lire($, `${maison}/Studio-Claude/lecons.md`)) ?? '').split('\n').filter(une => une.startsWith('- ')).length
  const dernierBilan = Number((await $.store.get('dernierRappelDeBilan')) ?? 0)
  if (lecons > LECONS_AVANT_BILAN && maintenant - dernierBilan > JOURS_ENTRE_VEILLES * JOUR) {
    await $.store.set('dernierRappelDeBilan', maintenant)
    $.ui.toast(`${lecons} leçons notées. Dites « fais le bilan de ce que tu as appris » pour faire le tri.`)
  }

  const veille = await lire($, `${maison}/Studio-Claude/veille.md`)
  const date = /Dernier passage\s*:\s*(\d{4}-\d{2}-\d{2})/.exec(veille ?? '')?.[1]
  if (!date) return
  const jours = Math.floor((maintenant - Date.parse(date)) / JOUR)
  const dernierRappel = Number((await $.store.get('dernierRappelDeVeille')) ?? 0)
  if (jours < JOURS_ENTRE_VEILLES || maintenant - dernierRappel < 3 * JOUR) return
  await $.store.set('dernierRappelDeVeille', maintenant)
  $.ui.toast(`Dernière veille il y a ${jours} jours. Dites « fais ma veille » quand vous voulez.`)
}

export const register: Register = (on, options) => {
  reglerDemande(options)
  const estGarde = options.garde !== false
  const aBandeau = options.bandeau !== false
  const aVersions = options.versions !== false
  const estClair = options.clair !== false
  const estAudacieux = options.audace !== false
  const estExigeant = options.exigence !== false
  const aAtelier = options.atelier !== false
  const aImages = options.images !== false

  poserPlanche(on, options)
  poserVersions(on, options)
  poserClair(on, options)
  poserFin(on, options)
  poserClicDroit(on, options)
  poserAmbiance(on, options)
  poserAtelier(on, options)
  poserImages(on, options)

  // La personne n’a pas à connaître l’art de la demande : Claude reçoit la méthode.
  on('prompt.compose', async ($, e, next) => {
    const { sections } = await next(e)
    if (options.methode === false || e.traits.includes('bare') || e.traits.includes('analysis')) return { sections }

    return { sections: [...sections, { id: ID_METHODE, text: METHODE, scope: 'session' }] }
  })

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'studio', description: 'Des idées de demandes, classées par métier' })
    await accueillir($)
    await demarrerPlanche($)
    // Un journal illisible n’empêche pas la séance de commencer.
    if (aVersions) await demarrerVersions($).catch(() => undefined)
    redonnerSuivi()
    // Un décor refusé ou un volet sans place ne doit rien retarder.
    await demarrerAmbiance($, options.ambiance).catch(() => undefined)
    await demarrerAtelier($, aAtelier).catch(() => undefined)

    return next(e)
  })

  on('session.attach', async ($, e, next) => {
    const attachee = await next(e)
    await accueillirFenetre($).catch(() => undefined)
    return attachee
  })

  on('session.compact', async ($, e, next) => {
    if (e.agentId === undefined) redonnerSuivi()
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      oublierRegard()
      oublierFadeur()
      await commencerTravail($).catch(() => undefined)
      if (aVersions) await garderRecents($).catch(() => undefined)
    }
    return next(e)
  })

  // Un sous-agent travaille en parallèle : sa ligne remplacerait celle de Claude.
  on('tool.call', async ($, e, next) => {
    const entree = e as unknown as Record<string, unknown>
    if (e.agentId !== undefined) {
      noterExigence(e.tool, entree, false, true)
      return next(e)
    }
    const refus = estExigeant ? refusAvantRecherche(e.tool, entree) : undefined
    if (refus !== undefined) return { deny: refus }

    await noterPas($, e.tool, entree).catch(() => undefined)
    const resultat = estClair ? await dire($, e.tool, entree, () => next(e)) : await next(e)
    if (resultat.deny !== undefined) return resultat
    const estRatee = resultat.isError === true
    const aide = noterExigence(e.tool, entree, estRatee)
    if (!estRatee) {
      noterRegard(e.tool, entree)
      noterAudit(e.tool, entree)
      noterSuivi(e.tool, entree)
      if (aImages) await montrerImage($, e.tool, e.tool_use_id, entree).catch(() => undefined)
      if (estVisuel(String(entree.file_path ?? ''))) await rafraichir($)
    }
    const fadeur = estAudacieux && !estRatee ? noteDeFadeur(e.tool, entree) : undefined
    const notes = [estExigeant ? aide : undefined, fadeur].filter(une => une !== undefined)
    if (notes.length === 0) return resultat

    return { ...resultat, context: [...(resultat.context ?? []), ...notes] } as typeof resultat
  })

  on('command.run', { command: 'studio' }, async $ => {
    const { isPlaced } = await $.ui.open({ id: VOLET, title: TITRE })

    return { text: isPlaced ? 'Les idées sont ouvertes à côté de la conversation.' : ideesEnTexte() }
  })

  on('prompt.submit', async ($, e, next) => {
    if (e.isMeta || ORIGINES_AUTOMATIQUES.has(e.origin.kind)) return next(e)
    const doitPreciser = !e.command && (await read($, aPreciser))
    if (doitPreciser) await update($, aPreciser, () => false)
    const rappels = await preparerDemande($, e.command ? '' : e.text, doitPreciser)

    return next(rappels.length === 0 ? e : { ...e, context: [...(e.context ?? []), ...rappels] })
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
      if (peutAllerALaCorbeille(commande, cibles, e.tool_use_id)) return { decision: 'deny', reason: CONSIGNE_CORBEILLE }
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
    const { Box, Button, Text, ...autres } = $.ui.resolve(e)
    const Input = 'Input' in autres ? autres.Input : undefined
    const active = await read($, familleActive)
    const titre = await read($, ideeOuverte)
    const idee = FAMILLES.flatMap(une => une.idees).find(une => une.titre === titre)

    if (idee !== undefined && Input !== undefined) {
      const ecrire = () => proposer($, remplir(idee.demande, reponses))
      const champ = (cle: string, label: string, exemple: string) => (
        <Input
          key={`champ-${cle}`}
          label={label}
          placeholder={exemple}
          value={reponses[cle] ?? ''}
          submitLabel="écrire"
          onInput={valeur => {
            reponses[cle] = valeur
          }}
          onSubmit={valeur => {
            reponses[cle] = valeur
            void ecrire()
          }}
        />
      )

      return (
        <Box flexDirection="column" gap="md">
          <Button key="retour" label="Toutes les idées" plain dimColor onPress={() => update($, ideeOuverte, () => '')} />
          <Text weight="semibold">{idee.titre}</Text>
          <Text dimColor>{idee.demande}</Text>
          {champsDe(idee.demande).map(nom => champ(nom, nom.charAt(0).toUpperCase() + nom.slice(1), ''))}
          {champ(REUSSI, 'Ce sera réussi si… (facultatif)', 'la date se lit à trois mètres')}
          {champ(GARDER, 'À garder tel quel (facultatif)', 'le logo et le slogan')}
          <Button key="ecrire" label="Écrire la demande" variant="primary" onPress={ecrire} />
        </Box>
      )
    }
    const famille = FAMILLES.find(une => une.id === active) ?? FAMILLES[0]!

    return (
      <Box flexDirection="column" gap="md">
        <Text dimColor>Cliquez sur une idée, complétez-la, puis envoyez.</Text>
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
            <Button key={`idee-${idee.titre}`} label={idee.titre} plain onPress={() => choisirIdee($, idee, Input !== undefined)}>
              <Box flexDirection="column">
                <Text weight="semibold">{idee.titre}</Text>
                <Text dimColor>{idee.demande}</Text>
              </Box>
            </Button>
          ))}
        </Box>
        <Button key="planche" label="Voir les images du dossier" onPress={() => ouvrirPlanche($)} />
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!aBandeau || e.props.hasSurvey || e.props.isWorking || (await read($, estMasque))) return next(e)
    const { Box, Button } = $.ui.resolve(e)
    const [doitPreciser, estConnue] = [await read($, aPreciser), await read($, aProfil)]
    const [images, gardees] = [await read($, nouveaux), await read($, copies)]

    return (
      <Box flexWrap="wrap" gap="sm">
        {!estConnue && (
          <Button key="commencer" label="Commencer" variant="primary" onPress={() => proposer($, '/studio:demarrer')} />
        )}
        <Button key="atelier" label="Atelier" onPress={() => ouvrirAtelier($)} />
        <Button key="idees" label="Idées" onPress={() => $.ui.open({ id: VOLET, title: TITRE })} />
        {images > 0 && <Button key="planche" label={`Planche · ${images}`} onPress={() => ouvrirPlanche($)} />}
        {aVersions && gardees.length > 0 && (
          <Button key="versions" label="Revenir en arrière" onPress={() => ouvrirVersions($)} />
        )}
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
        <Button
          key="oser"
          label="Oser plus"
          onPress={() => proposer($, 'C’est trop sage. Repars d’une idée que personne n’attend, et garde les informations.')}
        />
        <Button key="masquer" label="Masquer" plain dimColor onPress={() => update($, estMasque, () => true)} />
      </Box>
    )
  })
}
