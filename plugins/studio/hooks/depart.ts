// Le départ d’une demande : les compteurs repartent à zéro et les rappels se préparent.
// Deux chemins y mènent : le message de la personne, et un bouton de l’atelier, dont
// l’envoi ne repasse pas par nos propres accroches.
import type { EngineInterface } from 'claude-code'

import { ouvrirAudit } from './audit'
import { rappelPour, usageCreatif } from './demandes'
import type { Recherche } from './demandes'
import { ouvrirExigence } from './exigence'
import { ouvrirSuivi, rappelDeSuivi } from './reprise'
import { texteDuTirage, tirer } from './tirage'
import { rappelDeReprise } from './versions'

const reglages = { recherche: 'auto' as Recherche, estAudacieux: true }

export function reglerDemande(options: Readonly<Record<string, unknown>>): void {
  reglages.recherche = (options.recherche ?? 'auto') as Recherche
  reglages.estAudacieux = options.audace !== false
}

/** Tire les cartes d’une création, en gardant la trace des dernières d’une séance à l’autre. */
async function tirageDe($: EngineInterface, texte: string): Promise<string | undefined> {
  const usage = usageCreatif(texte)
  if (usage === undefined) return undefined
  const garde = await $.store.get('dernieresCartes').catch(() => undefined)
  const recents = Array.isArray(garde) ? garde.filter(une => typeof une === 'string') : []
  const mains = tirer(usage, recents, Math.random)
  await $.store.set('dernieresCartes', [...recents, ...mains.flatMap(main => Object.values(main))].slice(-80)).catch(() => undefined)

  return texteDuTirage(usage, mains)
}

/** Ce que Claude doit lire à côté de la demande. Un texte vide est une commande : rien à joindre. */
export async function preparerDemande($: EngineInterface, texte: string, doitPreciser: boolean): Promise<string[]> {
  ouvrirExigence(texte, reglages.recherche)
  ouvrirAudit()
  ouvrirSuivi()
  if (texte === '') return []
  const tirage = reglages.estAudacieux ? await tirageDe($, texte) : undefined
  const suivi = await rappelDeSuivi($).catch(() => undefined)

  return [rappelPour(texte, reglages.recherche, doitPreciser), tirage, rappelDeReprise(), suivi].filter(un => un !== undefined)
}
