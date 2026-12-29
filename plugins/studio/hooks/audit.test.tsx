import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { avoueUnDefaut } from './audit'

const fin = (last_assistant_message: string, stop_hook_active = false) => ({ stop_hook_active, last_assistant_message }) as const
const dire = (text: string) => ({ text, wait: false, origin: { kind: 'composer' } }) as const

function monde(on: On) {
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('tool.call', () => ({ result: {} }))
  on('classic.Stop', () => ({}))
}

test('un défaut avoué se reconnaît, une question au client non', () => {
  for (const phrase of ['Les dates sont trop petites.', 'Point faible : la baguette.', 'Il reste à corriger la marge.', 'Je peux aussi agrandir le prix si vous voulez.', 'Pistes d’amélioration : le contraste.']) {
    expect(avoueUnDefaut(phrase)).toBe(true)
  }
  for (const phrase of ['L’affiche est prête à partir.', 'À confirmer par vous : êtes-vous fermés le lundi 16 ?', 'Il me manque la photo de la façade.']) {
    expect(avoueUnDefaut(phrase)).toBe(false)
  }
})

test('un visuel produit est audité et mesuré, une seule fois', async ($, on) => {
  monde(on)
  await $.prompt.submit(dire('Remplace 14 h par 15 h'))
  await $.tool.call({ tool: 'Write', file_path: '/p/affiche.html', content: '<p>15 h</p>' })
  const dit = (await $.classic.Stop(fin('Voilà.'))).additionalContext?.[0]
  expect(dit).toContain('Fais l’audit de affiche.html')
  expect(dit).toContain('Aucune mesure')
  expect((await $.classic.Stop(fin('Voilà.', true))).additionalContext).toBeUndefined()
})

test('une mesure faite n’est pas redemandée', async ($, on) => {
  monde(on)
  await $.prompt.submit(dire('Remplace 14 h par 15 h'))
  await $.tool.call({ tool: 'Write', file_path: '/p/affiche.html', content: '<p>15 h</p>' })
  await $.tool.call({ tool: 'Bash', command: 'bash scripts/apercu.sh affiche.html mesures.txt 594 840 297' })
  expect((await $.classic.Stop(fin('Voilà.'))).additionalContext?.[0]).not.toContain('Aucune mesure')
})

test('après l’audit, une liste de défauts repart une dernière fois', async ($, on) => {
  monde(on)
  await $.prompt.submit(dire('Remplace 14 h par 15 h'))
  await $.tool.call({ tool: 'Write', file_path: '/p/texte.md', content: 'Bonjour' })
  await $.classic.Stop(fin('Voilà.'))
  expect((await $.classic.Stop(fin('Point faible : le titre.', true))).additionalContext?.[0]).toContain('Applique maintenant')
  expect((await $.classic.Stop(fin('Point faible : le titre.', true))).additionalContext).toBeUndefined()
})

test('ni une simple réponse ni une note de travail ne sont auditées', async ($, on) => {
  monde(on)
  await $.prompt.submit(dire('merci'))
  expect((await $.classic.Stop(fin('Point faible : aucun.'))).additionalContext).toBeUndefined()
  await $.tool.call({ tool: 'Write', file_path: '/p/direction.md', content: 'A' })
  expect((await $.classic.Stop(fin('Voilà.'))).additionalContext).toBeUndefined()
})
