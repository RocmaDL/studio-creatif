#!/usr/bin/env python3
"""Contrôle un PDF avant impression : format, fond perdu, polices, images, couleurs, encrage.

Lecture seule : le PDF n'est jamais modifié. Demande `poppler` (pdfinfo, pdffonts, pdfimages,
pdftoppm) et, pour l'encrage, `ghostscript`. Compatible avec le Python 3.9 fourni par macOS.

    python3 verifier_pdf.py fichier.pdf [--fond-perdu 3] [--encrage 300] [--ppp 300]
"""

import argparse
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zlib

# Homebrew n'est pas toujours visible depuis une application.
os.environ["PATH"] = os.pathsep.join(
    ["/opt/homebrew/bin", "/usr/local/bin", os.environ.get("PATH", "")]
)

MM = 25.4 / 72
FORMATS = {
    "A2": (420, 594), "A3": (297, 420), "A4": (210, 297), "A5": (148, 210), "A6": (105, 148),
    "DL": (99, 210), "carte de visite": (55, 85), "carré 210": (210, 210), "carré 148": (148, 148),
}
OK, VOIR, FAUX = "OK", "À VÉRIFIER", "À CORRIGER"


def lancer(*commande):
    """Sortie texte d'une commande, ou None si elle manque ou échoue."""
    if shutil.which(commande[0]) is None:
        return None
    fini = subprocess.run(commande, capture_output=True, timeout=120)
    return fini.stdout.decode("utf-8", "replace") if fini.returncode == 0 else None


def nom_du_format(largeur, hauteur):
    petit, grand = sorted((largeur, hauteur))
    for nom, (a, b) in FORMATS.items():
        if abs(petit - a) < 1 and abs(grand - b) < 1:
            return nom
    return "format libre"


def boites(infos):
    """Cadres de la première page, en points : {'TrimBox': (x0, y0, x1, y1), …}."""
    trouvees = {}
    for ligne in infos.splitlines():
        lu = re.match(r"(?:Page\s+1\s+)?(\w+Box):\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)", ligne)
        if lu:
            trouvees[lu.group(1)] = tuple(float(v) for v in lu.groups()[1:])
    return trouvees


def flux_de_page(octets):
    """Contenus de dessin du PDF, décompressés. Les images et polices sont écartées."""
    for lu in re.finditer(rb"<<(.{0,4000}?)>>\s*stream\r?\n", octets, re.S):
        entete = lu.group(1)
        if re.search(rb"/Subtype\s*/Image|/FontFile|/Length1|/ICCBased|/Type\s*/(XRef|ObjStm|Metadata)", entete):
            continue
        fin = octets.find(b"endstream", lu.end())
        brut = octets[lu.end():fin if fin > 0 else None]
        if b"/FlateDecode" in entete or b"/Fl " in entete:
            try:
                brut = zlib.decompressobj().decompress(brut)
            except zlib.error:
                continue
        elif b"/Filter" in entete:
            continue
        if re.search(rb"(?:^|\s)(BT|re|m|l|c|f|S|Do)(?:\s|$)", brut):
            yield brut


def couleurs(octets):
    """Couleurs suspectes : RVB vectoriel, texte noir qui sortirait en plusieurs encres."""
    rvb = texte_noir_riche = False
    nombre = r"[-+]?(?:\d+\.?\d*|\.\d+)"
    motif = re.compile(
        rf"(?:({nombre})\s+({nombre})\s+({nombre})\s+(?:({nombre})\s+)?)(rg|RG|k|K|scn|SCN|sc|SC)(?=\s|$)"
        r"|(?<![\w/])(BT|ET|Tj|TJ|g|q|Q)(?=\s|$)"
    )
    for flux in flux_de_page(octets):
        # Les chaînes affichées ne doivent pas être prises pour des opérateurs.
        texte = re.sub(r"\((?:\\.|[^\\()])*\)", "()", flux.decode("latin-1"))
        riche, pile, dans_texte = False, [], False
        for lu in motif.finditer(texte):
            operateur = lu.group(5) or lu.group(6)
            if lu.group(5):
                valeurs = [float(v) for v in lu.groups()[:4] if v is not None]
                if len(valeurs) == 3 and operateur != "k" and operateur != "K":
                    rvb = rvb or not (valeurs[0] == valeurs[1] == valeurs[2] == 1.0)
                    # Un noir RVB est converti en quatre encres : même défaut qu'un noir riche.
                    riche = max(valeurs) <= 0.15 if operateur.islower() else riche
                elif len(valeurs) == 4 and operateur.islower():
                    riche = valeurs[3] >= 0.85 and sum(valeurs[:3]) >= 0.3
            elif operateur == "g":
                riche = False
            elif operateur == "q":
                pile.append(riche)
            elif operateur == "Q":
                riche = pile.pop() if pile else riche
            elif operateur in ("BT", "ET"):
                dans_texte = operateur == "BT"
            elif dans_texte and riche:
                texte_noir_riche = True
    return rvb, texte_noir_riche


def encrage(chemin, limite, largeur_mm, hauteur_mm, pages):
    """(taux maximal, part de la surface au-dessus de la limite) d'après un rendu CMJN."""
    if shutil.which("gs") is None:
        return None
    pouces = max(1.0, largeur_mm * hauteur_mm / 25.4 ** 2)
    resolution = max(10, min(72, int(math.sqrt(600_000 / pouces))))
    maximum, exces, total = 0.0, 0, 0
    with tempfile.TemporaryDirectory() as dossier:
        sortie = os.path.join(dossier, "p%03d.pam")
        fini = subprocess.run(
            ["gs", "-q", "-dNOPAUSE", "-dBATCH", "-dSAFER", "-sDEVICE=pamcmyk32", f"-r{resolution}",
             f"-dLastPage={min(pages, 12)}", f"-sOutputFile={sortie}", chemin],
            capture_output=True, timeout=180)
        if fini.returncode != 0:
            return None
        for nom in sorted(os.listdir(dossier)):
            with open(os.path.join(dossier, nom), "rb") as fichier:
                donnees = fichier.read().split(b"ENDHDR\n", 1)[1]
            sommes = [c + m + j + n for c, m, j, n in
                      zip(donnees[0::4], donnees[1::4], donnees[2::4], donnees[3::4])]
            seuil = limite * 2.55 + 1
            maximum = max(maximum, max(sommes, default=0) / 2.55)
            exces += sum(1 for somme in sommes if somme > seuil)
            total += len(sommes)
    return maximum, (100 * exces / total if total else 0)


def petits_textes(chemin):
    """Plus petit corps utilisé, en points."""
    sortie = lancer("pdftohtml", "-xml", "-i", "-stdout", "-zoom", "1", chemin)
    if not sortie:
        return None
    corps = {i: float(t) for i, t in re.findall(r'<fontspec id="(\d+)" size="([\d.]+)"', sortie)}
    utilises = {i for i, contenu in re.findall(r'<text[^>]*font="(\d+)"[^>]*>(.*?)</text>', sortie, re.S)
                if re.sub(r"<[^>]+>|\s", "", contenu)}
    tailles = [corps[i] for i in utilises if corps.get(i, 0) > 0]
    return min(tailles) if tailles else None


def apercu(chemin, cadre, media):
    """Image de la première page, trait de coupe en rouge et marge de 3 mm en bleu."""
    if shutil.which("pdftoppm") is None:
        return None
    base = os.path.join(tempfile.mkdtemp(prefix="apercu-"), "page-1")
    fini = subprocess.run(["pdftoppm", "-r", "110", "-f", "1", "-l", "1", "-singlefile", "-png", chemin, base],
                          capture_output=True, timeout=60)
    if fini.returncode != 0:
        return None
    image = base + ".png"
    outil = shutil.which("magick") or shutil.which("convert")
    if outil and cadre and media:
        e = 110 / 72
        x0, y0 = (cadre[0] - media[0]) * e, (media[3] - cadre[3]) * e
        x1, y1 = (cadre[2] - media[0]) * e, (media[3] - cadre[1]) * e
        marge = 3 / 25.4 * 110
        subprocess.run([outil, image, "-type", "TrueColor", "-fill", "none", "-strokewidth", "2", "-stroke", "red", "-draw",
                        f"rectangle {x0:.0f},{y0:.0f} {x1 - 1:.0f},{y1 - 1:.0f}", "-stroke", "blue", "-draw",
                        f"rectangle {x0 + marge:.0f},{y0 + marge:.0f} {x1 - marge:.0f},{y1 - marge:.0f}", image],
                       capture_output=True, timeout=60)
    return image


def virgule(valeur, decimales=0):
    return f"{valeur:.{decimales}f}".replace(".", ",")


def controler(chemin, fond_perdu=3.0, limite=300, ppp=300):
    """Liste de (état, sujet, explication)."""
    infos = lancer("pdfinfo", "-box", chemin)
    if infos is None:
        return None
    with open(chemin, "rb") as fichier:
        octets = fichier.read()
    lignes = []
    champs = dict(re.findall(r"^([^:\n]+):\s+(.*)$", infos, re.M))
    pages = int(champs.get("Pages", "1"))
    cadres = boites(infos)
    media = cadres.get("MediaBox")
    coupe = cadres.get("TrimBox", media)
    perdu = cadres.get("BleedBox", coupe)

    largeur, hauteur = (coupe[2] - coupe[0]) * MM, (coupe[3] - coupe[1]) * MM
    lignes.append((VOIR, "Format fini",
                   f"{virgule(largeur, 1)} × {virgule(hauteur, 1)} mm ({nom_du_format(largeur, hauteur)}), "
                   f"{pages} page{'s' if pages > 1 else ''}. À comparer avec la commande."))

    bords = [(coupe[0] - perdu[0]) * MM, (coupe[1] - perdu[1]) * MM, (perdu[2] - coupe[2]) * MM, (perdu[3] - coupe[3]) * MM]
    plus_petit = min(bords)
    if plus_petit < 0.1:
        lignes.append((FAUX, "Fond perdu", f"aucun fond perdu déclaré ; il en faut {virgule(fond_perdu)} mm si une couleur ou une image touche le bord."))
    elif plus_petit < fond_perdu - 0.1:
        lignes.append((VOIR, "Fond perdu", f"{virgule(plus_petit, 1)} mm au plus étroit, pour {virgule(fond_perdu)} mm demandés."))
    else:
        lignes.append((OK, "Fond perdu", f"{virgule(plus_petit, 1)} mm sur chaque bord."))

    norme = champs.get("PDF subtype", "").strip()
    lignes.append((OK, "Norme", norme) if norme else (VOIR, "Norme", f"PDF {champs.get('PDF version', '?')} sans norme PDF/X déclarée ; PDF/X-4 est la plus demandée."))
    if champs.get("Encrypted", "no").startswith("yes"):
        lignes.append((FAUX, "Protection", "le PDF est protégé ; l’imprimeur ne pourra peut-être pas l’ouvrir."))

    polices = lancer("pdffonts", chemin)
    if polices is not None:
        absentes = []
        for ligne in polices.splitlines()[2:]:
            lu = re.match(r"(.+?)\s{2,}.*?\s(yes|no)\s+(yes|no)\s+(yes|no)\s+\d+\s+\d+\s*$", ligne)
            if lu and lu.group(2) == "no":
                absentes.append(lu.group(1).strip())
        lignes.append((FAUX, "Polices", "non incorporées : " + ", ".join(sorted(set(absentes))) + ".") if absentes
                      else (OK, "Polices", "toutes incorporées, ou textes vectorisés."))

    corps = petits_textes(chemin)
    if corps is not None and corps < 6.5:
        lignes.append((VOIR, "Petits textes", f"le plus petit fait environ {virgule(corps)} pt ; sous 6 pt, la lecture devient difficile."))

    images = lancer("pdfimages", "-list", chemin)
    rvb_image = False
    if images is not None:
        faibles, minimum = 0, None
        for ligne in images.splitlines()[2:]:
            c = ligne.split()
            if len(c) < 14 or c[2] != "image":
                continue
            rvb_image = rvb_image or c[5] in ("rgb", "icc") and c[6] == "3"
            densite = min(int(c[12]), int(c[13]))
            minimum = densite if minimum is None else min(minimum, densite)
            faibles += densite < ppp * 0.83
        if minimum is not None:
            etat = FAUX if minimum < ppp * 0.5 else VOIR if faibles else OK
            lignes.append((etat, "Images", f"la moins fine est à {minimum} ppp à taille réelle, pour {ppp} conseillés."))

    rvb_vecteur, noir_riche = couleurs(octets)
    if rvb_image or rvb_vecteur:
        ou = " et ".join(n for n, vrai in (("des images", rvb_image), ("des textes ou aplats", rvb_vecteur)) if vrai)
        lignes.append((VOIR, "Couleurs", f"{ou} en RVB. À convertir en CMJN, sauf si l’imprimeur accepte un PDF/X-4 avec profils."))
    else:
        lignes.append((OK, "Couleurs", "aucun élément RVB repéré."))
    if noir_riche:
        lignes.append((FAUX, "Texte noir", "du texte est en noir RVB ou de plusieurs encres, donc flou une fois imprimé ; préférer 100 % de noir seul."))

    mesure = encrage(chemin, limite, largeur, hauteur, pages)
    if mesure is not None:
        maximum, part = mesure
        note = " (estimation, car le fichier contient du RVB)" if rvb_image or rvb_vecteur else ""
        if part > 0.05:
            lignes.append((FAUX, "Encrage", f"jusqu’à {virgule(maximum)} %{note}, au-dessus de {limite} % sur {virgule(part, 1)} % de la surface."))
        else:
            lignes.append((OK, "Encrage", f"{virgule(maximum)} % au maximum{note}, pour {limite} % admis."))
    return lignes, apercu(chemin, coupe, media)


def main():
    arguments = argparse.ArgumentParser(description="Contrôle un PDF avant impression, sans le modifier.")
    arguments.add_argument("pdf")
    arguments.add_argument("--fond-perdu", type=float, default=3.0, help="en millimètres")
    arguments.add_argument("--encrage", type=int, default=300, help="taux maximal, en %%")
    arguments.add_argument("--ppp", type=int, default=300, help="finesse conseillée des images")
    choix = arguments.parse_args()
    if not os.path.isfile(choix.pdf):
        sys.exit(f"Fichier introuvable : {choix.pdf}")
    if shutil.which("pdfinfo") is None:
        sys.exit("Il manque « poppler ». Le skill mac explique comment l’installer (brew install poppler ghostscript).")
    resultat = controler(choix.pdf, choix.fond_perdu, choix.encrage, choix.ppp)
    if resultat is None:
        sys.exit("Ce PDF est illisible ou protégé par un mot de passe.")
    lignes, image = resultat
    print(f"Contrôle de {os.path.basename(choix.pdf)}\n")
    for etat in (FAUX, VOIR, OK):
        for e, sujet, explication in lignes:
            if e == etat:
                print(f"[{e}] {sujet} : {explication}")
    if shutil.which("gs") is None:
        print("[NON CONTRÔLÉ] Encrage : il manque « ghostscript ».")
    print("[NON CONTRÔLÉ] Surimpression, tons directs, transparences : à voir dans Acrobat ou InDesign.")
    if image:
        print(f"\nAperçu, coupe en rouge et marge de 3 mm en bleu : {image}")


if __name__ == "__main__":
    main()
