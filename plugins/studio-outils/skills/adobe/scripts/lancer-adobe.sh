#!/bin/bash
# Exécute un script .jsx dans un logiciel Adobe installé sur ce Mac.
# N'installe, ne télécharge et n'envoie rien. Compatible avec le bash 3.2 de macOS.
#
#   bash lancer-adobe.sh photoshop|illustrator|indesign|aftereffects script.jsx [--montrer]
#
# --montrer : affiche ce qui serait exécuté, sans rien lancer.
set -u

usage() { echo 'Usage : bash lancer-adobe.sh photoshop|illustrator|indesign|aftereffects script.jsx [--montrer]' >&2; exit 2; }
[ $# -ge 2 ] || usage
logiciel="$1"; script="$2"; montrer="${3:-}"
[ -z "$montrer" ] || [ "$montrer" = "--montrer" ] || usage

case "$logiciel" in
  photoshop)    motif="Adobe Photoshop" ;;
  illustrator)  motif="Adobe Illustrator" ;;
  indesign)     motif="Adobe InDesign" ;;
  aftereffects) motif="Adobe After Effects" ;;
  *) usage ;;
esac

[ -f "$script" ] || { echo "Script introuvable : $script" >&2; exit 2; }
dossier="$(cd "$(dirname "$script")" && pwd)" || exit 2
script="$dossier/$(basename "$script")"

# Le dernier dossier dans l'ordre alphabétique est la version la plus récente.
app=""
for candidat in "${STUDIO_APPLICATIONS:-/Applications}/$motif"*/"$motif"*.app; do
  case "$candidat" in *"Render Engine"*) continue ;; esac
  [ -d "$candidat" ] && app="$candidat"
done
[ -n "$app" ] || { echo "$motif n'est pas installé dans le dossier Applications." >&2; exit 3; }

# ExtendScript lit les chemins encodés comme une adresse web : espaces et accents passent sans risque.
encoder() {
  printf '%s' "$1" | LC_ALL=C od -An -v -tx1 | tr -s ' ' '\n' | while read -r octet; do
    case "$octet" in
      '') ;;
      2d|2e|2f|3[0-9]|4[1-9a-f]|5[0-9a]|5f|6[1-9a-f]|7[0-9a]) printf "\\x$octet" ;;
      *) printf '%%%s' "$octet" | tr 'a-f' 'A-F' ;;
    esac
  done
}
javascript="\$.evalFile(new File('$(encoder "$script")'))"

case "$logiciel" in
  indesign)     commande='do script (item 1 of argv) language javascript' ;;
  aftereffects) commande='DoScript (item 1 of argv)' ;;
  *)            commande='do javascript (item 1 of argv)' ;;
esac

applescript="on run argv
  with timeout of 3600 seconds
    tell application \"$app\"
      activate
      $commande
    end tell
  end timeout
end run"

if [ -n "$montrer" ]; then
  printf 'Logiciel : %s\nInstruction : %s\n\n%s\n' "$app" "$javascript" "$applescript"
  exit 0
fi
command -v osascript >/dev/null 2>&1 || { echo "Ce script fonctionne seulement sur un Mac." >&2; exit 3; }

if reponse="$(osascript -e "$applescript" "$javascript" 2>&1)"; then
  [ -n "$reponse" ] && printf '%s\n' "$reponse"
  echo "Script terminé dans ${app##*/}."
else
  printf '%s\n' "$reponse" >&2
  case "$reponse" in
    *-1743*) echo "macOS bloque la commande. À autoriser dans Réglages Système > Confidentialité et sécurité > Automatisation." >&2 ;;
  esac
  exit 1
fi
