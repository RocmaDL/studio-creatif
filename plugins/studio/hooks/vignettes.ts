// Aperçus des fichiers visuels, pour les volets. Sur Mac, Quick Look sait déjà
// montrer un PSD, un AI ou un PDF : rien à installer.
import type { EngineInterface } from 'claude-code'

import { extensionDe, nomDe } from './fichiers'

export type Source = { chemin: string; mtimeMs: number; taille: number }

/** Un dessin porte 2 Mio d’images au plus, toutes ensemble. */
export const BUDGET = 1_900_000
const DELAI = 20_000
const GARDEES = 80

/** Vivent le temps de la séance. Une chaîne vide se souvient d’un échec. */
const cache = new Map<string, string>()

const cleDe = (source: Source, cote: number): string => `${source.chemin}|${source.mtimeMs}|${cote}`
const poidsDe = (base64: string): number => Math.ceil(base64.length * 0.75)

export function empreinte(texte: string): string {
  let valeur = 5381
  for (const caractere of texte) valeur = ((valeur * 33) ^ (caractere.codePointAt(0) ?? 0)) >>> 0
  return valeur.toString(36)
}

export async function estSurMac($: EngineInterface): Promise<boolean> {
  return (await $.session.machine()).sysname === 'Darwin'
}

async function fabriquer($: EngineInterface, source: Source, cote: number): Promise<string> {
  if (!(await estSurMac($))) {
    if (extensionDe(source.chemin) !== 'png' || source.taille > BUDGET) return ''
    return (await $.fs.read(source.chemin, { as: 'bytes' })).base64
  }
  const temporaire = ((await $.env.get('TMPDIR')) ?? '/tmp').replace(/\/$/, '')
  const dossier = `${temporaire}/studio-apercus/${empreinte(cleDe(source, cote))}`
  await $.process.run(['/bin/mkdir', '-p', dossier])
  await $.process.run(['/usr/bin/qlmanage', '-t', '-s', String(cote), '-o', dossier, source.chemin], { timeoutMs: DELAI })

  return (await $.fs.read(`${dossier}/${nomDe(source.chemin)}.png`, { as: 'bytes' })).base64
}

/** Fabrique les aperçus manquants, puis redessine. Un aperçu raté laisse le nom seul. */
export async function preparer($: EngineInterface, sources: readonly Source[], cote: number): Promise<void> {
  const manquantes = sources.filter(source => !cache.has(cleDe(source, cote)))
  if (manquantes.length === 0) return
  await Promise.all(
    manquantes.map(async source => {
      const base64 = await fabriquer($, source, cote).catch(() => '')
      cache.set(cleDe(source, cote), poidsDe(base64) <= BUDGET ? base64 : '')
    }),
  )
  for (const cle of cache.keys()) {
    if (cache.size <= GARDEES) break
    cache.delete(cle)
  }
  $.ui.invalidate('ui.render')
}

/** Distribue les aperçus d’un même dessin sans dépasser le budget commun. */
export function distributeur(): (source: Source, cote: number) => string | undefined {
  let reste = BUDGET
  return (source, cote) => {
    const base64 = cache.get(cleDe(source, cote))
    if (!base64 || poidsDe(base64) > reste) return undefined
    reste -= poidsDe(base64)
    return base64
  }
}
