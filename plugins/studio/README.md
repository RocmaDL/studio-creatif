<img src="icon.png" width="96" alt="">

# Studio

Le noyau du Studio Créatif. Il change la façon dont Claude travaille avec une personne qui crée : il reformule une idée floue, cherche avant de répondre, relit avant de livrer et retient ce qu’on lui apprend.

## Dix skills

| Skill | Pour quoi faire |
|---|---|
| `demarrer` | Première séance : profil, mémoire, outils à brancher, état du Mac |
| `brief` | Reformuler une demande floue, chercher, proposer trois pistes, poser une seule question |
| `direction-artistique` | Trouver une idée, une composition et une matière propres au client, en trois directions montrées en images |
| `ameliorer-prompt` | Écrire ou corriger un prompt pour une image, une vidéo ou un texte |
| `recherche` | Chercher sur le web, ouvrir les sources, donner les liens |
| `relecture` | Contrôler un travail avant de l’envoyer, l’imprimer ou le publier |
| `apprendre` | Ranger une préférence ou une correction pour ne plus la répéter |
| `trouver-un-skill` | Chercher une extension dans le catalogue ou en ligne, la contrôler, l’installer |
| `creer-un-skill` | Fabriquer un skill quand rien ne convient, l’essayer, le garder |
| `veille` | Voir ce qui a changé dans les outils, puis proposer un seul essai |

`direction-artistique` contient aussi une petite **presse** : Claude dessine chaque encre à part, et la page s’imprime en trame de points, en lignes, en grain ou en tampon. Elle sort une plaque par encre pour l’imprimeur, et un aperçu avec Chrome, déjà installé.

## Trois agents

Ils regardent avec un œil neuf : `critique-visuelle` pour une image ou une page, `correctrice` pour un texte français, `veilleur` pour une recherche longue.

## Un mod

- La commande `/studio` ouvre des idées de demandes, classées par métier.
- Des boutons au-dessus du message : **Idées**, **Préciser ma demande**, **Relire**.
- Un rappel de méthode, invisible, accompagne chaque demande de fond : chercher, reformuler, retenir.
- Un filet : Claude demande un accord avant une suppression ou un envoi, et refuse d’écraser une image d’origine. Ce filet limite les accidents, il ne remplace pas une sauvegarde.

## Un ton

Le style de réponse **Studio** parle comme un partenaire de création, sans jargon informatique.

## Réglages

`/config` dans le Terminal, ou la fiche du plugin dans l’application.

| Réglage | Choix | Au départ |
|---|---|---|
| Recherche sur internet | `auto` (demandes de fond), `toujours` (chaque message), `jamais` | `auto` |
| Protéger mes fichiers et mes envois | oui, non | oui |
| Boutons au-dessus du message | oui, non | oui |

Tout ce que Claude apprend reste sur le Mac, dans le dossier `Studio-Claude`, en fichiers texte lisibles. Le plugin n’envoie rien ailleurs.

## Installer

Dans l’application Claude : bouton **+** à côté du message, **Plugins**, **Add marketplace**, `RocmaDL/studio-creatif`, puis **Add plugin** et `studio`. Dans le Terminal :

```
/plugin install studio --marketplace RocmaDL/studio-creatif
```

Ce plugin fait partie de [Studio Créatif](https://github.com/RocmaDL/studio-creatif).
