// Les idées du volet « Que puis-je demander ? ». Une phrase par idée, écrite comme
// la personne la dirait : c’est elle qui part dans la zone de message.

export type Idee = { titre: string; demande: string }
export type Famille = { id: string; nom: string; idees: Idee[] }

export const FAMILLES: Famille[] = [
  {
    id: 'marque',
    nom: 'Marque',
    idees: [
      { titre: 'Construire une marque', demande: 'Aide-moi à construire la plateforme de marque de [client] : mission, valeurs, personnalité, promesse.' },
      { titre: 'Trouver un nom', demande: 'Trouve des noms pour [projet] et vérifie s’ils sont déjà déposés.' },
      { titre: 'Explorer un logo', demande: 'Explore trois pistes de logo pour [client], en vectoriel.' },
      { titre: 'Écrire une charte', demande: 'Écris la charte graphique de [client] à partir du logo et des couleurs du dossier.' },
    ],
  },
  {
    id: 'visuel',
    nom: 'Visuel et print',
    idees: [
      { titre: 'Chercher des inspirations', demande: 'Cherche des inspirations pour [projet] et montre-les-moi sur une planche.' },
      { titre: 'Trouver une direction artistique', demande: 'Cherche trois directions artistiques pour [projet] et montre-les-moi en images.' },
      { titre: 'Sortir du déjà-vu', demande: 'Ce visuel fait trop IA : [nom du fichier]. Trouve une autre idée.' },
      { titre: 'Vérifier un PDF avant l’imprimeur', demande: 'Vérifie le PDF [nom du fichier] avant de l’envoyer à l’imprimeur.' },
      { titre: 'Créer une infographie', demande: 'Fais une infographie sur [sujet], avec des chiffres sourcés, pour [public].' },
      { titre: 'Décliner pour les réseaux', demande: 'Décline ce visuel pour Instagram, LinkedIn et Pinterest.' },
      { titre: 'Traiter un lot de photos', demande: 'Détoure et mets au même format toutes les photos du dossier [nom].' },
      { titre: 'Écrire un prompt d’image', demande: 'Améliore ce prompt pour [Firefly, Gemini ou Midjourney] : [mon idée].' },
    ],
  },
  {
    id: 'web',
    nom: 'Web et UX',
    idees: [
      { titre: 'Maquetter une page', demande: 'Propose une maquette de la page [accueil, offre, contact] pour [client].' },
      { titre: 'Auditer un site', demande: 'Fais l’audit UX et accessibilité de [adresse du site].' },
      { titre: 'Tracer un parcours', demande: 'Dessine le parcours d’une personne qui veut [objectif] sur [site ou application].' },
      { titre: 'Poser un design system', demande: 'Construis un petit design system pour [projet] : couleurs, typographies, composants.' },
    ],
  },
  {
    id: 'communication',
    nom: 'Communication',
    idees: [
      { titre: 'Bâtir une stratégie', demande: 'Construis la stratégie de communication de [client] pour les trois prochains mois.' },
      { titre: 'Préparer un calendrier', demande: 'Prépare le calendrier éditorial de [client] pour [mois].' },
      { titre: 'Écrire un contenu', demande: 'Écris un post LinkedIn sur [sujet] pour [client].' },
      { titre: 'Préparer une campagne', demande: 'Prépare une campagne pour [offre], avec un budget de [montant].' },
      { titre: 'Étudier un marché', demande: 'Étudie le marché de [secteur] à [zone] et compare trois concurrents.' },
      { titre: 'Être trouvé sur Google', demande: 'Dis-moi comment améliorer la visibilité de [adresse du site] sur Google.' },
    ],
  },
  {
    id: 'organisation',
    nom: 'Clients et outils',
    idees: [
      { titre: 'Faire un devis', demande: 'Prépare un devis pour [prestation], avec la cession des droits.' },
      { titre: 'Classer des retours client', demande: 'Classe ces retours client et prépare ma réponse : [coller les retours].' },
      { titre: 'Trier mes mails', demande: 'Regarde mes mails non lus et dis-moi ceux qui attendent une réponse.' },
      { titre: 'Ranger dans Notion', demande: 'Crée dans Notion l’espace du projet [nom] : brief, planning, livrables.' },
      { titre: 'Découvrir mes outils Google', demande: 'Montre-moi les outils Google compris dans mon abonnement qui serviraient à [travail].' },
      { titre: 'Préparer mon Mac', demande: 'Regarde ce qui manque sur mon Mac pour que tu puisses mieux m’aider.' },
    ],
  },
  {
    id: 'claude',
    nom: 'Faire progresser Claude',
    idees: [
      { titre: 'Voir les nouveautés', demande: 'Fais ma veille : quoi de neuf dans mes outils depuis la dernière fois ?' },
      { titre: 'Trouver une extension', demande: 'Existe-t-il un skill, un plugin ou un connecteur pour [besoin] ?' },
      { titre: 'M’apprendre une méthode', demande: 'Je fais souvent [tâche]. Crée un skill à partir de ma façon de travailler.' },
      { titre: 'Faire le bilan', demande: 'Fais le bilan de ce que tu as appris sur ma façon de travailler.' },
    ],
  },
]

/** Les idées en texte, pour une surface qui n’affiche pas de volet. */
export function ideesEnTexte(): string {
  return FAMILLES.map(famille => `**${famille.nom}**\n${famille.idees.map(idee => `- ${idee.demande}`).join('\n')}`).join('\n\n')
}

/** Ce qu’il y a à remplir dans une demande : « [client] » donne « client ». */
export function champsDe(demande: string): string[] {
  return [...new Set([...demande.matchAll(/\[([^\]]+)\]/g)].map(trouve => trouve[1]!))]
}

export const REUSSI = 'reussi'
export const GARDER = 'garder'

/** La demande complète. Un champ vide garde ses crochets : on voit ce qui manque. */
export function remplir(demande: string, valeurs: Readonly<Record<string, string>>): string {
  const valeurDe = (nom: string): string => (valeurs[nom] ?? '').trim()
  const lignes = [demande.replace(/\[([^\]]+)\]/g, (entier, nom: string) => valeurDe(nom) || entier)]
  if (valeurDe(REUSSI)) lignes.push(`Réussi si : ${valeurDe(REUSSI)}`)
  if (valeurDe(GARDER)) lignes.push(`À garder tel quel : ${valeurDe(GARDER)}`)

  return lignes.join('\n')
}
