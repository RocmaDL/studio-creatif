"""Mise en situation : position, ombres, refus des coins incorrects, original intact."""

import hashlib
import os
import shutil
import subprocess
import tempfile
import unittest

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(RACINE, "plugins/studio-visuel/skills/mise-en-situation/scripts/poser.sh")
BASH = os.environ.get("STUDIO_BASH", "bash")
IM = shutil.which("magick") or shutil.which("convert")
COINS = "100,100 300,120 300,280 100,300"


@unittest.skipUnless(IM, "ImageMagick est nécessaire")
class Poser(unittest.TestCase):
    def setUp(self):
        temporaire = tempfile.TemporaryDirectory()
        self.addCleanup(temporaire.cleanup)
        self.dossier = temporaire.name
        self.photo, self.visuel = os.path.join(self.dossier, "mur blanc.png"), os.path.join(self.dossier, "rouge.png")
        # Mur blanc dont la moitié droite est à l'ombre (gris 50 %).
        subprocess.run([IM, "-size", "400x400", "xc:white", "-fill", "gray50", "-draw", "rectangle 200,0 399,399", self.photo], check=True)
        subprocess.run([IM, "-size", "200x180", "xc:#ff0000", self.visuel], check=True)

    def lancer(self, *arguments):
        return subprocess.run([BASH, SCRIPT, *arguments], capture_output=True, text=True, cwd=self.dossier, timeout=120)

    def pixel(self, image, x, y):
        lu = subprocess.run([IM, image, "-colorspace", "sRGB", "-format", f"%[fx:round(255*p{{{x},{y}}}.r)] %[fx:round(255*p{{{x},{y}}}.g)]", "info:"],
                            capture_output=True, text=True, check=True).stdout
        return tuple(int(v) for v in lu.split())

    def empreinte(self, chemin):
        with open(chemin, "rb") as fichier:
            return hashlib.sha256(fichier.read()).hexdigest()

    def test_pose_avec_les_ombres(self):
        avant = self.empreinte(self.photo)
        fini = self.lancer("--photo", self.photo, "--visuel", self.visuel, "--coins", COINS, "--ombres", "100", "--sortie", "export/vue.png")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        vue = os.path.join(self.dossier, "export/vue.png")
        self.assertEqual(self.pixel(vue, 50, 200), (255, 255))              # hors de la surface : la photo
        rouge, vert = self.pixel(vue, 150, 200)                             # au soleil : rouge vif
        self.assertGreater(rouge, 245); self.assertLess(vert, 10)
        rouge, vert = self.pixel(vue, 260, 200)                             # à l'ombre : rouge assombri
        self.assertTrue(100 < rouge < 160, rouge); self.assertLess(vert, 10)
        self.assertEqual(avant, self.empreinte(self.photo))

    def test_sans_ombres(self):
        self.lancer("--photo", self.photo, "--visuel", self.visuel, "--coins", COINS, "--ombres", "0", "--sortie", "vue.png")
        self.assertGreater(self.pixel(os.path.join(self.dossier, "vue.png"), 260, 200)[0], 245)

    def test_reperes(self):
        fini = self.lancer("--photo", self.photo, "--coins", COINS, "--reperes")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertTrue(os.path.exists(os.path.join(self.dossier, "export/mur blanc-reperes.jpg")))

    def test_coins_refuses(self):
        for coins in ("100,100 300,120 300,280", "100,100 100,300 300,280 300,120", "0,0 900,0 900,300 0,300", "a,b 1,2 3,4 5,6"):
            self.assertEqual(self.lancer("--photo", self.photo, "--visuel", self.visuel, "--coins", coins).returncode, 2, coins)

    def test_ne_remplace_pas_un_fichier(self):
        self.lancer("--photo", self.photo, "--visuel", self.visuel, "--coins", COINS, "--sortie", "vue.png")
        fini = self.lancer("--photo", self.photo, "--visuel", self.visuel, "--coins", COINS, "--sortie", "vue.png")
        self.assertEqual(fini.returncode, 2)
        self.assertIn("existe déjà", fini.stderr)

    def test_previent_quand_les_proportions_different(self):
        haut = os.path.join(self.dossier, "haut.png")
        subprocess.run([IM, "-size", "100x300", "xc:blue", haut], check=True)
        self.assertIn("proportions", self.lancer("--photo", self.photo, "--visuel", haut, "--coins", COINS).stdout)


if __name__ == "__main__":
    unittest.main()
