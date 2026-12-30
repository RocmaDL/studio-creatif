---
name: mac
description: "À utiliser pour préparer ou soulager son Mac : installer des outils gratuits sans compte, renommer, trier, convertir ou alléger des fichiers, créer un raccourci ou une tâche planifiée."
---

# Le Mac au service du studio

Résultat attendu : une corvée de fichiers réglée sans rien perdre, ou un outil installé qui sert vraiment.

**Règle des fichiers** : agis sans demander, mais garde toujours un moyen de revenir en arrière, et donne-le à la fin. Pour jeter, passe par la Corbeille, et c’est elle qui la vide.

## 1. Sans rien installer

macOS sait déjà faire beaucoup :

| Elle veut | Commande |
|---|---|
| Convertir ou réduire des images | `sips -s format jpeg -Z 2000 image.heic --out sortie/` |
| Connaître les dimensions et le profil | `sips -g pixelWidth -g pixelHeight -g profile image.tif` |
| Voir un aperçu d’un AI, PSD ou PDF | `qlmanage -t -s 1200 -o apercus fichier.ai` |
| Retrouver un fichier par son contenu | `mdfind -onlyin ~/Clients "mot cherché"` |
| Transformer un DOCX en texte | `textutil -convert txt brief.docx` |
| Mettre à la Corbeille (macOS 14 et suivants) | `trash fichier` |
| Détourer une photo à la main | Finder : clic droit, **Actions rapides**, **Supprimer l’arrière-plan** |

## 2. Renommer un dossier

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/renommer.sh" --dossier "Photos" --modele "levain_produit_{n}"
```

Le script montre l’avant et l’après. Relis cette liste : si elle est juste, relance avec `--appliquer`, puis dis comment annuler. Il refuse d’écraser un fichier et garde un journal : `--annuler` rend les anciens noms. `{n}` numérote, `{nom}` nettoie l’ancien nom, `{date}` met la date du fichier.

## 3. Ranger

1. Regarde le dossier, compte les fichiers par type et par âge.
2. Choisis une arborescence à partir de ses vrais projets : `Client/2026-01_projet/` avec `1_brief`, `2_recherche`, `3_creation`, `4_livraison`.
3. Écris l’ancienne et la nouvelle place de chaque fichier dans `rangement.csv`, puis déplace. Ce qui est douteux va dans `À trier`.
4. Une maquette InDesign ou Illustrator se déplace avec son dossier d’images liées : séparées, elles perdent leurs liens.
5. Montre le résultat et propose de tout remettre en place d’un mot.

## 4. Installer des outils gratuits, sans compte

Ils rendent Claude plus capable. Installe ceux dont la tâche a besoin, sans demander, et dis ensuite à quoi ils servent :

| Lot | Ce que cela permet | Fichier |
|---|---|---|
| **Essentiel** | Contrôler un PDF avant l’imprimeur, traiter des images par lots, alléger des fichiers, piloter un navigateur, lancer de petits scripts Node et Python | [Brewfile.essentiel](references/Brewfile.essentiel) |
| **Vidéo et documents** | Couper, convertir, sous-titrer, faire un GIF, lire le texte d’un scan | [Brewfile.video-documents](references/Brewfile.video-documents) |
| **Applications** | Agrandir une photo, alléger des images à la souris, dessiner un schéma | [Brewfile.applications](references/Brewfile.applications) |

**D’abord Homebrew**, si `brew` manque. C’est elle qui l’installe : ouvrir l’application **Terminal**, coller la ligne affichée sur [brew.sh/fr](https://brew.sh/fr/), taper son mot de passe Mac, puis suivre les deux lignes données à la fin. Les outils d’Apple s’installent en même temps.

Ensuite :

```bash
brew bundle --file="${CLAUDE_SKILL_DIR}/references/Brewfile.essentiel"
```

Compte quelques minutes et vérifie la place libre avant. Contrôle le résultat avec `brew bundle check`, puis fais une démonstration sur un de ses fichiers.

**Profils d’impression** : PSO Coated v3 et PSO Uncoated v3 se téléchargent gratuitement sur [eci.org](https://www.eci.org/). Ils se rangent dans `~/Library/ColorSync/Profiles` : dans le Finder, **Aller > Aller au dossier**. Redémarre ensuite le logiciel Adobe.

## 5. Automatiser un geste

| Fréquence | Solution |
|---|---|
| Plusieurs fois par jour | **Raccourcis**, l’application d’Apple : tu décris les étapes, elle les assemble, tu l’exécutes avec `shortcuts run "Nom"` |
| Dès qu’un fichier arrive dans un dossier | **Action de dossier**, avec Automator |
| Chaque semaine, avec de la réflexion | **Tâche planifiée** de Claude |

Une tâche planifiée **locale** voit ses fichiers, mais le Mac doit être allumé et Claude ouvert. Une tâche **en ligne** tourne sans le Mac, avec ses connecteurs seulement. Commence toujours par l’exécuter une fois devant elle.

## 6. Prudence

- Une commande avec `sudo`, un réglage de sécurité, un fichier `.command` reçu : explique et laisse-la décider.
- Installe depuis Homebrew ou l’App Store. Un autre site demande une vérification avec `studio:trouver-un-skill`.
- Place insuffisante ? Montre les dossiers les plus lourds (`du -sh`). Ne supprime rien de toi-même.
