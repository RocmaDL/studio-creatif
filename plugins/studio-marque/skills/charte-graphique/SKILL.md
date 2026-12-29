---
name: charte-graphique
description: À utiliser pour écrire, compléter ou contrôler une charte graphique ou un guide de marque, et pour préparer le dossier final de logos, couleurs et polices remis au client.
---

# Charte graphique et livraison

Résultat attendu : un guide que le client ouvre vraiment, et un dossier où chacun trouve le bon fichier en dix secondes.

## 1. Choisir la taille utile

| Client | Guide |
|---|---|
| Artisan, indépendant | **Une page recto verso** : logo, couleurs, polices, trois exemples, trois erreurs |
| Petite entreprise | **8 à 12 pages** |
| Équipe, plusieurs prestataires | Guide complet, avec modèles et règles pour les cas difficiles |

Demande où elle veut le mettre en page : InDesign (tu fournis textes, tableaux et visuels), Figma (skill `figma`), ou un PDF que tu composes. Un guide déjà existant sert de modèle.

## 2. Le contenu, dans cet ordre

1. **L’idée**, en trois phrases, tirée de la plateforme de marque.
2. **Le logo** : versions, zone de protection mesurée avec un élément du logo, taille minimale en millimètres **et** en pixels, fonds autorisés.
3. **Les couleurs** : nom, web, RVB, CMJN lu avec le profil d’impression, Pantone si choisi, proportions d’emploi, paires lisibles.
4. **Les typographies** : usages, tailles, police de secours, où obtenir la licence.
5. **La mise en page** : grille, marges, un exemple annoté.
6. **Les images** : ce que l’on montre, comment, et trois contre-exemples.
7. **La voix** : trois traits, une phrase avant et après.
8. **Les applications** : les supports réels du client.
9. **Les erreurs**, montrées. Celles qu’il risque vraiment de faire.
10. **Qui contacter**, version et date.

Écris chaque règle avec sa raison. « 20 mm minimum : en dessous, la baseline devient illisible » se respecte mieux que « 20 mm minimum ».

Pour les couleurs, le script du skill `identite-visuelle` fournit le tableau web et RVB, les paires lisibles et le nuancier Adobe.

## 3. Le dossier livré

```text
Marque_identite_2026-01/
  LISEZ-MOI.txt               quel fichier pour quel usage
  01_Logo/
    principal/  symbole/  une-couleur/  negatif/
      ecran/       svg, png transparent (500, 1000, 2000 px)
      impression/  pdf ou eps en CMJN
  02_Couleurs/  palette.ase, couleurs.pdf
  03_Polices/   liens et licences (pas les fichiers, sauf licence qui le permet)
  04_Modeles/   en-tête, signature mail, post
  05_Guide/     guide-de-marque.pdf
  06_Sources/   ai, indd assemblé, svg (si le contrat le prévoit)
```

Noms de fichiers : `marque_logo-principal_couleur_ecran.svg`. Sans accent, sans espace, sans « final ».

## 4. Contrôler avant la remise

- [ ] Chaque fichier s’ouvre, aux dimensions et couleurs annoncées
- [ ] SVG et PDF : textes vectorisés, aucun lien vers une image absente
- [ ] Le symbole reste net à 16 pixels
- [ ] Les valeurs du guide sont celles des fichiers
- [ ] Les licences des polices et des photos couvrent le client, pas seulement elle
- [ ] La cession de droits est écrite : support, durée, territoire (skill `client`)

## 5. La remise

Écris le mail d’accompagnement en huit lignes : ce que contient le dossier, par quoi commencer, ce qu’il ne faut pas modifier, qui appeler. Propose un rendez-vous de contrôle trois mois plus tard, sur les supports réellement produits.
