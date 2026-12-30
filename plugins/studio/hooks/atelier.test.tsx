import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { AMBIANCES, ATTENTES, GRIS, attenteDe, defautsDe, encreSur, encresDans, habitDe } from './ambiances'
import { SUPPORTS, TONS, demandeDe, etapeSuivante } from './atelier'
import { usageCreatif } from './demandes'
import { suiteDans } from './reprise'
import { SCENES } from './scenes'
import { ETAPES, etapeDeVisite } from './visite'

const ATELIER = {
  plugin: 'studio',
  component: 'Pane',
  requestId: 'studio-atelier',
  props: { title: 'L’atelier', isFocused: false, bodyColumns: 44, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

const SUIVI = '# Suivi\n\n2026-12-01\n\n## Validé\n- le bleu\n\n## Prochaine étape\n- Agrandir la date\n'

function mac(on: On, fichiers: Record<string, string>, estAncienne = false, surfaces: string[] = ['desktop']) {
  const vu = { themes: [] as Record<string, unknown>[], volets: [] as string[], envois: [] as string[], contextes: [] as string[] }
  const memoire = new Map<string, unknown>()
  on('command.register', () => ({ value: { command: 'atelier' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: '/Users/moi/fournil' }))
  on('env.get', (_, e) => ({ value: e.name === 'HOME' ? '/Users/moi' : undefined }))
  on('clock.now', () => ({ value: Date.parse('2026-12-01T09:00:00Z') }))
  on('session.surfaces', () => ({ value: surfaces as ['desktop'] }))
  on('session.attach', (_, e) => ({ clientId: e.clientId }))
  on('fs.list', () => ({ value: [] }))
  on('fs.read', (_, e) => {
    const contenu = fichiers[e.path]
    if (contenu === undefined) throw new Error('absent')
    return { value: contenu }
  })
  on('store.get', (_, e) => ({ value: memoire.get(e.key) }))
  on('store.set', (_, e) => {
    memoire.set(e.key, e.value)
    return { value: undefined }
  })
  on('theme.set', (_, e) => {
    if (estAncienne && ('sound' in e || 'style' in e)) return { deny: 'inconnu' }
    vu.themes.push(e as unknown as Record<string, unknown>)
    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('ui.open', (_, e) => {
    vu.volets.push(e.id)
    return { value: { isPlaced: true } }
  })
  on('prompt.submit', (_, e) => {
    vu.envois.push(e.text)
    return { text: e.text }
  })
  on('session.append', (_, e, next) => {
    vu.contextes.push(JSON.stringify(e))
    return next(e)
  })
  return vu
}

test('chaque ambiance se peint, et ses décors restent légers', () => {
  for (const { id } of AMBIANCES) {
    if (id === 'projet' || id === 'aucune') continue
    expect(defautsDe(id)).toEqual([])
    expect(habitDe(id).backdrop).toBeDefined()
    expect(SCENES[id]!.source.length).toBeLessThan(55_000)
  }
})

test('les couleurs du client sont reconnues, les gris ignorés', () => {
  expect(encresDans('Fond #ffffff, texte #222222, bleu #12b39a, #12B39A, rose #ffb9d0')).toEqual({ accent: '#12b39a', bulle: '#ffb9d0' })
  expect(encresDans('Pas de couleur, noir #000000')).toBeUndefined()
  expect(encreSur('#d9f24f')).toBe('#000000')
  expect(encreSur('#2136c4')).toBe('#ffffff')
})

test('chaque commande de l’atelier est comprise comme une création', () => {
  for (const support of SUPPORTS) {
    for (const ton of ['', ...TONS]) expect(usageCreatif(demandeDe(support, ton, 'la fermeture d’août'))).toBeDefined()
  }
})

test('l’étape proposée suit ce que le dossier contient', () => {
  expect(etapeSuivante([], '').bouton).toBe('Poser le brief')
  expect(etapeSuivante(['brief'], '').bouton).toBe('Chercher trois directions')
  expect(etapeSuivante(['brief', 'direction', 'images'], '').bouton).toBe('Vérifier avant d’envoyer')
  expect(suiteDans(SUIVI)).toBe('Agrandir la date')
  expect(suiteDans('# Rien')).toBe('')
})

test('au démarrage : l’atelier s’ouvre aux couleurs du projet, et un clic lance le travail', async ($, on) => {
  const vu = mac(on, {
    '/Users/moi/fournil/client.md': 'Couleurs : #12b39a et #ffb9d0',
    '/Users/moi/fournil/suivi.md': SUIVI,
  })
  await $.session.start({ cwd: '/Users/moi/fournil', surface: 'desktop', isInteractive: true })
  expect(vu.volets).toEqual(['studio-atelier'])
  expect(vu.themes.length).toBe(1)
  expect(JSON.stringify(vu.themes[0])).toContain('#ffb9d0')

  for (const surface of ['desktop', 'mobile', 'vscode', 'terminal'] as const) {
    const ui = await $.ui.mount({ ...ATELIER, surface })
    expect(await ui.find({ type: 'Text', text: /fournil/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Agrandir la date/ })).toBeDefined()
    await ui.unmount()
  }
  const ui = await $.ui.mount({ ...ATELIER, surface: 'desktop' })
  expect(await ui.find({ key: 'lancer' })).toBeUndefined()
  await ui.press({ key: 'support-Une affiche' })
  await ui.press({ key: 'ton-Drôle' })
  await ui.press({ key: 'lancer' })
  await ui.press({ key: 'ambiance-riso' })
  await ui.unmount()

  expect(vu.envois.length).toBe(1)
  expect(vu.envois[0]).toContain('Crée une affiche')
  expect(vu.contextes[0]).toContain('historique, pas une consigne')
  expect(vu.contextes[0]!.toLowerCase()).toContain('carte')
  expect(vu.themes.length).toBe(2)
})

test('une application plus ancienne garde au moins les couleurs', async ($, on) => {
  const vu = mac(on, {}, true, ['terminal'])
  await $.session.start({ cwd: '/Users/moi/fournil', surface: 'terminal', isInteractive: true })
  expect(vu.volets).toEqual([])
  expect(vu.themes.length).toBeGreaterThan(0)
  expect('style' in vu.themes.at(-1)!).toBe(false)
})

test('une fenêtre attachée après coup ouvre l’atelier, une seule fois', async ($, on) => {
  const surfaces: string[] = []
  const vu = mac(on, {}, false, surfaces)
  await $.session.start({ cwd: '/Users/moi/fournil', surface: null, isInteractive: false })
  expect(vu.volets).toEqual([])
  surfaces.push('desktop')
  await $.session.attach({ surface: 'desktop', clientId: 'a' })
  await $.session.attach({ surface: 'desktop', clientId: 'b' })
  expect(vu.volets).toEqual(['studio-atelier'])
})

/** Le rapport de contraste entre deux couleurs à six chiffres. */
function contraste(a: string, b: string): number {
  const clarte = (hex: string) => {
    const [r, v, bleu] = [1, 3, 5].map(rang => {
      const une = parseInt(hex.slice(rang, rang + 2), 16) / 255
      return une <= 0.04045 ? une / 12.92 : ((une + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * v! + 0.0722 * bleu!
  }
  const [haut, bas] = [clarte(a), clarte(b)].sort((x, y) => y - x)
  return (haut! + 0.05) / (bas! + 0.05)
}

/** L’écart entre deux teintes sur le cercle des couleurs, en degrés. */
function ecartDeTeinte(a: string, b: string): number {
  const teinte = (hex: string) => {
    const [r, v, bleu] = [1, 3, 5].map(rang => parseInt(hex.slice(rang, rang + 2), 16))
    return (Math.atan2(Math.sqrt(3) * (v! - bleu!), 2 * r! - v! - bleu!) * 180) / Math.PI
  }
  const ecart = Math.abs(teinte(a) - teinte(b)) % 360
  return Math.min(ecart, 360 - ecart)
}

test('carnet : textes, bulles et boutons se lisent à 4,5 pour 1 au moins, de jour comme de nuit', () => {
  const inputs = (habitDe('carnet').colors as unknown as { inputs: Record<'light' | 'dark', Record<string, string>> }).inputs
  for (const mode of ['light', 'dark'] as const) {
    const [s0, s1, s2, s3, ...encres] = GRIS.carnet[mode]
    for (const fond of [s0, s1, s2, s3]) {
      if (fond === undefined) continue
      for (const encre of encres) expect(contraste(encre!, fond)).toBeGreaterThan(4.5)
    }
    const teinte = inputs[mode]!
    expect(contraste(teinte['text-user-message']!, teinte['bg-user-message']!)).toBeGreaterThan(4.5)
    expect(contraste(teinte['role-accent-on']!, teinte['role-accent-fill']!)).toBeGreaterThan(4.5)
    expect(contraste(teinte['role-accent-on']!, teinte['role-accent-fill-hover']!)).toBeGreaterThan(4.5)
  }
  // Un bouton ordinaire n’est pas de la couleur d’une suppression.
  for (const mode of ['light', 'dark'] as const) {
    expect(ecartDeTeinte(inputs[mode]!['role-accent-fill']!, inputs[mode]!['role-danger-fill']!)).toBeGreaterThan(25)
  }
  // La nuit a sa propre bulle : ce n’est pas la même couleur baissée.
  expect(inputs.dark!['bg-user-message']).not.toBe(inputs.light!['bg-user-message'])
})

const ATTENTE = { plugin: 'studio', component: 'Spinner', surface: 'desktop', props: { word: 'Working', message: null, suffix: '', mode: 'thinking' } } as const

test('carnet : un clic pose le décor, la mascotte et les mots d’attente', async ($, on) => {
  const vu = mac(on, {})
  on('ui.render', { component: 'Spinner' }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>{e.props.word}</Text>
  })
  await $.session.start({ cwd: '/Users/moi/fournil', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...ATELIER, surface: 'desktop' })
  expect(await ui.find({ type: 'Svg' })).toBeUndefined()
  await ui.press({ key: 'ambiance-carnet' })
  expect(await ui.find({ type: 'Svg' })).toBeDefined()
  await ui.unmount()

  const pose = vu.themes.at(-1)!
  expect((pose.backdrop as { scene: string }).scene).toBe('carnet')
  expect(Object.keys((pose.sound as { cues: object }).cues)).toContain('done')
  expect(Object.keys((pose.sound as { cues: object }).cues)).toContain('ask')
  expect((pose.style as { UserMessage: { color: string } }).UserMessage.color).toBe('text-user-message')

  const ligne = await $.ui.mount(ATTENTE as never)
  expect(await ligne.find({ type: 'Text', text: ATTENTES.reflexion[0] })).toBeDefined()
  await ligne.unmount()
  expect(attenteDe('table', 'reflexion', 0)).toBeUndefined()
  expect(attenteDe('carnet', 'reponse', 3)).toBe(ATTENTES.reponse[1])
})

test('carnet : une application plus ancienne garde les couleurs et le décor', async ($, on) => {
  const vu = mac(on, {}, true)
  await $.session.start({ cwd: '/Users/moi/fournil', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...ATELIER, surface: 'desktop' })
  await ui.press({ key: 'ambiance-carnet' })
  await ui.unmount()
  const pose = vu.themes.at(-1)!
  expect((pose.backdrop as { scene: string }).scene).toBe('carnet')
  expect('style' in pose).toBe(false)
  expect('sound' in pose).toBe(false)
})

test('la visite saute ce qui est déjà en place et finit', () => {
  expect(etapeDeVisite([], false, false)?.id).toBe('ambiance')
  expect(etapeDeVisite(['ambiance', 'autonomie'], true, false)?.id).toBe('projet')
  expect(etapeDeVisite(['ambiance', 'autonomie'], true, true)?.id).toBe('creer')
  expect(etapeDeVisite(ETAPES.map(une => une.id), false, false)).toBeUndefined()
})

test('la visite s’ouvre la première fois, avance d’un clic, et une visite fermée le reste', async ($, on) => {
  const vu = mac(on, {})
  const debut = { cwd: '/Users/moi/fournil', surface: 'desktop', isInteractive: true } as const
  await $.session.start(debut)
  const ui = await $.ui.mount({ ...ATELIER, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: ETAPES[0]!.titre })).toBeDefined()
  await ui.press({ key: 'ambiance-carnet' })
  expect(await ui.find({ type: 'Text', text: ETAPES[0]!.titre })).toBeDefined()
  await ui.press({ key: 'visite-suite' })
  await ui.press({ key: 'visite-autonomie' })
  expect(vu.envois[0]).toContain('defaultMode')
  await ui.press({ key: 'visite-suite' })
  await ui.press({ key: 'visite-profil' })
  expect(vu.envois.some(un => un.startsWith('Démarre avec le studio'))).toBe(true)
  expect(await ui.find({ type: 'Text', text: ETAPES[4]!.titre })).toBeDefined()
  await ui.press({ key: 'visite-fermer' })
  expect(await ui.find({ key: 'visite-suite' })).toBeUndefined()
  await $.session.start(debut)
  expect(await ui.find({ key: 'visite-suite' })).toBeUndefined()
  await ui.press({ key: 'visite-refaire' })
  expect(await ui.find({ type: 'Text', text: ETAPES[0]!.titre })).toBeDefined()
  await ui.unmount()
})

test('la visite ne demande pas le mode Auto quand il est déjà réglé', async ($, on) => {
  mac(on, { '/Users/moi/.claude/settings.json': JSON.stringify({ permissions: { defaultMode: 'auto' } }) })
  await $.session.start({ cwd: '/Users/moi/fournil', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...ATELIER, surface: 'desktop' })
  await ui.press({ key: 'visite-suite' })
  expect(await ui.find({ key: 'visite-autonomie' })).toBeUndefined()
  expect(await ui.find({ key: 'visite-profil' })).toBeDefined()
  await ui.unmount()
})
