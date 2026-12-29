---
name: inspiration
description: À utiliser quand elle cherche des inspirations, des références ou une planche d’ambiance (Pinterest, Dribbble, Behance, « inspire-moi », moodboard), et pendant une direction artistique.
---

# Inspiration : regarder ailleurs, puis imaginer

Résultat attendu : une planche d’images à regarder, où chaque image a sa source et une raison d’être là, et trois envies à suivre.

Elle juge avec les yeux : une liste de liens ne suffit pas.

## 1. Ce que l’on cherche

Écris-le en une ligne : pour qui, sur quel support, et ce qui manque (une composition, une matière, une couleur, un ton). Si elle ne l’a pas dit, déduis-le du dossier et annonce-le.

Prépare des mots de recherche en français et en anglais, dans deux directions :

- **Le même métier** (« florist branding ») : on y voit ce que tout le monde fait. Ces images servent à s’en éloigner.
- **Un autre domaine, le même problème** : pour « vite fané », regarde les billets périmés, les affiches de concert de la veille, les étiquettes de marché. C’est là que se trouvent les bonnes surprises.

## 2. Aller voir

Ouvre les sites dans le navigateur de l’application et **regarde les images**. L’agent `studio:veilleur` lit du texte, il ne les voit pas.

| Site | Pour quoi | Accès, essayé le 29/12/2026 |
|---|---|---|
| Dribbble : `dribbble.com/search/florist-branding` | Logos, interfaces, illustrations. Beaucoup de projets fictifs, style très homogène | Sans compte |
| Behance : `behance.net/search/projects/florist%20branding` | Projets complets, du logo aux supports | Sans compte. Refuse les cookies |
| Are.na : `are.na/search/florist%20poster` | Collections de graphistes, images inattendues | Sans compte |
| Pinterest | Ambiances, matières, photos, tableaux déjà faits par elle | Bloque la recherche automatique |

**Pinterest** passe par Claude pour Chrome, où elle est connectée (skill `navigateur`), à son rythme : son tableau ou une recherche, sans tout faire défiler. Sans l’extension, demande-lui le tableau en captures. Si le site refuse, n’insiste pas : prends les autres.

D’autres adresses, par besoin, sont dans le skill `recherche`. Ouvre la page du projet pour chaque image retenue : tu y trouves l’auteur, le client et la date. Sur Are.na, remonte à la page d’origine ; si l’auteur reste introuvable, écris « auteur inconnu ». Relève l’adresse de chaque image, elle sert à la planche.

## 3. Imaginer avec Gemini

Les sites montrent ce qui existe. Gemini montre ce qui n’existe pas encore : **nos** idées, avant de les dessiner. Skill `studio-visuel:image-ia`, étape 3 : il utilise son abonnement Google.

- **Trois ou quatre images**, une par idée, au format du support. Le nombre d’images par tranche de cinq heures est limité.
- La consigne décrit une scène précise tirée du projet, le cadrage et la place vide, et finit par « aucune inscription ». « Affiche originale de fleuriste » ne rend qu’un cliché. « Un seau vide vu de dessus, trois tiges coupées, sol mouillé à la fin du marché, le seau coupé par le bord droit, grand vide à gauche » donne une piste.
- N’envoie pas l’image d’un autre créateur comme référence : le résultat serait une copie.
- Antigravity est absent, ou la limite est atteinte ? Continue avec les sites et dis-le. Un connecteur qui consomme des crédits demande son oui.

Ces images sont des esquisses. Elles donnent un cadrage, une lumière, une matière ; le visuel final se refait avec de vraies photos ou un vrai dessin.

## 4. La planche

Dans `inspiration/planche.html`, réunis huit à douze images en trois groupes. Une balise `<img>` par référence, lue à son adresse sur le site ; une image qui ne s’affiche pas se remplace par une capture. Même hauteur pour toutes, 420 pixels de large au plus (`object-fit: contain`), et des rangées qui passent à la ligne. Fabrique ensuite l’image avec `apercu.sh` (skill `direction-artistique`, étape 6, hauteur `auto`) et ouvre-la :

1. **Déjà partout** : deux ou trois, à éviter.
2. **À suivre** : quatre à six, dont la moitié au moins viennent d’un autre domaine.
3. **Imaginé avec Gemini** : trois ou quatre, avec ce mot écrit dessous.

Sous chaque image : l’auteur et le site, puis **ce que l’on en garde**, en une phrase (« le titre tassé dans un coin, le reste vide »). « Beau » ou « moderne » ne disent rien : nomme la composition, la couleur, la matière ou le ton.

La planche reste dans le dossier. Pour la montrer à un client, garde les noms des auteurs. Rien n’en est repris dans une création : on emprunte un principe à trois images différentes, jamais trois choses à la même.

## 5. Rendre

1. L’image de la planche, et les liens des projets.
2. **Trois envies** en une phrase chacune, reliées aux images par leur numéro. Dis laquelle te paraît la plus juste pour ce client.
3. Une question : quelles images lui parlent, et lesquelles la rebutent ?

Range ses goûts avec le skill `apprendre`. Pour en faire un visuel, continue avec `direction-artistique`.
