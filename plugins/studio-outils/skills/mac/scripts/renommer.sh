#!/bin/bash
# Renomme les fichiers d'un dossier d'après un modèle. Sans --appliquer, montre seulement le résultat.
# Chaque renommage est noté dans un journal qui permet de revenir en arrière.
# Compatible avec le bash 3.2 et les outils fournis par macOS.
#
#   bash renommer.sh --dossier Photos --modele "levain_produit_{n}"
#   bash renommer.sh --dossier Photos --modele "{date}_{nom}" --extensions "jpg,png" --appliquer
#   bash renommer.sh --annuler Photos/renommage-2026-12-29-101500.tsv
#
# {n} : numéro, dans l'ordre des noms.  {nom} : ancien nom, sans accent ni espace.  {date} : date du fichier.
set -u
export LC_ALL=C

arret() { echo "$1" >&2; exit 2; }
dossier=""; modele=""; extensions=""; appliquer=0; annuler=""
while [ $# -gt 0 ]; do
  case "$1" in
    --dossier|--modele|--extensions|--annuler)
      [ $# -ge 2 ] || arret "Il manque une valeur après $1."
      case "$1" in
        --dossier) dossier="$2" ;; --modele) modele="$2" ;;
        --extensions) extensions=",$(printf '%s' "$2" | tr 'A-Z' 'a-z' | tr -d ' .')," ;; --annuler) annuler="$2" ;;
      esac
      shift 2 ;;
    --appliquer) appliquer=1; shift ;;
    *) arret "Option inconnue : $1" ;;
  esac
done

tab="$(printf '\t')"

# Deux passages, par des noms provisoires : un échange de noms (a devient b, b devient a) reste possible.
deplacer() { # fichier de paires « ancien<TAB>nouveau » | dossier
  while IFS="$tab" read -r ancien nouveau; do
    mv -n -- "$2/$ancien" "$2/.renommage-$$-$nouveau" || return 1
  done < "$1"
  while IFS="$tab" read -r ancien nouveau; do
    mv -n -- "$2/.renommage-$$-$nouveau" "$2/$nouveau" || return 1
  done < "$1"
}

verifier() { # refuse tout ce qui écraserait un fichier
  doublon="$(cut -f2 "$1" | tr 'A-Z' 'a-z' | sort | uniq -d | head -1)"
  [ -z "$doublon" ] || arret "Deux fichiers auraient le même nom : $doublon. Rien n'a été renommé."
  while IFS="$tab" read -r ancien nouveau; do
    [ -f "$2/$ancien" ] || arret "Fichier introuvable : $ancien. Rien n'a été renommé."
    if [ -e "$2/$nouveau" ] && ! cut -f1 "$1" | grep -Fxq -- "$nouveau"; then
      # Sur Mac, « Photo.JPG » et « photo.jpg » désignent le même fichier : ce cas est permis.
      [ "$2/$ancien" -ef "$2/$nouveau" ] || arret "Le fichier $nouveau existe déjà. Rien n'a été renommé."
    fi
  done < "$1"
}

paires="$(mktemp "${TMPDIR:-/tmp}/renommer.XXXXXX")" || exit 1
trap 'rm -f "$paires"' EXIT

if [ -n "$annuler" ]; then
  [ -f "$annuler" ] || arret "Journal introuvable : $annuler"
  dossier="$(cd "$(dirname "$annuler")" && pwd)"
  while IFS="$tab" read -r ancien nouveau; do printf '%s\t%s\n' "$nouveau" "$ancien"; done < "$annuler" > "$paires"
  verifier "$paires" "$dossier"
  deplacer "$paires" "$dossier" || arret "Arrêt en cours de route : regarde le dossier avant de continuer."
  mv -- "$annuler" "${annuler%.tsv}-annule.tsv"
  echo "$(wc -l < "$paires" | tr -d ' ') fichier(s) ont retrouvé leur ancien nom."
  exit 0
fi

[ -d "$dossier" ] || arret "Dossier introuvable : ${dossier:-(aucun)}"
[ -n "$modele" ] || arret 'Il manque le modèle, par exemple --modele "marque_produit_{n}"'
case "$modele" in */*) arret "Le modèle ne peut pas contenir de barre oblique." ;; esac
case "$modele" in *'{n}'*|*'{nom}'*) ;; *) arret "Le modèle doit contenir {n} ou {nom}, sinon tous les fichiers auraient le même nom." ;; esac
dossier="$(cd "$dossier" && pwd)"

propre() { # minuscules, sans accent, tirets ; octet par octet (LC_ALL=C), sinon sed refuse l'intervalle en français
  printf '%s' "$1" | LC_ALL=C sed \
    -e 's/À/a/g;s/à/a/g;s/Â/a/g;s/â/a/g;s/Ä/a/g;s/ä/a/g;s/É/e/g;s/é/e/g;s/È/e/g;s/è/e/g;s/Ê/e/g;s/ê/e/g;s/Ë/e/g;s/ë/e/g' \
    -e 's/Î/i/g;s/î/i/g;s/Ï/i/g;s/ï/i/g;s/Ô/o/g;s/ô/o/g;s/Ö/o/g;s/ö/o/g;s/Ù/u/g;s/ù/u/g;s/Û/u/g;s/û/u/g;s/Ü/u/g;s/ü/u/g' \
    -e 's/Ç/c/g;s/ç/c/g;s/Œ/oe/g;s/œ/oe/g' -e "s/$(printf '\314')[$(printf '\200')-$(printf '\277')]//g" |
    LC_ALL=C tr 'A-Z' 'a-z' | LC_ALL=C tr -cs 'a-z0-9' '-' | sed -e 's/^-*//' -e 's/-*$//'
}
date_du_fichier() {
  if [ "$(uname -s)" = "Darwin" ]; then stat -f '%Sm' -t '%Y-%m-%d' "$1"; else date -r "$1" +%Y-%m-%d; fi
}

retenus="$(mktemp "${TMPDIR:-/tmp}/renommer.XXXXXX")" || exit 1
trap 'rm -f "$paires" "$retenus"' EXIT
for chemin in "$dossier"/*; do
  [ -f "$chemin" ] || continue
  nom="${chemin##*/}"
  case "$nom" in renommage-*.tsv) continue ;; esac
  case "$nom" in *"$tab"*|*'
'*) arret "Un nom contient une tabulation ou un retour à la ligne : renomme-le d'abord à la main." ;; esac
  case "$nom" in *.*) extension="$(printf '%s' "${nom##*.}" | tr 'A-Z' 'a-z')" ;; *) extension="" ;; esac
  if [ -n "$extensions" ]; then case "$extensions" in *",$extension,"*) ;; *) continue ;; esac; fi
  printf '%s\n' "$nom" >> "$retenus"
done
total="$(wc -l < "$retenus" | tr -d ' ')"
[ "$total" -gt 0 ] || arret "Aucun fichier à renommer dans ce dossier."
largeur=${#total}; [ "$largeur" -lt 2 ] && largeur=2

numero=0
while IFS= read -r nom; do
  numero=$((numero + 1))
  case "$nom" in *.*) base="${nom%.*}"; fin=".$(printf '%s' "${nom##*.}" | tr 'A-Z' 'a-z')" ;; *) base="$nom"; fin="" ;; esac
  nouveau="$modele"
  nouveau="${nouveau//\{n\}/$(printf "%0${largeur}d" "$numero")}"
  nouveau="${nouveau//\{nom\}/$(propre "$base")}"
  case "$nouveau" in *'{date}'*) nouveau="${nouveau//\{date\}/$(date_du_fichier "$dossier/$nom")}" ;; esac
  [ "$nom" = "$nouveau$fin" ] || printf '%s\t%s\n' "$nom" "$nouveau$fin" >> "$paires"
done < "$retenus"
[ -s "$paires" ] || { echo "Tous les fichiers portent déjà le bon nom."; exit 0; }
verifier "$paires" "$dossier"

while IFS="$tab" read -r ancien nouveau; do printf '%s  ->  %s\n' "$ancien" "$nouveau"; done < "$paires"
nombre="$(wc -l < "$paires" | tr -d ' ')"
if [ "$appliquer" -eq 0 ]; then
  printf '\n%s fichier(s) seraient renommés. Rien n’a changé : ajoute --appliquer pour le faire.\n' "$nombre"
  exit 0
fi
journal="$dossier/renommage-$(date +%Y-%m-%d-%H%M%S).tsv"
cp "$paires" "$journal" || arret "Impossible d'écrire le journal : rien n'a été renommé."
deplacer "$paires" "$dossier" || arret "Arrêt en cours de route. Journal : $journal"
printf '\n%s fichier(s) renommés. Pour revenir en arrière : bash renommer.sh --annuler "%s"\n' "$nombre" "$journal"
