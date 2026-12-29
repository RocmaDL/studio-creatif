// Outils de couleur sans rien installer : macOS sait lancer ce fichier avec osascript.
//
//   osascript -l JavaScript couleurs.js contraste "#1d3b2a" "#f3e9d7" "#c8553d"
//   osascript -l JavaScript couleurs.js variables "Vert four=#1d3b2a" "Crème=#f3e9d7"
//   osascript -l JavaScript couleurs.js ase "Vert four=#1d3b2a" "Crème=#f3e9d7" | base64 --decode > palette.ase
//
// Ailleurs : node couleurs.js …

function lire(argument) {
  const coupe = argument.lastIndexOf('=')
  const brut = argument.slice(coupe + 1).trim().replace(/^#/, '')
  const hexa = brut.length === 3 ? brut.split('').map((c) => c + c).join('') : brut
  if (!/^[0-9a-f]{6}$/i.test(hexa)) throw new Error('Couleur illisible : ' + argument)
  const code = '#' + hexa.toLowerCase()
  const nom = coupe > 0 ? argument.slice(0, coupe).trim() : code
  const rvb = [0, 2, 4].map((i) => parseInt(hexa.slice(i, i + 2), 16))
  return { nom, code, rvb }
}

const lineaire = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : Math.pow((v / 255 + 0.055) / 1.055, 2.4))
const luminance = (l) => 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]

function contraste(a, b) {
  const [x, y] = [a, b].map((c) => luminance(c.rvb.map(lineaire)))
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

function verdict(rapport) {
  if (rapport >= 7) return 'très lisible, même en petit'
  if (rapport >= 4.5) return 'lisible pour un texte courant'
  if (rapport >= 3) return 'gros titres et pictogrammes seulement'
  return 'à éviter pour un texte'
}

// Simulation du daltonisme : Machado, Oliveira et Fernandes (2009), sévérité maximale.
const VISIONS = {
  'rouge mal perçu (protanopie)': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  'vert mal perçu (deutéranopie)': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  'bleu mal perçu (tritanopie)': [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
}

function versLab(l) {
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((0.4124564 * l[0] + 0.3575761 * l[1] + 0.1804375 * l[2]) / 0.95047)
  const y = f(0.2126729 * l[0] + 0.7151522 * l[1] + 0.072175 * l[2])
  const z = f((0.0193339 * l[0] + 0.119192 * l[1] + 0.9503041 * l[2]) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}

function ecart(a, b, matrice) {
  const [p, q] = [a, b].map((c) => {
    const l = c.rvb.map(lineaire)
    const vu = matrice ? matrice.map((m) => Math.min(1, Math.max(0, m[0] * l[0] + m[1] * l[1] + m[2] * l[2]))) : l
    return versLab(vu)
  })
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
}

function paires(couleurs) {
  return couleurs.flatMap((a, i) => couleurs.slice(i + 1).map((b) => [a, b]))
}

function rapportDeContraste(couleurs) {
  const lignes = paires(couleurs).map(([a, b]) => {
    const r = contraste(a, b)
    // Arrondi vers le bas : 4,496 ne doit pas s'afficher comme un 4,5 réussi.
    return `${(Math.floor(r * 100) / 100).toFixed(2).replace('.', ',')} pour 1   ${a.nom} et ${b.nom} : ${verdict(r)}`
  })
  const confusions = []
  for (const [vision, matrice] of Object.entries(VISIONS)) {
    for (const [a, b] of paires(couleurs)) {
      if (ecart(a, b) >= 20 && ecart(a, b, matrice) < 12) confusions.push(`${a.nom} et ${b.nom} se confondent : ${vision}`)
    }
  }
  return lignes.concat('', confusions.length ? confusions : ['Aucune confusion repérée pour les personnes daltoniennes.']).join('\n')
}

function identifiant(nom) {
  return nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function variables(couleurs) {
  const css = couleurs.map((c) => `  --couleur-${identifiant(c.nom)}: ${c.code};`).join('\n')
  const tableau = couleurs.map((c) => `| ${c.nom} | ${c.code} | ${c.rvb.join(', ')} | à lire avec le profil de l’imprimeur |`).join('\n')
  return `:root {\n${css}\n}\n\n| Couleur | Web | RVB | CMJN |\n|---|---|---|---|\n${tableau}`
}

// Nuancier Adobe (.ase) : s'ouvre dans Illustrator, InDesign et Photoshop.
function ase(couleurs) {
  const octets = [0x41, 0x53, 0x45, 0x46, 0, 1, 0, 0]
  const u16 = (v) => octets.push((v >> 8) & 255, v & 255)
  const u32 = (v) => { u16(v >>> 16); u16(v & 0xffff) }
  const reel = (v) => {
    const vue = new DataView(new ArrayBuffer(4))
    vue.setFloat32(0, v)
    u32(vue.getUint32(0))
  }
  u32(couleurs.length)
  for (const { nom, rvb } of couleurs) {
    u16(1)
    u32(2 + 2 * (nom.length + 1) + 4 + 12 + 2)
    u16(nom.length + 1)
    for (let i = 0; i < nom.length; i++) u16(nom.charCodeAt(i))
    u16(0)
    octets.push(0x52, 0x47, 0x42, 0x20)
    rvb.forEach((v) => reel(v / 255))
    u16(0)
  }
  return base64(octets)
}

function base64(octets) {
  const table = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  let texte = ''
  for (let i = 0; i < octets.length; i += 3) {
    const [a, b, c] = [octets[i], octets[i + 1], octets[i + 2]]
    texte += table[a >> 2] + table[((a & 3) << 4) | ((b || 0) >> 4)]
    texte += b === undefined ? '=' : table[((b & 15) << 2) | ((c || 0) >> 6)]
    texte += c === undefined ? '=' : table[c & 63]
  }
  return texte
}

function run(argv) {
  const actions = { contraste: rapportDeContraste, variables, ase }
  const action = actions[argv[0]]
  if (!action || argv.length < 2) {
    return 'Usage : couleurs.js contraste|variables|ase "Nom=#rrggbb" "Nom=#rrggbb" …'
  }
  return action(argv.slice(1).map(lire))
}

if (typeof process !== 'undefined' && process.argv) {
  try {
    console.log(run(process.argv.slice(2)))
  } catch (erreur) {
    console.error(erreur.message)
    process.exitCode = 1
  }
}
