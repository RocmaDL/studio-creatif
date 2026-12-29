"""Premier tri d'un nom de marque, avec un faux « curl » : l'essai n'appelle personne."""

import os
import re
import stat
import subprocess
import tempfile
import unittest
from urllib.parse import parse_qs, urlsplit

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(RACINE, "plugins/studio-marque/skills/plateforme-de-marque/scripts/verifier-nom.sh")
BASH = os.environ.get("STUDIO_BASH", "bash")
LANGUE = os.environ.get("STUDIO_LANGUE", "fr_FR.UTF-8")
FAUX_CURL = r"""#!/bin/sh
printf '%s\n' "$*" >> "$HOME/appels.txt"
case "$*" in
  *rdap.nic.fr*) printf 404 ;;
  *rdap.org*) printf 200 ;;
  *) printf '{"results":[{"nom_complet":"LE FOUR (LE FOUR)"}],"total_results":1}' ;;
esac
"""


class VerifierNom(unittest.TestCase):
    def setUp(self):
        temporaire = tempfile.TemporaryDirectory()
        self.addCleanup(temporaire.cleanup)
        self.maison = temporaire.name
        chemin = os.path.join(self.maison, "curl")
        with open(chemin, "w", encoding="utf-8") as fichier:
            fichier.write(FAUX_CURL)
        os.chmod(chemin, os.stat(chemin).st_mode | stat.S_IXUSR)

    def lancer(self, *arguments):
        milieu = {"PATH": f"{self.maison}:/usr/bin:/bin", "HOME": self.maison, "LANG": LANGUE}
        return subprocess.run([BASH, SCRIPT, *arguments], capture_output=True, text=True, env=milieu, timeout=60)

    def recherches(self, sortie):
        """Les liens TMview affichés, sous la forme (nom cherché, classe, façon de chercher)."""
        liens = re.findall(r"https://www\.tmdn\.org/tmview/#(\S+)", sortie)
        champs = [parse_qs(urlsplit(lien).query) for lien in liens]
        return [(c["basicSearch"][0], c.get("niceClass", [""])[0], c["criteria"][0]) for c in champs]

    def test_domaines_et_entreprises(self):
        fini = self.lancer("L'Été & Co")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertIn("leteetco.fr : probablement libre", fini.stdout)
        self.assertIn("leteetco.com : pris", fini.stdout)
        self.assertIn("LE FOUR (LE FOUR)", fini.stdout)

    def test_un_lien_par_classe(self):
        # Avec deux classes dans la même adresse, TMview n'en garde qu'une (vérifié le 29/12/2026).
        fini = self.lancer("--classes", "30,43", "Levain & Co", "L’Été d'Œuvre")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertEqual(self.recherches(fini.stdout), [
            ("Levain & Co", "30", "F"), ("Levain & Co", "43", "F"),
            ("L’Été d'Œuvre", "30", "F"), ("L’Été d'Œuvre", "43", "F"),
        ])

    def test_classes_separees_par_une_espace(self):
        fini = self.lancer("--classes", "30, 43", "Fournée")
        self.assertEqual([c for _, c, _ in self.recherches(fini.stdout)], ["30", "43"], fini.stderr)

    def test_sans_classe_dit_ou_la_trouver(self):
        fini = self.lancer("Fournée")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertEqual(self.recherches(fini.stdout), [])
        self.assertIn("tmclass.tmdn.org", fini.stdout)
        self.assertIn("--classes", fini.stdout)

    def test_classe_impossible(self):
        for classes in ("pain", "46", "0", "30;43", ""):
            fini = self.lancer("--classes", classes, "Fournée")
            self.assertEqual(fini.returncode, 2, f"{classes!r} : {fini.stdout}")
            self.assertIn("1 à 45", fini.stderr)
        self.assertFalse(os.path.exists(os.path.join(self.maison, "appels.txt")))  # refus avant tout envoi

    def test_classes_sans_nom(self):
        fini = self.lancer("--classes", "30")
        self.assertEqual(fini.returncode, 2)
        self.assertIn("Usage", fini.stderr)


if __name__ == "__main__":
    unittest.main()
