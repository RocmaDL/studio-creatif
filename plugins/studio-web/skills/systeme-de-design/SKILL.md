---
name: systeme-de-design
description: À utiliser pour créer, ranger ou documenter un système de design, une bibliothèque de composants, un kit d’interface, des variables Figma, ou harmoniser des écrans incohérents.
---

# Système de design

Résultat attendu : le plus petit ensemble de règles et de composants qui rend les prochains écrans plus rapides et cohérents.

## 1. Inventorier avant d’inventer

Relève ce qui existe dans les écrans ou le fichier Figma : couleurs, tailles de texte, espacements, arrondis, ombres, boutons, champs. Compte les variantes. « 14 gris, 9 tailles de texte, 6 boutons » convainc mieux qu’un discours.

## 2. Poser les fondations

| Élément | Règle de départ |
|---|---|
| Couleurs | Une échelle par teinte, puis des rôles : fond, texte, bordure, action, succès, erreur |
| Texte | Six styles au plus, nommés par usage (titre de page, texte courant, légende) |
| Espacement | Multiples de 4 ou de 8, et rien d’autre |
| Forme | Deux arrondis, deux ombres |
| Grille | Marges et colonnes pour téléphone, tablette, ordinateur |

Nomme par **rôle**, pas par apparence : `fond-action` survit à un changement de couleur, `bleu-500` non. Chaque paire texte et fond respecte 4,5 pour 1 (script du skill `audit-ux`).

## 3. Les composants utiles d’abord

Commence par ceux qui reviennent le plus : bouton, champ, carte, menu, message. Pour chacun :

1. **À quoi il sert**, et quand prendre autre chose.
2. **Ses variantes**, réduites au nécessaire.
3. **Ses états** : repos, survol, pressé, sélection au clavier, désactivé, chargement, erreur.
4. **Son contenu** : longueur de texte, cas extrême, ton.
5. **Son accessibilité** : contraste, taille de la zone, nom lu à voix haute.

Un composant utilisé une seule fois n’en est pas un.

## 4. Le ranger dans Figma

Avec le connecteur Figma et le skill `figma` : variables pour les fondations, styles de texte, composants à propriétés, mise en page automatique, page de démonstration. Travaille sur une **copie** ou une branche du fichier, jamais directement sur la bibliothèque publiée.

Les réglages des variables et des composants évoluent souvent : vérifie l’aide de Figma avant de commencer.

## 5. Le faire vivre

- Une page « Quoi de neuf », datée.
- Une règle d’entrée : un besoin rencontré trois fois devient un composant.
- Un contrôle par trimestre : les écrans récents utilisent-ils le système ? Les écarts signalent souvent un manque, pas une faute.

## Ce que je rends

L’inventaire chiffré, les fondations, les cinq premiers composants avec leurs états, un écran réel recomposé avec eux, et la liste de ce qui reste.
