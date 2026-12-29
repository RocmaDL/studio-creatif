<img src="icon.png" width="96" alt="">

# Studio Visuel

Six skills pour le travail d’image, avec des scripts qui lisent ou copient les fichiers sans jamais modifier les originaux.

| Skill | Pour quoi faire |
|---|---|
| `infographie` | Des chiffres vérifiés, une idée, un SVG modifiable |
| `visuel-social` | Créer, décliner et contrôler les visuels des réseaux |
| `impression` | Contrôler un PDF avant l’imprimeur : fond perdu, polices, images, couleurs, encrage |
| `image-ia` | Créer une image avec Gemini, compris dans l’abonnement Google AI Pro, trier les résultats, connaître ses droits |
| `photo-lot` | Détourer, recadrer et convertir une série de photos |
| `mise-en-situation` | Poser un visuel dans une vraie photo, avec sa perspective et ses ombres |

Avant de dessiner, ces skills passent par `direction-artistique`, du plugin **Studio** : une idée, une composition et une matière propres au client. **Studio** s’installe tout seul avec celui-ci.

Les scripts utilisent des outils gratuits et sans compte : `poppler`, `ghostscript` et `imagemagick`. Le skill `mac` du plugin **Studio Outils** les installe en une commande. Sans eux, chaque skill indique une solution déjà présente sur le Mac ou dans Adobe. Seule la création d’images par IA demande une connexion, celle de son compte Google.

## Installer

Dans l’application Claude : bouton **+** à côté du message, **Plugins**, **Add marketplace**, `RocmaDL/studio-creatif`, puis **Add plugin** et `studio-visuel`. Dans le Terminal :

```
/plugin install studio-visuel --marketplace RocmaDL/studio-creatif
```

Ce plugin fait partie de [Studio Créatif](https://github.com/RocmaDL/studio-creatif).
