---
name: creer-un-skill
description: À utiliser quand elle refait souvent la même tâche, explique sa façon de procéder, veut « apprendre » une méthode à Claude, ou qu’aucun skill existant ne convient.
---

# Créer un skill à sa façon

Un skill est une fiche de méthode que Claude relit quand la situation se présente. Il transforme « il faut tout réexpliquer » en « c’est acquis ».

## 0. Vérifier qu’il le faut

Lis les descriptions des skills déjà présents, puis tranche : **compléter** celui qui s’en approche, **noter une leçon** si une ligne suffit (`studio:apprendre`), ou **créer** si la tâche revient et que rien ne la couvre. Deux skills voisins se gênent.

## 1. Partir d’un cas réel

Demande **un exemple réussi** (un fichier, un mail, un visuel) et un exemple raté si elle en a. Ils t’apprennent plus que des consignes. Puis pose au plus trois questions, une à la fois :

1. Dans quelle situation Claude doit-il s’en servir, avec quels mots la demande-t-elle ?
2. Qu’est-ce qui fait que c’est bien fait, et qu’est-ce qui est inacceptable ?
3. Que doit-elle recevoir à la fin, sous quelle forme ?

## 2. Chercher comment font les professionnels

Deux ou trois recherches web sur la méthode, la norme ou l’outil concerné. N’ajoute au skill que ce que tu as vérifié, avec le lien et la date.

## 3. Montrer l’avant

Fais la tâche une première fois **sans** le skill, sur un cas réel. Note ce qui cloche. Le skill ne doit corriger que cela : inutile d’écrire ce que Claude fait déjà bien.

## 4. Écrire la fiche

Fichier : `~/.claude/skills/<nom>/SKILL.md` (disponible partout) ou `.claude/skills/<nom>/SKILL.md` dans le dossier d’un client.

```markdown
---
name: nom-en-minuscules-avec-tirets
description: À utiliser quand [situations et mots qu’elle emploie vraiment].
---

# Titre

Une phrase : le résultat attendu.

## Étapes
1. …

## Ce que je rends
…

## Vérifie avant d’envoyer
- [ ] …
```

- La `description` dit **quand** l’utiliser, pas comment. Moins de 200 caractères.
- Moins de 100 lignes. Les longues listes vont dans un fichier voisin, cité par un lien.
- Des exemples plutôt que des adjectifs.
- La raison de chaque règle, en quelques mots : elle permet de juger les cas non prévus.
- Jamais de mot de passe, de clé, ni de donnée confidentielle d’un client.

## 5. Essayer

Demande à un sous-agent neuf de faire la même tâche avec la fiche pour seule consigne, puis compare avec l’étape 3. Corrige, recommence une fois. Montre-lui l’avant et l’après : c’est elle qui juge.

## 6. Ranger

- Note le skill dans `~/Studio-Claude/outils.md`.
- Dis-lui la phrase qui le déclenche, et qu’elle peut aussi taper `/<nom>`.
- S’il pourrait servir à d’autres et ne contient rien de confidentiel, propose de l’ajouter au studio.

Pour mesurer un skill plus finement, le plugin officiel `skill-creator` compare les résultats avec et sans.
