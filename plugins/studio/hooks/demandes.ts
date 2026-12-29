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
  /** Des corrections à appliquer telles quelles : « remplace 14 h par 15 h ». */
  estRetouche: boolean
  /** Une remarque sans détail sur un résultat : « bof », « il manque un truc ». */
  estVague: boolean
  /** Des inspirations ou une planche d’ambiance demandées. */
  estInspiration: boolean
  /** Elle désigne ses propres documents comme source. */
  aSesSources: boolean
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

/** « Fais le texte de la plaquette » se rédige, même si une plaquette se dessine. */
const TEXTE_A_ECRIRE = new RegExp(
  "^(re)?(fais|faire|écris|écrire|rédige|rédiger|prépare|préparer|propose|proposer|crée|créer|trouve|trouver|imagine|imaginer|cherche|chercher|compose|composer)(-moi|-nous)? " +
    "((le|la|les|un|une|des|mon|ma|mes|son|sa|ses|ce|cette|ces|deux|trois|quatre|cinq|quelques|plusieurs|autres?|d'autres|nouveau|nouvelle|nouveaux|nouvelles|petite?|courte?) |l')*" +
    '(texte|légende|accroche|titre|slogan|e-mail|mail|courriel|message|description|prompt|nom|contenu|script|discours|brief|devis|planning|calendrier|liste|résumé|compte rendu|plan)s?(?=[ ,.!?:;)]|$)',
)

const RETOUCHE = new RegExp(
  "(^|[ ,.!?(])retours? (de|du|des) |" +
    '^(corrige|corriger|remplace|remplacer|change|changer|modifie|modifier|décale|décaler|ajoute|ajouter|rajoute|rajouter|retire|retirer|mets|mettre)(-(moi|le|la|les))? |' +
    "^(le client|la cliente|les clients|elle|il|ils|elles) (veut|veulent|voudrait|voudraient|demande|demandent|souhaite|souhaitent|préfère|préfèrent|aimerait|aimeraient) (le |la |les |l'|de |d'|que |plus |moins )",
)

const VAGUE = new RegExp(
  '^(bof|mouais|mwais|moyen|hmm*|améliore(-le|-la|-les|-moi ça| ça)?)(?=[ ,.!?…]*$)|' +
    '^(bof|mouais|mwais|moyen|hmm*)(?=[ ,.!?…])|' +
    '(^|[ ,.!?(])(' +
    'il (manque|faudrait) (un truc|quelque chose)|' +
    "(pas mal|mieux|bien|presque ça),? mais|" +
    'pas (très |trop |vraiment |du tout |super )*(convaincue?|fan|emballée?|terrible)|' +
    "j'aime pas (trop|vraiment)|" +
    '(fais|rends)(-le|-la|-les)? (ça )?(un peu )?(plus|moins) [a-zà-ÿ]+' +
    ')(?=[ ,.!?:)]|$)',
)

const SES_SOURCES =
  /(^|[ ,(])(avec|d'après|selon|à partir (de|du|des|d'))( |(?<='))?(ce qu'il y a|ce qui est|ce que j'ai|(mes|mon|ces|les|la|le|l')? ?(notes?|documents?|fichiers?|dossier|brief|mails?|infos?|informations|logo))(?=[ ,.!?:)]|$)/

/** Elle veut des images à regarder, pas encore un visuel. */
const INSPIRATION =
  /(^|[ ,.!?(])((cherche|trouve|montre|donne|propose)(r|z)?(-(moi|nous))? [^.!?]{0,30}(inspirations?|références? visuelles?|moodboards?)|inspire-moi|(une? |des )?(moodboards?|planches? (d'inspirations?|d'ambiance|de tendances?)))(?=[ ,.!?:;)]|$)/

const ADJECTIF_DUR = 'banal|fade|sage|timide|plat|générique|lisse|cliché|déjà vu|bateau|convenu|froid|moche|mal composé|chargé'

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
  /(^|[ ,.!?(])(plus jamais|la prochaine fois|à l'avenir|retiens|souviens-toi|je préfère|j'aime pas(?! trop| vraiment)|je n'aime pas|je déteste|arrête de|toujours (mettre|utiliser|faire|écrire)|ne (mets|fais|utilise|change|touche|propose|mélange|écris) (plus|jamais|pas)|c'est pas ce que|ce n'est pas ce que|pas comme ça)(?=[ ,.!?:)]|$)/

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
  const demande = sansPolitesse(propre)
  const estInspiration = !estBanale && INSPIRATION.test(demande)
  const estRefus = !estBanale && !estMecanique && REFUS.test(propre)
  const estRetouche = !estBanale && !estMecanique && !estRefus && RETOUCHE.test(demande)
  const estVisuelle = !estBanale && !estMecanique && !estRetouche && VISUEL.test(demande) && !TEXTE_A_ECRIRE.test(demande)
  // Au-delà de quelques phrases, « pas mal, mais » appartient à une vraie demande.
  const estVague =
    !estBanale && !estMecanique && !estRefus && !estRetouche && !estVisuelle && mots.length <= 25 && VAGUE.test(propre)
  const estFloue =
    !estBanale &&
    !estMecanique &&
    !estRefus &&
    !estRetouche &&
    !estVague &&
    !propre.includes('studio:') &&
    !RENSEIGNEMENT.test(demande) &&
    CREATION.test(propre) &&
    ((FLOU.test(propre) && propre.length < 400) || mots.length <= 8)

  return {
    estBanale,
    estMecanique,
    estFloue,
    estVisuelle,
    estRefus,
    estRetouche,
    estVague,
    estInspiration,
    aSesSources: SES_SOURCES.test(propre),
    estPreference: !estBanale && PREFERENCE.test(propre),
  }
}

const LIGNES = {
  brief:
    'La demande est encore large : commence par le skill studio:brief (reformuler, chercher, trois pistes, une seule question).',
  direction:
    'Un visuel est demandé : avant de dessiner, passe par le skill studio:direction-artistique (idée, composition, matière, trois directions montrées en images).',
  refus:
    'Si cette remarque vise un visuel que tu viens de montrer, ne le retouche pas : reprends le skill studio:direction-artistique, section « Quand elle dit », et repars de ce qui lâche.',
  inspiration:
    'Des inspirations sont demandées : passe par le skill studio:inspiration (sites ouverts et regardés, essais avec Gemini, planche en image).',
  recherche:
    'Avant de répondre, fais au moins une recherche web utile à cette demande, ouvre les pages qui comptent et donne leurs liens.',
  methode:
    'Avant de produire, cherche comment les meilleurs professionnels font ce travail aujourd’hui : une recherche web en français et une autre en anglais, en même temps, une page ouverte au moins, aucun nom de client. Pars de ~/Studio-Claude/methodes.md s’il existe. Applique ce qui change le résultat, dis-le en une ligne avec le lien, puis note la méthode dans ce fichier.',
  preference:
    'Une préférence vient d’être exprimée : applique-la, puis range-la avec le skill studio:apprendre.',
}

/** « Quel format pour une story ? » demande un renseignement, pas une création. */
const RENSEIGNEMENT = /^(quels?|quelles?|combien|où|quand|pourquoi)(?= )/

const TEXTE_A_FAIRE_BRILLER = /(^|[ '«(])(posts?|légendes?|accroches?|titres?|slogans?|noms?|baselines?|scripts?|discours|newsletters?)(?=[ ,.!?:;)»]|$)/

/** Ce que l’on crée, quand il y a une idée à trouver ; `undefined` pour un geste, une retouche ou une question. */
export function usageCreatif(texte: string): 'visuel' | 'texte' | undefined {
  const genre = genreDe(texte)
  if (genre.estBanale || genre.estMecanique || genre.estRetouche || genre.estVague) return undefined
  const demande = sansPolitesse(normaliser(texte))
  if (TEXTE_A_ECRIRE.test(demande) || /^(r?écris|rédige)/.test(demande)) return TEXTE_A_FAIRE_BRILLER.test(demande) ? 'texte' : undefined

  return genre.estVisuelle || genre.estFloue || genre.estRefus || genre.estInspiration ? 'visuel' : undefined
}

/** Vrai quand la réponse gagnera à être cherchée ailleurs que chez elle. */
function demandeDuFond(genre: Genre): boolean {
  return !genre.estMecanique && !genre.estRetouche && !genre.estVague && !genre.aSesSources
}

const QUESTION_DE_FOND =
  /(^|[ ,.!?(])(comment (on |je |faire|bien |mieux |créer|gagner|trouver|vendre|attirer|présenter|s'y )|combien|quel(le)?s? |meilleure?s? |cherche|tendances?|prix|tarifs?|concurrents?|concurrence|stratégie|quel outil|logiciel)/

const SANS_CHERCHER = /sans (chercher|recherche|internet)|(pas (besoin|la peine) de|ne) (rien )?cherche/

/** Vrai quand Claude doit chercher la meilleure façon de faire, et pas seulement y penser. */
export function exigeRecherche(texte: string, recherche: Recherche): boolean {
  const genre = genreDe(texte)
  const propre = normaliser(texte)
  if (recherche === 'jamais' || genre.estBanale || SANS_CHERCHER.test(propre)) return false
  if (recherche === 'toujours') return true
  const demande = sansPolitesse(propre)
  const estCreation = genre.estVisuelle || genre.estFloue || genre.estInspiration || TEXTE_A_ECRIRE.test(demande)

  return demandeDuFond(genre) && !genre.estRefus && (estCreation || QUESTION_DE_FOND.test(propre))
}

/** Le rappel joint à un message, ou `undefined` quand il n’y a rien à ajouter. */
export function rappelPour(texte: string, recherche: Recherche, doitPreciser = false): string | undefined {
  const genre = genreDe(texte)
  if (genre.estBanale && !doitPreciser) return undefined

  const lignes: string[] = []
  const doitChercher = !doitPreciser && exigeRecherche(texte, recherche)
  if (genre.estInspiration && !doitPreciser) {
    lignes.push(LIGNES.inspiration)
  } else if (doitPreciser || genre.estFloue) {
    lignes.push(LIGNES.brief)
  } else if (genre.estRefus) {
    lignes.push(LIGNES.refus)
  } else if (genre.estVisuelle) {
    lignes.push(LIGNES.direction)
  } else if (!doitChercher && (recherche === 'toujours' || (recherche === 'auto' && demandeDuFond(genre)))) {
    lignes.push(LIGNES.recherche)
  }
  if (doitChercher) lignes.push(LIGNES.methode)
  if (genre.estPreference) lignes.push(LIGNES.preference)
  if (lignes.length === 0) return undefined

  return ['Rappel ajouté par l’extension Studio, pas par la personne :', ...lignes.map(ligne => `- ${ligne}`)].join('\n')
}
