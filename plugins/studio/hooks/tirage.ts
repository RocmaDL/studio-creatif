// « Le tirage » : un modèle, livré à lui-même, retombe sur les mêmes idées. Ici, le
// hasard vient du programme, pas de lui : une main de cartes par direction, à croiser avec le projet.
// Les gestes et les mécanismes sont ceux de references/composition.md et idees.md.

export type Hasard = () => number

export const JEUX = {
  monde: [
    'un tableau de départs dans une gare', 'un herbier et ses étiquettes', 'une partition annotée au crayon', 'un plan de couture à taille réelle',
    'une table de mixage', 'le sol d’un gymnase et ses lignes superposées', 'une carte marine', 'un carnet de scores de pétanque',
    'une vitrine de quincaillerie', 'un relevé de sismographe', 'les coulisses d’un théâtre', 'une boîte de diapositives',
    'un jeu de cartes incomplet', 'un étal qui ferme', 'le dos d’une tapisserie', 'une salle d’attente', 'un ticket de pressing',
    'une notice de montage sans texte', 'un quai de déchargement', 'un nuancier de peintre en bâtiment', 'une radiographie', 'un manège démonté',
    'une piste d’atterrissage de nuit', 'un cahier d’écolier corrigé', 'une ruche ouverte', 'un tableau d’affichage de mairie', 'un chantier de fouilles',
    'une consigne à bagages', 'un banc de montage de film', 'une cabine d’essayage', 'des graffitis d’amoureux sur un banc', 'un atelier de néons',
    'une boîte aux lettres d’immeuble', 'les marques au sol d’un déménagement', 'un catalogue de graines', 'un planétarium', 'une cuisine de restaurant pendant le service',
    'un jeu de l’oie', 'une collection de clés', 'un vestiaire de piscine',
  ],
  geste: ['déborder', 'isoler', 'traverser', 'entraîner', 'dérouler', 'cacher', 'pousser', 'construire', 'répéter', 'cadrer', 'peser', 'devenir'],
  mecanisme: [
    'fusion', 'échelle', 'séquence', 'creux', 'mot-image', 'support complice', 'au pied de la lettre', 'regard de l’objet', 'trace',
    'équivalence', 'instant suspendu', 'à finir', 'procédé',
  ],
  contrainte: [
    'le produit n’apparaît pas : on ne voit que ce qu’il laisse', 'aucune image, les mots font tout', 'un seul mot en grand, et ce n’est pas le nom du métier',
    'tout se passe dans le quart bas de la surface', 'l’envers de la chose, jamais l’endroit', 'une seule encre, et ce n’est pas la couleur attendue',
    'le visuel ne se comprend qu’en deux temps', 'quelque chose manque, et ce manque est l’idée', 'on montre la minute d’avant ou celle d’après',
    'le texte est une vraie phrase entendue sur place', 'le sujet est vu depuis un endroit où personne ne se met', 'le visuel avoue un défaut',
    'la chose la plus banale du métier, traitée comme un trésor', 'un mode d’emploi pour quelque chose qui ne s’explique pas',
    'le support est utilisé de travers : plié, retourné, coupé, à compléter', 'deux époques sur la même surface', 'on s’adresse à une seule personne, précise',
    'ce que le client n’oserait pas dire, dit avec tendresse', 'le titre contredit l’image', 'la moitié de la surface reste vide, et ce vide veut dire quelque chose',
    'un objet du métier fait un travail qui n’est pas le sien', 'tout est mesuré : la poésie vient d’un chiffre vrai',
  ],
  ecrit: [
    'commence au milieu de l’action', 'aucun adjectif', 'une liste dont le dernier élément change tout', 'des phrases de cinq mots au plus',
    'une question qu’une vraie personne a posée', 'raconté par un objet du lieu', 'un aveu pour commencer', 'un mot du métier que personne ne connaît, expliqué par un geste',
    'une seule phrase, longue, qui tient debout', 'l’heure et l’endroit dès les trois premiers mots', 'un dialogue de deux répliques', 'ce qui a raté, avant ce qui a réussi',
  ],
} as const

export type Jeu = keyof typeof JEUX
export type Usage = 'visuel' | 'texte'

const CARTES: Record<Usage, readonly Jeu[]> = {
  visuel: ['monde', 'geste', 'mecanisme', 'contrainte'],
  texte: ['monde', 'ecrit'],
}

const NOMS: Record<Jeu, string> = { monde: 'Monde', geste: 'Geste', mecanisme: 'Mécanisme', contrainte: 'Contrainte', ecrit: 'Contrainte' }

/** Une main par direction à montrer : trois visuels, ou deux textes à comparer. */
const MAINS: Record<Usage, number> = { visuel: 3, texte: 2 }

export type Main = Partial<Record<Jeu, string>>

/** Des mains sans carte en double, en évitant celles qui viennent de servir. */
export function tirer(usage: Usage, recents: readonly string[], hasard: Hasard): Main[] {
  const mains: Main[] = Array.from({ length: MAINS[usage] }, () => ({}))
  for (const jeu of CARTES[usage]) {
    const cartes: readonly string[] = JEUX[jeu]
    // Au plus la moitié du jeu reste de côté : il y a toujours de quoi servir.
    const ecartees = new Set(recents.filter(une => cartes.includes(une)).slice(-Math.floor(cartes.length / 2)))
    const libres = cartes.filter(une => !ecartees.has(une))
    for (const main of mains) {
      main[jeu] = libres.splice(Math.min(libres.length - 1, Math.floor(hasard() * libres.length)), 1)[0]
    }
  }
  return mains
}

const EMPLOIS: Record<Usage, string> = {
  visuel:
    'Commence par noter, pour toi, les six idées qui te viennent toutes seules : elles viendraient aussi à n’importe qui, donc aucune n’est montrée, même arrangée. Chaque direction part ensuite de sa main, croisée avec un fait du projet. Pour un seul visuel, prends la main qui donne l’idée la plus forte.',
  texte:
    'Commence par noter, pour toi, la première phrase et l’angle qui te viennent tout seuls : ils viendraient à n’importe qui, donc ils ne servent pas. Écris ensuite une version par main, croisée avec un fait du projet, et rends celle dont on se souviendra demain.',
}

/** Ce que Claude lit avec la demande. */
export function texteDuTirage(usage: Usage, mains: readonly Main[]): string {
  const lignes = mains.map((main, i) => `- Main ${i + 1} : ${CARTES[usage].map(jeu => `${NOMS[jeu]}, ${main[jeu]}`).join(' ; ')}`)

  return `Tirage au sort ajouté par l’extension Studio, pour sortir des idées que tout le monde aurait :
${lignes.join('\n')}
${EMPLOIS[usage]}
Les cartes servent à trouver, pas à décorer : prends-leur une façon de voir ou d’organiser, sans dessiner ni citer la carte elle-même. Une carte qui ne donne rien se remplace par son contraire. Quand une carte réclame un chiffre, une phrase entendue ou un aveu que personne ne t’a donné, ne l’invente pas : écris [à demander] à sa place et pose la question au client. Une idée étrange que l’on ne comprend pas en deux secondes est ratée. La charte du client, les faits et la lisibilité passent avant. Ne lui parle pas du tirage, sauf si elle demande d’où vient l’idée.`
}
