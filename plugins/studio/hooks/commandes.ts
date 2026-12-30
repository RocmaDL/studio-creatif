// Repérer les commandes qui effacent, qui écrasent un original ou qui envoient
// quelque chose. C’est un filet pour une étourderie, pas une barrière de sécurité :
// une commande écrite autrement peut passer au travers.

type Appel = { nom: string; args: string[] }

const SEPARATEURS = new Set([';', '&', '|', '\n', '(', ')'])
const MOTS_DEVANT = new Set(['sudo', 'command', 'builtin', 'nohup', 'time', 'exec', 'env', 'then', 'do', 'else', 'if', 'while', '!', '{'])
const COQUILLES = new Set(['bash', 'sh', 'zsh', 'dash'])

/** Retire le texte des « heredoc », sauf s’il est donné à un interpréteur de commandes. */
function sansHeredoc(commande: string): string {
  return commande.replace(
    /([^\n;|&]*)<<-?\s*(['"]?)([A-Za-z_]\w*)\2([^\n]*)\n([\s\S]*?)\n\s*\3(?=\n|$)/g,
    (tout, avant: string, _g: string, _mot: string, apres: string) =>
      /^\s*(sudo\s+)?(\S*\/)?(ba|z|da)?sh\b/.test(avant) ? tout : `${avant}${apres}`,
  )
}

/** Position de la parenthèse qui ferme celle ouverte juste avant `debut`. */
function finDeParenthese(texte: string, debut: number): number {
  let profondeur = 1
  for (let i = debut; i < texte.length; i += 1) {
    if (texte[i] === '(') profondeur += 1
    if (texte[i] === ')') profondeur -= 1
    if (profondeur === 0) return i
  }
  return texte.length
}

/** Découpe une ligne en segments de mots, en respectant guillemets et sous-commandes. */
export function segments(commande: string): string[][] {
  const texte = sansHeredoc(commande)
  const tous: string[][] = []
  let mots: string[] = []
  let mot = ''
  let aMot = false
  let estDouble = false

  const finMot = () => {
    if (aMot) mots.push(mot)
    mot = ''
    aMot = false
  }
  const finSegment = () => {
    finMot()
    if (mots.length > 0) tous.push(mots)
    mots = []
  }

  for (let i = 0; i < texte.length; i += 1) {
    const c = texte[i] as string
    if (c === '\\') {
      const suivant = texte[i + 1]
      i += 1
      if (suivant === undefined || suivant === '\n') continue
      mot += suivant
      aMot = true
    } else if (c === '$' && texte[i + 1] === '(' && texte[i + 2] !== '(') {
      const fin = finDeParenthese(texte, i + 2)
      tous.push(...segments(texte.slice(i + 2, fin)))
      mot += '$()'
      aMot = true
      i = fin
    } else if (c === '`') {
      const fin = texte.indexOf('`', i + 1)
      const borne = fin === -1 ? texte.length : fin
      tous.push(...segments(texte.slice(i + 1, borne)))
      mot += '$()'
      aMot = true
      i = borne
    } else if (c === '"') {
      estDouble = !estDouble
      aMot = true
    } else if (estDouble) {
      mot += c
    } else if (c === "'") {
      const fin = texte.indexOf("'", i + 1)
      const borne = fin === -1 ? texte.length : fin
      mot += texte.slice(i + 1, borne)
      aMot = true
      i = borne
    } else if (c === '#' && !aMot) {
      const fin = texte.indexOf('\n', i)
      i = fin === -1 ? texte.length : fin - 1
    } else if (c === '>' || c === '<') {
      if (/^\d+$/.test(mot)) {
        mot = ''
        aMot = false
      }
      finMot()
      while (/[<>&]/.test(texte[i + 1] ?? '')) i += 1
      mots.push('>')
    } else if (SEPARATEURS.has(c)) {
      finSegment()
    } else if (/\s/.test(c)) {
      finMot()
    } else {
      mot += c
      aMot = true
    }
  }
  finSegment()

  return tous
}

/** Le programme lancé par un segment, sans `sudo`, variables ni redirections. */
function appelDe(mots: string[]): Appel | undefined {
  const utiles: string[] = []
  for (let i = 0; i < mots.length; i += 1) {
    if (mots[i] === '>') i += 1
    else utiles.push(mots[i] as string)
  }
  while (utiles.length > 0 && (MOTS_DEVANT.has(utiles[0] as string) || /^[A-Za-z_]\w*=/.test(utiles[0] as string))) {
    utiles.shift()
  }
  const premier = utiles.shift()

  return premier === undefined ? undefined : { nom: premier.split('/').pop() ?? premier, args: utiles }
}

/** Tous les programmes lancés, avec le dossier choisi par un `cd` précédent. */
function appels(commande: string): (Appel & { dossier: string })[] {
  const trouves: (Appel & { dossier: string })[] = []
  let dossier = ''
  for (const mots of segments(commande)) {
    const appel = appelDe(mots)
    if (!appel) continue
    if (appel.nom === 'cd') {
      dossier = joindre(dossier, appel.args[0] ?? '~')
    } else if (COQUILLES.has(appel.nom) && appel.args.some(arg => /^-\w*c$/.test(arg))) {
      const script = appel.args[appel.args.findIndex(arg => /^-\w*c$/.test(arg)) + 1] ?? ''
      trouves.push(...appels(script).map(un => ({ ...un, dossier: joindre(dossier, un.dossier) })))
    } else if (appel.nom === 'xargs') {
      const debut = appel.args.findIndex(arg => /^(rm|rmdir|unlink|mogrify|jpegoptim|oxipng|svgo|sips)$/.test(arg.split('/').pop() ?? ''))
      if (debut >= 0) trouves.push({ nom: appel.args[debut]?.split('/').pop() ?? '', args: [...appel.args.slice(debut + 1), '$()'], dossier })
    } else {
      trouves.push({ ...appel, dossier })
    }
  }
  return trouves
}

function joindre(dossier: string, chemin: string): string {
  if (dossier === '' || /^[/~$]/.test(chemin)) return chemin
  return chemin === '' ? dossier : `${dossier.replace(/\/$/, '')}/${chemin}`
}

const estTemporaire = (chemin: string) =>
  !chemin.includes('..') &&
  /^((\/private)?\/(tmp|var\/folders)\/.|\$\{?TMPDIR\}?\/.|\/dev\/null$)/.test(chemin)

const estUneCopie = (chemin: string) =>
  estTemporaire(chemin) || (!chemin.includes('..') && /(^|\/)(exports?|copies?|sorties?)(\/|$)/i.test(chemin))

/** Le dossier d’exports entier, ou tout ce qu’il contient : là, on demande. */
const estDossierDeCopies = (chemin: string) => !estTemporaire(chemin) && /(^|\/)((exports?|copies?|sorties?)\/?|\*|\.)$/i.test(chemin)

const sansOptions = (args: string[]) => {
  const fin = args.indexOf('--')
  return fin === -1 ? args.filter(arg => !arg.startsWith('-')) : [...args.slice(0, fin).filter(arg => !arg.startsWith('-')), ...args.slice(fin + 1)]
}

/** Ce que la commande effacerait pour de bon, ou `undefined`. Les dossiers temporaires et les fichiers d’export, que Claude refait, ne comptent pas. */
export function suppressionDans(commande: string): string[] | undefined {
  const cibles: string[] = []
  for (const { nom, args, dossier } of appels(commande)) {
    if (/^(rm|rmdir|unlink|shred|srm)$/.test(nom)) {
      const chemins = sansOptions(args)
      if (chemins.length === 0 && !args.includes('--help')) cibles.push('les fichiers trouvés par la commande')
      cibles.push(
        ...chemins
          .filter(chemin => !estUneCopie(joindre(dossier, chemin)) || estDossierDeCopies(chemin))
          .map(chemin => (chemin.includes('$') ? 'les fichiers trouvés par la commande' : chemin)),
      )
    } else if (nom === 'find' && (args.includes('-delete') || args.some((arg, i) => /^-(exec|ok)/.test(arg) && /(^|\/)rm$/.test(args[i + 1] ?? '')))) {
      const depart = args[0] ?? '.'
      if (!estTemporaire(joindre(dossier, depart))) cibles.push(`les fichiers trouvés dans ${depart === '.' ? 'le dossier ouvert' : depart}`)
    } else if (nom === 'git' && args[0] === 'clean' && !args.some(arg => /^(-\w*n\w*|--dry-run)$/.test(arg))) {
      cibles.push('les fichiers non enregistrés du dossier')
    } else if (nom === 'diskutil' && args.some(arg => /^(erase|partitionDisk|zeroDisk|secureErase)/i.test(arg))) {
      cibles.push('un disque entier')
    } else if (nom === 'osascript' && args.some(arg => /empty\s+(the\s+)?trash/i.test(arg))) {
      cibles.push('le contenu de la corbeille')
    }
  }
  return cibles.length > 0 ? [...new Set(cibles)] : undefined
}

const SANS_CORBEILLE = new Set(['les fichiers non enregistrés du dossier', 'un disque entier', 'le contenu de la corbeille'])

const renvoyees = new Map<string, string>()

/**
 * Une première fois, Claude est renvoyé vers la corbeille, sans déranger la personne. S’il relance
 * la même commande (un autre `appel`), c’est elle qui tranche.
 */
export function peutAllerALaCorbeille(commande: string, cibles: readonly string[], appel = ''): boolean {
  if (cibles.some(cible => SANS_CORBEILLE.has(cible))) return false
  const premier = renvoyees.get(commande)
  if (premier !== undefined && premier !== appel) return false
  if (appel !== '') renvoyees.set(commande, appel)
  return true
}

export const CONSIGNE_CORBEILLE =
  'Mets plutôt ces fichiers à la corbeille, sans poser de question : trash "fichier" (macOS 14 et suivants), sinon ' +
  'osascript -e \'tell application "Finder" to delete POSIX file "/chemin/complet"\'. Dis ensuite ce que tu y as mis. ' +
  'Relance la même commande seulement si la personne a demandé une suppression définitive : elle devra confirmer.'

const CONSIGNE =
  'Cette commande modifierait des fichiers d’origine. Écris plutôt le résultat dans un dossier export/ ' +
  '(mogrify -path export, sips --out export, jpegoptim -d export, oxipng --dir export, svgo -o export), ' +
  'ou copie d’abord les fichiers dans export/ et travaille sur les copies.'

const EST_FICHIER = /(\.(jpe?g|png|gif|svg|webp|avif|tiff?|heic|heif|psd|ai|eps|pdf|indd|dng|cr[23]|nef|arw)|\*|\$\(\)|\$\{?\w+\}?)$/i

function ecrase({ nom, args }: Appel): boolean {
  const a = (...noms: string[]) => args.some(arg => noms.some(un => arg === un || arg.startsWith(`${un}=`)))
  if (nom === 'magick' && args[0] === 'mogrify') return !a('-path')
  switch (nom) {
    case 'mogrify':
      return !a('-path')
    case 'sips':
      return !a('--out', '-o') && args.some(arg => /^-/.test(arg) && !/^(-g|--getProperty|-1|--oneLine|-x|--extractProfile|-v|--verify|-h|--help|-H|--helpProperties)$/.test(arg))
    case 'exiftool':
      return a('-overwrite_original', '-overwrite_original_in_place') && !a('-o')
    case 'jpegoptim':
      return !a('-d', '--dest', '-n', '--noaction', '--stdout') && !args.some(arg => /^-d./.test(arg))
    case 'oxipng':
      return !a('--out', '--dir', '--stdout', '--pretend', '-P', '--dry-run', '-d')
    case 'pngquant':
      return a('--force', '-f') && args.some((arg, i) => arg === '--ext=.png' || (arg === '--ext' && args[i + 1] === '.png'))
    case 'svgo':
      return !a('-o', '--output', '--help', '--version')
    case 'gifsicle':
      return a('-b', '--batch')
    case 'convert':
    case 'magick': {
      const fichiers = args.filter(arg => EST_FICHIER.test(arg))
      return fichiers.length > 1 && fichiers.slice(0, -1).includes(fichiers[fichiers.length - 1] as string)
    }
    default:
      return false
  }
}

/** La consigne à donner à Claude quand la commande écraserait un original, ou `undefined`. */
export function ecrasementDans(commande: string): string | undefined {
  for (const appel of appels(commande)) {
    if (!ecrase(appel)) continue
    const fichiers = sansOptions(appel.args).filter(arg => EST_FICHIER.test(arg))
    if (fichiers.length > 0 && fichiers.every(chemin => estUneCopie(joindre(appel.dossier, chemin)))) continue
    return CONSIGNE
  }
  return undefined
}

const EST_LECTURE = /^(get|list|search|read|find|fetch|query|describe|preview|check|count|draft|create_draft|update_draft|delete_draft)(_|$)/
const EST_ENVOI = /(^|_)(send|reply|forward|publish|share|invite|post)(_|$)/
const EST_ACHAT = /(^|_)(license|purchase|buy|checkout|pay)(_|$)/

function enTexte(valeur: unknown): string {
  if (Array.isArray(valeur)) return valeur.map(enTexte).filter(Boolean).join(', ')
  if (valeur && typeof valeur === 'object') {
    const objet = valeur as Record<string, unknown>
    return enTexte(objet.email ?? objet.address ?? objet.name ?? objet.id)
  }
  return typeof valeur === 'string' || typeof valeur === 'number' ? String(valeur) : ''
}

const court = (texte: string, max = 120) => (texte.length > max ? `${texte.slice(0, max - 1)}…` : texte)

/** La question à poser quand un connecteur enverrait, publierait ou achèterait, ou `undefined`. */
export function envoiDans(outil: string, entree: unknown): string | undefined {
  const nom = (outil.split('__').pop() ?? '').replace(/([a-z])([A-Z])/g, '$1_$2').replace(/-/g, '_').toLowerCase()
  if (EST_LECTURE.test(nom)) return undefined
  const champs = (entree && typeof entree === 'object' ? entree : {}) as Record<string, unknown>
  const invites = /^(create|update)_event$/.test(nom) ? enTexte(champs.attendees) : ''
  if (invites) return `Cette action envoie une invitation à : ${court(invites)}. Êtes-vous d’accord ?`
  if (EST_ACHAT.test(nom)) return 'Cette action peut utiliser vos crédits ou acheter une licence. Êtes-vous d’accord ?'
  if (!EST_ENVOI.test(nom)) return undefined

  const pour = enTexte(champs.to ?? champs.recipients ?? champs.recipient ?? champs.email ?? champs.emails ?? champs.channel ?? champs.channel_id)
  const objet = enTexte(champs.subject ?? champs.title)
  return [
    'Cette action envoie ou rend visible quelque chose en dehors de votre Mac.',
    pour && `Pour : ${court(pour)}.`,
    objet && `Objet : « ${court(objet)} ».`,
    'Relisez avant d’accepter.',
  ]
    .filter(Boolean)
    .join(' ')
}
