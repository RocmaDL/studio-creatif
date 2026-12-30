---
name: figma
description: "À utiliser avec Figma, FigJam ou un lien figma.com : lire une maquette, traiter les commentaires, contrôler ou créer variables, styles, composants et déclinaisons, passer une page dans Figma."
---

# Travailler avec Figma

Résultat attendu : une réponse tirée du vrai fichier, ou un ajout propre sur une page à part, qu’elle valide avant de l’utiliser.

## 1. Connaître sa formule

| Formule | Lecture par Claude | Écriture par Claude |
|---|---|---|
| Starter (gratuite), ou accès « View » et « Collab » | 20 appels par **mois** | Non |
| Professional, accès « Dev » | 200 par jour | Selon ses droits sur le fichier |
| Professional, accès « Full » | 5 000 par jour | Oui |

Relevé le 29/12/2026 sur [la page de Figma](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/). Demande-lui sa formule une fois, note-la dans `~/Studio-Claude/outils.md`.

Avec 20 appels par mois, une image exportée ou un PDF suffit souvent. Garde les appels pour ce qu’une image ne montre pas : variables, styles, commentaires.

## 2. Lire

1. Demande le lien d’**un cadre précis**, pas du fichier entier.
2. Regarde l’image du cadre, puis son contenu détaillé, puis ses variables. Trois appels suffisent en général.
3. Réponds avec ce que tu as vu : noms des calques, valeurs, écarts.

| Demande | Ce que tu rends |
|---|---|
| « Traite les commentaires » | Tableau : qui, quoi, ce que je propose, fait ou à décider |
| « C’est cohérent ? » | Couleurs, tailles et espacements hors du système, avec leur emplacement |
| « Prépare la fiche pour le développeur » | Skill `maquette-web`, dernière partie |
| « Fais la charte depuis ce fichier » | Skill `charte-graphique`, avec les valeurs lues |

## 3. Écrire

1. Dis en une phrase ce que tu crées et où, puis fais-le.
2. Enregistre une version nommée du fichier, ou travaille dans une copie. Crée une page **« Propositions Claude »** : ses pages à elle ne changent pas.
3. Utilise ses composants, ses styles et ses variables avant d’en créer. Calques nommés, mise en page automatique, vrais textes.
4. Procède par morceaux : un cadre, une capture, une correction, puis le suivant.
5. Ne supprime rien. Ne publie pas une bibliothèque : c’est elle qui le fait.

Le plugin officiel `figma` apporte des modes d’emploi détaillés pour écrire dans les fichiers. Charge son skill `figma-use` avant toute écriture. Il est volumineux : conseille de l’activer pendant les projets Figma et de le désactiver ensuite.

## 4. Sans écriture possible

- Un **SVG** propre se glisse dans Figma et reste modifiable. Garde les textes en texte et nomme les groupes.
- Une planche en image sert de référence à recopier.
- [Stitch](https://stitch.google.com), de Google, propose une copie vers Figma. Elle ne marche pas dans tous ses modes : essaie sur un écran avant d’y compter.

## 5. Contrôler

Compare la capture finale à la demande, à 100 %. Vérifie les textes longs, les contrastes (skill `audit-ux`), le nom des calques, et que rien n’a bougé hors de la page de propositions.
