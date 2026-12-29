#!/bin/bash
# Pose un visuel sur une surface photographiée (affiche, enseigne, écran, boîte), en respectant
# la perspective et la lumière de la photo. Les fichiers d'origine ne sont jamais modifiés.
# Demande ImageMagick 7 ou 6. Compatible avec le bash 3.2 fourni par macOS.
#
#   bash poser.sh --photo rue.jpg --coins "812,340 1490,402 1476,1310 798,1222" --reperes
#   bash poser.sh --photo rue.jpg --visuel affiche.png --coins "812,340 1490,402 1476,1310 798,1222"
#                 [--ombres 80] [--sortie export/situation.jpg]
#
# --coins   : haut gauche, haut droit, bas droit, bas gauche, en pixels de la photo.
# --reperes : dessine ces coins sur une copie de la photo, pour les vérifier avant de poser le visuel.
# --ombres  : part de la lumière de la photo reportée sur le visuel, de 0 à 100 (80 par défaut).
set -u
export LC_ALL=C
PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
arret() { echo "$1" >&2; exit 2; }

photo=""; visuel=""; coins=""; ombres=80; sortie=""; reperes=0
while [ $# -gt 0 ]; do
  case "$1" in
    --reperes) reperes=1; shift; continue ;;
    --photo) photo="${2:-}" ;; --visuel) visuel="${2:-}" ;; --coins) coins="${2:-}" ;;
    --ombres) ombres="${2:-}" ;; --sortie) sortie="${2:-}" ;;
    *) arret "Option inconnue : $1" ;;
  esac
  [ $# -ge 2 ] || arret "Il manque une valeur après $1."
  shift 2
done

if command -v magick >/dev/null 2>&1; then IM="magick"
elif command -v convert >/dev/null 2>&1; then IM="convert"
else echo "Il manque « ImageMagick ». Le skill mac explique comment l’installer (brew install imagemagick)." >&2; exit 1; fi

[ -f "$photo" ] || arret "Photo introuvable : ${photo:-(aucune)}"
case "$ombres" in ''|*[!0-9]*) arret "--ombres attend un nombre de 0 à 100." ;; esac
[ "$ombres" -le 100 ] || arret "--ombres attend un nombre de 0 à 100."

# Huit nombres : x1 y1 x2 y2 x3 y3 x4 y4
set -f; set -- $(printf '%s' "$coins" | tr ',;' '  '); set +f
[ $# -eq 8 ] || arret 'Il faut quatre coins, par exemple --coins "812,340 1490,402 1476,1310 798,1222".'
for nombre in "$@"; do case "$nombre" in ''|*[!0-9.]*) arret "Coin illisible : $nombre" ;; esac; done

dossier="$(mktemp -d "${TMPDIR:-/tmp}/poser.XXXXXX")" || exit 1
trap 'rm -rf "$dossier"' EXIT
"$IM" "$photo" -auto-orient -colorspace sRGB -alpha off "$dossier/photo.miff" || arret "Photo illisible : $photo"
taille="$("$IM" "$dossier/photo.miff" -format '%w %h' info:)"; largeur="${taille% *}"; hauteur="${taille#* }"

# Les coins doivent former une surface dessinée dans le sens des aiguilles d'une montre, dans la photo.
awk -v l="$largeur" -v h="$hauteur" 'BEGIN {
  for (i = 0; i < 4; i++) { x[i] = ARGV[2*i+1]; y[i] = ARGV[2*i+2]; if (x[i] > l || y[i] > h) exit 1 }
  for (i = 0; i < 4; i++) { j = (i+1)%4; k = (i+2)%4
    if ((x[j]-x[i])*(y[k]-y[j]) - (y[j]-y[i])*(x[k]-x[j]) <= 0) exit 1 }
}' "$@" || arret "Ces coins ne vont pas : il les faut dans la photo (${largeur} × ${hauteur} px) et dans l’ordre haut gauche, haut droit, bas droit, bas gauche."

polygone="$1,$2 $3,$4 $5,$6 $7,$8"
base="${photo##*/}"; base="${base%.*}"
ecrire() { # image finale, sans remplacer un fichier existant
  mkdir -p "$(dirname "$2")" || exit 1
  [ ! -e "$2" ] || arret "Le fichier $2 existe déjà : choisis un autre nom avec --sortie."
  "$IM" "$1" -quality 92 "$2" && echo "Image créée : $2"
}

if [ "$reperes" -eq 1 ]; then
  epaisseur=$(( (largeur + hauteur) / 600 + 2 )); rayon=$((epaisseur * 4))
  "$IM" "$dossier/photo.miff" -fill none -stroke white -strokewidth $((epaisseur * 2)) -draw "polygon $polygone" \
    -stroke '#e4002b' -strokewidth "$epaisseur" -draw "polygon $polygone" -stroke none -fill '#e4002b' \
    -draw "circle $1,$2 $1,$(awk -v y="$2" -v r="$rayon" 'BEGIN { print y + r }')" "$dossier/reperes.miff" || exit 1
  ecrire "$dossier/reperes.miff" "${sortie:-export/$base-reperes.jpg}"
  echo "Le point rouge marque le coin haut gauche. Corrige les coins si le cadre ne suit pas la surface."
  exit 0
fi

[ -f "$visuel" ] || arret "Visuel introuvable : ${visuel:-(aucun)}"
"$IM" "$visuel" -auto-orient -colorspace sRGB "$dossier/visuel.miff" || arret "Visuel illisible : $visuel"
taille="$("$IM" "$dossier/visuel.miff" -format '%w %h' info:)"; lv="${taille% *}"; hv="${taille#* }"

# 1. Le visuel prend la perspective de la surface.
"$IM" "$dossier/visuel.miff" -alpha set -virtual-pixel transparent -define "distort:viewport=${largeur}x${hauteur}+0+0" \
  -distort Perspective "0,0 $1,$2  $lv,0 $3,$4  $lv,$hv $5,$6  0,$hv $7,$8" +repage "$dossier/pose.miff" || exit 1

# 2. La lumière de la photo, mesurée par rapport au point le plus clair de la surface.
"$IM" "$dossier/photo.miff" -colorspace Gray -blur 0x2 "$dossier/lumiere.miff" || exit 1
"$IM" -size "${largeur}x${hauteur}" xc:black -fill white -draw "polygon $polygone" "$dossier/masque.miff" || exit 1
clair="$("$IM" "$dossier/lumiere.miff" "$dossier/masque.miff" -compose Multiply -composite -format '%[fx:maxima*100]' info:)"
"$IM" "$dossier/lumiere.miff" -level "0,${clair}%" -fill white -colorize "$((100 - ombres))%" -colorspace sRGB "$dossier/ombres.miff" || exit 1

# 3. Le visuel reçoit ces ombres, garde sa transparence, puis se pose sur la photo.
"$IM" "$dossier/pose.miff" "$dossier/ombres.miff" -compose Multiply -composite "$dossier/ombre.miff" || exit 1
"$IM" "$dossier/pose.miff" -alpha extract "$dossier/alpha.miff" || exit 1
"$IM" "$dossier/ombre.miff" "$dossier/alpha.miff" -alpha off -compose CopyOpacity -composite "$dossier/pret.miff" || exit 1
"$IM" "$dossier/photo.miff" "$dossier/pret.miff" -compose Over -composite "$dossier/final.miff" || exit 1
ecrire "$dossier/final.miff" "${sortie:-export/$base-situation.jpg}"

# Proportions : un visuel trop différent de la surface serait déformé.
awk -v lv="$lv" -v hv="$hv" 'function d(a,b,c,e) { return sqrt((a-c)^2 + (b-e)^2) } BEGIN {
  l = (d(ARGV[1],ARGV[2],ARGV[3],ARGV[4]) + d(ARGV[7],ARGV[8],ARGV[5],ARGV[6])) / 2
  h = (d(ARGV[1],ARGV[2],ARGV[7],ARGV[8]) + d(ARGV[3],ARGV[4],ARGV[5],ARGV[6])) / 2
  ecart = (l / h) / (lv / hv); if (ecart < 1) ecart = 1 / ecart
  if (ecart > 1.15) printf "Attention : la surface et le visuel n’ont pas les mêmes proportions (écart de %d %%). Hors perspective, le visuel paraîtra déformé.\n", (ecart - 1) * 100
}' "$@"
