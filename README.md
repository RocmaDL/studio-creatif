<img src="plugins/studio-complet/icon.png" width="112" alt="">

# Studio Créatif

Un studio de graphisme, de communication et de marketing à l’intérieur de Claude. En français, pour Mac, pensé pour une personne qui dessine et n’a aucune envie de coder.

![Trois affiches côte à côte pour la même demande. La première, faite par Claude seul, aligne treize baguettes sur un fond crème. Les deux autres, faites avec le studio, montrent une baguette bleue coupée en tranches sur fond rose, puis une vraie baguette dont le bout se détache sur fond bleu.](exemples/images/avant-apres.jpg)

La même demande, mot pour mot : « Fais-moi une infographie sur le gaspillage du pain en France, pour un client boulanger. Il veut l’afficher en vitrine. » [Voir d’autres exemples](exemples/README.md).

## Installer

**En une fois.** Ouvrez l’application **Terminal** du Mac, collez cette ligne et validez :

```bash
curl -fsSL https://raw.githubusercontent.com/RocmaDL/studio-creatif/main/installer.sh | bash
```

[Ce petit programme](installer.sh) règle Claude en mode **Auto** : il travaille sans demander à chaque commande, et vous consulte encore avant ce qui paraît risqué. Il allume les mises à jour automatiques du studio, puis l’installe. Vos autres réglages sont gardés. À la fin, il dit s’il reste un geste.

**Ou à la main**, dans l’application Claude, onglet **Code** :

1. à côté de la zone de message, **+**, puis **Plugins**, puis **Add marketplace** ;
2. collez `RocmaDL/studio-creatif` ;
3. choisissez **studio-complet**, puis **Add plugin** ;
4. dans une nouvelle conversation, écrivez « Démarre avec le studio. »

Il faut une formule Claude payante. Le [guide d’installation](guides/installer.md) détaille chaque étape et répond aux blocages connus. Dans le Terminal, une ligne suffit :

```text
/plugin install studio-complet --marketplace RocmaDL/studio-creatif
```

## Votre première séance

L’**atelier** s’ouvre à côté de la conversation et vous fait la visite, une étape à la fois :

1. choisir votre ambiance, du gris neutre au carnet rose et bordeaux ;
2. passer Claude en mode **Auto**, si l’installation ne l’a pas déjà fait ;
3. vous présenter, pour que Claude retienne votre métier et vos goûts ;
4. ouvrir le dossier d’un projet ;
5. lancer une première création en trois clics ;
6. donner votre avis sur une image ;
7. découvrir les boutons au-dessus du message.

Vous pouvez passer une étape ou fermer la visite. `/visite` la rouvre, `/atelier` rouvre l’atelier.

## Lui parler

Aucun prompt à apprendre. Dites la chose comme elle vient :

- « Le boulanger ajoute une fournée à 17 h, il me faut une story. »
- « Je vois lundi une fromagerie qui ouvre. Prépare-moi trois territoires. »
- « Vérifie ce PDF avant que je l’envoie à l’imprimeur. »
- « Le client a répondu ça. Qu’est-ce que je lui dis ? »

[Vos premières demandes](guides/premiers-pas.md) en donne d’autres, métier par métier.

## Sa façon de travailler

**Il commence par comprendre.** Une demande floue revient en deux phrases claires, avec ce qui dira que c’est réussi, trois pistes et une seule question. Les [conseils officiels](CREDITS.md) pour bien écrire à Claude sont déjà appliqués : vous n’avez pas à les connaître.

**Il cherche.** Un chiffre, un format, un prix ou une règle se vérifie en ligne avant d’être écrit. Le lien et la date accompagnent la réponse.

**Il écarte sa première idée.** Avant de dessiner, il note le visuel que tout le monde ferait, puis s’interdit chacune de ses cases : objet, fond, encres, police, phrase. Il part ensuite du client, de son lieu, de ses gestes, et montre trois directions en images.

**Il montre, et il se rattrape.** Une planche aligne vos dernières images, avec des remarques à cocher. Un bouton **Revenir en arrière** rend un fichier tel qu’il était avant un changement.

**Il retient.** Une correction faite une fois est rangée sur le Mac, dans des fichiers texte lisibles, et resservira au projet suivant.

**Il sait ce qui lui manque.** Quand aucun skill ne convient, il en cherche un dans le catalogue ou en ligne, le contrôle, ou l’écrit avec vous.

## Ce qu’il contient

| | Plugin | Pour quoi faire |
|---|---|---|
| <img src="plugins/studio/icon.png" width="56" alt=""> | [Studio](plugins/studio/README.md) | Le cœur : reformuler, chercher, diriger la création, relire, retenir, créer les skills qui manquent |
| <img src="plugins/studio-visuel/icon.png" width="56" alt=""> | [Studio Visuel](plugins/studio-visuel/README.md) | Affiches, infographies, réseaux sociaux, contrôle avant impression, photos en série, mises en situation, images par IA |
| <img src="plugins/studio-marque/icon.png" width="56" alt=""> | [Studio Marque](plugins/studio-marque/README.md) | Positionnement, nom, logo, couleurs contrôlées, charte |
| <img src="plugins/studio-web/icon.png" width="56" alt=""> | [Studio Web](plugins/studio-web/README.md) | Maquettes, audits UX et accessibilité, parcours, systèmes de design |
| <img src="plugins/studio-com/icon.png" width="56" alt=""> | [Studio Com](plugins/studio-com/README.md) | Stratégie, calendrier, rédaction, campagnes, études, devis, retours clients, référencement |
| <img src="plugins/studio-outils/icon.png" width="56" alt=""> | [Studio Outils](plugins/studio-outils/README.md) | Adobe, Figma, Notion, Gmail, Google AI Pro, Mac et Chrome |

**studio-complet** les installe tous. Chacun s’installe aussi séparément.

La même liste propose quatre plugins d’autres auteurs, figés sur une version que nous avons relue : [antialgorithm](https://github.com/mankidev/antialgorithm) contre les idées attendues, [logo-design](https://github.com/kaankiziltug/logo-design-skill), [icon-design](https://github.com/Jaksenc/icon-design) et [motion-design](https://github.com/LottieFiles/motion-design-skill). Le [catalogue](CATALOGUE.md) en décrit 78, avec leur licence et ce qu’il faut savoir avant de les installer.

## Les guides

1. [Installer le studio](guides/installer.md)
2. [Vos premières demandes](guides/premiers-pas.md)
3. [Brancher Adobe, Figma, Notion et Gmail](guides/adobe-figma-notion-gmail.md)
4. [Ce que contient votre abonnement Google AI Pro](guides/google-ai-pro.md)
5. [Préparer le Mac et Chrome](guides/mac-et-chrome.md)
6. [Garder la main](guides/securite.md)
7. [Faire tourner une tâche toute seule](guides/automatiser.md)

La [mémoire globale](memoire/README.md) contient les consignes à donner à Claude et à Gemini pour tous vos projets, même sans installer le reste.

## Ce qu’il ne fait pas

- Il ne remplace ni votre œil ni un conseil juridique. Il prépare, vous décidez.
- Il avance sans demander la permission, sauf pour envoyer, publier, dépenser, supprimer pour de bon, ou confier un fichier de client à un service en ligne.
- Ses scripts sont essayés sur un Mac à chaque modification. Le pilotage d’Illustrator, de Photoshop et d’InDesign attend encore un essai avec ces logiciels : la liste exacte est dans [MAINTENIR.md](MAINTENIR.md).

## Licence et crédits

Le studio est sous [licence MIT](LICENSE). Il doit beaucoup à d’autres : [les crédits](CREDITS.md) disent à qui, et pour quoi. Projet indépendant, sans lien avec Anthropic, Adobe, Figma, Notion ni Google.
