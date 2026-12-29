---
name: audit-ux
description: "À utiliser pour évaluer un site, une page, une application ou une maquette : ergonomie, conversion, lisibilité, contraste, accessibilité, RGAA, WCAG, version mobile."
---

# Audit d’expérience et d’accessibilité

Résultat attendu : dix constats prouvés au maximum, classés par ce qu’ils coûtent au visiteur, avec la correction de chacun.

## 1. Fixer le cadre

Trois informations suffisent : le site ou le fichier, le **public**, l’**action attendue**. Si l’une manque, déduis-la de la page et annonce-la.

## 2. Vivre le parcours

Ouvre la page dans le navigateur de l’application, en largeur de téléphone d’abord. Tente l’action comme un visiteur pressé, et note chaque hésitation avec une capture. Ne remplis pas de vrai formulaire et n’achète rien.

Refais le chemin au clavier seul (touche Tab), puis avec la page agrandie à 200 %.

## 3. Mesurer ce qui se mesure

| Contrôle | Seuil | Comment |
|---|---|---|
| Contraste du texte | 4,5 pour 1 ; 3 pour 1 pour un grand titre | Script ci-dessous |
| Contraste des boutons, champs et pictogrammes | 3 pour 1 | Script ci-dessous |
| Taille des zones à toucher | 24 × 24 px au minimum, 44 × 44 px conseillés | Mesure dans la page |
| Images porteuses de sens | Texte de remplacement utile | Lecture de la page |
| Titres | Un niveau 1, puis un ordre logique | Lecture de la page |
| Champs | Étiquette visible, erreur expliquée en mots | Essai |
| Vitesse et stabilité | Rapport de [PageSpeed Insights](https://pagespeed.web.dev/) | Adresse publique seulement |

```bash
osascript -l JavaScript "${CLAUDE_SKILL_DIR}/scripts/couleurs.js" contraste "Texte=#6b7280" "Fond=#ffffff" "Bouton=#e4572e"
```

## 4. Rendre

1. **Le verdict**, en deux phrases : l’action attendue est-elle facile, et qu’est-ce qui la gêne le plus ?
2. **Les constats**, du plus coûteux au plus léger :

| N° | Où (capture) | Ce que vit le visiteur | Preuve | Correction | Effort |
|---|---|---|---|---|---|

3. **Trois choses qui marchent**, à garder.
4. **Par quoi commencer** : les corrections faites en moins d’une heure.

Sépare toujours un **fait mesuré** d’un **avis**. « Contraste de 2,8 pour 1 » est un fait. « Le ton est froid » est un avis, à formuler comme tel.

## 5. Accessibilité : ce que l’on peut dire

- Référence en France : le [RGAA](https://accessibilite.numerique.gouv.fr/), version 4.1.2 et ses 106 critères au 29/12/2026. La version 5 est annoncée pour fin 2026 : vérifie laquelle est en vigueur.
- Depuis le 28 juin 2025, les sites de vente en ligne aux particuliers doivent être accessibles. Les microentreprises de services en sont exemptées. Vérifie le cas du client sur [la fiche officielle](https://entreprendre.service-public.gouv.fr/actualites/A18669).
- Un contrôle rapide ne vaut pas un audit de conformité. N’écris jamais « site conforme au RGAA » à partir de cette grille.
