---
name: visuel-social
description: À utiliser pour créer, décliner ou contrôler un visuel destiné à Instagram, Facebook, LinkedIn, Pinterest, TikTok, YouTube, X ou une fiche Google (post, story, carrousel, bannière, miniature).
---

# Visuels pour les réseaux

Résultat attendu : un visuel compris en une seconde sur un téléphone, au bon format partout où il sera publié.

## 1. Avant de dessiner

1. Quel réseau, quel emplacement, organique ou publicité ? Si ce n’est pas dit, suppose et annonce-le.
2. Ouvre [references/formats.md](references/formats.md). Les réseaux changent leurs formats plusieurs fois par an : si la ligne est marquée « à revérifier » ou date de plus de trois mois, contrôle-la sur la page officielle.
3. Écris **le message en une phrase**. Tout ce qui ne la sert pas va dans la légende.

## 2. Composer pour un écran de téléphone

Si le visuel appartient à une série ou suit une charte, reprends leur grille. Sinon, cherche l’idée et la mise en page avec le skill `studio:direction-artistique`.

- Un seul élément dominant : l’objet, le visage ou le mot. Pas les trois.
- Texte court sur l’image. Vérifie-le sur un aperçu de 360 pixels de large, la largeur courante d’un téléphone.
- Rien d’important sous les boutons et les textes de l’application (bas et côté droit des vidéos, haut et bas des stories).
- Carrousel : la première image donne envie, chaque image porte une idée, la dernière dit quoi faire.
- Les visuels d’une même marque se reconnaissent sans le logo : même grille, mêmes polices, même traitement des photos.

## 3. Décliner

**Un visuel avec du texte se recompose** pour chaque format, dans son fichier d’origine (Illustrator, InDesign, Figma, Adobe Express) : on déplace le titre, on change la taille, on garde l’ordre de lecture. Avec le connecteur Adobe, essaie le skill `adobe-create-social-variations`.

**Une photo ou un visuel sans texte se décline par script**, sans toucher à l’original :

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/decliner.sh" --image visuel.png --formats "instagram story linkedin pinterest"
```

`--liste` montre les formats. `--mode remplir --point haut` recadre au lieu d’ajouter un bord. `--fond "#f3e9d7"` impose une couleur.

## 4. La publication complète

Pour chaque réseau : le visuel, la légende (skill `redaction`), un **texte de remplacement** qui décrit l’image à une personne qui ne la voit pas, et l’heure ou le jour si un calendrier existe. Signale une image réaliste créée par IA avec l’option prévue par le réseau (skill `image-ia`).

## 5. Contrôler

- [ ] Dimensions et poids mesurés, pas supposés
- [ ] Lisible à 360 pixels de large
- [ ] Rien de coupé dans l’affichage en grille ou en rond
- [ ] Contraste du texte : 4,5 pour 1 au minimum
- [ ] Fichiers nommés `client-sujet-reseau-largeurxhauteur`

Ne publie jamais à sa place sans son accord écrit dans la conversation.
