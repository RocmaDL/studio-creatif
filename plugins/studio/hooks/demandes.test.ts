import { expect, test } from 'claude-code/testing'

import { genreDe, rappelPour } from './demandes'

test('une réponse courte ne reçoit aucun rappel', () => {
  for (const texte of ['oui', 'Ok merci !', 'la deuxième', 'Continue', 'vas-y', 'Non merci.', 'choisis pour moi', 'd’accord', '2']) {
    expect(genreDe(texte).estBanale).toBe(true)
    expect(rappelPour(texte, 'auto')).toBeUndefined()
    expect(rappelPour(texte, 'toujours')).toBeUndefined()
  }
})

test('un geste précis se fait sans recherche, sauf si elle est toujours voulue', () => {
  for (const texte of [
    'Redimensionne ce visuel en 1080 par 1920',
    'Peux-tu renommer les fichiers du dossier photos ?',
    'Bonjour, tu peux me convertir ce PNG en PDF',
    'traduis ce texte en anglais',
  ]) {
    expect(genreDe(texte).estMecanique).toBe(true)
    expect(rappelPour(texte, 'auto')).toBeUndefined()
    expect(rappelPour(texte, 'toujours')).toContain('recherche web')
  }
})

test('une création demandée en deux mots passe par le brief', () => {
  for (const texte of [
    'Crée un logo pour une boulangerie',
    'j’aimerais un truc sympa pour Noël, une affiche peut-être',
    'Aide-moi à trouver une idée de post',
    'Fais une newsletter',
  ]) {
    expect(genreDe(texte).estFloue).toBe(true)
    expect(rappelPour(texte, 'auto')).toContain('studio:brief')
  }
})

test('une demande détaillée déclenche une recherche, pas un brief', () => {
  const texte =
    'Écris un post LinkedIn de 900 caractères pour annoncer l’ouverture de l’atelier de céramique le 14 mars, à destination des habitants de Rennes'
  expect(genreDe(texte).estFloue).toBe(false)
  expect(rappelPour(texte, 'auto')).toContain('recherche web')
  expect(rappelPour(texte, 'jamais')).toBeUndefined()
})

test('un visuel à créer passe par la direction artistique', () => {
  for (const texte of [
    'Fais-moi une infographie sur le gaspillage du pain en France, pour un client boulanger. Il veut l’afficher en vitrine.',
    'Il me faut une affiche A3 pour l’auto-école du quartier, trois semaines en juillet ou en août, inscriptions sur place',
    'Peux-tu me dessiner la couverture du programme de la saison, avec les douze spectacles et les dates ?',
    'Refais la bannière du site de la piscine avec les horaires d’été et le nouveau tarif',
  ]) {
    expect(genreDe(texte).estVisuelle).toBe(true)
    expect(rappelPour(texte, 'auto')).toContain('studio:direction-artistique')
  }
})

test('contrôler, écrire ou se renseigner ne lance pas de direction artistique', () => {
  for (const texte of [
    'Vérifie le PDF de l’affiche avant que je l’envoie à l’imprimeur, il y a un doute sur le fond perdu',
    'Écris un post LinkedIn de 900 caractères pour annoncer l’ouverture de l’atelier de céramique le 14 mars',
    'Combien coûte l’impression de 200 affiches A3 en quadri chez un imprimeur en ligne ?',
    'Redimensionne cette affiche en A4',
  ]) {
    expect(genreDe(texte).estVisuelle).toBe(false)
  }
})

test('un visuel refusé repart de l’idée au lieu d’être retouché', () => {
  for (const texte of [
    'Ça fait trop IA',
    'Ce visuel fait IA',
    'c’est pas assez créatif déjà, et le zoning il est pas bon',
    'Bof, c’est banal',
    'La mise en page ne va pas du tout, et je trouve ça un peu fade',
  ]) {
    expect(genreDe(texte).estRefus).toBe(true)
    expect(rappelPour(texte, 'auto')).toContain('ne le retouche pas')
    expect(rappelPour(texte, 'auto')).not.toContain('studio:brief')
  }
  for (const texte of [
    'Est-ce que l’IA Act s’applique à mes visuels ?',
    'C’est pas banal, j’adore',
    'Je veux une affiche pas trop chargée pour la fête de la musique du 21 juin, avec le programme complet',
  ]) {
    expect(genreDe(texte).estRefus).toBe(false)
  }
})

test('une préférence est repérée et retenue', () => {
  for (const texte of [
    'La prochaine fois, mets les titres en minuscules',
    'Je préfère quand tu proposes deux versions',
    'N’utilise plus jamais cette police, ne mets pas de dégradé',
    'plus jamais de tirets longs dans mes textes',
  ]) {
    expect(genreDe(texte).estPreference).toBe(true)
    expect(rappelPour(texte, 'auto')).toContain('studio:apprendre')
  }
  expect(genreDe('Quel format pour une story ?').estPreference).toBe(false)
})

test('le bouton « Préciser ma demande » passe avant tout le reste', () => {
  expect(rappelPour('oui', 'jamais', true)).toContain('studio:brief')
})
