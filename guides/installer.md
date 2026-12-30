# Installer le studio

Il vous faut un Mac sous macOS 13 ou plus récent, et une formule Claude payante. La formule gratuite n’ouvre pas l’onglet Code, où vit le studio.

## En une fois

1. Téléchargez [l’application Claude](https://claude.com/download), ouvrez-la et connectez-vous.
2. Ouvrez l’application **Terminal** du Mac, collez cette ligne et validez :

   ```bash
   curl -fsSL https://raw.githubusercontent.com/RocmaDL/studio-creatif/main/installer.sh | bash
   ```

3. Fermez l’application Claude, rouvrez-la, puis ouvrez une nouvelle session dans l’onglet **Code**.

[Ce programme](../installer.sh) fait trois choses : il règle toutes vos sessions en mode **Auto**, il allume les mises à jour automatiques du studio, et il l’installe si la commande `claude` est sur votre Mac. Sinon, il vous indique le geste qui reste. Vos autres réglages sont gardés, et une copie est faite à côté, dans le dossier `.claude`.

En mode Auto, Claude travaille sans demander à chaque commande. Un contrôle automatique arrête ce qui paraît risqué, et le studio vous demande avant une suppression, un envoi ou un achat.

## À la main, dans l’application

1. Téléchargez [l’application Claude](https://claude.com/download), ouvrez-la et connectez-vous.
2. En haut de la barre latérale, cliquez sur l’onglet **Code**.
3. Sous la zone de message, choisissez **Local**, puis un dossier de travail. Créez-en un pour vos essais, par exemple `Projets` dans Documents. Au même endroit, choisissez le mode **Auto** : sinon, Claude demande la permission à chaque commande.
4. À côté de la zone de message, cliquez sur **+**, puis sur **Plugins** ou **Add plugins**. Choisissez **Add marketplace** et collez :

   ```text
   RocmaDL/studio-creatif
   ```

5. Dans la liste, prenez **studio-complet** et cliquez sur **Add plugin**. Si l’application demande pour qui l’installer, choisissez votre compte : le studio vous suivra dans tous vos dossiers.
6. Ouvrez une nouvelle conversation. L’atelier s’affiche à côté et vous guide : suivez la visite, ou écrivez « Démarre avec le studio. »

Quand vous vous présentez, Claude regarde votre Mac, vous pose quelques questions, puis propose de brancher vos outils un par un. « Plus tard » est une bonne réponse à chaque étape.

Selon la langue de votre application, ces boutons peuvent être traduits.

### Si une fenêtre d’Apple s’ouvre à l’étape 4

Le studio se télécharge avec `git`, un petit programme qu’Apple fournit à part. Si macOS propose d’installer des outils de ligne de commande, acceptez : c’est gratuit et sans compte. Attendez la fin, puis recommencez l’étape 4.

Si l’ajout échoue sans ouvrir de fenêtre, lancez vous-même cette installation. Ouvrez l’application **Terminal** et collez :

```bash
xcode-select --install
```

## Dans le Terminal

Vous utilisez déjà `claude` dans le Terminal ? Une ligne suffit, à taper dans une conversation :

```text
/plugin install studio-complet --marketplace RocmaDL/studio-creatif
```

## Si Claude demande trop de permissions

La session n’est pas en mode **Auto**. Choisissez-le sous la zone de message ; l’application le retient pour ce dossier. Pour tous vos projets, dites : « Mets toutes mes sessions en mode Auto. » Le studio garde une question avant une suppression, un envoi ou un achat.

## Ajouter l’anti-cliché

Dans la même liste se trouve **antialgorithm**, de mankidev. Il apprend à Claude à écarter l’idée que tout le monde aurait. Ajoutez-le après `studio-complet` : le studio s’en sert dès qu’il est là.

## Vérifier, mettre à jour, retirer

- **Vérifier.** Tapez `/atelier` : l’atelier s’ouvre. Tapez `/studio` : des idées de demandes s’affichent. Rien ne vient ? Fermez l’application, rouvrez-la, commencez une nouvelle conversation.
- **Mettre à jour.** Écrivez « Mets à jour le studio » : Claude s’en charge et vous dit ce qui a changé. La nouvelle version sert dans la conversation suivante. Avec l’installation en une fois, c’est déjà automatique. Sinon, demandez « Allume la mise à jour automatique du studio ».
- **Alléger.** Retirez `studio-complet` et gardez les plugins qui vous servent. `studio` est le socle de plusieurs autres : gardez-le.
- **Retirer.** Même fenêtre. Vos notes restent dans le dossier `Studio-Claude`, à votre nom, en fichiers que vous pouvez lire et supprimer.

## Et sur claude.ai ?

Le studio est fait pour l’onglet Code, où Claude voit vos fichiers. Vous pouvez aussi l’ajouter à votre compte depuis [claude.ai/customize/plugins](https://claude.ai/customize/plugins). Il y rédige, cherche et conseille, sans accès à votre Mac ni à vos logiciels.

Suite : [vos premières demandes](premiers-pas.md).
