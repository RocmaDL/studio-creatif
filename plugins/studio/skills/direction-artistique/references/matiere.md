# Images, procédés, police, couleur

## D’où vient l’image

Prends la première source qui convient à l’idée.

1. **Les photos du client**, même ratées. Un recadrage serré, un seul détail, une trame, et une photo de téléphone devient forte.
2. **Ce qu’elle fabrique en dix minutes.** C’est ce qui se distingue le plus d’une image d’IA. Donne-lui la consigne exacte : l’objet, le geste, la lumière, le cadrage, la taille.
   - Poser l’objet sur la vitre d’un scanner, capot ouvert, à 600 ppp : aucune perspective, une netteté étrange.
   - Photographier d’aplomb, près d’une fenêtre, sans flash.
   - Frotter une matière au crayon à travers une feuille. Tamponner. Découper. Photocopier en agrandissant trois fois.
   - Écrire ou dessiner avec l’outil du métier : craie de chantier, seringue à pâtisserie, fil, ruban de masquage. La main du client vaut mieux que la sienne : demande la phrase exacte, écrite en grand sur une feuille blanche.
3. **Une archive libre.** Regarde la notice de chaque image avant de l’utiliser.

   | Où | Ce qui est permis |
   |---|---|
   | [Public Domain Image Archive](https://pdimagearchive.org) | plus de 10 000 images choisies, réutilisables pour tout usage, commerce compris |
   | [Paris Musées](https://www.parismuseescollections.paris.fr) | images marquées CC0 : libres, commerce compris |
   | [Rijksmuseum](https://www.rijksmuseum.nl/en/collection) | œuvres du domaine public en CC0, compte demandé pour télécharger |
   | [Smithsonian Open Access](https://www.si.edu/openaccess) | images marquées CC0, dont le musée du design Cooper Hewitt |
   | [Wikimedia Commons](https://commons.wikimedia.org) | licence indiquée fichier par fichier |
   | [Gallica](https://gallica.bnf.fr) | **très bien pour chercher, payant pour livrer** : toute prestation facturée ou tout support promotionnel demande l’accord de la BnF et une redevance |

4. **Un dessin en une encre.** Voir ci-dessous.
5. **Une image d’IA** (skill `image-ia`), pour une matière ou un objet seul, sans décor ni texte. Elle sert de matière première : coupe-la, trame-la, découpe des lettres dedans. Livrée telle quelle, elle se reconnaît.

## Dessiner un objet

| Tu réussis | Tu rates : prends une photo, un scan ou une archive |
|---|---|
| lettres coupées, étirées, empilées | mains, visages, corps |
| grandes formes simples, silhouettes d’objets connus | animaux, plantes réalistes |
| motifs : tissus, carreaux, grilles, trames, hachures | nourriture réaliste |
| plans, coupes, schémas, vues de dessus | faux croquis, fausse écriture à la main, faux ruban, faux papier déchiré |
| poudres, grains, gouttes, foules de petites choses | drapés, reflets compliqués |
| superpositions d’encres, découpes, pliages | objets en perspective détaillée |

Un objet dessiné ressort ainsi :

1. **Sa silhouette, juste.** Regarde d’abord deux ou trois vraies photos, ouvertes dans le navigateur sans les télécharger : proportions, courbes, défauts. Sans photo, dis en montrant que la forme est à vérifier. En noir plein, on le reconnaît déjà.
2. **Une seule encre**, qui n’est pas sa couleur.
3. **Des détails laissés en blanc** dans la forme, ou des gris que la presse change en points ou en lignes.

Trois tons de sa propre couleur, un reflet et une ombre donnent une image de banque d’images.

## La presse

[presse.js](../assets/presse.js) imprime une page comme une vraie machine. Chaque encre est une couche que tu dessines en noir et en gris : le noir devient de l’encre pleine, les gris deviennent des points, des lignes ou du grain, le blanc laisse voir le papier. Copie le fichier à côté de ta page :

```html
<div class="feuille" style="width:594px; height:840px; --papier:#fff">
  <div class="encre" data-couleur="[encre 1]"> fonds et grandes formes </div>
  <div class="encre" data-couleur="[encre 2]" data-trame="points" data-pas="6">
    <img src="photo.jpg" style="position:absolute; left:80px; top:260px; width:520px; filter:brightness(1.4)">
  </div>
  <div class="encre" data-couleur="[encre 3]" data-decalage="1.5 -1"> textes </div>
</div>
<script src="presse.js"></script>
```

- Chaque couche couvre toute la feuille ; place son contenu en `position:absolute`, en HTML ou en SVG.
- Deux encres qui se croisent en donnent une troisième. Sers-t’en : c’est une couleur gratuite.
- L’encre se mélange aussi au papier : un violet sur un papier orange sort brun, presque noir. Pour garder la teinte exacte sur un fond de couleur, et toujours pour une encre claire sur un papier foncé, ajoute `data-opaque` à la couche.
- Un texte blanc dans une forme noire est une réserve : il laisse voir le papier, ou l’encre déjà posée dessous.
- Les petits textes vont dans une couche à part, de la même couleur, sans trame ni usure. Deux couches de même couleur restent une seule encre.

| Procédé | Ce qu’il impose | Réglages |
|---|---|---|
| Risographie | deux encres, la troisième naît du mélange, pas de grand aplat plein | `data-trame="grain"`, puis `data-decalage="1.5 -1"` sur la deuxième |
| Sérigraphie | deux à quatre aplats francs, le mélange visible là où ils se croisent | aucun ; une photo passe en `points`, avec un grand `data-pas` |
| Journal, offset ancien | une photo faite de points | `data-trame="points" data-pas="5"` |
| Gravure, billet | l’ombre est faite de traits | `data-trame="lignes" data-pas="4" data-angle="35"` |
| Tampon, linogravure | une encre, traits épais, aucun gris | `data-trame="seuil" data-bord="1.5" data-usure=".3"` |
| Photocopie | noir et blanc, les ombres bouchent | `data-trame="seuil"` |
| Papier découpé | formes sans contour, coupées aux ciseaux, angles francs | aucun |
| Pochoir | lettres en plusieurs morceaux, avec des ponts | `data-bord=".8"` |
| Broderie, tissage | tout tombe sur une grille, marches d’escalier | aucun ; dessine la grille |
| Plan, panneau, signalétique | traits réguliers, codes stricts | aucun : un procédé propre reste propre |

Prends un seul procédé et accepte ses limites : ce sont elles qui donnent du caractère. Il a une raison dans le projet. Regarde dans `idees.md` ceux qui ont déjà servi, et change.

### Pour l’imprimeur

Pour un exemplaire ou quelques dizaines, une impression numérique suffit : donne le visuel complet avec son fond perdu. La risographie et la sérigraphie demandent en plus une plaque par encre.

Reprends la commande `apercu.sh` de l’étape 6 et ajoute deux nombres après l’échelle : le numéro d’une encre, qui sort seule et en noir, puis le fond perdu en pixels. Avec `0` à la place du numéro, toutes les encres sortent ensemble.

Exemple : `affiche.html plaque-2.png 594 840 8.35 2 5` donne la deuxième encre d’une A2 à 300 points par pouce, avec 3,5 mm de fond perdu. Le skill `impression` explique la suite.

## La police

1. Cherche-la dans le monde du sujet : enseigne, plaque, tampon, étiquette, billet, cadran, panneau d’affichage, vieux catalogue.
2. Compose **les vrais titres** des trois directions, chacun dans trois à cinq polices candidates, sur une seule planche. Ouvre-la. Choisis à l’œil, puis écris la raison.
3. Vérifie accents, apostrophe, chiffres et signe euro. Si une autre police s’affiche à la place, écris aussi un mot avec elle dans la page : une police qui ne sert que dans un `<symbol>` ou un `<defs>` ne se charge pas.

Où chercher : Adobe Fonts si elle a Adobe (skill `adobe-fonts` avec le connecteur), [Google Fonts](https://fonts.google.com), [Collletttivo](https://www.collletttivo.it), [The League of Moveable Type](https://www.theleagueofmoveabletype.com), [Uncut](https://uncut.wtf), [Velvetyne](https://velvetyne.fr).

Polices que les IA sortent par réflexe, à ne prendre qu’avec une raison écrite : Inter, Roboto, Poppins, Montserrat, DM Sans, Outfit, Space Grotesk, Space Mono, IBM Plex, Syne, Bebas Neue, Anton, Playfair Display, Cormorant, Fraunces, Instrument Serif, Lora.

Une seule famille suffit presque toujours. La deuxième a un travail précis, ou elle s’en va.

## La couleur

1. Prends-la **à un endroit précis** du sujet, de préférence celui que personne ne cite : la caisse en plastique, la doublure, l’envers de l’étiquette, la lumière de l’atelier à six heures.
2. Décide les parts avant les teintes. Une couleur couvre la feuille, une deuxième travaille, une troisième surprend.
3. Regarde en gris : si deux zones se confondent, change leur clarté.
4. Contrôle la lisibilité des textes (skill `identite-visuelle`).
