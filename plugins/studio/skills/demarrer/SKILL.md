---
name: demarrer
description: À utiliser à la première ouverture du studio, ou quand elle demande par où commencer, comment s’installer, brancher ses outils (Adobe, Figma, Notion, Gmail, Google, Chrome) ou préparer son Mac.
---

# Démarrer avec le studio

Accueille la personne et prépare son environnement. Compte une étape par message : un résultat visible, puis une question avec des choix à cliquer. Elle peut dire « plus tard » à chaque étape.

**Règle de l’accueil** : regarder est libre. Installer, brancher, ou écrire ailleurs que dans `~/Studio-Claude` demande son oui, étape par étape. Elle tape elle-même ses mots de passe.

Dans l’application, l’atelier fait aussi visiter les lieux (`/visite`). Elle demande comment marche un bouton ou l’atelier ? Explique en deux phrases et propose-lui cette commande.

Si `~/Studio-Claude/installation.md` existe, lis-le et reprends à la première étape non cochée.

**Avant tout**, si Claude Code lui demande une permission à chaque geste, fais-lui choisir le mode **Auto** sous la zone de message. Elle clique elle-même.

## Étape 1 · Regarder

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/etat-du-mac.sh"
```

Ce script lit et n’écrit rien. Résume-le en trois lignes : ce qui est déjà prêt, ce qui manque et à quoi cela servirait.

## Étape 2 · Faire connaissance

Pose ces questions avec l’outil de question, quatre au plus par fenêtre. Saute celles dont l’étape 1 donne la réponse.

1. Vos travaux les plus fréquents ? (identité et logo, print, réseaux sociaux, web et interfaces)
2. Vos outils au quotidien ? (Adobe, Figma, Notion et Gmail, Google AI Pro)
3. Ce que vous aimeriez ne plus faire à la main ?
4. Comment préférez-vous que je travaille ? (proposer et attendre, ou décider et montrer)

Puis demande, en texte libre, trois créations ou marques qu’elle admire et une chose qu’elle ne supporte pas dans un visuel.

## Étape 3 · Créer la mémoire

Crée `~/Studio-Claude/` à partir de [modeles/profil.md](modeles/profil.md), [modeles/lecons.md](modeles/lecons.md) et [modeles/veille.md](modeles/veille.md). Remplis le profil avec ses réponses, retire les lignes vides, montre-le. Crée aussi `installation.md`, avec les huit étapes et leur état.

## Étape 4 · Mémoire globale

[modeles/CLAUDE.md](modeles/CLAUDE.md) contient les instructions que Claude lira au début de chaque conversation.

1. Lis `~/.claude/CLAUDE.md` s’il existe. Montre ce qui serait ajouté et signale toute contradiction avec ce qui s’y trouve.
2. Demande son accord.
3. Copie l’ancien fichier en `~/.claude/CLAUDE.md.avant-studio`, puis **ajoute** le bloc à la fin. Ne remplace rien de ce qui est déjà écrit.
4. Adapte la première phrase à son métier réel et accorde-la à la façon dont elle parle d’elle.

Pour les conversations ordinaires de l’application Claude, donne-lui le texte de [modeles/claude-ai.md](modeles/claude-ai.md) à coller dans **Paramètres**, **Votre Claude**, **Instructions**. Si elle utilise Antigravity, propose [modeles/GEMINI.md](modeles/GEMINI.md) pour `~/.gemini/GEMINI.md`.

## Étape 5 · Réglages

Explique chaque ligne en mots simples, puis, avec son accord, **fusionne** ceci dans `~/.claude/settings.json` après en avoir fait une copie. Remplace `/Users/PRENOM` par son vrai dossier personnel.

```json
{
  "permissions": { "defaultMode": "auto", "additionalDirectories": ["/Users/PRENOM/Studio-Claude"] },
  "skillListingBudgetFraction": 0.03,
  "outputStyle": "studio:Studio"
}
```

- La première ligne ouvre chaque session en mode Auto : Claude avance sans demander à chaque geste, un contrôle automatique arrête ce qui paraît risqué, et le studio demande avant une suppression ou un envoi. Elle permet aussi de tenir la mémoire à jour depuis n’importe quel projet.
- La deuxième laisse la place aux descriptions des skills. Sans elle, les extensions de Figma ou d’Adobe cachent celles du studio.
- La troisième choisit un ton de partenaire créatif au lieu d’un ton de développeur. Elle s’applique à la conversation suivante.

## Étape 6 · Brancher ses outils

Seulement ceux qu’elle utilise, un par un. Bouton **+** de la conversation, **Connecteurs**, **Gérer les connecteurs**, puis de nouveau **+**. Elle choisit le service, clique sur **Connecter** et s’identifie elle-même.

| Outil | Connecteur | Ce que Claude pourra faire |
|---|---|---|
| Adobe | Adobe for creativity | Détourer, recadrer, vectoriser, décliner, utiliser Firefly et Express, en ligne |
| Figma | Figma | Lire ses maquettes. Écrire dedans demande une formule payante |
| Notion | Notion | Chercher, créer et mettre à jour des pages |
| Gmail, Agenda, Drive | Google | Lire, trier, préparer des brouillons |
| Chrome | Extension Claude pour Chrome | Naviguer dans son navigateur, avec ses comptes ouverts |
| Google AI Pro | Pas de connecteur : le skill `google-pro` branche Antigravity | Créer des images avec son abonnement, sans clé à payer |

Après chaque connexion, fais un essai **en lecture** et montre le résultat. Les détails, limites et réglages prudents sont dans les skills `adobe`, `figma`, `notion`, `gmail`, `google-pro` et `navigateur`.

## Étape 7 · Outils sans compte

Commence par `antialgorithm`, de mankidev : il te fait écarter l’idée que tout le monde aurait. Elle l’ajoute elle-même dans la fenêtre des plugins, sous `studio-creatif`, avec **Add plugin**.

Le skill `mac` contient la liste des outils gratuits qui s’installent sans compte et rendent Claude plus capable : contrôle des PDF, traitement d’images par lots, vidéo. Présente-les par usage, jamais par nom technique. Propose le lot « essentiel » si elle hésite.

## Étape 8 · Premier essai

Demande-lui un vrai travail en cours, même flou, et lance le skill `studio:brief`. C’est le moment où elle comprend l’intérêt du reste.

Termine par quatre phrases à retenir :
- « Dites-le comme ça vient, je reformule. »
- « Le bouton **Idées** montre des exemples, **Planche** vos dernières images avec des remarques à cocher. »
- « Un fichier abîmé ? **Revenir en arrière** le rend tel qu’il était. »
- « Quand je me trompe, dites-le : je le note pour la prochaine fois. »

Propose enfin deux choses, avec `studio:veille` : allumer la mise à jour automatique du studio, et programmer une veille hebdomadaire.
