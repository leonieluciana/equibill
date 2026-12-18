# EquiBill Manage – Änderungsprotokoll

## 0.1.0-runde6 – 18.12.2026

**Neu**
- Einstellungen bearbeiten (`#/einstellungen/betrieb`): Betriebsprofil, Kontakt, Platzhalter für Steuer und Bank (echt aussehende IBANs werden abgelehnt), Standard-Steuersatz, Zahlungsziel, Nummernpräfix und Rechnungsfuß. Der Nummernzähler bleibt gesperrt (vergibt nur das Finalisieren). Finalisierte Rechnungen behalten ihre eingefrorenen Betriebsdaten.
- Leistungskatalog verwalten (`#/einstellungen/katalog`): Leistungen und Kategorien anlegen, ändern, deaktivieren, löschen (nur wenn unbenutzt). Preis und Steuer gelten nur für neue Erfassungen, die Einheit ist bei verwendeten Leistungen gesperrt, Deaktivieren ist bei aktiven wiederkehrenden Leistungen gesperrt. Formularfelder können jetzt „gesperrt“ sein (`ui/form.js`).
- Dokumente (`#/dokumente`): **nur Angaben, keine Dateien** (Titel, Art, Dateiname, Größe, Zuordnung). Zuordnung zu Pferd, Kunde, Turnier, Rechnung (mehrere möglich), Suche und Filter, Löschschutz bei verwendeten Belegen. Karte „Dokumente“ auf den Seiten von Pferd (Reiter), Kunde und Turnier (`pages/shared/documents.js`). Regeln in DATA_MODEL.md 4.19 (Version 0.1.2).
- Auswertungen (`#/auswertungen`): Umsatz netto nach Monat, Kunde, Pferd und Kategorie mit Zeitraumfilter, offene Forderungen, nicht abgerechnete Leistungen, Auslagen und gemeinsame Kosten. Grundlage steht auf der Seite (netto, nach Rechnungsdatum, Stornos ziehen im Monat ihres Datums ab).
- Dashboard (`#/uebersicht`): Zahlungseingang des Monats, Umsatzverlauf der letzten sechs Monate (`<meter>`-Balken, ohne Bibliothek), Schnellaktionen.
- Neue Dateien: `domain/{settings,catalog,documents,reports}.js`, `services/{settings,catalog,documents}.js`, `pages/{settings-form,catalog,documents,reports}.js`, `pages/shared/documents.js`.

**Geprüft:** Rechenwege mit Testrechnungen (drei Monate, zwei Kunden, Storno, Zahlungen) von Hand nachgerechnet: Auswertungen, Forderungen und Dashboard stimmen überein; Katalogänderungen ließen erfasste Leistungen und Rechnungen unverändert; die neun Seiten und Dialoge der Runde bei 320, 390, 768 und 1440 px ohne seitliches Scrollen der Seite; Konsole ohne Fehler; Tastatur: Dialoge setzen den Fokus auf das erste Feld, Escape schließt und der Fokus kehrt zurück, Filter der Auswertungen behalten den Fokus. Gefunden und behoben: Aktions-Knöpfe quetschten die Titelspalte (Kartenklasse `card--row-actions`; die Karten-Kennung sitzt auf der Überschrift, nicht auf der Karte).
**Nicht geprüft / Einschränkungen:** Screenreader; auf Handys scrollen einige Tabellen (Katalog, Dokumente, Übersicht) in ihrem Rahmen (bestehendes Muster); Dokumente ohne echte Dateien; keine Verknüpfung eines Dokuments mit einer einzelnen Leistung; kein Profilbild für Pferde; kein Export (CSV, DATEV); Steuersatz der Weiterberechnung bleibt Demo-Annahme.

## 0.1.0-runde5 – 17.12.2026

**Neu**
- Turniere (`#/turniere`): Liste mit Suche und Filtern (Zeitraum, Status), anlegen, bearbeiten, absagen, löschen (nur ohne Teilnehmende, Kosten und Leistungen). Turnierseite mit Angaben, Teilnehmenden und gemeinsamen Kosten; auf der Pferdeseite verlinkt der Reiter „Turniere“ dorthin.
- Teilnehmende Pferde: mehrere auf einmal hinzufügen (nur aktive, keine Doppelten, nicht bei abgesagten Turnieren), entfernen (gesperrt, solange Kostenanteile oder Leistungen des Turniers zum Pferd gehören).
- Gemeinsame Kosten (`#/turniere/kosten`): Ausgaben mit Kategorie, Datum, Nettobetrag, Steuersatz (Demo-Annahme 19/7/0 %) und optionalem Turnier erfassen, ändern, löschen; auch auf der Turnierseite. Verteilte Ausgaben sind gesperrt.
- Kosten verteilen (`#/turniere/kosten/<id>/verteilen`): gleichmäßig, individuell oder auf ein Pferd, mit Live-Vorschau. Die Summe der Anteile ist immer genau der Gesamtbetrag (Rest-Cent an die ersten Pferde, alphabetisch). Jeder Anteil wird zu einer offenen Leistung beim Rechnungsempfänger des Pferdes am Datum der Ausgabe und erscheint im Monatsabschluss. Abgelehnt: Anteil 0 €, falsche Summe, nicht aktive Pferde, Pferd ohne Rechnungsempfänger, doppeltes Verteilen. „Verteilung aufheben“ nur, solange kein Anteil in einem Entwurf oder auf einer Rechnung steht.
- Kalender (`#/kalender`): Monatsraster und Liste; Termine (Training, Termin, Frist, Sonstiges) anlegen, bearbeiten, löschen; Turniere und wiederkehrende Leistungen werden aus ihren Tabellen angezeigt (nicht doppelt gespeichert), Filter nach Art; auf schmalen Bildschirmen Punkte im Raster plus Liste. Übersicht verlinkt „Zum Kalender“.
- Neue Dateien: `domain/{tournaments,expenses,calendar}.js`, `services/{tournaments,expenses,allocations,calendar}.js`, `pages/tournaments/` (index, list, form, detail, costs, expense-dialog, allocate), `pages/calendar/index.js`; `domain/allocation.js` erweitert.

**Geprüft:** alle Schritte im Browser durchgespielt (Rechenfälle der Verteilung, Sperren, Rechnungsentwurf mit Anteilen und Aufheben danach); alle Runde-5-Seiten (13 Adressen) bei 320, 390, 768 und 1440 px ohne seitliches Scrollen; Konsole ohne Fehler; Tastatur: Dialoge setzen den Fokus auf das erste Feld, Escape schließt und der Fokus kehrt zurück, Termine im Raster sind mit Tab erreichbar (sichtbarer Fokus), Fehlerübersicht bekommt den Fokus. **Nicht geprüft:** Screenreader, bei 320 px sind die Punkte im Kalenderraster klein (Bedienung dort über die Liste).

**Bewusst noch nicht:** Wochen- und Tagesansicht im Kalender, mehrtägige Termine, Wiederholungen von Terminen, Belege zu Ausgaben (Runde 6), Auswertungen (Runde 6), NEON-Import. Der Steuersatz der Weiterberechnung ist fachlich nicht geprüft (DATA_MODEL.md, O4).

## 0.1.0-runde4 – 17.12.2026

**Neu**
- Abrechnungen (`#/abrechnungen`): Rechnungsentwurf aus den offenen Leistungen eines Rechnungsempfängers und Zeitraums; Beträge und Anschrift werden eingefroren, Positionen nach Pferd gruppiert. Entwurf ansehen, Positionen entfernen, Texte anpassen, Anschrift aktualisieren, verwerfen (Leistungen werden wieder offen).
- Monatsabschluss-Assistent (`#/abrechnungen/monatsabschluss`, 5 Schritte): Monat wählen, Unstimmigkeiten prüfen (fehlende Anschrift, Preis 0, mögliche Doppelungen, vorhandener Entwurf, ältere offene Leistungen, offene Auslagen), Empfänger wählen, Entwürfe erzeugen.
- Finalisieren: lückenlose Rechnungsnummer (`RE-JJJJ-0001`, ein durchgehender Zähler), Fälligkeit aus Zahlungsziel, Aussteller-Momentaufnahme; danach unveränderlich, Leistungen „abgerechnet“.
- Stornieren: Stornorechnung mit eigener Nummer und negativen Beträgen, Ursprungsrechnung „storniert“, Leistungen wieder offen; beide verweisen aufeinander. Nichts wird gelöscht.
- Rechnungsvorschau (`…/vorschau`): Blatt mit Absender, Empfänger, Positionen, Steuer je Satz, Demo-Hinweis; Druck-Layout A4, PDF über den Druckdialog des Browsers.
- Zahlungen: erfassen (voll oder teilweise, Zahlungsart, Notiz), zurücknehmen. Status „teilweise bezahlt“/„bezahlt“ folgt aus der Summe; „überfällig“ wird aus dem Fälligkeitsdatum berechnet, nie gespeichert. Rechnungen mit Zahlungen lassen sich nicht stornieren.
- Anbindung: „Offene Forderungen“ in Übersicht, Abrechnungsliste (mit Spalte „Noch offen“) und Kundenseite; Rechnungsliste je Kunde.
- Neue Dateien: `domain/invoices.js`, `domain/closing.js`, `domain/payments.js`, `services/invoices.js`, `services/closing.js`, `services/payments.js`, `pages/billing/` (index, list, detail, closing, preview).

**Geprüft:** alle Schritte im Browser durchgespielt (Rechenfälle, Sperren, Doppel-Finalisieren/-Storno, Zahlungsfehler, Zahlung zurücknehmen); Konsole ohne Fehler; die Abrechnungs- und Übersichtsseiten bei 320 und 768 px ohne seitliches Scrollen, einzelne Seiten früher auch bei 390 px; Tastatur: Fokus springt in Dialogen auf das erste Feld. **Nicht geprüft:** echter Druck/PDF-Export und Seitenumbrüche langer Rechnungen, 1440 px nur über die Desktop-Ansicht, Screenreader.

**Offen / bewusst nicht:** Nummernzähler beginnt nicht jedes Jahr neu (Entscheidung der Teilnehmerin offen); Versand, Mahnungen, E-Rechnung, echtes PDF, rechtliche Prüfung (UStG, GoBD); Leistungen ohne Pferd; Turnier-Kostenanteile erscheinen automatisch als Leistungen (Turnierseite folgt in Runde 5).

## 0.1.0-runde3 – 17.12.2026

**Neu**
- Leistungsliste (`#/leistungen`): Filter nach Monat, Pferd, Kunde, Kategorie, Status, Suche; Kennzahlen (Anzahl, Netto, Brutto, noch offen) gelten für genau die sichtbaren Zeilen; Preisquelle je Zeile.
- Leistung erfassen: Preisfindung (Vereinbarung Pferd → Vereinbarung Kunde → Katalog) mit Vorschau, Rechnungsempfänger wird gefunden, Preis darf überschrieben werden (Quelle dann „manuell“), „Speichern und nächste erfassen“.
- Mehrfacherfassung: eine Leistung für mehrere Pferde, Preis je Zeile, Hinweis auf mögliche Doppelungen, alles oder nichts.
- Bearbeiten und Löschen offener Leistungen (mit Bestätigung). Gesperrt: im Entwurf, abgerechnet, verworfen, Turnier-Kostenanteile; bei wiederkehrenden Leistungen bleiben Pferd, Leistung und Datum fest. Preis, Steuersatz und Empfänger bleiben eingefroren, bis Pferd, Leistung oder Datum wechseln. Geprüft auch im Speichern, nicht nur im Formular.
- Wiederkehrende Leistungen (`#/leistungen/wiederkehrend`): Vorlagen anlegen, pausieren, beenden; „Monat erzeugen“ mit Vorschau. Der Preis wird bei jedem Erzeugen neu gefunden und eingefroren; je Vorlage und Monat höchstens eine Leistung.
- Anbindung: Pferdeseite (Leistung erfassen, Links zum Bearbeiten), Kundenseite (Karte „Leistungen für diesen Kunden“), Übersicht (Links auf gefilterte Liste).
- Neue Dateien: `domain/recurring.js`, `services/entries.js`, `services/recurring.js`, `pages/services/` (list, form, multi, recurring, index); `domain/entries.js` und `validation.js` erweitert.

**Behoben (während der Runde)**
- Beim Wechsel von Pferd oder Datum blieb der alte Steuersatz hängen; es gilt jetzt der aktuelle Katalog-Steuersatz.

**Geprüft:** alle Runde-3-Seiten bei 320/768/1440 px ohne seitliches Scrollen (390 px nur bei der Seite „Wiederkehrende“ und früheren Schritten einzeln); Konsole ohne Fehler; Rechenfälle (Rundung, eingefrorene Werte nach Katalogänderung); Sperren; zweimaliges Erzeugen eines Monats; Tastatur im Erfassungsformular (Tab-Reihenfolge, sichtbarer Fokus, Fehlerübersicht bekommt den Fokus). **Nicht geprüft:** Screenreader.

**Bewusst noch nicht:** Katalog bearbeiten (Runde 6), Auslagen/Kostenverteilung (Runde 5), Leistungen ohne Pferd (betriebliche Leistungen), Rechnungsentwürfe (Runde 4).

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
