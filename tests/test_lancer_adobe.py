"""Lanceur de scripts Adobe : essais avec des applications et un osascript simulés."""

import os
import stat
import subprocess
import tempfile
import unittest
from urllib.parse import unquote

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(RACINE, "plugins/studio-outils/skills/adobe/scripts/lancer-adobe.sh")
# Une autre version de bash peut être imposée, pour vérifier celle de macOS (3.2).
BASH = os.environ.get("STUDIO_BASH", "bash")


class LanceurAdobe(unittest.TestCase):
    def setUp(self):
        temporaire = tempfile.TemporaryDirectory()
        self.addCleanup(temporaire.cleanup)
        self.dossier = temporaire.name
        for chemin in ("Adobe Photoshop 2026/Adobe Photoshop 2026.app",
                       "Adobe Photoshop 2027/Adobe Photoshop 2027.app",
                       "Adobe Illustrator 2027/Adobe Illustrator.app",
                       "Adobe After Effects 2027/Adobe After Effects 2027.app",
                       "Adobe After Effects 2027/Adobe After Effects Render Engine 2027.app"):
            os.makedirs(os.path.join(self.dossier, "Applications", chemin))
        self.jsx = os.path.join(self.dossier, "L'été à l’œuvre", "mon script.jsx")
        os.makedirs(os.path.dirname(self.jsx))
        with open(self.jsx, "w", encoding="utf-8") as fichier:
            fichier.write("1 + 1;")

    def lancer(self, *arguments, reponse="", code=0):
        faux = os.path.join(self.dossier, "bin")
        os.makedirs(faux, exist_ok=True)
        with open(os.path.join(faux, "osascript"), "w", encoding="utf-8") as fichier:
            fichier.write(f'#!/bin/sh\nprintf "%s\\n" "$@" > "{self.dossier}/recu.txt"\nprintf "%s" "{reponse}"\nexit {code}\n')
        os.chmod(fichier.name, os.stat(fichier.name).st_mode | stat.S_IEXEC)
        milieu = {**os.environ, "STUDIO_APPLICATIONS": os.path.join(self.dossier, "Applications"),
                  "PATH": faux + os.pathsep + os.environ["PATH"]}
        return subprocess.run([BASH, SCRIPT, *arguments], capture_output=True, text=True, env=milieu, timeout=60)

    def recu(self):
        with open(os.path.join(self.dossier, "recu.txt"), encoding="utf-8") as fichier:
            return fichier.read()

    def test_choisit_la_version_la_plus_recente(self):
        sortie = self.lancer("photoshop", self.jsx, "--montrer").stdout
        self.assertIn("Adobe Photoshop 2027.app", sortie)
        self.assertNotIn("Photoshop 2026", sortie)

    def test_after_effects_n_est_pas_confondu_avec_son_moteur_de_rendu(self):
        sortie = self.lancer("aftereffects", self.jsx, "--montrer").stdout
        self.assertIn("Adobe After Effects 2027.app", sortie)
        self.assertNotIn("Render Engine", sortie)

    def test_le_chemin_avec_accents_et_apostrophe_est_transmis_sans_perte(self):
        fini = self.lancer("illustrator", self.jsx, reponse="4 images")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertIn("4 images", fini.stdout)
        instruction = self.recu().strip().splitlines()[-1]
        self.assertTrue(instruction.isascii(), instruction)
        self.assertNotIn(" ", instruction.split("'")[1])
        self.assertEqual(unquote(instruction.split("'")[1]), self.jsx)

    def test_montrer_n_execute_rien(self):
        self.lancer("photoshop", self.jsx, "--montrer")
        self.assertFalse(os.path.exists(os.path.join(self.dossier, "recu.txt")))

    def test_l_autorisation_refusee_est_expliquee(self):
        fini = self.lancer("photoshop", self.jsx, reponse="execution error: Not authorized (-1743)", code=1)
        self.assertEqual(fini.returncode, 1)
        self.assertIn("Automatisation", fini.stderr)

    def test_logiciel_absent_ou_inconnu(self):
        self.assertIn("n'est pas installé", self.lancer("indesign", self.jsx).stderr)
        self.assertEqual(self.lancer("word", self.jsx).returncode, 2)
        self.assertIn("introuvable", self.lancer("photoshop", self.jsx + "x").stderr)


if __name__ == "__main__":
    unittest.main()
