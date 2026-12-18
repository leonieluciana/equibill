# CLAUDE.md – EquiBill Manage

Gilt für alle Arbeiten im Ordner `manage/`. Zusätzlich gilt die zentrale `../CLAUDE.md` (Rolle, Pflichtanforderungen, Sicherheit, Arbeitsweise). Bei Widersprüchen gilt die zentrale Datei; Ergänzungen für Manage stehen hier.
Stand: 18.12.2026 (MVP 0.1, Runde 6: Dashboard, Auswertungen, Dokumente, Einstellungen)

## 1. Was ist das?

`manage/` enthält die **Webanwendung EquiBill Manage** (MVP 0.1): Verwaltungs- und Abrechnungssoftware für Berufsreiter, Bereiter, Trainer und Pferdebetriebe. Sie ist **eigenständig** und von der Website (`../website/`), dem Shop und dem Shop-Datenmodell (`../datenmodell.md`, `../supabase/`) getrennt.

- **Nie** Dateien in `../website/`, `../supabase/` oder `../datenmodell.md` für Manage ändern.
- Keine Tabellen in der bestehenden Supabase-Datenbank anlegen oder ändern. Eine spätere Anbindung bekommt ein eigenes Schema `manage` und braucht eine ausdrückliche Freigabe.
- Der frühere Prototyp (lokale HTML-App bis v3.0) wird nicht einbezogen (Entscheidung 02.12.2026).

## 2. Aufbau

```
manage/
├─ README.md            Start, Funktionsstand, Einschränkungen
├─ CLAUDE.md            diese Datei
├─ server.py            lokaler Vorschau-Server ohne Zwischenspeicher (Port 8745)
├─ docs/                PRODUCT_VISION, REQUIREMENTS, DATA_MODEL, ARCHITECTURE,
│                       DESIGN_SYSTEM, ROADMAP, CHANGELOG
└─ app/                 die Anwendung (wird über localhost geöffnet)
   ├─ index.html        einzige HTML-Seite (App-Rahmen)
   ├─ css/app.css       komplette Gestaltung (Designsystem)
   ├─ fonts/            Kopie der Website-Schriften + LIZENZ.txt
   ├─ assets/           favicon.svg (Kopie aus der Website)
   └─ js/
      ├─ main.js        Start: Daten laden, Rahmen zeichnen, Router starten
      ├─ config.js      Konstanten (Speicherschlüssel, Version, Navigation)
      ├─ core/          reine Hilfsfunktionen: money.js (Cent), dates.js, ids.js
      ├─ data/          Datenzugriff: store.js (Schnittstelle), local-adapter.js, seed.js (Demodaten)
      ├─ domain/        Geschäftsregeln (rein, ohne Speicher): pricing.js, agreements.js, allocation.js, entries.js, recurring.js, invoices.js, closing.js, payments.js, tournaments.js, expenses.js, calendar.js, settings.js, catalog.js, documents.js, reports.js, validation.js, labels.js, metrics.js
      ├─ services/      Abläufe mit Speichern: customers.js, horses.js, agreements.js, entries.js, recurring.js, invoices.js, closing.js, payments.js, tournaments.js, expenses.js, allocations.js, calendar.js, settings.js, catalog.js, documents.js (später Datenbankfunktionen)
      ├─ ui/            Bausteine: dom.js, components.js, form.js, dialog.js, icons.js, layout.js, router.js, toast.js
      └─ pages/         Seiten: overview.js, settings.js, planned.js, horses/ und customers/ (index, list, form, detail), services/ (list, form, multi, recurring, index), billing/ (index, list, detail, closing, preview), tournaments/ (index, list, form, detail, costs, expense-dialog, allocate), calendar/ (index), documents.js, reports.js, settings-form.js, catalog.js, shared/ (Preisvereinbarungen, Notizen, Dokumente)
```

## 3. Verbindliche Regeln

- **Technik:** HTML, CSS, JavaScript (ES-Module), ohne Build-Schritt und ohne npm-Pakete (Entscheidung 02.12.2026: Node.js ist nicht installiert; die Website nutzt dieselbe Technik). Neue Bibliotheken nur mit Freigabe, fester Version, Lizenz und Prüfsumme, lokal in `app/js/vendor/`.
- **Start nur über localhost:** im Projektordner `python3 manage/server.py` im Terminal starten, dann http://localhost:8745 öffnen (Vorschau-Eintrag `equibill-manage` verbindet sich nur mit dem laufenden Server). Grund: ES-Module werden per Doppelklick (file://) vom Browser blockiert. `server.py` verbietet dem Browser das Zwischenspeichern, damit nach Änderungen nie alter Code läuft (seit 02.12.2026; `python3 -m http.server` hatte genau das verursacht). Die Claude-App selbst darf den Server nicht starten (kein Zugriff auf „Dokumente“).
- **Schichten trennen:** Seiten (`pages/`) lesen über `data/store.js`, **ändern** Daten nur über `services/` und rechnen **nie** selbst Geld aus, sondern nutzen `core/money.js` und `domain/`. `domain/` bleibt rein (kein Speicher, kein DOM). Keine Logik im HTML, keine Inline-Styles oder -Skripte (Sicherheitsregel CSP in `index.html`).
- **Geld:** immer ganze Cent; Steuersatz in Basispunkten (`1900`); Menge in Tausendsteln (`1500` = 1,5). Anzeige mit `Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })`. Eingaben mit Komma über `parseEuroToCents` (ohne Gleitkomma).
- **Formulare:** Felder nur mit `ui/form.js` (Label, Hinweis, Fehler am Feld mit `aria-invalid`/`aria-describedby`, Fehlerübersicht mit Fokus), Prüfregeln in `domain/validation.js`, `novalidate`, Absenden abfangen (nichts wird gesendet). Neue Bausteine in `ui/components.js`.
- **Adressen:** `#/bereich/<id>/<reiter>?zusatz=…`; der Router übergibt `segments` und `query` an die Seite. Sprungmarken ohne `#/` (z. B. `#main`) sind keine Seiten.
- **Texte nur mit `textContent`** einsetzen (Baustein `h()` in `ui/dom.js`), nie mit `innerHTML` aus Daten.
- **Datenmodell zuerst:** Änderungen an Tabellen/Spalten zuerst in `docs/DATA_MODEL.md` (mit Änderungsprotokoll), dann im Code und in den Demodaten.
- **Historie schützen:** erfasste Leistungen frieren Preise ein; finalisierte Rechnungen werden nie verändert, nur storniert; Archivieren statt Löschen (DATA_MODEL.md, Kap. 1 und 5).
- **Nur erfundene Daten:** Demobetrieb, Personen, Pferde, Adressen (`example.com`), Telefonnummern mit Nullen, IBAN `DE00 …`. Speicherschlüssel `equibill-manage-demo` (nur Browser, nichts wird übertragen).
- **Nicht fertige Bereiche** zeigen „Geplant“ mit der Runde, in der sie kommen. Nie als verfügbar darstellen, was nicht funktioniert.
- **Rechtliches:** Rechnungen sind Demo-Entwürfe. Keine Konformität mit UStG, GoBD oder E-Rechnung behaupten.
- **Design:** Designsystem in `docs/DESIGN_SYSTEM.md`; Farben und Schriften aus dem Atelier-Auftritt, aber ruhige Arbeitsoberfläche (keine Effekte der Website).
- **Pro Runde ein Bereich**, danach im Browser prüfen (Konsole fehlerfrei, 390/768/1280/1440 px ohne horizontales Scrollen), `docs/CHANGELOG.md` nachführen, mit Freigabe committen.

## 4. Rundenplan (MVP 0.1)

| Runde | Inhalt | Stand |
|---|---|---|
| 1 | Fundament: Doku, Datenmodell, App-Rahmen mit Sidebar, Datenschicht, Demodaten, Zurücksetzen, Übersicht (einfach) | erledigt |
| 2 | Kunden und Pferde (Liste, Suche, Filter, Anlegen, Bearbeiten, Archivieren, Detailseiten, Preisvereinbarungen) | erledigt |
| 3 | Leistungskatalog und Leistungserfassung (schnell, mehrfach, wiederkehrend, Filter) | erledigt |
| 4 | Monatsabschluss-Assistent, Rechnungsentwürfe, Finalisieren, Storno, Rechnungsvorschau/PDF, Zahlungen | erledigt |
| 5 | Turniere mit Kostenverteilung, Kalender | erledigt |
| 6 | Dashboard vollständig, Auswertungen, Dokumente, Einstellungen | erledigt |
| 7 | Gesamttest (Abnahmekriterien), Fehlerbehebung, Doku | offen |
