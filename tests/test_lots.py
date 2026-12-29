"""Photos par lots et déclinaisons pour les réseaux : tailles, fonds, refus, originaux intacts."""

import hashlib
import os
import shutil
import subprocess
import tempfile
import unittest

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILLS = os.path.join(RACINE, "plugins/studio-visuel/skills")
LOT = os.path.join(SKILLS, "photo-lot/scripts/lot.sh")
DECLINER = os.path.join(SKILLS, "visuel-social/scripts/decliner.sh")
BASH = os.environ.get("STUDIO_BASH", "bash")
IM = shutil.which("magick") or shutil.which("convert")


@unittest.skipUnless(IM, "ImageMagick est nécessaire")
class Lots(unittest.TestCase):
    def setUp(self):
        temporaire = tempfile.TemporaryDirectory()
        self.addCleanup(temporaire.cleanup)
        self.dossier = temporaire.name
        self.photos = os.path.join(self.dossier, "Photos d'été")
        os.mkdir(self.photos)

    def creer(self, chemin, taille, couleur):
        subprocess.run([IM, "-size", taille, f"xc:{couleur}", chemin], check=True)
        return chemin

    def lancer(self, script, *arguments):
        return subprocess.run([BASH, script, *arguments], capture_output=True, text=True, cwd=self.dossier, timeout=120)

    def lu(self, image, formule):
        return subprocess.run([IM, os.path.join(self.dossier, image), "-colorspace", "sRGB", "-format", formule, "info:"],
                              capture_output=True, text=True, check=True).stdout.strip()

    def rouge(self, image, x, y):
        return round(float(self.lu(image, f"%[fx:255*p{{{x},{y}}}.r]")))

    def empreintes(self):
        resultat = {}
        for nom in sorted(os.listdir(self.photos)):
            with open(os.path.join(self.photos, nom), "rb") as fichier:
                resultat[nom] = hashlib.sha256(fichier.read()).hexdigest()
        return resultat

    # lot.sh

    def test_lot_centre_sur_fond_et_signale_les_petites(self):
        self.creer(os.path.join(self.photos, "grande.png"), "800x400", "red")
        self.creer(os.path.join(self.photos, "petite photo.jpg"), "50x40", "red")
        with open(os.path.join(self.photos, "notes.txt"), "w", encoding="utf-8") as fichier:
            fichier.write("à ignorer")
        avant = self.empreintes()
        fini = self.lancer(LOT, "--dossier", self.photos, "--taille", "200x200", "--fond", "noir", "--marge", "10",
                           "--format", "png", "--nom", "produit", "--sortie", "export/lot")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertEqual(sorted(os.listdir(os.path.join(self.dossier, "export/lot"))), ["produit-001.png", "produit-002.png"])
        self.assertEqual(self.lu("export/lot/produit-001.png", "%wx%h"), "200x200")
        self.assertEqual(self.rouge("export/lot/produit-001.png", 100, 100), 255)   # la photo, au centre
        self.assertEqual(self.rouge("export/lot/produit-001.png", 10, 100), 0)      # la marge, noire
        self.assertEqual(self.rouge("export/lot/produit-002.png", 60, 100), 0)      # petite photo non agrandie
        self.assertIn("petite photo.jpg", fini.stdout)
        self.assertEqual(avant, self.empreintes())

    def test_lot_ne_melange_pas_deux_photos_de_meme_nom(self):
        self.creer(os.path.join(self.photos, "a.jpg"), "100x100", "red")
        self.creer(os.path.join(self.photos, "a.png"), "100x100", "blue")
        fini = self.lancer(LOT, "--dossier", self.photos, "--taille", "50x50", "--sortie", "export/lot")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertEqual(len(os.listdir(os.path.join(self.dossier, "export/lot"))), 2)

    def test_lot_refus(self):
        self.creer(os.path.join(self.photos, "a.png"), "10x10", "red")
        os.makedirs(os.path.join(self.dossier, "plein"))
        self.creer(os.path.join(self.dossier, "plein/deja.png"), "10x10", "red")
        for arguments, code in ((["--dossier", "absent", "--taille", "10x10"], 1), (["--dossier", self.photos, "--taille", "grand"], 2),
                                (["--dossier", self.photos, "--taille", "10x10", "--fond", "transparent"], 2),
                                (["--dossier", self.photos, "--taille", "10x10", "--sortie", "plein"], 1), (["--dossier"], 2)):
            self.assertEqual(self.lancer(LOT, *arguments).returncode, code, arguments)

    # decliner.sh

    def test_declinaisons_entieres_puis_sans_ecraser(self):
        visuel = self.creer(os.path.join(self.photos, "visuel.png"), "1000x500", "red")
        avant = self.empreintes()
        options = ("--image", visuel, "--formats", "story carre bidule", "--fond", "#000000", "--sortie", "export/reseaux")
        fini = self.lancer(DECLINER, *options)
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertIn("inconnu    bidule", fini.stdout)
        self.assertEqual(self.lu("export/reseaux/visuel-story-1080x1920.png", "%wx%h"), "1080x1920")
        self.assertEqual(self.rouge("export/reseaux/visuel-carre-1080x1080.png", 540, 540), 255)
        self.assertEqual(self.rouge("export/reseaux/visuel-carre-1080x1080.png", 540, 20), 0)
        self.assertIn("existe", self.lancer(DECLINER, *options).stdout)
        self.assertEqual(avant, self.empreintes())

    def test_declinaison_remplie(self):
        visuel = self.creer(os.path.join(self.photos, "visuel.png"), "1000x500", "red")
        fini = self.lancer(DECLINER, "--image", visuel, "--formats", "carre", "--mode", "remplir", "--sortie", "export/reseaux")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertEqual(self.rouge("export/reseaux/visuel-carre-1080x1080.png", 540, 5), 255)

    def test_declinaison_refus_et_liste(self):
        self.assertIn("pinterest", self.lancer(DECLINER, "--liste").stdout)
        self.assertEqual(self.lancer(DECLINER, "--image", "absente.png").returncode, 1)
        self.assertEqual(self.lancer(DECLINER, "--image", "x", "--mode").returncode, 2)


if __name__ == "__main__":
    unittest.main()
