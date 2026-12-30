---
name: adobe
description: "À utiliser pour Photoshop, Illustrator, InDesign, Premiere, After Effects, Lightroom, Acrobat, Firefly ou Express : retouche, lot de fichiers, gabarit, publipostage, script, action, connecteur Adobe."
---

# Travailler avec Adobe

Résultat attendu : le geste répétitif est fait, les fichiers restent modifiables dans son logiciel, les originaux n’ont pas bougé.

## 1. Choisir le chemin

| Situation | Chemin |
|---|---|
| Quelques images ou PDF : détourer, étendre, vectoriser, recadrer, décliner, mettre en page un modèle | **Connecteur Adobe**, en ligne |
| Beaucoup de fichiers PSD, AI ou INDD sur son Mac, avec calques et styles | **Script local**, exécuté dans son logiciel |
| Un geste qu’elle refera seule chaque semaine | **Action** ou **fusion de données**, que tu l’aides à créer |
| Un geste à comprendre | Explication pas à pas, vérifiée dans l’aide de sa version |

Le connecteur ne pilote pas les logiciels installés : il travaille en ligne, sur des copies. Avant d’y envoyer le fichier d’un client, demande son accord.

## 2. Le connecteur « Adobe for creativity »

Il se branche par le bouton **+** de la conversation, puis **Connecteurs**. Il fonctionne dans l’application Claude, pas dans `claude` lancé depuis le Terminal ([Adobe](https://github.com/adobe/skills#mcp-servers-and-the-clients-they-work-with), décembre 2026). Appelle toujours `adobe_mandatory_init` en premier, une fois par conversation.

| Elle veut | Outil ou skill Adobe |
|---|---|
| Retoucher une série | `adobe-batch-edit-photos` |
| Détourer des produits | `adobe-product-photo-cutout` |
| Agrandir le décor d’une image | `adobe-expand-image` |
| Transformer un croquis en vecteur | `image_vectorize`, puis nettoyage des points dans Illustrator |
| Décliner pour les réseaux | `adobe-create-social-variations` |
| Produire un document par ligne d’un tableau | `adobe-create-pdfs-from-data` |
| Récupérer un vieux PDF dans InDesign | `convert_pdf_to_indd` |
| Trouver une police | `adobe-fonts` |
| Composer une planche d’ambiance | `adobe-firefly-boards` |

Les skills `adobe-…` viennent du plugin officiel `adobe-for-creativity`. Sans lui, les outils du connecteur suffisent.

**Demande avant** de partager un lien, d’inviter quelqu’un, de télécharger une image Adobe Stock ou de lancer une création qui consomme des crédits : cela sort du dossier, ou entame ce qu’elle a payé.

## 3. Le script local

1. Écris ce que le script fera, sur combien de fichiers, et où ira le résultat, puis continue.
2. Écris-le dans `scripts-adobe/`, à partir du modèle de [references/scripts.md](references/scripts.md) : il ouvre, travaille, enregistre **ailleurs**, ferme sans enregistrer l’original.
3. Essaie-le sur **un** fichier, contrôle le résultat, puis lance la série.

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/lancer-adobe.sh" illustrator scripts-adobe/exporter.jsx
```

La première fois, macOS demande si Claude peut contrôler le logiciel : elle répond **Autoriser**. Ajoute `--montrer` pour voir l’instruction sans l’exécuter.

Ce lanceur n’a pas encore été essayé avec toutes les versions d’Adobe. S’il échoue, fais-lui ouvrir le script à la main : dans Photoshop et Illustrator, menu **Fichier**, puis **Scripts** ; dans InDesign, panneau **Scripts**.

## 4. Les outils qu’elle a déjà

- **Photoshop** : le processeur d’images (Fichier > Scripts) convertit et redimensionne un dossier sans rien programmer. Le traitement par lots (Fichier > Automatisation) applique une action à un dossier. Fais-lui choisir une destination **Dossier** : « Enregistrer et fermer » écrase les originaux.
- **InDesign** : la fusion de données (Fenêtre > Utilitaires > Fusion des données) remplit un gabarit à partir d’un fichier CSV. Tu prépares le tableau, les noms de colonnes et les images liées. L’assemblage (Fichier > Assemblage) réunit document, liens et polices.
- **Illustrator** : l’export pour les écrans produit toutes les tailles d’un logo en une fois.

Les noms de menus changent selon la version. Demande une capture en cas de doute.

## 5. Contrôler

Ouvre le résultat et regarde-le : dimensions, transparence, couleurs, textes, nombre de fichiers attendu. Pour l’impression, skill `impression`. Note dans `lecons.md` ce qui a dû être corrigé à la main.
