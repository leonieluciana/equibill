# EquiBill Manage – Architektur

Stand 02.12.2026 · MVP 0.1

## Entscheidungen

| Nr. | Entscheidung | Begründung | Alternative (verworfen/später) |
|---|---|---|---|
| A1 | **HTML, CSS, JavaScript (ES-Module) ohne Build** | Node.js ist nicht installiert; die Website nutzt dieselbe Technik; die Teilnehmerin kann jede Datei lesen und erklären; zentrale CLAUDE.md Kap. 10: keine komplexere Architektur, bevor sie gebraucht wird | Next.js + TypeScript + Tailwind: Branchenstandard, sinnvoll beim Schritt zum echten SaaS (Gate 0/2, ROADMAP Spur 2). Die Schichtentrennung unten erleichtert diesen Umstieg. |
| A2 | **Single-Page-App mit Hash-Router** (`#/pferde`) | Eine HTML-Datei, Vor/Zurück im Browser funktioniert, kein Server nötig | Mehrere HTML-Seiten: würde Rahmen und Logik je Seite wiederholen |
| A3 | **Datenzugriffsschicht mit Adaptern** (`data/store.js` → `local-adapter.js`) | Seiten kennen nur `store.list/get/insert/update/remove` (asynchron). Ein späterer `supabase-adapter.js` ersetzt den lokalen Adapter | Direkter `localStorage`-Zugriff in Seiten: später alles umbauen |
| A4 | **Persistenz im `localStorage`** (`equibill-manage-demo`, mit Versionsnummer) | Ohne Server, übersteht Neuladen; Version erkennt veraltete Demodaten | IndexedDB: mehr Platz, aber komplexer; erst bei Dokument-Dateien nötig |
| A5 | **Geschäftslogik als reine Funktionen** (`domain/`, `core/money.js`) | Ohne Oberfläche testbar; später 1:1 als Datenbankfunktion/Server-Validierung übertragbar | Logik in den Seiten: schwer prüfbar |
| A6 | **Sicherheitsregel (CSP)** im `<meta>`: nur eigene Dateien, keine Verbindungen nach außen | Wie bei der Website (zentrale CLAUDE.md Kap. 18); verhindert eingeschleuste Skripte | – |
| A7 | **Eigene, einfache Icons** (SVG in `ui/icons.js`) | Keine Fremdbibliothek, keine Lizenzfrage | Lucide (ISC-Lizenz): möglich, bräuchte Lizenzdatei |
| A8 | **Mandant immer mitgeben** (`organization_id` in jedem Datensatz, `store` setzt sie automatisch) | Bereitet Mandantentrennung/RLS vor (DATA_MODEL.md, Kap. 6) | – |
| A9 | **Keine Diagramm-Bibliothek in Runde 1** | Umsatzverlauf kommt in Runde 6; dann einfache eigene SVG-Balken oder eine lokal eingebundene Bibliothek mit Freigabe | Recharts setzt React voraus |
| A10 | **Schicht `services/` für Abläufe** (Runde 2) | Anlegen eines Pferdes = Pferd + zwei Beziehungen speichern; Preisänderung = alte Vereinbarung beenden + neue anlegen. Solche Abläufe stehen an **einer** Stelle statt in den Seiten. `domain/` bleibt rein und testbar. Später werden daraus Datenbankfunktionen (eine Transaktion) | Abläufe in den Seiten: doppelter Code, schwer prüfbar |
| A11 | **Router mit Unterseiten und Zusatzangaben** (`#/pferde/<id>/preise`, `?kunde=<id>`) | Jeder Reiter hat eine eigene Adresse (Lesezeichen, Zurück-Taste); „Pferd hinzufügen“ von der Kundenseite wählt den Kunden vor. Wechsel des Reiters setzt den Fokus auf den Abschnitt, Seitenwechsel auf die Überschrift | Reiter nur per JavaScript: Zurück-Taste und Lesezeichen gingen verloren |
| A12 | **Eigener Vorschau-Server `manage/server.py`** mit `Cache-Control: no-store` | `python3 -m http.server` erlaubt dem Browser, Module zwischenzuspeichern – nach Änderungen lief im Test alter Code. Nur Standardbibliothek, nur auf 127.0.0.1 | Harter Neuladen (Cmd+Shift+R): fehleranfällig, man vergisst es |

## Schichten

```
pages/    (Übersicht, Pferde, Kunden …)       ← zeigen an, nehmen Eingaben an
  │ nutzt
ui/       (components, form, dialog, router) ← wiederverwendbare Bausteine
services/ (customers, horses, agreements)    ← Abläufe: Regeln prüfen, dann speichern
domain/   (pricing, agreements, validation)  ← Geschäftsregeln, rein, ohne DOM und Speicher
core/   (money, dates, ids)                  ← Rechnen mit Cent, Datum, IDs
data/   (store → local-adapter, seed)        ← einziger Ort mit Datenzugriff
```

Regel: Pfeile nur nach unten. `domain/` und `core/` kennen weder DOM noch Speicher. Seiten lesen über `data/store.js`, ändern aber nur über `services/`.

## Ablauf beim Start (`main.js`)

1. `store.init()` lädt die Daten aus dem `localStorage`; fehlen sie oder ist die Version alt, erzeugt `seed.js` den Demobetrieb.
2. `layout.js` zeichnet Sidebar und Kopfzeile.
3. `router.js` liest die Adresse (`#/…`) und ruft die passende Seite aus `pages/` auf.

## Spätere Supabase-Anbindung (P2)

- Neues Schema `manage` (Shop-Schema bleibt unverändert), Tabellen laut DATA_MODEL.md, RLS je Tabelle.
- `supabase-adapter.js` mit derselben Schnittstelle wie `local-adapter.js`; Auswahl in `config.js`.
- Finalisieren, Nummernvergabe, Storno als Datenbankfunktionen (Transaktion).
- Anmeldung über Supabase Auth; Publishable Key wie bei der Website, Secret Key nie.
