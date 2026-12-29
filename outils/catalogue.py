#!/usr/bin/env python3
"""Fabrique les deux versions du catalogue à partir de catalogue/catalogue.json.

    python3 outils/catalogue.py                 réécrit les deux fichiers
    python3 outils/catalogue.py --verifier      échoue s'ils ne sont pas à jour
    python3 outils/catalogue.py --actualiser    relève étoiles, licences et derniers commits sur GitHub
                                                (programme « gh » connecté), puis réécrit les fichiers

Avec --actualiser, le compte rendu signale ce qui demande une décision : extension figée
qui a changé, dépôt archivé, licence modifiée. Rien n'est mis à jour sans relecture.
"""

import datetime
import json
import re
import subprocess
import sys
from pathlib import Path

from typographie import corriger

RACINE = Path(__file__).resolve().parent.parent
SOURCE = RACINE / "catalogue/catalogue.json"
RELEVE = RACINE / "catalogue/releve.json"
POUR_CLAUDE = RACINE / "plugins/studio/skills/trouver-un-skill/catalogue.md"
POUR_TOUS = RACINE / "CATALOGUE.md"
MARKETPLACE = RACINE / ".claude-plugin/marketplace.json"
NIVEAUX = {"fige": "figé", "officiel": "officiel", "repere": "repéré"}
FORMES = {"plugin", "skill", "programme", "annuaire"}


def lire(chemin):
    return json.loads(chemin.read_text(encoding="utf-8")) if chemin.exists() else {}


def figes():
    """Extensions tierces de notre marketplace : nom → (dépôt, commit)."""
    trouves = {}
    for plugin in lire(MARKETPLACE)["plugins"]:
        source = plugin["source"]
        if isinstance(source, dict):
            depot = source.get("repo") or re.sub(r"^https://github\.com/|\.git$", "", source.get("url", ""))
            trouves[plugin["name"]] = (depot, source.get("sha", ""))
    return trouves


def controler(catalogue):
    problemes, vus = [], set()
    ici = figes()
    for fiche in catalogue["fiches"]:
        nom = fiche.get("nom", "?")
        manquants = {"nom", "depot", "metier", "niveau", "quoi"} - fiche.keys()
        if manquants:
            problemes.append(f"{nom} : il manque {', '.join(sorted(manquants))}")
            continue
        if nom in vus:
            problemes.append(f"{nom} : présent deux fois")
        vus.add(nom)
        if fiche["metier"] not in catalogue["metiers"] or fiche["niveau"] not in NIVEAUX:
            problemes.append(f"{nom} : métier ou niveau inconnu")
        if fiche["niveau"] == "repere" and fiche.get("forme") not in FORMES:
            problemes.append(f"{nom} : forme inconnue")
        if fiche["niveau"] == "fige" and ici.get(nom, ("",))[0] != fiche["depot"]:
            problemes.append(f"{nom} : figé, mais absent de la marketplace ou d'un autre dépôt")
    for nom in ici.keys() - vus:
        problemes.append(f"{nom} : dans la marketplace, mais sans fiche au catalogue")
    return problemes


def installation(fiche):
    nom, depot = fiche.get("plugin", fiche["nom"]), fiche["depot"]
    if fiche["niveau"] == "fige":
        return f"`{nom}@studio-creatif`"
    if fiche.get("marche"):
        return f"`{nom}@{fiche['marche']}`"
    if fiche["niveau"] == "officiel" and fiche.get("forme") != "skill":
        return f"`{nom}`, marketplace `{depot}`"
    return {"plugin": f"plugin `{nom}`, marketplace `{depot}`", "skill": "dossier de skill",
            "programme": "programme à installer", "annuaire": "liste à consulter"}[fiche["forme"]]


def precisions(fiche):
    morceaux = []
    if fiche.get("compte"):
        morceaux.append(f"Compte {fiche['compte']}.")
    if fiche.get("besoin"):
        morceaux.append(f"Demande {fiche['besoin']}.")
    if fiche.get("attention"):
        morceaux.append(fiche["attention"])
    return " ".join(morceaux)


def par_metier(catalogue):
    ordre = list(NIVEAUX)
    for cle, titre in catalogue["metiers"].items():
        fiches = [f for f in catalogue["fiches"] if f["metier"] == cle]
        yield titre, sorted(fiches, key=lambda f: ordre.index(f["niveau"]))


def en_francais(date):
    return "/".join(reversed(date.split("-"))) if date else ""


def nombre(valeur):
    return f"{valeur:,}".replace(",", " ") if isinstance(valeur, int) else "inconnu"


def version_claude(catalogue):
    lignes = [
        "# Catalogue du studio", "",
        "<!-- Fichier fabriqué par outils/catalogue.py : modifier catalogue/catalogue.json. -->", "",
        "- **figé** : consignes lues en entier, scripts contrôlés, bloqué sur cette version. Installable après son accord.",
        "- **officiel** : publié par l’éditeur du logiciel ou présent dans l’annuaire d’Anthropic.",
        "- **repéré** : licence et activité vérifiées, contrôle automatique passé, **pas lu en entier**. "
        "Applique le contrôle du § 2 du skill avant de proposer l’installation.", "",
        "Presque tout est écrit en anglais ; tu continues à lui répondre en français.",
    ]
    for titre, fiches in par_metier(catalogue):
        lignes += ["", f"## {titre}", ""]
        for f in fiches:
            details = precisions(f)
            lignes.append(f"- **{f['nom']}** ({NIVEAUX[f['niveau']]}, [{f['depot']}](https://github.com/{f['depot']})) : "
                          f"{f['quoi']}{' ' + details if details else ''} → {installation(f)}")
    lignes += ["", "## À ne pas proposer", ""]
    lignes += [f"- {h['depot']} : {h['pourquoi']}" for h in catalogue["hors_sujet"]]
    return "\n".join(lignes) + "\n"


def version_publique(catalogue, releve):
    depots = releve.get("depots", {})
    comptes = {n: sum(f["niveau"] == n for f in catalogue["fiches"]) for n in NIVEAUX}
    lignes = [
        "# Le catalogue", "",
        "<!-- Fichier fabriqué par outils/catalogue.py : modifier catalogue/catalogue.json. -->", "",
        f"{len(catalogue['fiches'])} extensions utiles au graphisme, au web et à la communication, en plus des skills du studio. "
        "Pas besoin de tout lire : décris ton besoin à Claude, il cherche ici, puis te propose une ou deux solutions.", "",
        "| Niveau | Combien | Ce que ça veut dire |", "|---|---|---|",
        f"| **figé** | {comptes['fige']} | Consignes lues en entier, scripts contrôlés, bloqué sur cette version. S’installe depuis ce dépôt |",
        f"| **officiel** | {comptes['officiel']} | Publié par l’éditeur du logiciel, ou présent dans l’annuaire d’Anthropic |",
        f"| **repéré** | {comptes['repere']} | Licence et activité vérifiées, contrôle automatique passé, mais **pas lu en entier**. Claude le contrôle avant de l’installer |", "",
        f"Étoiles, licences et dates relevées sur GitHub le {en_francais(releve.get('date', ''))}. "
        "Un grand nombre d’étoiles ne garantit pas la sécurité.",
    ]
    for titre, fiches in par_metier(catalogue):
        lignes += ["", f"## {titre}", "", "| Extension | À quoi ça sert | À savoir | Niveau | Étoiles | Licence | Mise à jour |",
                   "|---|---|---|---|---|---|---|"]
        for f in fiches:
            d = depots.get(f["depot"], {})
            lignes.append(f"| [{f['nom']}](https://github.com/{f['depot']}) | {f['quoi']} | {precisions(f) or '–'} | "
                          f"{NIVEAUX[f['niveau']]} | {nombre(d.get('etoiles'))} | {d.get('licence') or f.get('licence') or 'à vérifier'} | {en_francais(d.get('maj', ''))} |")
    lignes += ["", "Une extension manque, ou l’une d’elles pose problème ? Ouvre une demande dans l’onglet **Issues** du dépôt."]
    return "\n".join(lignes) + "\n"


def actualiser(catalogue):
    """Relève l'état des dépôts en une seule requête et renvoie (relevé, points à décider)."""
    ancien, ici = lire(RELEVE).get("depots", {}), {depot: sha for depot, sha in figes().values()}
    liste = sorted({f["depot"] for f in catalogue["fiches"]})
    champs = ("stargazerCount isArchived pushedAt licenseInfo { spdxId } "
              "defaultBranchRef { target { ... on Commit { oid } } }")
    morceaux = [f'r{i}: repository(owner: "{d.split("/")[0]}", name: "{d.split("/")[1]}") {{ {champs} }}' for i, d in enumerate(liste)]
    fini = subprocess.run(["gh", "api", "graphql", "-f", "query={" + " ".join(morceaux) + "}"], capture_output=True, text=True)
    try:
        donnees = json.loads(fini.stdout)["data"]
    except (json.JSONDecodeError, KeyError, TypeError):
        sys.exit(f"Relevé impossible : {(fini.stderr or fini.stdout).strip()[:400]}")
    depots, points = {}, []
    for i, depot in enumerate(liste):
        r = donnees.get(f"r{i}")
        if not r:
            points.append(f"{depot} : introuvable, à retirer ou à remplacer")
            continue
        licence = (r["licenseInfo"] or {}).get("spdxId")
        licence = None if licence == "NOASSERTION" else licence
        commit = ((r["defaultBranchRef"] or {}).get("target") or {}).get("oid", "")
        depots[depot] = {"etoiles": r["stargazerCount"], "licence": licence, "maj": r["pushedAt"][:10]}
        if r["isArchived"]:
            points.append(f"{depot} : archivé par son auteur")
        if depot in ancien and ancien[depot].get("licence") != licence:
            points.append(f"{depot} : licence passée de {ancien[depot].get('licence')} à {licence}")
        if depot in ici and commit != ici[depot]:
            points.append(f"{depot} : nouvelle version à relire, https://github.com/{depot}/compare/{ici[depot]}...{commit}")
    return {"date": datetime.date.today().isoformat(), "depots": depots}, points


def main():
    options = set(sys.argv[1:])
    if options - {"--verifier", "--actualiser"}:
        sys.exit(__doc__)
    catalogue = lire(SOURCE)
    problemes = controler(catalogue)
    if problemes:
        sys.exit("Catalogue à corriger :\n- " + "\n- ".join(problemes))
    points = []
    if "--actualiser" in options:
        releve, points = actualiser(catalogue)
        RELEVE.write_text(json.dumps(releve, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    fichiers = {POUR_CLAUDE: version_claude(catalogue), POUR_TOUS: version_publique(catalogue, lire(RELEVE))}
    fichiers = {chemin: corriger(texte)[0] for chemin, texte in fichiers.items()}
    if "--verifier" in options:
        perimes = [str(c.relative_to(RACINE)) for c, t in fichiers.items() if not c.exists() or c.read_text(encoding="utf-8") != t]
        if perimes:
            sys.exit("À régénérer avec « python3 outils/catalogue.py » : " + ", ".join(perimes))
    else:
        for chemin, texte in fichiers.items():
            chemin.write_text(texte, encoding="utf-8")
    print(f"Catalogue : {len(catalogue['fiches'])} fiches, {len(POUR_CLAUDE.read_text(encoding='utf-8'))} caractères pour Claude.")
    for point in points:
        print("À DÉCIDER : " + point)


if __name__ == "__main__":
    main()
