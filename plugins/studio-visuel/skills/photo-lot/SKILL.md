---
name: photo-lot
description: À utiliser quand elle a plusieurs photos à détourer, recadrer, redimensionner, convertir, alléger ou renommer (produits, portraits, e-commerce, HEIC), surtout gratuitement et sur son Mac.
---

# Traiter un lot de photos

Résultat attendu : toutes les photos au même format dans un **nouveau** dossier, les originaux intacts, et la liste de celles à reprendre à la main.

## 1. Se mettre d’accord sur trois photos

Regarde le dossier (nombre, formats, dimensions), puis traite **trois photos d’essai** : la plus simple, la plus difficile (cheveux, verre, blanc sur blanc) et la plus petite. Montre-les avant de lancer le reste.

Pose **une** question : sur quel site iront-elles ? Sa règle (dimensions, fond, poids, nommage), tu la cherches toi-même. N’attends pas la réponse pour l’essai : 2000 × 2000 pixels, fond blanc, marge de 6 %.

## 2. Détourer : du plus simple au plus puissant

| Situation | Solution |
|---|---|
| Sans rien installer | **Finder** : sélectionner les photos, Contrôle-clic, **Actions rapides > Plus > Supprimer l’arrière-plan**. Une copie PNG est créée. Si l’option manque : **Personnaliser** dans le même menu ([Apple](https://support.apple.com/fr-fr/guide/mac-help/mchl97ff9142/mac)) |
| Pour que tu le fasses à sa place | Le script ci-dessous, avec le même moteur, sans envoi sur internet |
| Bords difficiles, retouche ensuite | Photoshop, ou le connecteur Adobe (skill `adobe-product-photo-cutout`) |

Le script demande macOS 14 et les outils en ligne de commande d’Apple. Vérifie d’abord leur présence, sans rien déclencher :

```bash
xcode-select -p
```

Si un chemin s’affiche :

```bash
swift "${CLAUDE_SKILL_DIR}/scripts/detourer.swift" export/detourees photos/*.jpg
```

Sinon, passe par le Finder : inutile d’installer des outils de développement pour cela.

## 3. Mettre au même format

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/lot.sh" --dossier export/detourees --taille 2000x2000 --fond blanc --marge 6 --nom produit
```

Le script centre, ajoute la marge et le fond, convertit en couleurs web, retire les données cachées (dont la position GPS), et n’agrandit jamais. Options : `--format jpg|png|webp`, `--qualite 85`, `--fond transparent`, `--sortie dossier`. Il demande ImageMagick (skill `mac`).

Sans ImageMagick, macOS sait déjà redimensionner et convertir :

```bash
mkdir -p export/web && sips -Z 2000 -s format jpeg --out export/web photos/*.heic
```

## 4. Contrôler

1. Assemble une planche de toutes les photos et regarde-la : même taille apparente, même lumière, même fond.
2. Zoome sur les bords des détourages : anses, cheveux, ombres mangées, halo clair.
3. Compare le nombre de fichiers reçus et rendus.
4. Liste celles à reprendre à la main, avec la raison.

## À savoir

- Une ombre légère sous un produit détouré évite l’effet « collé ».
- Un outil de détourage gratuit n’est pas toujours libre pour un usage commercial : `rembg` emploie par défaut un modèle réservé aux usages non commerciaux. Imposer alors `-m birefnet-general` ou `-m isnet-general-use`.
- Des portraits sont des données personnelles : traite-les sur le Mac, pas sur un site inconnu.
