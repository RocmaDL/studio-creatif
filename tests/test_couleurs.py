"""Outil de couleurs : contrastes connus, nuancier Adobe relu octet par octet."""

import base64
import os
import platform
import shutil
import struct
import subprocess
import unittest

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(RACINE, "plugins/studio-marque/skills/identite-visuelle/scripts/couleurs.js")
# Sur macOS, on essaie le chemin réel : osascript, sans Node.
LANCEUR = ["osascript", "-l", "JavaScript"] if platform.system() == "Darwin" else ["node"]


def lancer(*arguments):
    return subprocess.run([*LANCEUR, SCRIPT, *arguments], capture_output=True, text=True, timeout=60)


def lire_ase(octets):
    """Petit lecteur indépendant du format Adobe Swatch Exchange."""
    signature, majeure, mineure, blocs = struct.unpack(">4sHHI", octets[:12])
    assert (signature, majeure, mineure) == (b"ASEF", 1, 0)
    couleurs, place = [], 12
    for _ in range(blocs):
        nature, longueur = struct.unpack(">HI", octets[place:place + 6])
        corps = octets[place + 6:place + 6 + longueur]
        assert nature == 1 and len(corps) == longueur
        lettres = struct.unpack(">H", corps[:2])[0]
        nom = corps[2:2 + 2 * lettres].decode("utf-16-be")
        assert nom.endswith("\0")
        modele, r, v, b, _ = struct.unpack(">4sfffH", corps[2 + 2 * lettres:])
        assert modele == b"RGB "
        couleurs.append((nom[:-1], tuple(round(c * 255) for c in (r, v, b))))
        place += 6 + longueur
    assert place == len(octets)
    return couleurs


@unittest.skipUnless(shutil.which(LANCEUR[0]), f"{LANCEUR[0]} est nécessaire")
class Couleurs(unittest.TestCase):
    def test_contraste_noir_et_blanc(self):
        self.assertIn("21,00 pour 1", lancer("contraste", "#000", "#fff").stdout)

    def test_un_contraste_presque_suffisant_n_est_pas_arrondi_vers_le_haut(self):
        # #777777 sur blanc vaut 4,478 : sous le seuil de 4,5.
        sortie = lancer("contraste", "#777777", "#ffffff").stdout
        self.assertIn("4,47 pour 1", sortie)
        self.assertIn("gros titres", sortie)

    def test_rouge_et_vert_se_confondent(self):
        self.assertIn("deutéranopie", lancer("contraste", "Rouge=#c8553d", "Vert=#7a8f3c").stdout)
        self.assertIn("Aucune confusion", lancer("contraste", "#0b3d91", "#ffd400").stdout)

    def test_le_nuancier_adobe_est_lisible(self):
        sortie = lancer("ase", "Vert four=#1d3b2a", "Crème été=#f3e9d7", "#abc").stdout
        self.assertEqual(lire_ase(base64.b64decode(sortie)),
                         [("Vert four", (29, 59, 42)), ("Crème été", (243, 233, 215)), ("#aabbcc", (170, 187, 204))])

    def test_les_noms_deviennent_des_variables_propres(self):
        self.assertIn("--couleur-creme-d-ete: #f3e9d7;", lancer("variables", "Crème d’été=#f3e9d7").stdout)

    def test_une_couleur_illisible_est_refusee(self):
        fini = lancer("contraste", "#zzz", "#fff")
        self.assertIn("Couleur illisible", fini.stdout + fini.stderr)


if __name__ == "__main__":
    unittest.main()
