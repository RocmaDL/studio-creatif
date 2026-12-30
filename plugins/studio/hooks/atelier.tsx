// « L’atelier » : la pièce où l’on travaille. Au repos, il montre le projet, ses
// images et de quoi lancer une création sans rien rédiger. Pendant le travail, il
// montre ce qui se fait.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { AMBIANCES, PASSE_PARTOUT, attenteDe, choisirAmbiance } from './ambiances'
import { MASCOTTE } from './carnet'
import type { Fichier } from '../types'
import { phrasePour } from './clair'
import { lancer, proposer } from './message'
import { noterVolet, ouvrirPlanche, rafraichir } from './planche'
import { regarderProjet } from './reprise'
import { distributeur } from './vignettes'
import { demarrerVisite, etapeDeVisite, fermerVisite, noterVisite, reprendreVisite } from './visite'

export const VOLET_ATELIER = 'studio-atelier'
const TITRE = 'L’atelier'
const VIGNETTE = 360
const PAS_MONTRES = 6

const visuels = atom({ plugin: 'studio', key: 'visuels' } as const, [], { shape: 'visuels-1' })
const nouveaux = atom({ plugin: 'studio', key: 'nouveaux' } as const, 0, { shape: 'nouveaux-1' })
const projet = atom({ plugin: 'studio', key: 'projet' } as const, { nom: '', etapes: [], suite: '' }, { shape: 'projet-1' })
const ambiance = atom({ plugin: 'studio', key: 'ambiance' } as const, 'projet', { shape: 'ambiance-1' })
const pas = atom({ plugin: 'studio', key: 'pas' } as const, [], { shape: 'pas-1' })
const auTravail = atom({ plugin: 'studio', key: 'auTravail' } as const, false, { shape: 'travail-1' })
const commande = atom({ plugin: 'studio', key: 'commande' } as const, { support: '', ton: '' }, { shape: 'commande-1' })
const aProfil = atom({ plugin: 'studio', key: 'aProfil' } as const, true, { shape: 'profil-1' })
const visite = atom({ plugin: 'studio', key: 'visite' } as const, { estOuverte: false, faites: [] }, { shape: 'visite-1' })

const DEMANDE_AUTO =
  'Fais du mode Auto le mode de départ de toutes mes sessions : dans ~/.claude/settings.json, « permissions.defaultMode » vaut « auto ». Allume aussi la mise à jour automatique du studio : « autoUpdate » vaut true dans extraKnownMarketplaces, à l’entrée « studio-creatif », avec sa source. Garde une copie du fichier et tout ce qu’il contient déjà.'

export const SUPPORTS = ['Une affiche', 'Un logo', 'Un post', 'Une plaquette', 'Une page web', 'Un packaging']
export const TONS = ['Surprenant', 'Drôle', 'Élégant', 'Brut', 'Tendre', 'Sobre']

/** La demande écrite à la place de la personne : elle a cliqué deux fois et dit une phrase. */
export function demandeDe(support: string, ton: string, sujet: string): string {
  const quoi = `${support.charAt(0).toLowerCase()}${support.slice(1)}`
  const pour = sujet.trim() === '' ? 'Le sujet est dans les documents du dossier.' : `Le sujet : ${sujet.trim().replace(/[.\s]+$/, '')}.`
  return [
    `Crée ${quoi}. ${pour}`,
    ton === '' ? '' : `Le ton : ${ton.toLowerCase()}.`,
    'Montre-moi trois directions franchement différentes, en images, côte à côte.',
  ].filter(une => une !== '').join('\n')
}

type Suite = { bouton: string; demande: string }

/** L’étape qui vient, d’après ce que le dossier contient déjà. */
export function etapeSuivante(etapes: readonly string[], suite: string): Suite {
  if (suite !== '') return { bouton: 'Reprendre le projet', demande: `Reprends le projet là où nous en étions. Prochaine étape notée : ${suite}` }
  if (!etapes.includes('brief')) return { bouton: 'Poser le brief', demande: 'Pose le brief de ce projet avec moi : lis les documents du dossier, puis demande-moi ce qui manque.' }
  if (!etapes.includes('direction')) return { bouton: 'Chercher trois directions', demande: 'Cherche trois directions artistiques pour ce projet, d’après le brief, et montre-les-moi en images, côte à côte.' }
  if (!etapes.includes('images')) return { bouton: 'Passer à la création', demande: 'Crée la première pièce de ce projet, d’après le brief et la direction retenue.' }
  return { bouton: 'Vérifier avant d’envoyer', demande: 'Vérifie les dernières pièces de ce projet avant que je les envoie, et corrige ce qui doit l’être sans changer l’idée.' }
}

const AVIS: { id: string; bouton: string; demande: (nom: string) => string }[] = [
  { id: 'garder', bouton: 'Je la garde', demande: nom => `Je choisis « ${nom} ». Continue à partir d’elle.` },
  { id: 'oser', bouton: 'Plus fou', demande: nom => `« ${nom} » : garde l’idée et pousse-la beaucoup plus loin. Une nouvelle version, à côté de l’ancienne.` },
  { id: 'trois', bouton: 'Trois variantes', demande: nom => `Fais trois variantes franches de « ${nom} », sur la même idée, côte à côte.` },
]

let sujet = ''
let estAccueillie = true

export async function ouvrirAtelier($: EngineInterface): Promise<boolean> {
  const { isPlaced } = await $.ui.open({ id: VOLET_ATELIER, title: TITRE })
  noterVolet(VOLET_ATELIER, true)
  await rafraichir($)
  await regarderProjet($, (await read($, visuels)).length > 0)

  return isPlaced
}

export async function demarrerAtelier($: EngineInterface, doitOuvrir: boolean): Promise<void> {
  await $.command.register({ name: 'atelier', description: 'Le projet, ses images, et de quoi lancer une création' })
  await $.command.register({ name: 'visite', description: 'Refaire la visite guidée de l’atelier' })
  await update($, auTravail, () => false)
  await demarrerVisite($)
  estAccueillie = !doitOuvrir
  await accueillirFenetre($)
}

/** L’application peut s’attacher après le début de la séance. L’atelier s’ouvre alors, une seule fois. */
export async function accueillirFenetre($: EngineInterface): Promise<void> {
  if (estAccueillie || (await $.session.surfaces()).every(une => une === 'terminal')) return
  estAccueillie = true
  await ouvrirAtelier($)
}

export async function commencerTravail($: EngineInterface): Promise<void> {
  await update($, pas, () => [])
  await update($, auTravail, () => true)
}

export async function finirTravail($: EngineInterface): Promise<void> {
  await update($, auTravail, () => false)
  await regarderProjet($, (await read($, visuels)).length > 0)
}

/** Une ligne par action différente : « Je lis menu.md », puis « Je dessine… ». */
export async function noterPas($: EngineInterface, outil: string, entree: Record<string, unknown>): Promise<void> {
  const phrase = phrasePour(outil, entree)
  if (phrase === undefined) return
  await update($, pas, liste => (liste.at(-1) === phrase ? liste : [...liste, phrase].slice(-PAS_MONTRES)))
}

export const poserAtelier: Register = on => {
  on('command.run', { command: 'atelier' }, async $ => ({
    text: (await ouvrirAtelier($)) ? 'L’atelier est ouvert à côté de la conversation.' : 'L’atelier s’affiche dans l’application Claude, partie Code. Ici, `/studio` donne des idées de demandes.',
  }))

  on('command.run', { command: 'visite' }, async $ => {
    await reprendreVisite($)
    return { text: (await ouvrirAtelier($)) ? 'La visite commence dans l’atelier, à côté de la conversation.' : 'La visite se fait dans l’application Claude, partie Code.' }
  })

  on('ui.render', { component: 'Pane', requestId: VOLET_ATELIER }, async ($, e) => {
    const { Box, Button, Text, ...autres } = $.ui.resolve(e)
    const Input = 'Input' in autres ? autres.Input : undefined
    const Image = 'Image' in autres ? autres.Image : undefined
    const Svg = 'Svg' in autres && (e.surface === 'desktop' || e.surface === 'mobile') ? autres.Svg : undefined
    const [images, ici, travaille] = [await read($, visuels), await read($, projet), await read($, auTravail)]
    const [etapesDites, fraiches] = [await read($, pas), await read($, nouveaux)]
    const { support, ton } = await read($, commande)
    const decor = await read($, ambiance)
    const largeur = Math.max(20, Math.min(e.props.bodyColumns, 100))
    const vignetteDe = distributeur()
    const suite = etapeSuivante(ici.etapes, ici.suite)
    const estCarnet = decor === 'carnet'
    const attente = attenteDe(decor, 'reflexion', etapesDites.length) ?? 'Je réfléchis'

    const image = (un: Fichier, colonnes: number) => {
      const png = vignetteDe(un, VIGNETTE)
      return png !== undefined && Image !== undefined ? (
        estCarnet ? (
          // Un passe-partout gris : le rose ne touche pas l’image.
          <Box backgroundColor={PASSE_PARTOUT} padding="sm" justifyContent="center">
            <Image source={{ png }} columns={colonnes - 2} rows={Math.ceil((colonnes - 2) / 2)} alt={un.nom} />
          </Box>
        ) : (
          <Image source={{ png }} columns={colonnes} rows={Math.ceil(colonnes / 2)} alt={un.nom} />
        )
      ) : (
        <Text dimColor wrap="truncate-middle">{un.nom}</Text>
      )
    }

    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="column" gap="sm">
          <Text weight="semibold">{travaille ? (etapesDites.at(-1) ?? attente) : ici.nom || TITRE}</Text>
          {images[0] !== undefined && image(images[0], largeur)}
        </Box>
      )
    }

    const enTete = (
      <Box flexDirection="column" gap="sm">
        {estCarnet && Svg !== undefined && <Svg source={MASCOTTE} alt="Un tube de gouache souriant" width={56} height={81} />}
        <Text size="title" weight="bold">{ici.nom || 'Bienvenue à l’atelier'}</Text>
        {ici.nom === '' ? (
          <Text dimColor>Ouvrez le dossier d’un projet pour y retrouver son brief, ses images et sa prochaine étape.</Text>
        ) : (
          <Box gap="md" flexWrap="wrap">
            {[['brief', 'Brief'], ['direction', 'Direction'], ['images', 'Images']].map(([id, nom]) => (
              <Text key={`etape-${id}`} dimColor={!ici.etapes.includes(id!)} weight={ici.etapes.includes(id!) ? 'semibold' : 'regular'}>
                {ici.etapes.includes(id!) ? `${nom} : fait` : `${nom} : à faire`}
              </Text>
            ))}
          </Box>
        )}
      </Box>
    )

    if (travaille) {
      return (
        <Box flexDirection="column" gap="lg">
          {enTete}
          <Box flexDirection="column" gap="xs">
            <Text dimColor>En ce moment</Text>
            <Text size="heading" weight="semibold">{etapesDites.at(-1) ?? attente}</Text>
            {etapesDites.slice(0, -1).reverse().map((phrase, rang) => <Text key={`pas-${rang}`} dimColor>{phrase}</Text>)}
          </Box>
          {fraiches > 0 && (
            <Box flexDirection="column" gap="sm">
              <Text dimColor>{estCarnet ? 'Tout juste sorti de presse' : 'Ce qui vient de sortir'}</Text>
              {images.slice(0, Math.min(3, fraiches)).map(un => <Box key={`frais-${un.chemin}`}>{image(un, largeur)}</Box>)}
            </Box>
          )}
        </Box>
      )
    }

    const { estOuverte, faites } = await read($, visite)
    const etape = estOuverte ? etapeDeVisite(faites, await read($, aProfil), ici.nom !== '') : undefined
    const ambiances = e.surface === 'desktop' && (
      <Box flexWrap="wrap" gap="sm">
        {AMBIANCES.map(une => (
          <Button key={`ambiance-${une.id}`} label={une.nom} variant={une.id === decor ? 'primary' : 'secondary'} onPress={() => choisirAmbiance($, une.id)} />
        ))}
      </Box>
    )
    const guide = etape !== undefined && (
      <Box flexDirection="column" gap="sm" borderStyle="round" padding="md">
        <Text dimColor>{etape.restantes === 1 ? 'Visite guidée, dernière étape' : `Visite guidée, encore ${etape.restantes} étapes`}</Text>
        <Text size="heading" weight="semibold">{etape.titre}</Text>
        <Text>{etape.texte}</Text>
        {etape.id === 'ambiance' && ambiances}
        <Box flexWrap="wrap" gap="sm">
          {etape.id === 'autonomie' && (
            <Button key="visite-autonomie" label="Le régler pour tous mes projets" onPress={() => lancer($, DEMANDE_AUTO, 'Le régler pour tous mes projets')} />
          )}
          {etape.id === 'profil' && (
            <Button
              key="visite-profil"
              label="Faire connaissance"
              variant="primary"
              onPress={async () => {
                await noterVisite($, 'profil')
                await lancer($, 'Démarre avec le studio.', 'Faire connaissance')
              }}
            />
          )}
          <Button key="visite-suite" label={etape.suite} variant={etape.id === 'profil' || etape.id === 'creer' ? 'secondary' : 'primary'} onPress={() => noterVisite($, etape.id)} />
          <Button key="visite-fermer" label="Fermer la visite" plain dimColor onPress={() => fermerVisite($)} />
        </Box>
      </Box>
    )

    const partir = async () => {
      await noterVisite($, 'creer')
      const demande = demandeDe(support, ton, sujet)
      sujet = ''
      await update($, commande, () => ({ support: '', ton: '' }))
      await lancer($, demande, 'Lancer trois directions')
    }
    const choix = (liste: readonly string[], actif: string, cle: 'support' | 'ton') => (
      <Box flexWrap="wrap" gap="sm">
        {liste.map(un => (
          <Button
            key={`${cle}-${un}`}
            label={un}
            variant={un === actif ? 'primary' : 'secondary'}
            onPress={() => update($, commande, avant => ({ ...avant, [cle]: avant[cle] === un ? '' : un }))}
          />
        ))}
      </Box>
    )

    return (
      <Box flexDirection="column" gap="lg">
        {enTete}
        {guide}
        {ici.nom !== '' && (
          <Box flexDirection="column" gap="sm">
            {ici.suite !== '' && <Text>{ici.suite}</Text>}
            <Button key="suite" label={suite.bouton} variant="primary" onPress={() => lancer($, suite.demande, suite.bouton)} />
          </Box>
        )}
        {images.length > 0 && (
          <Box flexDirection="column" gap="md">
            <Text weight="semibold">Vos dernières images</Text>
            {images.slice(0, 3).map((un, rang) => (
              <Box key={`carte-${un.chemin}`} flexDirection="column" gap="xs">
                {image(un, largeur)}
                <Box flexWrap="wrap" gap="sm">
                  {AVIS.map(avis => (
                    <Button key={`${avis.id}-${rang}`} label={avis.bouton} onPress={async () => {
                      await noterVisite($, 'avis')
                      await lancer($, avis.demande(un.nom), avis.bouton)
                    }} />
                  ))}
                </Box>
              </Box>
            ))}
            <Button key="planche" label="Toutes les images, avec des remarques à cocher" plain dimColor onPress={() => ouvrirPlanche($)} />
          </Box>
        )}
        <Box flexDirection="column" gap="sm">
          <Text weight="semibold">Créer</Text>
          {choix(SUPPORTS, support, 'support')}
          {support !== '' && <Text dimColor>Dans quel ton ? (facultatif)</Text>}
          {support !== '' && choix(TONS, ton, 'ton')}
          {support !== '' && Input !== undefined && (
            <Input
              key="sujet"
              label="Pour qui, pour dire quoi ?"
              placeholder="la boulangerie ferme du 2 au 15 août"
              value={sujet}
              submitLabel="lancer"
              onInput={valeur => {
                sujet = valeur
              }}
              onSubmit={valeur => {
                sujet = valeur
                void partir()
              }}
            />
          )}
          {support !== '' && (
            <Button
              key="lancer"
              label={Input === undefined ? 'Écrire la demande' : 'Lancer trois directions'}
              variant="primary"
              onPress={() => (Input === undefined ? proposer($, demandeDe(support, ton, '')) : partir())}
            />
          )}
          <Button key="idees" label="Autre chose : marque, web, textes, devis…" plain dimColor onPress={() => $.ui.open({ id: 'studio-idees', title: 'Que puis-je demander ?' })} />
        </Box>
        {ambiances !== false && etape?.id !== 'ambiance' && (
          <Box flexDirection="column" gap="sm">
            <Text weight="semibold">L’ambiance</Text>
            {ambiances}
          </Box>
        )}
        {etape === undefined && <Button key="visite-refaire" label="Refaire la visite guidée" plain dimColor onPress={() => reprendreVisite($)} />}
      </Box>
    )
  })
}
