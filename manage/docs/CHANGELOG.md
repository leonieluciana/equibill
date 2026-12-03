# EquiBill Manage – Änderungsprotokoll

## 0.1.0-runde2 – 02.12.2026

**Neu**
- Kunden: Liste (Suche, Status, Sortierung), Formular mit Prüfung und „Testdaten einfügen“, Detailseite, Archivieren/Reaktivieren.
- Pferde: Liste (Suche, Status, Kunde, Sortierung), Formular (Eigentümer und abweichender Rechnungsempfänger, Wechsel mit Datum), Detailseite mit 8 Reitern, Archivieren/Reaktivieren.
- Preisvereinbarungen je Pferd und Kunde: anlegen (mit automatischem Beenden der bisherigen), beenden, löschen; Anzeige der heute gültigen Preise mit Quelle.
- Bausteine: `ui/components.js`, `ui/form.js`, Formular- und Info-Dialog; Schicht `services/`; Router mit Unterseiten und Zusatzangaben.
- `manage/server.py`: Vorschau-Server ohne Zwischenspeicher; Favicon.

**Behoben**
- „Zum Inhalt springen“ öffnete die Seite „nicht gefunden“ (Sprungmarke `#main` wurde als Seite gelesen).
- Nach Code-Änderungen lief im Browser teils alter Code (Zwischenspeicher von `python3 -m http.server`).

**Geprüft:** Abnahmeschritte 1–3 über die Oberfläche; Preisänderung, Überschneidung, Wechsel und Korrektur des Rechnungsempfängers, Archiv-Sperre; Neuladen; 19 Seiten bei 320/390/768/1024/1280/1440 px ohne seitliches Scrollen; Konsole ohne Fehler.

## 0.1.0-runde1 – 02.12.2026

**Neu**
- Ordner `manage/` als eigenständige Anwendung neben der Website (Website, Shop und Supabase unverändert).
- Dokumentation: README, CLAUDE.md, PRODUCT_VISION, REQUIREMENTS, DATA_MODEL (22 Tabellen, ER-Diagramm), ARCHITECTURE, DESIGN_SYSTEM, ROADMAP.
- App-Rahmen: einklappbare Sidebar mit 10 Bereichen, Profil/Einstellungen/Hilfe, Schublade am Handy, Hash-Router.
- Datenzugriffsschicht mit lokalem Adapter (localStorage, Versionsprüfung).
- Rechenkern: Cent-Rechnung, Euro-Eingabe ohne Gleitkomma, Steuer je Position, Preisfindung (Pferd → Kunde → Katalog), Kostenverteilung in Cent ohne Rundungsverlust.
- Demobetrieb (erfunden): 10 Pferde, 7 Kunden, Kategorien, Katalog, Preisvereinbarungen, wiederkehrende Leistungen, Leistungen der letzten Monate, 3 Turniere mit verteilten Kosten, Termine.
- Übersicht (einfach) aus echten Daten; Einstellungen mit „Demodaten zurücksetzen“; „Geplant“-Seiten für alle übrigen Bereiche.

**Bewusst noch nicht:** Rechnungen und Zahlungen in den Demodaten (kommen mit Runde 4, weil sie mit derselben Logik erzeugt werden sollen wie im Monatsabschluss).
