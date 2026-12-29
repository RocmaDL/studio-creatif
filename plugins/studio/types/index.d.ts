/** Identifiant d’une famille d’idées du volet (`marque`, `visuel`, `web`…). */
export type IdFamille = string

declare module 'claude-code' {
  interface PluginState {
    studio: {
      /** Famille d’idées affichée dans le volet. */
      famille: Shaped<IdFamille>
      /** Vrai quand la personne a masqué les boutons pour cette session. */
      estMasque: Shaped<boolean>
      /** Vrai quand le prochain message doit passer par le brief. */
      aPreciser: Shaped<boolean>
      /** Vrai quand le profil a déjà été créé. */
      aProfil: Shaped<boolean>
    }
  }
}
