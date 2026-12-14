# Konzept: „CMS light“ für EquiBill (Phase 0)

Stand: 14.12.2026 · Status: **Entwurf, nicht freigegeben** · Grundlage: Prüfung des Prompts „Mini-CMS“

## 1. Ziel und Abgrenzung

Der Admin (`admin.html`) bekommt wenige **redaktionelle Funktionen**, damit häufige Änderungen ohne Quellcode möglich sind. Es entsteht **kein Seiteneditor und kein Website-Builder**. Die Seiten bleiben statisches HTML (CLAUDE.md Kap. 14); Inhalte aus der Datenbank überschreiben nur einzelne, markierte Stellen, wie es bei Preis und Kurzbeschreibung schon funktioniert (Kap. 18, `app.js` Abschnitt 8).

**Bewusst nicht Teil von Phase 0:** Seiteneditor, Komponentenbibliothek, Design-Token-Editor, Medienbibliothek, digitale Produktdateien, versionierte Rechtstexte, Navigation aus der Datenbank, geplante Veröffentlichung per Server, SEO-Vorschau. Grund: Umfang, Architekturwechsel (statisches HTML auf GitHub Pages, SEO-Tags müssten im HTML stehen) und Verständlichkeit für die Präsentation.

## 2. Ist-Stand (geprüft am 14.12.2026)

| Bereich | Stand |
|---|---|
| Admin-Tabs | Produkte, Kunden, Bestellungen, Statistik, Chatbot, Anfragen (`admin.html`, `app.js` 10 bis 10d) |
| Tabellen | `kategorien`, `produkte`, `kunden`, `bestellungen`, `bestellpositionen`, `ereignisse`, `chat_protokoll`, `kontaktanfragen` |
| Sicht für die Website | `shop_produkte` (Preis, Verfügbarkeit, Beschreibung) |
| Admin-Prüfung | `ist_admin()`, Zugriffsregeln (RLS) je Tabelle |
| FAQ | im HTML (Start- und Software-Seite), getrennt vom Chatbot (`chatbot-regeln.md`) |
| Banner | keiner vorhanden |

## 3. Bausteine

Reihenfolge nach Nutzen und Risiko. Jeder Baustein ist einzeln freigabepflichtig.

| Nr. | Baustein | Neu in der Datenbank | Admin | Website |
|---|---|---|---|---|
| A | **Produktfelder erweitern**: Sortierung, „Neu“, „Bestseller“, archiviert | 3 Spalten in `produkte`, Sicht `shop_produkte` erweitert | Felder im Tab Produkte | Reihenfolge und Kennzeichen im Shop |
| B | **Banner** (Text, Link, Start, Ende, aktiv) | Tabelle `banner` + Sicht `banner_aktuell` (filtert nach Datum in der Datenbank) | neuer Tab „Banner“ | ein Streifen oben, nur wenn die Sicht einen Treffer liefert |
| C | **FAQ-Verwaltung** (Frage, Antwort, Sortierung, sichtbar, Seite) | Tabelle `faq_eintraege` | neuer Tab „FAQ“ | FAQ-Bereich als Rückfall im HTML, überschrieben aus der Datenbank |
| D | **Einstellungen** (Kontakt-E-Mail, Fußtexte) | Tabelle `einstellungen` (Schlüssel, Wert) | neuer Tab „Einstellungen“ | markierte Stellen (`data-einstellung`) |
| E | **Dashboard und Änderungsprotokoll** | Tabelle `aenderungsprotokoll` (wer, was, wann, nur durch Trigger) | Kacheln: aktive Produkte, offene Anfragen, Produkte ohne Alt-Text; Liste der letzten Änderungen | keine |

Entscheidungen, die zu klären sind (vor Baustein C und D):

- FAQ und Chatbot bleiben getrennt (kein gemeinsamer Wissensspeicher), damit Systemanweisung und Schutzregeln nicht über Inhaltsfelder erreichbar sind.
- Einstellungen enthalten nie Schlüssel oder Zugangsdaten (Kap. 10).

## 4. Regeln für jeden Baustein (verbindlich)

1. Zuerst `datenmodell.md` (neue Version, Änderungsprotokoll Kap. 21, Entscheidungen Kap. 12.3, ER-Diagramm), dann `supabase/schema.sql`, dann Admin, dann Website (Kap. 17).
2. SQL darf mehrfach laufen und ist nicht destruktiv; vor dem Ausführen Check „wie ein Angreifer“. Ausführen tut die Teilnehmerin im SQL Editor.
3. **Zwei Schlösser:** `grant` und RLS auf jeder neuen Tabelle. Schreiben nur `ist_admin()`; Besucher lesen nur veröffentlichte Zeilen über eine Sicht, nie die Tabelle.
4. Tests mit Rolle `anon`, `authenticated` (Kunde) und Admin als Datei `supabase/tests_cms.sql`, rückgängig gemacht, keine Testdaten.
5. Texte nur mit `textContent`, nie `innerHTML`; Längenprüfungen in der Datenbank (`check`); Links nur relativ oder `https://`.
6. **Rückfall im HTML bleibt:** ohne Datenbank oder JavaScript zeigt die Seite den bisherigen Inhalt.
7. **Datenschutzerklärung prüfen** (Kap. 10): neue Verarbeitung? Voraussichtlich nein (keine Personendaten, kein neuer Dienst); trotzdem je Baustein die Frage „Passt die Datenschutzerklärung zum Code?“ beantworten.
8. Content-Security-Policy bleibt unverändert; keine neuen externen Adressen.
9. Nach jedem Baustein: Website vollständig prüfen (alle Seiten, Konsole, 320/390/768/1440 px, Demo-Kasse), `AENDERUNGSVERLAUF.md`, Commit auf `develop`. Push nur nach Nachfrage.
10. Vor jedem Commit nach `sb_secret_`, `sk-ant`, `ANTHROPIC_API_KEY=` suchen.

## 5. Betroffene Dateien

| Bereich | Bestehend (erweitern) | Neu |
|---|---|---|
| Doku | `datenmodell.md`, `CLAUDE.md` (Kap. 17/18, Stand), `AENDERUNGSVERLAUF.md`, `dokumentation/datenmodell/index.html` | dieses Konzept |
| SQL | `supabase/schema.sql`, `seed.sql` (FAQ-Startdaten aus dem HTML) | `supabase/tests_cms.sql` |
| Admin | `website/admin.html`, `website/js/app.js` (neuer Abschnitt je Tab), `website/css/style.css` | keine neuen Dateien |
| Website | `index.html`, `software.html`, `shop.html` (Markierungen `data-…`), Kopf jeder Seite für den Banner | keine |

## 6. Migration bestehender Inhalte

FAQ-Texte werden **unverändert** aus dem HTML in `seed.sql` übernommen (Abgleich Zeile für Zeile). Das HTML behält den Text als Rückfall. Produktdaten sind bereits in der Datenbank.

## 7. Offene Punkte

- Soll die Reihenfolge A bis E so gelten, oder zuerst Banner (kleinster Schritt, am besten vorführbar)?
- Soll Baustein E ganz entfallen, wenn der Aufwand zu groß wird? (Nur Dashboard-Kacheln wären ohne neue Tabelle möglich.)
- Ist ein Monatsbudget oder eine Grenze für neue Tabellen im kostenlosen Supabase-Tarif zu beachten? (Vor Baustein B prüfen.)

## 8. Nächster Schritt

Freigabe dieses Entwurfs und Wahl des ersten Bausteins. Danach: `datenmodell.md` ergänzen, SQL schreiben und prüfen, dann Umsetzung.
