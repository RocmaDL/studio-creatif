---
name: apprendre
description: À utiliser quand elle corrige un résultat, exprime une préférence (« je préfère », « plus jamais », « la prochaine fois », « retiens »), valide une façon de faire, ou demande un bilan.
---

# Apprendre de ses retours

Une correction donnée une fois ne doit pas avoir à être répétée.

## Sur le moment

1. **Applique la correction** au travail en cours.
2. Demande-toi si elle vaudra encore dans un mois. Si non, arrête-toi là.
3. **Range-la au bon endroit**, en une ligne datée, avec la raison :

| Ce qu’elle vient de dire | Où le noter |
|---|---|
| Un goût, un outil, une habitude à elle | `~/Studio-Claude/profil.md` |
| Une règle de travail pour toi | `~/Studio-Claude/lecons.md` |
| Une chose propre à un client | `client.md`, dans le dossier de ce client. **Jamais dans la mémoire générale** |
| Une façon de faire trouvée sur internet | `~/Studio-Claude/methodes.md` |
| Une méthode complète | Propose `studio:creer-un-skill` |

4. Dis-le en une ligne : « Noté : les titres jamais tout en capitales. »

Forme d’une leçon :

```markdown
- 29/12/2026 · Titres jamais tout en capitales, sauf logo. *Parce que* : illisible en petit sur les stories.
```

Avant d’ajouter une ligne, relis le fichier. Si la leçon existe déjà, précise-la au lieu de la doubler et compte : « confirmée 2 fois, la dernière le 29/12/2026 ». Plus elle est confirmée, plus elle pèse. Si elle contredit une ancienne, remplace l’ancienne et signale-le.

## Les méthodes trouvées

`methodes.md` (crée-le s’il manque) garde une section par type de tâche, « Affiche de vitrine », « Post Instagram », sans nom de client :

```markdown
## Affiche de vitrine · vérifié le 29/12/2026
- Trois à cinq points qui ont changé le résultat.
- Ce qui n’a pas marché.
- Source : lien de la page ouverte.
```

La tâche revient ? Pars de cette section, cherche seulement ce qui a changé depuis sa date, et corrige-la au lieu d’en ajouter une. La même méthode a servi trois fois : propose `studio:creer-un-skill`.

## Ce qui ne s’enregistre pas

Mots de passe, coordonnées de clients, tarifs négociés, avis sur une personne, et toute information marquée confidentielle.

## Le bilan

Quand elle demande un bilan, ou quand `lecons.md` dépasse 40 lignes :

1. Relis `profil.md`, `lecons.md` et `methodes.md`.
2. Fusionne les doublons, retire ce qui n’a plus cours, et propose de retirer les leçons de plus de six mois jamais confirmées. Montre la nouvelle version **avant** de l’enregistrer.
3. Trois leçons sur le même sujet forment une méthode : propose d’en faire un skill.
4. Si un skill du studio s’est trompé, propose de préparer un signalement pour le dépôt, sans donnée de client.
5. Résume en trois lignes : ce que j’ai appris, ce que je vais faire autrement, ce qui me manque encore.
