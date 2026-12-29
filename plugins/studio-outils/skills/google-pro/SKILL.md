---
name: google-pro
description: "À utiliser pour profiter de Google AI Pro, ou pour Gemini, Google Flow, Google Pics, Gemini Notebook (ex-NotebookLM), Vids, Pomelli, Stitch, Antigravity, Fonts ou Trends : quel outil, quoi essayer."
---

# Tirer parti de Google AI Pro

Résultat attendu : le bon outil pour ce qu’elle fait **cette semaine**, essayé en dix minutes sur un vrai projet. Pas une visite du catalogue.

## 1. Partir du besoin

| Elle veut | Outil | À savoir |
|---|---|---|
| Créer ou corriger une image en discutant | **Google Pics** ([pics.new](https://pics.new)) ou **Gemini** | Pics sépare les éléments en calques et détoure. Interface en anglais |
| Une vidéo courte, un plan animé, un storyboard | **Google Flow** ([flow.google.com](https://flow.google.com)) | 50 crédits par jour, plus 1 000 par mois avec AI Pro |
| Monter une présentation vidéo avec voix off | **Google Vids** ([workspace.google.com](https://workspace.google.com/products/vids/)) | Voix off comprise, clips limités par mois |
| Digérer un gros brief, des PDF, une étude | **Gemini Notebook** ([notebook.google](https://notebook.google/)), ex-NotebookLM | Répond d’après les documents fournis, avec les passages cités |
| Une étude longue et sourcée | **Deep Research**, dans Gemini | Relis les sources une par une |
| Des idées de campagne à partir du site d’un client | **Pomelli** ([labs.google.com/pomelli](https://labs.google.com/pomelli)) | En anglais. Pistes à retravailler |
| Des écrans d’application ou de site | **Stitch** ([stitch.google.com](https://stitch.google.com)) | Pour explorer vite, puis reprendre dans Figma |
| Déléguer un travail en plusieurs étapes sur son Mac | **Antigravity** ([antigravity.google](https://antigravity.google)) | Compris dans AI Pro, voir plus bas |
| Une police, une tendance, une œuvre | **Google Fonts**, **Trends**, **Arts & Culture** | Gratuits, sans abonnement |

Les chiffres et les limites sont dans [references/outils.md](references/outils.md), avec leur source et leur date. Ces outils changent presque chaque mois : ouvre la page officielle avant d’affirmer qu’une fonction existe.

## 2. Trois premiers essais

Choisis **un** projet en cours et propose dans cet ordre, un par séance :

1. **Gemini Notebook** : y déposer le brief, les mails exportés et deux études. Demander « Qu’est-ce que le client n’a pas dit ? ». C’est l’outil qu’elle ne connaît sans doute pas et qui sert à chaque projet.
2. **Google Pics** : trois ambiances pour le même visuel, puis un détourage.
3. **Flow** : animer cinq secondes d’une image qu’elle a déjà créée.

Pour chacun : tu écris le prompt (skill `studio:ameliorer-prompt`), elle le colle, elle te montre le résultat, tu l’aides à corriger **une** chose.

## 3. Qui fait quoi, avec Claude

- **Claude** mène le projet : brief, recherche croisée, textes, contrôles, rangement, mémoire.
- **Google** fabrique des images et des vidéos, et interroge de gros paquets de documents.
- Un résultat de Gemini se vérifie comme n’importe quelle source.

## 4. Antigravity, le relais entre les deux

Son programme `agy` se lance depuis Claude et utilise l’abonnement Google, sans frais en plus.

**L’installer**, une seule fois. Elle colle ces deux lignes dans le Terminal, l’une après l’autre, puis choisit le compte Google qui porte l’abonnement :

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

```bash
agy login
```

`agy login --status` confirme la connexion, `agy usage` montre ce qui reste.

**S’en servir** :
- **Une image** : skill `studio-visuel:image-ia`, qui la crée et la range dans le projet.
- **Un deuxième regard créatif**, au début d’une identité, d’une affiche ou d’un site : demande-lui trois pistes avec le prompt de [references/outils.md](references/outils.md). Écarte les clichés, vérifie que les polices existent et que les contrastes tiennent, puis présente ce qui reste à côté de tes propres idées.
- **Un long document ou une recherche** à mener pendant que vous avancez sur autre chose.

Appelle-le ainsi, avec une demande complète : `agy -p "…" --print-timeout 5m < /dev/null`. Demande son accord avant de lui confier un fichier de client, et contrôle le résultat toi-même.

## 5. Ce qui n’existe plus

Whisk et ImageFX sont passés dans Flow, Mixboard et Opal ont fermé, NotebookLM s’appelle Gemini Notebook, et Gemini CLI ne fonctionne plus avec AI Pro. Un tutoriel qui en parle est périmé.

## 6. Avant de livrer une image ou une vidéo

Skill `image-ia` : droits, mention, filigrane. Note dans `~/Studio-Claude/outils.md` ce qu’elle a essayé, et si elle le garde.
