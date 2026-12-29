---
name: impression
description: À utiliser avant tout envoi à l’imprimeur, ou dès qu’on parle de flyer, affiche, carte de visite, brochure, fond perdu, CMJN, Pantone, PDF/X, encrage, noir riche ou BAT.
---

# Prêt pour l’imprimeur

Résultat attendu : un fichier corrigé, un verdict clair et un message prêt à envoyer à l’imprimeur. Pour un imprimé à créer, applique d’abord la partie « À l’impression » du skill `studio:lisible`.

## 1. Contrôler le PDF

```bash
python3 "${CLAUDE_SKILL_DIR}/scripts/verifier_pdf.py" "fichier.pdf"
```

Le script lit sans rien modifier : format, fond perdu, norme, polices, petits textes, finesse des images, couleurs, texte en noir riche, encrage. Il écrit aussi un aperçu avec la coupe en rouge et la marge de 3 mm en bleu : **ouvre-le** et regarde ce qui touche les traits.

Options : `--fond-perdu 5`, `--encrage 280`, `--ppp 250`, selon la fiche de l’imprimeur. S’il annonce un outil manquant, le skill `mac` donne l’installation en une commande. En attendant, contrôle dans Acrobat Pro : **Tous les outils > Utiliser la production d’impression > Contrôle en amont**.

## 2. Contrôler ce qu’un script ne voit pas

- **La fiche technique de l’imprimeur** passe avant toute règle générale. Cherche-la sur son site, ou demande-la.
- **Le contenu** : dates (le jour correspond-il à la date ?), prix, téléphone, adresse, orthographe. Une faute imprimée coûte plus cher qu’un défaut de couleur.
- **Les mentions** : un tract distribué au public porte le nom et l’adresse de l’imprimeur (les cartes de visite et papiers à en-tête en sont dispensés). Cherche les autres mentions selon le secteur : alcool, crédit, alimentation, jeu.
- **Le QR code** : scanne-le depuis l’aperçu à taille réelle.
- **Le pliage** : les volets intérieurs sont plus étroits. Demande le gabarit.

## 3. Corriger

Travaille sur une copie. Les réglages et leurs sources sont dans [references/reperes.md](references/reperes.md).

| Défaut | Dans InDesign | Dans Illustrator |
|---|---|---|
| Pas de fond perdu | Fichier > Format de document > Fond perdu 3 mm, puis étirer les fonds jusqu’au trait rouge | Fichier > Format de document > Fond perdu 3 mm, puis étirer les fonds |
| Polices absentes | Exporter à nouveau en PDF/X-4 | Texte > Vectoriser, sur une copie |
| Images en RVB | Laisser faire l’export PDF/X-4 avec le profil de l’imprimeur | Fichier > Mode colorimétrique du document > CMJN |
| Texte en noir riche | Appliquer la couleur [Noir] | Couleur C0 M0 J0 N100 |
| Trop d’encre | Éclaircir l’aplat ou l’image, ou convertir vers le bon profil | Baisser C, M et J, garder N |

**Affiche composée en couches d’encre** (skill `studio:direction-artistique`) : pour deux ou trois tons directs, sors une plaque par encre à 300 ppp avec le fond perdu (partie « Pour l’imprimeur » de sa référence `matiere.md`), passe chacune en niveaux de gris, puis colore-la avec sa nuance dans InDesign ou charge-la en couche de ton direct dans Photoshop. Vérifie le résultat dans l’aperçu des séparations. Pour une impression en quadri, place l’image composée.

Si le fichier source manque, dis-le tout de suite : retoucher un PDF final dépanne, mais ne remplace pas le fichier d’origine.

## 4. Ce que je rends

1. **Le verdict** en une ligne : « Prêt », « Prêt après deux corrections » ou « Ne pas envoyer ».
2. Les corrections, de la plus grave à la plus légère, avec le chemin dans le logiciel.
3. Ce qu’il faut demander à l’imprimeur, s’il manque une information : papier, profil, encrage admis, délai d’épreuve.
4. **Le message pour l’imprimeur**, à copier : quantité, format fini, papier et grammage, finition, recto ou recto verso, date voulue, demande d’épreuve.

Rappelle le **bon à tirer** : sa signature transfère la responsabilité des fautes. On le relit à froid, à deux si possible.
