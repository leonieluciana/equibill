# EquiBill Manage – Anforderungen MVP 0.1

Stand 02.12.2026 · Quelle: Projektauftrag (Kap. 5, 10, 13). Stufen: **P0** Kern, **P1** erste Erweiterungen, **P2** spätere Roadmap (architektonisch berücksichtigt, nicht umgesetzt). Spalte „Runde“ = geplante Umsetzungsrunde (siehe `../CLAUDE.md`, Kap. 4).

| Bereich | Anforderung | Stufe | Runde | Stand |
|---|---|---|---|---|
| Rahmen | Desktop-Layout mit fester, einklappbarer Sidebar (10 Bereiche), Profil/Einstellungen/Hilfe unten | P0 | 1 | umgesetzt |
| Rahmen | Geplante Bereiche eindeutig als „Geplant“ gekennzeichnet | P0 | 1 | umgesetzt |
| Daten | Persistente lokale Demodaten, Datenzugriffsschicht für spätere Supabase-Anbindung | P0 | 1 | umgesetzt |
| Daten | Demodaten auf Ursprungsstand zurücksetzen | P0 | 1 | umgesetzt |
| Dashboard | Kennzahlen aktive Pferde/Kunden, Leistungen des Monats, nicht abgerechnet | P0 | 1 | umgesetzt (einfach) |
| Dashboard | Offene Forderungen, bezahlte Rechnungen, Umsatzentwicklung, Termine, Schnellaktionen | P0 | 6 | umgesetzt |
| Kunden | Liste, Suche, Anlegen, Bearbeiten, Archivieren; Rechnungsanschrift, Zahlungsziel, Pferde, Forderungen, Historie | P0 | 2 | umgesetzt (Forderungen und Rechnungshistorie seit Runde 4) |
| Pferde | Liste mit Suche/Filter/Sortierung; Stammdaten, Eigentümer ≠ Rechnungsempfänger, Status, Detailseite mit 8 Bereichen | P0 | 2 | umgesetzt (Profilbild mit Runde 6; Leistungen/Turniere/Abrechnungen zunächst nur Anzeige) |
| Preise | Leistungskatalog mit Standardpreisen; Preisvereinbarungen je Pferd/Kunde mit Gültigkeit | P0 | 2–3 | Vereinbarungen umgesetzt (anlegen, Preisänderung, beenden, löschen); Katalog bearbeiten mit Runde 6 |
| Leistungen | Schnelle Erfassung, Mehrfacherfassung, wiederkehrende Leistungen, Filter, Bearbeiten nur wenn offen | P0 | 3 | umgesetzt (Erfassen, mehrfach für mehrere Pferde, wiederkehrend, Filter, Bearbeiten/Löschen nur wenn offen; ohne Auslagen und ohne Leistungen ohne Pferd) |
| Abrechnung | Monatsabschluss-Assistent (5 Schritte), Unstimmigkeiten, Sammelrechnung nach Pferd gruppiert, Vorschau/PDF (Druck) | P0 | 4 | umgesetzt (PDF über den Druckdialog; echter Druck ungetestet) |
| Abrechnung | Statusmodell Entwurf … storniert; finalisierte Rechnungen unveränderlich; Storno; Zahlungen | P0 | 4 | umgesetzt |
| Turniere | Liste/Kalender, Teilnehmer, Kosten, Verteilung (gleich/individuell/ein Pferd) ohne Doppelabrechnung | P1 | 5 | umgesetzt (Liste, Teilnehmende, Kosten, Verteilung mit Vorschau, Aufheben); Steuersatz der Weiterberechnung nicht fachlich geprüft |
| Kalender | Monats- und Wochenansicht | P1 | 5 | Monatsraster und Liste umgesetzt; Wochenansicht nicht |
| Dokumente | Übersicht, Zuordnung (Metadaten) | P1 | 6 | umgesetzt als Metadaten ohne Dateien (Zuordnung zu Pferd, Kunde, Turnier, Rechnung); Leistung ohne Oberfläche, kein Profilbild |
| Auswertungen | Umsatz nach Monat/Kunde/Pferd/Kategorie, Forderungen, nicht abgerechnet, Auslagen | P1 | 6 | umgesetzt (Zeitraumfilter; kein Export) |
| Einstellungen | Betriebsprofil, Steuer, Zahlungsziel, Katalog, Nummernkreis, Rechnungslayout | P1 | 6 | umgesetzt (Betriebsprofil, Steuersatz, Zahlungsziel, Katalog, Präfix, Rechnungsfuß; Zähler gesperrt; Layout-Auswahl nicht) |
| Später | Supabase produktiv, Login, Abos, Versand, Mahnungen, E-Rechnung, OCR/KI, Kilometerrechner, Bankabgleich, DATEV, NEON, Kundenportal, PWA | P2 | – | geplant |

## Abnahmekriterien (Projektauftrag Kap. 13)

1. Kunden anlegen · 2. Pferd anlegen und Kunden zuordnen · 3. individuelle Preisvereinbarung · 4. mehrere Leistungen erfassen · 5. Monatsübersicht prüfen · 6. Rechnungsentwurf erzeugen · 7. Positionen nachvollziehen · 8. Rechnungsvorschau · 9. Neu laden ohne Datenverlust.
Zusätzlich: Preis-/Steuerberechnung, Sammelabrechnung, historische Preisstabilität, keine Doppelabrechnung, Formularvalidierung, Speicherung, responsive Darstellung, fehlerfreier Start (kein Build vorhanden).
