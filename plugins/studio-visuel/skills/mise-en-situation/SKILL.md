---
name: mise-en-situation
description: "À utiliser pour montrer un visuel en situation : mockup, maquette d’affiche, enseigne, vitrine, emballage, carte, t-shirt, écran, photo de présentation pour un client ou un portfolio."
---

# Mise en situation

Résultat attendu : le client voit son projet dans sa vraie vie, sans croire que l’objet est déjà fabriqué.

## 1. Choisir le décor

Dans l’ordre :

1. **Une photo du lieu réel**, prise de face ou de trois quarts : sa vitrine, son comptoir, son sac. Rien ne convainc mieux.
2. Une photo libre de droits pour un usage commercial, avec une surface vide. Note l’auteur et la licence.
3. Un décor créé par IA, avec une surface unie et sans texte (skill `image-ia`).

**Sans photo du lieu, n’attends pas** : montre une première pose dans un décor du point 2 ou 3, puis demande cette photo pour la version définitive. C’est la seule question.

Évite les décors que l’on voit partout : bureau en marbre, plante floue, téléphone qui flotte.

## 2. Choisir la méthode

| Situation | Méthode |
|---|---|
| Voir vite, sur une surface **plane** (affiche, enseigne, écran, boîte) | Script ci-dessous |
| Un modèle Photoshop avec un **objet dynamique** | Remplacer son contenu, à la main ou par script (skill `adobe`, commande `placedLayerReplaceContents`) |
| Une surface courbe (tasse, bouteille, tissu) | Photoshop, ou la fonction Maquette d’Illustrator |
| Plusieurs visuels dans le même décor | Le même script ou le même modèle, répété |

## 3. Poser un visuel sur une photo

1. Ouvre la photo et repère les quatre coins de la surface, en pixels : haut gauche, haut droit, bas droit, bas gauche.
2. Vérifie-les sur une image, et corrige jusqu’à ce que le cadre suive les bords :

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/poser.sh" --photo rue.jpg --coins "812,340 1490,402 1476,1310 798,1222" --reperes
```

3. Pose le visuel :

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/poser.sh" --photo rue.jpg --visuel affiche.png --coins "812,340 1490,402 1476,1310 798,1222"
```

La perspective et les ombres de la photo s’appliquent au visuel. `--ombres 40` les adoucit. Le script ne sait pas passer **derrière** un objet : si une plante, une main ou un bout de ruban adhésif cache la surface, termine dans Photoshop.

## 4. Regarder

Ouvre l’image et vérifie : les bords collent à la surface, le texte est net, la lumière est la même partout, l’échelle est crédible. Une affiche A2 ne fait pas deux mètres de haut.

## 5. Présenter

- Deux ou trois situations suffisent : une vue d’ensemble, une vue de près, un usage par une personne.
- Donne à chaque image une légende qui dit ce qu’elle prouve : « Le nom se lit depuis le trottoir d’en face. »
- Écris **« simulation »** dans la légende. Dans un portfolio, distingue ce qui a été produit de ce qui est proposé.
