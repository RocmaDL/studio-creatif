# Maintenir le studio

Pour la personne qui s’occupe du dépôt. L’utilisatrice n’a pas besoin de lire cette page.

## Avant chaque envoi

```bash
python3 outils/controler.py
```

```bash
python3 outils/catalogue.py --verifier
```

```bash
python3 -m unittest discover --start-directory tests
```

```bash
claude plugin validate --strict . && for p in plugins/*/; do claude plugin validate --strict "$p"; done && claude plugin test plugins/studio
```

S’il manque des espaces insécables, cette commande les pose dans tous les textes, sans toucher au code :

```bash
python3 outils/typographie.py --corriger
```

GitHub refait les mêmes contrôles à chaque envoi, sous Linux et sur un Mac. Les scripts du studio visent le Mac : bash 3.2 et outils BSD, sans Python ni Node obligatoires.

## Publier une version

1. Augmente `version` dans le `plugin.json` de **chaque plugin modifié**. Sans cela, les personnes déjà installées ne reçoivent rien.
2. Envoie sur `main` : la marketplace se lit directement dans le dépôt.
3. De leur côté, la mise à jour automatique est éteinte par défaut. Le skill `veille` met le studio à jour et sait allumer l’automatique.

## Modifier ou ajouter un skill

- Un dossier `plugins/<plugin>/skills/<nom>/`, avec un `SKILL.md` de 150 lignes au plus. Le long va dans `references/`.
- `description` commence par « À utiliser », dit **quand** s’en servir et tient en 200 caractères. Elle ne résume pas la méthode : Claude suivrait le résumé sans ouvrir le skill.
- Claude est tutoyé, l’utilisatrice est « la personne » ou « elle ». Dans les guides, elle est vouvoyée.
- `${CLAUDE_SKILL_DIR}` marche dans `SKILL.md`, pas dans les fichiers de `references/`.
- **Essaie avant et après.** Confie la même demande à un sous-agent sans le skill, puis à un autre avec. Regarde les images toi-même. Un skill qui ne change rien au résultat se supprime.
- **Pour une phrase modifiée**, un essai court suffit : décris une situation où l’ancien texte a échoué, demande « Que fais-tu ? » à un lecteur neuf avec l’ancien `SKILL.md`, puis avec le nouveau, trois fois chacun. Les réponses doivent changer, puis se ressembler.
- Une règle négative seule se contourne. Écris ce qu’il faut faire, avec un exemple.
- Un script ou le module qui relit un texte du studio accepte les deux sortes d’espaces : `\s` plutôt qu’une espace tapée.

Les fichiers livrés à deux endroits sont déclarés dans [outils/copies.json](outils/copies.json). Le contrôle échoue si l’un change sans l’autre.

## Le mod du plugin `studio`

`hooks/register.tsx` porte les accroches communes, car un évènement sans filtre n’en accepte qu’une par plugin. Chaque volet a son fichier. `hooks/methode.ts` contient le texte que Claude reçoit à chaque séance : à la sortie d’un nouveau modèle, relis-le, retire ce qu’il fait déjà seul, et lance `/doctor prompt-audit`.

## Surveiller les extensions des autres

Chaque lundi, GitHub relève les étoiles, les licences, les dépôts disparus et les liens morts. L’exécution échoue quand il y a une décision à prendre, et GitHub t’écrit. Pour le faire à la main, avec `gh` connecté :

```bash
python3 outils/catalogue.py --actualiser
```

```bash
python3 outils/liens.py --tout
```

Quatre plugins tiers sont **figés** par un `sha` dans [.claude-plugin/marketplace.json](.claude-plugin/marketplace.json). Pour en avancer un :

1. ouvre le lien de comparaison donné par le relevé, et lis tout ce qui a changé, scripts compris ;
2. vérifie que la licence n’a pas bougé ;
3. remplace le `sha`, installe dans un dossier neuf (`CLAUDE_CONFIG_DIR="$(mktemp -d)"`), fais un essai ;
4. note la date dans la fiche de [catalogue/catalogue.json](catalogue/catalogue.json), puis lance `python3 outils/catalogue.py`.

Une fiche du catalogue porte toujours la licence relevée sur GitHub. Sans licence, l’extension n’y entre pas.

## Ce qui vieillit vite

| Sujet | Où | Source |
|---|---|---|
| Outils et quotas Google | `google-pro/references/outils.md`, [guide Google](guides/google-ai-pro.md) | pages d’aide de Google |
| Limites du connecteur Figma | `figma`, [guide des connecteurs](guides/adobe-figma-notion-gmail.md) | developers.figma.com |
| Connecteur et serveurs MCP d’Adobe | `adobe` | github.com/adobe/skills |
| Boutons et menus de l’application | [Installer](guides/installer.md), `demarrer` | code.claude.com/docs |
| Formats des réseaux | `visuel-social/references/formats.md` | centres d’aide |
| Repères juridiques français | `client`, `campagne`, `image-ia` | service-public.gouv.fr, cnil.fr, inpi.fr |

Chaque relevé porte sa date. Un chiffre sans date ni lien n’a pas sa place ici.

## Pas encore essayé en conditions réelles

- `detourer.swift`, avec les vraies photos d’un client. Il tourne sur le Mac de GitHub (macOS 26.7.3, images d’exemple), mais personne n’a encore jugé la finesse des contours.
- `lancer-adobe.sh`, avec Photoshop, Illustrator et InDesign ouverts.
- Les listes d’outils (`Brewfile`), sur un Mac neuf.
- L’atelier et les ambiances (`hooks/atelier.tsx`, `ambiances.tsx`, `scenes.ts`), les images sous une action et les sons. Les essais ne peignent rien : regarde les cinq ambiances, en clair et en sombre, avec un long message, puis écoute.
- **La visite guidée** (`hooks/visite.ts`) : ses étapes avancent dans les essais, mais personne ne l’a suivie dans l’application avec un compte neuf.
- **Carnet bordeaux** (`hooks/carnet.ts`), regardé dans l’application sous Linux, pas encore sur un Mac. Dans l’application : ce que la barre latérale et l’atelier laissent voir du décor (les objets supposent une barre de 300 pixels au plus, `BARRE`, et une fenêtre d’au moins 1 700), le signet dessiné sur les réponses, le gris sous les images, la couleur des boutons et d’une suppression, les mots d’attente, les sons.
- Les boutons, les volets (planche, versions, fiche), la ligne d’attente et le clic droit du plugin `studio`, dans l’application pour Mac. Leurs essais simulent l’application.
- Le tirage, le contrôle de fadeur et l’exigence (`hooks/tirage.ts`, `fadeur.ts`, `exigence.ts`), avec Claude lui-même : à surveiller surtout, le temps et le quota pris par les recherches obligatoires.
- La mesure demandée par l’audit de fin (`hooks/audit.ts`). Avec Claude lui-même, le renvoi et la correction ont été vus une fois ; la commande de mesure, elle, attendait une autorisation que l’essai ne pouvait pas donner.
- L’atelier de lettres (`lettres.js`) et les mesures (`mesurer.js`), dans Chrome sur un Mac. Les essais passent par un navigateur sans fenêtre.
- La méthode de `hooks/methode.ts`, avec Claude lui-même. Ses phrases ont été comparées avec et sans, sur six demandes types, avec un autre modèle.

**Pièges de l’atelier.** `make-colors.js` est copié tel quel de l’outil `plugin-authoring` de Claude Code : recopie-le après une mise à jour, sans le modifier. Un message envoyé par un de nos boutons ne repasse pas par nos accroches : `message.ts` prépare donc les rappels lui-même, avec `depart.ts`.

**Autorisations, essayé le 30/12/2026.** Une petite tâche (dessiner, fabriquer un aperçu, supprimer un fichier d’export), une fois dans chaque mode, avec Claude lui-même : quatre demandes dans le mode de départ, aucune en mode Auto. `installer.sh` règle Auto et les mises à jour avant la première session : déclarer le studio dans `settings.json` ne l’installe pas, il faut `claude plugin install`. Le plugin n’approuve rien à la place de la personne, et ne change pas ce réglage sans qu’elle le demande : un `allow` à `tool.check` sauterait aussi le contrôle du mode Auto.

**Quatre accords seulement, essayé le 30/12/2026.** Claude avance sans demander, sauf pour : envoyer ou publier ; dépenser ; supprimer pour de bon ; confier à un service en ligne un fichier de client ou la photo d’une personne, ou installer l’extension d’un auteur inconnu. Même demande de rangement, trois fois par version, avec un autre modèle : l’ancienne consigne attendait deux accords, la nouvelle un seul, l’envoi du mail. Avec Claude, en mode Auto, une fois : renommage et mise à la corbeille sans question. N’ajoute pas d’accord dans un skill sans le rattacher à l’un de ces quatre cas.

**Garde-fou d’audace, essayé le 29/12/2026.** Une affiche peu lisible à corriger, trois fois avec chaque consigne, sur un autre modèle : avec l’ancienne, l’image était réduite trois fois sur trois ; avec la nouvelle, elle restait entière trois fois sur trois.

Quand un point est vérifié, retire-le de cette liste et note la version de macOS ou d’Adobe.
