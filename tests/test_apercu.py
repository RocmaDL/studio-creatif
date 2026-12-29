"""Contrôles de apercu.sh et de presse.js (skill direction-artistique). Demande un navigateur Chrome ou Chromium.

    python3 -m unittest tests/test_apercu.py
    STUDIO_BASH=/bin/bash python3 -m unittest tests/test_apercu.py    (bash 3.2 du Mac)
"""

import concurrent.futures
import os
import shutil
import struct
import subprocess
import tempfile
import unittest
import zlib
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent / "plugins/studio/skills/direction-artistique"
APERCU = SKILL / "scripts/apercu.sh"
BASH = os.environ.get("STUDIO_BASH", "bash")

PAGE = """<!doctype html><html lang="fr"><meta charset="utf-8"><style>
.feuille{width:200px;height:200px} i{position:absolute;top:0;height:200px;background:#000}</style>
<div class="feuille" style="--papier:#ffffff">
<div class="encre" data-couleur="#ffcc00"><i style="left:0;width:100px"></i></div>
<div class="encre" data-couleur="#0066ff"><i style="left:50px;width:50px"></i></div>
<div class="encre" data-couleur="#0066FF"><i style="left:106px;width:8px"></i></div>
<div class="encre" data-couleur="#cc0033" data-trame="points" data-pas="8"><i style="left:120px;width:80px;background:#808080"></i></div>
</div><script src="presse.js"></script></html>"""

# Trois sections de 300 pixels, une colonne haute comme l’écran qui reste en place, une barre fixée en bas,
# et un carré vert seulement si la page croit faire 400 pixels de large dès son ouverture.
SITE = """<!doctype html><html lang="fr" style="scroll-behavior:smooth"><meta charset="utf-8"><style>
body{margin:0;position:relative} section{height:300px}
.reste{position:sticky;top:0;height:100vh;width:50px;margin-bottom:-100vh;background:#000}
.barre{position:fixed;bottom:0;right:0;width:100px;height:20px;background:#ff00ff}</style>
<div class="reste"></div><section style="background:#ff0000"></section><section style="background:#00ff00"></section>
<section style="background:#0000ff"></section><div class="barre"></div>
<script>if (innerWidth === 400) document.querySelector('.barre').style.background = '#ffff00'</script></html>"""


def lancer(*arguments, dossier, **variables):
    return subprocess.run([BASH, str(APERCU), *map(str, arguments)], cwd=dossier, capture_output=True, text=True,
                          timeout=110, env={**os.environ, **variables})


def pixels(chemin):
    """Lit un PNG 8 bits RVB ou RVBA sans dépendance et rend (largeur, hauteur, lire(x, y))."""
    brut, pos, donnees = Path(chemin).read_bytes(), 8, b""
    while pos < len(brut):
        taille, genre = struct.unpack(">I4s", brut[pos:pos + 8])
        if genre == b"IHDR":
            largeur, hauteur, _, couleur = struct.unpack(">IIBB", brut[pos + 8:pos + 18])
        elif genre == b"IDAT":
            donnees += brut[pos + 8:pos + 8 + taille]
        pos += taille + 12
    n = {2: 3, 6: 4}[couleur]
    brut, lignes, avant, pas = zlib.decompress(donnees), [], bytearray(largeur * n), largeur * n + 1
    for y in range(hauteur):
        filtre, ligne = brut[y * pas], bytearray(brut[y * pas + 1:(y + 1) * pas])
        for i in range(len(ligne)):
            a, b, c = (ligne[i - n] if i >= n else 0), avant[i], (avant[i - n] if i >= n else 0)
            if filtre == 1:
                ajout = a
            elif filtre == 2:
                ajout = b
            elif filtre == 3:
                ajout = (a + b) // 2
            elif filtre == 4:
                p = a + b - c
                ajout = min((abs(p - a), 0, a), (abs(p - b), 1, b), (abs(p - c), 2, c))[2]
            else:
                ajout = 0
            ligne[i] = (ligne[i] + ajout) & 255
        lignes.append(ligne)
        avant = ligne
    return largeur, hauteur, lambda x, y: tuple(lignes[y][x * n:x * n + 3])


class Rendu(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.dossier = Path(cls.temp.name) / "Été à Sète & co"
        cls.dossier.mkdir()
        shutil.copy(SKILL / "assets/presse.js", cls.dossier)
        (cls.dossier / "l’affiche n° 1.html").write_text(PAGE, encoding="utf-8")
        (cls.dossier / "fond.html").write_text(PAGE.replace("left:0;width:100px", "left:-30px;width:130px"), encoding="utf-8")
        (cls.dossier / "plein.html").write_text("<body style='margin:0;background:red'><div style='height:3000px;background:blue'>", encoding="utf-8")
        (cls.dossier / "site d’essai.html").write_text(SITE, encoding="utf-8")
        (cls.dossier / "planche.html").write_text(
            "<!doctype html><body style='margin:0;background:red'><div style='height:1317px;background:blue'></div><p style='margin:0;height:20px;background:lime'>", encoding="utf-8")
        demandes = {
            "écrans": ("site d’essai.html", "écrans.png", 400, 300, 1, "ecrans"),
            "composé": ("l’affiche n° 1.html", "composé.png", 200, 200, 2),
            "plaque": ("l’affiche n° 1.html", "plaque.png", 200, 200, 1, 2),
            "fond": ("fond.html", "fond.png", 200, 200, 1, 0, 10),
            "pdf": ("l’affiche n° 1.html", "affiche.pdf"),
            "auto": ("planche.html", "planche.png", 400, "auto", 1),
            "plein": ("plein.html", "plein.png", 594, 840, 1),
            "loin": ("plein.html", "loin.png", 594, 840, ".34"),
            "presse de loin": ("l’affiche n° 1.html", "presse-loin.png", 400, 400, ".4", 0, 10),
        }
        with concurrent.futures.ThreadPoolExecutor(6) as equipe:
            cls.retours = dict(zip(demandes, equipe.map(lambda d: lancer(*d, dossier=cls.dossier), demandes.values())))
        if any(r.returncode == 2 for r in cls.retours.values()):
            raise unittest.SkipTest("aucun navigateur ici")

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def proche(self, vu, voulu):
        self.assertTrue(all(abs(a - b) <= 6 for a, b in zip(vu, voulu)), f"{vu} au lieu de {voulu}")

    def test_taille_et_message(self):
        self.assertEqual(self.retours["composé"].returncode, 0, self.retours["composé"].stderr)
        self.assertIn("400 × 400 pixels", self.retours["composé"].stdout)
        self.assertEqual([r.stderr for r in self.retours.values()], [""] * len(self.retours))

    def test_encres_surimpression_papier(self):
        _, _, lire = pixels(self.dossier / "composé.png")
        self.proche(lire(40, 100), (255, 204, 0))
        self.proche(lire(150, 100), (0, 82, 0))
        self.proche(lire(206, 100), (255, 255, 255))

    def test_un_gris_devient_des_points(self):
        _, _, lire = pixels(self.dossier / "composé.png")
        zone = [lire(x, y) for x in range(250, 390) for y in range(10, 190)]
        encre = sum(p[1] < 40 for p in zone) / len(zone)
        papier = sum(p[1] > 215 for p in zone) / len(zone)
        self.assertGreater(encre, 0.25)
        self.assertGreater(papier, 0.25)
        self.assertLess(1 - encre - papier, 0.25)

    def test_plaque_seule_en_noir(self):
        self.assertEqual(self.retours["plaque"].returncode, 0, self.retours["plaque"].stderr)
        _, _, lire = pixels(self.dossier / "plaque.png")
        self.proche(lire(75, 50), (0, 0, 0))
        self.proche(lire(110, 50), (0, 0, 0))  # l’autre couche de la même encre
        self.proche(lire(20, 50), (255, 255, 255))
        self.proche(lire(160, 50), (255, 255, 255))

    def test_fond_perdu(self):
        largeur, hauteur, lire = pixels(self.dossier / "fond.png")
        self.assertEqual((largeur, hauteur), (220, 220))
        self.proche(lire(2, 100), (255, 204, 0))  # l’aplat qui dépasse va jusqu’au bord
        self.proche(lire(85, 100), (0, 82, 0))  # la feuille n’a pas bougé : 75 + 10
        self.proche(lire(216, 4), (255, 255, 255))

    def test_le_bas_n_est_pas_rogne(self):
        largeur, hauteur, lire = pixels(self.dossier / "plein.png")
        self.assertEqual((largeur, hauteur), (594, 840))
        self.proche(lire(300, 838), (0, 0, 255))

    def test_vu_de_loin(self):
        """Le navigateur refuse une échelle sous 0,5 : le script réduit la page dans un cadre."""
        self.assertEqual(self.retours["loin"].returncode, 0, self.retours["loin"].stderr)
        largeur, hauteur, lire = pixels(self.dossier / "loin.png")
        self.assertEqual((largeur, hauteur), (202, 286))
        for coin in [(0, 0), (201, 0), (0, 285), (201, 285)]:
            self.proche(lire(*coin), (0, 0, 255))
        largeur, hauteur, lire = pixels(self.dossier / "presse-loin.png")
        self.assertEqual((largeur, hauteur), (168, 168))
        self.proche(lire(20, 40), (255, 204, 0))  # la feuille est réduite avec son fond perdu : (40 + 10) × 0,4

    def test_hauteur_qui_suit_le_contenu(self):
        self.assertEqual(self.retours["auto"].returncode, 0, self.retours["auto"].stderr)
        largeur, hauteur, lire = pixels(self.dossier / "planche.png")
        self.assertEqual((largeur, hauteur), (400, 1337))
        self.proche(lire(200, 1336), (0, 255, 0))

    def test_ecrans_cote_a_cote(self):
        self.assertEqual(self.retours["écrans"].returncode, 0, self.retours["écrans"].stderr)
        largeur, hauteur, lire = pixels(self.dossier / "écrans.png")
        self.assertEqual((largeur, hauteur), (3 * 440 + 40, 380))
        for k, couleur in enumerate([(255, 0, 0), (0, 255, 0), (0, 0, 255)]):
            gauche = 40 + k * 440
            self.proche(lire(gauche + 200, 190), couleur)  # chaque cadre est descendu à sa place
            self.proche(lire(gauche + 25, 60), (0, 0, 0))  # la colonne reste affichée, haute comme l’écran
            self.proche(lire(gauche + 25, 320), (0, 0, 0))
            self.proche(lire(gauche + 350, 330), (255, 255, 0))  # la barre fixe, et la bonne largeur dès l’ouverture

    def test_pdf(self):
        self.assertEqual(self.retours["pdf"].returncode, 0, self.retours["pdf"].stderr)
        self.assertTrue((self.dossier / "affiche.pdf").read_bytes().startswith(b"%PDF"))


class Erreurs(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.dossier = Path(self.temp.name)
        (self.dossier / "page.html").write_text("<p>Bonjour", encoding="utf-8")
        self.addCleanup(self.temp.cleanup)

    def refuse(self, code, message, *arguments, **variables):
        retour = lancer(*arguments, dossier=self.dossier, **variables)
        self.assertEqual(retour.returncode, code, retour.stderr)
        self.assertIn(message, retour.stderr + retour.stdout)
        self.assertEqual(sorted(p.name for p in self.dossier.iterdir()), ["page.html"])

    def test_demandes_incompletes(self):
        self.refuse(1, "bash apercu.sh page.html", "page.html")
        self.refuse(1, "introuvable", "absente.html", "s.png", 10, 10)
        self.refuse(1, "largeur et la hauteur", "page.html", "s.png")
        self.refuse(1, "nombres entiers", "page.html", "s.png", 200, 200, 1, 0, "3mm")
        self.refuse(1, "150 pixels", "page.html", "s.png", 728, 90)
        self.refuse(1, "nombres entiers", "page.html", "s.png", 375, 812, 1, "ecran")
        self.refuse(1, "est une image", "page.html", "s.pdf", 375, 812, 1, "ecrans")
        self.refuse(1, ".png ou .pdf", "page.html", "s.jpg", 10, 10)
        for echelle in ("1,5", "x2", ".", "1.2.3"):
            self.refuse(1, "un nombre, avec un point", "page.html", "s.png", 594, 840, echelle)
        self.refuse(1, "« auto » mesure", "page.html", "s.png", 594, "auto", 1, 0, 5)
        self.refuse(1, "« auto » mesure", "page.html", "s.png", 594, "auto", 1, "ecrans")
        self.refuse(1, "Échelle trop petite", "page.html", "s.png", 594, 840, ".08")
        self.refuse(1, "Dossier de sortie introuvable", "page.html", "nulle/part/s.png", 10, 10)

    def test_navigateur_en_panne(self):
        self.refuse(3, "n’a rien rendu", "page.html", "s.png", 10, 10, STUDIO_NAVIGATEUR="/bin/false")


if __name__ == "__main__":
    unittest.main()
