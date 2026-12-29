# Écrire un script pour un logiciel Adobe

## Les règles

- Langage ExtendScript, c’est-à-dire du JavaScript ancien : `var`, pas de `let`, ni `=>`, ni gabarits de chaîne.
- Un script fait une seule chose. Il enregistre dans un nouveau dossier et ferme avec `DONOTSAVECHANGES`.
- Il compte ce qu’il a fait et le dit dans sa dernière ligne.
- Vérifie chaque nom de fonction dans la documentation : ils diffèrent d’un logiciel à l’autre.

| Logiciel | Documentation |
|---|---|
| Illustrator | [ai-scripting.docsforadobe.dev](https://ai-scripting.docsforadobe.dev/) |
| Photoshop | [developer.adobe.com/photoshop](https://developer.adobe.com/photoshop/) |
| InDesign | [developer.adobe.com/indesign](https://developer.adobe.com/indesign/) |
| After Effects | [ae-scripting.docsforadobe.dev](https://ae-scripting.docsforadobe.dev/) |

## Modèle : chaque plan de travail en PNG (Illustrator)

```javascript
// Exporte chaque plan de travail en PNG transparent, à 200 %, dans un nouveau dossier.
// L'original est refermé sans être enregistré.
(function () {
  var source = new File('/Users/PRENOM/Clients/Marque/logo.ai');
  var sortie = new Folder(source.parent.fsName + '/export-png');
  if (!sortie.exists) { sortie.create(); }

  var document = app.open(source);
  var total = document.artboards.length;
  try {
    for (var i = 0; i < total; i++) {
      document.artboards.setActiveArtboardIndex(i);
      var reglages = new ExportOptionsPNG24();
      reglages.artBoardClipping = true;
      reglages.transparency = true;
      reglages.antiAliasing = true;
      reglages.horizontalScale = 200;
      reglages.verticalScale = 200;
      var nom = document.artboards[i].name.replace(/[^A-Za-z0-9_-]+/g, '-');
      document.exportFile(new File(sortie.fsName + '/' + (i + 1) + '-' + nom + '.png'), ExportType.PNG24, reglages);
    }
  } finally {
    document.close(SaveOptions.DONOTSAVECHANGES);
  }
  return total + ' image(s) dans ' + sortie.fsName;
}());
```

## Ce qui arrive

Adobe a annoncé en novembre 2026 des connecteurs capables de piloter Photoshop, Illustrator, Premiere et After Effects installés sur l’ordinateur, en bêta privée début 2027 ([annonce](https://news.adobe.com/news/2026/11/adobe-transforms-creative-cloud-tools)). Vérifie où cela en est avant d’écrire un long script.

Des connecteurs non officiels existent aussi, comme [illustrator-mcp-server](https://github.com/ie3jp/illustrator-mcp-server) (licence MIT). Passe par `studio:trouver-un-skill` avant d’en installer un.
