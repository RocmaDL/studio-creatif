---
name: identite-visuelle
description: À utiliser pour créer, moderniser ou juger un logo, une identité visuelle, une palette de couleurs, un choix de typographies ou un univers de marque.
---

# Identité visuelle

Résultat attendu : trois territoires défendables, puis un seul, éprouvé sur de vrais supports, dans des fichiers qu’elle reprend dans Illustrator.

C’est elle la graphiste. Ton rôle : ouvrir des pistes, chercher, construire des bases vectorielles, contrôler, préparer les déclinaisons. Laisse-lui le trait final.

## 1. Partir d’une position, pas d’un goût

Lis `plateforme-de-marque.md` ou `brief.md`. S’ils manquent, tire de la fiche du client le public, la différence et trois traits de caractère, avance avec eux, et écris-les en tête de ta réponse : « J’ai supposé… ». Sans fiche non plus, demande-les avant de dessiner.

**Vérifie le nom d’abord**, même si le client y tient : étape 4 du skill `plateforme-de-marque`. Une marque proche déposée pour la même activité se dit avant de dessiner, pas à la livraison.

## 2. Relever les codes du secteur

Cherche cinq à dix identités concurrentes et note dans un tableau : couleur dominante, type de logo, typographie, style d’image. Conclus par **deux listes** : ce que tout le monde fait, et la place libre.

Méfie-toi des réflexes : la feuille pour le bio, l’épi pour le pain, la bulle pour la communication, le duo crème et brun pour tout ce qui est artisanal.

## 3. Trois territoires

Cherche-les avec les étapes 1 à 4 du skill `studio:direction-artistique` : situation, déjà-vu, matière, douze idées. Ses étapes 5 à 8 règlent une affiche ou une page : laisse-les et continue ici. Dans le tableau du déjà-vu, n’écris ni noir ni blanc : ils servent seulement à étudier le logo. Une couleur que la fiche du client cite, celle de sa devanture ou d’un outil, reste permise : elle se relève sur place.

Pour chaque territoire, une seule idée porte tout :

| | Territoire A | Territoire B | Territoire C |
|---|---|---|---|
| L’idée en une phrase | | | |
| Principe du logo | | | |
| Typographies, avec licence | | | |
| Couleurs, avec leur raison | | | |
| Images et matières | | | |
| Ce que cela dit de la marque | | | |
| Le risque | | | |

Montre **deux planches** :

1. les trois logos en noir sur blanc, à la même taille, avec leur réduction à 64, 32 et 16 pixels : la couleur fait oublier la forme. Pour juger la plus petite, réduis-la avec `sips -Z 16`, puis agrandis-la à 320 pixels sur la planche avec `image-rendering: pixelated`. Cache les dessins : les trois noms ne se ressemblent pas, chacun a sa famille de lettres ;
2. les trois, en couleur, sur le support que les clients de la marque voient le plus.

Fais-leur passer ces épreuves et écris « réussie » ou « ratée » dans `direction.md`, avec ce que tu as vu. « Faible » et « passable » comptent comme ratée. **On ne montre que des territoires qui ont tout réussi** : corrige, ou remplace. Après trois dessins ratés, une idée quitte le logo : garde-la pour une phrase, une photo ou un détail de support, et pars d’un autre fait de la fiche. S’il ne reste que deux territoires, montre-les et dis pourquoi le troisième est tombé.

| Épreuve | Réussie si |
|---|---|
| Sans légende | confie chaque dessin seul, sans le nom ni le métier, à un agent qui n’a rien lu, avec cette question : « Que représente ce dessin ? Trois réponses, de la plus probable à la moins probable. » La première est ce que tu voulais dessiner, et aucune ne désigne un autre métier ou un bouton d’application. La petite marque y passe aussi |
| Au téléphone | il se décrit en une phrase courte, et la personne au bout du fil pourrait le dessiner |
| En retirant | nomme chaque partie du dessin et retire-la : l’idée tombe. Si elle tient, la partie ne revient pas. Trois parties au plus |
| À 16 pixels | on le reconnaît, ou une petite marque tirée de lui prend le relais |
| Une couleur, puis en négatif | rien ne disparaît |
| Le nom du concurrent à la place | cela sonne faux |
| Au milieu des logos du relevé | sur une page de travail qui ne sort pas du dossier, une balise `<img>` par logo concurrent, lue à son adresse sur leur site, et le tien, tous en gris et à la même hauteur. Compte-les : un logo absent se remplace par une capture de leur site. On trouve le tien du premier coup d’œil |
| Chaque partie | elle vient d’un fait de la marque |

Recommande un territoire, dis son point faible, puis attends son choix.

## 4. Le logo

Si le skill `logo-design` est installé, utilise-le pour les concepts, la construction en SVG et les tests : il est fait pour cela. Sinon, tiens ces règles :

- D’abord en noir, vectoriel, sans dégradé ni ombre, avec le moins de points possible.
- **Une écriture à la main vient d’une main.** Demande dix essais du mot au feutre, sur une feuille blanche, photographiés d’aplomb. En attendant, montre le principe avec des lettres franches. Une police qui imite l’écriture, un ruban ou une déchirure dessinés font aussitôt « modèle tout prêt ».
- Il se reconnaît à 16 pixels, en une seule couleur, en négatif, en broderie.
- Ouvre l’aperçu et regarde-le vraiment : jonctions, équilibre, lettres ambiguës, lecture à l’envers.
- Livre un SVG aux calques nommés, qu’elle ouvre dans Illustrator. **Les lettres y sont des tracés**, sinon elles changent de police sur un autre ordinateur. Dans Illustrator : **Texte**, puis **Vectoriser** (⇧⌘O), et le Pathfinder pour souder ou évider. Sans Illustrator, fabrique `logo.pdf` avec `apercu.sh` (skill `studio:direction-artistique`), puis `pdftocairo -svg logo.pdf logo.svg`, et range les tracés dans des groupes nommés (`<g id="symbole">`), qu’Illustrator affiche sous ce nom ; `pdftocairo` vient avec `poppler`, skill `mac`.
- Cherche les ressemblances : recherche d’image inversée, et [TMview](https://www.tmdn.org/tmview/), où l’appareil photo compare un dessin aux marques déposées. Elle y dépose l’image elle-même, car le logo n’est pas encore public. Préviens que ce n’est pas une garantie juridique.

## 5. Les couleurs

Cinq au plus : une dominante, une ou deux d’appui, un foncé, un clair. Contrôle-les au lieu de les supposer lisibles :

```bash
osascript -l JavaScript "${CLAUDE_SKILL_DIR}/scripts/couleurs.js" contraste "Vert four=#1d3b2a" "Craie=#eef1ec"
```

La commande donne la lisibilité de chaque paire et les couleurs que des personnes daltoniennes confondent. Quand la palette est validée, crée le nuancier qui s’ouvre dans Illustrator, InDesign et Photoshop :

```bash
osascript -l JavaScript "${CLAUDE_SKILL_DIR}/scripts/couleurs.js" ase "Vert four=#1d3b2a" "Craie=#eef1ec" | base64 --decode > palette.ase
```

N’annonce jamais une valeur CMJN calculée de tête : elle se lit dans Illustrator avec le profil de l’imprimeur. Un Pantone se choisit sur un nuancier papier.

## 6. Les typographies

- Deux familles au plus. Vérifie la licence pour le logo, l’imprimé, le web et le client.
- Compose « À l’été, Œuvre n° 12, 24,50 € » : accents, ligature, chiffres et euro doivent être beaux.
- Prévois une police de secours pour les mails et les documents du client.
- Pour des polices libres : [Velvetyne](https://velvetyne.fr), [Google Fonts](https://fonts.google.com). Avec le connecteur Adobe : skill `adobe-fonts`.

## 7. Éprouver avant de valider

Applique le territoire choisi sur **cinq vrais supports du client**, avec de vrais textes : ceux de sa liste d’abord ; sans liste, enseigne, étiquette, story, facture et vêtement. Un logo qui ne tient que sur fond blanc centré n’est pas fini. Fais relire par l’agent `studio:critique-visuelle`.

Suite logique : le skill `charte-graphique`.
