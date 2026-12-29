"""Le contrôle de PDF doit accepter un fichier propre et voir chaque défaut fabriqué ici."""

import importlib.util
import os
import shutil
import subprocess
import tempfile
import unittest

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHEMIN = os.path.join(RACINE, "plugins/studio-visuel/skills/impression/scripts/verifier_pdf.py")
spec = importlib.util.spec_from_file_location("verifier_pdf", CHEMIN)
verifier = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verifier)

PT = 72 / 25.4


def pdf(dossier, nom, dessin, fond_perdu=3.0, largeur=148, hauteur=210, options=()):
    """Fabrique un PDF avec Ghostscript, cadres de coupe et de fond perdu compris."""
    lp, hp, b = largeur * PT, hauteur * PT, fond_perdu * PT
    source = os.path.join(dossier, nom + ".ps")
    with open(source, "w", encoding="latin-1") as fichier:
        fichier.write(f"%!PS\n<< /PageSize [{lp + 2 * b} {hp + 2 * b}] >> setpagedevice\n")
        if fond_perdu:
            fichier.write(f"[ /TrimBox [{b} {b} {lp + b} {hp + b}] /BleedBox [0 0 {lp + 2 * b} {hp + 2 * b}] /PAGE pdfmark\n")
        fichier.write(dessin + "\nshowpage\n")
    sortie = os.path.join(dossier, nom + ".pdf")
    subprocess.run(["gs", "-q", "-dNOPAUSE", "-dBATCH", "-sDEVICE=pdfwrite", *options, f"-sOutputFile={sortie}", source],
                   check=True, capture_output=True)
    return sortie


@unittest.skipUnless(shutil.which("gs") and shutil.which("pdfinfo"), "ghostscript et poppler sont nécessaires")
class ControlePdf(unittest.TestCase):
    def setUp(self):
        self.dossier = tempfile.mkdtemp(prefix="essai-pdf-")
        self.addCleanup(shutil.rmtree, self.dossier, True)

    def etats(self, chemin, **choix):
        lignes, image = verifier.controler(chemin, **choix)
        self.addCleanup(lambda: image and shutil.rmtree(os.path.dirname(image), True))
        return {sujet: (etat, texte) for etat, sujet, texte in lignes}

    def test_un_fichier_propre_n_a_rien_a_corriger(self):
        propre = pdf(self.dossier, "propre",
                     "0.6 0.4 0.4 1 setcmykcolor 0 0 500 300 rectfill 0 0 0 1 setcmykcolor "
                     "/Helvetica findfont 12 scalefont setfont 60 400 moveto (Ouverture samedi) show",
                     options=("-dPDFSETTINGS=/prepress",))
        etats = self.etats(propre)
        self.assertNotIn(verifier.FAUX, [etat for etat, _ in etats.values()], etats)
        self.assertEqual(etats["Fond perdu"][0], verifier.OK)
        self.assertEqual(etats["Couleurs"][0], verifier.OK)
        self.assertIn("A5", etats["Format fini"][1])
        self.assertIn("240 %", etats["Encrage"][1])

    def test_l_absence_de_fond_perdu_est_vue(self):
        etats = self.etats(pdf(self.dossier, "coupe", "0 0 0 1 setcmykcolor 0 0 50 50 rectfill", fond_perdu=0))
        self.assertEqual(etats["Fond perdu"][0], verifier.FAUX)

    def test_un_fond_perdu_trop_court_est_vu(self):
        etats = self.etats(pdf(self.dossier, "court", "0 0 0 1 setcmykcolor 0 0 50 50 rectfill", fond_perdu=2))
        self.assertEqual(etats["Fond perdu"][0], verifier.VOIR)
        self.assertIn("2,0 mm", etats["Fond perdu"][1])

    def test_trop_d_encre_est_vu(self):
        etats = self.etats(pdf(self.dossier, "encre", "1 1 0.8 0.6 setcmykcolor 0 0 500 300 rectfill"))
        self.assertEqual(etats["Encrage"][0], verifier.FAUX)
        self.assertIn("340 %", etats["Encrage"][1])

    def test_les_couleurs_rvb_sont_vues(self):
        etats = self.etats(pdf(self.dossier, "rvb", "1 0.2 0.1 setrgbcolor 0 0 200 200 rectfill"))
        self.assertEqual(etats["Couleurs"][0], verifier.VOIR)

    def test_un_texte_en_noir_riche_est_vu(self):
        riche = pdf(self.dossier, "riche",
                    "0.6 0.4 0.4 1 setcmykcolor /Helvetica findfont 9 scalefont setfont 60 400 moveto (Mentions) show")
        self.assertEqual(self.etats(riche)["Texte noir"][0], verifier.FAUX)

    def test_un_texte_en_noir_rvb_est_vu(self):
        rvb = pdf(self.dossier, "noir-rvb",
                  "0.02 0 0 setrgbcolor /Helvetica findfont 9 scalefont setfont 60 400 moveto (Mentions) show")
        self.assertEqual(self.etats(rvb)["Texte noir"][0], verifier.FAUX)

    def test_un_petit_texte_est_vu(self):
        petit = pdf(self.dossier, "petit",
                    "0 0 0 1 setcmykcolor /Helvetica findfont 5 scalefont setfont 60 400 moveto (Mentions) show")
        self.assertIn("Petits textes", self.etats(petit))

    def test_une_image_trop_petite_est_vue(self):
        floue = pdf(self.dossier, "floue",
                    "gsave 60 60 translate 288 288 scale 100 100 8 [100 0 0 -100 0 100] "
                    "{ currentfile 100 string readhexstring pop } image\n" + ("7F" * 100 + "\n") * 100 + "\ngrestore")
        etats = self.etats(floue)
        self.assertEqual(etats["Images"][0], verifier.FAUX)
        self.assertIn("25 ppp", etats["Images"][1])

    def test_une_police_absente_est_vue(self):
        # Sans réglage particulier, Ghostscript n'incorpore pas Helvetica.
        sans = pdf(self.dossier, "sans",
                   "0 0 0 1 setcmykcolor /Helvetica findfont 12 scalefont setfont 60 400 moveto (Bonjour) show")
        self.assertEqual(self.etats(sans)["Polices"][0], verifier.FAUX)


if __name__ == "__main__":
    unittest.main()
