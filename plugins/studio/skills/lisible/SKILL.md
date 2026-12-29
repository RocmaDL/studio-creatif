---
name: lisible
description: À utiliser pour tout visuel, texte, page ou imprimé avant de le rendre, et dès qu’on parle de lisibilité, de contraste, de taille de texte, d’accessibilité, de RGAA, de FALC ou de marges.
---

# Lisible par tout le monde

Résultat attendu : un travail que l’on voit, que l’on lit et que l’on comprend du premier coup, sans rien perdre de son caractère.

Ces repères **s’inspirent** du RGAA (l’accessibilité des sites publics), du FALC (facile à lire et à comprendre) et des usages de l’imprimerie. Ils servent partout : une affiche, un post, un mail, une page. L’audace porte sur l’idée, la forme et le titre. Les informations restent faciles à lire. Une correction garde l’idée, l’image et la composition : elle grossit la date, elle ne remplace pas le dessin par un titre.

## 1. Mesurer

Pour tout fichier SVG ou HTML, après l’aperçu en image :

```bash
bash "${CLAUDE_SKILL_DIR}/../direction-artistique/scripts/apercu.sh" affiche.html mesures.txt 594 840 297
```

Largeur et hauteur de la page en pixels, puis l’usage : la **largeur réelle en millimètres** pour un imprimé (297 pour un A3), `reseau` pour un post, `ecran` pour une page. Le contrôle donne la taille, le contraste et la marge de chaque texte.

- **À corriger** : corrige tout, puis relance. Une exception se justifie par une raison écrite, comme un mot décoratif répété ailleurs en clair.
- **À regarder** : ouvre l’image et tranche.
- Il ne voit pas les lettres dessinées en formes, ni le texte dans une photo. Contrôle-les à l’œil, à 200 pixels de large et en noir et blanc.

Pour un PDF reçu ou exporté, prends le skill `impression`.

## 2. Voir

| Repère | Pourquoi |
|---|---|
| Contraste de 4,5 pour 1 ; 3 pour 1 à partir de 24 px, ou de 18,5 px en gras | RGAA, critère 3.2 |
| 3 pour 1 pour un pictogramme, un bouton ou un trait qui porte une information | RGAA, critère 3.3 |
| La couleur n’est jamais seule à dire quelque chose : ajoute un mot, une forme ou un motif | RGAA, critère 3.1 |
| Un fond uni sous le texte, jamais une image chargée | FALC |
| 14 points pour un texte suivi destiné à tous ; 7 points au moins pour la plus petite mention d’un imprimé tenu en main, 10 sur une affiche | FALC pour le premier, usage du studio pour les autres |
| Sur une affiche, 1 cm de capitale par mètre de distance | `composition.md`, skill `direction-artistique` |
| Texte aligné à gauche, jamais justifié ni coupé par un tiret, lignes aérées | FALC |
| Ni phrase entière en capitales, ni phrase entière en italique | FALC |

Une police à caractère sert le titre. Les dates, les prix, les adresses et les consignes prennent une police claire.

## 3. Comprendre

- Une idée par phrase, des phrases courtes et actives, à la forme positive.
- Des mots connus. Un mot difficile s’explique là où il apparaît, un sigle s’écrit en entier.
- Le même mot pour la même chose, du début à la fin.
- L’essentiel d’abord : quoi, pour qui, quand, où, que faire.
- Les nombres en chiffres, les dates en entier : « mardi 17 août 2027 ».
- Une liste à puces dès trois éléments. Une image à côté du texte qu’elle explique.
- **Un titre peut jouer sur les mots** si la ligne suivante dit la même chose sans jeu de mots.

## 4. À l’écran

- La langue et le titre de la page, un titre principal, des titres dans l’ordre.
- Un texte de remplacement pour chaque image qui informe, `alt=""` pour celle qui décore.
- Rien ne se perd à 200 % d’agrandissement, ni au clavier. Le point actif se voit.
- Un mouvement de plus de 5 secondes s’arrête à la demande. Jamais plus de 3 éclairs par seconde. Respecte `prefers-reduced-motion`.
- Un post ou une image de mail répète son message dans la légende ou le corps.

## 5. À l’impression

Prévois ces points **dès la première esquisse** ; les sources sont dans `reperes.md` du skill `impression`.

- **Coupe** : 3 mm de fond perdu, et aucun texte à moins de 3 mm du bord, 5 mm de préférence. Une brochure perd aussi de la place dans la reliure.
- **Couleurs** : du CMJN ou des tons directs. Un bleu, un vert ou un orange éclatants à l’écran s’éteignent sur le papier : préviens-la, propose un ton direct ou une épreuve.
- **Noir** : texte en noir seul ; noir riche pour les grands aplats seulement. Encrage total sous 300 %.
- **Finesse** : images à 300 ppp à taille réelle. Pas de petit texte en blanc dans une photo ou un aplat de plusieurs encres : le moindre décalage le bouche.
- **Pli, perforation, agrafe** : rien d’important dessous.
- La fiche de l’imprimeur a toujours le dernier mot.

## 6. Ce que l’on peut dire

Écris « inspiré des principes du RGAA et du FALC ». N’écris jamais « conforme au RGAA » : cela demande un audit complet. Un document FALC se fait **avec** des personnes handicapées intellectuelles, qui le relisent : sans elles, ni la mention, ni le logo.

Sources, lues le 29/12/2026 : [critères du RGAA 4.1.2](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/), [règles européennes du FALC, Unapei](https://www.unapei.org/publication/linformation-pour-tous-regles-europeennes-pour-une-information-facile-a-lire-et-a-comprendre/).
