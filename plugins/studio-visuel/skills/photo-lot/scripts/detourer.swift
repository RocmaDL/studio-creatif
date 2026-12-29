// Détoure des photos sur le Mac, sans compte ni envoi. Utilise Vision, le même
// moteur que « Supprimer l’arrière-plan » dans le Finder. macOS 14 ou plus récent.
//
//   swift detourer.swift <dossier de sortie> <photo> [photo…]
//
// Les originaux restent intacts. Un résultat déjà présent n'est pas refait.
import CoreImage
import Foundation
import Vision

guard #available(macOS 14.0, *) else {
    print("Il faut macOS 14 ou plus récent. Sinon : Finder, clic droit, Actions rapides, Supprimer l’arrière-plan.")
    exit(1)
}

let arguments = Array(CommandLine.arguments.dropFirst())
guard arguments.count >= 2 else {
    print("Usage : swift detourer.swift <dossier de sortie> <photo> [photo…]")
    exit(2)
}

let sortie = URL(fileURLWithPath: arguments[0], isDirectory: true)
do {
    try FileManager.default.createDirectory(at: sortie, withIntermediateDirectories: true)
} catch {
    print("Impossible de créer le dossier \(sortie.path).")
    exit(1)
}

let contexte = CIContext()
let couleurs = CGColorSpace(name: CGColorSpace.sRGB)!
var reussies = 0
var sansSujet = 0
var echecs = 0

for chemin in arguments.dropFirst() {
    let source = URL(fileURLWithPath: chemin)
    let cible = sortie.appendingPathComponent(source.deletingPathExtension().lastPathComponent + ".png")
    if FileManager.default.fileExists(atPath: cible.path) {
        print("déjà fait   \(cible.lastPathComponent)")
        continue
    }
    do {
        let lecture = VNImageRequestHandler(url: source, options: [:])
        let demande = VNGenerateForegroundInstanceMaskRequest()
        try lecture.perform([demande])
        guard let masque = demande.results?.first, !masque.allInstances.isEmpty else {
            sansSujet += 1
            print("sans sujet  \(source.lastPathComponent)")
            continue
        }
        let decoupe = try masque.generateMaskedImage(
            ofInstances: masque.allInstances, from: lecture, croppedToInstancesExtent: false)
        try contexte.writePNGRepresentation(
            of: CIImage(cvPixelBuffer: decoupe), to: cible, format: .RGBA8, colorSpace: couleurs)
        reussies += 1
        print("détourée    \(cible.lastPathComponent)")
    } catch {
        echecs += 1
        print("échec       \(source.lastPathComponent) : \(error.localizedDescription)")
    }
}

print("\(reussies) détourée(s), \(sansSujet) sans sujet net, \(echecs) échec(s), dans \(sortie.path).")
exit(echecs == 0 ? 0 : 1)
