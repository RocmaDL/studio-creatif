/* La presse. Chaque couche « encre » est dessinée en noir et en gris ; la presse l’imprime dans sa couleur.

   <div class="feuille" style="width:594px; height:840px; --papier:#fff">
     <div class="encre" data-couleur="#e5352b"> … </div>
     <div class="encre" data-couleur="#1f3fae" data-trame="points" data-pas="8" data-angle="22"> … </div>
   </div>
   <script src="presse.js"></script>

   data-couleur    couleur de l’encre
   data-trame      aplat (au départ), points, lignes, grain, seuil : ce que deviennent les gris
   data-pas        taille d’un point, d’une ligne ou d’un grain, en pixels de la page
   data-angle      inclinaison des points ou des lignes, en degrés
   data-bord       irrégularité du contour, en pixels (0 au départ, 1 à 2 pour un tampon)
   data-usure      encre qui manque, de 0 à 1 (0 au départ)
   data-decalage   « x y » en pixels : calage imparfait
   data-opaque     encre couvrante, pour du clair sur du foncé

   page.html?plaque=2 montre la deuxième encre seule, en noir : la plaque pour l’imprimeur.
   Les couches de même couleur sont une seule encre et sortent sur la même plaque.
   page.html?fond=5 ajoute 5 pixels de fond perdu autour de la feuille. */
(function () {
  const PAS = { points: 8, lignes: 6, grain: 1.4 }
  const demande = new URLSearchParams(location.search)
  const plaque = Number(demande.get('plaque')) || 0
  const fond = Number(demande.get('fond')) || 0

  const style = document.createElement('style')
  style.textContent =
    'body{margin:0}' +
    '.feuille{position:relative;overflow:hidden;isolation:isolate;background:var(--papier,#fff)}' +
    '.encre{position:absolute;inset:0;color:#000;mix-blend-mode:multiply}' +
    '.encre[data-opaque]{mix-blend-mode:normal}' +
    // Avec un fond perdu, ce qui dépasse de la feuille devient visible jusqu’au bord de la coupe large.
    (fond ? `.feuille{margin:${fond}px;overflow:visible;box-shadow:0 0 0 ${fond}px var(--papier,#fff)}body{overflow:hidden}` : '')
  document.head.prepend(style)

  /** Une grille de points ou de lignes, dont l’opacité sert de seuil. */
  function grille(trame, pas, angle, largeur, hauteur) {
    const degrade =
      trame === 'points'
        ? '<radialGradient id="g" r=".7071"><stop/><stop offset="1" stop-opacity="0"/></radialGradient>'
        : '<linearGradient id="g" x2="0" y2="1"><stop stop-opacity="0"/><stop offset=".5"/><stop offset="1" stop-opacity="0"/></linearGradient>'
    const image =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}"><defs>${degrade}` +
      `<pattern id="p" width="${pas}" height="${pas}" patternUnits="userSpaceOnUse" patternTransform="translate(${fond} ${fond}) rotate(${angle})">` +
      `<rect width="${pas}" height="${pas}" fill="url(#g)"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/></svg>`
    return 'data:image/svg+xml,' + encodeURIComponent(image)
  }

  function filtre(id, encre, numero) {
    const { trame = 'aplat', couleur = '#000' } = encre.dataset
    const nombre = (cle, defaut) => (encre.dataset[cle] === undefined ? defaut : Number(encre.dataset[cle]))
    const [bord, usure, angle] = [nombre('bord', 0), nombre('usure', 0), nombre('angle', 22)]
    const pas = nombre('pas', PAS[trame] || 0)
    const largeur = encre.offsetWidth + 2 * fond
    const hauteur = encre.offsetHeight + 2 * fond
    const zone = `x="${-fond}" y="${-fond}" width="${largeur}" height="${hauteur}"`
    const alpha = (pente, base) => `<feComponentTransfer><feFuncA type="linear" slope="${pente}" intercept="${base}"/></feComponentTransfer>`
    const bruit = (frequence, octaves, graine, nom) =>
      `<feTurbulence type="fractalNoise" baseFrequency="${frequence}" numOctaves="${octaves}" seed="${graine + numero * 7}" result="${nom}"/>`
    // Donne un nom au résultat de l’étape précédente.
    const nommer = (nom) => `<feOffset result="${nom}"/>`
    const etapes = []

    if (bord) {
      etapes.push(bruit(0.045, 3, 4, 'onde'))
      etapes.push(`<feDisplacementMap in="SourceGraphic" in2="onde" scale="${bord * 2}" xChannelSelector="R" yChannelSelector="G"/>`)
    }
    // Le noir devient de l’encre pleine, le blanc devient du papier.
    etapes.push(`<feColorMatrix ${bord ? '' : 'in="SourceGraphic" '}values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.2126 -.7152 -.0722 1 0" result="densite"/>`)

    if (trame === 'seuil') {
      etapes.push(alpha(24, -11.5))
    } else if (trame === 'points' || trame === 'lignes') {
      const nettete = Math.min(60, Math.max(4, pas * 0.6 * devicePixelRatio))
      etapes.push(`<feImage href="${grille(trame, pas, angle, largeur, hauteur)}" ${zone} preserveAspectRatio="none" result="grille"/>`)
      etapes.push('<feComposite in="densite" in2="grille" operator="arithmetic" k1="0" k2="1.04" k3="1" k4="-1"/>')
      etapes.push(alpha(nettete, 0))
    } else if (trame === 'grain') {
      etapes.push(bruit(0.9 / pas, 2, 11, 'poudre'))
      etapes.push('<feColorMatrix in="poudre" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.4 -1.2" result="grille"/>')
      etapes.push('<feComposite in="densite" in2="grille" operator="arithmetic" k1="0" k2="1.25" k3="1" k4="-1"/>')
      etapes.push(alpha(7, 0))
    }
    if (usure) {
      etapes.push(nommer('imprime'))
      etapes.push(bruit(0.28, 4, 23, 'fin'), bruit(0.012, 2, 31, 'large'))
      etapes.push('<feComposite in="fin" in2="large" operator="arithmetic" k1="0" k2=".7" k3=".3" k4="0"/>')
      etapes.push(`<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -26 ${18.2 - 5 * usure}" result="manques"/>`)
      etapes.push('<feComposite in="imprime" in2="manques" operator="in"/>')
    }
    etapes.push(nommer('fini'))
    etapes.push(`<feFlood flood-color="${plaque ? '#000' : couleur}"/><feComposite in2="fini" operator="in"/>`)
    return `<filter id="${id}" filterUnits="userSpaceOnUse" ${zone} primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${etapes.join('')}</filter>`
  }

  // Une photo se simplifie à la taille du point : les points restent ronds.
  document.querySelectorAll('[data-trame="points"] img, [data-trame="lignes"] img').forEach((photo) => {
    const { pas, trame } = photo.closest('.encre').dataset
    const deja = getComputedStyle(photo).filter
    photo.style.filter = `${deja === 'none' ? '' : deja} blur(${(pas || PAS[trame]) * 0.22}px)`
  })

  const encres = [...document.querySelectorAll('.encre')]
  const couleurs = [...new Set(encres.map((encre) => (encre.dataset.couleur || '#000').toLowerCase()))]
  const filtres = encres.map((encre, i) => {
    const id = `encre-${i + 1}`
    const [x, y] = (encre.dataset.decalage || '0 0').split(/[\s,]+/).map(Number)
    encre.style.filter = `url(#${id})`
    if ((x || y) && !plaque) encre.style.transform = `translate(${x}px, ${y || 0}px)`
    if (plaque && couleurs[plaque - 1] !== (encre.dataset.couleur || '#000').toLowerCase()) encre.style.display = 'none'
    return filtre(id, encre, i)
  })
  if (plaque) document.querySelectorAll('.feuille').forEach((feuille) => feuille.style.setProperty('--papier', '#fff'))
  document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${filtres.join('')}</svg>`)
})()
