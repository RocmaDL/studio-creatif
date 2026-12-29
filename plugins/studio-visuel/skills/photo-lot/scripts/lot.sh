#!/bin/bash
# Met un dossier de photos au même format. Les originaux ne sont jamais modifiés :
# les résultats vont dans un nouveau dossier. Demande ImageMagick.
# Compatible avec le bash 3.2 fourni par macOS.
#
#   bash lot.sh --dossier photos --taille 2000x2000 [--fond blanc] [--marge 6]
#               [--format jpg] [--qualite 85] [--nom produit] [--sortie export/photos]
set -u
PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

dossier=""; taille=""; fond="blanc"; marge=0; format="jpg"; qualite=85; nom=""; sortie=""
while [ $# -gt 0 ]; do
  case "$1" in
    --dossier) dossier="${2:-}" ;;
    --taille)  taille="${2:-}" ;;
    --fond)    fond="${2:-}" ;;
    --marge)   marge="${2:-}" ;;
    --format)  format="${2:-}" ;;
    --qualite) qualite="${2:-}" ;;
    --nom)     nom="${2:-}" ;;
    --sortie)  sortie="${2:-}" ;;
    *) echo "Option inconnue : $1" >&2; exit 2 ;;
  esac
  [ $# -ge 2 ] || { echo "Il manque une valeur après $1." >&2; exit 2; }
  shift 2
done

if command -v magick >/dev/null 2>&1; then IM="magick"
elif command -v convert >/dev/null 2>&1; then IM="convert"
else echo "Il manque « ImageMagick ». Le skill mac explique comment l’installer (brew install imagemagick)." >&2; exit 1; fi

[ -d "$dossier" ] || { echo "Dossier introuvable : $dossier" >&2; exit 1; }
case "$taille" in
  *[!0-9x]*|x*|*x|"") echo "Taille attendue en pixels, par exemple 2000x2000." >&2; exit 2 ;;
  *x*) ;;
  *) echo "Taille attendue en pixels, par exemple 2000x2000." >&2; exit 2 ;;
esac
case "$marge$qualite" in *[!0-9]*) echo "La marge et la qualité sont des nombres entiers." >&2; exit 2 ;; esac
[ "$marge" -lt 45 ] || { echo "La marge doit rester sous 45 %." >&2; exit 2; }
case "$format" in jpg|png|webp) ;; *) echo "Format attendu : jpg, png ou webp." >&2; exit 2 ;; esac

case "$fond" in
  blanc) couleur="#ffffff" ;;
  noir) couleur="#000000" ;;
  transparent) couleur="none" ;;
  \#*) couleur="$fond" ;;
  *) echo "Fond attendu : blanc, noir, transparent ou une couleur comme #f3e9d7." >&2; exit 2 ;;
esac
if [ "$couleur" = "none" ] && [ "$format" = "jpg" ]; then
  echo "Un JPEG ne garde pas la transparence : choisir png ou webp." >&2; exit 2
fi

largeur="${taille%x*}"; hauteur="${taille#*x}"
utile_l=$(( largeur * (100 - 2 * marge) / 100 )); utile_h=$(( hauteur * (100 - 2 * marge) / 100 ))
[ -n "$sortie" ] || sortie="export/photos-$(date +%Y-%m-%d-%H%M%S)"
if [ -e "$sortie" ] && [ -n "$(ls -A "$sortie" 2>/dev/null)" ]; then
  echo "Le dossier $sortie contient déjà des fichiers : choisir une autre sortie." >&2; exit 1
fi
mkdir -p "$sortie" || exit 1

total=0; echecs=0; petites=0
for photo in "$dossier"/*; do
  case "$photo" in
    *.jpg|*.JPG|*.jpeg|*.JPEG|*.png|*.PNG|*.webp|*.WEBP|*.tif|*.tiff|*.TIF|*.TIFF|*.heic|*.HEIC) ;;
    *) continue ;;
  esac
  [ -f "$photo" ] || continue
  total=$((total + 1))
  if [ -n "$nom" ]; then base="$(printf '%s-%03d' "$nom" "$total")"
  else base="${photo##*/}"; base="${base%.*}"; fi
  cible="$sortie/$base.$format"
  # Deux originaux de même nom (a.jpg et a.png) ne doivent pas s'écraser.
  [ -e "$cible" ] && cible="$sortie/$base-$total.$format"
  # « > » réduit sans jamais agrandir : une petite photo reste nette.
  if "$IM" "$photo" -auto-orient -colorspace sRGB -background "$couleur" \
      -resize "${utile_l}x${utile_h}>" -gravity center -extent "${largeur}x${hauteur}" \
      -strip -quality "$qualite" "$cible" 2>/dev/null; then
    dimensions="$("$IM" "$photo" -auto-orient -format '%w %h' info: 2>/dev/null | head -1)"
    l="${dimensions% *}"; h="${dimensions#* }"
    if [ "${l:-0}" -lt "$utile_l" ] && [ "${h:-0}" -lt "$utile_h" ]; then
      petites=$((petites + 1)); echo "petite     ${photo##*/} (${l} × ${h} px, non agrandie)"
    fi
  else
    echecs=$((echecs + 1)); echo "échec      ${photo##*/}"
  fi
done

[ "$total" -gt 0 ] || { echo "Aucune photo dans $dossier." >&2; rmdir "$sortie" 2>/dev/null; exit 1; }
echo "$((total - echecs)) photo(s) sur $total dans $sortie, au format ${largeur} × ${hauteur} px."
[ "$petites" -eq 0 ] || echo "$petites photo(s) plus petite(s) que le format : demander un original plus grand."
[ "$echecs" -eq 0 ]
