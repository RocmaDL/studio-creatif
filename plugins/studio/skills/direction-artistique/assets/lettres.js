/* L’atelier de lettres. Le vrai texte reste dans la page : il se lit à voix haute, se cherche et se mesure.

   <h1 class="lettres" data-effet="coulure" data-force=".6" data-graine="3">Fermé</h1>
   <script src="lettres.js"></script>      (avant presse.js si la page l’utilise)

   data-effet    un ou plusieurs, dans l’ordre : « variable », decoupe, coulure, vapeur, degrade, fluide, fonte,
                 echo, etirement, pochoir, usure, trame, pixels, ondes. Exemple : "variable coulure"
   data-force    de 0 à 1 (.5 au départ)
   data-graine   un nombre : change le hasard, garde le même dessin d’un rendu à l’autre
   data-nombre   bandes de la découpe, copies de l’écho, points ou pixels par hauteur de lettre, vagues
   data-angle    inclinaison de la découpe, du dégradé ou de l’écho, en degrés
   data-vers     deuxième couleur du dégradé (transparent au départ)
   data-motif    pixels : carre ou croix (point de croix)
   data-ou       étirement : hauteur de la ligne étirée, de 0 (haut) à 1 (bas)

   « variable » fait varier un axe d’une lettre à l’autre, avec une police variable :
   data-axe      wght au départ (wdth, slnt, opsz ou un axe propre à la police)
   data-de, data-a   les deux valeurs extrêmes ; data-forme : montee, descente, vague, creux, bosse, hasard */
(async function () {
  await document.fonts.ready
  // Une police du web ne se charge que si un texte s’en sert : on attend celles des titres.
  const titres = [...document.querySelectorAll('.lettres')]
  await Promise.all(titres.map((t) => { const s = getComputedStyle(t); return document.fonts.load(`${s.fontWeight} 40px ${s.fontFamily}`, t.textContent).catch(() => 0) }))

  const hasard = (graine) => { let g = (graine * 7919 + 17) % 2147483647; return () => (g = (g * 16807) % 2147483647) / 2147483647 }
  /** Un bruit doux entre -1 et 1. */
  function bruit(graine) {
    const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + graine * 74.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1 }
    const doux = (t) => t * t * (3 - 2 * t)
    return (x, y) => {
      const i = Math.floor(x), j = Math.floor(y), u = doux(x - i), v = doux(y - j)
      return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v
    }
  }
  const toile = (l, h) => { const t = document.createElement('canvas'); t.width = l; t.height = h; return t }
  const lire = (t) => t.getContext('2d').getImageData(0, 0, t.width, t.height)
  const alpha = (t) => { const { data } = lire(t), a = new Float32Array(data.length / 4); for (let i = 0; i < a.length; i++) a[i] = data[i * 4 + 3] / 255; return a }
  /** Une forme noire à partir de ses transparences. */
  function forme(a, l, h) {
    const t = toile(l, h), c = t.getContext('2d'), im = c.createImageData(l, h)
    for (let i = 0; i < a.length; i++) im.data[i * 4 + 3] = Math.max(0, Math.min(1, a[i])) * 255
    c.putImageData(im, 0, 0)
    return t
  }
  /** Flou en trois passes, sans « ctx.filter », absent de certains navigateurs. */
  function flou(a, l, h, rayon) {
    const r = Math.max(1, Math.round(rayon / 1.7)), n = 2 * r + 1
    let p = a
    for (let k = 0; k < 3; k++) for (const [long, large, pas, saut] of [[l, h, 1, l], [h, l, l, 1]]) {
      const q = new Float32Array(p.length)
      for (let j = 0; j < large; j++) {
        let s = 0
        for (let i = -r; i <= r; i++) s += p[j * saut + Math.max(0, Math.min(long - 1, i)) * pas]
        for (let i = 0; i < long; i++) {
          q[j * saut + i * pas] = s / n
          s += p[j * saut + Math.min(long - 1, i + r + 1) * pas] - p[j * saut + Math.max(0, i - r) * pas]
        }
      }
      p = q
    }
    return p
  }
  const seuil = (a, s = 0.5, net = 9) => a.map((v) => (v - s) * net + 0.5)
  /** Chaque point va chercher sa valeur ailleurs. */
  function deplacer(a, l, h, ou) {
    const q = new Float32Array(a.length)
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
      const [u, v] = ou(x, y), i = Math.floor(u), j = Math.floor(v)
      if (i < 0 || j < 0 || i >= l - 1 || j >= h - 1) continue
      const fx = u - i, fy = v - j, k = j * l + i
      q[y * l + x] = (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + l] * (1 - fx) + a[k + l + 1] * fx) * fy
    }
    return q
  }

  const EFFETS = {
    // Des bandes coupées aux ciseaux, qui ont glissé.
    decoupe(t, { em, force, nombre = 5, angle = -8, de, haut, bas }) {
      const r = toile(t.width, t.height), c = r.getContext('2d'), a = (angle * Math.PI) / 180, L = t.width + t.height
      const h = (bas - haut) / nombre
      for (let i = -3; i < nombre + 3; i++) {
        c.save()
        c.translate(t.width / 2, haut); c.rotate(a)
        c.beginPath(); c.rect(-L, i * h + em * 0.008, 2 * L, h - em * 0.016); c.clip()
        const d = (i % 2 ? 1 : -1) * em * force * (0.05 + 0.13 * de())
        c.translate(d, 0); c.rotate(-a); c.translate(-t.width / 2, -haut)
        c.drawImage(t, 0, 0); c.restore()
      }
      return r
    },
    // La peinture coule du bas des lettres.
    coulure(t, { em, force, de, signes }) {
      const l = t.width, h = t.height, a = alpha(t), c = t.getContext('2d')
      c.fillStyle = '#000'
      for (const s of signes) {
        const combien = 1 + Math.floor(de() * 2.4)
        for (let k = 0; k < combien; k++) {
          const large = em * (0.022 + 0.03 * de()), x = Math.round(s.x + s.l * (0.14 + 0.72 * de()))
          let y = Math.min(h - 1, Math.round(s.base + em * 0.25))
          while (y > s.haut && a[y * l + x] < 0.5) y--
          // Rien ne coule dans l’œil d’une lettre : on part du pied, ou pas du tout.
          if (y < s.base - em * 0.1) continue
          const long = em * force * (0.15 + 1.1 * de() * de()), bout = large * (1.15 + 0.35 * de())
          c.beginPath(); c.moveTo(x - large * 2.4, y - em * 0.02)
          c.quadraticCurveTo(x - large, y, x - large * 0.8, y + long * 0.35)
          c.lineTo(x - large * 0.72, y + long); c.lineTo(x + large * 0.72, y + long)
          c.lineTo(x + large * 0.8, y + long * 0.35); c.quadraticCurveTo(x + large, y, x + large * 2.4, y - em * 0.02); c.fill()
          c.beginPath(); c.ellipse(x, y + long, bout, bout * 1.35, 0, 0, 7); c.fill()
        }
      }
      return forme(seuil(flou(alpha(t), l, h, em * 0.012)), l, h)
    },
    // Le haut des lettres s’étire, ondule et se dissipe.
    vapeur(t, { em, force, graine, haut, bas }) {
      const l = t.width, h = t.height, n = bruit(graine), milieu = haut + (bas - haut) * 0.62, monte = 1 + force * 1.5
      const a = alpha(t), doux = flou(a, l, h, em * 0.035)
      const q = (source) => deplacer(source, l, h, (x, y) => {
        const d = Math.max(0, milieu - y), u = d / em
        const onde = (n(x / em * 1.3, y / em * 1.6) + 0.5 * n(x / em * 3.1 + 9, y / em * 2.7)) * em * 0.3 * force * u
        return [x + onde, milieu - d / monte + Math.max(0, y - milieu)]
      })
      const net = q(a), trouble = q(doux)
      for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
        const u = Math.min(1, Math.max(0, (milieu - y) / (em * 0.5 * monte))), k = y * l + x
        const voile = 1 - u * (0.55 + 0.45 * (0.5 + 0.5 * n(x / em * 2.3 + 40, y / em * 1.8)))
        net[k] = (net[k] * (1 - u) + trouble[k] * u) * voile
      }
      return forme(net, l, h)
    },
    // D’une couleur à l’autre, avec un grain qui évite le dégradé lisse des modèles tout prêts.
    degrade(t, { force, angle = 90, vers, de, teinte, haut, bas }) {
      const r = toile(t.width, t.height), c = r.getContext('2d'), a = (angle * Math.PI) / 180
      const L = (Math.abs(Math.cos(a)) * t.width + Math.abs(Math.sin(a)) * (bas - haut)) / 2, x = t.width / 2, y = (haut + bas) / 2
      const g = c.createLinearGradient(x - Math.cos(a) * L, y - Math.sin(a) * L, x + Math.cos(a) * L, y + Math.sin(a) * L)
      c.fillStyle = teinte; c.fillRect(0, 0, 1, 1)
      const p = c.getImageData(0, 0, 1, 1).data
      g.addColorStop(0, teinte); g.addColorStop(1, vers || `rgba(${p[0]},${p[1]},${p[2]},0)`)
      c.clearRect(0, 0, 1, 1); c.fillStyle = g; c.fillRect(0, 0, t.width, t.height)
      const im = c.getImageData(0, 0, t.width, t.height), source = alpha(t)
      const dose = 90 * force
      for (let i = 0; i < source.length; i++) {
        const b = (de() - 0.5) * dose
        if (vers) for (let k = 0; k < 3; k++) im.data[i * 4 + k] += b
        else im.data[i * 4 + 3] = Math.max(0, Math.min(255, im.data[i * 4 + 3] + (im.data[i * 4 + 3] < 250 ? b * 1.6 : 0)))
        im.data[i * 4 + 3] *= source[i]
      }
      c.putImageData(im, 0, 0)
      r.garder = true
      return r
    },
    // Des lettres liquides.
    fluide(t, { em, force, graine }) {
      const l = t.width, h = t.height, n = bruit(graine), m = bruit(graine + 5), f = 1.7 / em, A = em * 0.2 * force
      const a = deplacer(alpha(t), l, h, (x, y) => [x + n(x * f, y * f) * A + n(x * f * 2.6, y * f * 2.6) * A * 0.35, y + m(x * f, y * f) * A * 1.25])
      return forme(seuil(flou(a, l, h, em * 0.016)), l, h)
    },
    // Les lettres fondent et se rejoignent, comme du mercure.
    fonte(t, { em, force }) {
      return forme(seuil(flou(alpha(t), t.width, t.height, em * (0.03 + 0.07 * force)), 0.44, 45), t.width, t.height)
    },
    // Le mot se répète derrière lui.
    echo(t, { em, force, nombre = 5, angle = 60 }) {
      const r = toile(t.width, t.height), c = r.getContext('2d'), a = (angle * Math.PI) / 180, pas = em * (0.03 + 0.07 * force)
      const gros = forme(seuil(flou(alpha(t), t.width, t.height, em * 0.014), 0.12, 7), t.width, t.height)
      for (let k = nombre; k >= 0; k--) {
        const [x, y] = [Math.cos(a) * pas * k, Math.sin(a) * pas * k]
        c.globalCompositeOperation = 'destination-out'; c.drawImage(gros, x, y)
        c.globalCompositeOperation = 'source-over'; c.drawImage(t, x, y)
      }
      return r
    },
    // Une seule ligne de la lettre, étirée comme du caramel.
    etirement(t, { em, force, ou = 0.5, haut, bas }) {
      const r = toile(t.width, t.height), c = r.getContext('2d'), y = Math.round(haut + (bas - haut) * ou), long = Math.round(em * force)
      const [sur, sous] = [Math.round(long * ou), long - Math.round(long * ou)]
      // Une seule ligne agrandie : sans lissage, sinon ses voisines s’y mêlent.
      c.imageSmoothingEnabled = false
      c.drawImage(t, 0, 0, t.width, y, 0, -sur, t.width, y)
      c.drawImage(t, 0, y, t.width, 1, 0, y - sur, t.width, long + 1)
      c.drawImage(t, 0, y, t.width, t.height - y, 0, y + sous, t.width, t.height - y)
      return r
    },
    // Les ponts du pochoir tiennent les contreformes.
    pochoir(t, { em, force, signes }) {
      const c = t.getContext('2d')
      c.globalCompositeOperation = 'destination-out'
      for (const s of signes) c.fillRect(s.x + s.l * 0.5 - em * (0.02 + 0.03 * force), s.haut - em, em * (0.04 + 0.06 * force), em * 3)
      c.globalCompositeOperation = 'source-over'
      return t
    },
    // L’encre a manqué, la rouille a mordu.
    usure(t, { em, force, graine }) {
      const l = t.width, n = bruit(graine), a = alpha(t), s = 0.75 - force * 0.8
      for (let i = 0; i < a.length; i++) {
        const x = (i % l) / em, y = Math.floor(i / l) / em
        const v = 0.45 * n(x * 5, y * 5) + 0.35 * n(x * 17 + 3, y * 17) + 0.35 * n(x * 46, y * 46 + 7)
        a[i] *= Math.max(0, Math.min(1, (s - v) * 12 + 0.5))
      }
      return forme(a, l, t.height)
    },
    // Des points qui maigrissent vers le bas.
    trame(t, { em, force, nombre = 26, haut, bas }) {
      const r = toile(t.width, t.height), c = r.getContext('2d'), pas = em / nombre, a = alpha(t)
      for (let j = 0, y = pas / 2; y < t.height; y += pas * 0.866, j++) for (let x = j % 2 ? pas : pas / 2; x < t.width; x += pas) {
        if (a[Math.floor(y) * t.width + Math.floor(x)] < 0.5) continue
        const u = Math.min(1, Math.max(0, (y - haut) / (bas - haut)))
        c.beginPath(); c.arc(x, y, pas * (0.62 - 0.5 * force * u), 0, 7); c.fill()
      }
      return r
    },
    // Tout tombe sur une grille : écran, mosaïque, point de croix.
    pixels(t, { em, nombre = 18, motif = 'carre' }) {
      const r = toile(t.width, t.height), c = r.getContext('2d'), pas = em / nombre, petit = toile(Math.ceil(t.width / pas), Math.ceil(t.height / pas))
      const p = petit.getContext('2d')
      p.imageSmoothingQuality = 'high'; p.drawImage(t, 0, 0, t.width / pas, t.height / pas)
      const a = alpha(petit)
      c.lineWidth = pas * 0.34; c.lineCap = 'square'; c.beginPath()
      for (let j = 0; j < petit.height; j++) for (let i = 0; i < petit.width; i++) {
        if (a[j * petit.width + i] < 0.5) continue
        const [x, y, m] = [i * pas, j * pas, pas * 0.2]
        if (motif === 'croix') { c.moveTo(x + m, y + m); c.lineTo(x + pas - m, y + pas - m); c.moveTo(x + pas - m, y + m); c.lineTo(x + m, y + pas - m) }
        else c.rect(x + pas * 0.04, y + pas * 0.04, pas * 0.92, pas * 0.92)
      }
      motif === 'croix' ? c.stroke() : c.fill()
      return r
    },
    // Un reflet dans l’eau.
    ondes(t, { em, force, nombre = 4, haut, bas }) {
      const k = (nombre * Math.PI * 2) / (bas - haut)
      return forme(deplacer(alpha(t), t.width, t.height, (x, y) => [x + Math.sin((y - haut) * k) * em * 0.11 * force, y]), t.width, t.height)
    },
  }

  const FORMES = {
    montee: (u) => u, descente: (u) => 1 - u, vague: (u) => 0.5 - 0.5 * Math.cos(u * Math.PI * 4),
    creux: (u) => Math.abs(2 * u - 1), bosse: (u) => 1 - Math.abs(2 * u - 1),
  }

  /** Une balise par lettre ; le mot entier reste lu d’un trait par les lecteurs d’écran. */
  function varier(titre) {
    const { axe = 'wght', de: bas = 200, a: haut = 800, forme: dessin = 'montee', graine = 1 } = titre.dataset
    const texte = titre.textContent, de = hasard(Number(graine)), marche = document.createTreeWalker(titre, 4), noeuds = []
    while (marche.nextNode()) noeuds.push(marche.currentNode)
    const total = noeuds.reduce((s, n) => s + n.data.length, 0)
    let i = 0
    for (const n of noeuds) {
      const groupe = document.createElement('span')
      for (const signe of n.data) {
        const u = total > 1 ? i++ / (total - 1) : 0, v = dessin === 'hasard' ? de() : (FORMES[dessin] || FORMES.montee)(u)
        const valeur = Number(bas) + (Number(haut) - Number(bas)) * v, s = document.createElement('span')
        s.textContent = signe
        if (axe === 'wght') s.style.fontWeight = Math.round(valeur)
        else s.style.fontVariationSettings = `"${axe}" ${valeur.toFixed(1)}`
        groupe.append(s)
      }
      n.replaceWith(groupe)
    }
    titre.setAttribute('aria-label', texte.trim().replace(/\s+/g, ' '))
    if (!/^H[1-6]$/.test(titre.tagName) && !titre.hasAttribute('role')) titre.setAttribute('role', 'text')
  }

  function dessiner(titre) {
    const noms = (titre.dataset.effet || '').split(/[\s,]+/).filter(Boolean)
    if (noms.includes('variable')) varier(titre)
    const suite = noms.filter((n) => n !== 'variable')
    for (const n of suite) if (!EFFETS[n]) throw new Error(`Effet inconnu : ${n}`)
    if (!suite.length) return
    const style = getComputedStyle(titre), taille = parseFloat(style.fontSize), S = Math.max(2, devicePixelRatio), marge = taille * 1.35
    const cadre = titre.getBoundingClientRect(), teinte = style.color
    let t = toile(Math.ceil((cadre.width + 2 * marge) * S), Math.ceil((cadre.height + 2 * marge) * S))
    const c = t.getContext('2d', { willReadFrequently: true }), signes = []
    const marche = document.createTreeWalker(titre, 4)
    while (marche.nextNode()) {
      const n = marche.currentNode, s = getComputedStyle(n.parentElement), capitales = s.textTransform === 'uppercase'
      c.font = `${s.fontStyle} ${s.fontWeight} ${parseFloat(s.fontSize) * S}px ${s.fontFamily}`
      for (let i = 0; i < n.data.length; i++) {
        if (!n.data[i].trim()) continue
        const plage = document.createRange()
        plage.setStart(n, i); plage.setEnd(n, i + 1)
        const b = plage.getClientRects()[0]
        if (!b) continue
        const signe = capitales ? n.data[i].toUpperCase() : n.data[i], m = c.measureText(signe)
        const x = (b.left - cadre.left + marge) * S, base = (b.top - cadre.top + marge) * S + m.fontBoundingBoxAscent
        c.fillText(signe, x, base)
        signes.push({ x, l: b.width * S, base, haut: base - m.actualBoundingBoxAscent, bas: base + m.actualBoundingBoxDescent })
      }
    }
    const { force = 0.5, graine = 1, nombre, angle, vers, motif, ou } = titre.dataset, chiffre = (v) => (v === undefined ? undefined : Number(v))
    const outils = {
      em: taille * S, force: Number(force), graine: Number(graine), de: hasard(Number(graine)), nombre: chiffre(nombre), angle: chiffre(angle),
      ou: chiffre(ou), vers, motif, teinte, signes, haut: Math.min(...signes.map((s) => s.haut)), bas: Math.max(...signes.map((s) => s.bas)),
    }
    for (const n of suite) t = EFFETS[n](t, outils)
    if (!t.garder) {
      const k = t.getContext('2d')
      k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = teinte; k.fillRect(0, 0, t.width, t.height)
    }
    if (style.position === 'static') titre.style.position = 'relative'
    titre.style.webkitTextFillColor = 'transparent'
    t.setAttribute('aria-hidden', 'true')
    t.style.cssText = `position:absolute;left:${-marge}px;top:${-marge}px;width:${t.width / S}px;height:${t.height / S}px;max-width:none;pointer-events:none`
    titre.append(t)
  }

  for (const titre of titres) dessiner(titre)
  document.documentElement.dataset.lettres = 'pret'
})()
