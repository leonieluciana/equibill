"""Aufruf im Projektordner: python3 werkzeuge/bilder_aufbereiten.py bilder-original website/assets/images/fotos
(braucht die Bibliothek Pillow: python3 -m pip install --user pillow)

Erzeugt aus bilder-original/ die fertigen WebP-Dateien für die Website.

Je Bild: Ausschnitt (Anteile 0–1 des Originals) -> Schwarz-Weiß -> Zielbreite -> WebP.
Ausnahme (Entscheidung 30.11.2026): Produkt-Packshots (KI) bleiben farbig, 4. Angabe "farbe".
Angabe "freigestellt" (Runde 19): Laptop per Maske freistellen (transparenter Hintergrund, WebP mit Alphakanal).
Metadaten (EXIF, GPS, ICC) werden nicht übernommen: Pillow schreibt sie nur, wenn man sie
ausdrücklich mitgibt. Qualität sinkt in 5er-Schritten, bis die Datei höchstens 300 KB hat.
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw

SRC = Path(sys.argv[1])  # bilder-original
DST = Path(sys.argv[2])  # website/assets/images/fotos
LIMIT = 300 * 1024

# name: (Original, (links, oben, rechts, unten) als Anteil, Zielbreite[, "farbe"])
JOBS = {
    # Hero: volles Hochformat 2:3; Startseitenbild groß -> 1600 px breit (Handout: 1600–2000)
    "hero-schimmel-boxentuer": ("hero-schimmel-boxentuer.jpg", (0, 0, 1, 1), 1600),
    # Über uns: unscharfes Auto rechts entfernt, 4:5 wie die Bildfläche
    "ueber-uns-reiterin-zaun": ("ueber-uns-reiterin-zaun.jpg", "about", 1200),  # siehe box_for
    # Über uns (10.12.2026): KI-Bild „Drei Schwestern im Pferdestall“, bereits S/W, voller Ausschnitt, Originalbreite 1672 px (Hero der Seite ueber-uns.html)
    "ueber-uns-ki-geschwister-stall": ("Drei Schwestern im Pferdestall.png", (0, 0, 1, 1), 1672),
    # Rider Portfolio: 3:2 voll, wird auf der Software-Seite hochkant beschnitten -> 1600
    "rider-portfolio-reiterin": ("rider-portfolio-reiterin.jpg", (0, 0, 1, 1), 1600),
    # Pferdekopf: 2:3 voll, auch großflächig im Abschluss der Software-Seite -> 1200
    "horse-portfolio-stall": ("horse-portfolio-stall.jpg", (0, 0, 1, 1), 1200),
    # Kategorien 01–03 (Bildkonzept 30.11.2026): KI-S/W-Serie, voller Ausschnitt in Originalgröße; die Bildfläche
    # wechselt je nach Breite das Format (4:3, breit, 4:5), der Ausschnitt wird per object-position im CSS gesetzt
    "kategorie-software-ki-smartphone": ("Pferdestall im Gegenlicht mit Smartphone-1.png", (0, 0, 1, 1), 1024),
    "kategorie-tools-ki-sattelkammer": ("Stilles Büro im Sattelraum-4.png", (0, 0, 1, 1), 1024),
    "kategorie-design-ki-reiterin-pferd": ("Inniger Moment zwischen Reiterin und Pferd-5.png", (0, 0, 1, 1), 1672),
    # Startseite, Markeneinführung (Runde 22, ersetzt "intro-ki-reiterin-stallbogen"): Reiterin am Laptop im Stallbüro;
    # Original 1536 × 1024 quer -> 4:5-Ausschnitt x 560–1379 (Sattel, Reiterin, Laptop, Pferdebild), volle Höhe,
    # Originalgröße 819 px (Anzeige bis 520 px; nicht hochgerechnet)
    "intro-ki-reiterin-laptop": ("ChatGPT-Bild 30. Nov. 2026, 11_06_01-7.png", (560/1536, 0, 1379/1536, 1), 819),
    # Packshot-Serie (Bildkonzept 30.11.2026): KI-Flatlays 1536 × 1024, je 4:3-Ausschnitt (1365 px breit,
    # links ab x px so gewählt, dass die Vorlagen vollständig bleiben), Originalgröße, farbig
    "tournament-planner-ki-flatlay": ("Saisonplan 2027 mit Turnierunterlagen.png", (120/1536, 0, 1485/1536, 1), 1365, "farbe"),
    "rider-portfolio-ki-flatlay": ("Elegantes Reiterportfolio mit Sponsorenbroschüre.png", (120/1536, 0, 1485/1536, 1), 1365, "farbe"),
    "horse-portfolio-ki-flatlay": ("Elegantes EquiBill-Pferdeexposé.png", (70/1536, 0, 1435/1536, 1), 1365, "farbe"),
    "social-media-kit-ki-flatlay": ("Elegantes EquiBill Reitturnier Flatlay.png", (86/1536, 0, 1451/1536, 1), 1365, "farbe"),
    # EquiBill Manage: Laptop frontal, leerer Bildschirm (x 388–1144, y 234–701 px im Original); dort blendet CSS die echte Oberfläche ein
    "manage-laptop-ki-flatlay": ("Minimalistischer Laptop mit Lederhandschuh.png", (135/1536, 0, 1500/1536, 1), 1365, "farbe"),
    # Software-Seite, Hero (Runde 19): derselbe KI-Laptop freigestellt (Hintergrund transparent, Handschuh entfernt),
    # Gehäuse Schwarz-Weiß; die echte Oberfläche blendet CSS auf den Bildschirm. Ausschnitt = Laptop + 4 px Rand,
    # Originalbreite 904 px (nicht hochgerechnet). Maske: siehe laptop_maske()
    "manage-laptop-ki-freigestellt": ("Minimalistischer Laptop mit Lederhandschuh.png", (318/1536, 202/1024, 1218/1536, 866/1024), 900, "freigestellt"),
    "business-kit-ki-flatlay": ("Elegante EquiBill Reitunterlagen im Flatlay.png", (110/1536, 0, 1475/1536, 1), 1365, "farbe"),
    # Galeriebilder der Produktseiten (Papierstapel): 1536 × 1024, mittiger 4:3-Ausschnitt, farbig
    "tournament-planner-ki-galerie-1": ("Elegante Turnierkosten-Kalkulation-1.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
    "tournament-planner-ki-galerie-2": ("EquiBill Saisonplan 2027 geschniegelt-1.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
    "rider-portfolio-ki-galerie-1": ("Elegantes Reiterportfolio mit Pferdeportrait-4.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
    "rider-portfolio-ki-galerie-2": ("ChatGPT-Bild 30. Nov. 2026, 16_25_35-2.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
    "horse-portfolio-ki-galerie-1": ("Elegantes EquiBill-Pferdeexposé mit Füllfederhalter.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
    "horse-portfolio-ki-galerie-2": ("EquiBill Pferde-Exposé auf Tablet-2.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
    "social-media-kit-ki-galerie-1": ("Elegante EquiBill Trainingskarten-2.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
    "social-media-kit-ki-galerie-2": ("Elegante EquiBill-Reitturnierkarten.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
    "business-kit-ki-galerie-1": ("Elegantes Reitangebot mit Pferdefoto-1.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
    "business-kit-ki-galerie-2": ("Kostenübersicht Saison 2027-2.png", (85/1536, 0, 1450/1536, 1), 1365, "farbe"),
}


def box_for(img, spec):
    w, h = img.size
    if spec == "4:3":  # größtmöglicher mittiger 4:3-Ausschnitt
        if w / h > 4 / 3:
            cw = round(h * 4 / 3); x = (w - cw) // 2
            return (x, 0, x + cw, h)
        ch = round(w * 3 / 4); y = (h - ch) // 2
        return (0, y, w, y + ch)
    if spec == "about":  # x 4–80 % (unscharfes Auto rechts entfernt), 4:5, oben ab 8,8 %
        x0, x1 = round(w * 0.04), round(w * 0.80)
        ch = round((x1 - x0) * 5 / 4); y = round(h * 0.088)
        return (x0, y, x1, y + ch)
    l, t, r, b = spec
    return (round(l * w), round(t * h), round(r * w), round(b * h))


def laptop_maske(size):
    """Maske für den frontal fotografierten KI-Laptop (Original 1536 × 1024): weiß = Laptop, schwarz = transparent.
    Kanten von Hand am Original abgelesen (Runde 19): Deckel x 374–1162, y 206–726 (oben abgerundet);
    Unterteil von y 726 (x 372–1164) schräg nach außen bis y 838 (x 322–1214), Unterkante y 862 mit runden Ecken.
    Achse x = 768 (symmetrisch). Gezeichnet in vierfacher Größe und verkleinert -> weiche, saubere Kanten."""
    k = 4
    m = Image.new("L", (size[0] * k, size[1] * k), 0)
    d = ImageDraw.Draw(m)
    S = lambda pts: [(x * k, y * k) for x, y in pts]
    d.rounded_rectangle([374 * k, 206 * k, 1162 * k, 728 * k], radius=16 * k, fill=255, corners=(True, True, False, False))
    d.polygon(S([(372, 726), (1164, 726), (1214, 838), (1214, 850), (1210, 858), (1202, 862),
                 (334, 862), (326, 858), (322, 850), (322, 838)]), fill=255)
    return m.resize(size, Image.LANCZOS)


for name, (src, spec, width, *opt) in JOBS.items():
    img = Image.open(SRC / src)
    img = ImageOps.exif_transpose(img)          # Drehung aus EXIF anwenden, bevor EXIF wegfällt
    if "freigestellt" in opt:                   # Laptop freistellen: Maske als Transparenz, dann zuschneiden
        alpha = laptop_maske(img.size)
        img = ImageOps.grayscale(img).convert("RGBA")   # Gehäuse Schwarz-Weiß
        img.putalpha(alpha)
    img = img.crop(box_for(img, spec))
    if "freigestellt" in opt:
        pass                                    # schon Schwarz-Weiß mit Transparenz
    elif "farbe" in opt:
        img = img.convert("RGB")                # Packshot: Farbe behalten (ohne Transparenz)
    else:
        img = ImageOps.grayscale(img)           # Bildstil: Schwarz-Weiß
    height = round(img.height * width / img.width)
    img = img.resize((width, height), Image.LANCZOS)
    out = DST / f"{name}.webp"
    for q in range(82, 40, -5):
        img.save(out, "WEBP", quality=q, method=6)   # ohne exif=/icc_profile= -> keine Metadaten
        if out.stat().st_size <= LIMIT:
            break
    print(f"{out.name:38} {width:>5} x {height:<5} q={q:<3} {out.stat().st_size // 1024:>4} KB")

    # Vorschaubild für die Seite „Bildnachweis“: quadratisch aus der Mitte, 240 px (= doppelte Anzeigegröße 120 px)
    side = min(img.size)
    x, y = (img.width - side) // 2, (img.height - side) // 2
    thumb = img.crop((x, y, x + side, y + side)).resize((240, 240), Image.LANCZOS)
    (DST / "vorschau").mkdir(exist_ok=True)
    thumb.save(DST / "vorschau" / f"{name}.webp", "WEBP", quality=80, method=6)
