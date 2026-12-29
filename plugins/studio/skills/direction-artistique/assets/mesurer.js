/* Les mesures. apercu.sh ouvre cette page de contrôle, avec la création dans un cadre et son image déjà rendue.
   Taille, contraste, marges et tournures de chaque texte. Seuils expliqués dans le skill « lisible ». */
async function mesurer({ image, largeur, hauteur, usage }) {
  const cadre = document.querySelector('iframe')
  const doc = cadre.contentDocument
  if (doc.fonts) await doc.fonts.ready
  await new Promise((fin) => setTimeout(fin, 300))
  const mm = Number(usage) ? Number(usage) / largeur : 0
  const pt = (px) => (px * mm) / 0.3528
  const nombre = (n, d = 1) => n.toFixed(d).replace('.', ',')
  const corriger = [], regarder = [], mesures = []

  const photo = new Image()
  // « decode() » attend un rafraîchissement d’écran qui n’arrive pas dans un navigateur sans fenêtre.
  await new Promise((fin, echec) => { photo.onload = fin; photo.onerror = echec; photo.src = image })
  const toile = Object.assign(document.createElement('canvas'), { width: photo.width, height: photo.height })
  const c = toile.getContext('2d', { willReadFrequently: true })
  c.drawImage(photo, 0, 0)
  const ech = photo.width / largeur

  const lum = (rvb) => rvb.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
  const hex = (rvb) => '#' + rvb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')

  /** Les couleurs d’une zone, de la plus présente à la moins présente. */
  function couleurs(x, y, l, h, saut = 1) {
    const x0 = Math.max(0, Math.floor(x * ech)), y0 = Math.max(0, Math.floor(y * ech))
    const x1 = Math.min(photo.width, Math.ceil((x + l) * ech)), y1 = Math.min(photo.height, Math.ceil((y + h) * ech))
    if (x1 - x0 < 1 || y1 - y0 < 1) return []
    const { data } = c.getImageData(x0, y0, x1 - x0, y1 - y0)
    const tas = new Map()
    let total = 0
    for (let i = 0; i < data.length; i += 4 * saut) {
      const cle = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4)
      const t = tas.get(cle) || [0, 0, 0, 0]
      t[0]++; t[1] += data[i]; t[2] += data[i + 1]; t[3] += data[i + 2]
      tas.set(cle, t); total++
    }
    return [...tas.values()].map(([n, r, v, b]) => ({ part: n / total, rvb: [r / n, v / n, b / n] })).sort((a, b) => b.part - a.part)
  }

  // Un texte par élément, avec sa vraie boîte et sa vraie taille.
  const textes = new Map()
  const marche = doc.createTreeWalker(doc.documentElement, 4)
  while (marche.nextNode()) {
    const noeud = marche.currentNode, el = noeud.parentElement
    if (!noeud.data.trim() || !el || el.closest('script,style,title,desc,defs,clipPath,mask,symbol,noscript,template')) continue
    const style = cadre.contentWindow.getComputedStyle(el)
    if (style.visibility === 'hidden' || style.opacity === '0') continue
    const plage = doc.createRange()
    plage.selectNodeContents(noeud)
    const boites = [...plage.getClientRects()].filter((b) => b.width > 1 && b.height > 1)
    if (!boites.length) continue
    const svg = el.ownerSVGElement && el.getScreenCTM && el.getScreenCTM()
    const facteur = svg ? Math.hypot(svg.c, svg.d) : el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1
    const t = textes.get(el) || { el, style, dit: '', boites: [], taille: parseFloat(style.fontSize) * facteur }
    t.dit += noeud.data.replace(/\s+/g, ' '); t.boites.push(...boites)
    textes.set(el, t)
  }

  for (const t of textes.values()) {
    const { style, taille, boites } = t
    t.dit = t.dit.trim()
    const g = Math.min(...boites.map((b) => b.left)), d = Math.max(...boites.map((b) => b.right))
    // La boîte d’une ligne est plus haute que ses lettres : on retire un cinquième en haut et en bas.
    const h = Math.min(...boites.map((b) => b.top + b.height * 0.2)), b = Math.max(...boites.map((b) => b.bottom - b.height * 0.2))
    Object.assign(t, { g, d, h, b })
    const nom = `« ${t.dit.length > 42 ? t.dit.slice(0, 40) + '…' : t.dit} »`
    t.nom = nom
    const gras = Number(style.fontWeight) >= 700
    const teintes = couleurs(g, h, d - g, b - h)
    const fond = teintes[0]
    let ratio = 0
    for (const plancher of [0.04, 0.01]) {
      for (const une of teintes.slice(1)) if (une.part >= plancher) ratio = Math.max(ratio, contraste(fond.rvb, une.rvb))
      if (ratio) break
    }
    const enPx = mm ? pt(taille) / 0.75 : taille
    const seuil = enPx >= 24 || (gras && enPx >= 18.5) ? 3 : 4.5
    if (ratio && ratio < seuil) corriger.push(`Contraste ${nombre(ratio)} pour 1, il faut ${nombre(seuil)} : ${nom}`)
    if (fond && fond.part < 0.3) regarder.push(`Fond irrégulier sous le texte, le contraste mesuré est peu sûr : ${nom}`)

    const dite = mm ? `${nombre(pt(taille))} pt` : `${nombre(taille, 0)} px`
    if (mm) {
      const mini = Number(usage) >= 250 ? 10 : 7
      if (pt(taille) < mini) corriger.push(`Texte de ${dite}, ${mini} pt au moins sur ce format : ${nom}`)
      else if (t.dit.length > 120 && pt(taille) < 14) regarder.push(`Texte long en ${dite}, le FALC conseille 14 pt : ${nom}`)
      const marge = Math.min(g, h, largeur - d, hauteur - b) * mm
      if (marge < 3) corriger.push(`À ${nombre(Math.max(0, marge))} mm de la coupe, 3 mm au moins : ${nom}`)
      else if (marge < 5) regarder.push(`À ${nombre(marge)} mm de la coupe, 5 mm sont plus sûrs : ${nom}`)
    } else {
      const mini = usage === 'reseau' ? largeur / 30 : 12
      if (taille < mini) corriger.push(`Texte de ${dite}, ${nombre(mini, 0)} px au moins : ${nom}`)
      else if (usage === 'ecran' && t.dit.length > 120 && taille < 16) regarder.push(`Texte long en ${dite}, 16 px se lisent mieux : ${nom}`)
      const horsHaut = usage === 'reseau' && (h < -1 || b > hauteur + 1)
      if (g < -1 || d > largeur + 1 || horsHaut) corriger.push(`Texte coupé par le bord : ${nom}`)
      else if (usage === 'reseau' && Math.min(g, h, largeur - d, hauteur - b) < largeur * 0.04) regarder.push(`Très près du bord : ${nom}`)
    }
    const mots = t.dit.split(' ').length
    const lignes = new Set(boites.map((x) => Math.round(x.top))).size
    if (mots >= 6 && (style.textTransform === 'uppercase' || (t.dit === t.dit.toUpperCase() && /[A-ZÀ-Þ]{4}/.test(t.dit)))) regarder.push(`Phrase entière en capitales : ${nom}`)
    if (mots >= 6 && style.fontStyle === 'italic') regarder.push(`Phrase entière en italique : ${nom}`)
    if (lignes > 1 && style.textAlign === 'justify') regarder.push(`Texte justifié, espaces inégaux : ${nom}`)
    if (lignes > 3 && style.textAlign === 'center') regarder.push(`Plus de trois lignes centrées : ${nom}`)
    if (lignes > 2 && t.dit.length > 120 && parseFloat(style.lineHeight) / parseFloat(style.fontSize) < 1.3) regarder.push(`Interligne serré pour un texte long : ${nom}`)
    if (lignes > 1 && t.dit.length / lignes > 85) regarder.push(`Lignes de plus de 85 signes : ${nom}`)
    for (const phrase of t.dit.split(/[.!?…]+\s/)) {
      const n = phrase.split(/\s+/).filter((mot) => /[\wà-ÿ]/i.test(mot)).length
      if (n > 20) regarder.push(`Phrase de ${n} mots, une idée par phrase : « ${phrase.slice(0, 40)}… »`)
    }
    mesures.push(`${dite.padStart(9)}  ${ratio ? `${nombre(ratio)} pour 1`.padStart(12) : '   non mesuré'}  ${nom}`)
  }

  const liste = [...textes.values()]
  for (let i = 0; i < liste.length; i++) for (let j = i + 1; j < liste.length; j++) {
    const [p, q] = [liste[i], liste[j]]
    if (p.el.contains(q.el) || q.el.contains(p.el)) continue
    const l = Math.min(p.d, q.d) - Math.max(p.g, q.g), h = Math.min(p.b, q.b) - Math.max(p.h, q.h)
    const petite = Math.min((p.d - p.g) * (p.b - p.h), (q.d - q.g) * (q.b - q.h))
    if (l > 0 && h > 0 && l * h > petite * 0.15) corriger.push(`Deux textes se recouvrent : ${p.nom} et ${q.nom}`)
  }

  if (mm) {
    const vives = couleurs(0, 0, largeur, hauteur, 7).filter(({ part, rvb }) => {
      const [grand, petit] = [Math.max(...rvb), Math.min(...rvb)]
      return part > 0.05 && grand > 170 && (grand - petit) / grand > 0.62
    })
    if (vives.length) regarder.push(`Couleurs vives, souvent plus ternes en CMJN : ${vives.map((v) => hex(v.rvb)).join(', ')}. Ton direct, ou épreuve avant tirage`)
  } else if (usage === 'ecran' && doc.contentType === 'text/html') {
    if (!doc.documentElement.lang) corriger.push('La langue de la page manque : <html lang="fr">')
    if (!doc.title.trim()) corriger.push('La page n’a pas de titre : <title>')
    if (!doc.querySelector('h1')) regarder.push('Aucun titre principal : <h1>')
    const muettes = [...doc.images].filter((i) => !i.hasAttribute('alt')).length
    if (muettes) corriger.push(`${muettes} image(s) sans texte de remplacement : alt="…", ou alt="" si elle décore`)
  }

  const bloc = (titre, lignes) => `${titre}\n${lignes.length ? [...new Set(lignes)].map((l) => `- ${l}`).join('\n') : '- rien'}\n`
  const suite = mm ? `Fond perdu de 3 mm : ${Math.ceil(3 / mm)} pixels, à donner après l’échelle et la plaque.\n` : ''
  return `${bloc('À CORRIGER', corriger)}\n${bloc('À REGARDER', regarder)}\nTEXTES MESURÉS\n${mesures.join('\n') || 'aucun'}\n\n${suite}Non mesurés : les lettres dessinées en formes, le texte dans une photo, le sens. Ouvre l’image.\n`
}
