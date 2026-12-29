import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { exigeRecherche } from './demandes'
import { estUneRecherche } from './exigence'

const FIN = { stop_hook_active: false, last_assistant_message: 'fini' } as const

function monde(on: On, estEnPanne = false) {
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('tool.call', () => (estEnPanne ? { isError: true as const, result: 'panne' } : { result: {} }))
  on('classic.Stop', () => ({}))
}

const dire = (text: string) => ({ text, wait: false, origin: { kind: 'composer' } }) as const

test('la recherche est exigée pour créer ou décider, pas pour un geste', () => {
  for (const texte of ['Crée une affiche pour la fête du quartier', 'Comment bien présenter un devis de logo ?', 'Écris un texte pour la plaquette du fleuriste', 'Quel papier pour une carte de visite ?']) {
    expect(exigeRecherche(texte, 'auto')).toBe(true)
    expect(exigeRecherche(texte, 'jamais')).toBe(false)
  }
  for (const texte of ['merci', 'Redimensionne cette affiche en A4', 'remplace 14 h par 15 h', 'T’as fini ?', 'Crée une affiche avec mes notes', 'Crée une affiche pour la fête, sans chercher sur internet']) {
    expect(exigeRecherche(texte, 'auto')).toBe(false)
  }
})

test('aller sur internet se reconnaît, un site local ne compte pas', () => {
  expect(estUneRecherche('WebSearch', {})).toBe(true)
  expect(estUneRecherche('mcp__Claude_Browser__navigate', { url: 'https://dribbble.com' })).toBe(true)
  expect(estUneRecherche('mcp__Claude_Browser__navigate', { url: 'http://localhost:3000' })).toBe(false)
  expect(estUneRecherche('Agent', { subagent_type: 'studio:veilleur' })).toBe(true)
  expect(estUneRecherche('Read', {})).toBe(false)
})

test('écrire sans avoir cherché est refusé une seule fois', async ($, on) => {
  monde(on)
  const ecrire = () => $.tool.call({ tool: 'Write', file_path: '/p/post.md', content: 'Bonjour' })
  await $.prompt.submit(dire('Crée une affiche pour la fête du quartier'))
  expect((await ecrire()).deny).toContain('cherche d’abord')
  expect((await ecrire()).deny).toBeUndefined()
  expect((await $.classic.Stop(FIN)).additionalContext?.[0]).toContain('rien cherché')

  await $.prompt.submit(dire('Crée une affiche pour la fête du quartier'))
  await $.tool.call({ tool: 'WebFetch', url: 'https://www.etapes.com', prompt: 'affiches de quartier' })
  expect((await ecrire()).deny).toBeUndefined()
  expect((await $.classic.Stop(FIN)).additionalContext?.[0]).toContain('methodes.md')
  expect((await $.classic.Stop(FIN)).additionalContext).toBeUndefined()
})

test('une réponse sans recherche y retourne une fois', async ($, on) => {
  monde(on)
  await $.prompt.submit(dire('Comment bien présenter un devis de logo ?'))
  expect((await $.classic.Stop(FIN)).additionalContext?.[0]).toContain('rien cherché')
  expect((await $.classic.Stop(FIN)).additionalContext).toBeUndefined()
})

test('une préférence doit être notée', async ($, on) => {
  monde(on)
  const preference = dire('Plus jamais de dégradé, s’il te plaît')
  await $.prompt.submit(preference)
  expect((await $.classic.Stop(FIN)).additionalContext?.[0]).toContain('studio:apprendre')
  await $.prompt.submit(preference)
  await $.tool.call({ tool: 'Edit', file_path: '/Users/moi/Studio-Claude/lecons.md', old_string: 'a', new_string: 'b' })
  expect((await $.classic.Stop(FIN)).additionalContext).toBeUndefined()
})

test('deux échecs de suite poussent à chercher la solution, une fois', async ($, on) => {
  monde(on, true)
  await $.prompt.submit(dire('Convertis cette photo en PNG'))
  const essayer = () => $.tool.call({ tool: 'Bash', command: 'sips photo.heic' })
  expect((await essayer()).context).toBeUndefined()
  expect((await essayer()).context?.[0]).toContain('message d’erreur')
  expect((await essayer()).context).toBeUndefined()
})
