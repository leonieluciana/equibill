# EquiBill Manage – MVP 0.1 (Demo)

Verwaltungs- und Abrechnungssoftware für Berufsreiter, Bereiter, Trainer und Pferdebetriebe. **Demo eines fiktiven Unternehmens mit erfundenen Daten**; keine echte Rechnungsstellung. Eigenständig neben der Website (`../website/`), die davon unberührt bleibt.

## Starten

1. Terminal öffnen und in den Projektordner `equibill/` wechseln.
2. Server starten:
   ```bash
   python3 -m http.server 8745 --bind 127.0.0.1 --directory manage/app
   ```
3. Im Browser **http://localhost:8745** öffnen.
4. Beenden mit `Ctrl + C` im Terminal.

Warum nicht per Doppelklick? Die Anwendung ist in Module aufgeteilt (`import …`). Browser laden Module aus Sicherheitsgründen nur über eine Webadresse, nicht direkt aus einer Datei. Es muss nichts installiert werden (Python 3 ist auf dem Mac vorhanden).

## Stand Runde 1 (02.12.2026)

**Umgesetzt und im Browser getestet**
- App-Rahmen mit einklappbarer Sidebar (10 Bereiche, Hilfe, Profil); am Handy und Tablet hochkant als Schublade.
- Daten bleiben nach dem Neuladen erhalten (Speicher des Browsers); „Demodaten zurücksetzen“ unter Einstellungen.
- Erfundener Demobetrieb „Ausbildungsstall Beispielhof“: 10 Pferde (8 aktiv, 1 inaktiv, 1 archiviert), 7 Kunden (1 archiviert), Leistungskatalog, 5 Preisvereinbarungen (u. a. Preisänderung bei Amira), 7 wiederkehrende Leistungen, ca. 110 Leistungen der letzten vier Monate, 3 Turniere mit verteilten Kosten (eine Ausgabe bewusst unverteilt), 6 Termine.
- Übersicht: Kennzahlen, „noch nicht abgerechnet je Rechnungsempfänger“, zuletzt erfasst, nächste Turniere und Termine – alles aus den Daten berechnet.
- Einstellungen: Betriebsprofil und Leistungskatalog (Anzeige), Demodaten.
- Rechenkern: Cent-Rechnung, Euro-Eingabe ohne Gleitkomma, Steuer je Position, Preisfindung Pferd → Kunde → Katalog, Kostenverteilung ohne Rundungsverlust.

**Noch nicht umgesetzt** (in der App als „Geplant“ gekennzeichnet): Pferde- und Kundenverwaltung (Runde 2), Leistungserfassung (3), Monatsabschluss und Rechnungen (4), Turniere und Kalender (5), Dashboard komplett, Auswertungen, Dokumente, Einstellungen bearbeiten (6). Plan: `CLAUDE.md`, Kap. 4.

## Bekannte Einschränkungen

- Daten liegen nur in diesem Browser auf diesem Gerät (`localStorage`, Schlüssel `equibill-manage-demo`); kein Abgleich zwischen Geräten, kein Login.
- In den Demodaten gibt es noch keine Rechnungen und Zahlungen; alle Leistungen sind daher „noch nicht abgerechnet“ (Rechnungen kommen mit Runde 4).
- Steuersätze (alle 19 %) und Preise sind Demo-Annahmen; Rechnungs- und Steuerrecht (UStG, GoBD, E-Rechnung) ist nicht geprüft.
- Das Änderungsprotokoll wächst mit jeder Änderung; beim Zurücksetzen wird es geleert.
- Kein TypeScript, kein Build (siehe `docs/ARCHITECTURE.md`, A1).

## Dokumentation

`docs/PRODUCT_VISION.md` · `docs/REQUIREMENTS.md` · `docs/DATA_MODEL.md` · `docs/ARCHITECTURE.md` · `docs/DESIGN_SYSTEM.md` · `docs/ROADMAP.md` · `docs/CHANGELOG.md` · Regeln: `CLAUDE.md`
