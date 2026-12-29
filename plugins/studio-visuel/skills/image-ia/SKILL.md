---
name: image-ia
description: À utiliser pour créer, retoucher ou choisir une image ou une vidéo faite par IA (Firefly, Gemini, Google Pics, Flow, Midjourney), ou pour savoir si l’on a le droit de l’utiliser chez un client.
---

# Images créées par IA, propres et utilisables

Résultat attendu : une image choisie, retouchée, dont on sait dire d’où elle vient et si le client peut l’utiliser.

## 1. L’IA est-elle la bonne réponse ?

| Besoin | Réponse |
|---|---|
| Montrer le vrai produit, le vrai lieu, la vraie équipe | **Une photo réelle.** L’IA nettoie le fond ou prolonge le cadre, elle n’invente pas le produit |
| Une affiche, une couverture, un visuel de marque | D’abord l’idée, avec le skill `studio:direction-artistique`. L’IA fournit ensuite une matière ou un objet seul |
| Une ambiance, une texture, une illustration | IA |
| Un logo | Des recherches en IA, puis un dessin vectoriel fait par elle (skill `identite-visuelle`) |
| Un visuel avec du texte | Image sans texte, puis titre posé dans Illustrator, InDesign ou Figma |

## 2. Choisir l’outil

Regarde ce qu’elle possède dans `~/Studio-Claude/profil.md`, puis vérifie en ligne que l’outil existe toujours et ce que son offre comprend.

- **Adobe Firefly** (Photoshop, Illustrator, Firefly) : prolonger, remplir, remplacer, vectoriser. À privilégier pour un client prudent.
- **Google Pics ou Gemini** : créer, puis corriger en discutant. Google Pics travaille par calques et sait détourer.
- **Google Flow** : courtes vidéos, à partir d’un texte ou d’une image.
- **Un connecteur branché ici** (Adobe, Figma, Canva) : lance la création toi-même. Si elle consomme des crédits, ou si tu ne sais pas, dis combien d’images tu prévois et ce que tu connais du coût, puis attends son oui avant de lancer. Ce oui vaut pour ce lot, pas pour le suivant.
- **Antigravity**, avec Google AI Pro : crée l’image depuis ici, sans ouvrir de site (étape 3).

Écris la consigne d’après [references/consignes.md](references/consignes.md) : une scène, une lumière, un cadrage, la place du titre.

## 3. Créer depuis Claude avec son abonnement Google

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/gemini-image.sh" --etat
bash "${CLAUDE_SKILL_DIR}/scripts/gemini-image.sh" --nom vitrine-levain --ratio 16:9 --consigne-fichier consigne.txt
```

- Formats : `1:1`, `2:3`, `3:2`, `3:4`, `4:3`, `9:16`, `16:9`. Ajoute `--reference photo.jpg` pour partir d’une image, trois au plus. Laisse cinq minutes à la commande.
- Ses images de référence partent chez Google. Demande son accord pour une photo de client ou de personne.
- L’image fait environ 1 million de pixels (1344 × 756 en 16:9) : bien pour un écran, 11 cm de large à 300 ppp sur papier.
- Compte une dizaine d’images par tranche de cinq heures. C’est un constat de décembre 2026, Google ne publie pas ce chiffre.
- **Code 3 ou 4** : Antigravity est absent ou déconnecté, voir le skill `google-pro`. **Code 10** : limite atteinte, passe par Google Pics ou Firefly. **Code 11** : serveurs saturés, un seul nouvel essai.

## 4. Produire, puis trier sans pitié

1. Quatre essais au plus, en ne changeant **qu’une chose** à la fois.
2. Ouvre chaque image avant d’en parler. Regarde à 100 % : mains, dents, reflets, ombres, textures répétées, faux texte, faux logo, bâtiment ou personne reconnaissable.
3. Une image « trop parfaite » se voit. Ramène du réel : une matière, une imperfection, une lumière cohérente avec les autres photos du client.
4. Vérifie la taille pour l’usage final. Un agrandissement par IA invente des détails : à éviter sur un produit ou un visage.

## 5. Les droits, en clair

Détails et sources dans [references/droits.md](references/droits.md). Donne-lui la réponse courte :

- **Commercialisable ?** Lis les conditions de l’outil **et du modèle choisi** : dans Firefly, les modèles d’Adobe et les modèles partenaires n’ont pas les mêmes garanties.
- **Protégée par le droit d’auteur ?** Rien n’est assuré pour une image obtenue par un simple prompt. Ne promets jamais une exclusivité au client.
- **À signaler ?** Oui si elle est réaliste et peut faire croire à une vraie personne, un vrai lieu ou un vrai événement.
- **Personne réelle, œuvre, marque, « dans le style de » un artiste vivant** : non, sauf autorisation écrite.

## 6. Garder une trace

Ajoute une ligne à `images-ia.md` dans le dossier du projet :

| Date | Fichier | Outil et modèle | Prompt | Retouches | Usage | Mention |
|---|---|---|---|---|---|---|

Ce tableau répond au client qui demande « vous avez utilisé l’IA ? ». Propose une phrase pour le devis : « Certaines images peuvent être créées ou retouchées avec une IA ; la liste vous est remise avec les fichiers. »
