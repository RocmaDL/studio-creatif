<img src="icon.png" width="96" alt="">

# Studio

Le noyau du Studio Créatif. Il change la façon dont Claude travaille avec une personne qui crée : il reformule une idée floue, cherche avant de répondre, relit avant de livrer et retient ce qu’on lui apprend.

## Treize skills

| Skill | Pour quoi faire |
|---|---|
| `demarrer` | Première séance : profil, mémoire, outils à brancher, état du Mac |
| `brief` | Reformuler une demande floue, chercher, proposer trois pistes, poser une seule question |
| `direction-artistique` | Trouver une idée, une composition et une matière propres au client, en trois directions montrées en images |
| `lettrage` | Faire jouer les lettres d’un titre : police variable, découpe, coulure, vapeur, dégradé, fluide, pochoir… |
| `inspiration` | Chercher des références sur Dribbble, Behance, Are.na ou Pinterest, en imaginer avec Gemini, les réunir sur une planche |
| `ameliorer-prompt` | Écrire ou corriger un prompt pour une image, une vidéo ou un texte |
| `recherche` | Chercher sur le web, ouvrir les sources, donner les liens |
| `lisible` | Mesurer tailles, contrastes et marges ; écrire pour être compris de tous, avec des repères inspirés du RGAA et du FALC |
| `relecture` | Contrôler un travail et le corriger avant de l’envoyer, l’imprimer ou le publier |
| `apprendre` | Ranger une préférence ou une correction pour ne plus la répéter |
| `trouver-un-skill` | Chercher une extension dans le catalogue ou en ligne, la contrôler, l’installer |
| `creer-un-skill` | Fabriquer un skill quand rien ne convient, l’essayer, le garder |
| `veille` | Voir ce qui a changé dans les outils, puis proposer un seul essai |

`direction-artistique` contient aussi une petite **presse** : Claude dessine chaque encre à part, et la page s’imprime en trame de points, en lignes, en grain ou en tampon. Elle sort une plaque par encre pour l’imprimeur, et un aperçu avec Chrome, déjà installé.

## Trois agents

Ils regardent avec un œil neuf : `critique-visuelle` pour une image ou une page, `correctrice` pour un texte français, `veilleur` pour une recherche longue.

## Une méthode, donnée à Claude

Personne n’a à apprendre l’art du prompt. À chaque séance, Claude reçoit une méthode tirée de trois guides officiels, cités dans les [crédits](../../CREDITS.md) : dire ce qu’il a compris et à quoi l’on verra que c’est réussi, appliquer des corrections sans toucher au reste, refaire tout de suite après un « bof », signaler les documents qui se contredisent, corriger un défaut au lieu de le signaler.

## Un atelier, pas une fenêtre de code

À l’ouverture d’un projet dans l’application Claude, partie Code :

- **La visite guidée** accueille la première fois : sept étapes à faire sur place, à passer ou à fermer quand vous voulez. `/visite` la rouvre.
- **L’atelier** s’ouvre à côté de la conversation : le nom du projet, ce qui est fait, la prochaine étape, vos dernières images. Vous cliquez sur un support et un ton, vous dites le sujet en une phrase, puis **Lancer trois directions**. Rien à rédiger.
- **Pendant le travail**, il montre ce que Claude est en train de faire et les images dès qu’elles sortent. Elles apparaissent aussi dans la conversation, sous l’action.
- **Sur chaque image** : Je la garde, Plus fou, Trois variantes.
- **L’application change d’ambiance.** Couleurs du projet (celles de la charte, du brief ou de la fiche du client), Table lumineuse, Chambre noire, Atelier riso, Carnet bordeaux, ou Sans décor. Les gris de la table restent neutres, pour ne pas fausser vos couleurs. Deux sons discrets annoncent une question ou la fin du travail, si vous activez le haut-parleur de la fenêtre.
- **Carnet bordeaux** se choisit à la main : papier rose et toile bordeaux, des bulles en page de carnet, un tube de gouache qui s’endort en mode sombre, et ses propres mots d’attente. Les boutons sont bordeaux (roses la nuit), les suppressions vermillon. Sur un grand écran, une carte, une lampe et le tube se posent dans la marge ; sur un portable, la page reste nue. Sous les images, un gris neutre ; autour, le rose reste : pour juger une couleur à l’écran, préférez **Table lumineuse**.
- **Le projet se souvient** : `suivi.md` garde ce qui est validé, refusé, en attente du client, et la suite. Claude le relit à la séance suivante.

`/atelier` le rouvre à tout moment. Les boutons de l’atelier **envoient** la demande tout de suite ; Claude demande votre accord avant un envoi ou une suppression définitive.

## Des boutons et des volets

| Ce que vous voyez | Ce que cela fait |
|---|---|
| **Atelier**, ou `/atelier` | Le projet, ses images, une création en trois clics |
| **Idées**, ou `/studio` | Des exemples de demandes par métier. Un clic ouvre une petite fiche à remplir, et la demande s’écrit toute seule |
| **Planche**, ou `/planche` | Les six images les plus récentes du dossier côte à côte. Un clic en agrandit une, avec des remarques à cocher : trop chargé, peu lisible, déjà vu… |
| **Revenir en arrière**, ou `/versions` | Vos fichiers tels qu’ils étaient avant un changement. « Reprendre celle-ci » garde aussi la version remplacée |
| **Préciser ma demande** | Claude reformule votre prochain message avant de commencer |
| **Relire** | Claude contrôle son dernier résultat |
| **Oser plus** | Trop sage ? Claude repart d’une idée que personne n’attend |
| La ligne d’attente | « Je lis menu.md », « Je cherche sur internet » : ce qu’il fait, en français |
| Le clic droit sur un passage | Explique-moi ça, Reformule ce passage, Retiens ça (application de bureau) |

Hors de l’atelier, un bouton écrit dans la zone de message et n’envoie rien : vous relisez, puis vous envoyez.

Sans rien afficher, le studio agit aussi sur huit points :

- **Le tirage** : avant chaque création, le programme tire au sort des cartes pour chaque direction : un monde, un geste, un mécanisme, une contrainte. Claude écarte les idées qui lui viennent toutes seules, croise les cartes avec le projet et ne retombe pas toujours sur les mêmes idées.
- **La fadeur** : quand une page, un SVG ou un texte vient d’être écrit avec un fond crème, un dégradé violet ou deux autres signes passe-partout (police réflexe, « incontournable »…), Claude en est averti et reprend.
- **La meilleure méthode** : pour une création ou une question de fond, Claude doit chercher sur internet comment font les meilleurs. S’il écrit un fichier sans l’avoir fait, l’écriture est refusée une fois, le temps de chercher.
- **La mémoire** : une préférence, un refus ou une méthode trouvée doit être noté dans `Studio-Claude`. Sinon, Claude y retourne une fois avant de rendre.
- **L’entêtement** : après deux échecs de suite avec le même outil, il est poussé à chercher la solution au lieu d’insister.
- **L’audit** : avant de rendre, Claude relit ce qu’il a produit, mesure tailles, contrastes et marges, et corrige lui-même, sans toucher à l’idée ni à la composition. S’il vous énumère des défauts au lieu de les corriger, il y retourne.
- Un visuel dessiné en code (SVG, page web) doit être regardé en image avant d’être rendu. Sinon, Claude y retourne une fois.
- Claude met les fichiers à jeter à la corbeille, demande un accord avant un envoi ou une suppression définitive, et refuse d’écraser une image d’origine. Ce filet limite les accidents, il ne remplace pas une sauvegarde.

## Un ton

Le style de réponse **Studio** parle comme un partenaire de création, sans jargon informatique.

## Réglages

`/config` dans le Terminal, ou la fiche du plugin dans l’application.

| Réglage | Choix | Au départ |
|---|---|---|
| Ambiance de l’application | `projet`, `table`, `labo`, `riso`, `carnet`, `aucune` | `projet` |
| Ouvrir l’atelier au démarrage | oui, non | oui |
| Montrer les images dans la conversation | oui, non | oui |
| Recherche sur internet | `auto` (demandes de fond), `toujours` (chaque message), `jamais` | `auto` |
| Pousser l’audace (tirage et fadeur) | oui, non | oui |
| Exiger la recherche et l’apprentissage | oui, non | oui |
| Auditer avant de rendre | oui, non | oui |
| Protéger mes fichiers et mes envois | oui, non | oui |
| Boutons au-dessus du message | oui, non | oui |
| Garder les versions précédentes | oui, non | oui |
| Dire en français ce que Claude est en train de faire | oui, non | oui |
| Regarder chaque visuel avant de rendre | oui, non | oui |
| Donner sa méthode à Claude | oui, non | oui |

**Les versions gardées.** Avant une modification, et avant chaque demande pour les huit images les plus récentes du dossier, le studio copie le fichier dans `Studio-Claude/versions`. Il garde dix copies par fichier, trente jours, 500 Mo en tout. Un fichier de plus de 20 Mo n’est pas copié, et un document modifié seulement par une commande peut manquer. Ce n’est pas une sauvegarde : gardez Time Machine.

Tout ce que Claude apprend reste sur le Mac, dans le dossier `Studio-Claude`, en fichiers texte lisibles. Le plugin n’envoie rien ailleurs.

## Installer

Dans l’application Claude : bouton **+** à côté du message, **Plugins**, **Add marketplace**, `RocmaDL/studio-creatif`, puis **Add plugin** et `studio`. Dans le Terminal :

```
/plugin install studio --marketplace RocmaDL/studio-creatif
```

Ce plugin fait partie de [Studio Créatif](https://github.com/RocmaDL/studio-creatif).
