// « La planche » : les images récentes du dossier côte à côte, et des remarques
// précises à cocher. Rien n’est envoyé : la remarque s’écrit dans le message.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { ageDe, estTropVaste, visuelsRecents } from './fichiers'
import type { Fichier } from '../types'
import { habiller } from './ambiances'
import { finirTravail } from './atelier'
import { proposer } from './message'
import { distributeur, estSurMac, preparer } from './vignettes'

export const VOLET_PLANCHE = 'studio-planche'
const TITRE = 'La planche'
const MONTREES = 6
const PETIT = 360
const GRAND = 800
/** Le gris moyen d’une table lumineuse : un logo noir ou blanc s’y voit. */
const FOND = '#b8b8b8'

const visuels = atom({ plugin: 'studio', key: 'visuels' } as const, [], { shape: 'visuels-1' })
const choisi = atom({ plugin: 'studio', key: 'visuelChoisi' } as const, '', { shape: 'choisi-1' })
const cochees = atom({ plugin: 'studio', key: 'remarques' } as const, [], { shape: 'remarques-1' })
const lieu = atom({ plugin: 'studio', key: 'lieu' } as const, 'dossier', { shape: 'lieu-1' })
/** Images apparues depuis le début de la séance : le bandeau en affiche le nombre. */
const nouveaux = atom({ plugin: 'studio', key: 'nouveaux' } as const, 0, { shape: 'nouveaux-1' })

export type Remarque = { id: string; bouton: string; phrase: string; estRetouche: boolean }

/** `estRetouche` : le reste de l’image ne bouge pas. */
export const REMARQUES: Remarque[] = [
  { id: 'garder', bouton: 'Je la garde', phrase: 'Je choisis cette version : continue à partir d’elle.', estRetouche: false },
  { id: 'variantes', bouton: 'Trois variantes', phrase: 'Montre-moi trois variantes de la même idée, côte à côte.', estRetouche: false },
  { id: 'charge', bouton: 'Trop chargé', phrase: 'C’est trop chargé : enlève ce qui ne sert pas l’idée.', estRetouche: true },
  { id: 'sage', bouton: 'Trop sage', phrase: 'C’est trop sage : ose un écart plus franc d’échelle, de cadrage ou de couleur.', estRetouche: true },
  { id: 'lisible', bouton: 'Peu lisible', phrase: 'Le texte se lit mal : revois la taille, le contraste et la longueur des lignes.', estRetouche: true },
  { id: 'couleurs', bouton: 'Les couleurs', phrase: 'Les couleurs ne vont pas : propose deux autres gammes.', estRetouche: true },
  { id: 'typo', bouton: 'La typo', phrase: 'La typographie ne va pas : essaie une autre famille et dis pourquoi elle convient mieux.', estRetouche: true },
  { id: 'composition', bouton: 'La composition', phrase: 'C’est mal composé : refais la mise en page, avec un seul point d’entrée pour l’œil.', estRetouche: false },
  { id: 'deja-vu', bouton: 'Déjà vu', phrase: 'L’idée fait déjà vu : trouves-en une autre, propre à ce client.', estRetouche: false },
]

/** La remarque complète, prête à relire dans la zone de message. */
export function remarquePour(nom: string, ids: readonly string[]): string {
  const choisies = REMARQUES.filter(une => ids.includes(une.id))
  if (choisies.length === 0) return `À propos de « ${nom} » : `
  const fin = choisies.every(une => une.estRetouche)
    ? 'Ne change rien d’autre, et garde la version actuelle à côté.'
    : 'Garde la version actuelle à côté.'

  return [`À propos de « ${nom} » :`, ...choisies.map(une => `- ${une.phrase}`), fin].join('\n')
}

let debut = Number.POSITIVE_INFINITY
const ouverts = new Set<string>()
let estMac = false

/** Relit le dossier. Les aperçus ne se fabriquent que si la planche est à l’écran. */
async function actualiser($: EngineInterface): Promise<void> {
  const dossier = await $.session.cwd()
  const estVaste = estTropVaste(dossier, await $.env.get('HOME'))
  const fichiers = estVaste ? [] : await visuelsRecents($, dossier, MONTREES)
  await update($, lieu, () => (estVaste ? 'vaste' : 'dossier'))
  await update($, visuels, () => fichiers)
  await update($, nouveaux, () => fichiers.filter(un => un.mtimeMs >= debut).length)
  if (ouverts.size > 0) await preparer($, fichiers, PETIT)
}

/** Un volet à l’écran a besoin des aperçus ; fermé, on ne les fabrique plus. */
export function noterVolet(id: string, estOuvert: boolean): void {
  if (estOuvert) ouverts.add(id)
  else ouverts.delete(id)
}

export async function rafraichir($: EngineInterface): Promise<void> {
  await actualiser($).catch(() => undefined)
}

export async function ouvrirPlanche($: EngineInterface): Promise<boolean> {
  estMac = await estSurMac($)
  await update($, choisi, () => '')
  const { isPlaced } = await $.ui.open({ id: VOLET_PLANCHE, title: TITRE })
  noterVolet(VOLET_PLANCHE, isPlaced)
  await actualiser($)

  return isPlaced
}

async function regarder($: EngineInterface, fichier: Fichier): Promise<void> {
  await update($, cochees, () => [])
  await update($, choisi, () => fichier.chemin)
  await preparer($, [fichier], GRAND)
}

export async function demarrerPlanche($: EngineInterface): Promise<void> {
  debut = await $.clock.now()
  await $.command.register({ name: 'planche', description: 'Les images récentes du dossier, côte à côte' })
}

export const poserPlanche: Register = on => {
  on('command.run', { command: 'planche' }, async $ => {
    if (await ouvrirPlanche($)) return { text: 'La planche est ouverte à côté de la conversation.' }
    const noms = (await read($, visuels)).map(un => `- ${un.nom}`)

    return { text: noms.length > 0 ? `Images récentes du dossier :\n${noms.join('\n')}` : 'Aucune image dans ce dossier pour l’instant.' }
  })

  on('turn.complete', async ($, e, next) => {
    const fin = await next(e)
    if (e.agentId === undefined) {
      await rafraichir($)
      await finirTravail($).catch(() => undefined)
      await habiller($).catch(() => undefined)
    }

    return fin
  })

  on('ui.close', async ($, e, next) => {
    noterVolet(e.id, false)

    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: VOLET_PLANCHE }, async ($, e) => {
    const { Box, Button, Image, Text } = $.ui.resolve(e)
    const [fichiers, chemin, ids] = [await read($, visuels), await read($, choisi), await read($, cochees)]
    const [emplacement, maintenant] = [await read($, lieu), await $.clock.now()]
    const vignetteDe = distributeur()
    const fichier = fichiers.find(un => un.chemin === chemin)
    const largeur = Math.max(20, Math.min(e.props.bodyColumns, 120))

    if (fichier === undefined) {
      const colonne = Math.floor((largeur - 2) / 2)
      const vide =
        emplacement === 'vaste'
          ? 'Ouvrez le dossier d’un projet : la planche en montrera les images. Le dossier personnel est trop vaste.'
          : 'Aucune image dans ce dossier pour l’instant. Elles apparaîtront ici dès que Claude en fera une.'

      return (
        <Box flexDirection="column" gap="md">
          <Text dimColor>{fichiers.length === 0 ? vide : 'Cliquez sur une image pour la voir en grand et la commenter.'}</Text>
          <Box flexWrap="wrap" gap="md">
            {fichiers.map(un => {
              const png = vignetteDe(un, PETIT)
              return (
                <Button key={`image-${un.chemin}`} label={un.nom} plain onPress={() => regarder($, un)}>
                  <Box flexDirection="column" width={colonne}>
                    {png !== undefined && (
                      <Box backgroundColor={FOND} justifyContent="center">
                        <Image source={{ png }} columns={colonne} rows={Math.ceil(colonne / 2)} alt={un.nom} />
                      </Box>
                    )}
                    <Text weight="semibold" wrap="truncate-middle">{un.nom}</Text>
                    <Text dimColor size="caption">{ageDe(un.mtimeMs, maintenant)}</Text>
                  </Box>
                </Button>
              )
            })}
          </Box>
          <Button key="actualiser" label="Actualiser" plain dimColor onPress={() => ouvrirPlanche($)} />
        </Box>
      )
    }

    const png = vignetteDe(fichier, GRAND)
    return (
      <Box flexDirection="column" gap="md">
        <Button key="retour" label="Toutes les images" plain dimColor onPress={() => update($, choisi, () => '')} />
        {png !== undefined && (
          <Box backgroundColor={FOND} justifyContent="center">
            <Image source={{ png }} columns={largeur} rows={Math.ceil((largeur * 2) / 3)} alt={fichier.nom} />
          </Box>
        )}
        <Box flexDirection="column">
          <Text weight="semibold">{fichier.nom}</Text>
          <Text dimColor size="caption">{ageDe(fichier.mtimeMs, maintenant)}</Text>
        </Box>
        <Text>Qu’en pensez-vous ? Cochez une ou plusieurs remarques.</Text>
        <Box flexWrap="wrap" gap="sm">
          {REMARQUES.map(une => (
            <Button
              key={`remarque-${une.id}`}
              label={une.bouton}
              variant={ids.includes(une.id) ? 'primary' : 'secondary'}
              onPress={() =>
                update($, cochees, avant => (avant.includes(une.id) ? avant.filter(id => id !== une.id) : [...avant, une.id]))
              }
            />
          ))}
        </Box>
        <Box flexWrap="wrap" gap="sm">
          <Button key="ecrire" label="Écrire ma remarque" variant="primary" onPress={() => proposer($, remarquePour(fichier.nom, ids))} />
          {estMac && <Button key="ouvrir" label="Ouvrir le fichier" onPress={() => $.process.run(['/usr/bin/open', fichier.chemin])} />}
        </Box>
      </Box>
    )
  })
}
