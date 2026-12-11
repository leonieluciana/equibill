# Prüfung: Lesbarkeit der Bodoni-Schrift (Bodoni Moda)

Stand: 11.12.2026 · Anlass: Rückmeldung mehrerer Personen, die Schrift sei teilweise zu dünn (Beispiel: Überschrift „Häufige Fragen“).
Geprüft: alle 16 Seiten (Startseite, Software, Shop, Warenkorb, Über uns, Konto, 4 Rechtsseiten, Bildnachweis, 5 Produktseiten), je bei 1440 px und 390 px Breite, gemessen im Browser (berechnete Schriftgröße, Gewicht, optische Größe). Umgesetzt am 11.12.2026: **Variante C** (opsz 28, Gewicht 500), siehe Abschnitt 6 und `AENDERUNGSVERLAUF.md`.

## 1. Ursache

Bodoni Moda ist eine Didone mit extremem Kontrast: dicke Hauptstriche, aber sehr feine Haarlinien (Querstriche, Serifen). Die Schriftdatei hat zwei Regler:

- **Gewicht** (`font-weight`): überall `400` (Regular). Nirgends kräftiger.
- **Optische Größe** (`opsz`, 6–96): je größer, desto feiner die Haarlinien. Ohne Angabe stellt der Browser sie automatisch auf die Schriftgröße in px.

Am 30.11.2026 wurde für große Überschriften schon `opsz 40` festgelegt (`css/style.css`, Abschnitt 18, Variable `--opsz-display`). Das hilft, **reicht aber bei großen Größen nicht**: Bei 60–170 px bleiben die Haarlinien trotzdem nur 1–2 px dünn. Auf Ivory wirkt das fein, auf Dunkel (Noir) und auf kleineren Bildschirmen brüchig. Außerdem gilt die Regel nur für eine feste Liste von Klassen; alles andere läuft mit automatischer optischer Größe.

Zusätzlich verstärkt der **negative Buchstabenabstand** (−0,03 bis −0,045 em) bei den großen Überschriften den Eindruck, weil die feinen Serifen dann fast zusammenlaufen.

## 2. Ergebnis nach Dringlichkeit

Bewertung: **A** = deutlich zu dünn, **B** = grenzwertig, **C** = unkritisch.

### A – Große Überschriften (Desktop 1440 px), `opsz 40`, Gewicht 400

| Größe (Desktop / Handy) | Element (CSS) | Wo | Anmerkung |
|---|---|---|---|
| 173 / 58 px | `.swp-hero__title` „EquiBill“ | Software-Seite, Noir | feinste Stelle: hell auf Dunkel |
| 144 / 54 px | `.swp-closing h2` „Weniger Büro. Mehr Pferd.“ | Software-Seite, Noir | hell auf Dunkel |
| 144 / 56 px | `.page-head__title` „Mehr als Software“ usw. | 8 Seiten (Shop, Warenkorb, Konto, Rechtsseiten, Bildnachweis, Über uns) | Seitenüberschriften |
| 109 / 51 px | `.hero h1` „The Business Behind the Sport.“, auch kursives „Business“ | Startseite, Über uns | hell auf Foto, kursiv besonders fein |
| 93 / 46 px | `.pdp__title` Produktname | 5 Produktseiten, Noir | hell auf Dunkel |
| 92 / 42 px | `.catnav__title` „Software / Business Tools / Marketing & Design“ | Shop | |
| 86 / 40 px | `.section-head h2` (Wortweise Einblendung, `span.word`) | Startseite: **„Häufige Fragen“** (Beispiel aus der Rückmeldung), „Aus dem Pferdesport…“, Rechtsseiten | genau der gemeldete Fall |
| 64 / 38 px | `.checkout__title` | Warenkorb, Konto | |
| 60 px | `.swp-specs__title` „Auf einen Blick“, `.cart__done-title` | Software (Noir), Warenkorb | kursiv |
| 50 px | `.manage__benefit h3`, `.about h2` (kursiv) | Startseite, Software | kursiv + hell auf Dunkel |

### B – Mittlere Größen ohne festgelegte optische Größe (automatisch = Schriftgröße)

| Größe | Element | Wo |
|---|---|---|
| 78 px | `.ui__pdf-title` „Rechnung“ | Software-Seite, Mockup (Noir) |
| 63 px | `.swp-case__time` „So., 21:40“, kursiv | Software-Seite (Noir) |
| 56–60 px | `.step__num` (01–03, kursiv), `.collage__vertical` „Focus“, `.word` in der Markeneinführung („Du machst den Sport…“, kursiv) | Startseite, Über uns |
| 48 px | Preise `ab 19 €/Monat`, „Dein Warenkorb ist leer.“ (kursiv) | Startseite, Software, Shop, Warenkorb |
| 44–46 px | `.product__link` (Produktnamen im Teaser), `.swp-hero__claim` (kursiv) | Startseite, Shop; Software (Noir) |
| 28–36 px | `.demo__title`, `.story__intro` (kursiv), `.cart__name`, `.credits__title`, `.swp-feature__num` (kursiv) | Software, Über uns, Warenkorb, Bildnachweis |

Diese Größen laufen mit `opsz` 28–78 und sind damit feiner als nötig. Kursiv ist bei Bodoni nochmals zarter als aufrecht.

### C – Unkritisch

Alles bis ca. 27 px: FAQ-Fragen (26 px), Einwilligungshinweis (27 px), Chat-Titel (22 px), Preise im Warenkorb (24–26 px), Tabellenköpfe, Mockup-Beschriftungen. Hier wählt die Schrift automatisch eine kräftige Textversion, das ist gut lesbar.
**Ausnahme:** `.app__brand` „EQUIBILL“ im Mockup mit nur 10 px (Versalien, weit gesperrt) und `.invoice__nr` mit 15 px: sehr klein, aber dekoratives Mockup, daher kein Handlungsbedarf.

## 3. Vergleich der Möglichkeiten

Am Beispiel „Häufige Fragen“ bei 88 px getestet (nur im Browser, nicht gespeichert):

| Variante | Eindruck |
|---|---|
| Ist: `opsz 40`, Gewicht 400 | elegant, aber Haarlinien sehr fein (wie im Foto) |
| `opsz 14`, Gewicht 400 | deutlich kräftigere Haarlinien, Charakter bleibt |
| `opsz 14`, Gewicht 500 | sehr gut lesbar, wirkt etwas plakativer |
| `opsz 28`, Gewicht 500 | guter Mittelweg: Haarlinien klar sichtbar, Eleganz bleibt |

## 4. Empfehlung (noch nicht umgesetzt)

1. **Eine Stelle ändern:** `--opsz-display` in `style.css` von `40` auf etwa `14` bis `20` senken. Wirkt auf alle in Abschnitt 18 gelisteten Überschriften (Kategorie A).
2. **Liste in Abschnitt 18 ergänzen** um die Stellen aus Kategorie B (Preise, Schritt-Nummern, „Rechnung“, Zeitangabe, Produktnamen im Teaser).
3. **Auf Noir zusätzlich Gewicht 500** für die großen Titel (hell auf Dunkel strahlt aus und wirkt dünner), Maison bleibt bei 400.
4. **Buchstabenabstand lockern**, z. B. von −0,045 em auf −0,02 em bei den größten Titeln.
5. Kursive Überschriften ebenfalls prüfen; wenn sie nach Schritt 1 noch zu fein sind, Gewicht 500.

Das ist eine Gestaltungsentscheidung (Designrichtung Atelier: „hochkontrastige Didone“). Je kräftiger, desto weniger „Mode-Magazin“. Deshalb: erst Variante wählen, dann umsetzen, danach bei 320/390/768/1440 px und beiden Themes prüfen (Kontrast ändert sich nicht, Umbrüche können sich ändern, weil kräftigere Schrift breiter läuft).

## 5. Hinweise zur Messung

- Gemessen wurde die tatsächlich berechnete Schrift im Browser, nicht nur das CSS. Die Handy-Werte gelten für 390 px Breite.
- „Haarlinie dünn“ ist hier eine Einschätzung nach Größe und optischer Größe plus Sichtprüfung am Beispiel, keine Messung in Pixeln.
- Nicht geprüft: echte Geräte (Retina vs. normale Bildschirme, Windows-Textdarstellung). Auf normalen Bildschirmen wirken Haarlinien meist noch dünner als in der Vorschau.

## 6. Umsetzung (11.12.2026, Variante C)

- `--opsz-display` 40 → 28 und `font-weight:500` für alle Stellen der Kategorien A und B (`css/style.css`, Abschnitt 18 und Nachtrag Abschnitt 29).
- Laufweite der größten Titel −0,02 em; Mindestgröße der Seitenüberschrift 48 px; langes Wort in Überschriften darf umbrechen.
- Bewusst nicht geändert: Schrift in den gezeichneten Software-Mockups (skaliert mit dem Gerät) und Texte bis ca. 27 px.
- Offen (bestand schon vorher): `impressum.html` ist bei 320 px 4 px zu breit.
