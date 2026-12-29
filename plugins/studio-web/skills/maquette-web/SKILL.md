---
name: maquette-web
description: À utiliser pour concevoir ou refondre une page web, un site vitrine, une page d’accueil, une page de vente ou un écran d’application, en maquette pour un client ou un développeur.
---

# Maquette web

Résultat attendu : une maquette réelle, avec de vrais textes, vue sur téléphone et sur ordinateur, que le client peut valider et qu’un développeur peut construire.

## 1. Le contenu avant la forme

Écris d’abord, sans dessiner :

1. **L’action attendue** du visiteur. Une seule par page : appeler, réserver, acheter, demander un devis.
2. **Ses questions**, dans l’ordre où il se les pose. Chacune devient une section, ou disparaît.
3. **Les vrais textes** (skill `redaction`). Un titre factice cache toujours un problème de message.
4. **Les preuves** : photos du lieu, travaux, avis réels, prix. S’il en manque, laisse un emplacement marqué « à fournir par le client ». N’invente ni chiffre, ni avis, ni logo de client.

## 2. Observer

Ouvre dans le navigateur (skill `navigateur`) deux ou trois sites comparables et un site d’un tout autre domaine. Regarde-les vraiment, en grand et en largeur de téléphone. Note ce qui aide à agir, puis cherche ce que personne ne fait dans ce secteur.

## 3. Trois directions, une recommandation

Cherche-les avec le skill `studio:direction-artistique`. Pour un écran, la question de départ est : qu’est-ce que la personne vient savoir ou faire ici ? La page prend la forme de la réponse. Les trois directions diffèrent par la **structure**, pas seulement par le style. Dessine seulement leur premier écran, en largeur de téléphone ; la page entière vient après son choix.

Évite les réflexes des sites générés : grand titre centré suivi de trois cartes, petite étiquette au-dessus de chaque titre, dégradé violet, fond crème, tout en cartes arrondies, pictogrammes pour remplir, mots comme « solutions sur mesure ».

## 4. Construire

| Ce qu’elle veut | Comment |
|---|---|
| Une maquette modifiable dans Figma | Skill `figma` et connecteur Figma |
| Une page qui se parcourt, à montrer tout de suite | Un fichier HTML autonome dans `maquettes/`, ouvert dans le navigateur de l’application |
| Explorer vite plusieurs idées | [Stitch](https://stitch.google.com), de Google, puis reprise dans Figma |

Le code reste ton affaire : montre-lui des images et un lien à ouvrir, jamais du code.

Commence par la version téléphone (375 px), puis tablette (768 px) et ordinateur (1440 px). Prévois les états oubliés : menu ouvert, survol, message d’erreur, liste vide, envoi réussi, texte deux fois plus long.

## 5. Contrôler à l’écran

1. Fabrique la planche des écrans à 375, 768 et 1440 pixels, avec le mode `ecrans` d’`apercu.sh` (skill `studio:direction-artistique`), et **regarde-la** : débordement, texte coupé, alignements, vides inutiles, et ce qui reste affiché quand on descend.
2. Navigue au clavier. Chaque lien et bouton montre où l’on se trouve.
3. Passe le skill `audit-ux` sur la page, puis l’agent `studio:critique-visuelle` sur les captures.
4. Demande-lui de dire en cinq secondes ce que propose la page. Si elle hésite, le titre est à revoir.

## 6. Remettre

La maquette, les captures, la liste des textes et images à fournir, et une fiche pour le développeur : couleurs, tailles, espacements, comportements, états, points d’accessibilité. Avec Figma, le développeur lit directement le fichier.
