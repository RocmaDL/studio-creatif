/** Identifiant d’une famille d’idées du volet (`marque`, `visuel`, `web`…). */
export type IdFamille = string

/** Un fichier du dossier, tel que la planche le montre. */
export type Fichier = { chemin: string; nom: string; mtimeMs: number; taille: number }

/** Une copie gardée avant un changement. `mtimeMs` est la date du contenu copié. */
export type Copie = { original: string; copie: string; mtimeMs: number; taille: number; quand: number }

declare module 'claude-code' {
  interface PluginState {
    studio: {
      /** Famille d’idées affichée dans le volet. */
      famille: Shaped<IdFamille>
      /** Titre de l’idée dont la fiche est ouverte ; vide quand la liste est affichée. */
      ideeOuverte: Shaped<string>
      /** Vrai quand la personne a masqué les boutons pour cette session. */
      estMasque: Shaped<boolean>
      /** Vrai quand le prochain message doit passer par le brief. */
      aPreciser: Shaped<boolean>
      /** Vrai quand le profil a déjà été créé. */
      aProfil: Shaped<boolean>
      /** Ce que Claude est en train de faire, dit en français ; vide au repos. */
      enCours: Shaped<string>
      /** Images récentes du dossier, de la plus récente à la plus ancienne. */
      visuels: Shaped<Fichier[]>
      /** Chemin de l’image affichée en grand ; vide quand la planche est entière. */
      visuelChoisi: Shaped<string>
      /** Identifiants des remarques cochées. */
      remarques: Shaped<string[]>
      /** `vaste` quand le dossier ouvert est le dossier personnel ou la racine. */
      lieu: Shaped<'dossier' | 'vaste'>
      /** Nombre d’images apparues depuis le début de la séance. */
      nouveaux: Shaped<number>
      /** Copies gardées, de la plus récente à la plus ancienne. */
      copies: Shaped<Copie[]>
    }
  }
}
