---
name: lettrage
description: À utiliser pour jouer avec les lettres d’un titre, d’un logo ou d’une affiche (police variable, découpe, coulure, vapeur, dégradé, fluide, pochoir, pixels) ou quand la typo est plate.
---

# Faire jouer les lettres

Résultat attendu : un titre dont la forme dit déjà le sujet, et que l’on lit encore à 200 pixels de large.

## 1. Partir du sujet

L’effet raconte **ce qui arrive à la chose dont on parle**. Une boulangerie qui sort le pain : vapeur. Un déstockage : découpe. Une piscine : ondes. Un effet choisi parce qu’il est joli se retrouve chez le concurrent.

Écris une phrase avant de toucher au fichier : « Les lettres … parce que … ». Sans fin convaincante, garde une belle police et sa graisse.

## 2. Choisir la police d’abord

La même police partout est un réflexe. Pour trois directions, prends trois polices de familles éloignées, chacune liée au sujet, et une police claire pour les informations. Vérifie la licence.

**Une police variable** change de forme le long d’un axe, réglable au cran près. Quelques-unes, gratuites sur Google Fonts, axes relevés le 29/12/2026 :

| Police | Ce qui bouge |
|---|---|
| Anybody | largeur de 50 à 150, graisse de 100 à 900 |
| Science Gothic | largeur de 50 à 200, graisse, contraste (`CTRS`) |
| Roboto Flex | largeur de 25 à 151, graisse de 100 à 1000, hauteur des lettres (`YTLC`) |
| Bricolage Grotesque | graisse de 200 à 800, largeur de 75 à 100 |
| Fraunces | douceur des angles (`SOFT`), fantaisie (`WONK`), graisse |
| Shantell Sans | rebond (`BNCE`), irrégularité (`INFM`) |
| Climate Crisis | fonte de la banquise, par année (`YEAR`, de 1979 à 2050) |
| Kablammo | formes qui se transforment (`MORF`, de 0 à 60) |
| Handjet | forme des points (`ELSH`, de 0 à 16) |
| Tilt Neon, Tilt Prism | rotation en volume (`XROT`, `YROT`) |

L’adresse de Google Fonts doit citer les axes voulus, sinon la police arrive figée : `family=Anybody:wdth,wght@50..150,100..900`. Les axes se rangent par ordre alphabétique, minuscules d’abord.

## 3. Appliquer

Copie [lettres.js](../direction-artistique/assets/lettres.js) à côté de la page. Le vrai texte reste dessous : il se cherche, se lit à voix haute et se corrige.

```html
<h1 class="lettres" data-effet="variable coulure" data-axe="wdth" data-de="60" data-a="150"
    data-forme="vague" data-force=".6" data-graine="3">Plein été</h1>
<script src="lettres.js"></script>
```

| `data-effet` | Ce que l’on voit | Pour parler de |
|---|---|---|
| `variable` | les lettres maigrissent, grossissent, s’élargissent | croissance, rythme, voix, souffle |
| `decoupe` | des bandes coupées qui ont glissé | prix, rupture, montage, papier |
| `coulure` | la matière coule du pied des lettres | peinture, chaleur, miel, encre |
| `vapeur` | le haut se dissipe | cuisson, bain, café, disparition |
| `degrade` | d’une couleur à l’autre, avec du grain | heure du jour, maturité, température |
| `fluide` | des lettres liquides | eau, musique, ivresse |
| `fonte` | les angles s’arrondissent, les lettres se rejoignent | métal, chocolat, tendresse |
| `echo` | le mot se répète derrière lui | son, foule, vitesse |
| `etirement` | une ligne de la lettre s’allonge | élasticité, attente, hauteur |
| `pochoir` | des ponts traversent les lettres | chantier, transport, atelier |
| `usure` | l’encre manque par endroits | temps, affiche ancienne, mur |
| `trame` | des points qui s’amenuisent | presse, sérigraphie |
| `pixels` | une grille ; `data-motif="croix"` pour la broderie | jeu, mosaïque, couture |
| `ondes` | un reflet dans l’eau | mer, chaleur, vibration |

Deux effets au plus, le second au service du premier. `data-force` va de 0 à 1 et `data-graine` change le hasard. Les autres réglages sont expliqués en tête du fichier. **Un effet hors de cette liste** (tissé, plié, givré, gonflé) s’invente : dessine-le en SVG, ou photographie le vrai mot découpé, plié ou mouillé. Le vrai geste gagne presque toujours.

## 4. Garder le mot lisible

1. Ouvre l’image, puis regarde-la à 200 pixels de large. Le mot se lit du premier coup, sinon baisse `data-force`.
2. L’effet reste sur le titre. Les dates, les prix et les adresses restent nets.
3. Un mot dégradé ou vaporeux garde son contraste **à l’endroit le plus pâle** de ce qui doit se lire. Lance le contrôle du skill `lisible`.
4. Si le mot est difficile, répète l’information en clair juste à côté.

Un dégradé violet et bleu, un néon ou un verre dépoli posés sans raison font « modèle tout prêt ».

## 5. Livrer

- **Impression** : charge `lettres.js` avant `presse.js`, dessine en noir, et la presse pose l’encre. Les lettres deviennent une image : sors-la à 300 ppp à taille réelle. `vapeur` et `degrade` demandent une trame ou la quadri.
- **Logo** : l’effet sert d’esquisse. Redessine-le en vecteur dans Illustrator, et vérifie qu’il tient à 16 pixels.
- **Site** : seulement le titre principal, et sans animation pour qui l’a refusée (`prefers-reduced-motion`).
