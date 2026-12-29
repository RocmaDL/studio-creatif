import { expect, test } from 'claude-code/testing'

import { usageCreatif } from './demandes'
import { fadeursDe } from './fadeur'
import { JEUX, texteDuTirage, tirer } from './tirage'

test('seule une création reçoit un tirage', () => {
  for (const texte of ['Crée un logo pour une boulangerie', 'Refais la bannière du site de la piscine avec les horaires d’été', 'C’est trop sage', 'inspire-moi pour le logo du café']) {
    expect(usageCreatif(texte)).toBe('visuel')
  }
  for (const texte of ['Écris un post LinkedIn pour l’ouverture de l’atelier', 'Trouve un slogan pour la boulangerie']) expect(usageCreatif(texte)).toBe('texte')
  for (const texte of ['Écris un mail au client pour le retard', 'Redimensionne cette affiche en A4', 'remplace 14 h par 15 h sur l’affiche', 'merci', 'bof', 'Quel format pour une story ?']) {
    expect(usageCreatif(texte)).toBeUndefined()
  }
})

test('le tirage ne sert ni double, ni carte récente, même quand le hasard insiste', () => {
  const premieres = tirer('visuel', [], () => 0).flatMap(main => Object.values(main))
  const suivantes = tirer('visuel', premieres, () => 0).flatMap(main => Object.values(main))
  expect(new Set([...premieres, ...suivantes]).size).toBe(24)
  for (const usage of ['visuel', 'texte'] as const) {
    const tout = Object.values(JEUX).flat() as string[]
    for (const hasard of [0, 0.5, 0.999999]) {
      const mains = tirer(usage, tout, () => hasard)
      expect(texteDuTirage(usage, mains)).not.toContain('undefined')
    }
  }
})

test('la fadeur demande deux signes ou une couleur qui trahit, et laisse passer un travail franc', () => {
  const fade = '<style>body{background:#faf6ef;font-family:"Inter",sans-serif}</style><h1>Bonjour</h1>'
  expect(fadeursDe('/p/page.html', fade).join()).toContain('fond crème')
  expect(fadeursDe('/p/post.md', 'Un pain incontournable, bien plus qu’un simple pain.').length).toBe(2)
  expect(fadeursDe('/p/page.html', '<style>body{background:#ffd400;font-family:"Bagnard"}</style>')).toEqual([])
  expect(fadeursDe('/p/page.html', '<style>body{font-family:"Inter"}</style>')).toEqual([])
  expect(fadeursDe('/p/a.svg', '<svg><rect width="210" height="297" fill="#f4ead5"/></svg>').length).toBe(1)
  expect(fadeursDe('/p/a.svg', '<svg><rect width="210" height="297" fill="#e4002b"/><rect fill="#f4ead5"/></svg>')).toEqual([])
  for (const chemin of ['/p/inspiration/planche.html', '/p/direction.md', '/moi/Studio-Claude/lecons.md']) expect(fadeursDe(chemin, `${fade} incontournable sublimer`)).toEqual([])
})

test('la note de fadeur suit l’écriture, une fois par fichier', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  const ecrire = () => $.tool.call({ tool: 'Write', file_path: '/p/post.txt', content: 'Plongez dans un lieu incontournable.' })
  expect((await ecrire()).context?.[0]).toContain('post.txt')
  expect((await ecrire()).context).toBeUndefined()
})

test('le tirage accompagne la demande', async ($, on) => {
  const recus: string[] = []
  const memoire = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: memoire.get(e.key) }))
  on('store.set', (_, e) => {
    memoire.set(e.key, e.value)
    return { value: undefined }
  })
  on('prompt.submit', (_, e) => {
    recus.push((e.context ?? []).join('\n'))
    return { text: e.text }
  })
  for (const text of ['Crée un logo pour une boulangerie', 'merci']) await $.prompt.submit({ text, wait: false, origin: { kind: 'composer' } })
  expect(recus[0]).toContain('Contrainte')
  expect(recus[1]).toBe('')
  expect((memoire.get('dernieresCartes') as string[]).length).toBe(12)
})
