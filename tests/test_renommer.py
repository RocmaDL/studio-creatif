"""Renommage par lots : aperçu, application, retour en arrière, refus d'écraser."""

import glob
import os
import subprocess
import tempfile
import unittest

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(RACINE, "plugins/studio-outils/skills/mac/scripts/renommer.sh")
BASH = os.environ.get("STUDIO_BASH", "bash")


class Renommer(unittest.TestCase):
    def setUp(self):
        temporaire = tempfile.TemporaryDirectory()
        self.addCleanup(temporaire.cleanup)
        self.dossier = os.path.join(temporaire.name, "Photos d'été")
        os.makedirs(self.dossier)

    def poser(self, *noms):
        for nom in noms:
            with open(os.path.join(self.dossier, nom), "w", encoding="utf-8") as fichier:
                fichier.write(nom)

    def lancer(self, *arguments):
        return subprocess.run([BASH, SCRIPT, *arguments], capture_output=True, text=True, timeout=60)

    def contenu(self):
        lu = {}
        for nom in os.listdir(self.dossier):
            if not nom.endswith(".tsv"):
                with open(os.path.join(self.dossier, nom), encoding="utf-8") as fichier:
                    lu[nom] = fichier.read()
        return lu

    def test_apercu_ne_change_rien(self):
        self.poser("IMG 1.JPG", "IMG 2.JPG")
        fini = self.lancer("--dossier", self.dossier, "--modele", "levain_{n}")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertIn("IMG 1.JPG  ->  levain_01.jpg", fini.stdout)
        self.assertEqual(sorted(self.contenu()), ["IMG 1.JPG", "IMG 2.JPG"])

    def test_appliquer_puis_annuler(self):
        noms = ["Crème brûlée (final).PNG", "Œuvre n°3.png", "notes.txt", "sans extension"]
        self.poser(*noms)
        fini = self.lancer("--dossier", self.dossier, "--modele", "{nom}_{n}", "--appliquer")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        apres = self.contenu()
        self.assertEqual(sorted(apres), ["creme-brulee-final_01.png", "notes_02.txt", "oeuvre-n-3_04.png", "sans-extension_03"])
        self.assertEqual(apres["creme-brulee-final_01.png"], "Crème brûlée (final).PNG")
        journal = glob.glob(glob.escape(self.dossier) + "/renommage-*.tsv")
        fini = self.lancer("--annuler", journal[0])
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertEqual(self.contenu(), {nom: nom for nom in noms})

    def test_accents_decomposes_comme_sur_un_mac(self):
        self.poser("e\u0301te\u0301.png")
        self.assertIn("->  ete.png", self.lancer("--dossier", self.dossier, "--modele", "{nom}").stdout)

    def test_echange_de_noms(self):
        # « b » devient photo_01 alors que photo_01 existe et devient photo_02.
        self.poser("a.jpg", "photo_01.jpg")
        fini = self.lancer("--dossier", self.dossier, "--modele", "photo_{n}", "--appliquer")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertEqual(self.contenu(), {"photo_01.jpg": "a.jpg", "photo_02.jpg": "photo_01.jpg"})

    def test_refuse_d_ecraser(self):
        self.poser("a.jpg", "photo_01.png", "photo_01.jpg")
        fini = self.lancer("--dossier", self.dossier, "--modele", "photo_{n}", "--extensions", "JPG", "--appliquer")
        self.assertEqual(fini.returncode, 0, fini.stderr)   # les deux jpg s'échangent, le png ne bouge pas
        self.poser("creme.txt", "crème.txt")
        avant = self.contenu()
        fini = self.lancer("--dossier", self.dossier, "--modele", "{nom}", "--extensions", "txt", "--appliquer")
        self.assertEqual(fini.returncode, 2)
        self.assertIn("creme.txt existe déjà", fini.stderr)
        self.assertEqual(self.contenu(), avant)

    def test_refuse_deux_noms_identiques(self):
        self.poser("été !.txt", "été ?.txt")
        fini = self.lancer("--dossier", self.dossier, "--modele", "{nom}", "--appliquer")
        self.assertEqual(fini.returncode, 2)
        self.assertIn("même nom : ete.txt", fini.stderr)
        self.assertEqual(sorted(self.contenu()), ["été !.txt", "été ?.txt"])

    def test_refuse_un_nom_deja_pris_hors_de_la_selection(self):
        self.poser("a.jpg")
        os.makedirs(os.path.join(self.dossier, "photo_01.jpg"))
        fini = self.lancer("--dossier", self.dossier, "--modele", "photo_{n}", "--appliquer")
        self.assertEqual(fini.returncode, 2)
        self.assertIn("existe déjà", fini.stderr)

    def test_modele_sans_numero_ni_nom_est_refuse(self):
        self.poser("a.jpg")
        self.assertEqual(self.lancer("--dossier", self.dossier, "--modele", "photo").returncode, 2)
        self.assertEqual(self.lancer("--dossier", self.dossier, "--modele", "../{n}").returncode, 2)

    def test_deja_bien_nommes(self):
        self.poser("photo_01.jpg")
        self.assertIn("déjà le bon nom", self.lancer("--dossier", self.dossier, "--modele", "photo_{n}").stdout)


if __name__ == "__main__":
    unittest.main()
