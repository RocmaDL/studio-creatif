#!/bin/bash
# Premier tri d'une liste de noms : domaines .fr et .com, entreprises françaises du même nom.
# Sans compte ni clé. Seuls les noms à vérifier sont envoyés, à l'Afnic, à rdap.org et à l'État français.
# Compatible avec le bash 3.2 fourni par macOS.
#
#   bash verifier-nom.sh "Levain & Co" "Mie de pain" "Fournée"
set -u
[ $# -gt 0 ] || { echo 'Usage : bash verifier-nom.sh "Nom 1" "Nom 2" …' >&2; exit 2; }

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
done
echo
echo "Reste à faire à la main : marques déposées (data.inpi.fr et tmdn.org/tmview), réseaux sociaux, sens dans d'autres langues."
