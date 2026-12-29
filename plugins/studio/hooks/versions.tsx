// « Revenir en arrière » : une copie de chaque fichier avant que Claude n’y touche.
// Une copie ratée ne doit jamais empêcher le travail d’avancer.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Copie } from '../types'
import { ageDe, estTropVaste, estVisuel, extensionDe, nomDe, visuelsRecents } from './fichiers'
import { distributeur, empreinte, estSurMac, preparer } from './vignettes'

export const VOLET_VERSIONS = 'studio-versions'
const TITRE = 'Revenir en arrière'
const CLE = 'copies'
const JOUR = 86_400_000
const JOURS_GARDES = 30
const PAR_FICHIER = 10
const TAILLE_MAX = 20_000_000
const TOTAL_MAX = 500_000_000
const IMAGES_SUIVIES = 8
const AFFICHES = 8
const PETIT = 200

/** Ce qui s’ouvre sans rien exécuter. */
const DOCUMENTS = new Set(['md', 'txt', 'csv', 'docx', 'xlsx', 'pptx', 'indd', 'idml', 'html', 'htm'])

const copies = atom({ plugin: 'studio', key: 'copies' } as const, [], { shape: 'copies-1' })

/** Sépare ce qui reste de ce qui peut partir : trop vieux, trop nombreux, trop lourd. */
export function trier(liste: readonly Copie[], maintenant: number): { gardees: Copie[]; perimees: Copie[] } {
  const gardees: Copie[] = []
  const perimees: Copie[] = []
  const parFichier = new Map<string, number>()
  let total = 0
  for (const une of [...liste].sort((a, b) => b.quand - a.quand)) {
    const rang = (parFichier.get(une.original) ?? 0) + 1
    const estPerimee = maintenant - une.quand > JOURS_GARDES * JOUR || rang > PAR_FICHIER || total + une.taille > TOTAL_MAX
    if (estPerimee) {
      perimees.push(une)
      continue
    }
    parFichier.set(une.original, rang)
    total += une.taille
    gardees.push(une)
  }
  return { gardees, perimees }
}

/** Les copies se font l’une après l’autre : deux écritures du journal ne se croisent pas. */
let file: Promise<unknown> = Promise.resolve()
function enFile<T>(travail: () => Promise<T>): Promise<T> {
  const suite = file.then(travail, travail)
  file = suite.catch(() => undefined)
  return suite
}

async function lireJournal($: EngineInterface): Promise<Copie[]> {
  const garde = await $.store.get(CLE)
  return Array.isArray(garde) ? (garde as Copie[]) : []
}

async function garderMaintenant($: EngineInterface, original: string): Promise<void> {
  const maison = await $.env.get('HOME')
  if (!maison || original.startsWith(`${maison}/Studio-Claude/versions/`)) return
  const etat = await $.fs.stat(original).catch(() => undefined)
  if (etat === undefined || etat.kind !== 'file' || etat.size > TAILLE_MAX) return

  const journal = await lireJournal($)
  if (journal.some(une => une.original === original && une.mtimeMs === etat.mtimeMs && une.taille === etat.size)) return
  const quand = await $.clock.now()
  const jour = new Date(quand).toISOString().slice(0, 10)
  const copie = `${maison}/Studio-Claude/versions/${jour}/${empreinte(`${original}|${quand}|${etat.mtimeMs}|${etat.size}`)}/${nomDe(original)}`
  await $.fs.copy(original, copie)

  const nouvelle: Copie = { original, copie, mtimeMs: etat.mtimeMs, taille: etat.size, quand }
  const { gardees, perimees } = trier([nouvelle, ...journal], quand)
  await $.store.set(CLE, gardees)
  await update($, copies, () => gardees)
  // Seulement nos propres copies, jamais un fichier de la personne.
  for (const une of perimees) {
    if (une.copie.startsWith(`${maison}/Studio-Claude/versions/`)) await $.fs.remove(une.copie).catch(() => undefined)
  }
}

function garder($: EngineInterface, original: string): Promise<void> {
  return enFile(() => garderMaintenant($, original))
}

/** Fichiers repris par la personne : Claude l’apprend au message suivant. */
let repris: string[] = []

async function reprendre($: EngineInterface, une: Copie): Promise<void> {
  try {
    // L’état actuel est gardé d’abord. Sans cette copie, on ne remplace rien.
    const existe = await $.fs.exists(une.original)
    if (existe) {
      await garder($, une.original)
      const etat = await $.fs.stat(une.original)
      const estGardee = (await lireJournal($)).some(
        autre => autre.original === une.original && autre.mtimeMs === etat.mtimeMs && autre.taille === etat.size,
      )
      if (!estGardee) {
        $.ui.toast(`« ${nomDe(une.original)} » est trop lourd pour être gardé : rien n’a été remplacé.`)
        return
      }
    }
    await $.fs.copy(une.copie, une.original)
    repris = [...new Set([...repris, une.original])]
    $.ui.toast(`« ${nomDe(une.original)} » est revenu en arrière. La version remplacée est gardée aussi.`)
  } catch {
    $.ui.toast(`Impossible de reprendre « ${nomDe(une.original)} ». Rien d’autre n’a changé.`)
  }
}

const enSource = (une: Copie) => ({ chemin: une.copie, mtimeMs: une.mtimeMs, taille: une.taille })

export async function ouvrirVersions($: EngineInterface): Promise<boolean> {
  estMac = await estSurMac($)
  const { isPlaced } = await $.ui.open({ id: VOLET_VERSIONS, title: TITRE })
  const liste = await lireJournal($)
  await update($, copies, () => liste)
  if (isPlaced) await preparer($, liste.filter(une => estVisuel(une.original)).slice(0, 24).map(enSource), PETIT)

  return isPlaced
}

let estMac = false

export async function demarrerVersions($: EngineInterface): Promise<void> {
  await $.command.register({ name: 'versions', description: 'Reprendre une version précédente d’un fichier' })
  const liste = await lireJournal($)
  await update($, copies, () => liste)
}

/** Une image refaite par une commande ne passe pas par Write : on la garde avant chaque demande. */
export async function garderRecents($: EngineInterface): Promise<void> {
  const dossier = await $.session.cwd()
  if (estTropVaste(dossier, await $.env.get('HOME'))) return
  for (const un of await visuelsRecents($, dossier, IMAGES_SUIVIES)) await garder($, un.chemin)
}

/** Dit une seule fois à Claude quels fichiers ont été repris. */
export function rappelDeReprise(): string | undefined {
  if (repris.length === 0) return undefined
  const noms = repris.join(', ')
  repris = []

  return `La personne vient de reprendre une version précédente de : ${noms}. Relis ces fichiers avant d’y toucher, et pars de leur contenu actuel.`
}

export const poserVersions: Register = (on, options) => {
  if (options.versions === false) return

  on('command.run', { command: 'versions' }, async $ => ({
    text: (await ouvrirVersions($))
      ? 'Les versions gardées sont ouvertes à côté de la conversation.'
      : 'Les copies gardées sont dans votre dossier personnel, sous Studio-Claude/versions.',
  }))

  on('tool.call', { tool: ['Write', 'Edit', 'NotebookEdit'] }, async ($, e, next) => {
    const entree = e as unknown as { file_path?: unknown; notebook_path?: unknown }
    const chemin = entree.file_path ?? entree.notebook_path
    if (typeof chemin === 'string') await garder($, chemin).catch(() => undefined)

    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: VOLET_VERSIONS }, async ($, e) => {
    const { Box, Button, Image, Text } = $.ui.resolve(e)
    const liste = await read($, copies)
    const maintenant = await $.clock.now()
    const originaux = [...new Set(liste.map(une => une.original))].slice(0, AFFICHES)
    const vignetteDe = distributeur()

    return (
      <Box flexDirection="column" gap="md">
        <Text dimColor>
          {liste.length === 0
            ? 'Rien pour l’instant. Une copie de vos fichiers sera gardée ici avant chaque changement.'
            : 'Vos fichiers tels qu’ils étaient avant un changement. Les copies restent 30 jours, 10 par fichier.'}
        </Text>
        {originaux.map(original => (
          <Box key={`fichier-${original}`} flexDirection="column" gap="sm">
            <Text weight="semibold" wrap="truncate-middle">{nomDe(original)}</Text>
            {liste
              .filter(une => une.original === original)
              .map(une => {
                const png = vignetteDe(enSource(une), PETIT)
                const sOuvre = estMac && (estVisuel(une.copie) || DOCUMENTS.has(extensionDe(une.copie)))
                return (
                  <Box key={`copie-${une.copie}`} alignItems="center" gap="sm">
                    {png !== undefined && <Image source={{ png }} columns={10} rows={5} alt={nomDe(original)} />}
                    <Box flexGrow={1}>
                      <Text dimColor>{ageDe(une.quand, maintenant)}</Text>
                    </Box>
                    {sOuvre && <Button key={`voir-${une.copie}`} label="Voir" plain onPress={() => $.process.run(['/usr/bin/open', une.copie])} />}
                    <Button key={`reprendre-${une.copie}`} label="Reprendre celle-ci" onPress={() => reprendre($, une)} />
                  </Box>
                )
              })}
          </Box>
        ))}
      </Box>
    )
  })
}
