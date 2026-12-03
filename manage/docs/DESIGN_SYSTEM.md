# EquiBill Manage – Designsystem

Stand 02.12.2026 · Umsetzung: `app/css/app.css` (Abschnitt 1 = Variablen)

## Haltung

Ruhige, hochwertige Arbeitsoberfläche im EquiBill-Atelier-Auftritt (zentrale CLAUDE.md Kap. 6): Ivory-Flächen, Ink-Text, Oxblood nur für primäre Aktionen, aktive Navigation und wenige Akzente. Keine Website-Effekte (kein Zoom, keine Text-Reveals), keine Verläufe, keine großen KPI-Kacheln, keine verspielte Pferdesport-Optik. Orientierung an der Bedienqualität guter SaaS-Werkzeuge, ohne deren Gestaltung zu übernehmen.

## Farben

| Variable | Wert | Einsatz | Kontrast |
|---|---|---|---|
| `--bg` | Ivory `#F3EFE8` | Seitenfläche | – |
| `--surface` | `#FBF8F3` | Karten, Tabellen, Formulare | Ink 17,58:1 |
| `--sidebar` | `#EAE4DA` | Sidebar | Ink 14,73:1 |
| `--ink` | `#151213` | Text | 16,25:1 auf Ivory |
| `--muted` | `#5E5550` | Nebentext | 6,34:1 auf Ivory, 6,86:1 auf Surface, 5,74:1 auf Sidebar (AA) |
| `--line` | `rgba(21,18,19,.12)` | Haarlinien | – |
| `--ox` | Oxblood `#6E1423` | Primärknopf, aktive Navigation, Links | 10,25:1 auf Ivory, 11,09:1 auf Surface; Ivory auf Oxblood 10,25:1 |
| `--blush` | `#E9C9C0` | Hervorhebung, aktive Zeile | Ink 12,04:1 |
| Status | grün `#2F5D3A` auf `#E3EDE3`, ocker `#6E4F0E` auf `#F3E7C9`, rot `#8A1C1C` auf `#F5DEDA` | Statusabzeichen, Hinweise (Text immer mit Wort, nie nur Farbe) | 6,36:1 · 6,13:1 · 7,22:1 |

Stone `#BDB5AB` nie für Text. Alle Werte am 02.12.2026 nach WCAG-Formel berechnet.

## Schrift

- **Inter** 400/500 für die gesamte Oberfläche (Tabellen mit `font-variant-numeric: tabular-nums`).
- **Bodoni Moda** nur für Seitentitel und die Wortmarke – sparsam, damit die Arbeitsfläche ruhig bleibt.
- Größen: 13 px (Tabellen-Nebeninfo), 14 px (Standard), 16 px (Formulare am Handy, verhindert Zoom), 28–32 px (Seitentitel).
- Labels in Versalien mit Laufweite (wie Website) nur für Abschnittsüberschriften in der Sidebar.

## Abstände und Formen

4-px-Raster (`--s1` 4 … `--s8` 48). Radius 10 px (Karten), 8 px (Knöpfe/Felder), 999 px (Abzeichen). Schatten nur sehr leicht für Dialoge.

## Komponenten (Runde 1)

Sidebar (einklappbar, am Handy als Schublade) · Kopfzeile mit Seitentitel und Demo-Abzeichen · Knöpfe (primär Oxblood, sekundär Rahmen, leise) · Kennzahl-Zeile (kompakt, keine großen Kacheln) · Karte · Tabelle · Statusabzeichen · Leerzustand/„Geplant“ · Bestätigungsdialog (`<dialog>`) · Meldung (`role="status"`).

## Komponenten (Runde 2)

Seitenkopf mit Zurück-Link, Monogramm, Status und Aktionen · Reiter (Links mit eigener Adresse, `aria-current="page"`) · Werkzeugleiste mit Suche, Filtern und Trefferzahl (`aria-live`) · Tabelle mit Zweizeilen-Zellen und ausblendbaren Spalten (Container-Abfrage: unter 760 px Tabellenbreite fallen Nebenspalten weg) · Monogramm (`avatar`) statt Foto · Statusabzeichen aktiv (grün) / inaktiv (ocker) / archiviert (grau) / offen (Blush) · Formular: Abschnitte (`fieldset`), zweispaltiges Raster (einspaltig unter 700 px), Label über dem Feld, Pflichtfeld-Stern, Hinweis unter dem Feld, Fehler mit ⚠ am Feld und gesammelt oben · Formular-Dialog · Info-Dialog · Hinweisbox (ocker = Warnung, Blush-Ton = Information) · Leerzustand in Karten.

Schaltflächen: **primär** (Oxblood, eine je Bereich) · **Rahmen** (Bearbeiten, Abbrechen) · **leise** (Archivieren, Beenden, Löschen in Tabellen) · **Gefahr** (nur in Bestätigungsdialogen zum Zurücksetzen/Löschen).

## Barrierearmut

Tastaturbedienung für alles, sichtbarer Fokus (2 px Oxblood), `aria-current="page"` in der Navigation, Überschrift jeder Seite bekommt beim Seitenwechsel den Fokus, Statusmeldungen über `role="status"`, „Bewegung reduzieren“ wird beachtet.

## Responsive

Desktop und Tablet zuerst. Unter 900 px wird die Sidebar zur Schublade (Menüknopf in der Kopfzeile). Schnellerfassung am Handy (Runde 3) bekommt große Felder (16 px) und kurze Wege.
