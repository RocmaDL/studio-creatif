---
name: veille
description: À utiliser quand elle demande ce qu’il y a de neuf, si un meilleur outil existe, comment rester à jour, veut mettre à jour ses extensions, ou programmer une veille régulière.
---

# Veille : rester à jour sans y passer sa vie

Une veille utile tient en cinq nouvelles, toutes essayables.

## Faire le point

1. Lis `~/Studio-Claude/veille.md` : la date du dernier passage et ce qui a déjà été signalé. Lis aussi `profil.md` pour connaître ses outils.
2. Confie la recherche à l’agent `studio:veilleur` : ce qui a changé **depuis cette date**, pour ses outils à elle. Sources officielles d’abord :

| Sujet | Où regarder |
|---|---|
| Claude et Claude Code | code.claude.com/docs/en/changelog, claude.com/blog |
| Adobe | blog.adobe.com, notes de version des logiciels qu’elle utilise |
| Figma | figma.com/blog, figma.com/release-notes |
| Google | blog.google (Labs, Workspace, Gemini), workspaceupdates.googleblog.com |
| Notion, Canva | notion.com/releases, canva.com/newsroom |
| Droit et accessibilité | cnil.fr, digital-strategy.ec.europa.eu, accessibilite.numerique.gouv.fr |

3. Ne garde que ce qui change son travail. Pour chaque nouveauté : ce que c’est, ce qu’elle y gagne, le prix ou le compte nécessaire, un essai de cinq minutes, le lien.
4. Signale aussi **ce qui disparaît** : un outil arrêté oblige à récupérer ses fichiers à temps.
5. Écris le résumé dans `~/Studio-Claude/veille.md`, avec la date du jour en première ligne sous la forme `Dernier passage : AAAA-MM-JJ`.

## Mettre à jour les extensions

**Le studio.** `command -v claude` dit si la commande existe. Si oui :

```bash
claude plugin marketplace update studio-creatif && claude plugin list
```

Puis une commande `claude plugin update NOM@studio-creatif` par plugin installé ; ajoute `--scope project` pour ceux que la liste montre dans un projet. Dis ce qui a changé. La nouvelle version sert dès la conversation suivante. Sans la commande, elle retire le plugin et le rajoute dans la fenêtre des plugins, bouton **+**.

**La mise à jour automatique** est éteinte pour tout ce qui ne vient pas d’Anthropic. Pour l’allumer, copie d’abord `~/.claude/settings.json`, puis ajoute `"autoUpdate": true` dans `extraKnownMarketplaces`, `studio-creatif`, à côté de `source` ([réglage officiel](https://code.claude.com/docs/en/settings-reference#extraknownmarketplaces)). L’application se ferme et se rouvre ensuite.

**Les skills des autres.** Rien ne se met à jour sans que son contenu ait été relu : ceux que propose le studio sont figés sur une version contrôlée.

## Corriger le studio

Si une nouveauté contredit un skill (« vérifié le… » dépassé, outil arrêté, prix changé), dis-le clairement, utilise l’information récente, et note l’écart dans `lecons.md`.

Après la sortie d’un nouveau modèle de Claude, propose-lui de taper `/doctor prompt-audit` : la commande signale les consignes devenues inutiles dans sa mémoire et ses skills, et ne change rien sans accord.

## Programmer la veille

Dès qu’elle veut une veille régulière, crée une tâche planifiée dans l’application (page **Scheduled** ou **Routines**), le lundi matin par exemple. Consigne à coller :

```text
Fais ma veille avec le skill studio:veille. Cinq nouveautés au maximum, sur mes outils, essayables cette semaine. Ajoute ce qui va disparaître. N’installe rien et n’envoie rien : écris seulement le résumé dans ~/Studio-Claude/veille.md et montre-le-moi.
```

Une tâche locale ne tourne que si le Mac est allumé et l’application ouverte. Dis-lui le jour, l’heure et comment l’arrêter.
