import { expect, test } from 'claude-code/testing'

import { ecrasementDans, envoiDans, peutAllerALaCorbeille, segments, suppressionDans } from './commandes'

test('les commandes sont découpées sans se tromper sur les guillemets', () => {
  expect(segments('echo "a; rm b" && ls -l \'c d\'')).toEqual([['echo', 'a; rm b'], ['ls', '-l', 'c d']])
  expect(segments('cp a\\ b.png c.png # rm d')).toEqual([['cp', 'a b.png', 'c.png']])
  expect(segments('ls 2>/dev/null')).toEqual([['ls', '>', '/dev/null']])
})

test('une suppression définitive est signalée avec ses cibles', () => {
  expect(suppressionDans('rm -rf "Projet client/maquettes"')).toEqual(['Projet client/maquettes'])
  expect(suppressionDans('cd photos && rm *.jpg')).toEqual(['*.jpg'])
  expect(suppressionDans('sudo /bin/rm -f a.psd')).toEqual(['a.psd'])
  expect(suppressionDans('for f in *.png; do rm "$f"; done')).toEqual(['les fichiers trouvés par la commande'])
  expect(suppressionDans('find . -name "*.tmp" -delete')).toEqual(['les fichiers trouvés dans le dossier ouvert'])
  expect(suppressionDans('find photos -name "*.bak" -exec rm {} \\;')).toEqual(['les fichiers trouvés dans photos'])
  expect(suppressionDans('bash -c "rm -r archives"')).toEqual(['archives'])
  expect(suppressionDans('ls | xargs rm')).toEqual(['les fichiers trouvés par la commande'])
  expect(suppressionDans('echo $(rm notes.txt)')).toEqual(['notes.txt'])
  expect(suppressionDans('git clean -fd')).toEqual(['les fichiers non enregistrés du dossier'])
  expect(suppressionDans('bash <<EOF\nrm -r charte\nEOF')).toEqual(['charte'])
})

test('ce qui n’efface rien passe sans question', () => {
  for (const commande of [
    'ls -la',
    'echo "rm -rf /"',
    'rm -rf /tmp/essai',
    'rm "$TMPDIR/apercu.png"',
    'cd /tmp/essai && rm -f a.png',
    'git clean -n',
    'rm export/affiche-v2.png',
    'cd export && rm -f a.png b.png',
    'cat > notes.md <<EOF\nrm -rf photos\nEOF',
    'git commit -m "rm ancien logo"',
    'npm run build 2>/dev/null',
    'grep -r "rm " .',
  ]) {
    expect(suppressionDans(commande)).toBeUndefined()
  }
  expect(suppressionDans('rm /tmp/../Users/moi/logo.ai')).toBeDefined()
  expect(suppressionDans('rm -rf export')).toEqual(['export'])
  expect(suppressionDans('rm export/*')).toBeDefined()
  expect(suppressionDans('rm export/../logo.ai')).toBeDefined()
})

test('écraser un original est refusé', () => {
  for (const commande of [
    'mogrify -resize 1200x photos/*.jpg',
    'magick mogrify -strip *.png',
    'sips -Z 1200 portrait.jpg',
    'exiftool -all= -overwrite_original *.jpg',
    'jpegoptim -m80 *.jpg',
    'oxipng -o 4 logo.png',
    'svgo logo.svg',
    'pngquant --ext .png --force logo.png',
    'magick logo.png -trim logo.png',
    'cd photos && mogrify -resize 50% *.jpg',
  ]) {
    expect(ecrasementDans(commande)).toContain('export/')
  }
})

test('travailler sur une copie est permis', () => {
  for (const commande of [
    'mogrify -path export -resize 1200x photos/*.jpg',
    'mogrify -resize 1200x export/*.jpg',
    'cd export && mogrify -resize 1200x *.jpg',
    'sips -Z 1200 portrait.jpg --out export/portrait.jpg',
    'sips -g pixelWidth portrait.jpg',
    'jpegoptim -d export -m80 *.jpg',
    'jpegoptim -dexport -m80 *.jpg',
    'oxipng --dir export logo.png',
    'svgo logo.svg -o export/logo.svg',
    'pngquant --ext -leger.png logo.png',
    'magick logo.png -trim export/logo.png',
    'exiftool photo.jpg',
    'jpegoptim -m80 /tmp/essai/a.jpg',
  ]) {
    expect(ecrasementDans(commande)).toBeUndefined()
  }
  expect(ecrasementDans('mogrify -resize 10% export/../photos/*.jpg')).toBeDefined()
})

test('un envoi par connecteur montre le destinataire et l’objet', () => {
  const question = envoiDans('mcp__gmail__send_message', { to: ['client@example.com'], subject: 'Devis' })
  expect(question).toContain('client@example.com')
  expect(question).toContain('«\u00a0Devis\u00a0»')
  expect(envoiDans('mcp__slack__sendMessage', { channel: '#projets' })).toContain('#projets')
  expect(envoiDans('mcp__drive__share_file', {})).toContain('en dehors de votre Mac')
  expect(envoiDans('mcp__agenda__create_event', { attendees: [{ email: 'a@example.com' }] })).toContain('a@example.com')
  expect(envoiDans('mcp__adobe__asset_license_and_download_stock', {})).toContain('crédits')
})

test('lire ou préparer un brouillon ne pose pas de question', () => {
  for (const outil of [
    'mcp__gmail__search_threads',
    'mcp__gmail__create_draft',
    'mcp__linkedin__get_post',
    'mcp__linkedin__list_posts',
    'mcp__notion__create_pages',
    'mcp__agenda__create_event',
  ]) {
    expect(envoiDans(outil, {})).toBeUndefined()
  }
})

test('une suppression va d’abord à la corbeille, et ne se demande que si Claude insiste', () => {
  expect(peutAllerALaCorbeille('rm vieux.psd', ['vieux.psd'], 'appel-1')).toBe(true)
  expect(peutAllerALaCorbeille('rm vieux.psd', ['vieux.psd'], 'appel-1')).toBe(true)
  expect(peutAllerALaCorbeille('rm vieux.psd', ['vieux.psd'], 'appel-2')).toBe(false)
  expect(peutAllerALaCorbeille('diskutil eraseDisk', ['un disque entier'], 'appel-3')).toBe(false)
  expect(peutAllerALaCorbeille('vider', ['le contenu de la corbeille'], 'appel-4')).toBe(false)
})
