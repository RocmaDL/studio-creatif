#!/bin/bash
# État du Mac pour le studio créatif. LECTURE SEULE : n'installe, ne modifie et n'envoie rien.
# Compatible avec le bash 3.2 fourni par macOS.

# Homebrew n'est pas toujours visible depuis une application : on ajoute ses dossiers.
PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"

titre() { printf '\n## %s\n' "$1"; }
present() { command -v "$1" >/dev/null 2>&1; }

outil() { # commande | nom affiché | utilité
  if present "$1"; then
    printf 'OK       %-16s %s\n' "$2" "$3"
  else
    printf 'absent   %-16s %s\n' "$2" "$3"
  fi
}

titre "Ordinateur"
if present sw_vers; then
  printf 'macOS %s, puce %s\n' "$(sw_vers -productVersion)" "$(uname -m)"
else
  printf 'Ce n’est pas un Mac (%s) : les contrôles propres à macOS sont ignorés.\n' "$(uname -s)"
fi
df -h "$HOME" 2>/dev/null | awk 'NR==2 {print "Place libre : " $4}'

titre "Logiciels de création"
trouve=0
for dossier in "/Applications" "$HOME/Applications"; do
  [ -d "$dossier" ] || continue
  for app in "$dossier"/Adobe\ * "$dossier"/Figma*.app "$dossier"/Affinity*.app "$dossier"/Canva*.app \
             "$dossier"/Sketch*.app "$dossier"/Blender*.app "$dossier"/Inkscape*.app "$dossier"/GIMP*.app \
             "$dossier"/Scribus*.app "$dossier"/Procreate*.app "$dossier"/Final\ Cut*.app "$dossier"/DaVinci*; do
    [ -e "$app" ] || continue
    nom="${app##*/}"
    printf 'OK       %s\n' "${nom%.app}"
    trouve=1
  done
done
[ "$trouve" -eq 0 ] && printf 'Aucun trouvé dans Applications.\n'

titre "Organisation et navigateurs"
for nom in "Google Chrome" "Notion" "Antigravity" "Claude" "Arc" "Brave Browser" "Microsoft Edge"; do
  if [ -d "/Applications/$nom.app" ] || [ -d "$HOME/Applications/$nom.app" ]; then
    printf 'OK       %s\n' "$nom"
  fi
done
outil agy       "Commande agy" "crée des images avec Google AI Pro"

titre "Outils sans compte (utilisés par Claude)"
outil brew      "Homebrew"     "installe les autres outils"
outil magick    "ImageMagick"  "redimensionne, convertit, assemble des images"
outil ffmpeg    "FFmpeg"       "vidéo, GIF, son"
outil exiftool  "ExifTool"     "lit et nettoie les informations des photos"
outil gs        "Ghostscript"  "contrôle l’encrage et prépare les PDF"
outil pdffonts  "Poppler"      "contrôle les polices et images d’un PDF"
outil qpdf      "qpdf"         "découpe et répare les PDF"
outil pngquant  "pngquant"     "allège les PNG"
outil oxipng    "oxipng"       "allège les PNG sans perte"
outil jpegoptim "jpegoptim"    "allège les JPEG"
outil cwebp     "WebP"         "crée des images légères pour le web"
outil svgo      "SVGO"         "nettoie les SVG"
outil potrace   "Potrace"      "transforme un tracé en vecteur"
outil tesseract "Tesseract"    "lit le texte dans une image"
outil pandoc    "Pandoc"       "convertit des documents"
outil uv        "uv"           "lance les petits scripts Python"
outil node      "Node.js"      "nécessaire à Playwright"

# Ne pas appeler python3 ni git directement : sur un Mac neuf, macOS ouvrirait
# une fenêtre d'installation. On demande seulement si les outils Apple sont là.
if present xcode-select; then
  if xcode-select -p >/dev/null 2>&1; then
    printf 'OK       %-16s %s\n' "Outils Apple" "fournissent git et python3"
  else
    printf 'absent   %-16s %s\n' "Outils Apple" "installés en même temps que Homebrew"
  fi
fi

titre "Profils couleur pour l’impression"
profils=""
for dossier in "$HOME/Library/ColorSync/Profiles" "/Library/ColorSync/Profiles" \
               "/Library/Application Support/Adobe/Color/Profiles"; do
  [ -d "$dossier" ] || continue
  trouves="$(find "$dossier" \( -iname '*coated*.icc' -o -iname '*fogra*.icc' \) 2>/dev/null | head -20)"
  [ -n "$trouves" ] && profils="$profils$trouves
"
done
if [ -n "$profils" ]; then
  printf '%s' "$profils" | while IFS= read -r ligne; do printf 'OK       %s\n' "${ligne##*/}"; done | sort -u
else
  printf 'Aucun profil européen trouvé (PSO Coated v3, PSO Uncoated v3) : gratuits sur eci.org.\n'
fi

titre "Mémoire du studio"
if [ -f "$HOME/Studio-Claude/profil.md" ]; then printf 'OK       profil.md\n'; else printf 'à créer  profil.md\n'; fi
if [ -f "$HOME/Studio-Claude/lecons.md" ]; then printf 'OK       lecons.md\n'; else printf 'à créer  lecons.md\n'; fi
if [ -f "$HOME/.claude/CLAUDE.md" ]; then
  lignes="$(wc -l < "$HOME/.claude/CLAUDE.md" | tr -d ' ')"
  if grep -q 'studio-creatif : début' "$HOME/.claude/CLAUDE.md" 2>/dev/null; then
    printf 'OK       mémoire globale (%s lignes, bloc du studio présent)\n' "$lignes"
  else
    printf 'existe   mémoire globale (%s lignes, bloc du studio absent)\n' "$lignes"
  fi
else
  printf 'à créer  mémoire globale\n'
fi
printf '\nFin du contrôle. Rien n’a été modifié.\n'
