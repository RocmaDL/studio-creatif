import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { AMBIANCES, defautsDe, encreSur, encresDans, habitDe } from './ambiances'
import { SUPPORTS, TONS, demandeDe, etapeSuivante } from './atelier'
import { usageCreatif } from './demandes'
import { suiteDans } from './reprise'
import { SCENES } from './scenes'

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
  on('env.get', () => ({ value: '/Users/moi' }))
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
