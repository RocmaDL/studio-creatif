import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

const VOLET = {
  plugin: 'studio',
  component: 'Pane',
  requestId: 'studio-idees',
  props: {
    title: 'Que puis-je demander ?',
    isFocused: false,
    bodyColumns: 44,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const BANDEAU = {
  plugin: 'studio',
  component: 'AbovePrompt',
  requestId: 'above-prompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 90,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

/** Simule un Mac : ses fichiers, son dossier personnel, le 1er décembre 2026. */
function demarrage(on: On, fichiers: Record<string, string>): string[] {
  const messages: string[] = []
  const memoire = new Map<string, unknown>()
  on('command.register', () => ({ value: { command: 'studio' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('env.get', () => ({ value: '/Users/moi' }))
  on('clock.now', () => ({ value: Date.parse('2026-12-01T09:00:00Z') }))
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
  on('ui.toast', (_, e) => {
    messages.push(e.text)
    return { value: undefined }
  })
  return messages
}

const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const

test('le volet montre les idées et les écrit dans le message', async ($, on) => {
  const ecrits: string[] = []
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  on('prompt.fill', (_, e) => {
    ecrits.push(e.text)
    return { isFilled: true }
  })

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...VOLET, surface })
    expect(await ui.find({ type: 'Text', text: /Explorer un logo/ })).toBeDefined()
    await ui.press({ key: 'idee-Explorer un logo' })
    await ui.press({ key: 'ecrire' })
    await ui.press({ key: 'retour' })
    await ui.press({ key: 'famille-communication' })
    expect(await ui.find({ type: 'Text', text: /Préparer un calendrier/ })).toBeDefined()
    await ui.press({ key: 'famille-marque' })
    await ui.unmount()
  }
  expect(ecrits.length).toBe(SURFACES.length)
  expect(ecrits[0]).toContain('trois pistes de logo')
})

test('un rappel est joint à une demande, pas à une réponse courte', async ($, on) => {
  const recus: (readonly string[] | undefined)[] = []
  on('prompt.submit', (_, e) => {
    recus.push(e.context)
    return { text: e.text }
  })

  const question = 'Quels formats pour une campagne Instagram en janvier, avec des vidéos courtes et des carrousels ?'
  // `composer` vient du terminal, `unclassified` et `sdk` peuvent venir de l’application.
  for (const kind of ['composer', 'unclassified', 'sdk', 'bridge'] as const) {
    await $.prompt.submit({ text: question, wait: false, origin: { kind } })
  }
  await $.prompt.submit({ text: 'merci', wait: false, origin: { kind: 'composer' } })
  await $.prompt.submit({ text: question, wait: false, origin: { kind: 'task-notification' } })

  expect(recus.slice(0, 4).every(contexte => contexte?.[0]?.includes('recherche web'))).toBe(true)
  expect(recus[4]).toBeUndefined()
  expect(recus[5]).toBeUndefined()
})

test('« Préciser ma demande » vaut pour un seul message', async ($, on) => {
  const recus: (readonly string[] | undefined)[] = []
  on('prompt.submit', (_, e) => {
    recus.push(e.context)
    return { text: e.text }
  })

  const ui = await $.ui.mount({ ...BANDEAU, surface: 'desktop' })
  await ui.press({ key: 'preciser' })
  expect((await ui.find({ key: 'preciser' }))?.props.label).toContain('prochain message')
  const demande = { text: 'renomme les photos', wait: false, origin: { kind: 'composer' } } as const
  await $.prompt.submit(demande)
  await $.prompt.submit(demande)
  await ui.unmount()

  expect(recus[0]?.[0]).toContain('studio:brief')
  expect(recus[1]).toBeUndefined()
})

test('à la première visite, le bandeau propose de commencer', async ($, on) => {
  demarrage(on, {})
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...BANDEAU, surface: 'desktop' })
  expect(await ui.find({ key: 'commencer' })).toBeDefined()
  await ui.press({ key: 'masquer' })
  expect(await ui.find({ key: 'idees' })).toBeUndefined()
  await ui.unmount()
})

// La date se lit avec une espace simple comme avec une espace insécable.
for (const espace of [' ', '\u00a0']) test(`une veille ancienne est rappelée une seule fois (${espace === ' ' ? 'espace simple' : 'insécable'})`, async ($, on) => {
  const messages = demarrage(on, {
    '/Users/moi/Studio-Claude/profil.md': '# Profil',
    '/Users/moi/Studio-Claude/veille.md': `Dernier passage${espace}: 2026-11-01\n`,
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(messages.length).toBe(1)
  expect(messages[0]).toContain('30 jours')
  const ui = await $.ui.mount({ ...BANDEAU, surface: 'desktop' })
  expect(await ui.find({ key: 'commencer' })).toBeUndefined()
  await ui.unmount()
})

test('/studio donne les idées en texte quand aucun volet ne s’affiche', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'aucune surface' } }))
  const reponse = await $.command.run({
    command: 'studio',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })

  expect(reponse.text).toContain('Explore trois pistes de logo')
})

test('une suppression passe par la corbeille, un disque et un envoi demandent l’accord', async ($, on) => {
  on('tool.check', () => ({ decision: 'allow' }))

  expect((await $.tool.check({ tool: 'Bash', input: { command: 'ls' } })).decision).toBe('allow')
  const suppression = await $.tool.check({ tool: 'Bash', input: { command: 'rm -r maquettes' } })
  expect(suppression.decision).toBe('deny')
  expect(suppression.reason).toContain('corbeille')
  const nettoyage = await $.tool.check({ tool: 'Bash', input: { command: 'git clean -fd' } })
  expect(nettoyage.decision).toBe('ask')
  const original = await $.tool.check({ tool: 'Bash', input: { command: 'mogrify -resize 50% *.jpg' } })
  expect(original.decision).toBe('deny')
  const envoi = await $.tool.check({ tool: 'mcp__gmail__send_message', input: { to: 'client@example.com' } })
  expect(envoi.decision).toBe('ask')
  expect(envoi.reason).toContain('client@example.com')
})

test('un refus décidé ailleurs reste un refus', async ($, on) => {
  on('tool.check', () => ({ decision: 'deny', reason: 'règle de la personne' }))

  const verdict = await $.tool.check({ tool: 'Bash', input: { command: 'rm -r maquettes' } })
  expect(verdict.decision).toBe('deny')
  expect(verdict.reason).toBe('règle de la personne')
})
