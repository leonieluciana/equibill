# EquiBill Manage – MVP 0.1 (Demo)

Verwaltungs- und Abrechnungssoftware für Berufsreiter, Bereiter, Trainer und Pferdebetriebe. **Demo eines fiktiven Unternehmens mit erfundenen Daten**; keine echte Rechnungsstellung. Eigenständig neben der Website (`../website/`), die davon unberührt bleibt.

## Starten

1. Terminal öffnen und in den Projektordner `equibill/` wechseln.
2. Server starten:
   ```bash
   python3 manage/server.py
   ```
3. Im Browser **http://localhost:8745** öffnen.
4. Beenden mit `Ctrl + C` im Terminal.

Warum nicht per Doppelklick? Die Anwendung ist in Module aufgeteilt (`import …`). Browser laden Module aus Sicherheitsgründen nur über eine Webadresse, nicht direkt aus einer Datei. Es muss nichts installiert werden (Python 3 ist auf dem Mac vorhanden). `server.py` sorgt zusätzlich dafür, dass der Browser nach Änderungen immer die neue Fassung lädt.

## Stand nach Runde 6 (18.12.2026)

**Neu in Runde 6 (Dashboard, Auswertungen, Dokumente, Einstellungen), im Browser getestet**
- **Einstellungen:** Betriebsprofil und Rechnungsvorgaben bearbeiten (Platzhalter für Steuer und Bank, echt aussehende IBANs werden abgelehnt; die laufende Rechnungsnummer bleibt gesperrt). **Leistungskatalog** verwalten: Leistungen und Kategorien anlegen, ändern, deaktivieren, löschen (nur wenn unbenutzt); Preisänderungen gelten nur für neue Erfassungen.
- **Dokumente:** nur **Angaben** (Titel, Art, Dateiname, Größe), **keine Dateien**; Zuordnung zu Pferd, Kunde, Turnier und Rechnung, auch direkt auf deren Seiten.
- **Auswertungen:** Umsatz netto nach Monat, Kunde, Pferd und Kategorie mit Zeitraumfilter, offene Forderungen, nicht abgerechnete Leistungen, Auslagen. Die Grundlage steht auf der Seite.
- **Dashboard:** Zahlungseingang, Umsatzverlauf der letzten sechs Monate, Schnellaktionen.
- Noch nicht: Screenreader-Test, Export (CSV/DATEV), echte Dateien, Profilbilder, Verknüpfung eines Dokuments mit einer einzelnen Leistung, Wochenansicht im Kalender. Runde 7 ist der Gesamttest.

## Stand nach Runde 5

**Neu in Runde 5 (Turniere und Kalender), im Browser getestet**
- **Turniere:** Liste, anlegen, bearbeiten, absagen; teilnehmende Pferde hinzufügen und entfernen.
- **Gemeinsame Kosten** (Transport, Startgeld, Übernachtung …) erfassen und **auf Pferde verteilen**: gleichmäßig, individuell oder auf ein Pferd, mit Vorschau; die Summe stimmt immer auf den Cent. Anteile werden zu offenen Leistungen und laufen in den Monatsabschluss; nichts wird doppelt abgerechnet.
- **Kalender:** Monatsraster und Liste mit Terminen, Turnieren und (optional) wiederkehrenden Leistungen; Termine anlegen, bearbeiten, löschen.
- Noch nicht: Wochenansicht, Belege (Runde 6), Auswertungen, Screenreader-Test; Steuersatz der Weiterberechnung ist eine Demo-Annahme.

## Stand nach Runde 4

**Neu in Runde 4 (Monatsabschluss und Rechnungen), im Browser getestet**
- **Rechnungsentwürfe** aus offenen Leistungen, **Monatsabschluss-Assistent** (5 Schritte mit Prüfung auf Unstimmigkeiten), **Finalisieren** mit lückenloser Nummer, **Storno** mit Stornorechnung, **Vorschau zum Drucken** (PDF über den Druckdialog) und **Zahlungen** (teilweise/voll, zurücknehmen).
- **Offene Forderungen** in Übersicht, Abrechnungsliste und Kundenseite; „überfällig“ wird aus dem Fälligkeitsdatum berechnet.
- Alles Demo: keine echte Rechnungsstellung, keine geprüfte Rechtskonformität. Noch nicht: Versand, Mahnungen, E-Rechnung, Jahreswechsel beim Nummernzähler, echter Druck getestet.

## Stand nach Runde 3

**Neu in Runde 3 (Leistungen und Kosten), im Browser getestet**
- **Leistungsliste** mit Filtern (Monat, Pferd, Kunde, Kategorie, Status), Suche und Summen; jede Zeile zeigt, woher der Preis kommt.
- **Leistung erfassen** mit automatischer Preisfindung, **für mehrere Pferde auf einmal**, **bearbeiten und löschen** (nur solange offen) und **wiederkehrende Leistungen** (Vorlagen, Monat erzeugen mit Vorschau). Preise werden beim Erfassen eingefroren.
- Pferde-, Kunden- und Übersichtsseite verlinken auf die Leistungen.
- Noch nicht: Katalog bearbeiten (Runde 6), Leistungen ohne Pferd, Screenreader-Test.

**Aus Runde 2**
- **Kunden:** Liste mit Suche (auch nach Pferdenamen), Status-Filter und Sortierung; Anlegen und Bearbeiten mit Prüfung und deutschen Fehlermeldungen (Knopf „Testdaten einfügen“ für erfundene Daten); Detailseite mit Stammdaten, Pferden (Eigentümer/Rechnungsempfänger), nicht abgerechneten Leistungen, Preisvereinbarungen und Notizen; Archivieren (gesperrt, solange der Kunde noch für ein Pferd zuständig ist) und Reaktivieren.
- **Pferde:** Liste mit Suche, Filter (Status, Kunde) und Sortierung; Anlegen (auch direkt aus der Kundenseite mit vorausgewähltem Eigentümer) und Bearbeiten; Eigentümer und Rechnungsempfänger getrennt, Wechsel mit Datum und Verlauf; Detailseite mit 8 Reitern (Übersicht, Stammdaten, Leistungen & Kosten, Preise, Turniere, Abrechnungen, Dokumente, Notizen); Archivieren (beendet wiederkehrende Leistungen, nichts wird gelöscht) und Reaktivieren.
- **Preisvereinbarungen** je Pferd oder Kunde: anlegen, beenden, löschen (nur wenn noch nie verwendet). Preisänderung = neue Vereinbarung; die bisherige endet automatisch am Vortag. Überschneidungen werden abgelehnt. Reiter „Preise“ zeigt, welcher Preis heute gilt und woher er kommt.
- Abnahmeschritte 1–3 (Kunde anlegen, Pferd anlegen und zuordnen, individuelle Preisvereinbarung) über die Oberfläche durchgespielt; Daten bleiben nach dem Neuladen erhalten.
- Aus Runde 1: App-Rahmen, Demodaten mit Zurücksetzen, Übersicht, Einstellungen, Rechenkern.

**Noch nicht umgesetzt:** Gesamttest (Runde 7), Hilfe & Support (in der App als „Geplant“ gekennzeichnet). Plan: `CLAUDE.md`, Kap. 4.

## Bekannte Einschränkungen

- Daten liegen nur in diesem Browser auf diesem Gerät (`localStorage`, Schlüssel `equibill-manage-demo`); kein Abgleich zwischen Geräten, kein Login.
- In den Demodaten gibt es keine Rechnungen und Zahlungen; alle Leistungen sind zu Beginn „noch nicht abgerechnet“. Rechnungen entstehen erst durch dich (Abrechnungen); „Demodaten zurücksetzen“ löscht sie wieder.
- Steuersätze (alle 19 %) und Preise sind Demo-Annahmen; Rechnungs- und Steuerrecht (UStG, GoBD, E-Rechnung) ist nicht geprüft.
- Das Änderungsprotokoll wächst mit jeder Änderung; beim Zurücksetzen wird es geleert.
- Kein TypeScript, kein Build (siehe `docs/ARCHITECTURE.md`, A1).
- Profilbilder für Pferde gibt es noch nicht (Monogramm als Platzhalter); die Dokumentenverwaltung speichert keine Dateien, Profilbilder bräuchten echte Dateien.
- Miteigentum (mehrere Eigentümer mit Anteilen) ist noch nicht abbildbar (Datenmodell O2).
- Ein Wechsel des Rechnungsempfängers ändert bereits erfasste, offene Leistungen nicht (sie behalten ihren Empfänger); der Monatsabschluss soll das später anzeigen.

## Dokumentation

`docs/PRODUCT_VISION.md` · `docs/REQUIREMENTS.md` · `docs/DATA_MODEL.md` · `docs/ARCHITECTURE.md` · `docs/DESIGN_SYSTEM.md` · `docs/ROADMAP.md` · `docs/CHANGELOG.md` · Regeln: `CLAUDE.md`
