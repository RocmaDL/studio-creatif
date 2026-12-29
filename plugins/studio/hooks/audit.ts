// « L’audit de fin » : Claude ne rend pas un travail avec la liste de ses défauts.
// Il les cherche, les corrige, revérifie, puis rend. Ne restent pour la personne que
// les points qu’elle seule peut trancher.
import { extensionDe, nomDe } from './fichiers'

const DESSINES = new Set(['svg', 'html', 'htm'])
const ECRITS = new Set(['md', 'txt', 'rtf', 'csv'])
const COULISSES = /(^|\/)(Studio-Claude|\.claude|node_modules)\/|(^|\/)(brief|direction|client|CLAUDE|README)\.md$/i
const MESURE = /apercu\.sh\b[^\n]*\.txt\b/

/** Des mots par lesquels Claude avoue un défaut qu’il aurait pu corriger. */
const AVEUX = [
  /(encore|un peu|trop) (faibles?|petite?s?|justes?|serrée?s?|raides?|timides?)\b/i,
  /points? faibles?\b/i,
  /(points?|pistes?|axes?) (à améliorer|d[’']amélioration)/i,
  /améliorations? (possibles?|à faire|à prévoir)/i,
  /(reste|resterait|restent) à (corriger|améliorer|revoir|reprendre|agrandir)/i,
  /(pourrait|pourraient|mériterait|mériteraient|gagnerait|gagneraient) (à )?(être|d[’']être|un|une)\b/i,
  /je (peux|pourrais) (aussi |encore )?(corriger|améliorer|agrandir|reprendre|renforcer)/i,
]

let suivi = { produits: new Set<string>(), aMesurer: new Set<string>(), estAudite: false, estRappele: false }

/** À appeler pour chaque message de la personne. */
export function ouvrirAudit(): void {
  suivi = { produits: new Set(), aMesurer: new Set(), estAudite: false, estRappele: false }
}

/** À appeler après chaque action réussie de la conversation principale. */
export function noterAudit(outil: string, entree: Record<string, unknown>): void {
  if (outil === 'Bash' && MESURE.test(String(entree.command ?? ''))) suivi.aMesurer.clear()
  if (outil !== 'Write' && outil !== 'Edit') return
  const chemin = String(entree.file_path ?? '')
  const extension = extensionDe(chemin)
  if (COULISSES.test(chemin)) return
  if (DESSINES.has(extension)) suivi.aMesurer.add(chemin)
  if (DESSINES.has(extension) || ECRITS.has(extension)) suivi.produits.add(chemin)
}

/** Vrai quand la réponse énumère des défauts au lieu de les avoir corrigés. */
export function avoueUnDefaut(reponse: string): boolean {
  return AVEUX.some(un => un.test(reponse))
}

const APPLIQUER =
  'Ta réponse signale des défauts ou des améliorations. Applique maintenant tout ce que tu peux faire toi-même, contrôle le résultat, puis réécris ta réponse sans cette liste. Garde seulement ce qui dépend d’elle ou de son client : un fait manquant, une photo à prendre, un accord. Exception : dans un fichier où elle n’a demandé que des corrections précises, ne touche à rien d’autre et laisse-lui la liste.'

/** L’audit du travail produit pendant ce message ; dit une seule fois. */
export function manquesDAudit(reponse: string): string[] {
  if (suivi.estAudite || suivi.produits.size === 0) return []
  suivi.estAudite = true
  const manques = [
    `Fais l’audit de ${[...suivi.produits].map(nomDe).slice(0, 4).join(', ')}, comme si une autre personne te l’avait remis : la demande et ses points de réussite, les faits, l’orthographe, la lisibilité et la compréhension (skill studio:lisible), puis les règles de l’imprimeur si cela s’imprime. Corrige tout de suite chaque vrai défaut et recontrôle ce que tu as changé. Corriger ne touche ni à l’idée, ni à l’image, ni à la composition : agrandis, contraste, décale, raccourcis un texte. Compare ensuite l’ancienne version et la nouvelle en image : si la nouvelle est plus sage, reviens à l’ancienne et trouve une autre correction. Si tout est bon, ne change rien.`,
  ]
  if (suivi.aMesurer.size > 0) {
    manques.push(
      `Aucune mesure pour ${[...suivi.aMesurer].map(nomDe).join(', ')}. Lance le contrôle du skill studio:lisible (tailles, contrastes, marges), et corrige tout ce qu’il range sous « À corriger ».`,
    )
  }
  if (avoueUnDefaut(reponse)) {
    suivi.estRappele = true
    manques.push(APPLIQUER)
  }

  return manques
}

/** Après l’audit, une réponse qui énumère encore des défauts repart une dernière fois. */
export function aveuRestant(reponse: string): string | undefined {
  if (!suivi.estAudite || suivi.estRappele || !avoueUnDefaut(reponse)) return undefined
  suivi.estRappele = true

  return APPLIQUER
}
