"""L’installateur : mode Auto, mises à jour, et aucun réglage perdu."""

import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).parent.parent / "installer.sh"
BASH = os.environ.get("STUDIO_BASH", "bash")
FAUX_CLAUDE = """#!/bin/bash
echo "$*" >> "$HOME/appels.txt"
if [ "$2" = install ]; then exit "${ECHEC:-0}"; fi
"""


@unittest.skipUnless(shutil.which("osascript") or shutil.which("node"), "ni osascript ni node")
class Installer(unittest.TestCase):
    def setUp(self):
        self.maison = Path(tempfile.mkdtemp(prefix="studio installer "))
        self.addCleanup(shutil.rmtree, self.maison)
        self.reglages = self.maison / ".claude" / "settings.json"
        outils = self.maison / "bin"
        outils.mkdir()
        (outils / "claude").write_text(FAUX_CLAUDE)
        (outils / "claude").chmod(0o755)
        self.env = {**os.environ, "HOME": str(self.maison), "PATH": f"{outils}:{os.environ['PATH']}"}
        self.env.pop("CLAUDE_CONFIG_DIR", None)

    def lancer(self, **env):
        # Comme en ligne : le script arrive par l’entrée standard.
        return subprocess.run([BASH], input=SCRIPT.read_text(), env={**self.env, **env}, capture_output=True, text=True)

    def lire(self):
        return json.loads(self.reglages.read_text())

    def test_mac_neuf(self):
        sortie = self.lancer()
        self.assertEqual(sortie.returncode, 0, sortie.stderr)
        lus = self.lire()
        self.assertEqual(lus["permissions"]["defaultMode"], "auto")
        self.assertIs(lus["extraKnownMarketplaces"]["studio-creatif"]["autoUpdate"], True)
        self.assertIn("install studio-complet@studio-creatif", (self.maison / "appels.txt").read_text())
        self.assertIn("Le studio est installé", sortie.stdout)

    def test_le_reste_est_garde(self):
        self.reglages.parent.mkdir()
        avant = {"model": "l’été", "permissions": {"deny": ["Read(./.env)"], "defaultMode": "plan"}}
        self.reglages.write_text(json.dumps(avant))
        self.assertEqual(self.lancer().returncode, 0)
        self.assertEqual(self.lancer().returncode, 0)
        lus = self.lire()
        self.assertEqual(lus["model"], "l’été")
        self.assertEqual(lus["permissions"], {"deny": ["Read(./.env)"], "defaultMode": "auto"})
        copies = sorted(self.reglages.parent.glob("settings.json.avant-studio-*"))
        self.assertTrue(copies)

    def test_un_fichier_abime_n_est_pas_touche(self):
        self.reglages.parent.mkdir()
        self.reglages.write_text("{ pas du json")
        sortie = self.lancer()
        self.assertEqual(sortie.returncode, 1)
        self.assertIn("rien changé", sortie.stderr)
        self.assertEqual(self.reglages.read_text(), "{ pas du json")

    def test_sans_installation_possible_le_geste_restant_est_dit(self):
        sortie = self.lancer(ECHEC="1")
        self.assertEqual(sortie.returncode, 0)
        self.assertIn("Reste un geste", sortie.stdout)
        self.assertNotIn("Le studio est installé", sortie.stdout)


if __name__ == "__main__":
    unittest.main()
