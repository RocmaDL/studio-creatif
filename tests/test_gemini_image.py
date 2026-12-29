"""Création d'image par Antigravity, avec un faux programme « agy »."""

import os
import stat
import subprocess
import tempfile
import unittest

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(RACINE, "plugins/studio-visuel/skills/image-ia/scripts/gemini-image.sh")
BASH = os.environ.get("STUDIO_BASH", "bash")
# Un Mac français travaille en fr_FR.UTF-8 : sed y est plus strict qu'en C.UTF-8.
LANGUE = os.environ.get("STUDIO_LANGUE", "fr_FR.UTF-8")
# Plus petit PNG valide (1 × 1 px)
PNG = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000001e221bc330000000049454e44ae426082")


class GeminiImage(unittest.TestCase):
    def setUp(self):
        temporaire = tempfile.TemporaryDirectory()
        self.addCleanup(temporaire.cleanup)
        self.dossier = os.path.join(temporaire.name, "Projet d'été")
        self.maison = os.path.join(temporaire.name, "maison")
        self.programmes = os.path.join(temporaire.name, "programmes")
        for dossier in (self.dossier, self.maison, self.programmes):
            os.makedirs(dossier)
        with open(os.path.join(self.maison, "image.png"), "wb") as fichier:
            fichier.write(PNG)

    def faux_agy(self, corps):
        chemin = os.path.join(self.programmes, "agy")
        with open(chemin, "w", encoding="utf-8") as fichier:
            fichier.write('#!/bin/sh\nprintf "%s\\n" "$2" > "$HOME/demande.txt"; ls > "$HOME/dossier.txt"; echo "$*" | tail -1 > "$HOME/options.txt"\n' + corps + "\n")
        os.chmod(chemin, os.stat(chemin).st_mode | stat.S_IXUSR)

    def lancer(self, *arguments):
        milieu = {"PATH": f"{self.programmes}:/usr/bin:/bin", "HOME": self.maison, "LANG": LANGUE}
        return subprocess.run([BASH, SCRIPT, *arguments], capture_output=True, text=True, cwd=self.dossier, env=milieu, timeout=60)

    def lu(self, nom):
        with open(os.path.join(self.maison, nom), encoding="utf-8") as fichier:
            return fichier.read()

    def test_image_rangee_sans_ecraser(self):
        self.faux_agy('cp "$HOME/image.png" sortie.jpg; echo "{}"')
        consigne = 'Affiche avec le texte "Ouvert l\'été", 3 % de $remise'
        for attendu in ("vitrine-d-ete.png", "vitrine-d-ete-2.png"):
            fini = self.lancer("--nom", "Vitrine d'Été", "--ratio", "4:3", "--consigne", consigne)
            self.assertEqual(fini.returncode, 0, fini.stderr)
            self.assertIn(attendu, fini.stdout)
            self.assertTrue(os.path.exists(os.path.join(self.dossier, "export/images", attendu)))
        self.assertIn(consigne, self.lu("demande.txt"))      # transmise mot pour mot
        self.assertIn("AspectRatio : 4:3", self.lu("demande.txt"))

    def test_reference_copiee_dans_un_dossier_a_part(self):
        self.faux_agy('cp "$HOME/image.png" sortie.jpg; echo "{}"')
        fini = self.lancer("--nom", "a", "--consigne", "x", "--modele", "gemini-essai", "--reference", os.path.join(self.maison, "image.png"))
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertIn("reference-1.png", self.lu("dossier.txt"))
        self.assertIn("--model gemini-essai --output-format json", self.lu("options.txt"))
        self.assertIn("/reference-1.png", self.lu("demande.txt"))

    def test_image_retrouvee_dans_la_memoire_d_antigravity(self):
        self.faux_agy('d="$HOME/.gemini/antigravity-cli/brain/ab-12"; mkdir -p "$d"; sleep 1; cp "$HOME/image.png" "$d/sortie_1.png"; '
                      'echo \'{"conversation_id": "ab-12", "status": "SUCCESS"}\'')
        fini = self.lancer("--nom", "a", "--consigne", "x")
        self.assertEqual(fini.returncode, 0, fini.stderr)

    def test_pannes_expliquees(self):
        for reponse, code, mot in (("HTTP 429 RESOURCE_EXHAUSTED", 10, "Limite"), ("HTTP 503: No capacity available", 11, "saturés"),
                                   ("You are not signed in", 4, "connecté"), ("bizarre", 5, "bizarre")):
            self.faux_agy(f'echo "{reponse}"')
            fini = self.lancer("--nom", "a", "--consigne", "x")
            self.assertEqual(fini.returncode, code, reponse)
            self.assertIn(mot, fini.stderr)

    def test_etat(self):
        self.faux_agy('case "$1 $2" in "login --status") exit 0 ;; "usage "*) echo "Weekly Limit Remaining 72%" ;; *) echo "agy 1.6" ;; esac')
        fini = self.lancer("--etat")
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertIn("72%", fini.stdout)
        self.faux_agy('case "$1 $2" in "login --status") exit 1 ;; *) echo "agy 1.6" ;; esac')
        fini = self.lancer("--etat")
        self.assertEqual(fini.returncode, 4)
        self.assertIn("agy login", fini.stderr)

    def test_agy_absent(self):
        fini = self.lancer("--etat")
        self.assertEqual(fini.returncode, 3)
        self.assertIn("google-pro", fini.stderr)

    def test_demandes_incorrectes(self):
        self.faux_agy("exit 9")
        for arguments in (["--nom", "a"], ["--consigne", "x"], ["--nom", "a", "--consigne", "x", "--ratio", "5:4"],
                          ["--nom", "a", "--consigne", "x", "--reference", "absente.jpg"], ["--nom"], ["--bidule", "x"]):
            self.assertEqual(self.lancer(*arguments).returncode, 2, arguments)


if __name__ == "__main__":
    unittest.main()
