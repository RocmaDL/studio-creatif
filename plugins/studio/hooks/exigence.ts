// « L’exigence » : une consigne s’oublie, un contrôle non. Le programme suit ce que
// Claude a vraiment fait pendant le message : a-t-il cherché la meilleure façon de
// faire, a-t-il noté ce qu’il a appris, s’entête-t-il sur une erreur ?
import { exigeRecherche, genreDe } from './demandes'
import type { Recherche } from './demandes'

const LOCAL = /^(https?:\/\/)?(localhost|127\.0\.0\.1|\[::1\])|^file:/i
const NAVIGATEUR = /^mcp__.*(browser|chrome|playwright).*__(browser_)?navigate$/i
const RECHERCHE_MCP = /^mcp__.*(web[-_]?(search|fetch))/i
const AGENTS = /veilleur|web-fetch/i
const MEMOIRE = /(^|\/)Studio-Claude\/|(^|\/)client\.md$/

/** Vrai quand cette action va voir sur internet. */
export function estUneRecherche(outil: string, entree: Record<string, unknown>): boolean {
  if (outil === 'WebSearch' || outil === 'WebFetch' || RECHERCHE_MCP.test(outil)) return true
  if (outil === 'Agent' || outil === 'Task') return AGENTS.test(String(entree.subagent_type ?? ''))
  return NAVIGATEUR.test(outil) && !LOCAL.test(String(entree.url ?? ''))
}

type Suivi = {
  doitChercher: boolean
  aCherche: boolean
  estPrevenu: boolean
  doitRetenir: boolean
  aRetenu: boolean
  aProduit: boolean
  aNoteLaMethode: boolean
  echecs: Map<string, number>
  estAide: boolean
}

function neuf(): Suivi {
  return {
    doitChercher: false,
    aCherche: false,
    estPrevenu: false,
    doitRetenir: false,
    aRetenu: false,
    aProduit: false,
    aNoteLaMethode: false,
    echecs: new Map(),
    estAide: false,
  }
}

let suivi = neuf()

/** À appeler pour chaque message de la personne ; un texte vide remet tout à zéro. */
export function ouvrirExigence(texte: string, recherche: Recherche): void {
  suivi = neuf()
  const genre = genreDe(texte)
  suivi.doitChercher = exigeRecherche(texte, recherche)
  suivi.doitRetenir = genre.estPreference || genre.estRefus
}

/** Le refus d’une première écriture faite sans avoir cherché, une seule fois par message. */
export function refusAvantRecherche(outil: string, entree: Record<string, unknown>): string | undefined {
  if (!suivi.doitChercher || suivi.aCherche || suivi.estPrevenu) return undefined
  if (!['Write', 'Edit'].includes(outil) || MEMOIRE.test(String(entree.file_path ?? ''))) return undefined
  suivi.estPrevenu = true

  return 'Étape manquante, demandée par l’extension Studio : cherche d’abord sur internet comment les meilleurs professionnels font ce travail aujourd’hui, ouvre au moins une page, puis écris ce fichier en tenant compte de ce que tu as appris. Aucun nom de client dans la recherche. Si internet est indisponible, écris le fichier et dis-le-lui.'
}

/** À appeler après chaque action, sous-agents compris. Rend une aide quand Claude s’entête. */
export function noterExigence(outil: string, entree: Record<string, unknown>, estRatee: boolean, estSousAgent = false): string | undefined {
  // Une recherche qui échoue compte : la personne peut être hors ligne.
  if (estUneRecherche(outil, entree)) suivi.aCherche = true
  if (estSousAgent) return undefined
  if (estRatee) {
    const echecs = (suivi.echecs.get(outil) ?? 0) + 1
    suivi.echecs.set(outil, echecs)
    if (echecs < 2 || suivi.estAide) return undefined
    suivi.estAide = true

    return 'Note de l’extension Studio : deux échecs de suite avec le même outil. Si c’est la même difficulté, n’essaie pas une troisième variante au hasard : cherche le message d’erreur sur internet, sans nom de client ni chemin de fichier, lis la documentation officielle, puis choisis une autre voie. Une fois résolu, note l’astuce en une ligne dans ~/Studio-Claude/lecons.md.'
  }
  suivi.echecs.delete(outil)

  const chemin = String(entree.file_path ?? '')
  const commande = outil === 'Bash' ? String(entree.command ?? '') : ''
  const estEcriture = outil === 'Write' || outil === 'Edit'
  if (estEcriture && !MEMOIRE.test(chemin)) suivi.aProduit = true
  const cible = estEcriture ? chemin : commande
  if (cible.includes('Studio-Claude/methodes.md')) suivi.aNoteLaMethode = true
  else if ((estEcriture && MEMOIRE.test(chemin)) || /Studio-Claude\/(lecons|profil)\.md/.test(commande)) suivi.aRetenu = true

  return undefined
}

/** Ce qui manque quand Claude croit avoir fini. Chaque manque n’est dit qu’une fois. */
export function manquesDExigence(): string[] {
  const manques: string[] = []
  if (suivi.doitChercher && !suivi.aCherche) {
    manques.push(
      'Tu n’as rien cherché sur internet. Cherche comment les meilleurs professionnels font ce travail aujourd’hui, ouvre au moins une page, et améliore ta réponse avec ce que tu apprends, lien compris. Aucun nom de client dans la recherche.',
    )
  }
  if (suivi.doitRetenir && !suivi.aRetenu) {
    manques.push(
      'Sa remarque contient un goût ou une correction, et rien n’est noté. Si elle vaudra encore dans un mois, range-la en une ligne datée, avec la raison, comme le demande le skill studio:apprendre. Sinon, ne note rien.',
    )
  }
  if (suivi.doitChercher && suivi.aCherche && suivi.aProduit && !suivi.aNoteLaMethode) {
    manques.push(
      'La méthode que tu viens de trouver sera perdue. Ajoute-la à ~/Studio-Claude/methodes.md, ou précise celle qui y est déjà : le type de tâche, trois à cinq points qui ont compté, le lien, la date. Aucun nom de client.',
    )
  }
  suivi = neuf()

  return manques
}
