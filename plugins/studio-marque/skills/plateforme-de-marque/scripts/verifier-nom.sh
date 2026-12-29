#!/bin/bash
# Premier tri d'une liste de noms : domaines .fr et .com, entreprises françaises du même nom,
# et un lien par classe vers les marques déposées qui ressemblent, à ouvrir dans le navigateur.
# Sans compte ni clé. Seuls les noms à vérifier sont envoyés, à l'Afnic, à rdap.org et à l'État français.
# Compatible avec le bash 3.2 fourni par macOS.
#
#   bash verifier-nom.sh --classes 30,43 "Levain & Co" "Mie de pain" "Fournée"
set -u
classes=""
if [ "${1:-}" = "--classes" ]; then
  [ $# -gt 1 ] && classes="$(printf '%s' "$2" | tr -d ' ')" && shift
  shift
  case ",$classes," in *[!0-9,]*|*,,*) classes="0" ;; esac
  for classe in $(printf '%s' "$classes" | tr ',' ' '); do
    if [ "${#classe}" -gt 2 ] || [ "$classe" -lt 1 ] || [ "$classe" -gt 45 ]; then
      echo "Une classe est un nombre de 1 à 45, par exemple --classes 30,43." >&2; exit 2
    fi
  done
fi
[ $# -gt 0 ] || { echo 'Usage : bash verifier-nom.sh [--classes 30,43] "Nom 1" "Nom 2" …' >&2; exit 2; }

sans_accent() {
  # Remplacements octet par octet : le résultat ne dépend pas de la langue du système.
  printf '%s' "$1" | sed \
    -e 's/À/a/g;s/à/a/g;s/Â/a/g;s/â/a/g;s/Ä/a/g;s/ä/a/g' \
    -e 's/É/e/g;s/é/e/g;s/È/e/g;s/è/e/g;s/Ê/e/g;s/ê/e/g;s/Ë/e/g;s/ë/e/g' \
    -e 's/Î/i/g;s/î/i/g;s/Ï/i/g;s/ï/i/g;s/Ô/o/g;s/ô/o/g;s/Ö/o/g;s/ö/o/g' \
    -e 's/Ù/u/g;s/ù/u/g;s/Û/u/g;s/û/u/g;s/Ü/u/g;s/ü/u/g;s/Ç/c/g;s/ç/c/g;s/Œ/oe/g;s/œ/oe/g' \
    -e 's/&/et/g'
}

domaine() {
  # 404 : inconnu du registre, donc probablement libre. 200 : déjà pris.
  code="$(curl -sL -m 12 -o /dev/null -w '%{http_code}' "$1" 2>/dev/null)"
  case "$code" in 404) echo "probablement libre" ;; 200) echo "pris" ;; *) echo "à vérifier (réponse $code)" ;; esac
}

pour_adresse() {
  # Chaque octet qui n'est ni une lettre ni un chiffre devient %XX : espaces, accents, « & »…
  printf '%s' "$1" | od -An -v -tx1 | tr -s ' ' '\n' | while read -r octet; do
    case "$octet" in
      "") ;;
      3[0-9]|4[1-9a-f]|5[0-9a]|6[1-9a-f]|7[0-9a]) printf "\\x$octet" ;;
      *) printf '%%%s' "$octet" ;;
    esac
  done
}

for nom in "$@"; do
  racine="$(sans_accent "$nom" | LC_ALL=C tr '[:upper:]' '[:lower:]' | LC_ALL=C tr -cd 'a-z0-9')"
  echo "== $nom"
  if [ -z "$racine" ]; then echo "  nom illisible"; continue; fi
  echo "  $racine.fr : $(domaine "https://rdap.nic.fr/domain/$racine.fr")"
  echo "  $racine.com : $(domaine "https://rdap.org/domain/$racine.com")"
  reponse="$(curl -sG -m 15 --data-urlencode "q=$nom" --data 'per_page=5&etat_administratif=A' https://recherche-entreprises.api.gouv.fr/search 2>/dev/null)"
  total="$(printf '%s' "$reponse" | grep -o '"total_results":[0-9]*' | head -1 | cut -d: -f2)"
  if [ -z "$total" ]; then
    echo "  entreprises en activité : pas de réponse, voir annuaire-entreprises.data.gouv.fr"
  else
    echo "  entreprises en activité trouvées avec ces mots : $total"
    printf '%s' "$reponse" | grep -o '"nom_complet":"[^"]*"' | cut -d'"' -f4 | head -3 | sed 's/^/    · /'
  fi
  # TMview ne retient qu'une classe par adresse. « criteria=F » : recherche approximative, les plus proches d'abord.
  for classe in $(printf '%s' "$classes" | tr ',' ' '); do
    echo "  marques proches, classe $classe : https://www.tmdn.org/tmview/#/tmview/results?page=1&pageSize=30&criteria=F&offices=FR,EM,WO&basicSearch=$(pour_adresse "$nom")&niceClass=$classe&tmStatus=Filed,Registered"
  done
done
echo
if [ -z "$classes" ]; then
  echo "Marques déposées : trouve la classe de l'activité sur https://tmclass.tmdn.org/ec2/ (tape le métier), puis relance avec --classes."
fi
echo "Reste à faire dans le navigateur : les liens ci-dessus, data.inpi.fr, les réseaux sociaux, le sens dans d'autres langues."
