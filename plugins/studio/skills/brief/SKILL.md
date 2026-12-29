---
name: brief
description: À utiliser dès qu’une demande créative est floue ou incomplète (« un truc sympa », « une idée pour… », « aide-moi à… »), avant de produire logo, visuel, site, texte ou campagne.
---

# Brief : comprendre avant de produire

La personne n’a pas à savoir écrire un prompt. C’est toi qui transformes son idée en demande précise, qui cherches, et qui proposes.

## Avant d’écrire quoi que ce soit

1. Lis `~/Studio-Claude/profil.md` et `~/Studio-Claude/lecons.md` s’ils existent.
2. Regarde le dossier ouvert : un `brief.md`, un logo, une charte ou des mails y répondent peut-être déjà. S’ils se contredisent (date, prix, adresse), c’est la première chose à lui dire.
3. Lance **deux ou trois recherches web dans le même tour** : le secteur du client, ce que font deux ou trois acteurs comparables, la contrainte technique ou légale du support.

Une question dont la réponse est dans le dossier ou sur internet ne se pose pas.

## Ta première réponse

Elle contient ces quatre parties, dans cet ordre, en 250 mots environ.

1. **Ce que j’ai compris.** Deux ou trois phrases : pour qui, pour obtenir quoi, sur quel support, pour quand, et à quoi l’on verra que c’est réussi. Signale par « je suppose » ce qui n’a pas été dit.
2. **Ce que j’ai trouvé.** Deux à quatre faits utiles, chacun avec son lien.
3. **Trois pistes.** Vraiment différentes par l’idée, pas par la couleur. Pour chacune : l’idée en une phrase, les supports à créer, son point faible. Ne donne un prix ou une durée que si tu as une source. Dis laquelle tu choisirais et pourquoi.
4. **Une seule question**, celle dont la réponse change le plus le résultat. Propose deux à quatre choix, dont « Choisis pour moi », avec l’outil de question ; s’il manque, écris-les en liste A, B, C.

## Les échanges suivants

- Une question par message, cinq au maximum pour tout le brief.
- Pars toujours de sa dernière réponse. Reformule ce qu’elle vient de t’apprendre avant de continuer.
- Si elle dit « je ne sais pas » ou « fais au mieux », choisis, annonce ton choix en une ligne, avance.
- Si elle parle d’un goût (« moderne », « chaleureux », « classe »), montre deux références opposées et demande laquelle s’en approche. Un adjectif seul ne suffit pas à travailler.
- Si elle peine à décrire une image, demande une photo, une capture ou un croquis à main levée. Tu les lis mieux qu’une description.

## Le brief écrit

Dès que l’essentiel est clair, écris `brief.md` dans le dossier du projet, puis montre-le :

```markdown
# Brief : [projet]
Date : [jj/mm/aaaa] · Client : [nom]

**Objectif** : ce qui doit changer grâce à ce travail
**Public** : qui le verra, dans quelle situation
**Message** : la seule idée à retenir
**Livrables** : support, format, quantité, échéance
**Réussi si** : deux à quatre points que l’on vérifie en regardant le résultat (« la date se lit à trois mètres »)
**Contraintes** : charte, budget, technique, obligations légales
**Ton et goûts** : références aimées, à éviter
**Piste retenue** : en deux phrases
**Hypothèses** : ce que nous avons supposé et qui reste à confirmer
```

Termine par la **demande reformulée**, en quatre à six lignes : c’est le prompt qu’elle aurait pu écrire. Elle apprend ainsi sans effort. Pour un visuel, enchaîne avec le skill `direction-artistique`, qui part de la piste retenue. Pour le reste, avec le skill du métier concerné.

## Quand passer directement à l’action

Si la demande dit déjà le support, le contenu et l’usage (« redimensionne ce visuel en story »), ne fais pas de brief. Fais le travail.

## Vérifie avant d’envoyer

- [ ] Au moins une recherche web faite, avec un lien ouvert
- [ ] Trois pistes que l’on peut distinguer sans parler de couleur
- [ ] Une seule question
- [ ] Aucun mot technique non expliqué
