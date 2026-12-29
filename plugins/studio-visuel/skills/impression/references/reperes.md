# Repères d’impression

Relevés le 29/12/2026. La fiche de l’imprimeur a toujours le dernier mot.

| Sujet | Repère | Source |
|---|---|---|
| Fond perdu | 2 à 3 mm selon le produit | [Exaprint](https://blog.exaprint.fr/6-erreurs-courantes-a-eviter-en-impression/) |
| Marge de sécurité | 3 mm au moins à l’intérieur de la coupe | même page |
| Images | 300 ppp à taille réelle. Une grande affiche vue de loin en demande moins : suivre le gabarit | même page |
| Texte noir | Noir seul à 100 % (C0 M0 J0 N100) | [Exaprint](https://blog.exaprint.fr/noir-ou-noir-riche-comment-choisir-le-bon-noir-pour-vos-impressions/) |
| Grand aplat noir | Noir riche, par exemple C60 M40 J40 N100 | même page |
| Papier couché | Profil **PSO Coated v3** (FOGRA51), encrage total de 300 %. Remplace ISO Coated v2 (FOGRA39), encore demandé par certains | [registre ICC](https://registry.color.org/profile-registry/PSOcoated_v3) |
| Papier non couché | Profil **PSO Uncoated v3** (FOGRA52), encrage total de 300 % | [registre ICC](https://registry.color.org/profile-registry/PSOuncoated_v3_FOGRA52) |
| Télécharger les profils | Gratuit, sans compte | [eci.org](https://eci.org/doku.php?id=en:downloads) |
| Norme du PDF | **PDF/X-4** garde les transparences et les profils. PDF/X-1a les aplatit et impose CMJN et tons directs : à réserver à l’imprimeur qui le réclame | [Ghent Workgroup](https://gwg.org/solutions/creating-pdfs/) |
| Pantone | Les nuanciers complets passent par l’extension Pantone Connect. Prix à vérifier sur son site | [pantone.com](https://www.pantone.com/pantone-connect) |
| Mention de l’imprimeur | Nom et adresse sur tout écrit rendu public, sauf « ouvrages de ville » comme les cartes de visite. Loi du 29 juillet 1881, article 3 | [Documentissime](https://www.documentissime.fr/actualites-juridiques/les-mentions-obligatoires-sur-les-flyers-tracts-publicitaires-1030.html), à confirmer sur Légifrance |

## Installer un profil sur le Mac

1. Télécharger le profil sur eci.org et ouvrir l’archive.
2. Dans le Finder : **Aller > Aller au dossier**, taper `~/Library/ColorSync/Profiles`, y déposer le fichier `.icc`.
3. Redémarrer InDesign ou Illustrator, puis choisir le profil dans **Édition > Couleurs**.

## Limites du script de contrôle

- La couleur du vectoriel est cherchée dans les pages, pas dans les effets imbriqués : un doute se lève dans Acrobat, avec **Aperçu de la sortie**.
- L’encrage est mesuré sur les douze premières pages. Sur un fichier contenant du RVB, c’est une estimation.
- La surimpression, les tons directs, le vernis et la découpe ne sont pas contrôlés.
