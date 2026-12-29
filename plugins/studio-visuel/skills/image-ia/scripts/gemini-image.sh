#!/bin/bash
# Crée ou corrige une image avec l'abonnement Google AI Pro, par le programme « agy » d'Antigravity.
# Ni clé d'API ni frais en plus. Compatible avec le bash 3.2 et les outils fournis par macOS.
#
#   bash gemini-image.sh --etat
#   bash gemini-image.sh --nom accueil --ratio 16:9 --consigne-fichier consigne.txt
#   bash gemini-image.sh --nom accueil --ratio 16:9 --consigne "…" --reference photo.jpg [--sortie export/images]
# Facultatif : --modele <nom> (liste : « agy models »). Sans lui, Antigravity prend son modèle habituel.
#
# Codes de sortie : 0 image créée, 2 demande incorrecte, 3 agy absent, 4 compte non connecté,
# 5 aucune image, 10 limite atteinte, 11 serveurs saturés.
set -u
PATH="$PATH:$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin"
arret() { echo "$1" >&2; exit "$2"; }

nom=""; ratio="1:1"; consigne=""; sortie="export/images"; modele=""; etat=0; references=()
while [ $# -gt 0 ]; do
  case "$1" in --etat) etat=1; shift; continue ;; esac
  [ $# -ge 2 ] || arret "Il manque une valeur après $1." 2
  case "$1" in
    --nom) nom="$2" ;; --ratio) ratio="$2" ;; --sortie) sortie="$2" ;; --consigne) consigne="$2" ;;
    --modele) modele="$2" ;;
    --consigne-fichier) [ -f "$2" ] || arret "Consigne introuvable : $2" 2; consigne="$(cat "$2")" ;;
    --reference) [ -f "$2" ] || arret "Image de référence introuvable : $2" 2; references+=("$2") ;;
    *) arret "Option inconnue : $1" 2 ;;
  esac
  shift 2
done

command -v agy >/dev/null 2>&1 ||
  arret "Le programme « agy » est absent. Le skill google-pro explique comment installer Antigravity et s’y connecter." 3

deconnecte="Antigravity n’est pas connecté. Ouvre le Terminal, tape « agy login », puis choisis le compte Google qui a l’abonnement."
expliquer() { # texte renvoyé par agy : reconnaît les pannes connues, sinon ne dit rien
  if printf '%s' "$1" | grep -qiE 'RESOURCE_EXHAUSTED|HTTP 429|quota (exceeded|exhausted)|limit reached'; then
    arret "Limite d’images de l’abonnement atteinte. « agy usage » donne l’heure de retour. En attendant : Google Pics, Gemini ou Firefly, dans le navigateur." 10
  elif printf '%s' "$1" | grep -qiE 'HTTP 503|No capacity|UNAVAILABLE'; then
    arret "Les serveurs d’images de Google sont saturés. Réessaie une fois dans quelques minutes." 11
  elif printf '%s' "$1" | grep -qiE 'not (signed|logged) in|unauthenticated|sign in to|HTTP 401|login required|please (sign|log) in'; then
    arret "$deconnecte" 4
  fi
}

if [ "$etat" -eq 1 ]; then
  echo "agy $(agy --version 2>/dev/null | head -1)"
  agy login --status >/dev/null 2>&1 < /dev/null || arret "$deconnecte" 4
  reponse="$(agy usage 2>&1 < /dev/null)" || { expliquer "$reponse"; arret "$reponse" 5; }
  expliquer "$reponse"
  printf '%s\n' "$reponse"
  exit 0
fi

case "$ratio" in 1:1|2:3|3:2|3:4|4:3|9:16|16:9) ;; *) arret "Format « $ratio » inconnu. Choix : 1:1, 2:3, 3:2, 3:4, 4:3, 9:16, 16:9." 2 ;; esac
[ -n "$consigne" ] || arret "Il manque --consigne ou --consigne-fichier." 2
[ "${#references[@]}" -le 3 ] || arret "Trois images de référence au maximum." 2
propre() { # minuscules, sans accent, tirets ; octet par octet (LC_ALL=C), sinon sed refuse l'intervalle en français
  printf '%s' "$1" | LC_ALL=C sed \
    -e 's/À/a/g;s/à/a/g;s/Â/a/g;s/â/a/g;s/Ä/a/g;s/ä/a/g;s/É/e/g;s/é/e/g;s/È/e/g;s/è/e/g;s/Ê/e/g;s/ê/e/g;s/Ë/e/g;s/ë/e/g' \
    -e 's/Î/i/g;s/î/i/g;s/Ï/i/g;s/ï/i/g;s/Ô/o/g;s/ô/o/g;s/Ö/o/g;s/ö/o/g;s/Ù/u/g;s/ù/u/g;s/Û/u/g;s/û/u/g;s/Ü/u/g;s/ü/u/g' \
    -e 's/Ç/c/g;s/ç/c/g;s/Œ/oe/g;s/œ/oe/g' -e "s/$(printf '\314')[$(printf '\200')-$(printf '\277')]//g" |
    LC_ALL=C tr 'A-Z' 'a-z' | LC_ALL=C tr -cs 'a-z0-9' '-' | sed -e 's/^-*//' -e 's/-*$//'
}
nom="$(propre "$nom")"
[ -n "$nom" ] || arret 'Il manque --nom, par exemple --nom "vitrine-automne".' 2

# Dossier de travail séparé : Antigravity n'a besoin de voir ni le projet ni les autres fichiers.
travail="$(mktemp -d "${TMPDIR:-/tmp}/gemini-image.XXXXXX")" || exit 5
travail="$(cd "$travail" && pwd -P)"
trap 'rm -rf "$travail"' EXIT
liste=""; n=0
for image in ${references[@]+"${references[@]}"}; do
  n=$((n + 1)); suffixe="$(printf '%s' "${image##*.}" | tr 'A-Z' 'a-z')"
  cp "$image" "$travail/reference-$n.$suffixe" || exit 5
  liste="$liste $travail/reference-$n.$suffixe"
done

demande="Crée une image avec generate_image. Cet outil appartient à ton sous-agent image-generator : confie-lui la tâche avec invoke_subagent, une seule fois, et attends son résultat. Transmets-lui exactement ces paramètres, sans les reformuler.
ImageName : sortie
AspectRatio : $ratio
${liste:+ImagePaths :$liste
}Prompt, entre les deux lignes de tirets :
----------
$consigne
----------
Copie ensuite le fichier produit, sans le modifier, dans $travail/sortie.jpg. N’écris rien d’autre. Si l’outil échoue, ne réessaie pas : donne l’erreur exacte."

debut="$travail/debut"; : > "$debut"
reponse="$(cd "$travail" && agy -p "$demande" ${modele:+--model "$modele"} --output-format json --print-timeout 5m 2>&1 < /dev/null)"

# agy peut annoncer un succès sans image : seul le fichier fait foi.
produite="$(find "$travail" -maxdepth 1 -type f -name 'sortie*' -size +0c 2>/dev/null | head -1)"
if [ -z "$produite" ]; then
  conversation="$(printf '%s' "$reponse" | sed -n 's/.*"conversation_id"[^"]*"\([A-Za-z0-9-]*\)".*/\1/p' | head -1)"
  memoire="$HOME/.gemini/antigravity-cli/brain/$conversation"
  [ -n "$conversation" ] && [ -d "$memoire" ] &&
    produite="$(find "$memoire" -type f -newer "$debut" \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.webp' \) 2>/dev/null | head -1)"
fi
if [ -z "$produite" ]; then
  expliquer "$reponse"
  arret "Aucune image produite. Réponse d’Antigravity : $(printf '%s' "$reponse" | tail -c 500)" 5
fi

case "$(file -b --mime-type "$produite")" in
  image/jpeg) fin="jpg" ;; image/png) fin="png" ;; image/webp) fin="webp" ;;
  *) arret "Le fichier reçu n’est pas une image." 5 ;;
esac
mkdir -p "$sortie" || exit 5
cible="$sortie/$nom.$fin"; n=2
while [ -e "$cible" ]; do cible="$sortie/$nom-$n.$fin"; n=$((n + 1)); done
cp "$produite" "$cible" || exit 5
if command -v sips >/dev/null 2>&1; then
  taille="$(sips -g pixelWidth -g pixelHeight "$cible" | awk '/pixel/ { t = t (t ? " × " : "") $2 } END { print t }')"
else
  taille="$(file -b "$cible" | grep -oE '[0-9]{3,5} ?x ?[0-9]{3,5}' | tail -1 | sed 's/ *x */ × /')"
fi
echo "Image créée : $cible (${taille:-taille inconnue} px)"
echo "Google y place un filigrane invisible (SynthID). Ouvre-la et regarde-la avant d’en parler."
