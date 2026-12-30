#!/bin/bash
# Prépare Claude pour le studio, en une fois :
#   1. le mode Auto devient le mode de départ de toutes les sessions ;
#   2. le catalogue du studio est ajouté, avec ses mises à jour automatiques ;
#   3. le studio est installé, si la commande « claude » existe sur ce Mac.
# Le reste des réglages est gardé, et une copie du fichier est faite avant d’écrire.
set -euo pipefail

DEPOT="RocmaDL/studio-creatif"

# Le même texte est lu par osascript (présent sur tous les Mac) ou par node (Linux).
REGLER='
function regler(texte) {
  var r = texte.trim() === "" ? {} : JSON.parse(texte)
  var objet = function (v) { return v !== null && typeof v === "object" && !Array.isArray(v) }
  if (!objet(r)) throw new Error("réglages illisibles")
  if (!objet(r.permissions)) r.permissions = {}
  r.permissions.defaultMode = "auto"
  if (!objet(r.extraKnownMarketplaces)) r.extraKnownMarketplaces = {}
  var studio = r.extraKnownMarketplaces["studio-creatif"]
  if (!objet(studio)) studio = { source: { source: "github", repo: "RocmaDL/studio-creatif" } }
  studio.autoUpdate = true
  r.extraKnownMarketplaces["studio-creatif"] = studio
  return JSON.stringify(r, null, 2)
}'

calculer() {
  if command -v osascript >/dev/null 2>&1; then
    osascript -l JavaScript -e "$REGLER
function run(argv) { return regler(argv[0]) }" "$1"
  else
    node -e "$REGLER
console.log(regler(process.argv[1]))" "$1"
  fi
}

principal() {
  local dossier="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
  local fichier="$dossier/settings.json"
  local avant="" apres
  mkdir -p "$dossier"
  if [ -f "$fichier" ]; then avant="$(cat "$fichier")"; fi

  if ! apres="$(calculer "$avant" 2>/dev/null)" || [ -z "$apres" ]; then
    echo "Je n’arrive pas à lire $fichier. Je n’ai rien changé." >&2
    exit 1
  fi
  if [ -n "$avant" ]; then cp -p "$fichier" "$fichier.avant-studio-$(date +%Y%m%d-%H%M%S)"; fi
  printf '%s\n' "$apres" > "$fichier"
  echo "✓ Claude démarre en mode Auto. Il demande encore avant ce qui paraît risqué."
  echo "✓ Le studio se mettra à jour tout seul."

  if command -v claude >/dev/null 2>&1 &&
    { claude plugin marketplace add "$DEPOT" && claude plugin install studio-complet@studio-creatif --scope user; } </dev/null >/dev/null 2>&1; then
    echo "✓ Le studio est installé."
    # La commande réécrit la fiche du catalogue : on y remet la mise à jour automatique.
    apres="$(calculer "$(cat "$fichier")")"
    printf '%s\n' "$apres" > "$fichier"
    echo "Fermez l’application Claude, rouvrez-la, puis ouvrez une nouvelle session."
  else
    echo "Reste un geste : fermez l’application Claude et rouvrez-la. Dans l’onglet Code,"
    echo "cliquez sur +, puis Plugins, et ajoutez « studio-complet »."
    echo "Si le catalogue du studio manque, choisissez Add marketplace et collez $DEPOT."
  fi
}

principal
