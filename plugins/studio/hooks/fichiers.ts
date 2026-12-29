// Petites fonctions partagées par les mods : noms de fichiers, âges en français,
// visuels récents d’un dossier.
import type { EngineInterface } from 'claude-code'

import type { Fichier } from '../types'

/** Ce qu’une graphiste regarde. Quick Look, sur Mac, sait en montrer un aperçu. */
const VISUELS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'pdf', 'tif', 'tiff', 'heic', 'avif', 'psd', 'ai'])

/** Dossiers cachés, dépendances et paquets du Mac : jamais des livrables. */
const DOSSIERS_IGNORES = /^\.|^(node_modules|Library|Studio-Claude)$|\.(app|bundle|photoslibrary|lrdata|lrlibrary|fcpbundle|musiclibrary)$/i

const PROFONDEUR = 3
const DOSSIERS_LUS = 80

export function nomDe(chemin: string): string {
  return chemin.slice(chemin.lastIndexOf('/') + 1)
}

export function extensionDe(chemin: string): string {
  return /\.([a-z0-9]+)$/i.exec(nomDe(chemin))?.[1]?.toLowerCase() ?? ''
}

export function estVisuel(chemin: string): boolean {
  return VISUELS.has(extensionDe(chemin))
}

/** « à l’instant », « il y a 5 min », « hier » : aucune heure, donc aucun fuseau à deviner. */
export function ageDe(quand: number, maintenant: number): string {
  const minutes = Math.floor((maintenant - quand) / 60_000)
  if (minutes < 1) return 'à l’instant'
  if (minutes < 60) return `il y a ${minutes} min`
  const heures = Math.floor(minutes / 60)
  if (heures < 24) return `il y a ${heures} h`
  const jours = Math.floor(heures / 24)
  return jours === 1 ? 'hier' : `il y a ${jours} jours`
}

/** Vrai pour le dossier personnel ou la racine : trop vaste, et le Mac y demande des autorisations. */
export function estTropVaste(dossier: string, maison: string | undefined): boolean {
  return dossier === '/' || dossier === '' || dossier === maison
}

/** Les visuels du dossier et de ses sous-dossiers, du plus récent au plus ancien. */
export async function visuelsRecents($: EngineInterface, racine: string, limite: number): Promise<Fichier[]> {
  const trouves: Fichier[] = []
  let etage = [racine]
  let lus = 0
  for (let profondeur = 0; profondeur <= PROFONDEUR && etage.length > 0; profondeur += 1) {
    const suivants: string[] = []
    for (const dossier of etage) {
      if (lus >= DOSSIERS_LUS) break
      lus += 1
      const entrees = await $.fs.list(dossier).catch(() => [])
      for (const entree of entrees) {
        const chemin = `${dossier}/${entree.name}`
        if (entree.kind === 'dir' && !DOSSIERS_IGNORES.test(entree.name)) suivants.push(chemin)
        if (entree.kind === 'file' && !entree.name.startsWith('.') && estVisuel(entree.name)) {
          trouves.push({ chemin, nom: entree.name, mtimeMs: entree.mtimeMs, taille: entree.size })
        }
      }
    }
    etage = suivants
  }
  return trouves.sort((a, b) => b.mtimeMs - a.mtimeMs).slice(0, limite)
}
