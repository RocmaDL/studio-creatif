import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { phrasePour } from './clair'
import { ageDe, estTropVaste } from './fichiers'
import { champsDe, remplir } from './idees'
import { remarquePour } from './planche'
import { estUnRegard } from './regard'
import { trier } from './versions'

const MAINTENANT = Date.parse('2026-12-01T09:00:00Z')
const MINUTE = 60_000
const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const volet = (requestId: string) =>
  ({
    plugin: 'studio',
    component: 'Pane',
    requestId,
    props: { title: 'x', isFocused: false, bodyColumns: 44, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
  }) as const

const BANDEAU = {
  plugin: 'studio',
  component: 'AbovePrompt',
  requestId: 'above-prompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 90, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const

type Disque = Map<string, { contenu: string; mtimeMs: number }>

/** Un Mac simulé : un disque, un journal, des commandes notées. */
function mac(on: On, disque: Disque, dossier = '/Users/moi/projet', estPlein = false) {
  const vu = { commandes: [] as string[][], ecrits: [] as string[], messages: [] as string[], recus: [] as (readonly string[] | undefined)[] }
  const memoire = new Map<string, unknown>()
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: dossier }))
  on('session.machine', () => ({ value: { sysname: 'Darwin', release: '24', machine: 'arm64', packageManagers: [], runtimes: [] } }))
  on('env.get', (_, e) => ({ value: e.name === 'HOME' ? '/Users/moi' : '/tmp' }))
  on('clock.now', () => ({ value: MAINTENANT }))
  on('store.get', (_, e) => ({ value: memoire.get(e.key) }))
  on('store.set', (_, e) => {
    memoire.set(e.key, e.value)
    return { value: undefined }
  })
  on('fs.list', (_, e) => {
    const base = `${e.path}/`
    return {
      value: [...disque]
        .filter(([chemin]) => chemin.startsWith(base) && !chemin.slice(base.length).includes('/'))
        .map(([chemin, un]) => ({ name: chemin.slice(base.length), kind: 'file' as const, size: un.contenu.length, mtimeMs: un.mtimeMs, isLink: false })),
    }
  })
  on('fs.stat', (_, e) => {
    const un = disque.get(e.path)
    if (!un) throw new Error('absent')
    return { value: { kind: 'file' as const, size: un.contenu.length, mtimeMs: un.mtimeMs, isLink: false, version: 1 } }
  })
  on('fs.exists', (_, e) => ({ value: disque.has(e.path) }))
  on('fs.copy', (_, e) => {
    if (estPlein) throw new Error('disque plein')
    disque.set(e.to, disque.get(e.from)!)
    return { value: undefined }
  })
  on('fs.remove', (_, e) => {
    disque.delete(e.path)
    return { value: undefined }
  })
  on('fs.read', (_, e) => {
    if (e.path.includes('studio-apercus')) return { value: { base64: PNG } }
    throw new Error('absent')
  })
  on('process.run', (_, e) => {
    vu.commandes.push([...e.argv])
    return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.toast', (_, e) => {
    vu.messages.push(e.text)
    return { value: undefined }
  })
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  on('prompt.fill', (_, e) => {
    vu.ecrits.push(e.text)
    return { isFilled: true }
  })
  on('prompt.submit', (_, e) => {
    vu.recus.push(e.context)
    return { text: e.text }
  })
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  return vu
}

const demarrer = { cwd: '/Users/moi/projet', surface: 'desktop', isInteractive: true } as const

test('la méthode arrive en dernier, et pour cette séance seulement', async ($, on) => {
  on('prompt.compose', () => ({ sections: [{ id: 'base', text: 'base', scope: 'shared' }] }))
  const demande = { model: 'm', promptModel: 'm', surfaces: ['desktop'], tools: [], outputStyle: null } as const
  const { sections } = await $.prompt.compose({ ...demande, traits: [] })
  expect(sections.map(une => une.id)).toEqual(['base', 'studio:methode'])
  expect(sections[1]?.scope).toBe('session')
  expect((await $.prompt.compose({ ...demande, traits: ['bare'] })).sections.length).toBe(1)
})

test('la planche montre les images et écrit une remarque précise', async ($, on) => {
  const vu = mac(on, new Map([
    ['/Users/moi/projet/affiche.png', { contenu: 'x', mtimeMs: MAINTENANT + 1 }],
    ['/Users/moi/projet/notes.md', { contenu: 'x', mtimeMs: MAINTENANT }],
  ]))
  await $.session.start(demarrer)
  await $.command.run({ command: 'planche', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...volet('studio-planche'), surface })
    expect(await ui.find({ key: 'image-/Users/moi/projet/affiche.png' })).toBeDefined()
    expect(await ui.find({ key: 'image-/Users/moi/projet/notes.md' })).toBeUndefined()
    await ui.press({ key: 'image-/Users/moi/projet/affiche.png' })
    await ui.press({ key: 'remarque-charge' })
    await ui.press({ key: 'ecrire' })
    await ui.press({ key: 'ouvrir' })
    await ui.press({ key: 'retour' })
    await ui.unmount()
  }
  expect(vu.ecrits.length).toBe(4)
  expect(vu.ecrits[0]).toContain('trop chargé')
  expect(vu.commandes).toContainEqual(['/usr/bin/open', '/Users/moi/projet/affiche.png'])
  const ui = await $.ui.mount({ ...BANDEAU, surface: 'desktop' })
  expect((await ui.find({ key: 'planche' }))?.props.label).toBe('Planche · 1')
  await ui.unmount()
})

test('le dossier personnel n’est jamais parcouru', async ($, on) => {
  const vu = mac(on, new Map([['/Users/moi/photo.png', { contenu: 'x', mtimeMs: MAINTENANT }]]), '/Users/moi')
  await $.session.start(demarrer)
  await $.turn.start({ text: 'x', turnId: '1' })
  await $.command.run({ command: 'planche', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  const ui = await $.ui.mount({ ...volet('studio-planche'), surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /trop vaste/ })).toBeDefined()
  await ui.unmount()
  expect(vu.commandes.length).toBe(0)
})

test('un fichier modifié peut être repris, et la version remplacée reste', async ($, on) => {
  const menu = '/Users/moi/projet/menu.md'
  const disque: Disque = new Map([[menu, { contenu: 'avant', mtimeMs: 1 }]])
  const vu = mac(on, disque)
  on('tool.call', () => {
    disque.set(menu, { contenu: 'après', mtimeMs: 2 })
    return { result: {} }
  })
  await $.session.start(demarrer)
  await $.tool.call({ tool: 'Write', file_path: menu, content: 'après' })
  const copie = [...disque.keys()].find(un => un.includes('/Studio-Claude/versions/'))!
  expect(disque.get(copie)?.contenu).toBe('avant')

  const ui = await $.ui.mount({ ...volet('studio-versions'), surface: 'desktop' })
  await ui.press({ key: `reprendre-${copie}` })
  await ui.unmount()
  expect(disque.get(menu)?.contenu).toBe('avant')
  expect([...disque.values()].some(un => un.contenu === 'après')).toBe(true)
  expect(vu.messages[0]).toContain('revenu en arrière')

  const message = { text: 'continue', wait: false, origin: { kind: 'composer' } } as const
  await $.prompt.submit(message)
  await $.prompt.submit(message)
  expect(vu.recus[0]?.some(un => un.includes(menu))).toBe(true)
  expect(vu.recus[1]).toBeUndefined()
})

test('une copie impossible n’arrête ni l’écriture ni la demande', async ($, on) => {
  mac(on, new Map([['/Users/moi/projet/a.png', { contenu: 'x', mtimeMs: 1 }]]), '/Users/moi/projet', true)
  let estFait = false
  on('tool.call', () => {
    estFait = true
    return { result: {} }
  })
  await $.turn.start({ text: 'x', turnId: '1' })
  await $.tool.call({ tool: 'Write', file_path: '/Users/moi/projet/a.png', content: '' })
  expect(estFait).toBe(true)
})

test('la fiche remplit la demande', async ($, on) => {
  const vu = mac(on, new Map())
  for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
    const ui = await $.ui.mount({ ...volet('studio-idees'), surface })
    await ui.press({ key: 'idee-Explorer un logo' })
    await ui.input({ key: 'champ-client', text: 'Papier Cousu', kind: 'change' })
    await ui.input({ key: 'champ-reussi', text: 'il tient sur un tampon', kind: 'change' })
    await ui.press({ key: 'ecrire' })
    await ui.press({ key: 'retour' })
    await ui.unmount()
  }
  expect(vu.ecrits.length).toBe(3)
  expect(vu.ecrits[0]).toContain('pour Papier Cousu')
  expect(vu.ecrits[0]).toContain('il tient sur un tampon')
})

test('un visuel non regardé renvoie Claude au travail une seule fois', async ($, on) => {
  mac(on, new Map())
  on('tool.call', () => ({ result: {} }))
  on('classic.Stop', () => ({}))
  const fin = { stop_hook_active: false, last_assistant_message: 'fini' } as const
  await $.tool.call({ tool: 'Write', file_path: '/p/carte.svg', content: '<svg/>' })
  expect((await $.classic.Stop(fin)).additionalContext?.[0]).toContain('carte.svg')
  expect((await $.classic.Stop(fin)).additionalContext).toBeUndefined()
  await $.tool.call({ tool: 'Write', file_path: '/p/carte.svg', content: '<svg/>' })
  await $.tool.call({ tool: 'Read', file_path: '/p/carte.png' })
  expect((await $.classic.Stop(fin)).additionalContext).toBeUndefined()
})

test('l’attente se dit en français', async ($, on) => {
  let ligne: string | undefined
  on('ui.render', { component: 'Spinner' }, ($, e) => {
    ligne = e.props.word
    const { Text } = $.ui.resolve(e)
    return <Text>{e.props.word}</Text>
  })
  mac(on, new Map())
  on('tool.call', async () => {
    const ui = await $.ui.mount({ plugin: 'studio', component: 'Spinner', surface: 'desktop', props: { word: 'Working', message: null, suffix: '', mode: 'tool-use' } as never })
    await ui.unmount()
    return { result: {} }
  })
  await $.tool.call({ tool: 'Read', file_path: '/p/menu.md' })
  expect(ligne).toBe('Je lis menu.md')
})

test('le clic droit écrit le passage choisi dans le message', async ($, on) => {
  const vu = mac(on, new Map())
  const ui = await $.ui.mount({ plugin: 'studio', component: 'ContextMenu', surface: 'desktop', props: { selection: { text: 'fond  perdu' } } as never })
  await ui.press({ key: 'expliquer' })
  await ui.unmount()
  expect(vu.ecrits[0]).toContain('« fond perdu »')
})

test('petites règles', () => {
  expect(ageDe(MAINTENANT - 5 * MINUTE, MAINTENANT)).toBe('il y a 5 min')
  expect(estTropVaste('/Users/moi', '/Users/moi')).toBe(true)
  expect(phrasePour('mcp__claude_ai_Gmail__search', {})).toBe('J’utilise Gmail')
  expect(phrasePour('mcp__1e193e19-c1e2-44ae__x', {})).toBe('J’utilise un de vos services connectés')
  expect(champsDe('Logo de [client] pour [client], [mois]')).toEqual(['client', 'mois'])
  expect(remplir('Logo de [client]', {})).toBe('Logo de [client]')
  expect(remarquePour('a.png', ['charge'])).toContain('Ne change rien d’autre')
  expect(remarquePour('a.png', ['deja-vu'])).not.toContain('Ne change rien d’autre')
  expect(estUnRegard('Read', { file_path: 'a.svg' })).toBe(false)
  expect(estUnRegard('Read', { file_path: 'a.png' })).toBe(true)
  const une = (quand: number, taille = 1) => ({ original: 'a', copie: String(quand), mtimeMs: quand, taille, quand })
  const { gardees, perimees } = trier([...Array(12)].map((_, i) => une(MAINTENANT - i)), MAINTENANT)
  expect(gardees.length).toBe(10)
  expect(perimees.length).toBe(2)
  expect(trier([une(MAINTENANT - 31 * 86_400_000)], MAINTENANT).perimees.length).toBe(1)
})
