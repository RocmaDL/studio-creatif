// Reconnaître le genre d’une demande avec quelques règles simples, sans appel à un
// modèle. Chaque règle a son test dans demandes.test.ts.

export type Recherche = 'auto' | 'toujours' | 'jamais'

export type Genre = {
  /** « oui », « merci », « la deuxième » : rien à chercher. */
  estBanale: boolean
  /** Un geste précis sur un fichier : « redimensionne », « renomme ». */
  estMecanique: boolean
  /** Une création demandée sans assez de détails. */
  estFloue: boolean
  /** Un visuel à créer ou à refaire, déjà décrit. */
  estVisuelle: boolean
  /** Un visuel jugé banal, froid, mal composé, ou qui « fait IA ». */
  estRefus: boolean
  /** Une préférence ou une correction à retenir. */
  estPreference: boolean
}

const PETITS_MOTS = new Set(
  (
    'oui non si ok okay merci beaucoup bien très parfait super top génial nickel bon bonne ' +
    "c'est continue continuer continuez vas-y vas y allez allez-y go stop attends d'accord " +
    'choisis pour moi fais au mieux la le première premier deuxième troisième 1 2 3 4 1re 1er ' +
    '2e 3e piste option a b c d yes stp svp voilà exactement'
  ).split(' '),
)

const POLITESSE =
  /^(bonjour|salut|hello|coucou|stp|svp|s'il te plaît|s'il vous plaît|alors|bon|et|puis|maintenant|ensuite|ok|oui|super|merci)[ ,.!]+/

const DEMANDE =
  /^(peux-tu|tu peux|pouvez-vous|vous pouvez|est-ce que tu peux|j'aimerais que tu|je veux que tu|je voudrais que tu|il faut|faut)( me| nous)? /

const GESTE =
  /^(redimensionne|renomme|convertis|convertir|exporte|compresse|allège|ouvre|montre|affiche|range|trie|copie|déplace|traduis|traduire|recadre|détoure|enregistre|sauvegarde|imprime|ferme|relance|annule|remets|enlève|supprime|efface|agrandis|agrandir|réduis|réduire|télécharge)(r|s|z)?(-(moi|le|la|les|nous))?(?=[ ,.!?]|$)/

const CREATION =
  /(^|[ '"«(])(logo|affiche|flyer|prospectus|brochure|dépliant|plaquette|carte|menu|post|story|storie|visuel|bannière|site|page|newsletter|campagne|slogan|nom|charte|identité|marque|infographie|packaging|étiquette|présentation|vidéo|idée|concept|communication|pub|publicité)s?(?=[ ,.!?:;'"»)]|$)/

/** Un verbe de création, puis un support qui se dessine quatre mots plus loin au plus. */
const VISUEL = new RegExp(
  "(^|[ ,.!?(])((re)?(fais|faire|crée|créer|crées|dessine|dessiner|imagine|imaginer|conçois|concevoir|compose|composer|propose|proposer|prépare|préparer|maquette|maquetter)(-moi|-nous)?|" +
    "il (me|nous) (faut|faudrait)|(j'ai|on a) besoin d'une?|(je|on) (voudrais|voudrait|aimerais|aimerait|veux|veut) une?|explore)" +
    " ?([^ .!?]+ ){0,4}(l'|d')?" +
    "(logo|affiche|flyer|prospectus|brochure|dépliant|plaquette|menu|post|carrousel|story|storie|visuel|bannière|site|maquette|" +
    "infographie|packaging|étiquette|couverture|pochette|illustration|identité visuelle|enseigne|invitation|faire-part|miniature|page)" +
    "s?(?=[ ,.!?:;)]|$)",
)

const ADJECTIF_DUR = 'banal|fade|plat|générique|lisse|cliché|déjà vu|bateau|convenu|froid|moche|mal composé|chargé'

const REFUS = new RegExp(
  '(^|[ ,.!?(])(' +
    '(fait|font) (encore |un peu |très |trop |vraiment |tellement )*(ia|intelligence artificielle|cliché|amateur|gabarit|déjà vu)|' +
    `(c'est|je trouve ça|ça fait) (encore |un peu |très |trop |vraiment |assez |plutôt )*(${ADJECTIF_DUR})e?s?|` +
    `(?<!pas |plus )(trop|un peu|plutôt) (${ADJECTIF_DUR})e?s?|` +
    'pas (assez |très |vraiment |du tout )*(créatif|créative|original|originale|pertinent|pertinente|percutant|percutante)|' +
    '(zoning|mise en page|composition)[^.!?]{0,25} (pas bon|pas bonne|mauvais|mauvaise|va pas|bancale?)' +
    ')(?=[ ,.!?:)]|$)',
)

const FLOU =
  /(^|[ '"«(])(truc|machin|quelque chose|sympa|joli|jolie|cool|stylé|classe|moderne|qui claque|qui attire|original|originale|une idée|des idées|aide-moi|aide moi|je sais pas|je ne sais pas|un peu|genre)(?=[ ,.!?:;'"»)]|$)/

const PREFERENCE =
  /(^|[ ,.!?(])(plus jamais|la prochaine fois|à l'avenir|retiens|souviens-toi|je préfère|j'aime pas|je n'aime pas|je déteste|arrête de|toujours (mettre|utiliser|faire|écrire)|ne (mets|fais|utilise|change|touche|propose|mélange|écris) (plus|jamais|pas)|c'est pas ce que|ce n'est pas ce que|pas comme ça)(?=[ ,.!?:)]|$)/

function normaliser(texte: string): string {
  return texte.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim()
}

function sansPolitesse(texte: string): string {
  let reste = texte
  while (POLITESSE.test(reste)) reste = reste.replace(POLITESSE, '')
  return reste.replace(DEMANDE, '')
}

export function genreDe(texte: string): Genre {
  const propre = normaliser(texte)
  const mots = propre.replace(/[,.!?…:;]/g, ' ').split(' ').filter(Boolean)
  const estBanale = mots.length === 0 || (mots.length <= 6 && mots.every(mot => PETITS_MOTS.has(mot)))
  const estMecanique = !estBanale && GESTE.test(sansPolitesse(propre))
  const estRefus = !estBanale && !estMecanique && REFUS.test(propre)
  const estVisuelle = !estBanale && !estMecanique && VISUEL.test(sansPolitesse(propre))
  const estFloue =
    !estBanale &&
    !estMecanique &&
    !estRefus &&
    !propre.includes('studio:') &&
    CREATION.test(propre) &&
    ((FLOU.test(propre) && propre.length < 400) || mots.length <= 8)

  return { estBanale, estMecanique, estFloue, estVisuelle, estRefus, estPreference: !estBanale && PREFERENCE.test(propre) }
}

const LIGNES = {
  brief:
    'La demande est encore large : commence par le skill studio:brief (reformuler, chercher, trois pistes, une seule question).',
  direction:
    'Un visuel est demandé : avant de dessiner, passe par le skill studio:direction-artistique (idée, composition, matière, trois directions montrées en images).',
  refus:
    'Si cette remarque vise un visuel que tu viens de montrer, ne le retouche pas : reprends le skill studio:direction-artistique, section « Quand elle dit », et repars de ce qui lâche.',
  recherche:
    'Avant de répondre, fais au moins une recherche web utile à cette demande, ouvre les pages qui comptent et donne leurs liens.',
  preference:
    'Une préférence vient d’être exprimée : applique-la, puis range-la avec le skill studio:apprendre.',
}

/** Le rappel joint à un message, ou `undefined` quand il n’y a rien à ajouter. */
export function rappelPour(texte: string, recherche: Recherche, doitPreciser = false): string | undefined {
  const genre = genreDe(texte)
  if (genre.estBanale && !doitPreciser) return undefined

  const lignes: string[] = []
  if (doitPreciser || genre.estFloue) {
    lignes.push(LIGNES.brief)
  } else if (genre.estRefus) {
    lignes.push(LIGNES.refus)
  } else if (genre.estVisuelle) {
    lignes.push(LIGNES.direction)
  } else if (recherche === 'toujours' || (recherche === 'auto' && !genre.estMecanique)) {
    lignes.push(LIGNES.recherche)
  }
  if (genre.estPreference) lignes.push(LIGNES.preference)
  if (lignes.length === 0) return undefined

  return ['Rappel ajouté par l’extension Studio, pas par la personne :', ...lignes.map(ligne => `- ${ligne}`)].join('\n')
}
