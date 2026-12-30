// La visite guidée : à la première ouverture, l’atelier montre une étape à la fois, à faire
// pour de vrai. Elle se retient d’une séance à l’autre, se ferme d’un clic et revient
// avec `/visite`.
import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

const visite = atom({ plugin: 'studio', key: 'visite' } as const, { estOuverte: false, faites: [] }, { shape: 'visite-1' })

export type Etape = { id: string; titre: string; texte: string; suite: string }

export const ETAPES: readonly Etape[] = [
  { id: 'ambiance', titre: 'Choisissez votre ambiance', texte: 'Cliquez pour essayer : toute la conversation change d’air. Rien n’est définitif.', suite: 'Celle-ci me plaît' },
  { id: 'autonomie', titre: 'Laissez Claude avancer', texte: 'Au départ, il demande la permission à chaque geste. Sous la zone de message, ouvrez le choix du mode et prenez « Auto » : il travaille d’une traite, et vous demande encore avant de supprimer ou d’envoyer.', suite: 'C’est fait' },
  { id: 'profil', titre: 'Présentez-vous', texte: 'Claude vous pose quelques questions sur votre métier, vos outils et vos goûts. Il s’en souviendra pour chaque projet.', suite: 'Plus tard' },
  { id: 'projet', titre: 'Un dossier par projet', texte: 'Ouvrez une nouvelle session et choisissez le dossier d’un client. L’atelier y retrouvera son brief, ses images et la prochaine étape.', suite: 'C’est compris' },
  { id: 'creer', titre: 'Lancez une première création', texte: 'Juste en dessous : un support, un ton, une phrase, puis « Lancer trois directions ». Claude cherche, dessine et vous montre des images.', suite: 'Plus tard' },
  { id: 'avis', titre: 'Donnez votre avis d’un clic', texte: 'Sous chaque image : « Je la garde », « Plus fou » ou « Trois variantes ». Si Claude se trompe, dites-le avec vos mots : il le note pour la prochaine fois.', suite: 'C’est compris' },
  { id: 'boutons', titre: 'Les boutons au-dessus du message', texte: '« Idées » donne des demandes toutes prêtes, « Planche » réunit vos images. Un fichier abîmé ? « Revenir en arrière » le rend tel qu’il était.', suite: 'Terminer la visite' },
]

/** L’étape à montrer. Ce qui est déjà en place ne se demande pas. */
export function etapeDeVisite(faites: readonly string[], aProfil: boolean, aProjet: boolean): (Etape & { restantes: number }) | undefined {
  const acquises = [...faites, ...(aProfil ? ['profil'] : []), ...(aProjet ? ['projet'] : [])]
  const reste = ETAPES.filter(une => !acquises.includes(une.id))
  return reste[0] === undefined ? undefined : { ...reste[0], restantes: reste.length }
}

async function garder($: EngineInterface): Promise<void> {
  await $.store.set('visite', await read($, visite)).catch(() => undefined)
}

/** Une personne qui n’a rien dit de la visite la reçoit ; une visite fermée le reste. */
export async function demarrerVisite($: EngineInterface): Promise<void> {
  const gardee = (await $.store.get('visite').catch(() => undefined)) as { estOuverte?: unknown; faites?: unknown } | undefined
  const faites = Array.isArray(gardee?.faites) ? gardee.faites.filter((une): une is string => typeof une === 'string') : []
  const acquises = (await estEnAuto($)) && !faites.includes('autonomie') ? [...faites, 'autonomie'] : faites
  await update($, visite, () => ({ estOuverte: gardee?.estOuverte !== false, faites: acquises }))
}

/** Le mode Auto est déjà le mode de départ, par exemple grâce à `installer.sh`. */
async function estEnAuto($: EngineInterface): Promise<boolean> {
  try {
    const dossier = (await $.env.get('CLAUDE_CONFIG_DIR')) || `${await $.env.get('HOME')}/.claude`
    const reglages = JSON.parse(await $.fs.read(`${dossier}/settings.json`)) as { permissions?: { defaultMode?: unknown } } | null
    return reglages?.permissions?.defaultMode === 'auto'
  } catch {
    return false
  }
}

export async function reprendreVisite($: EngineInterface): Promise<void> {
  const faites = (await estEnAuto($)) ? ['autonomie'] : []
  await update($, visite, () => ({ estOuverte: true, faites }))
  await garder($)
}

export async function fermerVisite($: EngineInterface): Promise<void> {
  await update($, visite, avant => ({ ...avant, estOuverte: false }))
  await garder($)
}

/** Une étape faite, par le bouton de la visite ou en se servant de l’atelier. */
export async function noterVisite($: EngineInterface, id: string): Promise<void> {
  const { estOuverte, faites } = await read($, visite)
  if (!estOuverte || faites.includes(id)) return
  await update($, visite, avant => ({ estOuverte: id !== ETAPES.at(-1)!.id, faites: [...avant.faites, id] }))
  await garder($)
}
