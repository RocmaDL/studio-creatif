#!/bin/bash
# Fabrique une image PNG ou un PDF à partir d’une page HTML ou d’un SVG, avec un navigateur déjà installé.
#
#   bash apercu.sh page.html sortie.png largeur hauteur [échelle] [plaque] [fond perdu]
#   bash apercu.sh page.html sortie.png largeur auto [échelle]   (une planche : la hauteur suit le contenu)
#   bash apercu.sh page.html sortie.png largeur hauteur échelle ecrans
#   bash apercu.sh page.html mesures.txt largeur hauteur usage   (taille, contraste et marges de chaque texte)
#   bash apercu.sh page.html sortie.pdf          (le format vient de « @page { size: … } » dans la page)
#
# Exemple, une A2 de 594 × 840 pixels rendue en 2100 × 2970 : échelle 3.54. Vue de loin, en 202 × 286 : échelle .34.
# « plaque » : numéro d’une encre de presse.js, imprimée seule en noir ; 0 pour toutes les encres.
# « fond perdu » : pixels ajoutés autour de la feuille de presse.js, pour la coupe.
# « usage » : la largeur réelle en millimètres pour un imprimé (297), « ecran » pour une page, « reseau » pour un post.
# « ecrans » : une page web telle qu’on la voit en descendant, tous ses écrans côte à côte.
set -u

aide() { sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'; exit "${1:-0}"; }
[ $# -ge 2 ] || aide 1
source=$1 sortie=$2 largeur=${3:-} hauteur=${4:-} echelle=${5:-1} plaque=${6:-0} fond=${7:-0} ecrans= auto=
[ "$plaque" = ecrans ] && ecrans=oui plaque=0
[ -f "$source" ] || { echo "Fichier introuvable : $source" >&2; exit 1; }
usage=
case $sortie in
  *.txt)
    usage=$echelle echelle=1
    case "$usage" in ecran|reseau) ;; ''|*[!0-9]*|0|1) echo "Dis l’usage : la largeur en millimètres (297), ecran ou reseau." >&2; exit 1 ;; esac
    case "$largeur$hauteur" in ''|*[!0-9]*) hauteur= ;; esac
    [ "${hauteur:-0}" -ge 150 ] || { echo "Donne la largeur et la hauteur en pixels, 150 de haut au moins." >&2; exit 1; } ;;
  *.pdf) [ -z "$ecrans" ] || { echo "La planche d’écrans est une image : finis la sortie par .png" >&2; exit 1; } ;;
  *.png)
    if [ "$hauteur" = auto ]; then
      [ "$plaque$fond$ecrans" = 00 ] || { echo "« auto » mesure une simple page : sans plaque, sans fond perdu, sans ecrans." >&2; exit 1; }
      auto=oui hauteur=150
    fi
    case "$hauteur" in ''|*[!0-9]*) largeur= ;; esac
    case "$largeur" in ''|*[!0-9]*) echo "Donne la largeur et la hauteur en pixels." >&2; exit 1 ;; esac
    case "$echelle" in ''|.|*[!0-9.]*|*.*.*) echo "L’échelle est un nombre, avec un point : 1, 3.54 ou .34" >&2; exit 1 ;; esac
    # Chrome rogne le bas des images entre 88 et 149 pixels de haut.
    [ "$hauteur" -gt 87 ] && [ "$hauteur" -lt 150 ] && { echo "Demande 150 pixels de haut au moins, puis recadre : entre 88 et 149, le navigateur coupe le bas." >&2; exit 1; } ;;
  *) echo "La sortie doit finir par .png, .pdf ou .txt" >&2; exit 1 ;;
esac

trouver_navigateur() {
  local n
  [ -n "${STUDIO_NAVIGATEUR:-}" ] && { echo "$STUDIO_NAVIGATEUR"; return; }
  for n in "/Applications" "$HOME/Applications"; do
    for n in "$n/Google Chrome.app/Contents/MacOS/Google Chrome" "$n/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
             "$n/Brave Browser.app/Contents/MacOS/Brave Browser" "$n/Chromium.app/Contents/MacOS/Chromium"; do
      [ -x "$n" ] && { echo "$n"; return; }
    done
  done
  for n in google-chrome chromium chromium-browser microsoft-edge; do
    command -v "$n" && return
  done
}
navigateur=$(trouver_navigateur)
[ -n "$navigateur" ] || {
  echo "Aucun navigateur utilisable. Installe Google Chrome, ou ouvre la page dans le navigateur de l’application et fais une capture." >&2
  exit 2
}

# Une adresse file:// n’accepte ni espace ni accent.
adresse() {
  LC_ALL=C
  local texte=$1 i=0 c
  while [ $i -lt ${#texte} ]; do
    c=${texte:$i:1}
    case $c in
      [a-zA-Z0-9/._~-]) printf '%s' "$c" ;;
      *) printf '%%%02X' "$(( $(printf '%d' "'$c") & 255 ))" ;;
    esac
    i=$((i + 1))
  done
}
absolu() { (cd "$(dirname "$1")" 2>/dev/null && printf '%s/%s' "$(pwd -P)" "$(basename "$1")"); }

page="file://$(adresse "$(absolu "$source")")"
case "$plaque$fond" in *[!0-9]*) echo "La plaque et le fond perdu sont des nombres entiers." >&2; exit 1 ;; esac
[ "$plaque$fond" = 00 ] || page="$page?plaque=$plaque&fond=$fond"
cible=$(absolu "$sortie")
[ -n "$cible" ] || { echo "Dossier de sortie introuvable : $(dirname "$sortie")" >&2; exit 1; }

profil=$(mktemp -d "${TMPDIR:-/tmp}/apercu.XXXXXX")
trap 'rm -rf "$profil" 2>/dev/null || { sleep 1; rm -rf "$profil" 2>/dev/null; }' EXIT
provisoire="$profil/rendu.${sortie##*.}"

# Lance le navigateur et attend le fichier donné en premier. La suite : ses options, puis la page.
rendre() {
  local attendu=$1 attente=0 avant=0 taille travail
  shift
  set -- --headless=new --hide-scrollbars --no-first-run --no-default-browser-check --allow-file-access-from-files \
    --user-data-dir="$profil/navigateur" --virtual-time-budget=8000 "$@"
  [ "$(uname)" = Linux ] && set -- --no-sandbox "$@"
  "$navigateur" "$@" >"$profil/dit" 2>"$profil/journal" &
  travail=$!
  # Le navigateur tarde parfois à se fermer : on s’arrête dès que le fichier est là et ne grossit plus.
  while kill -0 $travail 2>/dev/null && [ $attente -lt 360 ]; do
    sleep 0.25
    attente=$((attente + 1))
    [ -s "$attendu" ] || continue
    taille=$(wc -c <"$attendu")
    [ "$taille" -eq "$avant" ] && break
    avant=$taille
  done
  kill $travail 2>/dev/null
  wait $travail 2>/dev/null
  [ -s "$attendu" ] || { echo "Le navigateur n’a rien rendu :" >&2; tail -3 "$profil/journal" >&2; exit 3; }
}

# Une page dans un cadre par écran, chacun descendu à sa place. Les barres fixes et les hauteurs
# en « vh » restent justes, ce qu’une capture d’un seul tenant ne permet pas.
planche() {
  cat <<FIN
<!doctype html><meta charset="utf-8"><title>0</title>
<style>body{margin:0;padding:40px;display:flex;gap:40px;background:#8c8c8c}iframe{flex:none;border:0;background:#fff}</style>
<body><script>
for (let k = 0; k < $1; k++) {
  const cadre = document.createElement('iframe')
  cadre.width = $largeur; cadre.height = $hauteur; cadre.src = '$page'
  cadre.onload = async () => {
    const d = cadre.contentDocument
    await d.fonts.ready
    document.title = d.documentElement.scrollHeight
    cadre.contentWindow.scrollTo({ top: k * $hauteur, behavior: 'instant' })
  }
  document.body.append(cadre)
}
</script>
FIN
}
if [ -n "$ecrans$auto" ]; then
  planche 1 >"$profil/planche.html"
  rendre "$profil/dit" --window-size="$((largeur + 80)),$((hauteur + 80))" --dump-dom "file://$profil/planche.html"
  haut=$(sed -n 's/.*<title>\([0-9]*\)<\/title>.*/\1/p' "$profil/dit" | head -1)
  [ "${haut:-0}" -gt 0 ] || { echo "La hauteur de la page n’a pas pu être mesurée." >&2; exit 3; }
fi
if [ -n "$auto" ]; then
  [ "$haut" -gt 12000 ] && { echo "Page de $haut pixels de haut : trop pour une seule image. Coupe-la en plusieurs planches." >&2; exit 1; }
  hauteur=$haut
elif [ -n "$ecrans" ]; then
  nombre=$(((haut + hauteur - 1) / hauteur))
  [ $nombre -gt 12 ] && { echo "Page de $nombre écrans : la planche montre les 12 premiers." >&2; nombre=12; }
  planche $nombre >"$profil/planche.html"
  page="file://$profil/planche.html"
  largeur=$((nombre * (largeur + 40) + 40)) hauteur=$((hauteur + 80))
fi

if [ -n "$usage" ]; then
  # Une page se mesure en entier : la hauteur suit son contenu.
  if [ "$usage" = ecran ]; then
    planche 1 >"$profil/planche.html"
    rendre "$profil/dit" --window-size="$((largeur + 80)),$((hauteur + 80))" --dump-dom "file://$profil/planche.html"
    haut=$(sed -n 's/.*<title>\([0-9]*\)<\/title>.*/\1/p' "$profil/dit" | head -1)
    [ "${haut:-0}" -gt "$hauteur" ] && hauteur=$haut
    [ "$hauteur" -gt 8000 ] && { echo "Page de $hauteur pixels : seuls les 8000 premiers sont mesurés." >&2; hauteur=8000; }
  fi
  rendre "$profil/image.png" --window-size="$largeur,$hauteur" --force-device-scale-factor=2 --screenshot="$profil/image.png" "$page"
  ici=$(cd "$(dirname "$0")/../assets" && pwd -P)
  {
    printf '<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{border:0}</style><iframe width="%s" height="%s" src="%s"></iframe><pre></pre><script>' "$largeur" "$hauteur" "$page"
    cat "$ici/mesurer.js"
    printf '\nonload=async()=>{let dit;try{dit=await mesurer({largeur:%s,hauteur:%s,usage:"%s",image:"data:image/png;base64,' "$largeur" "$hauteur" "$usage"
    base64 <"$profil/image.png" | tr -d '\n'
    printf '"})}catch(e){dit="ÉCHEC : "+e.message}document.querySelector("script").remove();document.querySelector("pre").textContent="DEBUT\\n"+dit+"FIN"}</script>'
  } >"$profil/mesure.html"
  rm -f "$profil/dit"
  rendre "$profil/dit" --window-size="$largeur,$hauteur" --dump-dom "file://$profil/mesure.html"
  sed -n '/DEBUT/,/FIN/p' "$profil/dit" | sed -e '1d' -e 's/FIN.*//' -e 's/&lt;/</g;s/&gt;/>/g;s/&nbsp;/ /g;s/&amp;/\&/g' >"$provisoire"
  { [ -s "$provisoire" ] && ! grep -q '^ÉCHEC' "$provisoire"; } || { echo "La mesure n’a pas abouti." >&2; cat "$provisoire" >&2; exit 3; }
  cp "$provisoire" "$cible" && cat "$cible"
  exit
fi

largeur=$((largeur + 2 * fond)) hauteur=$((hauteur + 2 * fond))
# Le navigateur refuse une échelle sous 0,5 : la page passe alors dans un cadre réduit d’autant.
reduction=$(LC_ALL=C awk -v e="$echelle" -v l="${largeur:-0}" -v h="${hauteur:-0}" \
  'BEGIN { if (e < .5 && l && h) { L = 2 * int(l * e + .5); H = 2 * int(h * e + .5); printf "%d %d %.6f,%.6f", L, H, L / l, H / h } }')
if [ -n "$reduction" ] && [ "$sortie" = "${sortie%.pdf}" ]; then
  set -- $reduction
  [ "$1" -lt 2 ] || [ "$2" -lt 2 ] || { [ "$2" -gt 87 ] && [ "$2" -lt 150 ]; } && { echo "Échelle trop petite : demande une image d’au moins 75 pixels de haut." >&2; exit 1; }
  cat >"$profil/loin.html" <<FIN
<!doctype html><meta charset="utf-8"><style>body{margin:0;overflow:hidden}
iframe{border:0;width:${largeur}px;height:${hauteur}px;transform:scale($3);transform-origin:0 0}</style><iframe src="$page"></iframe>
FIN
  page="file://$profil/loin.html" largeur=$1 hauteur=$2 echelle=.5
fi

case $sortie in
  *.pdf) rendre "$provisoire" --no-pdf-header-footer --print-to-pdf="$provisoire" "$page" ;;
  *) rendre "$provisoire" --window-size="$largeur,$hauteur" \
       --force-device-scale-factor="$echelle" --screenshot="$provisoire" "$page" ;;
esac
cp "$provisoire" "$cible" || exit 1
case $sortie in
  *.png) set -- $(od -An -tu1 -j16 -N8 "$cible")
         echo "$sortie : $(( ($1 << 24) + ($2 << 16) + ($3 << 8) + $4 )) × $(( ($5 << 24) + ($6 << 16) + ($7 << 8) + $8 )) pixels" ;;
  *) echo "$sortie : écrit" ;;
esac
