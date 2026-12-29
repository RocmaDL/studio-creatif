#!/bin/bash
# Décline un visuel dans plusieurs formats de réseaux sociaux, sans toucher à l'original.
# Demande ImageMagick. Compatible avec le bash 3.2 fourni par macOS.
#
#   bash decliner.sh --image visuel.png [--formats "instagram story linkedin pinterest"]
#                    [--mode entier|remplir] [--fond bord|flou|"#f3e9d7"] [--point centre|haut|bas|gauche|droite]
#                    [--sortie export/reseaux]
#   bash decliner.sh --liste
set -u
PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

# nom largeur hauteur ; sources et dates dans references/formats.md
formats_connus() {
  cat <<'LISTE'
instagram 1080 1350
instagram-3x4 1080 1440
carre 1080 1080
story 1080 1920
facebook 1200 630
linkedin 1200 627
linkedin-vertical 1080 1350
pinterest 1000 1500
x 1200 675
youtube 1920 1080
google-business 1200 900
LISTE
}

image=""; voulus="instagram story linkedin pinterest"; mode="entier"; fond="bord"; point="centre"; sortie=""
while [ $# -gt 0 ]; do
  case "$1" in
    --liste) formats_connus | while read -r n l h; do printf '%-18s %s × %s px\n' "$n" "$l" "$h"; done; exit 0 ;;
    --image)   image="${2:-}" ;;
    --formats) voulus="${2:-}" ;;
    --mode)    mode="${2:-}" ;;
    --fond)    fond="${2:-}" ;;
    --point)   point="${2:-}" ;;
    --sortie)  sortie="${2:-}" ;;
    *) echo "Option inconnue : $1" >&2; exit 2 ;;
  esac
  [ $# -ge 2 ] || { echo "Il manque une valeur après $1." >&2; exit 2; }
  shift 2
done

if command -v magick >/dev/null 2>&1; then IM="magick"
elif command -v convert >/dev/null 2>&1; then IM="convert"
else echo "Il manque « ImageMagick ». Le skill mac explique comment l’installer (brew install imagemagick)." >&2; exit 1; fi

[ -f "$image" ] || { echo "Image introuvable : $image" >&2; exit 1; }
case "$mode" in entier|remplir) ;; *) echo "Mode attendu : entier ou remplir." >&2; exit 2 ;; esac
case "$fond" in bord|flou|\#*) ;; *) echo "Fond attendu : bord, flou, ou une couleur comme #f3e9d7." >&2; exit 2 ;; esac
case "$point" in
  centre) gravite="center" ;; haut) gravite="north" ;; bas) gravite="south" ;;
  gauche) gravite="west" ;; droite) gravite="east" ;;
  *) echo "Point attendu : centre, haut, bas, gauche ou droite." >&2; exit 2 ;;
esac

base="${image##*/}"; base="${base%.*}"
[ -n "$sortie" ] || sortie="export/reseaux-$(date +%Y-%m-%d-%H%M%S)"
mkdir -p "$sortie" || exit 1
taille="$("$IM" "$image" -auto-orient -format '%w %h\n' info: 2>/dev/null | head -1)"
largeur_source="${taille% *}"; hauteur_source="${taille#* }"
[ -n "$taille" ] || { echo "Image illisible : $image" >&2; exit 1; }
if [ "$fond" = "bord" ]; then
  # Couleur moyenne de la bande du haut : le fond prolonge l'image.
  fond="#$("$IM" "$image" -auto-orient -colorspace sRGB -background white -alpha remove -alpha off \
    -gravity north -crop '100%x2%+0+0' +repage -scale '1x1!' -depth 8 -format '%[hex:u.p{0,0}]' info: 2>/dev/null | head -1 | cut -c1-6)"
  case "$fond" in \#??????) ;; *) fond="#ffffff" ;; esac
fi

faits=0
for voulu in $voulus; do
  ligne="$(formats_connus | grep "^$voulu ")"
  if [ -z "$ligne" ]; then echo "inconnu    $voulu (voir --liste)"; continue; fi
  reste="${ligne#* }"; l="${reste% *}"; h="${reste#* }"
  cible="$sortie/$base-$voulu-${l}x${h}.png"
  if [ -e "$cible" ]; then echo "existe     ${cible##*/}"; continue; fi
  if [ "$mode" = "remplir" ]; then
    "$IM" "$image" -auto-orient -colorspace sRGB -resize "${l}x${h}^" -gravity "$gravite" -extent "${l}x${h}" -strip "$cible"
  elif [ "$fond" = "flou" ]; then
    "$IM" "$image" -auto-orient -colorspace sRGB -background white -alpha remove \
      \( -clone 0 -resize "${l}x${h}^" -gravity center -extent "${l}x${h}" -blur 0x40 -modulate 90 \) \
      \( -clone 0 -resize "${l}x${h}" \) -delete 0 -gravity "$gravite" -composite -strip "$cible"
  else
    "$IM" "$image" -auto-orient -colorspace sRGB -resize "${l}x${h}" -background "$fond" -gravity "$gravite" -extent "${l}x${h}" -strip "$cible"
  fi || { echo "échec      $voulu"; continue; }
  faits=$((faits + 1))
  note=""
  if [ "$largeur_source" -lt "$l" ] && [ "$hauteur_source" -lt "$h" ]; then note=" (agrandi : l’original est plus petit)"; fi
  echo "fait       ${cible##*/}$note"
done

[ "$faits" -gt 0 ] || exit 1
echo "$faits visuel(s) dans $sortie."
