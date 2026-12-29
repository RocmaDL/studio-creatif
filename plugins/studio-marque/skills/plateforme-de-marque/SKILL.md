---
name: plateforme-de-marque
description: "À utiliser pour créer ou clarifier une marque avant le visuel : positionnement, valeurs, personnalité, promesse, histoire, slogan, choix d’un nom, disponibilité d’un nom."
---

# Plateforme de marque

Résultat attendu : une page que le client signe, et qui permet de trancher tous les choix visuels suivants.

## 1. Écouter et observer

1. Relis `brief.md`, les mails, l’existant. Fais une fiche de ce que le client **dit** et de ce qu’il **fait**.
2. Cherche en ligne trois à cinq concurrents directs, et un acteur d’un autre secteur qui parle au même public. Pour chacun : la promesse affichée, la preuve, le ton, les couleurs. Confie-le à l’agent `studio:veilleur` si le secteur est vaste.
3. Lis les avis de clients : leurs mots exacts valent mieux que ceux de la marque.

Pose ensuite au client, par l’intermédiaire de la personne, les questions restées sans réponse. Une à la fois. La plus utile : « Qu’est-ce que vos clients perdraient si vous fermiez demain ? »

Une réponse vague (« la qualité », « l’humain ») en appelle une autre : « Racontez-moi la dernière fois où cela s’est vu. » Note ses mots exacts entre guillemets, à part de ce que tu en déduis.

## 2. Prendre position

Écris trois positionnements vraiment différents, avec ce modèle :

> Pour **[public précis]** qui **[situation ou besoin]**, **[marque]** est **[catégorie]** qui **[différence]**, parce que **[preuve vérifiable]**.

Épreuve : remplace le nom par celui d’un concurrent. Si la phrase reste vraie, recommence. Recommande une position et dis ce qu’elle oblige à abandonner.

## 3. Donner un caractère

Trois traits, pas cinq. Chacun avec sa limite et ses effets :

| Trait | Mais pas | Dans les mots | Dans l’image |
|---|---|---|---|
| Direct | brutal | Phrases courtes, on dit le prix | Une idée par page, titres francs |

Les valeurs s’écrivent en actes : « On indique toujours l’origine de la farine » plutôt que « Transparence ».

## 4. Trouver un nom, ou vérifier celui du client

Le client a déjà un nom ? Fais les points 3 et 4 avec ce nom, puis dis-lui ce que tu trouves.

1. Trente idées réparties en cinq familles : descriptif, évocateur, inventé, nom de personne ou de lieu, détourné.
2. Élimine ce qui se prononce mal au téléphone, s’écrit de deux façons ou ressemble à un concurrent.
3. Tape le métier sur [TMclass](https://tmclass.tmdn.org/ec2/) dans le navigateur : il donne le numéro de sa classe (accordage de piano : 37). Puis lance un premier tri sur les cinq meilleurs :

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/verifier-nom.sh" --classes N,N "Nom 1" "Nom 2" "Nom 3"
```

4. Pour les deux ou trois finalistes, ouvre dans le navigateur les liens TMview que le script affiche, un par classe : la France, l’Europe et l’international, les noms les plus proches d’abord. Lis la première page et note ceux qui se ressemblent à l’œil **ou à l’oreille**, avec leur date, leurs classes et leur numéro. Cherche aussi le nom exact sur [data.inpi.fr](https://data.inpi.fr). Ces deux sites refusent la lecture automatique.
5. Présente chaque finaliste en situation : au téléphone, sur une enseigne, dans une adresse mail.

Dépôt à l’INPI : 190 € pour une classe, 40 € par classe en plus, protection de 10 ans renouvelable ([tarifs](https://www.inpi.fr/realiser-demarches/propriete-intellectuelle/deposant-et-cout-dune-marque), relevés le 29/12/2026). La base gratuite ne montre que les marques identiques : dis clairement que tu fais un premier tri, pas une recherche juridique, et conseille la recherche d’antériorités de l’INPI ou un conseil en propriété industrielle avant le dépôt.

## 5. Ce que je rends

`plateforme-de-marque.md`, une page :

```markdown
# [Marque] : plateforme
**En une phrase** : …
**Pour qui** : …            **Contre quoi** : …
**Promesse** : …            **Preuves** : …
**Caractère** : trait, mais pas… (×3)
**Ce que l’on fait toujours / jamais** : …
**Histoire** : 80 mots, avec un fait daté et un détail concret
**Slogan** : trois propositions, dont une recommandée
**Vocabulaire** : mots à nous, mots à éviter
```

Relis avec cette question : quel choix de couleur, de typographie ou d’image cette page interdit-elle ? Si la réponse est « aucun », la page est trop molle.

Suite logique : le skill `identite-visuelle`.
