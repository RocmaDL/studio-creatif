# Brancher Adobe, Figma, Notion et Gmail

Un connecteur donne à Claude l’accès à un de vos services. Branchez seulement ceux dont vous vous servez, un par un, et essayez-les tout de suite sur quelque chose de vrai.

## Le geste, le même pour tous

1. À côté de la zone de message, cliquez sur **+**, puis **Connecteurs**, puis **Gérer les connecteurs**.
2. Cliquez de nouveau sur **+** et cherchez le service.
3. Cliquez sur **Connecter**, puis identifiez-vous sur la page du service. Claude ne voit pas votre mot de passe.

Vous retirez un accès au même endroit, quand vous voulez.

## Adobe

Cherchez **Adobe for creativity**. Le connecteur travaille en ligne, sur des copies : il ne pilote pas Photoshop ou InDesign sur votre Mac. Il fonctionne dans l’application Claude, pas dans le Terminal.

- « Détoure ces douze produits et pose-les sur le même fond. »
- « Décline ce visuel pour une story, un post carré et une bannière LinkedIn. »
- « Transforme ce croquis en vecteur. »

Pour vos fichiers PSD, AI ou INDD, Claude écrit un petit script que votre logiciel exécute. Il l’essaie d’abord sur un seul fichier, vous montre, puis traite la série. La première fois, macOS demande si Claude peut contrôler le logiciel : répondez **Autoriser**.

- « Exporte chaque plan de travail de ces vingt fichiers Illustrator en PDF. »
- « Remplis ce gabarit InDesign avec le tableau des 80 produits. »

## Figma

| Votre formule | Ce que Claude peut faire |
|---|---|
| Starter, gratuite | Lire, 20 fois par **mois** |
| Professional, accès Dev | Lire, 200 fois par jour |
| Professional, accès Full | Lire et écrire, 5 000 fois par jour |

Relevé le 29 décembre 2026 sur [la page de Figma](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/). Copiez le lien d’**un cadre précis** : clic droit, puis copier le lien vers la sélection.

- « Traite les commentaires de cette page et dis-moi ce qui reste à décider. »
- « Quelles couleurs ne font pas partie du système ? »

Quand Claude écrit, il le fait sur une page à part, « Propositions Claude ». Vos pages ne bougent pas.

## Notion

- « Crée-moi un suivi de projets tout simple, avec mes trois projets en cours. »
- « Fais le compte rendu de cette réunion et range-le chez le bon client. »
- « Quels projets n’ont pas de prochaine action ? »

Au moment de la connexion, Notion demande à quelles pages Claude a droit. Commencez par une seule.

## Gmail, Agenda et Drive

- « Qu’est-ce qui attend une réponse aujourd’hui ? »
- « Prépare une relance pour le devis de la librairie. »
- « Trouve-moi deux matinées tranquilles pour avancer la charte. »

Claude écrit des **brouillons**. L’envoi reste votre geste. Dans Drive, il lit vos fichiers mais ne modifie que ceux qu’il a créés ([aide officielle](https://support.claude.com/fr/articles/10166901-utiliser-les-connecteurs-google-workspace)).

## Avant d’envoyer le fichier d’un client

Un connecteur fait voyager des fichiers vers un service en ligne. Pour un projet confidentiel, dites-le : « Reste sur mon Mac pour ce client. » Claude le note et choisit les outils locaux.

Suite : [le Mac et Chrome](mac-et-chrome.md).
