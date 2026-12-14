# EquiBill – Datenmodell Shop

**Version 1.13 · Stand 14.12.2026 (CMS light, Baustein D: Einstellungen, neue Tabelle `einstellungen`, Kap. 6.15, 22.16; vollständig umgesetzt am 14.12.2026: Datenbank getestet, Verwaltung und Website von Claude geprüft); 1.12 vom 14.12.2026 (CMS light, Baustein C: FAQ-Verwaltung, neue Tabelle `faq_eintraege`, Kap. 6.14, 22.15; vollständig umgesetzt am 14.12.2026: Datenbank getestet, Verwaltung und Website von Claude geprüft); 1.11 vom 14.12.2026 (CMS light, Baustein A: Produktfelder, drei neue Spalten in `produkte`, Kap. 6.2, 22.14; vollständig umgesetzt am 14.12.2026: Datenbank getestet, Verwaltung und Website von Claude geprüft); 1.10 vom 14.12.2026 (CMS light, Baustein B: Banner, neue Tabelle `banner`, Kap. 6.13, 22.13; vollständig umgesetzt am 14.12.2026: Datenbank getestet, Verwaltung und Website von Claude geprüft); 1.9 vom 10.12.2026 (Tag 54: Kontaktformular im Chat, neue Tabelle `kontaktanfragen`; vollständig umgesetzt und online getestet: Datenbank, Funktion `chat` Fassung 1.2, Chatfenster, Datenschutzseite und Verwaltung); 1.8 vom 10.12.2026 (Kosten-Dashboard für den Chatbot: sechs neue Spalten in `chat_protokoll`, Funktion `chat_auswerten` erweitert; Datenbankteil in Supabase umgesetzt und getestet, Funktion `chat` und Website noch nicht online); 1.7 vom 09.12.2026 (Chat-Kennzahlen für die Verwaltung, Funktion `chat_auswerten`, in Supabase umgesetzt und getestet); 1.6 vom 09.12.2026 (Chat-Protokoll für den Chatbot, Tag 53, in Supabase umgesetzt und getestet); 1.5 vom 09.12.2026 (Kennzahl „Ansicht → Warenkorb“ je Sitzung); 1.4 vom 04.12.2026 (Tag 50, Statistik im Shop mit Bonus „Kasse begonnen“) · Status: 5 von 9 Shop-Tabellen in Supabase umgesetzt, Rest geplant; Bestellen als Gast und mit Konto über eine Datenbankfunktion (Kap. 22.9); Statistik mit Einwilligung umgesetzt, getestet und online (Tabelle `ereignisse`, Kap. 6.10, 22.10)**

> Dieses Dokument beschreibt die Datenstruktur des EquiBill-Shops. Seit Version 1.1 (Tag 48) laufen 5 der 9 Tabellen als Datenbank bei Supabase (Region Frankfurt), mit Login, Rollen und Zugriffsregeln (Kap. 22). Die übrigen 4 Tabellen sind weiterhin nur geplant. Es gibt **keine** Zahlungsintegration und keine echten Kundendaten. Alle Unternehmen, Personen, Preise, Bestellungen, Zahlungen und Transaktionsnummern in diesem Dokument sind **fiktiv**.

Verbindliche Regeln zum Umgang mit diesem Dokument stehen in `CLAUDE.md`, Kap. 17.

---

## Inhalt

1. [Titel und Versionsstand](#1-titel-und-versionsstand)
2. [Projektbeschreibung](#2-projektbeschreibung)
3. [Ziel und fachlicher Umfang](#3-ziel-und-fachlicher-umfang)
4. [Abgrenzung zu späteren Funktionen](#4-abgrenzung-zu-späteren-funktionen)
5. [Übersicht aller Tabellen](#5-übersicht-aller-tabellen)
6. [Vollständige Tabellendefinitionen](#6-vollständige-tabellendefinitionen)
7. [Datentypen und Speicherregeln](#7-datentypen-und-speicherregeln)
8. [Primär- und Fremdschlüssel](#8-primär--und-fremdschlüssel)
9. [Beziehungen und Kardinalitäten](#9-beziehungen-und-kardinalitäten)
10. [Vollständiges Mermaid-ER-Diagramm](#10-vollständiges-mermaid-er-diagramm)
11. [Legende zur Krähenfuß-Notation](#11-legende-zur-krähenfuß-notation)
12. [Normalisierung und Architekturentscheidungen](#12-normalisierung-und-architekturentscheidungen)
13. [Pflichtfelder und Validierung](#13-pflichtfelder-und-validierung)
14. [Statuswerte und Standardwerte](#14-statuswerte-und-standardwerte)
15. [Finanzielle Berechnungsregeln](#15-finanzielle-berechnungsregeln)
16. [Lösch- und Änderungsregeln](#16-lösch--und-änderungsregeln)
17. [Fiktive, konsistente Beispieldaten](#17-fiktive-konsistente-beispieldaten)
18. [Beispielhafter Bestell- und Zahlungsprozess](#18-beispielhafter-bestell--und-zahlungsprozess)
19. [Beispielhafter Abonnementprozess](#19-beispielhafter-abonnementprozess)
20. [Offene Fragen und geplante Erweiterungen](#20-offene-fragen-und-geplante-erweiterungen)
21. [Änderungsprotokoll](#21-änderungsprotokoll)
22. [Umsetzung in Supabase](#22-umsetzung-in-supabase)

---

## 1. Titel und Versionsstand

| Angabe | Wert |
|---|---|
| Dokument | Datenmodell EquiBill-Shop |
| Version | 1.8 |
| Stand | 14.12.2026 |
| Anlass | Weiterbildung KI-Managerin (DSP Academy), Baustein 3, Tag 47 (Modell), Tag 48 (Supabase, Login und Rollen), Tag 50 (Statistik im Shop) und Tag 53 (Chatbot im Shop) |
| Zieldatenbank | PostgreSQL bei **Supabase**, Projekt `equibill`, Region Central EU (Frankfurt), kostenloser Tarif (Kursentscheidung Tag 48) |
| Umfang | 9 Shop-Tabellen mit 110 Spalten (seit 1.11, vorher 107), davon 5 in Supabase (E15); dazu seit 1.3 die Statistik-Tabelle `ereignisse` mit 11 Spalten (E26), ohne Verbindung zu den Shop-Tabellen; seit 1.6 die Protokoll-Tabelle `chat_protokoll` mit 16 Spalten (E36, E47), ebenfalls ohne Verbindung; seit 1.9 (geplant) die Tabelle `kontaktanfragen` mit 9 Spalten (E51), ebenfalls ohne Verbindung; seit 1.10 die Tabelle `banner` mit 11 Spalten (E57), ebenfalls ohne Verbindung; seit 1.12 die Tabelle `faq_eintraege` mit 10 Spalten (E69), ebenfalls ohne Verbindung; seit 1.13 (geplant) die Tabelle `einstellungen` mit 3 Spalten (E75), ebenfalls ohne Verbindung |
| Status | teilweise umgesetzt (Kap. 22); `zahlungen`, `produktversionen`, `produktdateien`, `abonnements` geplant |

## 2. Projektbeschreibung

EquiBill ist ein **fiktives** Softwareunternehmen für den professionellen Pferdesport (Weiterbildungsprojekt). Herzstück ist **EquiBill Manage**, eine abonnementbasierte Verwaltungs- und Abrechnungssoftware für Berufsreiter, Bereiter, Trainer und Pferdebetriebe. Ergänzend verkauft ein separater Onlineshop digitale Business-Tools sowie Marketing- und Designvorlagen.

Die Website (`website/`) zeigt heute einen Demo-Shop **ohne** Datenbank: Produktdaten stehen fest im HTML, der Warenkorb liegt nur im Browser (`localStorage`), die Demo-Kasse überträgt und speichert keine Angaben (siehe `CLAUDE.md`, Kap. 14 und 15). Dieses Datenmodell beschreibt, wie die Daten in einer echten Datenbank aufgebaut sind. Seit Tag 48 (Version 1.1) ist ein Teil davon bei Supabase umgesetzt; wie die Website daran angebunden wird, regelt `CLAUDE.md`.

## 3. Ziel und fachlicher Umfang

Ziel ist ein vollständiges, widerspruchsfreies relationales Datenmodell für den Shop, das diese Fälle abbildet:

- digitale Produkte (Downloads) und Softwareangebote (Abonnements)
- Produktkategorien
- Privat- und Geschäftskunden
- Bestellungen mit mehreren Produkten
- historische Kaufpreise und Produktinformationen
- historische Rechnungsdaten (Anschrift und Empfänger zum Kaufzeitpunkt)
- Zahlungen und fehlgeschlagene Zahlungsversuche
- vollständige und teilweise Rückerstattungen
- mehrere Dateien pro digitalem Produkt
- historische Produktversionen
- Software-Abonnements und wiederkehrende Abrechnungen

Das Sortiment in den Beispieldaten entspricht dem verbindlichen, vorläufigen Shopsortiment (`CLAUDE.md`, Kap. 5): EquiBill Manage in drei Tarifen und fünf ergänzende Shop-Produkte. Alle Preise sind Demo-Preise.

## 4. Abgrenzung zu späteren Funktionen

**Nicht Teil dieses Datenmodells (heute):**

| Bereich | Warum nicht |
|---|---|
| Fachanwendung EquiBill Manage (Pferde, Beritt, Turnierkosten, Rechnungen der Nutzer, Stallorganisation) | eigenes Datenmodell, nicht Teil des Shops (ROADMAP: „Datenmodell entwickeln“ für Manage) |
| Passwörter und Login-Daten in eigenen Tabellen | **seit 1.1:** Registrierung, Anmeldung und Passwörter übernimmt der Login-Dienst von Supabase (`auth.users`, Passwort nur als Hashwert); `kunden` speichert nur die Verbindung `konto_id` und die `rolle`, **keine** Zugangsdaten (Kap. 22) |
| Tracking und Analytics | **seit 1.3:** nur die eigenständige Tabelle `ereignisse` für die Shop-Statistik mit Einwilligung (Kap. 6.10, 22.10, E26–E32); **ohne** Verbindung zu Kunden, Konten oder Bestellungen. Fremde Analysedienste bleiben ausgeschlossen. **Seit 1.6 (Tag 53):** zusätzlich die eigenständige Protokoll-Tabelle `chat_protokoll` des Chatbots (Kap. 6.11, 22.11, E36–E44); sie dient nicht der Statistik der Besucher, sondern der Kosten- und Fehlerkontrolle der Chat-Funktion |
| echte Zahlungsabwicklung, Zahlungsanbieter-Anbindung | nur das Speichern von Zahlungsvorgängen wird modelliert |
| automatische Abo-Verlängerung | nur die Datenstruktur; die Ausführung ist eine spätere Aufgabe |
| Rabatte, Gutscheine, Rechnungsnummernkreis, Steuer-Sonderfälle | offene Fragen, Kap. 20 |
| EquiBill Connect, EquiBill Discover | langfristige Vision, nicht umgesetzt |

**Nicht Teil der Aufgabe von Tag 47:** SQL-Dateien, Migrationen, Backend, Änderungen an der Website. **Seit Tag 48:** SQL-Dateien in `supabase/` (Kap. 22).

## 5. Übersicht aller Tabellen

| Nr. | Tabelle | Zweck | Spalten | Primärschlüssel |
|---:|---|---|---:|---|
| 1 | `kategorien` | Gliederung und Darstellung des Sortiments | 8 | `kategorie_id` |
| 2 | `produkte` | allgemeines Angebot: Downloads und Software (seit 1.11 mit Sortierung und Kennzeichen „Neu“ und „Bestseller“) | 15 | `produkt_id` |
| 3 | `kunden` | **aktuelle** Kundendaten | 14 | `kunden_id` |
| 4 | `bestellungen` | ein Einkauf inkl. Rechnungsanschrift zum Kaufzeitpunkt | 17 | `bestell_id` |
| 5 | `bestellpositionen` | einzelne Produkte einer Bestellung inkl. historischer Preise | 14 | `positions_id` |
| 6 | `zahlungen` | Zahlungen, Zahlungsversuche und Rückerstattungen | 13 | `zahlungs_id` |
| 7 | `produktversionen` | veröffentlichte Versionen eines digitalen Produkts | 7 | `produktversion_id` |
| 8 | `produktdateien` | Dateien innerhalb einer Produktversion | 7 | `datei_id` |
| 9 | `abonnements` | individuell vereinbarte Software-Verträge | 15 | `abonnement_id` |
| | **Summe Shop** | | **110** | |
| 10 | `ereignisse` (seit 1.3) | Statistik: Nutzung des Shops nach Einwilligung, 30 Tage | 11 | `ereignis_id` |
| 11 | `chat_protokoll` (seit 1.6) | Chatbot: Protokoll je Antwort (Gesprächs-ID, Tokens, Kosten, Status, Antwortzeit; seit 1.8 auch Modell, Anweisungsfassung, Seite, Geräteart, Cache-Tokens), 30 Tage | 16 | `chat_id` |
| 12 | `kontaktanfragen` (seit 1.9) | Chatbot: Kontaktanfragen von Besuchern, die einen Menschen sprechen möchten (Name, E-Mail, Anliegen, Status), erledigt 30 Tage, offen 90 Tage | 9 | `anfrage_id` |
| 15 | `einstellungen` (seit 1.13) | CMS light: drei feste Einstellungen für den Fuß (Demo-Hinweis, Kontakt-E-Mail, Zusatzzeile); Schlüssel und Wert | 3 | `schluessel` |
| 14 | `faq_eintraege` (seit 1.12) | CMS light: häufige Fragen der Startseite und der Software-Seite (Frage, Antwort als Text, optional ein Link, Reihenfolge, sichtbar) | 10 | `faq_id` |
| 13 | `banner` (seit 1.10) | CMS light: ein zeitgesteuerter Hinweisstreifen oben auf Start-, Software-, Shop- und Produktseiten (Text, optional Link, Design, Zeitraum, aktiv) | 11 | `banner_id` |

**Leseweise in einem Satz:** Eine *Kategorie* enthält *Produkte*; ein Download-Produkt hat *Versionen* mit *Dateien*; ein *Kunde* gibt *Bestellungen* auf, die aus *Bestellpositionen* bestehen und über *Zahlungen* bezahlt (und ggf. erstattet) werden; eine Software-Position begründet ein *Abonnement*, dessen spätere Abrechnungen wieder als Bestellpositionen erscheinen.

---

## 6. Vollständige Tabellendefinitionen

**Abkürzungen in der Spalte „Regel“:** *Pflicht* = muss immer gefüllt sein (NOT NULL) · *optional* = darf leer sein (NULL) · *bedingt* = Pflicht nur unter einer Bedingung · DEFAULT = Standardwert · CHECK = Prüfregel · UNIQUE = eindeutig.
**Abkürzungen in der Spalte „Schlüssel“:** PK = Primärschlüssel, FK = Fremdschlüssel, UK = eindeutiger Schlüssel (Unique Key).
Alle Fremdschlüssel verwenden `ON DELETE RESTRICT` und `ON UPDATE RESTRICT` (Kap. 16).
Die Beispielwerte stammen aus den Beispieldaten in Kap. 17.

### 6.1 `kategorien`

Zweck: Organisation und Darstellung des Produktsortiments (z. B. Editorial Category Navigation auf `shop.html`).

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `kategorie_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `2` | interne, automatisch vergebene Nummer |
| `name` | `TEXT` | – | Pflicht, NOT NULL, CHECK `btrim(name) <> ''` | `Business Tools` | angezeigter Name |
| `beschreibung` | `TEXT` | – | optional, NULL | `Digitale Vorlagen für Organisation und Kalkulation.` | kurzer Einleitungstext |
| `kategoriebild` | `TEXT` | – | optional, NULL | `assets/images/fotos/kategorie-tools-ki-sattelkammer.webp` | relativer Pfad zum Bild im Projekt (keine fremden Server) |
| `slug` | `TEXT` | UK | Pflicht, NOT NULL, UNIQUE, CHECK `slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'` | `tools` | URL-Kennung, klein, ohne Umlaute und Leerzeichen; entspricht dem heutigen Shop-Filter `?kategorie=tools` |
| `sortierreihenfolge` | `INTEGER` | – | Pflicht, NOT NULL, DEFAULT `0`, CHECK `>= 0` | `2` | Reihenfolge in der Anzeige (kleiner = weiter vorn) |
| `sichtbar` | `BOOLEAN` | – | Pflicht, NOT NULL, DEFAULT `false` | `true` | neue Kategorien sind zunächst unsichtbar |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-11-24 09:00:00+01` | Zeitpunkt der Anlage, automatisch |

Eine Kategorie darf ohne Produkte existieren.

### 6.2 `produkte`

Zweck: allgemeines Angebot aller digitalen Produkte und Softwareangebote. Dateien und Dateiformate stehen **nicht** hier, sondern in `produktversionen` und `produktdateien`.

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `produkt_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `4` | interne Nummer |
| `name` | `TEXT` | – | Pflicht, NOT NULL, CHECK `btrim(name) <> ''` | `Tournament Planner` | aktueller Produktname (Schreibweise laut `CLAUDE.md`, Kap. 5) |
| `beschreibung` | `TEXT` | – | optional, NULL | `Turnierplanung und Kostenkalkulation` | Kurzbeschreibung |
| `preis_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `preis_cent >= 0` | `2437` | **aktueller Netto-Listenpreis** in Cent (24,37 € netto = 29,00 € brutto bei 19 %); 0 erlaubt, negativ nicht |
| `waehrung` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'EUR'`, CHECK `waehrung = 'EUR'` | `EUR` | Version 1 nur Euro; Spalte bleibt für später |
| `kategorie_id` | `INTEGER` | FK → `kategorien` | Pflicht, NOT NULL | `2` | jedes Produkt gehört genau einer Kategorie an |
| `produktart` | `TEXT` | – | Pflicht, NOT NULL, CHECK `IN ('download','software')` | `download` | Art des Produkts |
| `abrechnungsart` | `TEXT` | – | Pflicht, NOT NULL, CHECK `IN ('one_time','subscription')` | `one_time` | Einmalzahlung oder Abonnement |
| `abrechnungsintervall` | `TEXT` | – | **bedingt**, NULL; CHECK `IN ('monthly','yearly')`; CHECK: `one_time` ⇒ NULL, `subscription` ⇒ NOT NULL | `NULL` | bei Einmalzahlung echter Datenbankwert NULL (nicht der Text „NULL“) |
| `verfuegbar` | `BOOLEAN` | – | Pflicht, NOT NULL, DEFAULT `false` | `true` | im Shop kaufbar; neue Produkte sind zunächst deaktiviert |
| `produktbild` | `TEXT` | – | optional, NULL | `assets/images/fotos/tournament-planner-ki-flatlay.webp` | relativer Bildpfad |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-10-01 09:00:00+02` | Zeitpunkt der Anlage |
| `sortierung` | `INTEGER` | – | Pflicht, NOT NULL, DEFAULT 100, CHECK `sortierung BETWEEN 0 AND 9999` (seit 1.11) | `20` | Reihenfolge auf der Shop-Seite: kleiner = weiter vorn; bei Gleichstand entscheidet `produkt_id` (E66) |
| `ist_neu` | `BOOLEAN` | – | Pflicht, NOT NULL, DEFAULT `false` (seit 1.11) | `true` | zeigt die Marke „Neu“ auf Shop-Karte und Produktseite (E67) |
| `ist_bestseller` | `BOOLEAN` | – | Pflicht, NOT NULL, DEFAULT `false` (seit 1.11) | `false` | zeigt die Marke „Bestseller“; beide Kennzeichen zugleich sind möglich (E67) |

**Archivieren** ist kein eigenes Feld: Ein Produkt wird archiviert, indem `verfuegbar` auf `false` gesetzt wird (E65). Bestellungen, Positionen und Preise vergangener Käufe bleiben unverändert (Kap. 16).

### 6.3 `kunden`

Zweck: **aktuelle** Kundendaten. Keine Passwörter, keine Login-Daten, keine Authentifizierungsinformationen. Das Login-Konto (E-Mail und Passwort-Hash) verwaltet der Login-Dienst von Supabase in seiner eigenen Tabelle `auth.users`; `kunden` verweist nur über `konto_id` darauf (seit Version 1.1, E16).

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `kunden_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `1` | interne Nummer |
| `vorname` | `TEXT` | – | **optional**, NULL; CHECK: wenn gefüllt, dann `btrim(vorname) <> ''` und höchstens 100 Zeichen | `Anna` | Vorname; leer, wenn bei der Registrierung keiner mitkam, in „Mein Konto“ nachtragbar (E18) |
| `nachname` | `TEXT` | – | **optional**, NULL; CHECK wie `vorname` | `Musterfrau` | Nachname (wie `vorname`, E18) |
| `email` | `TEXT` | – | Pflicht, NOT NULL, CHECK `email LIKE '_%@_%'`, höchstens 254 Zeichen (seit 1.2); **nicht** UNIQUE (Kap. 12, E8) | `anna@example.com` | Kontaktadresse; nur `example.com` in Beispielen |
| `firma` | `TEXT` | – | **bedingt**, NULL; CHECK: `kundentyp = 'business'` ⇒ `firma` NOT NULL und nicht leer; höchstens 100 Zeichen (seit 1.1) | `Reitsport Musterstall` | bei Privatkunden leer |
| `strasse` | `TEXT` | – | optional, NULL; höchstens 100 Zeichen (seit 1.1) | `Koppelweg` | aktuelle Anschrift; Pflicht nur in der Bestellung (Snapshot), Kap. 13.3 |
| `hausnummer` | `TEXT` | – | optional, NULL; höchstens 10 Zeichen (seit 1.1) | `7` | Text, weil „12a“ möglich ist |
| `postleitzahl` | `TEXT` | – | optional, NULL; höchstens 10 Zeichen (seit 1.1) | `01234` | Text, damit die führende Null erhalten bleibt |
| `ort` | `TEXT` | – | optional, NULL; höchstens 100 Zeichen (seit 1.1) | `Musterstadt` | Ort |
| `land` | `TEXT` | – | optional, NULL; CHECK `land ~ '^[A-Z]{2}$'` | `DE` | Ländercode nach ISO 3166-1 Alpha-2; Anzeige „Deutschland“ übernimmt die Anwendung |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-10-05 10:10:00+02` | Zeitpunkt der Anlage |
| `kundentyp` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'private'`, CHECK `IN ('private','business')` | `business` | Privat- oder Geschäftskunde |
| `konto_id` | `UUID` | FK → `auth.users(id)`, UK | **optional**, NULL, UNIQUE; Löschregel **SET NULL** (E16, E19) | `3f2a9c1e-…` | Verbindung zum Login-Konto; leer bei Kunden ohne Konto (Gast, seit 1.2) und nach Löschen des Kontos |
| `rolle` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'customer'`, CHECK `IN ('customer','admin')` | `customer` | Rolle im Shop; `admin` wird **nur im SQL Editor** vergeben, nie über die Website (E17) |

Neue Spalten in Version 1.1: `konto_id`, `rolle`; `vorname` und `nachname` sind seit 1.1 optional (vorher Pflicht).

### 6.4 `bestellungen`

Zweck: ein Einkauf. Die Spalten `rechnung_*` sind eine **historische Momentaufnahme** zum Kaufzeitpunkt. Eine spätere Adressänderung in `kunden` ändert sie **nie**.

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `bestell_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `2` | interne Nummer |
| `bestellnummer` | `TEXT` | UK | Pflicht, NOT NULL, UNIQUE, CHECK `btrim(bestellnummer) <> ''` | `EB-2026-000002` | für Kundinnen und Kunden sichtbare Nummer; vergibt die Datenbank (E22); **keine** Rechnungsnummer (Kap. 20) |
| `kunden_id` | `INTEGER` | FK → `kunden` | Pflicht, NOT NULL | `1` | wer bestellt hat |
| `bestelldatum` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-11-02 14:30:00+01` | Zeitpunkt der Bestellung |
| `bestellstatus` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'created'`, CHECK `IN ('created','processing','completed','cancelled')` | `completed` | Ablauf der Bestellung (unabhängig vom Zahlungsstatus) |
| `nettobetrag_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `>= 0` | `13193` | Summe der Netto-Positionsbeträge |
| `steuerbetrag_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `>= 0` | `2507` | Summe der Positions-Steuerbeträge |
| `bruttobetrag_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `>= 0`, CHECK `bruttobetrag_cent = nettobetrag_cent + steuerbetrag_cent` | `15700` | Endbetrag; 0 bei kostenloser Bestellung |
| `waehrung` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'EUR'`, CHECK `= 'EUR'` | `EUR` | Währung der Bestellung |
| `rechnung_vorname` | `TEXT` | – | Pflicht, NOT NULL, CHECK nicht leer, höchstens 100 Zeichen (seit 1.2) | `Anna` | Rechnungsempfänger zum Kaufzeitpunkt |
| `rechnung_nachname` | `TEXT` | – | Pflicht, NOT NULL, CHECK nicht leer, höchstens 100 Zeichen (seit 1.2) | `Musterfrau` | Rechnungsempfänger zum Kaufzeitpunkt |
| `rechnung_firma` | `TEXT` | – | optional, NULL; höchstens 100 Zeichen (seit 1.2) | `Reitsport Musterstall` | Firma zum Kaufzeitpunkt |
| `rechnung_strasse` | `TEXT` | – | Pflicht, NOT NULL, CHECK nicht leer, höchstens 100 Zeichen (seit 1.2) | `Pferdeweg` | Anschrift zum Kaufzeitpunkt |
| `rechnung_hausnummer` | `TEXT` | – | Pflicht, NOT NULL, CHECK nicht leer, höchstens 10 Zeichen (seit 1.2) | `12a` | Anschrift zum Kaufzeitpunkt |
| `rechnung_postleitzahl` | `TEXT` | – | Pflicht, NOT NULL, CHECK nicht leer, höchstens 10 Zeichen (seit 1.2) | `01234` | Anschrift zum Kaufzeitpunkt |
| `rechnung_ort` | `TEXT` | – | Pflicht, NOT NULL, CHECK nicht leer, höchstens 100 Zeichen (seit 1.2) | `Musterstadt` | Anschrift zum Kaufzeitpunkt |
| `rechnung_land` | `TEXT` | – | Pflicht, NOT NULL, CHECK `~ '^[A-Z]{2}$'` | `DE` | Land zum Kaufzeitpunkt |

Tabellenübergreifend (Kap. 13.2): mindestens eine Bestellposition; Summen = Summe der Positionen.

### 6.5 `bestellpositionen`

Zweck: einzelne Produkte innerhalb einer Bestellung. Löst die n:m-Beziehung zwischen `bestellungen` und `produkte` auf und speichert Name, Preis, Steuersatz und Abrechnungsbedingungen **zum Kaufzeitpunkt**.

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `positions_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `2` | interne Nummer |
| `bestell_id` | `INTEGER` | FK → `bestellungen` | Pflicht, NOT NULL | `2` | zu welcher Bestellung |
| `produkt_id` | `INTEGER` | FK → `produkte` | Pflicht, NOT NULL | `4` | welches Produkt |
| `produktversion_id` | `INTEGER` | FK → `produktversionen` (zusammen mit `produkt_id`) | **bedingt**, NULL; Pflicht bei Produkten mit `produktart = 'download'` | `1` | gekaufte Version (bei Software-Abos NULL) |
| `abonnement_id` | `INTEGER` | FK → `abonnements` (zusammen mit `produkt_id`) | optional, NULL; CHECK: nur erlaubt, wenn `historische_abrechnungsart = 'subscription'` | `NULL` | nur bei **Folgeabrechnungen** eines bestehenden Abos gefüllt |
| `historischer_produktname` | `TEXT` | – | Pflicht, NOT NULL, CHECK nicht leer | `Tournament Planner` | Name zum Kaufzeitpunkt |
| `menge` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `menge >= 1` | `2` | Anzahl |
| `netto_einzelpreis_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `>= 0` | `2437` | Netto-Stückpreis zum Kaufzeitpunkt (Berechnungsgrundlage) |
| `brutto_einzelpreis_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `= ROUND(netto_einzelpreis_cent * (100 + mehrwertsteuersatz) / 100)` | `2900` | Brutto-Stückpreis, **nur zur Anzeige** (Kap. 15) |
| `mehrwertsteuersatz` | `NUMERIC(5,2)` | – | Pflicht, NOT NULL, CHECK `BETWEEN 0 AND 100` | `19.00` | Steuersatz in Prozent zum Kaufzeitpunkt |
| `steuerbetrag_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `= ROUND(menge * netto_einzelpreis_cent * mehrwertsteuersatz / 100)` | `926` | Steuer der **Position**, kaufmännisch gerundet |
| `gesamtpreis_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `= menge * netto_einzelpreis_cent + steuerbetrag_cent` | `5800` | **Brutto-Positionsbetrag** (maßgeblich) |
| `historische_abrechnungsart` | `TEXT` | – | Pflicht, NOT NULL, CHECK `IN ('one_time','subscription')` | `one_time` | Abrechnungsart zum Kaufzeitpunkt |
| `historisches_abrechnungsintervall` | `TEXT` | – | **bedingt**, NULL; CHECK `IN ('monthly','yearly')`; `one_time` ⇒ NULL, `subscription` ⇒ NOT NULL | `NULL` | Intervall zum Kaufzeitpunkt |

Zusätzlich: `UNIQUE (positions_id, produkt_id)` (technische Hilfsregel, damit `abonnements` die Übereinstimmung des Produkts per Fremdschlüssel prüfen kann, Kap. 8).
Der **Netto-Positionsbetrag** wird nicht gespeichert, sondern ist immer exakt `menge × netto_einzelpreis_cent` (ganze Zahl, keine Rundung nötig).

### 6.6 `zahlungen`

Zweck: Zahlungen, Zahlungsversuche und Rückerstattungen. Speichert **keine** Kartennummern, Prüfziffern, Banking-Zugangsdaten oder Anbieter-Passwörter.

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `zahlungs_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `5` | interne Nummer |
| `bestell_id` | `INTEGER` | FK → `bestellungen` | Pflicht, NOT NULL | `2` | zu welcher Bestellung |
| `zahlungsbetrag_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `> 0` | `2900` | immer **positiv**, auch bei Rückerstattungen |
| `waehrung` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'EUR'`, CHECK `= 'EUR'` | `EUR` | Währung des Vorgangs |
| `zahlungsart` | `TEXT` | – | Pflicht, NOT NULL, CHECK `IN ('paypal','card','bank_transfer','sepa_debit')` | `paypal` | bei Rückerstattung: Zahlungsart der ursprünglichen Zahlung |
| `zahlungsstatus` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'pending'`, CHECK `IN ('pending','succeeded','failed','cancelled')` | `succeeded` | Status dieses Vorgangs (unabhängig vom Bestellstatus) |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-11-10 11:00:00+01` | Beginn des Vorgangs |
| `zahlungsdatum` | `TIMESTAMPTZ` | – | **bedingt**, NULL; CHECK: `succeeded` ⇔ NOT NULL | `2026-11-10 11:00:20+01` | Zeitpunkt des **erfolgreichen** Abschlusses; bei `pending`, `failed`, `cancelled` leer |
| `transaktions_id` | `TEXT` | UK (mit `zahlungsanbieter`) | optional, NULL; UNIQUE `(zahlungsanbieter, transaktions_id)` | `demo_txn_0005` | Referenz des Anbieters, sobald vergeben; verhindert doppelte Verarbeitung |
| `zahlungsanbieter` | `TEXT` | UK (mit `transaktions_id`) | **bedingt**, NULL; CHECK: `transaktions_id` NOT NULL ⇒ `zahlungsanbieter` NOT NULL | `demo_anbieter` | technischer Name des Anbieters (Anbieter offen, Kap. 20) |
| `vorgangsart` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'payment'`, CHECK `IN ('payment','refund')` | `refund` | Zahlung oder Rückerstattung |
| `urspruengliche_zahlungs_id` | `INTEGER` | FK → `zahlungen` (Selbstreferenz, zusammen mit `bestell_id`, `waehrung`) | **bedingt**, NULL; CHECK: `refund` ⇔ NOT NULL | `3` | bei Rückerstattung die erstattete Zahlung |
| `fehlergrund` | `TEXT` | – | optional, NULL; CHECK: nur bei `zahlungsstatus = 'failed'` gefüllt | `NULL` | lesbarer Grund eines Fehlschlags (keine sensiblen Daten) |

Zusätzlich: `UNIQUE (zahlungs_id, bestell_id, waehrung)` als technische Hilfsregel für den zusammengesetzten Fremdschlüssel der Rückerstattung (Kap. 8).

### 6.7 `produktversionen`

Zweck: eindeutige Verwaltung veröffentlichter Versionen eines digitalen Produkts.

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `produktversion_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `2` | interne Nummer |
| `produkt_id` | `INTEGER` | FK → `produkte` | Pflicht, NOT NULL | `4` | zu welchem Produkt |
| `versionsnummer` | `TEXT` | UK (mit `produkt_id`) | Pflicht, NOT NULL, UNIQUE `(produkt_id, versionsnummer)`, CHECK `~ '^[0-9]+(\.[0-9]+)*$'` | `1.1` | Text, damit `1.10` nicht zu `1.1` wird |
| `aenderungsbeschreibung` | `TEXT` | – | optional, NULL | `Neues Tabellenblatt Startgelder` | was sich geändert hat |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-11-20 09:00:00+01` | Anlage des Entwurfs |
| `veroeffentlicht_am` | `TIMESTAMPTZ` | – | optional, NULL; CHECK: `aktiv = true` ⇒ NOT NULL; CHECK `>= erstellt_am` | `2026-11-25 09:00:00+01` | ab diesem Zeitpunkt unveränderlich |
| `aktiv` | `BOOLEAN` | – | Pflicht, NOT NULL, DEFAULT `false`; höchstens **eine** aktive Version je Produkt (partieller UNIQUE-Index) | `true` | aktuelle **Verkaufs**version; sagt nichts über Downloads alter Käufe |

Zusätzlich:
- `CREATE UNIQUE INDEX … ON produktversionen (produkt_id) WHERE aktiv` – höchstens eine aktive Version je Produkt.
- `UNIQUE (produktversion_id, produkt_id)` – technische Hilfsregel für die Prüfung „Version gehört zum Produkt“ (Kap. 8).

### 6.8 `produktdateien`

Zweck: einzelne Dateien innerhalb einer Produktversion.

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `datei_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `1` | interne Nummer |
| `produktversion_id` | `INTEGER` | FK → `produktversionen` | Pflicht, NOT NULL | `3` | zu welcher Version |
| `dateiname` | `TEXT` | UK (mit `produktversion_id`) | Pflicht, NOT NULL, CHECK nicht leer; UNIQUE `(produktversion_id, dateiname)` | `rechnung.pdf` | Name, den Käufer sehen |
| `dateiformat` | `TEXT` | – | Pflicht, NOT NULL, CHECK `IN ('pdf','docx','xlsx','zip','png','jpg','svg')` | `pdf` | Format |
| `dateipfad` | `TEXT` | UK | Pflicht, NOT NULL, UNIQUE, CHECK nicht leer | `intern/produkte/8/1.0/rechnung.pdf` | **interne** Speicherreferenz, keine öffentliche Download-URL |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-10-10 09:00:00+02` | Zeitpunkt der Anlage |
| `aktiv` | `BOOLEAN` | – | Pflicht, NOT NULL, DEFAULT `false` | `true` | Datei ist freigegebener Bestandteil ihrer Version |

**Bedeutung von `aktiv` (Präzisierung):** `produktdateien.aktiv` heißt „gehört zum ausgelieferten Umfang dieser Version“. Wird eine **Version** nicht mehr verkauft (`produktversionen.aktiv = false`), bleiben ihre Dateien `aktiv = true`, weil frühere Käufer sie weiter benötigen. Eine Datei wird nur in begründeten Ausnahmefällen deaktiviert (z. B. fehlerhafte Datei); der Umgang mit bestehenden Käufen ist dann eine offene Frage (Kap. 20).

### 6.9 `abonnements`

Zweck: individuell vereinbarter Software-Vertrag (EquiBill Manage). `produkte` enthält das **allgemeine Angebot**, `abonnements` den **konkreten Vertrag** mit eigenem Preis.

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `abonnement_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `1` | interne Nummer |
| `kunden_id` | `INTEGER` | FK → `kunden` | Pflicht, NOT NULL | `1` | Vertragspartner |
| `produkt_id` | `INTEGER` | FK → `produkte` | Pflicht, NOT NULL | `2` | abonnierter Tarif |
| `urspruengliche_positions_id` | `INTEGER` | FK → `bestellpositionen` (zusammen mit `produkt_id`), UK | Pflicht, NOT NULL, UNIQUE | `1` | die Bestellposition, die das Abo begründet hat (1:0..1) |
| `vereinbarter_preis_cent` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `>= 0` | `3277` | vertraglicher **Netto**-Preis je Intervall; ändert sich nicht mit `produkte.preis_cent` |
| `waehrung` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'EUR'`, CHECK `= 'EUR'` | `EUR` | Vertragswährung |
| `abrechnungsintervall` | `TEXT` | – | Pflicht, NOT NULL, CHECK `IN ('monthly','yearly')` | `monthly` | vertragliches Intervall |
| `abonnementstatus` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `'pending'`, CHECK `IN ('pending','active','past_due','cancelled','expired')` | `active` | Status des Vertrags |
| `vertragsbeginn` | `DATE` | – | Pflicht, NOT NULL | `2026-10-05` | Kalendertag des Vertragsbeginns |
| `aktuelle_periode_beginn` | `DATE` | – | **bedingt**, NULL; Pflicht bei `active`, `past_due`, `cancelled` | `2026-11-05` | erster Tag der laufenden Periode |
| `aktuelle_periode_ende` | `DATE` | – | **bedingt**, NULL; wie oben; CHECK `>= aktuelle_periode_beginn` | `2026-12-04` | **letzter** Tag der laufenden Periode (einschließlich) |
| `naechste_abrechnung` | `DATE` | – | **bedingt**, NULL; Pflicht bei `active`; NULL bei `cancelled`, `expired`; CHECK `> aktuelle_periode_ende` | `2026-12-05` | geplanter Tag der nächsten Folgeabrechnung |
| `kuendigung_am` | `TIMESTAMPTZ` | – | **bedingt**, NULL; Pflicht bei `cancelled` | `NULL` | **wann** gekündigt wurde (Ereignis) |
| `vertragsende` | `DATE` | – | **bedingt**, NULL; Pflicht bei `cancelled` und `expired`; CHECK `>= vertragsbeginn` | `NULL` | **bis wann** genutzt werden darf (letzter Tag) |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-10-05 10:12:50+02` | Zeitpunkt der Anlage |

Zusätzlich: `UNIQUE (abonnement_id, produkt_id)` als technische Hilfsregel für Folgeabrechnungen (Kap. 8).

### 6.10 `ereignisse` (seit 1.3, Tag 50)

Zweck: Statistik zur Nutzung des Shops (`implementierungsplan.md`). Eine Zeile = ein Ereignis, das der Browser **nach dem Ja im Einwilligungsbanner** meldet. Die Tabelle steht **für sich**: kein Fremdschlüssel zu Kunden, Konten, Bestellungen oder Produkten (E27). Zeilen werden nach **30 Tagen** gelöscht (E30).

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `ereignis_id` | `BIGINT GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `1042` | laufende Nummer; `BIGINT`, weil Ereignisse viel häufiger entstehen als Bestellungen (O18) |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()`; **die Website darf sie nicht setzen** (E29) | `2026-12-04 10:15:03+01` | Zeitpunkt, von der Datenbank vergeben |
| `ereignis` | `TEXT` | – | Pflicht, NOT NULL, CHECK in (`page_view`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `purchase`); `begin_checkout` seit 1.4 (E34) | `add_to_cart` | Name wie bei Google Analytics (E26) |
| `sitzung` | `UUID` | – | Pflicht, NOT NULL | `0b6c…` (zufällig) | zufällige Sitzungsnummer, erst nach dem Ja im Browser erzeugt, nur bis 30 Minuten ohne Aktivität oder Schließen des Tabs gültig (E28) |
| `pfad` | `TEXT` | – | Pflicht, NOT NULL, höchstens 200 Zeichen, CHECK `pfad ~ '^/[a-z0-9._/-]*$'` (nur kleine Buchstaben, wie alle Dateinamen der Website) | `/equibill/website/produkte/tournament-planner.html` | nur der Pfad der Seite; **kein** `?…` oder `#…`, kein Rechnername (E31) |
| `produkt` | `TEXT` | – | **bedingt** (Tabelle unten), 1 bis 100 Zeichen, nur Buchstaben (auch Umlaute), Ziffern, Leerzeichen, `&`, `-` und `–` | `Tournament Planner` | Produktname wie auf der Website; bei Tarifen `EquiBill Manage – Basic` usw., auf `software.html` `EquiBill Manage` (Entscheidung A) |
| `menge` | `INTEGER` | – | **bedingt**, CHECK `1 … 99` | `1` | hineingelegte bzw. entfernte Stückzahl |
| `einmalig_cent` | `INTEGER` | – | **bedingt**, CHECK `0 … 10000000` | `2900` | Wert der Einmalpreise in Cent (brutto, wie angezeigt) |
| `monatlich_cent` | `INTEGER` | – | **bedingt**, CHECK `0 … 10000000` | `0` | Wert der Abo-Preise in Cent pro Monat (brutto) – getrennt von einmalig (Entscheidung B) |
| `artikel_anzahl` | `INTEGER` | – | **bedingt**, CHECK `0 … 1980` | `2` | Anzahl der Artikel im Warenkorb (Summe der Mengen, höchstens 20 × 99) |
| `artikel` | `JSONB` | – | **bedingt**, Liste mit 1 bis 20 Einträgen `{"produkt": Text 1–100, "menge": 1–99, "cent": 0–10000000, "monatlich": true/false}`, keine weiteren Felder | `[{"produkt":"Tournament Planner","menge":1,"cent":2900,"monatlich":false}]` | bestellte Artikel; **ohne** Bestellnummer, Name oder Adresse (Entscheidung C) |

**Welche Spalte bei welchem Ereignis** (CHECK je Ereignis; „–“ = muss leer sein):

| Ereignis | `produkt` | `menge` | `einmalig_cent` / `monatlich_cent` | `artikel_anzahl` | `artikel` |
|---|---|---|---|---|---|
| `page_view` | – | – | – | – | – |
| `view_item` | Pflicht | – | – | – | – |
| `add_to_cart` | Pflicht | Pflicht | Pflicht (genau einer > 0 oder beide 0) | – | – |
| `remove_from_cart` | Pflicht | Pflicht | – | – | – |
| `view_cart` | – | – | Pflicht | Pflicht | – |
| `begin_checkout` (seit 1.4) | – | – | Pflicht | Pflicht | – |
| `purchase` | – | – | Pflicht (Summen der Artikel) | – | Pflicht |

**Bewusst nicht in der Tabelle:** Namen, E-Mail-Adressen, Anschrift, IP-Adresse, Konto-ID, Bestellnummer, Zahlungsart, Formulareingaben, Gerätemerkmale (E27). Bei `view_item` kein Preis, weil keine Frage ihn braucht (Datensparsamkeit; Abweichung von Folie 10 der Präsentation Tag 49).

### 6.11 `chat_protokoll` (seit 1.6, Tag 53)

Zweck: Kosten- und Fehlerkontrolle des Chatbots (Aufgabe Tag 53, `chatbot-regeln.md`). Eine Zeile = **eine Antwort der Funktion `chat`** (auch eine abgelehnte Anfrage ergibt eine Zeile, dann ohne Texte). Die Tabelle steht **für sich**: kein Fremdschlüssel zu Kunden, Konten, Bestellungen oder Produkten (E36). Geschrieben wird **nur von der Funktion `chat`**, nie von der Website (E39). Gelesen wird **nur im Supabase-Dashboard** (E39). Zeilen werden nach **30 Tagen** gelöscht (E40).

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `chat_id` | `BIGINT GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `318` | laufende Nummer |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-12-09 15:02:11+01` | Zeitpunkt, von der Datenbank vergeben |
| `gespraech_id` | `UUID` | – | Pflicht, NOT NULL | `7c1e…` (zufällig) | zufällige Gesprächsnummer, im Browser erst nach „Verstanden“ erzeugt, nur im `sessionStorage`, ohne Verbindung zu einem Konto (E42) |
| `status` | `TEXT` | – | Pflicht, NOT NULL, CHECK in (`ok`, `zu_lang`, `zu_viele_anfragen`, `ungueltig`, `claude_fehler`, `intern_fehler`) | `ok` | Ergebnis der Anfrage (E44) |
| `frage` | `TEXT` | – | **nur bei `ok`**, dann Pflicht, 1 bis 700 Zeichen, **ohne `@` und ohne Ziffernfolge ab 9 Ziffern** (E38); sonst NULL | `Was kostet Professional? Mail: [E-Mail entfernt]` | Frage **nach dem Ersetzen** von E-Mail-Adressen und Telefonnummern (E38); Eingabe höchstens 500 Zeichen, nach dem Ersetzen kann der Text etwas länger sein |
| `antwort` | `TEXT` | – | **nur bei `ok`**, dann Pflicht, 1 bis 3000 Zeichen; sonst NULL | `Der Tarif Professional kostet 39 € pro Monat (Demo-Preis) …` | Antwort der KI |
| `tokens_ein` | `INTEGER` | – | **nur bei `ok`**, dann Pflicht, CHECK `0 … 200000`; sonst NULL | `1180` | von Claude gemeldete Eingabe-Tokens (Systemanweisung, Produktliste, Verlauf, Frage) |
| `tokens_aus` | `INTEGER` | – | **nur bei `ok`**, dann Pflicht, CHECK `0 … 10000`; sonst NULL | `96` | von Claude gemeldete Ausgabe-Tokens |
| `kosten_mikro_usd` | `INTEGER` | – | **nur bei `ok`**, dann Pflicht, CHECK `0 … 1000000`; sonst NULL | `1420` | geschätzte Kosten in **Millionstel US-Dollar** (1.000.000 = 1 $), aus den Tokens berechnet (E41) |
| `antwortzeit_ms` | `INTEGER` | – | Pflicht, NOT NULL, CHECK `0 … 120000` | `1480` | Dauer von Eingang bis Antwort der Funktion in Millisekunden |
| `modell` | `TEXT` | – | **nur bei `ok`** (seit 1.8, E47), von der Funktion dann immer gefüllt (die Datenbank lässt NULL zu, weil ältere Zeilen die Angabe nicht haben); 1 bis 60 Zeichen aus `a–z`, `0–9`, `.`, `-`; sonst NULL | `claude-haiku-5-5` | Modell, das geantwortet hat; für „Kosten je Modell“ (E49) |
| `anweisung_version` | `TEXT` | – | **nur bei `ok`** (seit 1.8, E50), von der Funktion dann immer gefüllt (Datenbank lässt NULL zu, ältere Zeilen); 1 bis 20 Zeichen aus `a–z`, `0–9`, `.`, `-`; sonst NULL | `1.0` | Fassung der Systemanweisung (Konstante in der Funktion, bei jeder Änderung hochgezählt); für „Wurde eine Änderung teurer?“ (E49, E50) |
| `seite` | `TEXT` | – | **nur bei `ok`** (seit 1.8, E48), 1 bis 60 Zeichen aus `a–z`, `0–9`, `/`, `_`, `.`, `-`, sonst NULL | `produkte/tournament-planner.html` | Seite der Website, auf der gefragt wurde: nur der Dateipfad aus einer festen Liste, ohne Parameter und Anker |
| `geraet` | `TEXT` | – | **nur bei `ok`** (seit 1.8, E48), CHECK in (`handy`, `computer`), sonst NULL | `handy` | grobe Geräteart nach Fensterbreite (unter 768 px = `handy`); kein Gerätename, kein User-Agent |
| `tokens_cache_lesen` | `INTEGER` | – | **nur bei `ok`** (seit 1.8, E47), von der Funktion dann immer gefüllt (Datenbank lässt NULL zu, ältere Zeilen); CHECK `0 … 200000`; sonst NULL | `0` | aus dem Zwischenspeicher gelesene Eingabe-Tokens (`cache_read_input_tokens`); derzeit immer 0, weil der Chat keinen Cache nutzt |
| `tokens_cache_schreiben` | `INTEGER` | – | **nur bei `ok`** (seit 1.8, E47), von der Funktion dann immer gefüllt (Datenbank lässt NULL zu, ältere Zeilen); CHECK `0 … 200000`; sonst NULL | `0` | in den Zwischenspeicher geschriebene Eingabe-Tokens (`cache_creation_input_tokens`); derzeit immer 0 |

**Bewusst nicht in der Tabelle:** Namen, E-Mail-Adressen, Anschrift, Telefonnummern, IP-Adresse, Konto-ID, Bestellnummer, Zahlungsdaten, Gerätemerkmale (bis auf die grobe Geräteart `handy`/`computer`, E48), Herkunftsadresse (E36, E38). Seit 1.8 gilt für Modell, Anweisungsfassung, Seite, Geräteart und Cache-Tokens dasselbe wie für Texte und Tokens: nur bei `ok`, sonst leer (Prüfregel `chat_protokoll_zusatz_je_status`). Bei abgelehnten Anfragen (`zu_lang`, `zu_viele_anfragen`, `ungueltig`) und bei Fehlern wird **kein Text** gespeichert.

### 6.12 `kontaktanfragen` (seit 1.9, Tag 54)

Zweck: Will ein Besucher im Chat einen Menschen sprechen, zeigt das Chatfenster ein Kontaktformular (E52); die abgeschickte Anfrage steht in dieser Tabelle, und der Admin sieht sie in der Verwaltung (Aufgabe Tag 54, Teil B und C). Eine Zeile = **eine Kontaktanfrage**. Die Tabelle steht **für sich**: kein Fremdschlüssel zu Kunden, Konten, Bestellungen oder zum Chat-Protokoll (E51). Eingetragen wird **nur von der Funktion `chat`** (Rolle `service_role`), gelesen und im Status geändert **nur vom Admin** (E54). **Status: vollständig umgesetzt (10.12.2026): Tabelle in Supabase (`schema.sql` Teil 14), Funktion `chat` Fassung 1.2, Formular im Chatfenster, Datenschutzseite und Tab „Anfragen“ in der Verwaltung; online getestet (siehe Kap. 21, Version 1.9).**

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `anfrage_id` | `BIGINT GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `12` | laufende Nummer |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-12-10 14:20:05+01` | Zeitpunkt, von der Datenbank vergeben |
| `gespraech_id` | `UUID` | – | Pflicht, NOT NULL | `7c1e…` (zufällig) | zufällige Gesprächsnummer des Chats (E42); nur zum Zählen für die Mengenbremse (E56), keine Verbindung zum Protokoll und zu keinem Konto |
| `name` | `TEXT` | – | Pflicht, NOT NULL, CHECK 2 bis 80 Zeichen | `Mila Beispiel` | Name oder Vorname; in der Demo nur erfundene Namen |
| `email` | `TEXT` | – | Pflicht, NOT NULL, CHECK 5 bis 200 Zeichen und einfaches E-Mail-Format (genau ein `@`, keine Leerzeichen, Punkt nach dem `@`) | `mila@example.com` | Antwortweg; in der Demo nur erfundene Adressen |
| `anliegen` | `TEXT` | – | Pflicht, NOT NULL, CHECK 10 bis 1000 Zeichen | `Meine Bestellung ist nicht angekommen.` | Freitext des Besuchers |
| `bestellnummer` | `TEXT` | – | optional (NULL), sonst 1 bis 30 Zeichen aus `A–Z`, `a–z`, `0–9`, `-` und Leerzeichen | `EB-2026-000004` | **nur ein Textfeld**, die Datenbank prüft sie nicht gegen `bestellungen` (E53) |
| `status` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `neu`, CHECK in (`neu`, `erledigt`) | `neu` | Bearbeitungsstand; der Admin setzt ihn |
| `erledigt_am` | `TIMESTAMPTZ` | – | NULL bei `neu`, Pflicht bei `erledigt` (CHECK `kontaktanfragen_erledigt_zu_status`) | `2026-12-11 09:05:00+01` | Zeitpunkt der Erledigung; Grundlage der Löschfrist (E55) |

**Bewusst nicht in der Tabelle:** Telefonnummer, Anschrift, Zahlungsdaten, IP-Adresse, Konto-ID, Gerätemerkmale und der Gesprächsverlauf des Chats (E53, Datensparsamkeit nach Art. 5 Abs. 1 c DSGVO).

### 6.13 `banner` (seit 1.10, CMS light, Baustein B)

Zweck: Der Admin pflegt einen kurzen Hinweisstreifen (z. B. Aktion, Wartungshinweis), der oben auf Start-, Software-, Shop- und Produktseiten erscheint (E62). Zeitraum und Aktivierung entscheidet die Datenbank, nicht der Browser (E59). Eine Zeile = **ein Banner**. Die Tabelle hat keine Verbindung zu anderen Tabellen (E57) und enthält keine Personendaten.

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `banner_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `1` | laufende Nummer |
| `text` | `TEXT` | – | Pflicht, NOT NULL, CHECK 5 bis 120 Zeichen, keine Zeilenumbrüche, keine spitzen Klammern | `Demo-Aktion: Social Media Kit diese Woche im Fokus.` | angezeigter Text; nur Text, kein HTML (E60) |
| `link_text` | `TEXT` | – | optional (NULL), sonst CHECK 2 bis 40 Zeichen | `Zum Shop` | Beschriftung des Links |
| `link_ziel` | `TEXT` | – | optional (NULL), sonst CHECK 1 bis 200 Zeichen und nur relativ (`shop.html`, `produkte/….html`, mit `?`-Teil und `#`-Anker, ohne `..`) oder `https://…`; `link_text` und `link_ziel` gehören zusammen (beide gesetzt oder beide NULL) | `shop.html?kategorie=design#produkte` | Ziel des Links (E60) |
| `design` | `TEXT` | – | Pflicht, NOT NULL, DEFAULT `ink`, CHECK in (`ink`, `oxblood`, `blush`) | `ink` | feste Designvariante (E60) |
| `prioritaet` | `INTEGER` | – | Pflicht, NOT NULL, DEFAULT 0, CHECK 0 bis 100 | `0` | bei mehreren aktuellen Bannern gewinnt die höhere Zahl, dann der neuere (E58) |
| `start_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-12-14 08:00:00+01` | ab hier darf der Banner erscheinen |
| `ende_am` | `TIMESTAMPTZ` | – | optional (NULL = ohne Ende), sonst CHECK `ende_am > start_am` | `2026-12-24 23:59:00+01` | danach erscheint er nicht mehr |
| `aktiv` | `BOOLEAN` | – | Pflicht, NOT NULL, DEFAULT `false` | `true` | Schalter des Admins; `false` = Entwurf oder abgeschaltet, nie öffentlich sichtbar (E59) |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-12-14 08:00:00+01` | von der Datenbank vergeben |
| `geaendert_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()`, bei jeder Änderung per Trigger neu gesetzt | `2026-12-14 09:30:00+01` | Zeitpunkt der letzten Änderung |

Sichtbar für Besucher ist ein Banner nur, wenn `aktiv = true` **und** `start_am <= jetzt` **und** (`ende_am` leer **oder** `ende_am > jetzt`); das erledigt die Sicht `banner_aktuell` (22.13).

**Bewusst nicht in der Tabelle:** Bild, HTML, freie Farben, CSS, Skript, Personendaten, Zugangsdaten.

### 6.14 `faq_eintraege` (seit 1.12, CMS light, Baustein C)

Zweck: Der Admin pflegt die häufigen Fragen der **Startseite** und der **Software-Seite** (E69, E70). Eine Zeile = **eine Frage mit Antwort**. Besucher sehen nur Zeilen mit `sichtbar = true` (E71). Die Tabelle hat keine Verbindung zu anderen Tabellen und enthält keine Personendaten. Der Chatbot greift **nicht** darauf zu (getrennte Inhalte, `konzept-cms-light.md`).

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `faq_id` | `INTEGER GENERATED ALWAYS AS IDENTITY` | PK | Pflicht, NOT NULL, automatisch | `1` | laufende Nummer |
| `seite` | `TEXT` | – | Pflicht, NOT NULL, CHECK in (`startseite`, `software`) | `software` | auf welcher Seite die Frage erscheint (E70) |
| `frage` | `TEXT` | – | Pflicht, NOT NULL, CHECK 5 bis 200 Zeichen, ohne Zeilenumbruch, ohne spitze Klammern | `Gibt es eine Testphase?` | die Frage (Überschrift des Aufklappers) |
| `antwort` | `TEXT` | – | Pflicht, NOT NULL, CHECK 5 bis 1.000 Zeichen, Absätze (Leerzeile) erlaubt, ohne spitze Klammern | `Das ist noch nicht entschieden.` | die Antwort; nur Text, kein HTML (E72) |
| `link_text` | `TEXT` | – | optional (NULL), sonst CHECK 2 bis 40 Zeichen, ohne Zeilenumbruch und spitze Klammern | `Zur interaktiven Demo` | Beschriftung des einen Links unter der Antwort |
| `link_ziel` | `TEXT` | – | optional (NULL), sonst gleiches Format wie beim Banner: relativ (`software.html#demo`, `shop.html`, `produkte/….html`, ohne `..`) oder `https://…`; `link_text` und `link_ziel` gehören zusammen | `software.html#demo` | Ziel des Links (E72) |
| `sortierung` | `INTEGER` | – | Pflicht, NOT NULL, DEFAULT 100, CHECK 0 bis 9999 | `10` | Reihenfolge **innerhalb der Seite**, kleiner = weiter vorn; bei Gleichstand die kleinere `faq_id` (E70) |
| `sichtbar` | `BOOLEAN` | – | Pflicht, NOT NULL, DEFAULT `false` | `true` | Schalter des Admins; `false` = Entwurf oder ausgeblendet, nie öffentlich (E71) |
| `erstellt_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()` | `2026-12-14 10:00:00+01` | von der Datenbank vergeben |
| `geaendert_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()`, bei jeder Änderung per Trigger neu gesetzt | `2026-12-14 11:00:00+01` | Zeitpunkt der letzten Änderung |

**Bewusst nicht in der Tabelle:** HTML, Bilder, mehrere Links, Kategorien, Personendaten, Zugangsdaten. Die FAQ „Werden Daten von mir gespeichert?“ steht **nicht** in der Tabelle, sondern fest im HTML der Startseite (E73).

### 6.15 `einstellungen` (seit 1.13, CMS light, Baustein D)

Zweck: Der Admin pflegt **drei feste Einstellungen** für den Fuß der Website (E75, E76). Eine Zeile = **eine Einstellung** (Schlüssel und Wert). Die Zeilen werden einmal angelegt (Startdaten); über die Website lässt sich **nichts eintragen oder löschen**, nur der Wert ändern. Die Tabelle hat keine Verbindung zu anderen Tabellen. **Alle Werte sind öffentlich lesbar** (sie erscheinen im Fuß); deshalb steht hier nie ein Schlüssel, ein Passwort, eine Zugangsdaten- oder Personenangabe (E77).

| Spalte | Datentyp | Schlüssel | Regel | Beispielwert | Erklärung |
|---|---|---|---|---|---|
| `schluessel` | `TEXT` | PK | Pflicht, NOT NULL, CHECK in (`demo_hinweis`, `kontakt_email`, `fuss_zusatz`) | `fuss_zusatz` | feste Liste; neue Einstellungen brauchen eine neue Freigabe und eine neue Version dieses Dokuments (E76) |
| `wert` | `TEXT` | – | Pflicht, NOT NULL, Regel je Schlüssel (siehe unten) | `Sommerpause bis 10. Januar.` | der angezeigte Text; nur Text, kein HTML; leerer Text = nichts anzeigen (nur bei `kontakt_email` und `fuss_zusatz`) |
| `geaendert_am` | `TIMESTAMPTZ` | – | Pflicht, NOT NULL, DEFAULT `now()`, bei jeder Änderung per Trigger neu gesetzt | `2026-12-14 12:00:00+01` | Zeitpunkt der letzten Änderung |

**Regeln je Schlüssel** (Prüfregel in der Datenbank, E77, E78):

| Schlüssel | Wirkung auf der Website | Regel für `wert` | Startwert |
|---|---|---|---|
| `demo_hinweis` | ersetzt den Absatz „Über diese Demo“ im Fuß (Pflichtangabe, `CLAUDE.md` Kap. 9) | 40 bis 400 Zeichen, **enthält die Wörter „fiktiv“ und „Demo“** (Groß- und Kleinschreibung egal), einzeilig, keine spitzen Klammern, nie leer | der bisherige Text aus dem HTML |
| `kontakt_email` | neue Zeile „Kontakt: …“ im Fuß, als `mailto:`-Link | leer **oder** eine E-Mail-Adresse (höchstens 120 Zeichen, nur Buchstaben, Ziffern und `._%+-@`, genau ein `@`, Punkt in der Domain) | leer (nichts angezeigt) |
| `fuss_zusatz` | optionale kurze Zeile im Fuß (z. B. Hinweis oder Pause) | leer **oder** 3 bis 160 Zeichen, einzeilig, keine spitzen Klammern | leer (nichts angezeigt) |

**Bewusst nicht in der Tabelle:** Schlüssel (API, Supabase), Passwörter, Zugangsdaten, Personendaten, HTML, Rechtstexte (Impressum, Datenschutz, AGB, Widerruf), der Bildhinweis im Fuß, die Chat-Adresse (E79).

---

---

## 7. Datentypen und Speicherregeln

| Datentyp (PostgreSQL) | Verwendung | Warum |
|---|---|---|
| `INTEGER GENERATED ALWAYS AS IDENTITY` | alle Primärschlüssel | Datenbank vergibt die Nummer selbst; niemand kann sie von Hand setzen |
| `INTEGER` | Fremdschlüssel, Geldbeträge in Cent, Mengen, Sortierreihenfolgen | ganze Zahlen sind exakt; bis 2.147.483.647 (≈ 21,4 Mio. € je Betrag), für den Demo-Shop ausreichend |
| `TEXT` | Namen, Beschreibungen, Postleitzahlen, Hausnummern, Versionsnummern, Statuswerte, externe Referenzen | flexibel; Prüfung über CHECK statt über Längenbegrenzung |
| `UUID` | nur `kunden.konto_id` (seit 1.1) | Kennung des Login-Kontos aus `auth.users`; Supabase vergibt sie, deshalb derselbe Typ |
| `BOOLEAN` | `sichtbar`, `verfuegbar`, `aktiv` | Ja/Nein |
| `NUMERIC(5,2)` | `mehrwertsteuersatz` | exakte Dezimalzahl (19.00), keine Rundungsfehler wie bei Gleitkommazahlen |
| `TIMESTAMPTZ` | alle Ereigniszeitpunkte (`erstellt_am`, `bestelldatum`, `zahlungsdatum`, `kuendigung_am`, `veroeffentlicht_am`) | Zeitpunkt mit Zeitzonenbezug; wird intern in UTC gespeichert und bei der Anzeige in deutscher Zeit formatiert |
| `DATE` | nur Vertragstage im Abo (`vertragsbeginn`, `aktuelle_periode_*`, `naechste_abrechnung`, `vertragsende`) | reine Kalendertage; eine Uhrzeit wäre hier irreführend |

**Speicherregeln:**

1. **Geld nur in ganzen Cent** (`INTEGER`). 29,00 € = `2900`. Nie `REAL`, `FLOAT` oder `DOUBLE PRECISION`.
2. **Version 1 nur EUR.** Jede Geldtabelle hat trotzdem eine Spalte `waehrung` (DEFAULT `'EUR'`, CHECK `= 'EUR'`). Für weitere Währungen wird später nur der CHECK erweitert.
3. **Postleitzahlen und Hausnummern als Text**, damit `01234` und `12a` erhalten bleiben.
4. **Versionsnummern als Text**, damit `1.10` und `1.1` unterscheidbar sind.
5. **IDs und Erstellungszeitpunkte werden automatisch gesetzt** (IDENTITY bzw. `DEFAULT now()`).
6. **NULL ist ein fehlender Wert**, kein Text. Gespeichert wird nie die Zeichenfolge `'NULL'`.
7. **Statuswerte** sind englische technische Werte (Kap. 14) mit CHECK-Liste; die deutsche Anzeige übernimmt die Anwendung.
8. **Länder** als ISO-Code (`DE`, `AT`, `CH`), wie in der Demo-Kasse auswählbar.

## 8. Primär- und Fremdschlüssel

### 8.1 Primärschlüssel

Jede der neun Tabellen hat genau einen Primärschlüssel: `kategorie_id`, `produkt_id`, `kunden_id`, `bestell_id`, `positions_id`, `zahlungs_id`, `produktversion_id`, `datei_id`, `abonnement_id`.

### 8.2 Fremdschlüssel

| Nr. | Tabelle.Spalte | verweist auf | Pflicht? | Löschregel | Hinweis |
|---:|---|---|---|---|---|
| F1 | `produkte.kategorie_id` | `kategorien.kategorie_id` | Pflicht | RESTRICT | Kategorie mit Produkten nicht löschbar |
| F2 | `produktversionen.produkt_id` | `produkte.produkt_id` | Pflicht | RESTRICT | |
| F3 | `produktdateien.produktversion_id` | `produktversionen.produktversion_id` | Pflicht | RESTRICT | |
| F4 | `bestellungen.kunden_id` | `kunden.kunden_id` | Pflicht | RESTRICT | Kundenlöschung löscht keine Bestellungen |
| F5 | `bestellpositionen.bestell_id` | `bestellungen.bestell_id` | Pflicht | RESTRICT | |
| F6 | `bestellpositionen.produkt_id` | `produkte.produkt_id` | Pflicht | RESTRICT | verkaufte Produkte nicht löschbar |
| F7 | `bestellpositionen.(produktversion_id, produkt_id)` | `produktversionen.(produktversion_id, produkt_id)` | optional | RESTRICT | **zusammengesetzt**: Version muss zum Produkt gehören |
| F8 | `bestellpositionen.(abonnement_id, produkt_id)` | `abonnements.(abonnement_id, produkt_id)` | optional | RESTRICT | **zusammengesetzt**: Folgeabrechnung betrifft dasselbe Produkt |
| F9 | `zahlungen.bestell_id` | `bestellungen.bestell_id` | Pflicht | RESTRICT | |
| F10 | `zahlungen.(urspruengliche_zahlungs_id, bestell_id, waehrung)` | `zahlungen.(zahlungs_id, bestell_id, waehrung)` | bedingt (bei `refund`) | RESTRICT | **Selbstreferenz, zusammengesetzt**: gleiche Bestellung, gleiche Währung |
| F11 | `abonnements.kunden_id` | `kunden.kunden_id` | Pflicht | RESTRICT | |
| F12 | `abonnements.produkt_id` | `produkte.produkt_id` | Pflicht | RESTRICT | |
| F13 | `abonnements.(urspruengliche_positions_id, produkt_id)` | `bestellpositionen.(positions_id, produkt_id)` | Pflicht | RESTRICT | **zusammengesetzt**: Abo-Produkt = Produkt der begründenden Position |
| F14 | `kunden.konto_id` | `auth.users.id` (Login-Dienst von Supabase) | optional | **SET NULL** | seit 1.1; einzige Ausnahme von RESTRICT, weil sie nur die Verbindung zum Login löst und keine Shopdaten löscht (E19) |

**Warum zusammengesetzte Fremdschlüssel?** Ein normaler Fremdschlüssel prüft nur „die Version 3 existiert“. Der zusammengesetzte prüft „die Version 3 existiert **und gehört zu Produkt 8**“. Dafür braucht die Zieltabelle eine eindeutige Kombination; deshalb gibt es die technischen Hilfsregeln `UNIQUE (produktversion_id, produkt_id)`, `UNIQUE (abonnement_id, produkt_id)`, `UNIQUE (positions_id, produkt_id)` und `UNIQUE (zahlungs_id, bestell_id, waehrung)`. Sie ändern fachlich nichts, weil der Primärschlüssel ohnehin schon eindeutig ist. Ist die optionale Spalte leer (NULL), wird der zusammengesetzte Schlüssel in PostgreSQL nicht geprüft (Standardverhalten `MATCH SIMPLE`); genau das ist hier gewollt.

**Zirkuläre Verweise:** `abonnements` verweist auf `bestellpositionen` (F13) und `bestellpositionen` verweist auf `abonnements` (F8). Das ist kein Problem, weil F8 optional ist: Die erste Position wird **ohne** `abonnement_id` angelegt, danach das Abo (Kap. 19). Bei einer späteren Umsetzung wird einer der beiden Fremdschlüssel nachträglich per `ALTER TABLE` ergänzt, weil beim Anlegen der ersten Tabelle die zweite noch nicht existiert.

## 9. Beziehungen und Kardinalitäten

| Nr. | Beziehung | Kardinalität | Leserichtung A → B | Leserichtung B → A |
|---:|---|---|---|---|
| B1 | `kategorien` – `produkte` | 1 : 0..n | Eine Kategorie enthält null bis viele Produkte. | Ein Produkt gehört zu genau einer Kategorie. |
| B2 | `produkte` – `produktversionen` | 1 : 0..n | Ein Produkt hat null bis viele Versionen (Software-Abos keine). | Eine Version gehört zu genau einem Produkt. |
| B3 | `produktversionen` – `produktdateien` | 1 : 0..n | Eine Version hat null bis viele Dateien (vor der Freigabe ggf. keine; freigegebene Download-Versionen mindestens eine). | Eine Datei gehört zu genau einer Version. |
| B4 | `kunden` – `bestellungen` | 1 : 0..n | Ein Kunde hat null bis viele Bestellungen. | Eine Bestellung gehört zu genau einem Kunden. |
| B5 | `bestellungen` – `bestellpositionen` | 1 : 1..n | Eine Bestellung hat **mindestens eine** Position. | Eine Position gehört zu genau einer Bestellung. |
| B6 | `produkte` – `bestellpositionen` | 1 : 0..n | Ein Produkt kommt in null bis vielen Positionen vor. | Eine Position verweist auf genau ein Produkt. |
| B7 | `produktversionen` – `bestellpositionen` | 0..1 : 0..n | Eine Version wurde in null bis vielen Positionen gekauft. | Eine Position verweist auf null oder eine Version (Pflicht bei Downloads). |
| B8 | `bestellungen` – `zahlungen` | 1 : 0..n | Eine Bestellung hat null bis viele Zahlungsvorgänge (0 bei kostenloser Bestellung). | Ein Zahlungsvorgang gehört zu genau einer Bestellung. |
| B9 | `zahlungen` – `zahlungen` | 0..1 : 0..n | Eine Zahlung kann null bis viele Rückerstattungen haben. | Eine Rückerstattung verweist auf genau eine ursprüngliche Zahlung; eine Zahlung (`payment`) verweist auf keine. |
| B10 | `kunden` – `abonnements` | 1 : 0..n | Ein Kunde hat null bis viele Abos. | Ein Abo gehört zu genau einem Kunden. |
| B11 | `produkte` – `abonnements` | 1 : 0..n | Ein Produkt (Tarif) hat null bis viele Abos. | Ein Abo betrifft genau ein Produkt. |
| B12 | `bestellpositionen` – `abonnements` (Ursprung) | 1 : 0..1 | Eine Position begründet höchstens ein Abo (Downloads keines). | Ein Abo wurde von genau einer Position begründet. |
| B13 | `abonnements` – `bestellpositionen` (Folgeabrechnung) | 0..1 : 0..n | Ein Abo hat null bis viele Folgeabrechnungs-Positionen. | Eine Position gehört zu null oder einem Abo als Folgeabrechnung. |
| B14 | `auth.users` – `kunden` (seit 1.1) | 0..1 : 0..1 | Ein Login-Konto gehört zu höchstens einem Kunden. | Ein Kunde hat null oder ein Login-Konto (Gast: keines). |
| – | `bestellungen` – `produkte` | n : m | Eine Bestellung enthält viele Produkte. | Ein Produkt steckt in vielen Bestellungen. → **aufgelöst über `bestellpositionen`** (B5 + B6). |

**Konsistenzprüfung der vorgegebenen Beziehungen:** Alle 13 Beziehungen aus dem Briefing sind übernommen. Präzisiert wurden: B1–B3 und B6 sind auf der „vielen“-Seite **null** bis viele (eine neue Kategorie, ein neues Produkt, eine Entwurfsversion haben noch keine Kinder); B5 ist **eins** bis viele, weil jede Bestellung mindestens eine Position hat.

## 10. Vollständiges Mermaid-ER-Diagramm

Mermaid kennt nur einfache Typnamen. Im Diagramm stehen daher Kurzformen (`int`, `text`, `boolean`, `numeric`, `timestamptz`, `date`); die exakten PostgreSQL-Typen stehen in Kap. 6. Zusammengesetzte Fremdschlüssel und bedingte Regeln kann Mermaid nicht darstellen; sie sind in Kap. 8 und 13 beschrieben. `auth.users` (seit 1.1) gehört dem Login-Dienst von Supabase, nicht dem Shop; das Diagramm zeigt davon nur die zwei Spalten, die für die Verbindung wichtig sind. In Supabase umgesetzt sind `kategorien`, `produkte`, `kunden`, `bestellungen` und `bestellpositionen` (E15).

```mermaid
erDiagram
    kategorien ||--o{ produkte : "enthaelt"
    produkte ||--o{ produktversionen : "hat Versionen"
    produktversionen ||--o{ produktdateien : "besteht aus"
    kunden ||--o{ bestellungen : "gibt auf"
    bestellungen ||--|{ bestellpositionen : "enthaelt"
    produkte ||--o{ bestellpositionen : "wird gekauft in"
    produktversionen |o--o{ bestellpositionen : "gekaufte Version"
    bestellungen ||--o{ zahlungen : "wird bezahlt durch"
    zahlungen |o--o{ zahlungen : "wird erstattet durch"
    kunden ||--o{ abonnements : "schliesst ab"
    produkte ||--o{ abonnements : "wird abonniert als"
    bestellpositionen ||--o| abonnements : "begruendet"
    abonnements |o--o{ bestellpositionen : "Folgeabrechnung"
    auth_users["auth.users"]
    auth_users |o--o| kunden : "Login-Konto von"
    %% seit 1.3: ereignisse steht bewusst ohne Beziehung (E27)
    %% seit 1.6: chat_protokoll steht ebenfalls bewusst ohne Beziehung (E36)
    %% seit 1.9: kontaktanfragen steht ebenfalls bewusst ohne Beziehung (E51)
    %% seit 1.10: banner steht ebenfalls bewusst ohne Beziehung (E57)
    %% seit 1.12: faq_eintraege steht ebenfalls bewusst ohne Beziehung (E69)
    %% seit 1.13: einstellungen steht ebenfalls bewusst ohne Beziehung (E75)

    kategorien {
        int kategorie_id PK "automatisch"
        text name "Pflicht"
        text beschreibung "optional"
        text kategoriebild "optional"
        text slug UK "Pflicht, eindeutig"
        int sortierreihenfolge "Default 0"
        boolean sichtbar "Default false"
        timestamptz erstellt_am "Default now"
    }

    produkte {
        int produkt_id PK "automatisch"
        text name "Pflicht"
        text beschreibung "optional"
        int preis_cent "netto, mind. 0"
        text waehrung "Default EUR"
        int kategorie_id FK "Pflicht"
        text produktart "download oder software"
        text abrechnungsart "one_time oder subscription"
        text abrechnungsintervall "NULL bei one_time"
        boolean verfuegbar "Default false"
        text produktbild "optional"
        timestamptz erstellt_am "Default now"
        int sortierung "Default 100, 0 bis 9999"
        boolean ist_neu "Default false"
        boolean ist_bestseller "Default false"
    }

    kunden {
        int kunden_id PK "automatisch"
        text vorname "optional, max. 100"
        text nachname "optional, max. 100"
        text email "Pflicht"
        text firma "Pflicht bei business"
        text strasse "optional"
        text hausnummer "optional"
        text postleitzahl "optional"
        text ort "optional"
        text land "ISO-Code, optional"
        timestamptz erstellt_am "Default now"
        text kundentyp "private oder business"
        uuid konto_id FK, UK "Login-Konto, optional"
        text rolle "customer oder admin"
    }

    auth_users {
        uuid id PK "Supabase Login-Dienst"
        text email "Login"
    }

    ereignisse {
        bigint ereignis_id PK "automatisch"
        timestamptz erstellt_am "Default now"
        text ereignis "sieben erlaubte Namen"
        uuid sitzung "zufaellig, nach Ja"
        text pfad "nur Pfad"
        text produkt "bedingt"
        int menge "bedingt"
        int einmalig_cent "bedingt"
        int monatlich_cent "bedingt"
        int artikel_anzahl "bedingt"
        jsonb artikel "nur purchase"
    }

    chat_protokoll {
        bigint chat_id PK "automatisch"
        timestamptz erstellt_am "Default now"
        uuid gespraech_id "zufaellig, nach Verstanden"
        text status "sechs erlaubte Werte"
        text frage "nur bei ok, bereinigt"
        text antwort "nur bei ok"
        int tokens_ein "nur bei ok"
        int tokens_aus "nur bei ok"
        int kosten_mikro_usd "nur bei ok"
        int antwortzeit_ms "Pflicht"
        text modell "nur bei ok, seit 1.8"
        text anweisung_version "nur bei ok, seit 1.8"
        text seite "nur bei ok, Dateipfad"
        text geraet "nur bei ok, handy oder computer"
        int tokens_cache_lesen "nur bei ok, seit 1.8"
        int tokens_cache_schreiben "nur bei ok, seit 1.8"
    }

    kontaktanfragen {
        bigint anfrage_id PK "automatisch"
        timestamptz erstellt_am "Default now"
        uuid gespraech_id "zufaellig, nur zum Zaehlen"
        text name "Pflicht, 2 bis 80"
        text email "Pflicht, einfaches Format"
        text anliegen "Pflicht, 10 bis 1000"
        text bestellnummer "optional, nicht geprueft"
        text status "neu oder erledigt"
        timestamptz erledigt_am "nur bei erledigt"
    }

    banner {
        int banner_id PK "automatisch"
        text text "Pflicht, 5 bis 120"
        text link_text "optional, 2 bis 40"
        text link_ziel "optional, relativ oder https"
        text design "ink, oxblood oder blush"
        int prioritaet "0 bis 100"
        timestamptz start_am "Default now"
        timestamptz ende_am "optional, nach Start"
        boolean aktiv "Default false"
        timestamptz erstellt_am "Default now"
        timestamptz geaendert_am "Trigger"
    }

    faq_eintraege {
        int faq_id PK "automatisch"
        text seite "startseite oder software"
        text frage "Pflicht, 5 bis 200"
        text antwort "Pflicht, 5 bis 1000"
        text link_text "optional, 2 bis 40"
        text link_ziel "optional, relativ oder https"
        int sortierung "0 bis 9999, Default 100"
        boolean sichtbar "Default false"
        timestamptz erstellt_am "Default now"
        timestamptz geaendert_am "Trigger"
    }

    einstellungen {
        text schluessel PK "demo_hinweis, kontakt_email, fuss_zusatz"
        text wert "Regel je Schluessel"
        timestamptz geaendert_am "Trigger"
    }

    bestellungen {
        int bestell_id PK "automatisch"
        text bestellnummer UK "Pflicht, eindeutig"
        int kunden_id FK "Pflicht"
        timestamptz bestelldatum "Default now"
        text bestellstatus "Default created"
        int nettobetrag_cent "Summe Positionen"
        int steuerbetrag_cent "Summe Positionen"
        int bruttobetrag_cent "netto plus Steuer"
        text waehrung "Default EUR"
        text rechnung_vorname "Snapshot"
        text rechnung_nachname "Snapshot"
        text rechnung_firma "Snapshot, optional"
        text rechnung_strasse "Snapshot"
        text rechnung_hausnummer "Snapshot"
        text rechnung_postleitzahl "Snapshot"
        text rechnung_ort "Snapshot"
        text rechnung_land "Snapshot"
    }

    bestellpositionen {
        int positions_id PK "automatisch"
        int bestell_id FK "Pflicht"
        int produkt_id FK "Pflicht"
        int produktversion_id FK "Pflicht bei Download"
        int abonnement_id FK "nur Folgeabrechnung"
        text historischer_produktname "Snapshot"
        int menge "mind. 1"
        int netto_einzelpreis_cent "Snapshot"
        int brutto_einzelpreis_cent "nur Anzeige"
        numeric mehrwertsteuersatz "Snapshot"
        int steuerbetrag_cent "je Position gerundet"
        int gesamtpreis_cent "brutto, massgeblich"
        text historische_abrechnungsart "Snapshot"
        text historisches_abrechnungsintervall "Snapshot"
    }

    zahlungen {
        int zahlungs_id PK "automatisch"
        int bestell_id FK "Pflicht"
        int zahlungsbetrag_cent "immer positiv"
        text waehrung "Default EUR"
        text zahlungsart "paypal card bank_transfer sepa_debit"
        text zahlungsstatus "Default pending"
        timestamptz erstellt_am "Default now"
        timestamptz zahlungsdatum "nur bei succeeded"
        text transaktions_id UK "mit Anbieter eindeutig"
        text zahlungsanbieter "optional"
        text vorgangsart "payment oder refund"
        int urspruengliche_zahlungs_id FK "Pflicht bei refund"
        text fehlergrund "nur bei failed"
    }

    produktversionen {
        int produktversion_id PK "automatisch"
        int produkt_id FK "Pflicht"
        text versionsnummer "eindeutig je Produkt"
        text aenderungsbeschreibung "optional"
        timestamptz erstellt_am "Default now"
        timestamptz veroeffentlicht_am "optional"
        boolean aktiv "Default false, max. eine je Produkt"
    }

    produktdateien {
        int datei_id PK "automatisch"
        int produktversion_id FK "Pflicht"
        text dateiname "eindeutig je Version"
        text dateiformat "pdf docx xlsx zip png jpg svg"
        text dateipfad UK "interne Referenz"
        timestamptz erstellt_am "Default now"
        boolean aktiv "Default false"
    }

    abonnements {
        int abonnement_id PK "automatisch"
        int kunden_id FK "Pflicht"
        int produkt_id FK "Pflicht"
        int urspruengliche_positions_id FK, UK "Pflicht, eindeutig"
        int vereinbarter_preis_cent "netto, Vertrag"
        text waehrung "Default EUR"
        text abrechnungsintervall "Pflicht"
        text abonnementstatus "Default pending"
        date vertragsbeginn "Pflicht"
        date aktuelle_periode_beginn "bedingt"
        date aktuelle_periode_ende "bedingt"
        date naechste_abrechnung "bedingt"
        timestamptz kuendigung_am "Pflicht bei cancelled"
        date vertragsende "bedingt"
        timestamptz erstellt_am "Default now"
    }
```

**Prüfung der Mermaid-Syntax (Stand 1.0):** manuell geprüft und am 01.12.2026 im Browser mit Mermaid 11.4.1 **fehlerfrei gerendert** (9 Tabellen, 13 Beziehungslinien mit Krähenfüßen; Details im Änderungsprotokoll, Kap. 21). Die gerenderte Fassung zeigt die Onboarding-Seite `dokumentation/datenmodell/index.html`. Die Darstellung in der GitHub-Ansicht wurde nicht eigens geprüft. **Version 1.1** (zusätzlich `auth.users`, 14 Beziehungslinien): Prüfung siehe Änderungsprotokoll, Kap. 21. **Version 1.3** (zusätzlich `ereignisse` als einzelner Kasten ohne Linie, 11 Tabellenkästen, 14 Beziehungslinien): am 04.12.2026 im Browser mit Mermaid 11.4.1 **fehlerfrei gerendert**, siehe Änderungsprotokoll, Kap. 21.

## 11. Legende zur Krähenfuß-Notation

| Symbol (Mermaid) | Zeichen am Linienende | Bedeutung |
|---|---|---|
| `\|\|` | zwei senkrechte Striche | **genau eins** (1) |
| `\|o` bzw. `o\|` | Kreis und Strich | **null oder eins** (0..1) |
| `o{` bzw. `}o` | Kreis und Krähenfuß | **null bis viele** (0..n) |
| `\|{` bzw. `}\|` | Strich und Krähenfuß | **eins bis viele** (1..n) |
| `--` | durchgezogene Linie | Beziehung (in Mermaid „identifizierend“; hier einheitlich verwendet) |
| **PK** | Primary Key | Primärschlüssel: identifiziert jede Zeile eindeutig |
| **FK** | Foreign Key | Fremdschlüssel: verweist auf den Primärschlüssel einer anderen (oder derselben) Tabelle |
| **UK** | Unique Key | eindeutiger Schlüssel: Wert (oder Kombination) darf nur einmal vorkommen |

**Lesebeispiel:** `kategorien ||--o{ produkte` – von links: „Eine Kategorie hat null bis viele Produkte“; von rechts: „Ein Produkt hat genau eine Kategorie“. Das Symbol steht immer an der Seite der Tabelle, deren Anzahl es beschreibt.

---

## 12. Normalisierung und Architekturentscheidungen

### 12.1 Die vier Normalisierungsregeln

| Regel | Umsetzung im Modell |
|---|---|
| **1. Atomare Werte** | Straße und Hausnummer getrennt; Name in Vor- und Nachname; Preis und Währung getrennt; keine Listen in einer Spalte (Dateien stehen je Zeile in `produktdateien`, nicht als Liste im Produkt). |
| **2. Redundanz vermeiden** | Kategoriename nur in `kategorien`; aktuelle Anschrift nur in `kunden`; Netto-Positionsbetrag wird nicht gespeichert, weil er exakt aus Menge × Einzelpreis folgt. |
| **3. Zugehörigkeit** | Dateiformat gehört zur Datei, nicht zum Produkt; Vertragspreis gehört zum Abo, nicht zum Produkt; Zahlungsstatus gehört zur Zahlung, nicht zur Bestellung. |
| **4. Anomalien vermeiden** | Löschanomalie: RESTRICT verhindert, dass mit einem Produkt ganze Kaufhistorien verschwinden. Änderungsanomalie: Snapshots verhindern, dass eine Preisänderung alte Rechnungen verändert. Einfügeanomalie: Kategorien und Produkte können ohne Bestellungen angelegt werden. |

### 12.2 Warum historische Angaben keine unnötigen Wiederholungen sind

Auf den ersten Blick stehen Name, Preis und Anschrift doppelt im Modell (z. B. `produkte.name` und `bestellpositionen.historischer_produktname`). Das ist **keine** Redundanz im Sinne der Normalisierung, denn die beiden Spalten beschreiben **unterschiedliche Tatsachen**:

- `produkte.name` = „Wie heißt das Produkt **heute**?“ (darf sich ändern)
- `historischer_produktname` = „Wie hieß das Produkt **am 02.11.2026, als Anna es kaufte**?“ (darf sich nie ändern)

Redundanz bedeutet, dieselbe Tatsache mehrfach zu speichern, sodass Widersprüche entstehen können. Hier können keine Widersprüche entstehen, weil die historische Angabe absichtlich eingefroren ist. Ohne sie würde jede Preis- oder Namensänderung rückwirkend alle alten Bestellungen, Rechnungen und Rückerstattungsgrenzen verfälschen.

Bewusste Momentaufnahmen in diesem Modell:

| Momentaufnahme | Gespeichert in | Schützt vor |
|---|---|---|
| Rechnungsempfänger und -anschrift | `bestellungen.rechnung_*` | Umzug oder Namensänderung des Kunden verändert alte Rechnungen |
| Produktname | `bestellpositionen.historischer_produktname` | Umbenennung des Produkts |
| Kaufpreis netto und brutto | `bestellpositionen.netto_einzelpreis_cent`, `brutto_einzelpreis_cent` | Preisänderung |
| Mehrwertsteuersatz | `bestellpositionen.mehrwertsteuersatz` | Änderung des Steuersatzes |
| Abrechnungsbedingungen | `bestellpositionen.historische_abrechnungsart`, `historisches_abrechnungsintervall` | Umstellung eines Produkts (z. B. monatlich → jährlich) |
| Gekaufte Produktversion | `bestellpositionen.produktversion_id` | neue Version ersetzt das, was gekauft wurde |
| Endgültige Geldbeträge | `bestellungen.*_cent`, `bestellpositionen.steuerbetrag_cent`, `gesamtpreis_cent` | spätere Neuberechnung mit anderer Rundung |
| Vertragspreis und -intervall | `abonnements.vereinbarter_preis_cent`, `abrechnungsintervall` | Preisänderung des allgemeinen Angebots |

### 12.3 Architekturentscheidungen (getroffen)

| Nr. | Entscheidung | Begründung |
|---|---|---|
| E1 | Neun Tabellen und 105 Spalten **genau wie im Briefing**; keine zusätzlichen Spalten | Umfang klein halten; fehlende Angaben (z. B. Rechnungsnummer) als offene Fragen statt stiller Erweiterung. **Seit 1.1 erweitert:** zwei neue Spalten in `kunden` für Login und Rolle (E16, E17), insgesamt 107 Spalten |
| E2 | `produkte.preis_cent` ist der **Netto**-Listenpreis | Netto ist laut Briefing die Berechnungsgrundlage; der Brutto-Anzeigepreis der Website (z. B. 29 €) ergibt sich daraus (Kap. 15) |
| E3 | Jeder Tarif von EquiBill Manage ist ein **eigenes Produkt** (Basic, Professional, Business) | ohne eigene Varianten-Tabelle; Name wie im Warenkorb der Website („EquiBill Manage – Basic“) |
| E4 | Kategorien und Slugs nach dem verbindlichen Sortiment: Software (`software`), Business Tools (`tools`), Marketing & Design (`design`) | identisch mit dem heutigen Shop-Filter `shop.html?kategorie=…` |
| E5 | Zusammengesetzte Fremdschlüssel für „Version gehört zum Produkt“, „Abo-Produkt = Positionsprodukt“, „Folgeabrechnung = Abo-Produkt“, „Rückerstattung = gleiche Bestellung und Währung“ | Regeln, die sonst Trigger bräuchten, sichert die Datenbank so direkt ab |
| E6 | Jede **Folgeabrechnung** eines Abos ist eine **eigene Bestellung** mit einer Position (`abonnement_id` gesetzt) | `bestellpositionen` braucht immer eine Bestellung; so hat jede Abrechnung eigene Beträge, Rechnungsanschrift und Zahlungen |
| E7 | Die **begründende** Position eines Abos behält `abonnement_id = NULL`; die Verbindung läuft über `abonnements.urspruengliche_positions_id` | geschriebene Positionen werden nie nachträglich geändert; alle Positionen eines Abos = Ursprungsposition + Positionen mit `abonnement_id` |
| E8 | `kunden.email` ist **nicht** eindeutig | ohne Login kann niemand nachweisen, dass ihm eine E-Mail-Adresse gehört; sonst könnte eine fremde Bestellung einen bestehenden Kundendatensatz (und dessen Adresse) übernehmen. Zusammenführen ist eine Frage für Login/Registrierung (Kap. 20) |
| E9 | In `kunden` sind nur Vorname, Nachname, E-Mail und Kundentyp Pflicht; die Anschrift ist optional | die Pflicht-Anschrift steht als Snapshot in der Bestellung; so lässt sich die aktuelle Anschrift später datenschutzgerecht leeren, ohne Bestellungen zu verändern |
| E10 | Rückerstattungen = neue Zeilen in `zahlungen` mit positivem Betrag und `vorgangsart = 'refund'` | ursprüngliche Zahlung bleibt unverändert; vereinnahmter Betrag = Zahlungen − Erstattungen |
| E11 | `zahlungsdatum` ist **genau dann** gefüllt, wenn `zahlungsstatus = 'succeeded'` | Briefing: „darf fehlen“ bei Fehlschlag; präzisiert zu einer eindeutigen Regel, damit kein „Erfolgsdatum“ an einem fehlgeschlagenen Versuch hängt |
| E12 | `bestellstatus` kennt keinen Wert „erstattet“ | Erstattungsstand ergibt sich aus `zahlungen`; eine Stornierung wird über `cancelled` dokumentiert |
| E13 | Abo-Zeiträume als `DATE`, Periodenende **einschließlich** | Verträge laufen über Kalendertage; „bis 04.12.“ ist für Menschen verständlicher als ein exklusives Ende |
| E14 | Länder als ISO-Code | eindeutig, sprachunabhängig, für spätere Steuerregeln nötig |
| E15 | **In Supabase entstehen zunächst nur 5 Tabellen:** `kategorien`, `produkte`, `kunden`, `bestellungen`, `bestellpositionen` (Tag 48). `zahlungen`, `produktversionen`, `produktdateien` und `abonnements` bleiben **geplant**. In `bestellpositionen` bleiben die Spalten `produktversion_id` und `abonnement_id` (leer); ihre Fremdschlüssel F7 und F8 sowie die Regel T3 kommen erst mit den zugehörigen Tabellen | Die Aufgabe braucht nur Produkte, Konten und Bestellungen. Jede weitere Tabelle bräuchte Rechte und Zugriffsregeln, die heute niemand nutzt („Vision groß, erste Umsetzung klein“). Die Spalten bleiben, damit später nichts umgebaut werden muss |
| E16 | `kunden` erhält eine eigene Verbindungsspalte `konto_id` zum Login-Konto; `kunden_id` bleibt unverändert | Kunden ohne Login (Gastbestellung, Bonus Tag 48) bleiben möglich, wie in E8 vorgesehen. Der Kursweg (Kundennummer = Login-UUID) hätte jeden Kunden an ein Konto gebunden und den Primärschlüssel geändert. Name `konto_id` statt des bei Supabase üblichen `user_id`, damit alle Spaltennamen einheitlich deutsch sind (`kunden_id`, `bestell_id` …); die Werte bleiben englische technische Werte (Kap. 7, Regel 7) |
| E17 | Die Rolle steht in `kunden.rolle` (`customer` oder `admin`, Standard `customer`). `admin` wird nur von der Betreiberin im SQL Editor vergeben; über die Website darf niemand die Rolle setzen oder ändern, auch nicht beim Registrieren | Angaben aus dem Registrierungsformular (Registrierungsangaben) kann jeder selbst setzen; eine Rolle dort könnte sich jeder selbst geben. Englische technische Werte wie bei allen Statuswerten (Kap. 7, Regel 7) |
| E18 | `kunden.vorname` und `nachname` sind **optional**; fehlt der Name bei der Registrierung, bleibt das Feld leer und wird in „Mein Konto“ nachgetragen. Der Trigger beim Registrieren entfernt Leerraum am Rand (Leerzeichen, Tabulatoren, Zeilenumbrüche), behandelt reinen Leerraum als leer und kürzt auf 100 Zeichen | Scheitert der Trigger, scheitert die ganze Registrierung. Die Schnittstelle lässt sich auch ohne Formular aufrufen, ein fehlender Name ist also möglich. Pflicht bleibt der Name im Snapshot der Bestellung (`rechnung_*`, E9). Kein Platzhalter wie „Unbekannt“, weil das ein erfundener Wert wäre |
| E19 | Löschregel von `kunden.konto_id` ist **SET NULL**: Wird ein Login-Konto gelöscht, bleibt der Kunde mit seinen Bestellungen erhalten, nur die Verbindung wird leer | Testkonten lassen sich löschen, die Kaufhistorie bleibt. RESTRICT würde das Löschen von Konten verhindern, CASCADE würde an den Bestellungen (RESTRICT) scheitern und widerspricht der Regel „kein unkontrolliertes CASCADE“. Ersetzt kein Löschkonzept (O2) |
| E20 | **Die Datenbank rechnet Brutto aus:** Sicht (View) `shop_produkte` mit `netto_cent`, `mwst_satz` (19,00), `steuer_cent`, `brutto_cent`; gespeichert bleibt nur der Nettopreis (`produkte.preis_cent`, E2). Die Sicht läuft mit den Rechten der fragenden Person (`security_invoker = true`) | Die Steuerregel steht an **einer** Stelle (Datenbank) statt in jeder Seite; Website und Verwaltung zeigen nur an. Eine Sicht speichert nichts doppelt (Normalisierungsregel 2), die Tabelle `produkte` bleibt unverändert. Ohne `security_invoker` würde die Sicht mit den Rechten ihres Besitzers laufen und die Zugriffsregeln umgehen. 19 % fest in der Sicht, weil `produkte` keinen Steuersatz hat; Sonderfälle bleiben offen (O4, O5) |
| E21 | **Bestellungen entstehen nur über die Datenbankfunktion `bestellung_anlegen`** (Bonus Tag 48). Besucher und Angemeldete dürfen nur die Funktion aufrufen, nicht selbst in `kunden`, `bestellungen` oder `bestellpositionen` schreiben. Der Browser schickt nur Produktnamen, Mengen und Rechnungsangaben; Preise, Steuer und Summen ermittelt die Funktion selbst aus der Sicht `shop_produkte` | Mit Schreibrechten auf die Tabellen könnte jeder Besucher eigene Preise und Summen eintragen. Die Funktion setzt T1, T2 und T16 in einer Transaktion durch. Grundsatz aus E20: Die Datenbank rechnet, die Website zeigt an |
| E22 | Die **Bestellnummer** vergibt die Datenbank aus einer eigenen Zahlenfolge (`bestellnummer_folge`): `EB-<Jahr>-<sechsstellig>`, z. B. `EB-2026-000001`. Lücken sind möglich (z. B. nach einer abgelehnten Bestellung) | Die Bestellnummer ist keine Rechnungsnummer (O3), Lücken sind also unschädlich. Eigene Folge statt `bestell_id`, weil die Nummer schon beim Anlegen feststehen muss |
| E23 | **Angemeldete** bestellen über ihre **eigene** Kundenzeile (`konto_id = auth.uid()`); **Gäste** bekommen je Bestellung eine **neue** Zeile ohne `konto_id` mit Name, E-Mail und Anschrift aus dem Formular. Die Rechnungsangaben stehen immer als Momentaufnahme in der Bestellung; die Anschrift in „Mein Konto“ bleibt unverändert | Die Regel „Eigene Bestellungen lesen“ greift sofort, und Konten tauchen nicht mehrfach in `kunden` auf. Gäste werden nicht über die E-Mail zusammengeführt (E8) |
| E24 | **Mengenbremse und Grenzen:** höchstens **3** Bestellungen je E-Mail-Adresse und höchstens **20** insgesamt in den letzten 60 Minuten; 1 bis 20 Positionen, Menge 1 bis 99, jedes Produkt höchstens einmal je Bestellung, nur verfügbare Produkte, Feldlängen wie in 6.3 und 6.4, Land `DE`, `AT` oder `CH`, PLZ 5 Ziffern (DE) bzw. 4 (AT, CH) | Die Funktion ist für jeden aufrufbar; die Grenzen schützen den kostenlosen Tarif vor einer Flut. Kein vollständiger Schutz (kein CAPTCHA, keine Sperre je Absender), für eine Demo mit erfundenen Daten angemessen. Werte „streng“ nach Entscheidung der Teilnehmerin |
| E25 | Die **Zahlungsart** der Demo-Kasse wird **nicht** gespeichert; jede Bestellung bleibt `created` | `zahlungen` ist nur geplant (E15); keine Zahlungsintegration (O9) |
| E26 | **Statistik als Eigenbau in der eigenen Datenbank** (Tag 50): eine Tabelle `ereignisse` mit genau sechs Ereignisnamen wie bei Google Analytics (`page_view`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `purchase`) | Kursentscheidung (Präsentation Tag 49, Folien 17–18): Daten bleiben in Frankfurt, keine Weitergabe an Dritte, keine Kosten. Standardnamen halten einen späteren Werkzeugwechsel offen |
| E27 | `ereignisse` hat **keine Fremdschlüssel** und keine Spalte, die auf eine Person oder Bestellung verweist; Produkte stehen als **Name** (Text) darin | Eine Verbindung zu `kunden` oder `bestellungen` würde aus der Statistik ein Nutzerprofil machen (Entscheidung C, keine Bestellnummer). Ein Fremdschlüssel auf `produkte` würde mit RESTRICT das Ändern des Sortiments an Statistikdaten binden; außerdem zählt `software.html` als „EquiBill Manage“, das als Produkt nur in drei Tarifen existiert (E3) |
| E28 | **Sitzung statt Besucher:** zufällige UUID im `sessionStorage`, erst nach dem Ja; neue Nummer nach 30 Minuten ohne Aktivität oder beim Schließen des Tabs. Kein Wiedererkennen über Besuche hinweg | Alle Pflicht-Kennzahlen rechnen je Sitzung (Folie 11). Eine dauerhafte Besucherkennung bräuchte mehr Speicher auf dem Gerät und wäre für keine Frage nötig |
| E29 | **Eintragen darf jeder, lesen und löschen nur der Admin.** Besucher und Angemeldete dürfen nur die Spalten `ereignis` bis `artikel` eintragen (Spaltenrecht), **nicht** `ereignis_id` und `erstellt_am`; kein Lesen, Ändern oder Löschen. Die Auswertung liefert die Funktion `statistik_auswerten(tage)`, die selbst `ist_admin()` prüft und nur fertige Zahlen zurückgibt | Aufgabe Tag 50: „eintragen darf jeder, lesen und löschen nur der Admin“, „die Zahlen rechnet die Datenbank aus“. Ohne Recht auf `erstellt_am` kann niemand Ereignisse in die Vergangenheit datieren |
| E30 | **Löschen nach 30 Tagen** per täglichem Auftrag in der Datenbank (Erweiterung `pg_cron`); Ausnahme von der Regel „keine Löschbefehle“ (22.8), gilt **nur** für `ereignisse` | Speicherdauer laut Aufgabe und Folie 27. Ereignisse sind keine Kaufdaten; die Bestellungen selbst bleiben unverändert in `bestellungen` |
| E31 | Nur der **Pfad** der Seite wird gespeichert, geprüft per Muster (nur Buchstaben, Ziffern, `.`, `_`, `-`, `/`). Wird die Website per Doppelklick geöffnet (`file://`), sendet sie nichts | Suchparameter und Anker könnten Eingaben enthalten; ein `file://`-Pfad enthielte den Benutzernamen des Rechners |
| E32 | **Der Admin wird nicht gezählt**, indem der Browser nichts sendet, solange ein Admin angemeldet ist; Testdaten werden vor dem Start gelöscht | Die Datenbank kann den Admin nicht erkennen, weil bewusst keine Konto-ID mitgeht (E27) |
| E34 | **Bonus (1.4): `begin_checkout` („Kasse begonnen“)** als siebtes Ereignis, ausgelöst beim Klick auf „Demo-Bestellung absenden“ mit vollem Warenkorb; Felder wie `view_cart` (Anzahl, Summe einmalig, Summe monatlich), keine Formulareingaben. Auswertung: Kennzahlen K12 „Kasse begonnen“ (Sitzungen mit `begin_checkout` ÷ alle Sitzungen) und K13 „Abbruch in der Kasse“ (Sitzungen mit `begin_checkout` ohne `purchase` ÷ Sitzungen mit `begin_checkout`), Trichterstufe zwischen „Warenkorb angesehen“ und „Demo-Bestellung“ | Aufgabe Tag 50, Bonus (Entscheidung F im Plan). Standardname von Google Analytics; beantwortet, ob Besucher vor oder in der Kasse aussteigen. Nur erweiternd: Prüfregeln lassen einen Namen mehr zu, keine Daten werden geändert |
| E35 | **(1.5): Kennzahl K9 „Ansicht → Warenkorb“ je Sitzung:** Sitzungen mit `view_item` und `add_to_cart` ÷ Sitzungen mit `view_item`; je Produkt Sitzungen, in denen das Produkt angesehen und hineingelegt wurde ÷ Sitzungen, in denen es angesehen wurde (Tarife unter „EquiBill Manage“). Vorher Anzahl `add_to_cart` ÷ Anzahl `view_item` | Die alte Formel zählte „+“ im Warenkorb, mehrere Tarife nach einer Ansicht und Doppelklicks mit und konnte über 100 % liegen. Je Sitzung wie alle anderen Quoten (CLAUDE.md Kap. 20, „Anteil wovon?“), nie über 100 %. Nur die Auswertung ändert sich, keine Tabelle und keine Daten (`implementierungsplan.md`, Entscheidung G) |
| E33 | **Mengenbremse:** höchstens **300** Ereignisse pro Minute, alle Besucher zusammen (Trigger vor dem Eintragen); darüber Ablehnung `EB_GRENZE` | Schutz des kostenlosen Tarifs vor einer Flut (Entscheidung der Teilnehmerin, 04.12.2026). Ohne Kennung lässt sich nicht je Absender bremsen; wer die Grenze absichtlich ausschöpft, stoppt kurz die Statistik, nicht den Shop |
| E36 | **Chat-Protokoll als eigenständige Tabelle `chat_protokoll`** (Tag 53, 1.6), ohne Fremdschlüssel und ohne Spalte, die auf eine Person, ein Konto oder eine Bestellung verweist | Datensparsamkeit; gleiche Linie wie E27. Das Protokoll dient Kosten- und Fehlerkontrolle der Chat-Funktion, nicht der Wiedererkennung von Besuchern |
| E37 | **Eine Zeile je Antwort** der Funktion `chat`, auch bei abgelehnten Anfragen und Fehlern (dann ohne Texte). Inhalt: Gesprächs-ID, Status, Frage und Antwort, Tokens, Kosten, Antwortzeit | Vorgabe der Aufgabe Tag 53 („Protokoll je Antwort“); abgelehnte Anfragen müssen sichtbar sein, damit Missbrauch und die Mengenbremse (E43) erkennbar werden |
| E38 | **Personenbezogene Angaben werden ersetzt, bevor etwas gespeichert oder an Claude gesendet wird:** E-Mail-Adressen (`[E-Mail entfernt]`), Telefonnummern und andere lange Ziffernfolgen wie Kartennummern oder IBAN (`[Nummer entfernt]`). Das macht die Funktion `chat` im Code. **Sicherheitsnetz in der Datenbank (fail-closed):** Eine Prüfregel der Tabelle lehnt eine Frage ab, die ein `@` oder eine Ziffernfolge mit 9 oder mehr Ziffern (auch mit einzelnen Trennzeichen) enthält; die Funktion schreibt dann stattdessen eine Zeile mit Status `intern_fehler` ohne Text. Die Funktion ersetzt deshalb auch jedes übrig gebliebene `@`. Die Antwort darf ein `@` enthalten (Kontaktadresse). **Grenze:** Namen und Anschriften lassen sich nicht zuverlässig erkennen; dagegen helfen nur der Hinweis im Chatfenster („keine persönlichen Daten eingeben“) und die Längengrenze von 500 Zeichen | Vorgabe der Aufgabe (E-Mail und Telefon ersetzt). Ehrlich: Restrisiko bleibt (auch Nummern mit mehreren Leerzeichen oder in Worten ausgeschrieben fängt die Prüfregel nicht), deshalb 30 Tage Löschfrist und kein Lesezugriff über die Website |
| E39 | **Schreiben nur durch die Funktion `chat`** (Rolle `service_role`), **Lesen nur im Dashboard.** `anon` und `authenticated` bekommen **kein** Recht auf die Tabelle (`revoke all`), Row Level Security ist an, es gibt **keine** Zugriffsregel; auch der Admin liest nicht über die Website, `admin.html` zeigt das Protokoll nicht | Vorgabe der Aufgabe („nur im Dashboard lesbar“). Zwei Schlösser (Kap. 22.4): ohne Recht und ohne Regel kommt die Website nicht heran, selbst wenn jemand den Publishable Key kennt |
| E40 | **Löschen nach 30 Tagen:** täglicher Auftrag (`pg_cron`) löscht **ganze Zeilen** älter als 30 Tage; zweite Ausnahme von der Regel „keine Löschbefehle“ (22.8), gilt **nur** für `chat_protokoll` | Vorgabe der Aufgabe (Texte nach 30 Tagen gelöscht). Ganze Zeilen statt nur Texte: einfacher, und die Kosten bleiben über die Anbieter-Abrechnung von Anthropic nachvollziehbar |
| E41 | **Kosten in Millionstel US-Dollar** (`INTEGER`) statt in Cent: Ausnahme zu Speicherregel 1 (Kap. 7), weil eine Antwort nur Bruchteile eines Cents kostet. Die Preise je Million Tokens stehen an **einer** Stelle in der Funktion und werden **vor dem Bauen gegen die aktuelle Preisliste von Anthropic geprüft**, nicht aus dem Gedächtnis übernommen. Die Zahl ist eine Schätzung, maßgeblich ist die Abrechnung im Anthropic-Konto | Genauigkeit ohne Gleitkommazahlen; `INTEGER` reicht bis 2.147 $ je Zeile |
| E42 | **Gesprächs-ID:** zufällig (`crypto.randomUUID`), im Browser nur im `sessionStorage` und erst, nachdem jemand im Chat „Verstanden“ gewählt hat; sie gilt bis zum Schließen des Tabs. Keine Verbindung zu einem Konto, kein Wiedererkennen über Besuche hinweg. Die Funktion prüft nur das Format (UUID) | Gleiche Linie wie E28 (Sitzungsnummer der Statistik) |
| E43 | **Mengenbremse in der Funktion** (Vorschlag, bis zur Bestätigung durch die Teilnehmerin): höchstens **10 Fragen je Gespräch in 10 Minuten** höchstens **60 Anfragen pro Minute**, **300 pro Stunde** und **1.500 pro Tag insgesamt** (Stunde und Tag seit 10.12.2026, nach der OWASP-Prüfung LLM06), gezählt aus `chat_protokoll`; darüber Antwort mit Status `zu_viele_anfragen` ohne Aufruf von Claude. Dazu im Anthropic-Konto ein kleines Ausgabenlimit | Die Aufgabe schaltet die JWT-Prüfung der Funktion aus (Besucher haben keinen Zugangsschein); die Funktion ist damit für jeden mit der Adresse erreichbar. CORS schützt nur vor fremden Websites im Browser, nicht vor direkten Aufrufen. **Restrisiko:** Wer neue Gesprächs-IDs erfindet, umgeht die Grenze je Gespräch; die Gesamtgrenzen (seit 10.12.2026 auch je Stunde und Tag: Worst Case rund 0,50 $ am Tag statt rund 30 $) und das Ausgabenlimit begrenzen den Schaden, verhindern ihn nicht. Auch abgelehnte Anfragen erzeugen eine Zeile; die Funktion schreibt Ablehnungen (`zu_lang`, `zu_viele_anfragen`, `ungueltig`) deshalb nur, wenn die Gesprächs-ID ein gültiges Format hat, und höchstens 10 Zeilen pro Minute insgesamt, damit niemand die Tabelle mit Ablehnungen füllt |
| E44 | **Statuswerte:** `ok` (beantwortet), `zu_lang` (Frage über 500 Zeichen), `zu_viele_anfragen` (Mengenbremse), `ungueltig` (falsches Format, leere Frage, keine UUID, falscher Verlauf), `claude_fehler` (Anfrage an Claude schlug fehl oder Zeitüberschreitung), `intern_fehler` (alles andere, z. B. Produktliste nicht lesbar). Roh-Fehlermeldungen von Claude werden **nicht** gespeichert und nicht an die Website gegeben | Fehlerarten unterscheiden, ohne Interna preiszugeben |
| E45 | **Chat-Kennzahlen in der Verwaltung, nur Zahlen, keine Texte** (1.7): `admin.html` bekommt den Tab „Chatbot“. Er zeigt Anfragen, Antworten, Gespräche, Ablehnungen, Fehler, Fehlerquote, Tokens, Kosten, Antwortzeit, Anzahl je Status und den Verlauf je Tag. **Fragen und Antworten bleiben nur im Dashboard lesbar** (Entscheidung der Teilnehmerin 09.12.2026: keine Texte). E39 gilt für die Tabelle unverändert: weiterhin kein Recht und keine Zugriffsregel für `anon`, `authenticated` und Admin | Kosten und Qualität des Chatbots sollen ohne Dashboard-Besuch sichtbar sein; Texte können trotz Ersetzen noch Namen oder Anschriften enthalten und bleiben deshalb draußen |
| E46 | **Der Weg zu den Zahlen ist die Funktion `chat_auswerten(tage)`** (`security definer`, `search_path` leer, `tage` nur 7 oder 30): Sie prüft zuerst selbst `ist_admin()` (sonst `EB_ZUGRIFF`), liefert nur Summen als `jsonb` und keine Tabellenzeile; Ausführungsrecht nur für `authenticated`, nicht für `anon`. Die Tabelle bekommt kein neues Recht | Ohne Leserecht auf die Tabelle geht es nur über eine Funktion mit Eigentümerrechten (`security definer`); deshalb die eigene Prüfung, die feste Suchreihenfolge und die Beschränkung auf Summen. Abgelehnte Anfragen sind Mindestwerte (E43: nur mit gültiger Gesprächsnummer, höchstens 10 je Minute) |
| E47 | **Sechs neue Spalten in `chat_protokoll`** (1.8, Kosten-Dashboard): `modell`, `anweisung_version`, `seite`, `geraet`, `tokens_cache_lesen`, `tokens_cache_schreiben`. Alle nur bei Status `ok`, sonst leer (eine neue Prüfregel `chat_protokoll_zusatz_je_status`); ältere Zeilen bleiben unverändert mit NULL. Die Spalten werden **nur ergänzt**, keine vorhandene Spalte, Regel oder Zeile ändert sich | Die Folie „Was das Kosten-Dashboard zeigen muss“ verlangt Kosten je Modell und je Fassung der Anweisung (Punkt 6), Cache getrennt von Eingabe und Ausgabe (Punkt 3) sowie Seiten und Geräte (Punkt 4); das ist mit den zehn bisherigen Spalten nicht auszuwerten. `modell` und `anweisung_version` sind Fachangaben ohne Personenbezug |
| E48 | **Seite und grobe Geräteart werden protokolliert** (Entscheidung der Teilnehmerin 10.12.2026, „Ja, grob“): `seite` ist nur der Dateipfad der Website (z. B. `shop.html`), den die Funktion gegen eine feste Liste prüft (sonst NULL); `geraet` ist nur `handy` oder `computer`. **Kein** User-Agent, **keine** IP, **keine** Parameter, **kein** Anker, **kein** Bildschirmmaß. Die Datenschutzseite und der Hinweis im Chat nennen es | Nutzungsauswertung ohne Wiedererkennen: Pfad und Geräteart reichen für „Von welchen Seiten und Geräten wird gefragt?“. Die Gesprächsnummer bleibt zufällig und ohne Konto (E42) |
| E49 | **Kosten-Übersicht in `chat_auswerten`** (1.8): zusätzlich zu den bisherigen Summen liefert die Funktion (a) Kosten heute und im laufenden Monat (deutsche Zeit, unabhängig vom Zeitraum 7/30), eine **lineare Hochrechnung bis Monatsende** (Kosten im Monat geteilt durch die vergangenen Tage, mal Tage im Monat) und den Vergleich mit einem **Monatsbudget von 5 US-Dollar** (Entscheidung der Teilnehmerin 10.12.2026, als Konstante in der Funktion), (b) Kosten je Gespräch (Durchschnitt, die fünf teuersten Gespräche mit den ersten acht Zeichen der Gesprächsnummer, Fragen und Kosten), (c) Tokens inklusive Cache getrennt, (d) Fragen und Gespräche je Tag, Antworten je Seite (bis zu 10) und je Geräteart, (e) Anteil aller Anfragen ohne Antwort (abgelehnt plus Fehler), (f) Kosten je Modell und je Fassung der Anweisung. Weiterhin **nur Summen**, keine Zeile und kein Text (E45, E46) | Die sechs Punkte der Folie; die Datenbank rechnet, die Seite zeigt an (wie bei der Statistik). Das Budget ist eine Annahme der Teilnehmerin für diese Demo, kein Wert des Anbieters; ändern geht in einer Zeile der Funktion. Die Hochrechnung ist früh im Monat ungenau und wird dort so erklärt |
| E50 | **Fassung der Anweisung und Cache** (1.8): `anweisung_version` kommt aus einer Konstante `ANWEISUNG_VERSION` in `supabase/functions/chat/index.ts` (1.0 = Fassung vom 09.12.2026 aus `chatbot-regeln.md`); wer die Systemanweisung ändert, zählt sie hoch, sonst lässt sich nicht erkennen, ob eine Änderung teurer wurde. Der Chat nutzt **keinen Cache**; die Funktion speichert trotzdem die von Claude gemeldeten Cache-Tokens (bei fehlender Angabe 0). Die Kostenformel (E41) rechnet Cache-Tokens **nicht** ein; erscheinen einmal Werte über 0, muss sie angepasst werden, und das Dashboard weist darauf hin | Ehrlich auswerten, was tatsächlich gemessen wird: nichts behaupten, das nicht protokolliert ist. Die Cache-Spalten verhindern, dass ein späteres Einschalten des Caches unbemerkt Kosten falsch ausweist |
| E51 | **Kontaktanfragen als eigenständige Tabelle `kontaktanfragen`** (Tag 54, 1.9), ohne Fremdschlüssel zu Kunden, Konten, Bestellungen oder `chat_protokoll`; 9 Spalten (Kap. 6.12) | Gleiche Linie wie E27 und E36: Anfragen von Besuchern sind nicht an ein Konto gebunden, und das Chat-Protokoll bleibt frei von Kontaktdaten (E38). Die Gesprächsnummer dient nur der Mengenbremse |
| E52 | **Wann das Formular erscheint und wie der Bot es meldet:** bei „Ich will einen Menschen“, Unzufriedenheit, Reklamation, Fragen zu bestehenden Bestellungen, Stornierung oder Erstattung und wenn der Bot nicht weiterweiß (Weiterleitungsregeln aus `chatbot-regeln.md`). Claude antwortet in einem festen Format (Structured Outputs) mit `antwort` (Text) und `aktion`; **erlaubt sind nur `keine` und `kontaktformular`**, jeder andere Wert gilt als `keine`. **Das Formular erzeugt die Website, nie die KI** | Schutzschicht „Ausgabe: Felder wie aktion nur aus einer festen Liste annehmen“ (OWASP LLM01/LLM05): Auch bei Prompt Injection kann niemand ein Formular mit fremdem Ziel oder fremden Feldern einschleusen |
| E53 | **Felder nach dem Prinzip „nur das Nötige“:** Name, E-Mail, Anliegen (Pflicht), Bestellnummer (optional, nur Freitext, **keine Prüfung gegen `bestellungen`**, damit der Chat nichts über fremde Bestellungen verrät), Häkchen zur Kenntnisnahme des Datenschutzhinweises (nur im Formular, nicht gespeichert). **Nicht** erhoben: Telefon, Anschrift, Zahlungsdaten; der Gesprächsverlauf wird **nicht** mitgespeichert | Datensparsamkeit (Art. 5 Abs. 1 c DSGVO), Zweck nennen und Link auf `datenschutz.html#chatbot` (Art. 13 DSGVO); keine Rechtsberatung. In der Demo nur erfundene Testdaten, Hinweis im Formular wie in der Demo-Kasse |
| E54 | **Rechte:** Eintragen nur die Funktion (`service_role`: `select`, `insert`); `anon` gar nichts; `authenticated` bekommt `select` und `update` nur auf `status` und `erledigt_am`, **die Zugriffsregeln (RLS) lassen aber nur `ist_admin()` durch**, ein angemeldeter Kunde sieht 0 Zeilen und ändert 0 Zeilen; **kein Löschrecht** für irgendeine Web-Rolle. Gegenüber E39 neu: Der Admin darf hier **Texte lesen**, weil die Kontaktdaten zur Bearbeitung nötig sind (Aufgabe Tag 54, Teil C) | Zwei Schlösser (22.4): Recht **und** Regel. Kunden sehen weder fremde noch eigene Anfragen; die Regel steht in der Datenbank, nicht im Browser |
| E55 | **Löschfristen** (Annahme der Teilnehmerin, 10.12.2026): erledigte Anfragen 30 Tage nach `erledigt_am`, offene Anfragen 90 Tage nach `erstellt_am`; täglicher Auftrag (`pg_cron`), dritte Ausnahme von der Regel „keine Löschbefehle“ (22.8), gilt **nur** für `kontaktanfragen` | Datensparsamkeit und Speicherbegrenzung (Art. 5 Abs. 1 e DSGVO); Fristen sind Demo-Annahmen, keine rechtliche Vorgabe |
| E56 | **Mengenbremse und Prüfung in der Funktion:** höchstens **3 Anfragen je Gesprächsnummer und Stunde** und **20 insgesamt pro Stunde**, gezählt aus `kontaktanfragen`; Längen und E-Mail-Format prüft die Funktion **und** die Datenbank; Fehlermeldungen kurz und deutsch ohne Interna | Die Funktion ist öffentlich erreichbar (E43); ohne Bremse könnte jemand die Tabelle füllen oder den Admin mit Anfragen fluten. Restrisiko wie bei E43: neue Gesprächsnummern umgehen die Grenze je Gespräch, die Gesamtgrenze begrenzt den Schaden |
| E57 | **Banner als eigenständige Tabelle `banner`** (CMS light, 1.10), ohne Fremdschlüssel; 11 Spalten (Kap. 6.13). Kein paralleles Datenmodell: es gibt bisher keine Banner-Daten, und keine vorhandene Tabelle wird geändert | Gleiche Linie wie E27, E36, E51: Zusatzfunktionen hängen nicht an den Shop-Tabellen und lassen die Kaufdaten unberührt |
| E58 | **Genau ein Banner gleichzeitig:** Sind mehrere aktuell, gewinnt die höhere `prioritaet`, bei Gleichstand der neuere (`banner_id` absteigend). **Nicht schließbar**, deshalb nichts im Browser-Speicher | Ruhiges Atelier-Design (Kap. 6 in `CLAUDE.md`); kein neuer Speichereintrag, damit sich an der Datenschutzerklärung zum Browser-Speicher nichts ändert |
| E59 | **Zeitsteuerung in der Datenbank:** Die Zugriffsregel für Besucher und die Sicht `banner_aktuell` prüfen bei **jeder Anfrage** `aktiv`, `start_am` und `ende_am` mit `now()`. Es gibt keinen Cron-Auftrag und keine Prüfung im Browser; `aktiv = false` ist nie öffentlich (Entwurf) | Zuverlässig auch bei manipuliertem Browser oder falscher Uhr des Besuchers; der Admin-Entwurf kann nicht versehentlich durchsickern |
| E60 | **Nur Text, optional ein Link, drei feste Designs** (`ink`, `oxblood`, `blush` = Farben aus Kap. 6 mit geprüftem Kontrast, CSS-Klassen im Stylesheet). Kein HTML, kein Bild, keine freie Farbe. Die Website setzt den Text nur mit `textContent` ein; Links nur relativ oder `https://` (Prüfregel in der Datenbank **und** im Browser), externe Links mit `rel="noopener"` | Schutz vor XSS und Code-Einschleusung (Prinzip der festen Liste wie E52); Design bleibt konsistent und barrierearm |
| E61 | **Rechte:** Besucher und Angemeldete dürfen lesen (`select`), die Zugriffsregel lässt nur **aktuelle** Banner durch; der Admin liest, trägt ein, ändert und **löscht** (`ist_admin()`); `service_role` nichts. Löschen ist hier erlaubt, weil Banner keine Kaufdaten sind (E57); die Verwaltung fragt vorher nach | Zwei Schlösser (22.4): Recht **und** Regel. Kap. 16 (keine Löschung von Kaufdaten) bleibt unberührt |
| E62 | **Wo er erscheint:** nur auf Seiten, die ohnehin schon Daten aus Supabase laden (Startseite, Software-Seite, Shop-Seite, Produktseiten). Nicht auf Über uns, Rechtsseiten, Bildnachweis, Warenkorb, Konto und Verwaltung. Ohne JavaScript oder ohne Antwort der Datenbank erscheint **kein** Banner | Kein neuer Datenfluss zu Supabase: die genannten Seiten fragen schon heute Preise ab (`datenschutz.html`, Abschnitt zu Preisen und Verfügbarkeit). Auf Rechtsseiten würde sonst bereits das Öffnen eine neue Verbindung auslösen |
| E63 | **Datenschutz:** keine Personendaten, kein Browser-Speicher, keine Einwilligung nötig (Datenfluss wie bei den Preisen). `datenschutz.html` nennt den Banner im Absatz zu Preisen und Verfügbarkeit, danach Stand-Datum (Regel „Datenschutzerklärung aktuell halten“) | `CLAUDE.md` Kap. 10 |
| E64 | **Produktfelder als drei neue Spalten in `produkte`, keine neue Tabelle:** `sortierung`, `ist_neu`, `ist_bestseller` (Kap. 6.2). Kein paralleles Datenmodell; vorhandene Spalten, Regeln und Zeilen bleiben unverändert (Baustein A, `konzept-cms-light.md`) | Die Felder beschreiben das Produkt selbst und werden mit ihm geändert; eine Zusatztabelle bräuchte einen Fremdschlüssel ohne Nutzen |
| E65 | **Archivieren = `verfuegbar = false`, keine Spalte `archiviert`** (Entscheidung der Teilnehmerin, 14.12.2026). Im Admin heißt der Schalter „im Shop sichtbar“; ausgeblendete Produkte stehen optisch getrennt. Gelöscht wird nie (Kap. 16) | `verfuegbar` blendet Produkte schon aus (Zugriffsregel „Verfügbare Produkte lesen“) und lässt Bestellungen und Preise vergangener Käufe unberührt; ein zweiter Schalter mit gleicher Wirkung wäre doppelt und könnte widersprüchlich stehen |
| E66 | **Sortierung nur für die Shop-Seite** (Entscheidung der Teilnehmerin): ganze Zahl 0 bis 9999, kleiner = weiter vorn, bei Gleichstand kleinere `produkt_id`; Standard 100 (neue Produkte stehen hinten). Die Website ordnet die Karten auf `shop.html` nach der Sicht neu; Startseiten-Teaser, Software-Seite und Tarife bleiben unverändert. Vorbelegung der 8 vorhandenen Produkte nach heutiger Reihenfolge (Manage Basic 10, Professional 11, Business 12, Tournament Planner 20, Rider Portfolio 30, Horse Portfolio 40, Social Media Kit 50, Equestrian Business Kit 60), nur dort, wo noch der Standardwert 100 steht | Das beschlossene Startseitenkonzept (Teaser: Tournament Planner und Rider Portfolio) bleibt unberührt; ohne Antwort der Datenbank gilt die Reihenfolge im HTML als Rückfall |
| E67 | **Kennzeichen „Neu“ und „Bestseller“:** zwei Ja/Nein-Felder, beide zugleich möglich; Marke auf Shop-Karte und Produktseite (Entscheidung der Teilnehmerin). Rein redaktionell: keine Wirkung auf Preis, Bestellung oder Statistik. Der Text der Marke steht fest im Code, nie als Freitext aus der Datenbank | Feste Liste statt freiem Text (Schutz vor Code-Einschleusung, einheitliche Darstellung); nichts erfinden: ob etwas „Bestseller“ ist, entscheidet die Redaktion, die Datenbank behauptet es nicht aus Verkaufszahlen |
| E68 | **Rechte und Sicht:** `grant insert` und `grant update` für `authenticated` um die drei Spalten ergänzt (die Zugriffsregeln, nur der Admin, bleiben unverändert); die Sicht `shop_produkte` bekommt die drei Spalten **hinten** angefügt (kein Umbenennen oder Entfernen). Jede Anzeige läuft weiter über die Sicht, Besucher sehen weiter nur verfügbare Produkte | Zwei Schlösser (22.4); `create or replace view` erlaubt nur Spalten am Ende |
| E69 | **FAQ als eigenständige Tabelle `faq_eintraege`** (CMS light, 1.12), ohne Fremdschlüssel; 10 Spalten (Kap. 6.14). Es gibt bisher keine FAQ-Daten in der Datenbank (die Fragen stehen im HTML); keine vorhandene Tabelle wird geändert. **FAQ und Chatbot bleiben getrennt:** der Chat liest die Tabelle nicht, seine Systemanweisung und Schutzregeln sind über Inhaltsfelder nicht erreichbar | Gleiche Linie wie E57; Trennung gemäß `konzept-cms-light.md`, damit ein redaktioneller Text nie Anweisungen an die KI enthalten kann |
| E70 | **Zwei Seiten, Reihenfolge je Seite:** `seite` ist `startseite` oder `software` (feste Liste, Prüfregel); `sortierung` 0 bis 9999 (Standard 100) gilt innerhalb einer Seite, bei Gleichstand die kleinere `faq_id`. Im Admin wählt man je Eintrag die Seite | Die beiden vorhandenen FAQ-Bereiche (Entscheidung der Teilnehmerin, 14.12.2026); weitere Seiten brauchen eine neue Freigabe |
| E71 | **Sichtbar ja/nein, Entwurf ist Standard:** Besucher und Kunden sehen nur Zeilen mit `sichtbar = true` (Zugriffsregel **und** Sicht `faq_sichtbar`); `sichtbar = false` ist nie öffentlich. Der Admin darf eintragen, ändern und **löschen** (Löschen ist hier erlaubt, weil FAQ keine Kaufdaten sind, E57-Linie; die Verwaltung fragt vorher nach). `service_role` nichts | Zwei Schlösser (22.4); Kap. 16 (keine Löschung von Kaufdaten) bleibt unberührt |
| E72 | **Nur Text, optional ein Link:** `frage` einzeilig, `antwort` mit Absätzen; kein HTML, keine spitzen Klammern (Prüfregel), Ausgabe nur mit `textContent`; ein Link mit Beschriftung, Ziel nur relativ oder `https://` (Format wie beim Banner, Prüfung in der Datenbank **und** im Browser), externe Links mit `rel="noopener"`. **Preise und Zahlen im Antworttext sind redaktioneller Text und ziehen nicht automatisch nach** (die Verwaltung weist darauf hin; maßgeblich sind die Preise aus der Datenbank) | Schutz vor XSS (Prinzip der festen Liste wie E52, E60); Inline-Links im Fließtext entfallen bewusst, dafür steht der Link unter der Antwort |
| E73 | **Fest im HTML bleibt:** die FAQ „Werden Daten von mir gespeichert?“ der Startseite (Markierung `data-faq-fest`). Sie wird weder aus der Datenbank überschrieben noch angezeigt, damit sie nicht von `datenschutz.html`, Einwilligungshinweis und Chat-Hinweis abweichen kann (Regel „Datenschutzerklärung aktuell halten“, `CLAUDE.md` Kap. 10). **Rückfall:** Ohne JavaScript, ohne Antwort der Datenbank oder wenn für die Seite **keine** sichtbare Zeile vorhanden ist, bleibt das HTML unverändert stehen. Gibt es sichtbare Zeilen, ersetzen sie die übrigen HTML-Fragen; die festen stehen danach | Ein leeres FAQ ist keine sinnvolle Seite; daher lässt sich über die Tabelle nie alles ausblenden (Grenze der Verwaltung, in der Verwaltung benannt) |
| E74 | **Datenschutz und Start:** keine Personendaten, kein Browser-Speicher, keine Einwilligung nötig; die Startseite und die Software-Seite laden schon heute Daten aus Supabase (Preise, E62), es entsteht **kein neuer Datenfluss**. `datenschutz.html` nennt die FAQ im Absatz zu Preisen, Verfügbarkeit und Banner, danach Stand-Datum. **Startdaten:** 15 Fragen (5 Startseite, 10 Software) werden aus dem HTML nach `supabase/seed.sql` übernommen; Inline-Links wandern in den Link unter der Antwort, Wortlaut sonst unverändert (Abgleich Zeile für Zeile). Der Seed läuft **einmal** (Abgleich über `seite` und `frage`) | `CLAUDE.md` Kap. 10; `konzept-cms-light.md` Kap. 6 |
| E75 | **Einstellungen als eigenständige Tabelle `einstellungen`** (CMS light, 1.13), ohne Fremdschlüssel; 3 Spalten (Kap. 6.15). Keine vorhandene Tabelle wird geändert | Gleiche Linie wie E57 und E69 |
| E76 | **Drei feste Schlüssel statt freier Einstellungen:** `demo_hinweis`, `kontakt_email`, `fuss_zusatz` (Prüfregel auf `schluessel`). Die Zeilen entstehen einmal aus den Startdaten; **Admin und Website können nichts eintragen oder löschen, nur `wert` ändern.** Ein neuer Schlüssel braucht eine neue Version dieses Dokuments | Kein Ablageort für beliebige Inhalte: so kann hier nie ein Schlüssel oder ein Passwort landen, und es gibt kein Löschen, das eine Pflichtzeile entfernt |
| E77 | **Alle Werte sind öffentlich lesbar** (Besucher und Angemeldete dürfen lesen, es gibt keine Zeile, die nicht öffentlich sein dürfte). Eintragen und löschen darf niemand; **ändern darf nur der Admin und nur die Spalte `wert`** (Recht **und** Zugriffsregel). Die Prüfregel der Datenbank gilt je Schlüssel (6.15); Text nur mit `textContent`, `mailto:` nur nach Formatprüfung im Browser | Zwei Schlösser (22.4); `konzept-cms-light.md` Kap. 3: Einstellungen enthalten nie Schlüssel oder Zugangsdaten (`CLAUDE.md` Kap. 10) |
| E78 | **Demo-Hinweis ist änderbar (Entscheidung der Teilnehmerin, 14.12.2026), aber geschützt:** nie leer, 40 bis 400 Zeichen und enthält „fiktiv“ und „Demo“ (Prüfregel). Das HTML bleibt der Rückfall (ohne JavaScript, ohne Antwort der Datenbank oder bei ungültigem Wert) | Der Demo-Hinweis ist Pflichtangabe der Weiterbildung (`CLAUDE.md` Kap. 9). Die Wortprüfung ist eine Schutzplanke gegen versehentliches Entfernen, kein Beweis, dass der Text ausreicht; die Teilnehmerin bleibt verantwortlich |
| E79 | **Wo es wirkt:** nur auf Seiten mit Datenbankzugriff (Startseite, Software-Seite, Shop-Seite, Produktseiten, erkennbar an `<body data-banner>`, E62). Auf Rechtsseiten, Über uns, Bildnachweis, Warenkorb, Konto und Verwaltung bleibt der Fuß aus dem HTML (**dort ist der Demo-Hinweis dann der ursprüngliche Text**); sie lösen keine neue Anfrage aus. **Chat und Chat-Adresse bleiben getrennt:** `kontakt@example.de` steht weiter nur in der Funktion `chat`, in `chatbot-regeln.md` und in `datenschutz.html`, nie in dieser Tabelle | Kein neuer Datenfluss (E62); keine Möglichkeit, über ein Inhaltsfeld die KI zu beeinflussen (wie E69) |
| E80 | **Datenschutz:** keine Personendaten, kein Browser-Speicher, keine Einwilligung nötig. `datenschutz.html` nennt den Fuß im Absatz zu Preisen, Banner und FAQ, danach Stand-Datum. **Startdaten:** `demo_hinweis` = bisheriger Text aus dem HTML (Abgleich Zeichen für Zeichen), `kontakt_email` und `fuss_zusatz` leer; die Startdaten laufen einmal (`on conflict do nothing`) | `CLAUDE.md` Kap. 10 |

---

## 13. Pflichtfelder und Validierung

### 13.1 Ebene 1: einfache Datenbank-Constraints (direkt in der Tabelle)

Diese Regeln prüft die Datenbank bei **jedem** Speichern selbst; die Anwendung kann sie nicht umgehen.

| Regel | Umsetzung |
|---|---|
| Eindeutige Primärschlüssel | `PRIMARY KEY` + IDENTITY in allen neun Tabellen |
| Eindeutige Bestellnummern | `UNIQUE (bestellnummer)` |
| Eindeutige Kategorie-Slugs | `UNIQUE (slug)` + Formatprüfung |
| Gültige Fremdschlüssel | F1–F13 (Kap. 8) |
| Version gehört zum Produkt | zusammengesetzter FK F7 |
| Rückerstattung gleiche Bestellung und Währung | zusammengesetzter FK F10 |
| Abo-Produkt passt zur begründenden Position | zusammengesetzter FK F13 |
| Nicht negative Produktpreise | `CHECK (preis_cent >= 0)` |
| Positive Bestellmengen | `CHECK (menge >= 1)` |
| Nicht negative Kaufbeträge | `CHECK (… >= 0)` auf allen Beträgen in `bestellungen` und `bestellpositionen` |
| Positive Zahlungen und Rückerstattungen | `CHECK (zahlungsbetrag_cent > 0)` |
| Intervall NULL bei Einmalzahlung, Pflicht bei Abo | `CHECK ((abrechnungsart = 'one_time' AND abrechnungsintervall IS NULL) OR (abrechnungsart = 'subscription' AND abrechnungsintervall IS NOT NULL))` – ebenso für die historischen Spalten in `bestellpositionen` |
| Pflichtverweis bei Rückerstattung | `CHECK ((vorgangsart = 'refund') = (urspruengliche_zahlungs_id IS NOT NULL))` |
| Erfolgsdatum bei Erfolg | `CHECK ((zahlungsstatus = 'succeeded') = (zahlungsdatum IS NOT NULL))` |
| Fehlergrund nur bei Fehlschlag | `CHECK (fehlergrund IS NULL OR zahlungsstatus = 'failed')` |
| Keine doppelte Anbietertransaktion | `UNIQUE (zahlungsanbieter, transaktions_id)` |
| Keine leeren Pflicht-Texte | `CHECK (btrim(spalte) <> '')` auf allen Namens-, Anschrift- und Nummernfeldern |
| Firma bei Geschäftskunden | `CHECK (kundentyp = 'private' OR (firma IS NOT NULL AND btrim(firma) <> ''))` |
| Optionaler Name nicht nur aus Leerzeichen, höchstens 100 Zeichen (seit 1.1) | `CHECK (vorname IS NULL OR (btrim(vorname) <> '' AND char_length(vorname) <= 100))`, ebenso `nachname` |
| Längengrenzen für die selbst änderbaren Kundenfelder (seit 1.1, Schutz vor Missbrauch) | `CHECK (char_length(…) <= 100)` für `firma`, `strasse`, `ort`; `<= 10` für `hausnummer`, `postleitzahl` |
| Ein Login-Konto gehört zu höchstens einem Kunden (seit 1.1) | `UNIQUE (konto_id)`; mehrere leere Werte (NULL) sind erlaubt |
| Nur bekannte Rollen (seit 1.1) | `CHECK (rolle IN ('customer','admin'))` |
| Einheitliche Statuswerte | `CHECK (… IN (…))` auf allen Status- und Artspalten (Kap. 14) |
| Höchstens eine aktive Version je Produkt | partieller UNIQUE-Index `ON produktversionen (produkt_id) WHERE aktiv` |
| Aktive Version ist veröffentlicht | `CHECK (NOT aktiv OR veroeffentlicht_am IS NOT NULL)` |
| Ein Abo je begründender Position | `UNIQUE (urspruengliche_positions_id)` |
| Abo-Pflichtfelder je Status | `CHECK`s: `active` ⇒ Periode und `naechste_abrechnung` gesetzt; `past_due` ⇒ Periode gesetzt; `cancelled` ⇒ `kuendigung_am`, `vertragsende`, Periode gesetzt, `naechste_abrechnung` NULL; `expired` ⇒ `vertragsende` gesetzt, `naechste_abrechnung` NULL |
| Folgeabrechnung nur bei Abo-Positionen | `CHECK (abonnement_id IS NULL OR historische_abrechnungsart = 'subscription')` |
| Positionsbeträge rechnerisch richtig | `CHECK`s auf `brutto_einzelpreis_cent`, `steuerbetrag_cent`, `gesamtpreis_cent` (Kap. 6.5, 15) |
| Bestellsumme rechnerisch richtig | `CHECK (bruttobetrag_cent = nettobetrag_cent + steuerbetrag_cent)` |
| Nur EUR | `CHECK (waehrung = 'EUR')` |

### 13.2 Ebene 2: tabellenübergreifende Regeln (später per Transaktion, Trigger oder Anwendungslogik)

Ein `CHECK` sieht nur die eigene Zeile. Regeln, die **andere Zeilen oder Tabellen** betreffen, brauchen eine der folgenden Techniken: **Transaktion** (mehrere Schritte gelingen nur gemeinsam), **Trigger** (Datenbank führt bei Änderungen automatisch eine Prüfung aus) oder **Anwendungslogik** (Programmcode prüft vor dem Speichern). Empfehlung in Klammern.

| Nr. | Regel | Empfohlene Umsetzung |
|---:|---|---|
| T1 | Jede Bestellung hat mindestens eine Position | Bestellung und Positionen in **einer Transaktion** anlegen; zusätzlich verzögerter Trigger (`DEFERRABLE INITIALLY DEFERRED`), der beim Abschluss der Transaktion prüft |
| T2 | Bestellsummen = Summe der Positionen | Trigger nach Änderung der Positionen bzw. beim Abschluss der Transaktion |
| T3 | Bei Download-Produkten ist `produktversion_id` Pflicht | Trigger (liest `produkte.produktart`) |
| T4 | Gekaufte Version war zum Kaufzeitpunkt veröffentlicht | Trigger |
| T5 | Rückerstattung verweist auf eine **erfolgreiche Zahlung** (`vorgangsart = 'payment'`, `zahlungsstatus = 'succeeded'`) | Trigger |
| T6 | Summe der Rückerstattungen (`succeeded` + `pending`) ≤ ursprünglicher Zahlungsbetrag | Trigger mit Sperre der ursprünglichen Zahlungszeile (`SELECT … FOR UPDATE`), damit zwei gleichzeitige Erstattungen die Grenze nicht gemeinsam überschreiten |
| T7 | Abo-Kunde = Kunde der begründenden Bestellung | Trigger (liest `bestellungen.kunden_id`) |
| T8 | Folgeabrechnungs-Bestellung gehört demselben Kunden wie das Abo | Trigger |
| T9 | Begründende Position hat `historische_abrechnungsart = 'subscription'` und `abonnement_id IS NULL` | Trigger |
| T10 | Download-Version darf erst aktiv/veröffentlicht werden, wenn sie mindestens **eine aktive Datei** hat | Trigger beim Setzen von `aktiv` bzw. `veroeffentlicht_am` |
| T11 | Veröffentlichte Versionen und ihre Dateien werden nicht überschrieben (nur `aktiv` darf sich ändern) | Trigger, der `UPDATE` auf geschützte Spalten ablehnt |
| T12 | Abgeschlossene Bestellungen, Positionen und Beträge bleiben unverändert | Trigger: `UPDATE` nur auf `bestellstatus`; `DELETE` abgelehnt |
| T13 | Zahlungsvorgänge: nur zulässige Statusübergänge (Kap. 14) | Trigger oder Anwendungslogik |
| T14 | Bestellung `completed` nur, wenn bezahlt **oder** `bruttobetrag_cent = 0` | Anwendungslogik in der Transaktion des Zahlungsabschlusses |
| T15 | Produkt `verfuegbar = true` nur mit sichtbarer Kategorie und (bei Downloads) aktiver Version | Anwendungslogik (Shop zeigt nur, was beides erfüllt) |
| T16 | Positionspreise beim Kauf aus dem aktuellen Produkt übernehmen (bzw. aus dem Abo-Vertragspreis bei Folgeabrechnung) | Anwendungslogik |

### 13.3 Personenbezogene Pflichtfelder beim Bestellabschluss und bei späterer Löschung

| Angabe | Beim Bestellabschluss Pflicht? | Wo Pflicht | Später leerbar (Datenschutz)? |
|---|---|---|---|
| Vorname, Nachname | ja | **nur** `bestellungen.rechnung_*` (seit 1.1; in `kunden` optional, E18) | in `kunden`: ja, seit 1.1 optional; in `bestellungen`: nein, solange Aufbewahrungspflichten bestehen können |
| E-Mail | ja (Bestätigung, Downloads) | `kunden` | nur durch Platzhalter (NOT NULL) – **offene Frage** |
| Firma | nur bei Geschäftskunden | `kunden` (bedingt), `bestellungen` optional | in `kunden` nur bei Privatkunden leerbar |
| Straße, Hausnummer, PLZ, Ort, Land | ja | **nur** `bestellungen.rechnung_*` | in `kunden` jederzeit leerbar (optional); in `bestellungen` nein, solange Aufbewahrungspflichten bestehen können |
| Kundentyp | ja | `kunden` | kein Personenbezug im engeren Sinn |

Hinweis: Ob und wie lange Rechnungsdaten aufbewahrt werden müssen, ist eine rechtliche Frage und **nicht geprüft** (keine Rechtsberatung, Kap. 20).

## 14. Statuswerte und Standardwerte

### 14.1 Erlaubte Werte

| Spalte | Wert | Deutsch | Bemerkung |
|---|---|---|---|
| `bestellstatus` | `created` | Eingegangen | **Startwert** (DEFAULT) |
| | `processing` | In Bearbeitung | Zahlung läuft |
| | `completed` | Abgeschlossen | bezahlt oder 0 € |
| | `cancelled` | Storniert | |
| `zahlungsstatus` | `pending` | Ausstehend | **Startwert** (DEFAULT) |
| | `succeeded` | Erfolgreich | `zahlungsdatum` Pflicht |
| | `failed` | Fehlgeschlagen | `fehlergrund` möglich |
| | `cancelled` | Abgebrochen | |
| `vorgangsart` | `payment` | Zahlung | DEFAULT |
| | `refund` | Rückerstattung | Verweis auf ursprüngliche Zahlung Pflicht |
| `produktart` | `download` | Digitaler Download | Version Pflicht beim Kauf |
| | `software` | Software | |
| `abrechnungsart` | `one_time` | Einmalzahlung | Intervall NULL |
| | `subscription` | Abonnement | Intervall Pflicht |
| `abrechnungsintervall` | `monthly` | Monatlich | |
| | `yearly` | Jährlich | |
| | NULL | Nicht zutreffend | echter Datenbankwert NULL bei Einmalzahlung |
| `kundentyp` | `private` | Privatkunde | DEFAULT |
| | `business` | Geschäftskunde | Firma Pflicht |
| `rolle` (seit 1.1) | `customer` | Kunde | DEFAULT; jede Registrierung |
| | `admin` | Admin | nur im SQL Editor vergeben (E17) |
| `zahlungsart` | `paypal` | PayPal | technischer Wert laut Briefing; Anbieter nicht entschieden |
| | `card` | Karte | **keine** Kartendaten gespeichert |
| | `bank_transfer` | Überweisung / Vorkasse | |
| | `sepa_debit` | SEPA-Lastschrift | **keine** Kontodaten gespeichert |
| `dateiformat` | `pdf`, `docx`, `xlsx`, `zip`, `png`, `jpg`, `svg` | | Kleinschreibung, ohne Punkt |
| `abonnementstatus` | `pending` | Noch nicht aktiviert | **Startwert** (DEFAULT) |
| | `active` | Aktiv | |
| | `past_due` | Zahlung überfällig | Nutzung vorerst weiter möglich (offen, Kap. 20) |
| | `cancelled` | Gekündigt | Nutzung **bis `vertragsende`** |
| | `expired` | Beendet | keine Nutzung mehr |

**Hinweis Demo-Kasse:** Die heutige Demo-Kasse (`warenkorb.html`) bietet Kreditkarte, SEPA-Lastschrift, Rechnung und Vorkasse als fiktive Auswahl an. „Rechnung“ (Kauf auf Rechnung) hat im Datenmodell keinen eigenen Wert; ob er nötig ist, steht in Kap. 20.

### 14.2 Standardwerte (DEFAULT)

| Tabelle | Spalte | Standardwert | Bedeutung |
|---|---|---|---|
| `kategorien` | `sichtbar` | `false` | neue Kategorie unsichtbar |
| `kategorien` | `sortierreihenfolge` | `0` | |
| `produkte` | `verfuegbar` | `false` | neues Produkt deaktiviert |
| `produkte` | `sortierung` | `100` | neues Produkt steht am Ende des Shops (seit 1.11) |
| `produkte` | `ist_neu`, `ist_bestseller` | `false` | ohne Kennzeichen (seit 1.11) |
| `produktversionen` | `aktiv` | `false` | neue Version nicht im Verkauf |
| `produktdateien` | `aktiv` | `false` | neue Datei nicht freigegeben |
| `bestellungen` | `bestellstatus` | `created` | |
| `zahlungen` | `zahlungsstatus` | `pending` | |
| `zahlungen` | `vorgangsart` | `payment` | |
| `abonnements` | `abonnementstatus` | `pending` | |
| `kunden` | `kundentyp` | `private` | |
| `kunden` | `rolle` | `customer` | jedes neue Konto ist Kunde (seit 1.1) |
| alle Geldtabellen | `waehrung` | `EUR` | |
| alle Tabellen | `erstellt_am` / `bestelldatum` | `now()` | |

### 14.3 Statusübergänge

**Bestellung**

| Von | Nach | Wann |
|---|---|---|
| `created` | `processing` | Zahlungsvorgang wird gestartet |
| `created` | `completed` | kostenlose Bestellung (0 €), ohne Zahlungsvorgang |
| `processing` | `completed` | eine Zahlung über den vollen Betrag ist `succeeded` |
| `processing` | `created` | Zahlungsversuch fehlgeschlagen; neuer Versuch möglich |
| `created`, `processing` | `cancelled` | Abbruch vor Zahlung |
| `completed` | `cancelled` | Stornierung nach Abschluss; Geld fließt über eine **Rückerstattung** zurück, Beträge bleiben unverändert |
| `cancelled` | – | Endzustand |

**Zahlungsvorgang (Zahlung und Rückerstattung gleich)**

| Von | Nach | Wann |
|---|---|---|
| `pending` | `succeeded` | Anbieter bestätigt; `zahlungsdatum` wird gesetzt |
| `pending` | `failed` | Anbieter lehnt ab; ggf. `fehlergrund` |
| `pending` | `cancelled` | Kunde bricht ab |
| `succeeded`, `failed`, `cancelled` | – | Endzustände; ein neuer Versuch ist ein **neuer** Datensatz |

**Abonnement**

| Von | Nach | Wann |
|---|---|---|
| `pending` | `active` | erste Zahlung erfolgreich; Periode und `naechste_abrechnung` werden gesetzt |
| `pending` | `expired` | erste Zahlung kommt nie zustande |
| `active` | `past_due` | Zahlung einer Folgeabrechnung fehlgeschlagen |
| `past_due` | `active` | Folgezahlung nachträglich erfolgreich |
| `active`, `past_due` | `cancelled` | Kündigung: `kuendigung_am` = Zeitpunkt der Kündigung, `vertragsende` = letzter Tag der bezahlten Periode, `naechste_abrechnung` = NULL |
| `cancelled` | `expired` | `vertragsende` ist vorbei |
| `past_due` | `expired` | Zahlung bleibt endgültig aus (Frist offen, Kap. 20) |
| `expired` | – | Endzustand; Datensatz bleibt als Historie erhalten |

**Kündigung ≠ Vertragsende:** Anna kündigt z. B. am 20.11. (`kuendigung_am`), darf die bezahlte Periode aber bis 04.12. nutzen (`vertragsende`). In dieser Zeit ist der Status `cancelled`, danach `expired`.

---

## 15. Finanzielle Berechnungsregeln

### 15.1 Regeln

1. **Maßgeblich ist der Netto-Positionsbetrag:** `netto_position = menge × netto_einzelpreis_cent` (ganze Zahl, exakt).
2. **Steuer je Position, kaufmännisch gerundet:** `steuerbetrag_cent = ROUND(netto_position × mehrwertsteuersatz / 100)`. Kaufmännisch heißt: ab ,5 aufrunden. PostgreSQL rundet `NUMERIC` mit `ROUND` genau so (bei positiven Werten).
3. **Brutto je Position:** `gesamtpreis_cent = netto_position + steuerbetrag_cent`.
4. **Bestellsummen:** `nettobetrag_cent = Σ netto_position`, `steuerbetrag_cent = Σ steuerbetrag_cent`, `bruttobetrag_cent = Σ gesamtpreis_cent` = netto + Steuer.
5. **`brutto_einzelpreis_cent` dient nur der Anzeige** (`ROUND(netto_einzelpreis_cent × (100 + Satz) / 100)`). Bei Rundungsdifferenzen gilt der Positionsbetrag, nicht „Menge × Brutto-Einzelpreis“.
6. **Abgeschlossene Beträge werden nie neu berechnet**, auch wenn sich Preise, Steuersätze oder Rundungsregeln ändern.
7. **Kostenlose Bestellung:** `bruttobetrag_cent = 0` → Status direkt `created` → `completed`, **ohne** Zahlungsvorgang (Zahlungen müssen `> 0` sein).
8. **Vereinnahmter Betrag** (wird berechnet, nicht gespeichert):
   `Σ zahlungsbetrag_cent (payment, succeeded) − Σ zahlungsbetrag_cent (refund, succeeded)`.
   Die ursprüngliche Bestellsumme bleibt unverändert.
9. **Erstattungsgrenze je Zahlung:** `Σ refund (succeeded + pending) ≤ zahlungsbetrag_cent der ursprünglichen Zahlung`.
10. **In der Anwendung** nur mit ganzen Zahlen rechnen (z. B. Steuersatz 19,00 % als `1900` Basispunkte: `Math.round(netto × 1900 / 10000)`), Anzeige mit `Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })` wie im heutigen Warenkorb.

### 15.2 Netto-Listenpreise der Beispieldaten

Die Website zeigt Bruttopreise. Damit 1 Stück genau den angezeigten Preis ergibt, sind die Netto-Listenpreise so gewählt, dass `netto + ROUND(netto × 0,19) = Bruttopreis`:

| Produkt | Website (brutto) | `preis_cent` (netto) | Steuer 19 % | Brutto |
|---|---:|---:|---:|---:|
| EquiBill Manage – Basic | 19 €/Monat | 1597 | 303 (303,43) | 1900 |
| EquiBill Manage – Professional | 39 €/Monat | 3277 | 623 (622,63) | 3900 |
| EquiBill Manage – Business | 79 €/Monat | 6639 | 1261 (1261,41) | 7900 |
| Tournament Planner | 29 € | 2437 | 463 (463,03) | 2900 |
| Rider Portfolio | 49 € | 4118 | 782 (782,42) | 4900 |
| Horse Portfolio | 39 € | 3277 | 623 (622,63) | 3900 |
| Social Media Kit | 39 € | 3277 | 623 (622,63) | 3900 |
| Equestrian Business Kit | 99 € | 8319 | 1581 (1580,61) | 9900 |

### 15.3 Vollständige Beispielbestellung (EB-2026-000002)

Anna Musterfrau kauft am 02.11.2026 zwei Tournament Planner und ein Equestrian Business Kit.

| Pos. | Produkt | Menge | Netto/Stück | Netto Position | Steuer exakt | Steuer gerundet | Brutto Position |
|---:|---|---:|---:|---:|---:|---:|---:|
| 2 | Tournament Planner | 2 | 2437 | 4874 | 926,06 | **926** | **5800** |
| 3 | Equestrian Business Kit | 1 | 8319 | 8319 | 1580,61 | **1581** | **9900** |
| | **Bestellung** | | | **13193** | | **2507** | **15700** |

Rechenweg Position 2: 2 × 2437 = 4874 · 4874 × 19 / 100 = 926,06 → 926 · 4874 + 926 = 5800.
Prüfung Bestellung: 13193 + 2507 = 15700 ✓ = 5800 + 9900 ✓. Anzeige: 157,00 €.

### 15.4 Beispiel für eine Rundungsdifferenz (hypothetisch, nicht in den Beispieldaten)

Drei Rider Portfolio: Netto Position 3 × 4118 = 12354 · Steuer 12354 × 0,19 = 2347,26 → 2347 · Brutto Position **14701** (147,01 €).
„Menge × Brutto-Einzelpreis“ wäre 3 × 4900 = 14700 (147,00 €). **Maßgeblich ist 14701**, weil der Netto-Positionsbetrag die Grundlage ist.

**Schwäche im Briefing (verständlich erklärt):** Bei Privatkunden erwartet man den angezeigten Bruttopreis × Menge. Mit Netto als Grundlage kann bei größeren Mengen ein Cent abweichen. Mögliche Lösungen: Bruttopreise als Grundlage für Privatkunden, Mengenbegrenzung oder Netto-Preise mit mehr Nachkommastellen. Die Entscheidung ist offen (Kap. 20); das Modell bleibt bis dahin bei der Briefing-Vorgabe „Netto maßgeblich“.

---

## 16. Lösch- und Änderungsregeln

| Fall | Regel | Technik |
|---|---|---|
| Kategorie löschen | nur ohne Produkte; vorher Produkte neu zuordnen | FK F1 mit RESTRICT |
| Produkt, das verkauft wurde | nicht löschen, sondern `verfuegbar = false` | FK F6 mit RESTRICT |
| Produktpreis ändern | erlaubt; alte Positionen und Abo-Verträge bleiben unverändert | Snapshots |
| Produktversion | nach Veröffentlichung nicht überschreiben; neue Inhalte = neue Version | T11 |
| Produktdatei | nicht löschen, solange eine gekaufte Version sie braucht; neue Version = neue Dateieinträge | FK F3 RESTRICT, T11 |
| Bestellung, Bestellposition | nicht regulär löschen oder überschreiben; Stornierung über `bestellstatus = 'cancelled'` | T12 |
| Zahlung | nie löschen oder überschreiben (außer Statusabschluss); Rückerstattung = neuer Datensatz | F10 RESTRICT, T13 |
| Kunde löschen | löscht **keine** Bestellungen (RESTRICT verhindert das Löschen, solange Bestellungen bestehen); stattdessen später Anonymisierung nach Löschkonzept | F4, F11 RESTRICT |
| Abonnement | beendete Abos bleiben als `expired` erhalten | F13, F8 RESTRICT |
| Kundenadresse ändern | nur `kunden`; `bestellungen.rechnung_*` bleiben | Snapshot |
| Login-Konto löschen (seit 1.1) | Kunde und Bestellungen bleiben, `kunden.konto_id` wird leer; der Kunde ist danach wie ein Gast | F14 mit SET NULL (E19) |
| Statistik-Ereignis (seit 1.3) | wird nach 30 Tagen automatisch gelöscht; der Admin darf Testdaten löschen; ändern darf niemand | täglicher Auftrag (E30), Zugriffsregel (E29) |

**Kein `CASCADE`** für Bestellungen, Positionen, Zahlungen oder Abos. `CASCADE` würde z. B. beim Löschen eines Kunden automatisch alle seine Bestellungen mitlöschen – genau das soll nie passieren.

**Konflikte zwischen Pflichtfeldern und Datenschutz (offen, Kap. 20):**
1. `kunden.email` ist NOT NULL. Eine Löschung ist nur durch Überschreiben mit Platzhaltern möglich (z. B. „gelöscht“), oder die Spalte wird später optional und eine Spalte wie `anonymisiert_am` kommt hinzu. (`vorname` und `nachname` sind seit 1.1 optional und damit leerbar, E18.)
2. `bestellungen.rechnung_*` sind NOT NULL und unveränderlich. Nach Ablauf möglicher Aufbewahrungsfristen müssten sie anonymisiert werden; das widerspricht der Unveränderlichkeit (T12) und braucht eine geregelte Ausnahme.
3. RESTRICT verhindert das Löschen eines Kunden mit Bestellungen. Das ist gewollt, ersetzt aber kein Löschkonzept.

---

## 17. Fiktive, konsistente Beispieldaten

Alle Daten sind erfunden. E-Mail-Adressen nur mit `example.com`. Beträge in Cent. Zeitpunkte in deutscher Zeit (`+02` Sommerzeit, `+01` Winterzeit).

### 17.1 `kategorien`

| kategorie_id | name | beschreibung | kategoriebild | slug | sortierreihenfolge | sichtbar | erstellt_am |
|---:|---|---|---|---|---:|---|---|
| 1 | Software | EquiBill Manage in drei Tarifen. | assets/images/fotos/kategorie-software-ki-smartphone.webp | software | 1 | true | 2026-09-28 09:00:00+02 |
| 2 | Business Tools | Digitale Vorlagen für Organisation und Kalkulation. | assets/images/fotos/kategorie-tools-ki-sattelkammer.webp | tools | 2 | true | 2026-09-28 09:00:00+02 |
| 3 | Marketing & Design | Designvorlagen für Auftritt und Verkauf. | assets/images/fotos/kategorie-design-ki-reiterin-pferd.webp | design | 3 | true | 2026-09-28 09:00:00+02 |

### 17.2 `produkte`

| produkt_id | name | preis_cent | waehrung | kategorie_id | produktart | abrechnungsart | abrechnungsintervall | verfuegbar | produktbild | erstellt_am |
|---:|---|---:|---|---:|---|---|---|---|---|---|
| 1 | EquiBill Manage – Basic | 1597 | EUR | 1 | software | subscription | monthly | true | assets/images/fotos/manage-laptop-ki-flatlay.webp | 2026-10-01 09:00:00+02 |
| 2 | EquiBill Manage – Professional | 3277 | EUR | 1 | software | subscription | monthly | true | assets/images/fotos/manage-laptop-ki-flatlay.webp | 2026-10-01 09:00:00+02 |
| 3 | EquiBill Manage – Business | 6639 | EUR | 1 | software | subscription | monthly | true | assets/images/fotos/manage-laptop-ki-flatlay.webp | 2026-10-01 09:00:00+02 |
| 4 | Tournament Planner | 2437 | EUR | 2 | download | one_time | NULL | true | assets/images/fotos/tournament-planner-ki-flatlay.webp | 2026-10-01 09:00:00+02 |
| 5 | Rider Portfolio | 4118 | EUR | 3 | download | one_time | NULL | true | assets/images/fotos/rider-portfolio-ki-flatlay.webp | 2026-10-01 09:00:00+02 |
| 6 | Horse Portfolio | 3277 | EUR | 3 | download | one_time | NULL | true | assets/images/fotos/horse-portfolio-ki-flatlay.webp | 2026-10-01 09:00:00+02 |
| 7 | Social Media Kit | 3277 | EUR | 3 | download | one_time | NULL | true | assets/images/fotos/social-media-kit-ki-flatlay.webp | 2026-10-01 09:00:00+02 |
| 8 | Equestrian Business Kit | 8319 | EUR | 2 | download | one_time | NULL | true | assets/images/fotos/business-kit-ki-flatlay.webp | 2026-10-01 09:00:00+02 |

`beschreibung` (aus `CLAUDE.md`, Kap. 5): 1–3 „Abrechnungs- und Verwaltungssoftware“, 4 „Turnierplanung und Kostenkalkulation“, 5 „Digitales Reiter- und Sponsorenportfolio“, 6 „Digitales Pferde- und Verkaufsportfolio“, 7 „Professionelle Designvorlagen für Reiter“, 8 „Digitale Business-Vorlagen“.

### 17.3 `produktversionen`

| produktversion_id | produkt_id | versionsnummer | aenderungsbeschreibung | erstellt_am | veroeffentlicht_am | aktiv |
|---:|---:|---|---|---|---|---|
| 1 | 4 | 1.0 | Erstveröffentlichung | 2026-10-10 09:00:00+02 | 2026-10-15 09:00:00+02 | false |
| 2 | 4 | 1.1 | Neues Tabellenblatt Startgelder | 2026-11-20 09:00:00+01 | 2026-11-25 09:00:00+01 | true |
| 3 | 8 | 1.0 | Erstveröffentlichung | 2026-10-10 09:00:00+02 | 2026-10-15 09:00:00+02 | true |
| 4 | 6 | 1.0 | Erstveröffentlichung | 2026-10-10 09:00:00+02 | 2026-10-15 09:00:00+02 | true |
| 5 | 5 | 1.0 | Erstveröffentlichung | 2026-10-10 09:00:00+02 | 2026-10-15 09:00:00+02 | true |
| 6 | 7 | 1.0 | Erstveröffentlichung | 2026-10-10 09:00:00+02 | 2026-10-15 09:00:00+02 | true |
| 7 | 8 | 2.0 | Entwurf: überarbeitete Angebotsvorlage | 2026-11-28 09:00:00+01 | NULL | false |

Software-Tarife (Produkte 1–3) haben keine Versionen. Version 1 (Tournament Planner 1.0) wird nicht mehr verkauft, bleibt aber für Annas Kauf vom 02.11. erhalten. Version 7 ist ein unveröffentlichter Entwurf.

### 17.4 `produktdateien`

| datei_id | produktversion_id | dateiname | dateiformat | dateipfad | erstellt_am | aktiv |
|---:|---:|---|---|---|---|---|
| 1 | 3 | rechnung.pdf | pdf | intern/produkte/8/1.0/rechnung.pdf | 2026-10-10 09:00:00+02 | true |
| 2 | 3 | angebot.docx | docx | intern/produkte/8/1.0/angebot.docx | 2026-10-10 09:00:00+02 | true |
| 3 | 3 | kostenuebersicht.xlsx | xlsx | intern/produkte/8/1.0/kostenuebersicht.xlsx | 2026-10-10 09:00:00+02 | true |
| 4 | 3 | anleitung.pdf | pdf | intern/produkte/8/1.0/anleitung.pdf | 2026-10-10 09:00:00+02 | true |
| 5 | 1 | tournament-planner.xlsx | xlsx | intern/produkte/4/1.0/tournament-planner.xlsx | 2026-10-10 09:00:00+02 | true |
| 6 | 1 | anleitung.pdf | pdf | intern/produkte/4/1.0/anleitung.pdf | 2026-10-10 09:00:00+02 | true |
| 7 | 2 | tournament-planner.xlsx | xlsx | intern/produkte/4/1.1/tournament-planner.xlsx | 2026-11-20 09:00:00+01 | true |
| 8 | 2 | anleitung.pdf | pdf | intern/produkte/4/1.1/anleitung.pdf | 2026-11-20 09:00:00+01 | true |
| 9 | 4 | horse-portfolio-vorlage.docx | docx | intern/produkte/6/1.0/horse-portfolio-vorlage.docx | 2026-10-10 09:00:00+02 | true |
| 10 | 5 | rider-portfolio-vorlage.docx | docx | intern/produkte/5/1.0/rider-portfolio-vorlage.docx | 2026-10-10 09:00:00+02 | true |
| 11 | 6 | social-media-kit.zip | zip | intern/produkte/7/1.0/social-media-kit.zip | 2026-10-10 09:00:00+02 | true |
| 12 | 7 | angebot.docx | docx | intern/produkte/8/2.0/angebot.docx | 2026-11-28 09:00:00+01 | false |

Version 3 ist das „Business Kit 1.0“ aus dem Briefing mit den vier Dateien. Version 1 (nicht mehr im Verkauf) behält ihre aktiven Dateien, weil Annas Kauf sie braucht. Datei 12 gehört zum Entwurf 2.0 und ist noch nicht freigegeben.

### 17.5 `kunden`

| kunden_id | vorname | nachname | email | firma | strasse | hausnummer | postleitzahl | ort | land | erstellt_am | kundentyp | konto_id | rolle |
|---:|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Anna | Musterfrau | anna@example.com | Reitsport Musterstall | Koppelweg | 7 | 01234 | Musterstadt | DE | 2026-10-05 10:10:00+02 | business | NULL | customer |
| 2 | Mila | Beispiel | mila.beispiel@example.com | NULL | Musterweg | 12 | 12345 | Musterstadt | DE | 2026-11-20 16:40:00+01 | private | NULL | customer |

`konto_id` ist in den Beispieldaten leer, weil Login-Konten nur durch echte Test-Registrierungen in Supabase entstehen (seit 1.1). Die Beispielkunden und -bestellungen werden **nicht** in Supabase eingespielt; dort landen nur Kategorien und Produkte (Kap. 22).

**Nummern in Supabase:** Die IDs in den Beispieldaten (z. B. `produkt_id = 4` für Tournament Planner) sind nur Beispiele. In Supabase vergibt die Datenbank die Nummern selbst, in der Reihenfolge des Einfügens, die nicht garantiert ist (am 02.12.2026 z. B. Social Media Kit = 1, EquiBill Manage – Basic = 5). Die Website darf sich deshalb **nie auf feste Nummern** verlassen, sondern findet Produkte über den Namen (bzw. Kategorien über den `slug`).

**Adressänderung:** Anna ist am 15.11.2026 vom Pferdeweg 12a in den Koppelweg 7 umgezogen. `kunden` zeigt die **neue** Anschrift; ihre Bestellungen 1–3 (vor dem Umzug) behalten die alte Anschrift „Pferdeweg 12a“.

### 17.6 `bestellungen`

| bestell_id | bestellnummer | kunden_id | bestelldatum | bestellstatus | netto | steuer | brutto | waehrung | rechnung_vorname | rechnung_nachname | rechnung_firma | rechnung_strasse | rechnung_hausnummer | rechnung_postleitzahl | rechnung_ort | rechnung_land |
|---:|---|---:|---|---|---:|---:|---:|---|---|---|---|---|---|---|---|---|
| 1 | EB-2026-000001 | 1 | 2026-10-05 10:12:00+02 | completed | 3277 | 623 | 3900 | EUR | Anna | Musterfrau | Reitsport Musterstall | Pferdeweg | 12a | 01234 | Musterstadt | DE |
| 2 | EB-2026-000002 | 1 | 2026-11-02 14:30:00+01 | completed | 13193 | 2507 | 15700 | EUR | Anna | Musterfrau | Reitsport Musterstall | Pferdeweg | 12a | 01234 | Musterstadt | DE |
| 3 | EB-2026-000003 | 1 | 2026-11-05 06:00:00+01 | completed | 3277 | 623 | 3900 | EUR | Anna | Musterfrau | Reitsport Musterstall | Pferdeweg | 12a | 01234 | Musterstadt | DE |
| 4 | EB-2026-000004 | 2 | 2026-11-20 16:45:00+01 | cancelled | 3277 | 623 | 3900 | EUR | Mila | Beispiel | NULL | Musterweg | 12 | 12345 | Musterstadt | DE |

(netto/steuer/brutto = `nettobetrag_cent`, `steuerbetrag_cent`, `bruttobetrag_cent`.) Bestellung 1 begründet das Abo, Bestellung 3 ist dessen erste Folgeabrechnung, Bestellung 4 wurde storniert und voll erstattet.

### 17.7 `bestellpositionen`

| positions_id | bestell_id | produkt_id | produktversion_id | abonnement_id | historischer_produktname | menge | netto_einzelpreis_cent | brutto_einzelpreis_cent | mehrwertsteuersatz | steuerbetrag_cent | gesamtpreis_cent | historische_abrechnungsart | historisches_abrechnungsintervall |
|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|---|---|
| 1 | 1 | 2 | NULL | NULL | EquiBill Manage – Professional | 1 | 3277 | 3900 | 19.00 | 623 | 3900 | subscription | monthly |
| 2 | 2 | 4 | 1 | NULL | Tournament Planner | 2 | 2437 | 2900 | 19.00 | 926 | 5800 | one_time | NULL |
| 3 | 2 | 8 | 3 | NULL | Equestrian Business Kit | 1 | 8319 | 9900 | 19.00 | 1581 | 9900 | one_time | NULL |
| 4 | 3 | 2 | NULL | 1 | EquiBill Manage – Professional | 1 | 3277 | 3900 | 19.00 | 623 | 3900 | subscription | monthly |
| 5 | 4 | 6 | 4 | NULL | Horse Portfolio | 1 | 3277 | 3900 | 19.00 | 623 | 3900 | one_time | NULL |

Position 2 verweist auf Version 1 (Tournament Planner 1.0), weil Version 1.1 erst am 25.11. erschien. Position 1 begründet das Abo (ohne `abonnement_id`), Position 4 ist die Folgeabrechnung (mit `abonnement_id = 1`, Preis aus dem Vertrag).

### 17.8 `zahlungen`

| zahlungs_id | bestell_id | zahlungsbetrag_cent | waehrung | zahlungsart | zahlungsstatus | erstellt_am | zahlungsdatum | transaktions_id | zahlungsanbieter | vorgangsart | urspruengliche_zahlungs_id | fehlergrund |
|---:|---:|---:|---|---|---|---|---|---|---|---|---:|---|
| 1 | 1 | 3900 | EUR | card | succeeded | 2026-10-05 10:12:30+02 | 2026-10-05 10:12:41+02 | demo_txn_0001 | demo_anbieter | payment | NULL | NULL |
| 2 | 2 | 15700 | EUR | card | failed | 2026-11-02 14:31:00+01 | NULL | demo_txn_0002 | demo_anbieter | payment | NULL | Karte abgelehnt (Testfall) |
| 3 | 2 | 15700 | EUR | paypal | succeeded | 2026-11-02 14:35:00+01 | 2026-11-02 14:35:20+01 | demo_txn_0003 | demo_anbieter | payment | NULL | NULL |
| 4 | 3 | 3900 | EUR | card | succeeded | 2026-11-05 06:00:05+01 | 2026-11-05 06:00:12+01 | demo_txn_0004 | demo_anbieter | payment | NULL | NULL |
| 5 | 2 | 2900 | EUR | paypal | succeeded | 2026-11-10 11:00:00+01 | 2026-11-10 11:00:20+01 | demo_txn_0005 | demo_anbieter | refund | 3 | NULL |
| 6 | 4 | 3900 | EUR | card | succeeded | 2026-11-20 16:46:00+01 | 2026-11-20 16:46:15+01 | demo_txn_0006 | demo_anbieter | payment | NULL | NULL |
| 7 | 4 | 3900 | EUR | card | succeeded | 2026-11-21 09:15:00+01 | 2026-11-21 09:15:30+01 | demo_txn_0007 | demo_anbieter | refund | 6 | NULL |

`demo_anbieter` und `demo_txn_…` sind Platzhalter; ein Zahlungsanbieter ist nicht entschieden.

### 17.9 `abonnements`

| abonnement_id | kunden_id | produkt_id | urspruengliche_positions_id | vereinbarter_preis_cent | waehrung | abrechnungsintervall | abonnementstatus | vertragsbeginn | aktuelle_periode_beginn | aktuelle_periode_ende | naechste_abrechnung | kuendigung_am | vertragsende | erstellt_am |
|---:|---:|---:|---:|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 2 | 1 | 3277 | EUR | monthly | active | 2026-10-05 | 2026-11-05 | 2026-12-04 | 2026-12-05 | NULL | NULL | 2026-10-05 10:12:50+02 |

### 17.10 Konsistenzprüfung der Beispieldaten

| Prüfung | Ergebnis |
|---|---|
| Jede Bestellung hat ≥ 1 Position | B1: Pos. 1 · B2: Pos. 2, 3 · B3: Pos. 4 · B4: Pos. 5 ✓ |
| Bestellsummen = Summe der Positionen | B1 3277/623/3900 · B2 13193/2507/15700 · B3 3277/623/3900 · B4 3277/623/3900 ✓ |
| Version gehört zum Produkt | Pos. 2: V1 → P4 ✓ · Pos. 3: V3 → P8 ✓ · Pos. 5: V4 → P6 ✓ |
| Downloads haben eine Version, Software keine | Pos. 2, 3, 5 mit Version; Pos. 1, 4 ohne ✓ |
| Gekaufte Version war veröffentlicht | V1 seit 15.10. (Kauf 02.11.) ✓ · V3 seit 15.10. ✓ · V4 seit 15.10. (Kauf 20.11.) ✓ |
| Höchstens eine aktive Version je Produkt | P4: nur V2 · P8: nur V3 (V7 Entwurf) ✓ |
| Aktive Versionen haben ≥ 1 aktive Datei | V2: 7, 8 · V3: 1–4 · V4: 9 · V5: 10 · V6: 11 ✓ |
| Abo: Kunde und Produkt passen zur Ursprungsposition | Abo 1: Kunde 1 = B1.kunde · Produkt 2 = Pos. 1.produkt ✓ |
| Folgeabrechnung passt zum Abo | Pos. 4: Abo 1, Produkt 2, B3 von Kunde 1, Preis 3277 = Vertragspreis ✓ |
| Rückerstattung verweist auf erfolgreiche Zahlung derselben Bestellung | Z5 → Z3 (B2, succeeded) ✓ · Z7 → Z6 (B4, succeeded) ✓ |
| Erstattungsgrenze | Z3: 2900 ≤ 15700 ✓ · Z6: 3900 ≤ 3900 ✓ |
| Erfolgsdatum nur bei `succeeded` | Z2 (`failed`) ohne Datum ✓ |
| Transaktions-IDs eindeutig | demo_txn_0001–0007 ✓ |
| Vereinnahmt | B1: 3900 · B2: 15700 − 2900 = **12800** · B3: 3900 · B4: 3900 − 3900 = **0** |

---

## 18. Beispielhafter Bestell- und Zahlungsprozess

Beispiel: Bestellung **EB-2026-000002** (Anna, 02.11.2026). Schritte 1–4 laufen in **einer Transaktion**: Entweder wird alles gespeichert oder nichts.

1. **Kunde ermitteln oder anlegen.** Anna existiert bereits (`kunden_id = 1`). Ihre Anschrift wird für diese Bestellung als Snapshot übernommen (Pferdeweg 12a).
2. **Bestellung anlegen:** `bestellnummer = 'EB-2026-000002'`, `bestellstatus = 'created'` (Standard), `rechnung_*` aus dem Formular.
3. **Positionen anlegen:** Für jedes Produkt werden Name, Netto-Preis, Steuersatz, Abrechnungsart und die **aktive Version** zum jetzigen Zeitpunkt eingefroren (Pos. 2 → Version 1 des Tournament Planner, Pos. 3 → Version 3 des Business Kit). Steuer und Brutto je Position werden berechnet (Kap. 15.3).
4. **Summen eintragen:** 13193 / 2507 / 15700. Beim Abschluss der Transaktion prüft der verzögerte Trigger, dass mindestens eine Position existiert und die Summen stimmen.
5. **Erster Zahlungsversuch:** Zahlung 2 (`card`, `pending`), Bestellung → `processing`. Der Anbieter lehnt ab → Zahlung 2 `failed`, `fehlergrund` gesetzt; Bestellung zurück auf `created`.
6. **Zweiter Zahlungsversuch:** **neuer** Datensatz Zahlung 3 (`paypal`, `pending`) → `succeeded`, `zahlungsdatum` und `transaktions_id = demo_txn_0003` gesetzt. Käme dieselbe Anbieterbestätigung doppelt an, würde `UNIQUE (zahlungsanbieter, transaktions_id)` die zweite Verarbeitung verhindern.
7. **Bestellung abschließen:** `completed`. Annas Download-Berechtigung umfasst die Dateien der Versionen 1 und 3 (Zugriffskontrolle später, Kap. 20).
8. **Teilrückerstattung (10.11.2026):** Ein Tournament Planner wird erstattet (fiktiv). Neuer Datensatz Zahlung 5: `refund`, 2900 Cent, Verweis auf Zahlung 3. Prüfung: bisherige Erstattungen 0 + 2900 ≤ 15700 ✓. Zahlung 3 und die Bestellsumme bleiben unverändert; vereinnahmt sind jetzt 12800 Cent. Bestellung bleibt `completed`.

**Vollständige Stornierung (Bestellung 4, Mila):** bezahlt per Karte (Zahlung 6) → Stornierung auf Kundenwunsch → Zahlung 7 (`refund`, 3900, Verweis auf Zahlung 6) → Bestellung `cancelled`. Beträge der Bestellung bleiben 3900; vereinnahmt 0.

**Kostenlose Bestellung (Ablauf ohne Beispieldatensatz):** Bestellung mit `bruttobetrag_cent = 0` wird angelegt und direkt auf `completed` gesetzt. Es entsteht **kein** Zahlungsdatensatz, weil Zahlungen größer als 0 sein müssen.

## 19. Beispielhafter Abonnementprozess

Beispiel: Anna bucht **EquiBill Manage – Professional** (39 €/Monat brutto).

| Datum | Schritt | Datensätze |
|---|---|---|
| 05.10.2026 | Bestellung 1 mit Position 1 anlegen; Position **ohne** `abonnement_id` (bricht den Kreisverweis) | B1 `created`, Pos. 1 `subscription` / `monthly` |
| 05.10.2026 | Abo anlegen: Kunde 1, Produkt 2, Ursprungsposition 1, Vertragspreis 3277 netto, `pending` | Abo 1 |
| 05.10.2026 | Erste Zahlung erfolgreich → Bestellung `completed`; Abo `active`, Periode 05.10.–04.11., `naechste_abrechnung` 05.11. | Z1, B1, Abo 1 |
| 05.11.2026 | **Folgeabrechnung:** neue Bestellung 3 mit Position 4 (`abonnement_id = 1`), Preis aus `vereinbarter_preis_cent`, nicht aus `produkte.preis_cent` | B3, Pos. 4 |
| 05.11.2026 | Zahlung erfolgreich → B3 `completed`; Abo: Periode 05.11.–04.12., `naechste_abrechnung` 05.12. | Z4, Abo 1 (Stand der Beispieldaten) |

**Weiterer möglicher Verlauf (hypothetisch, nicht in den Beispieldaten):**

- *Preiserhöhung des Tarifs:* `produkte.preis_cent` von Produkt 2 ändert sich. Annas Abo rechnet weiter mit 3277 ab; eine Vertragsänderung wäre ein eigener, dokumentierter Vorgang (offen, Kap. 20).
- *Fehlgeschlagene Folgezahlung am 05.12.:* Zahlung `failed` → Abo `past_due`; nach erfolgreichem neuem Versuch wieder `active`.
- *Kündigung am 20.11.:* `kuendigung_am = 2026-11-20 …`, `vertragsende = 2026-12-04`, `naechste_abrechnung = NULL`, Status `cancelled`. Anna kann bis 04.12. weiterarbeiten; ab 05.12. Status `expired`. Der Datensatz bleibt erhalten.

Die tatsächliche automatische Verlängerung (zeitgesteuerter Lauf, Zahlungseinzug) wird **nicht** umgesetzt.

---

## 20. Offene Fragen und geplante Erweiterungen

Getroffene Entscheidungen stehen in Kap. 12.3; hier stehen nur **offene** Punkte.

| Nr. | Thema | Offene Frage | Auswirkung auf das Modell |
|---:|---|---|---|
| O1 | Datenbank und Hosting | Welcher Anbieter (Datenbank, Hosting)? Kosten, Standort der Daten, Betrieb | keine; Typen sind PostgreSQL-kompatibel |
| O2 | Datenschutz- und Löschkonzept | Wie werden Kunden gelöscht/anonymisiert? Wie lange bleiben Bestell- und Rechnungsdaten? (rechtlich nicht geprüft) | ggf. optionale Namensfelder, Spalte `anonymisiert_am`, geregelte Ausnahme von T12 |
| O3 | Rechnungsstellung | Eigene Rechnungsnummer mit lückenlosem Nummernkreis? Rechnung als eigene Tabelle? Gutschriften bei Erstattungen? | voraussichtlich Tabelle `rechnungen` |
| O4 | Steuerliche Sonderfälle | Kleinunternehmerregelung, Steuer je Position oder je Steuersatz auf der Rechnung? | Rundungsregel (Kap. 15) ggf. anpassen |
| O5 | Internationale Besteuerung | Steuersatz des Kundenlandes bei digitalen Leistungen (AT, CH), Reverse-Charge für Geschäftskunden, USt-IdNr. | Spalte für USt-IdNr., Steuerlogik je Land |
| O6 | Brutto- oder Netto-Grundlage | Bleibt Netto maßgeblich, obwohl Privatkunden Bruttopreise sehen (Cent-Differenz bei Mengen, Kap. 15.4)? | ggf. Bruttopreise als Grundlage für Privatkunden |
| O7 | Downloads und Zugriffskontrolle | Wie oft, wie lange, über welche zeitlich begrenzten Links? Was passiert bei deaktivierten Dateien? | ggf. Tabelle `downloads` |
| O8 | Rabatte und Gutscheine | Rabatt je Position oder je Bestellung? Steuerliche Behandlung? | neue Tabellen/Spalten |
| O9 | Zahlungsanbieter und Integration | Welcher Anbieter? Kauf auf Rechnung (Demo-Kasse bietet „Rechnung“ an)? Webhooks, Teilzahlungen, Rücklastschriften | ggf. weiterer `zahlungsart`-Wert, Statuswerte |
| O10 | Automatische Abo-Verlängerung | Zeitgesteuerter Lauf, Monatsenden (31.01. + 1 Monat), Mahnfristen bei `past_due` | Ablauflogik |
| O11 | Vertragsänderungen und Tarifwechsel | Wechsel Basic → Professional: neues Abo oder Änderung mit Historie? Anteilige Abrechnung? Jährliche Tarife? | ggf. Tabelle `abonnement_aenderungen` |
| O12 | Mehrere Softwarelizenzen in einem Kauf | Was bedeutet `menge = 2` bei einem Abo: ein Vertrag mit zwei Plätzen oder zwei Verträge? (Heute: ein Abo je Position) | ggf. Spalte für Lizenzanzahl oder Regel `menge = 1` bei Abos |
| O13 | Login und Registrierung | **Teilweise erledigt (1.1):** Kundenkonto über Supabase Auth mit `kunden.konto_id` und `rolle` (E16–E19). Weiter offen: Zusammenführen von Gastbestellungen mit einem späteren Konto, E-Mail eindeutig? | **keine** Passwörter in `kunden` |
| O14 | Tracking und Analytics | **Teilweise erledigt (1.3):** Statistik mit Einwilligung in `ereignisse` (E26–E32). Weiter offen: Schutz vor gefälschten Ereignissen und Bots, Auswertung über 30 Tage hinaus (nur mit zusammengefassten Zahlen ohne Sitzungsnummer) | keine Verbindung zu `kunden` |
| O15 | Bestellstatus „erstattet“ | Reicht `completed` + Berechnung, oder eigener Status für Teil-/Vollerstattung? | ggf. weiterer Statuswert |
| O16 | Produktform der Vorlagen | Tournament Planner, Portfolios, Kits sind als Downloads modelliert; Produktform ist laut Briefing noch offen | ggf. andere `produktart` |
| O17 | Deaktivierte Dateien bereits gekaufter Versionen | Ersatzdatei, Ersatzversion oder Hinweis? | Regel zu T11 |
| O18 | Größere IDs | `BIGINT` statt `INTEGER` bei echtem Betrieb? | nur Datentyp |

**Geplante Erweiterungen (nicht beschlossen):** Tabelle `rechnungen`, Download-Protokoll, Gutscheine, Kundenkonten, Datenmodell der Fachanwendung EquiBill Manage (eigenes Dokument).

## 21. Änderungsprotokoll

### Version 1.0 (01.12.2026, Tag 47)

**Neu angelegt** auf Grundlage des Briefings „Tag 47: Datenmodell für den Shop“.

**Präzisierungen gegenüber dem Briefing** (ausdrücklich dokumentiert):

| Nr. | Briefing | Präzisierung | Grund |
|---:|---|---|---|
| P1 | Beispielprodukte Pferdesteckbrief (900 Cent), Rechnungsvorlage (1900 Cent), EquiBill Manage 2900 Cent/Monat | Beispieldaten nutzen das verbindliche Sortiment und die Tarife aus `CLAUDE.md`, Kap. 5 (Manage 19/39/79 €/Monat) | Briefing-Beispiele widersprechen dem gültigen Sortiment; Preise müssen überall übereinstimmen |
| P2 | Kategorie-Beispiel „Business-Vorlagen“, Slug `business-vorlagen` | Kategorien Software/Business Tools/Marketing & Design mit Slugs `software`/`tools`/`design` | gültige Kategorien und heutige Filter-URLs der Website |
| P3 | Beispiel „Business Starter Kit“ | „Equestrian Business Kit“ mit denselben vier Dateien | gültiger Produktname |
| P4 | `preis_cent` ohne Angabe netto/brutto | `preis_cent` = Netto-Listenpreis | Netto ist laut Briefing Berechnungsgrundlage |
| P5 | Land „Deutschland“ | ISO-Code `DE` | eindeutig; Anzeige übernimmt die Anwendung |
| P6 | `zahlungsdatum` „darf bei Fehlschlag fehlen“ | gefüllt **genau dann**, wenn `succeeded` | eindeutige Regel |
| P7 | Folgeabrechnungen ohne Angabe der Bestellung | jede Folgeabrechnung = eigene Bestellung | Position braucht immer eine Bestellung |
| P8 | Ursprungsposition „zunächst“ ohne `abonnement_id` | Ursprungsposition bleibt dauerhaft ohne `abonnement_id` | keine nachträgliche Änderung gespeicherter Positionen |
| P9 | Kunden-Pflichtfelder nicht festgelegt | Anschrift in `kunden` optional, in `bestellungen` Pflicht; E-Mail nicht eindeutig | Datenschutz und fehlender Login (E8, E9) |
| P10 | Beziehungen 1:n | B1–B3, B6 als 1:0..n; B5 als 1:1..n | neue Datensätze haben noch keine Kinder; Bestellung hat mindestens eine Position |
| P11 | Bedeutung von `produktdateien.aktiv` offen | „freigegebener Bestandteil der Version“, unabhängig vom Verkaufsstatus der Version | historische Downloads dürfen nicht verloren gehen |
| P12 | Datentyp der Abo-Zeiträume offen | `DATE`, Periodenende einschließlich | reine Kalendertage |
| P13 | Prüfregeln „Version gehört zum Produkt“, „Abo passt zur Position“, „Erstattung gleiche Bestellung/Währung“ | als zusammengesetzte Fremdschlüssel | Datenbank prüft direkt, ohne Trigger |

**Hinweise auf Schwächen im Briefing:** Cent-Differenz bei Netto-Grundlage und Bruttoanzeige (Kap. 15.4, O6); Konflikt NOT NULL vs. Löschung (Kap. 16, O2); keine Rechnungsnummer trotz „historischer Rechnungsdaten“ (O3); Bedeutung von `menge` bei Abos (O12); „Rechnung“ in der Demo-Kasse ohne Gegenstück in `zahlungsart` (O9).

**Technische Prüfungen:**

- **Beispieldaten (ausgeführt am 01.12.2026):** Alle Beispieldaten aus Kap. 17 wurden in eine temporäre SQLite-Testdatenbank (nur im Arbeitsspeicher, außerhalb des Projekts, nicht Teil der Abgabe) mit den Fremdschlüsseln (inkl. zusammengesetzter), UNIQUE-Regeln, dem partiellen Index und den CHECK-Regeln dieses Dokuments eingespielt. Ergebnis: alle Datensätze angenommen, Fremdschlüsselprüfung ohne Fehler. Die tabellenübergreifenden Regeln T1–T10 und T14 wurden per Abfrage geprüft: keine Verstöße. 21 absichtlich falsche Datensätze (z. B. Version eines anderen Produkts, Menge 0, falsche Steuer, Erstattung einer fremden Bestellung, doppelte Transaktion, zweite aktive Version, Löschen eines Kunden mit Bestellungen) wurden alle abgelehnt. Vereinnahmte Beträge: 3900 / 12800 / 3900 / 0 Cent. Bildpfade der Beispieldaten existieren in `website/assets/images/fotos/`.
  **Grenzen der Prüfung:** SQLite ist **nicht** PostgreSQL. Nicht ausgeführt wurden: IDENTITY, `TIMESTAMPTZ`/`DATE`-Typen, Regex-CHECKs (`~`), `NUMERIC`-Rundung von PostgreSQL und Trigger. Die Rundung wurde in den Beispielen nachgerechnet; keiner der Werte endet genau auf ,5.
- **Mermaid-Prüfung:** Die Syntax wurde **manuell** gegen die Mermaid-Regeln für `erDiagram` geprüft (gültige Kardinalitätszeichen `||`, `|o`, `o|`, `o{`, `|{`; Schlüssel `PK`, `FK`, `UK`, kombiniert als `FK, UK`; Kommentare in Anführungszeichen; Selbstreferenz bei `zahlungen`; Bezeichner ohne Umlaute). Ein **Rendering wurde nicht durchgeführt**: Im Projekt ist kein Mermaid-Werkzeug installiert (kein Node.js, kein `mmdc`), und ein Test im Browser war in dieser Sitzung nicht möglich. Es wird also **nicht** behauptet, dass das Diagramm fehlerfrei dargestellt wird. Prüfen lässt es sich z. B. in der GitHub-Ansicht der Datei (privates Repository) oder in der Markdown-Vorschau eines Editors mit Mermaid-Unterstützung.

**Nicht verändert:** Website (`website/`), Corporate Design, Assets, bestehende Funktionen.

### Version 1.0.1 (01.12.2026, Tag 47, Bonus)

- **Keine strukturelle Änderung** (Tabellen, Spalten, Datentypen und Beziehungen unverändert).
- **Neu:** HTML-Ansicht `dokumentation/datenmodell/index.html` für Onboarding, externe Entwickler und Partner (ER-Diagramm, kurze Erklärung je Tabelle, Legende der Linienenden). Sie übernimmt den Mermaid-Text aus Kap. 10 wörtlich; bei Änderungen zuerst dieses Dokument anpassen, dann die Seite.
- **Mermaid-Rendering ausgeführt (01.12.2026):** Diagramm im Browser mit Mermaid 11.4.1 gezeichnet, ohne Fehlermeldung; 9 Tabellen, 13 Beziehungslinien, Marker für genau eins, null oder eins, null bis viele und eins bis viele vorhanden; Konsole ohne Fehler. Damit ist die Einschränkung „Rendering nicht durchgeführt“ aus Version 1.0 erledigt. Nicht geprüft: Darstellung in der GitHub-Ansicht.

### Version 1.1 (02.12.2026, Tag 48: Supabase, Login und Rollen)

**Strukturelle Änderungen** (vorher dokumentiert, dann umgesetzt; Sicherung der Fassung 1.0.1: `_archiv/_archiv_2026-12-02_vor-supabase/datenmodell.md`):

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä1 | `kunden.konto_id` (UUID, optional, eindeutig, FK → `auth.users.id`, SET NULL) | neue Spalte, neuer Fremdschlüssel F14, neue Beziehung B14 | E16, E19 |
| Ä2 | `kunden.rolle` (`customer`/`admin`, Standard `customer`) | neue Spalte | E17 |
| Ä3 | `kunden.vorname`, `nachname` von Pflicht auf **optional**; wenn gefüllt, nicht leer und höchstens 100 Zeichen | Regel gelockert, Längengrenze neu | E18 |
| Ä4 | Umsetzung von 5 Tabellen in Supabase; F7, F8 und T3 dort erst mit den zugehörigen Tabellen | Umfang der Umsetzung | E15 |
| Ä5 | Längengrenzen für `firma`, `strasse`, `ort` (100) und `hausnummer`, `postleitzahl` (10) | neue Prüfregel (Fund 1 aus dem letzten Check vor Supabase) | Schutz vor Missbrauch, weil Kunden diese Felder selbst ändern |
| Ä6 | Sicht `shop_produkte` (Brutto aus Netto, nur lesen) | neue Sicht, keine Tabellenänderung | E20 |

Keine destruktive Änderung: Keine Tabelle und keine Spalte entfällt, kein Datentyp wird verengt, keine Beziehung wird gelöst. Ä3 lockert eine Regel (mehr erlaubt als vorher); die Längengrenze betrifft nur neue Spalteninhalte, in Supabase gibt es noch keine Kundendaten.

**Angepasst:** Kopf, Kap. 1, 2, 4, 5 (107 Spalten), 6.3, 7 (`UUID`), 8.2 (F14), 9 (B14), 10 (ER-Diagramm mit `auth.users`), 12.3 (E1 ergänzt, E15–E19 neu), 13.1, 13.3, 14.1, 14.2, 16, 17.5, 20 (O13 teilweise erledigt), neues Kap. 22.

**Technische Prüfungen:**

- **Mermaid-Rendering (ausgeführt am 02.12.2026):** Fassung 1.1 auf `dokumentation/datenmodell/index.html` im Browser mit Mermaid 11.4.1 gezeichnet, Ansicht „Übersicht“ und „Alle Spalten“: 10 Tabellenkästen (9 Shop-Tabellen + `auth.users`), 14 Beziehungslinien, keine Fehlermeldung, Konsole ohne Fehler; kein horizontales Scrollen bei 320/390/768/1440 px. Ein erster Entwurf schrieb den Anzeigenamen direkt in die Beziehungszeile (`auth_users["auth.users"] |o--o| …`); das lehnt Mermaid 11.4.1 als Syntaxfehler ab. Korrigiert: Anzeigename in einer eigenen Zeile. Nicht geprüft: Darstellung in der GitHub-Ansicht.
- **SQL in Supabase (ausgeführt am 02.12.2026 von der Teilnehmerin im SQL Editor):**
  - `schema.sql` zweimal ausgeführt, beide Male „Success. No rows returned“ (wiederholbar bestätigt). `seed.sql` einmal ausgeführt, „Success“.
  - Table Editor: 5 Tabellen, `kategorien` 3 und `produkte` 8 Zeilen, Namen mit Umlauten und Gedankenstrich korrekt; `kunden`, `bestellungen`, `bestellpositionen` leer. 13 Zugriffsregeln.
  - Schema Visualizer: Tabellen und Fremdschlüssel wie im ER-Diagramm (B1, B4, B5, B6, B14 mit `auth.users.id`); `vorname`, `nachname`, `konto_id` optional, `konto_id` eindeutig; `produktversion_id` und `abonnement_id` ohne Verknüpfung (E15).
  - Test als Besucher (Run as `anon`, Rolle im Menü bestätigt): `produkte` liefert 8 verfügbare Produkte; `kunden` und `bestellungen` liefern `ERROR 42501: permission denied` (gewünscht). Den Hinweis von Supabase „GRANT SELECT … TO anon“ bewusst **nicht** befolgt.
  - **Zwischenfall beim Kopieren:** Der erste Lauf von `schema.sql` wurde mit falscher Zeichenkodierung in die Zwischenablage kopiert (Mac Roman statt UTF-8); dadurch hatten 3 Regelnamen mit Umlaut verunstaltete Zeichen (`√`). Tabellen, Spalten und Prüfregeln waren nicht betroffen (keine Umlaute in Namen). Die 3 Regeln wurden gezielt entfernt und beim zweiten Lauf mit richtigem Namen neu angelegt; `seed.sql` lief erst nach der Korrektur. Die Dateien im Projekt waren immer korrekt (UTF-8).
  - **Sicht `shop_produkte` (E20, dritter Lauf von `schema.sql`, „Success“):** als Besucher (`current_user = anon`) 8 Zeilen; `brutto_cent` 1900, 3900, 7900, 2900, 4900, 3900, 3900, 9900 = Website-Preise; `netto_cent + steuer_cent = brutto_cent`.
  - **Website (Teil C):** liest `shop_produkte` mit dem Publishable Key; über die Website als Besucher `kunden` und `bestellungen` → `42501 permission denied`. Beweis-Test der Teilnehmerin: Tournament Planner netto 2521 → Sicht brutto 3000 → Website 30 €; `verfuegbar = false` → im Shop ausgeblendet, Produktseite „derzeit nicht verfügbar“; danach zurückgesetzt (2437, true) und per Abfrage bestätigt.
  - **Konto und Admin (Teil D, ausgeführt am 03.12.2026 von der Teilnehmerin):** zwei Testkonten über `konto.html` registriert (erfundene Namen und Adressen); der Trigger legte je eine Zeile in `kunden` an (`rolle = customer`, `konto_id` gesetzt, `kunden.email` = Login-E-Mail). Adresse über „Mein Konto“ gespeichert und nach Neuladen aus der Datenbank gelesen. Rolle `admin` im SQL Editor über `auth.users` vergeben: genau 1 Zeile.
  - **Website als Kunde:** `admin.html` zeigt „Kein Zugriff“ (`ist_admin()` = falsch). **Als Admin:** 8 Produkte, 2 Kundenkonten; Tournament Planner netto 25,21 € → Sicht brutto 30 € → Shop 30 €; danach zurückgesetzt (24,37 € → 29 €).
  - **Härtetest im SQL Editor** (Run as `authenticated` mit dem jeweiligen Konto; Preis auf den eigenen Wert gesetzt, also ohne echte Änderung): Kunde sieht 1 Zeile in `kunden`, 8 Produkte, **0** Produkte geändert (Änderung von der Zugriffsregel blockiert, ohne Fehlermeldung); Admin sieht 2 Zeilen, 8 Produkte, 1 Produkt geändert.
  - **Beobachtung beim Test:** Ein Passwortmanager füllte das Anmeldeformular automatisch mit dem Admin-Konto aus; dadurch war zunächst unbemerkt der Admin angemeldet. Die Datenbank hat richtig entschieden. Lehre: beim Testen mit zwei Konten prüfen, wer unter „Mein Konto“ angemeldet ist, oder zwei Browser nutzen.
  - **Online (Teil E, 03.12.2026, GitHub Pages):** alle 12 Seiten laden ohne Konsolenfehler, Preise aus der Sicht `shop_produkte`; Test der Teilnehmerin mit beiden Konten bestanden (Anmelden, Adresse ändern, Kunde „Kein Zugriff“, Admin sieht 8 Produkte und 2 Konten mit geänderter Adresse).
  - **Noch nicht getestet:** Ändern von Preisen als Besucher über die Website (Test wurde aus Sicherheitsgründen nicht gegen die echte Datenbank ausgeführt; Besucher haben laut `schema.sql` kein Änderungsrecht).

---

### Version 1.2 (03.12.2026, Tag 48, Bonus: Bestellen als Gast)

**Strukturelle Änderungen** (vorher dokumentiert, dann umgesetzt; Sicherung der Fassung 1.1: `_archiv/_archiv_2026-12-03_vor-gastbestellung/datenmodell.md`):

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä7 | `kunden.email` höchstens 254 Zeichen | neue Prüfregel | E24 |
| Ä8 | Längengrenzen für `rechnung_vorname`, `rechnung_nachname`, `rechnung_firma`, `rechnung_strasse`, `rechnung_ort` (100) sowie `rechnung_hausnummer`, `rechnung_postleitzahl` (10) | neue Prüfregeln | E24 |
| Ä9 | Zahlenfolge `bestellnummer_folge` | neues Datenbankobjekt, keine Tabellenänderung | E22 |
| Ä10 | Funktion `bestellung_anlegen` mit Ausführungsrecht für Besucher und Angemeldete | neue Funktion, neues Recht; Tabellenrechte unverändert | E21, E23–E25 |
| Ä11 | Index auf `bestellungen.bestelldatum` | schnelleres Zählen für die Mengenbremse | E24 |

Keine destruktive Änderung: Keine Tabelle, Spalte oder Beziehung entfällt, kein Datentyp ändert sich. Ä7 und Ä8 verengen die erlaubten Werte; das SQL prüft vor dem Anlegen, ob vorhandene Zeilen die Grenzen einhalten (heute: keine Bestellungen, zwei Testkunden mit kurzen Adressen).

**Technische Prüfungen (ausgeführt am 03.12.2026 von der Teilnehmerin):**

- **SQL:** Teil 7 von `schema.sql` im SQL Editor ausgeführt, „Success“. Vorher letzter Check „wie ein Angreifer“ (Kap. 22.9), Fund 1 behoben.
- **Test A (Run as `anon`):** drei Bestellungen mit derselben erfundenen Gast-Adresse und absichtlich falschem Preis im Aufruf; jede Bestellung brutto 7700 Cent (Preise aus der Sicht, der falsche Preis wurde ignoriert). Die vierte Bestellung innerhalb von 60 Minuten → `EB_GRENZE`. Kontrollabfrage: 3 Bestellungen, Kunde mit `konto_id` leer (Gast), netto 6471 + Steuer 1229 = brutto 7700, Positionen 5800 und 1900 Cent.
- **Test B (Run as `anon`):** unbekannter Produktname → `EB_PRODUKT`, keine Bestellung angelegt.
- **Test C (Run as `anon`):** direktes Eintragen in `bestellungen` → `ERROR 42501: permission denied` (gewünscht; nur die Funktion darf schreiben).
- **Website (localhost):** Demo-Bestellung als Gast mit „Testdaten einfügen“ → Bestellnummer aus der Datenbank (`EB-2026-…`) auf der Bestätigung, Warenkorb danach leer. Angemeldet als Kunde: Prüfschritt zeigt „Du bist angemeldet: Die Bestellung wird deinem Konto zugeordnet.“, Bestellung angelegt. `admin.html` (als Admin) zeigt unter „Bestellungen“ beide Arten richtig als „Gast“ bzw. „Konto“.
- **Beobachtung:** Im Table Editor meldete `kunden` `42501`, solange oben noch die Rolle `anon` eingestellt war. Das ist richtig so; den Supabase-Hinweis „GRANT … TO anon“ bewusst nicht befolgt.
- **Online (GitHub Pages, nach Push von a36fcfd):** Gastbestellung über die veröffentlichte Website im privaten Fenster → Bestellnummer `EB-2026-…`, in der Abfrage im SQL Editor als „Gast“ sichtbar. Ein erster Versuch lief noch mit der alten Fassung aus dem Browser-Zwischenspeicher (Nummer `EB-DEMO-…`, nichts übertragen); Lehre: nach einem Update im privaten Fenster oder mit Cmd + Shift + R testen.

### Version 1.7 (09.12.2026, Chat-Kennzahlen in der Verwaltung)

**Änderung** (zuerst dokumentiert, dann umgesetzt: `schema.sql` Teil 12, danach Tab „Chatbot“ in `admin.html`). Grundlage: Wunsch der Teilnehmerin, die Chatbot-Daten sinnvoll im Admin-Dashboard zu zeigen; Entscheidung: nur Kennzahlen, keine Texte (E45).

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä28 | Neue Funktion `chat_auswerten(tage)` (`security definer`, prüft `ist_admin()`, liefert nur Summen: Kennzahlen, Anzahl je Status, Verlauf je Tag) | neue Funktion, Tabelle unverändert | E45, E46 |
| Ä29 | Ausführungsrecht der Funktion nur für `authenticated` (`revoke … from public, anon, authenticated`, dann `grant execute … to authenticated`) | neues Recht, nur auf die Funktion | E46 |
| Ä30 | Verwaltung (`admin.html`): neuer Tab „Chatbot“ mit Kennzahlen, Status-Tabelle und Verlauf; zeigt keine Fragen oder Antworten | Website | E45 |

Nicht destruktiv: keine Tabelle, Spalte, Prüfregel, kein Recht auf `chat_protokoll` und keine Zeile geändert. Die Aussage „Lesen nur im Dashboard“ (E39) gilt für **Texte** und für die **Tabelle** weiter; neu ist nur die Auswertung als Summen.

**Tests (10.12.2026, `supabase/tests_chat.sql`, Teil 12 im SQL Editor ausgeführt):** 5A (anon) Aufruf verboten: ok. 5B (authenticated, nicht Admin) `EB_ZUGRIFF`: ok. 5C (authenticated mit Admin-Konto): JSON mit `kennzahlen`, `status`, `verlauf`; 29 Anfragen (28 beantwortet, 1 Mengenbremse, 0 Fehler), 2 Gespräche, 82.110 Tokens ein und 3.240 aus, Kosten 9.843 Millionstel Dollar (352 je Antwort, 9.843 / 28 stimmt), Antwortzeit Mittel 1.514 ms, 95 % in 1.977 ms; alles an einem Tag (09.12.2026). Zahlen plausibel, nicht Zeile für Zeile mit dem Table Editor verglichen; `tage` = 14 (`EB_EINGABE`) nicht getestet. Tab „Chatbot“ in `admin.html` mit Anmeldung noch nicht angesehen.

### Version 1.13 (14.12.2026, CMS light, Baustein D: Einstellungen)

**Änderung** (zuerst dokumentiert; danach `schema.sql` Teil 18, `seed.sql`, Verwaltung, Website). Grundlage: `konzept-cms-light.md`, Entscheidungen der Teilnehmerin vom 14.12.2026: Kontakt-E-Mail und Fuß-Zusatzzeile, Demo-Hinweis ebenfalls änderbar, Wirkung nur auf Seiten mit Datenbankzugriff, Chat bleibt getrennt.

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä64 | Neue Tabelle `einstellungen` mit 3 Spalten, Prüfregel je Schlüssel und Trigger für `geaendert_am` (Kap. 6.15) | neue Tabelle, ohne Auswirkung auf vorhandene Tabellen | E75, E76, E77 |
| Ä65 | Rechte und Zugriffsregeln: alle lesen, nur der Admin ändert nur `wert`, niemand trägt ein oder löscht; `service_role` nichts (22.16) | neue Rechte | E77 |
| Ä66 | Startdaten: drei Zeilen (Demo-Hinweis aus dem HTML, Kontakt-E-Mail und Zusatzzeile leer) | Daten | E80 |
| Ä67 | Verwaltung: neuer Tab „Einstellungen“ (drei Felder mit Vorab-Prüfung) | Website | E77, E78 |
| Ä68 | Website: Demo-Hinweis ersetzt, Kontakt und Zusatzzeile werden im Fuß ergänzt, nur auf Seiten mit `data-banner`; HTML als Rückfall | Website | E78, E79 |
| Ä69 | ER-Diagramm (Kap. 10) um `einstellungen` ergänzt, ohne Beziehung; HTML-Ansicht nachziehen; `datenschutz.html` ergänzen und Stand-Datum setzen | Dokumentation | E80 |

**Status: Datenbankteil (Ä64–Ä66) am 14.12.2026 umgesetzt (`schema.sql` Teil 18 und Einstellungen-Startdaten in `seed.sql`, je im SQL Editor ohne Fehlermeldung) und getestet. Verwaltung, Website und HTML-Ansicht (Ä67–Ä69) ebenfalls am 14.12.2026 umgesetzt.**

**Prüfung Verwaltung und Website (14.12.2026):** Tab „Einstellungen“ ohne Login nur als Layout geprüft (1024 px, Knopf „Ursprünglichen Text einsetzen“ setzt den 242 Zeichen langen Originaltext ein, kein horizontales Scrollen, Konsole ohne Fehler). Startseite: Anfrage an `einstellungen` mit Status 200, Demo-Hinweis unverändert, Kontakt- und Zusatzzeile erscheinen nicht (Startwerte leer, wie vorgesehen). **Gestaltung von Kontakt- und Zusatzzeile nur mit von Hand eingesetzten Werten geprüft** (nicht über den Code-Pfad). **Nicht geprüft:** Speichern im Admin gegen die Datenbank, Anzeige mit echten Werten aus der Datenbank, Verhalten bei Datenbankausfall (nur im Code), 320, 768 und 1440 px.

**Tests (14.12.2026, `supabase/tests_cms.sql`, Rolle postgres; 18B und 18C melden ihr Ergebnis als rote Fehlermeldung und lassen keine Daten zurück):**
- **18V** (Vorher/Nachher): vorher `tabelle_einstellungen` NULL, 8 Produkte, Preissumme 32941, Prüfsumme `9fc860b9cec22aeb5f5f3cf6bdf5667c`, 17 Bestellungen, 36 Positionen, 2 Banner, 15 FAQ (Bildschirmfoto, alle acht Werte); nachher laut Teilnehmerin „alle gleich“ (Nachher-Zeile nicht als Bild vorgelegt).
- **18A** (nur lesen): von der Teilnehmerin als „Tabelle ok“ gemeldet (Spalten, Regeln, RLS, 2 Zugriffsregeln, Rechte; Ausgabe nicht im Wortlaut vorgelegt).
- **18D** (Startdaten): von der Teilnehmerin als „passt“ gemeldet (3 Zeilen, Demo-Hinweis gleich dem HTML-Text, die beiden anderen leer; Ausgabe nicht im Wortlaut vorgelegt).
- **18B** (Besucher, Kunde, Admin): von der Teilnehmerin als bestanden gemeldet, G1–G15 alle „ok“: alle lesen 3 Zeilen; Besucher und Kunde ändern 0 Zeilen und können nicht eintragen oder löschen; Admin ändert genau 1 Zeile, kann **nicht** eintragen, **nicht** löschen, `schluessel` und `geaendert_am` nicht ändern und den Demo-Hinweis nicht leeren. Ausgabe nicht im Wortlaut vorgelegt.
- **18C** (Prüfregeln): von der Teilnehmerin als bestanden gemeldet, H1–H8, I1–I8, J1–J5, K1–K3 abgelehnt; H9, H10, I9, I10, J6, J7 angenommen. Ausgabe nicht im Wortlaut vorgelegt.

### Version 1.12 (14.12.2026, CMS light, Baustein C: FAQ-Verwaltung)

**Änderung** (zuerst dokumentiert; danach `schema.sql` Teil 17, `seed.sql`, Verwaltung, Website). Grundlage: `konzept-cms-light.md`, Entscheidungen der Teilnehmerin vom 14.12.2026: Antwort als Text mit optional einem Link, Datenschutz-FAQ bleibt fest im HTML, FAQ auf Startseite und Software-Seite.

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä57 | Neue Tabelle `faq_eintraege` mit 10 Spalten, Prüfregeln und Trigger für `geaendert_am` (Kap. 6.14) | neue Tabelle, ohne Auswirkung auf vorhandene Tabellen | E69, E70 |
| Ä58 | Rechte und Zugriffsregeln: Besucher lesen nur sichtbare Zeilen; Admin liest, trägt ein, ändert, löscht; `service_role` nichts (22.15) | neue Rechte | E71 |
| Ä59 | Neue Sicht `faq_sichtbar` (sichtbare Zeilen, sortiert) | neue Sicht | E70, E71 |
| Ä60 | Startdaten: 15 Fragen aus dem HTML (`seed.sql`) | Daten | E74 |
| Ä61 | Verwaltung: neuer Tab „FAQ“ (anlegen, bearbeiten, Seite, Reihenfolge, sichtbar, löschen mit Rückfrage) | Website | E71, E72 |
| Ä62 | Website: FAQ-Bereiche von Startseite und Software-Seite aus der Datenbank, HTML als Rückfall; Markierung `data-faq-fest` für die Datenschutz-FAQ | Website | E72, E73 |
| Ä63 | ER-Diagramm (Kap. 10) um `faq_eintraege` ergänzt, ohne Beziehung; HTML-Ansicht nachziehen; `datenschutz.html` ergänzen und Stand-Datum setzen | Dokumentation | E74 |

**Status: Datenbankteil (Ä57–Ä60) am 14.12.2026 umgesetzt (`schema.sql` Teil 17 und FAQ-Startdaten in `seed.sql`, je im SQL Editor ohne Fehlermeldung) und getestet. Verwaltung, Website und HTML-Ansicht (Ä61–Ä63) ebenfalls am 14.12.2026 umgesetzt.**

**Prüfung Verwaltung und Website (14.12.2026):** Tab „FAQ“ ohne Login nur als Layout geprüft (Eintrag von Hand eingesetzt, 1024 px, Konsole ohne Fehler). Startseite und Software-Seite: Die Fragen kommen aus der Datenbank (Beleg: Linktexte „Zum Tarifvergleich“, „Zur interaktiven Demo“, „Zum Shop“ aus der Sicht statt aus dem HTML), Datenschutz-FAQ steht fest am Ende, Startseite 6 und Software-Seite 10 Fragen, kein horizontales Scrollen bei 1024 px, keine Konsolenfehler. **Nicht geprüft:** Speichern, Ein- und Ausblenden und Löschen im Admin gegen die Datenbank, Rückfall bei Seite ohne sichtbare Frage, Verhalten bei Datenbankausfall (nur im Code). Bei 320 px: Software-Seite mit 10 Fragen und der Tab „FAQ“ (Eintrag von Hand eingesetzt) ohne horizontales Scrollen; Startseite und Tab bei 768 und 1440 px nicht geprüft.

**Tests (14.12.2026, `supabase/tests_cms.sql`, Rolle postgres; 17B und 17C melden ihr Ergebnis als rote Fehlermeldung und lassen keine Daten zurück):**
- **17V** (Vorher/Nachher, Bildschirmfoto): vor Teil 17 `tabelle_faq` NULL, 8 Produkte, Preissumme 32941, Prüfsumme `9fc860b9cec22aeb5f5f3cf6bdf5667c`, 17 Bestellungen, 36 Positionen (Spalte `banner` im Bild abgeschnitten); nach Teil 17 laut Teilnehmerin „passt“ (Nachher-Zeile nicht als Bild vorgelegt).
- **17A** (nur lesen, Ausgabe im Wortlaut): 10 Spalten wie in Kap. 6.14, 7 Prüfregeln, RLS an, 5 Zugriffsregeln, `anon` nur `SELECT`, `authenticated` nur `SELECT` und `DELETE` (INSERT und UPDATE nur als Spaltenrechte, keine für `faq_id`, `erstellt_am`, `geaendert_am`), Sicht mit 5 Spalten. **Abweichung:** `service_role` hatte auf der Sicht `faq_sichtbar` die von Supabase automatisch vergebenen Reste REFERENCES, TRIGGER, TRUNCATE (kein SELECT); mit `revoke all … from service_role` entzogen (jetzt in `schema.sql` Teil 17), Gegenprobe: keine Zeile mehr für `faq_sichtbar`. Dieselben Reste stehen unverändert auf `banner_aktuell` und `shop_produkte` (ohne Wirkung, nicht angefasst). Die Anzeige `\n` in den Prüfregeln ist nur die Darstellung des SQL Editors (Beleg: die Startdaten mit „n“ und „r“ wurden angenommen).
- **17D** (Startdaten, Bildschirmfoto): 15 Zeilen (5 Startseite, 10 Software), alle sichtbar, keine doppelten Paare, keine spitzen Klammern, Datenschutz-FAQ 0, 4 mit Link, Reihenfolge 10–50 und 10–100.
- **17B** (Besucher, Kunde, Admin): E1–E15 im Wortlaut ok (Besucher sieht nur sichtbare Fragen, Entwurf auch direkt in der Tabelle unsichtbar, Eintragen, Ändern, Löschen verboten; Kunde sieht nur Sichtbares, ändert und löscht 0, Eintragen verboten; Admin sieht den Entwurf, trägt 1 ein, ändert 1, löscht 1). **E16** meldete zunächst „anderer Fehler“: `faq_id` ist `generated always as identity`, die Datenbank lehnt die Änderung schon vor der Rechteprüfung ab (Erwartung des Tests falsch, nicht die Datenbank). Test angepasst, E17 (`erstellt_am`) ergänzt; zweiter Lauf von der Teilnehmerin als „Alles ok“ gemeldet (E1–E17, Ausgabe nicht im Wortlaut vorgelegt).
- **17C** (Prüfregeln): von der Teilnehmerin als „Alles ok“ gemeldet, F1–F18 abgelehnt, G1–G6 angenommen (Ausgabe nicht im Wortlaut vorgelegt).

### Version 1.11 (14.12.2026, CMS light, Baustein A: Produktfelder)

**Änderung** (zuerst dokumentiert; danach `schema.sql` Teil 16, Verwaltung, Website). Grundlage: `konzept-cms-light.md`, Entscheidungen der Teilnehmerin vom 14.12.2026: Archivieren ohne neue Spalte, Sortierung nur für den Shop, Kennzeichen auf Shop-Karte und Produktseite.

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä50 | `produkte`: drei neue Spalten `sortierung`, `ist_neu`, `ist_bestseller` mit Standardwerten und Prüfregel (Kap. 6.2); Spaltenzahl Shop 107 → 110 | neue Spalten (`add column if not exists`), nicht destruktiv | E64 |
| Ä51 | Spaltenrechte `insert`/`update` für `authenticated` um die drei Spalten ergänzt (22.14) | Rechte, additiv | E68 |
| Ä52 | Sicht `shop_produkte` um die drei Spalten hinten ergänzt (22.7, 22.14) | Sicht (`create or replace`) | E68 |
| Ä53 | Einmalige Vorbelegung `sortierung` der 8 vorhandenen Produkte (nur wo noch 100) | Datenänderung, ohne Löschen | E66 |
| Ä54 | Verwaltung: Felder Sortierung, „Neu“, „Bestseller“ je Produkt; Schalter „im Shop sichtbar“ (= archiviert, wenn aus) | Website | E65–E67 |
| Ä55 | Website: Shop-Karten nach Sortierung, Marken „Neu“/„Bestseller“ auf Shop-Karte und Produktseite | Website | E66, E67 |
| Ä56 | ER-Diagramm (Kap. 10), Standardwerte (Kap. 14), Sicht (22.7), HTML-Ansicht nachziehen | Dokumentation | E64–E68 |

Nicht destruktiv: keine Spalte, Tabelle, Regel oder Zeile wird entfernt; nur Ä53 setzt einmalig Werte in der neuen Spalte. **Status: Datenbankteil (Ä50–Ä53) am 14.12.2026 umgesetzt (`schema.sql` Teil 16, im SQL Editor ohne Fehlermeldung) und getestet. Verwaltung, Website und HTML-Ansicht (Ä54–Ä56) ebenfalls am 14.12.2026 umgesetzt.**

**Prüfung Verwaltung und Website (14.12.2026):** Admin-Zeile (Reihenfolge, Marken, „im Shop sichtbar“, Anzeige „Archiviert“) ohne Login nur als Layout geprüft (Vorlage von Hand eingesetzt, 1024 px). Shop-Seite: Reihenfolge entspricht der Datenbank (10 bis 60 = bisherige Reihenfolge), keine Marken, Konsole ohne Fehler. **Nicht geprüft:** Speichern im Admin gegen die Datenbank, Umsortieren und Marken im Shop und auf den Produktseiten mit echten Werten, Kontrast und Umbruch der Marken bei 320 px, Ausfall der Datenbank (Rückfall: HTML-Reihenfolge, keine Marken, nur im Code geprüft).

**Tests (14.12.2026, `supabase/tests_cms.sql`, Rolle postgres; 16B und 16C melden ihr Ergebnis als rote Fehlermeldung und lassen keine Daten zurück):**
- **16V** (Vorher/Nachher, Bildschirmfoto): vor Teil 16 8 Produkte, Preissumme 32941, Prüfsumme `9fc860b9cec22aeb5f5f3cf6bdf5667c`, 17 Bestellungen, 36 Positionen; nach Teil 16 laut Teilnehmerin „alle gleich“ (Nachher-Zeile nicht als Bild vorgelegt). Damit sind Namen, Beschreibungen, Preise, Kategorien, Arten, Abrechnung und „verfuegbar“ der Produkte sowie Bestellungen und Positionen unverändert.
- **16A** (nur lesen, Bildschirmfotos, 22 Zeilen): die 8 Produkte mit Sortierung 10, 11, 12, 20, 30, 40, 50, 60, alle `neu=false best=false shop=true`; sechs Spaltenrechte `INSERT`/`UPDATE` für `authenticated`, kein Recht für `anon`; Prüfregel `produkte_sortierung_bereich` (0 bis 9999); Sicht mit den neuen Spalten an Position 13 bis 15 (`verfuegbar` ist Position 12); Spalten `boolean default false null:NO` bzw. `integer default 100 null:NO`. (Die Erwartung im Testkopf nannte irrtümlich Position 12 bis 14; die Ausgabe ist richtig.)
- **16B** (Besucher, Kunde, Admin): von der Teilnehmerin als bestanden gemeldet, C1–C12 alle „ok“: Besucher sieht über die Sicht nur verfügbare Produkte, ein archiviertes nicht, neue Spalten nie leer, Ändern verboten; Kunde ändert Kennzeichen und Sortierung bei 0 Produkten; Admin sieht auch das archivierte Produkt, ändert genau 1 Produkt, die Sicht zeigt die neuen Werte; Sortierung −1 und 10000 abgelehnt. Ausgabe nicht im Wortlaut vorgelegt.
- **16C** (Prüfregeln): von der Teilnehmerin als bestanden gemeldet, D1–D5 abgelehnt, D6–D8 angenommen, alle „ok“. Ausgabe nicht im Wortlaut vorgelegt.

### Version 1.10 (14.12.2026, CMS light, Baustein B: Banner)

**Änderung** (zuerst dokumentiert; danach `schema.sql` Teil 15, Verwaltung, Website). Grundlage: `konzept-cms-light.md`, Entscheidungen der Teilnehmerin vom 14.12.2026: genau ein Banner, nicht schließbar, drei feste Farben, Kurztext mit optionalem Link.

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä44 | Neue Tabelle `banner` mit 11 Spalten, Prüfregeln und Trigger für `geaendert_am` (Kap. 6.13) | neue Tabelle, ohne Auswirkung auf vorhandene Tabellen | E57 |
| Ä45 | Rechte und Zugriffsregeln: Besucher lesen nur aktuelle Zeilen; Admin liest, trägt ein, ändert, löscht; `service_role` nichts (22.13) | neue Rechte | E59, E61 |
| Ä46 | Neue Sicht `banner_aktuell` (höchstens eine Zeile, vier Spalten) | neue Sicht | E58, E59 |
| Ä47 | Verwaltung: neuer Tab „Banner“ (anlegen, bearbeiten, aktivieren, löschen mit Rückfrage) | Website | E60, E61 |
| Ä48 | Website: Hinweisstreifen oben auf Start-, Software-, Shop- und Produktseiten; drei Designs im Stylesheet | Website | E58, E60, E62 |
| Ä49 | ER-Diagramm (Kap. 10) um `banner` ergänzt, ohne Beziehung; HTML-Ansicht `dokumentation/datenmodell/index.html` nachziehen; Datenschutzerklärung (Absatz zu Preisen) ergänzen | Dokumentation | E57, E63 |

Nicht destruktiv: keine vorhandene Tabelle, Spalte, Regel oder Zeile wird geändert. **Status: Datenbankteil (Ä44–Ä46) am 14.12.2026 umgesetzt (`schema.sql` Teil 15, im SQL Editor ohne Fehlermeldung) und getestet. Verwaltung, Website, Datenschutzseite und HTML-Ansicht (Ä47–Ä49) ebenfalls am 14.12.2026 umgesetzt.**

**Prüfung Verwaltung und Website (14.12.2026):** Tab „Banner“ ohne Login geprüft (keine Konsolenfehler, Vorschau und Vorab-Prüfung, 320 px ohne seitliches Scrollen); mit Admin-Login hat die Teilnehmerin ein Banner angelegt (Bildschirmfoto der Liste mit Status „Wird angezeigt“). Website: der Streifen erscheint mit diesem Banner auf Startseite und Produktseite (relativer Pfad `../` und Link `https://` geprüft), Konsole ohne Fehler, 320 px ohne seitliches Scrollen. **Nicht geprüft:** Ausschalten, Bearbeiten und Löschen gegen die Datenbank, Software-, Shop- und die übrigen Produktseiten einzeln, Ablauf des Zeitraums, Ausfall der Datenbank (Rückfall nur im Code).

**Tests (14.12.2026, `supabase/tests_cms.sql`, Rolle postgres; 15A bis 15C melden ihr Ergebnis als rote Fehlermeldung und lassen keine Testdaten zurück):**
- **15A** (Besucher und Auswahl): von der Teilnehmerin als bestanden gemeldet, A1–A10 alle „ok“: Besucher sieht nur die 3 aktuellen von 6 Zeilen, Entwurf, Zukunft und abgelaufen sind unsichtbar, die Sicht liefert genau eine Zeile (Gleichstand: das neuere; höhere Priorität gewinnt; Ende in der Zukunft bleibt sichtbar), `anon` kann nicht eintragen, ändern, löschen, der Trigger setzt `geaendert_am`. Die Ausgabe liegt dem Protokoll nicht im Wortlaut bei.
- **15B** (Kunde und Admin): von der Teilnehmerin als bestanden gemeldet, B1–B13 alle „ok“: Kunde sieht 1 aktuelle Zeile, kann nicht eintragen, ändert und löscht 0 Zeilen; Admin sieht alle, trägt ein, ändert genau 1 Zeile, löscht genau 1 Zeile, kann `banner_id`, `erstellt_am` und `geaendert_am` nicht setzen. Ausgabe nicht im Wortlaut vorgelegt.
- **15C** (Prüfregeln): von der Teilnehmerin als bestanden gemeldet, C01–C21 abgelehnt und O01–O07 angenommen, alle „ok“. Ausgabe nicht im Wortlaut vorgelegt.
- **15D** (nur lesen, Bildschirmfoto der Teilnehmerin): `anon` nur `SELECT`; `authenticated` Tabellenrechte nur `DELETE`, `SELECT` (Einfügen und Ändern nur als Spaltenrechte, dort nicht aufgeführt, in 15B bewiesen); keine Zeile für `service_role` oder `PUBLIC`; RLS an; fünf Regeln mit den richtigen Rollen; Sicht mit `security_invoker=true`. Die Zeilen zu Spaltenrechten und Trigger lagen außerhalb des Bildausschnitts und wurden nicht gezeigt.

### Version 1.9 (10.12.2026, Tag 54: Kontaktformular im Chat)

**Änderung** (zuerst dokumentiert, dann umgesetzt: `schema.sql` Teil 14, danach Funktion `chat`, Chatfenster, Datenschutzseite und Tab „Chatbot“). Grundlage: Aufgabe Tag 54, Teil B und C (`_archiv/Tag54_Aufgabe_Chatbot_schaerfen.pdf`). Entscheidungen der Teilnehmerin 10.12.2026: Auslöser, Felder und Löschfristen wie in E52, E53, E55 vorgeschlagen („Alles so“). Sicherung der Fassung 1.8: Git-Commit 3856fa3 (Chat Fassung 1.1).

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä37 | Neue Tabelle `kontaktanfragen` mit 9 Spalten, Prüfregeln und Statusregel (Kap. 6.12) | neue Tabelle, ohne Auswirkung auf vorhandene Tabellen | E51, E53 |
| Ä38 | Rechte und Regeln: `service_role` trägt ein; Admin liest und setzt den Status (RLS mit `ist_admin()`); `anon` ohne Recht; kein Löschrecht (22.12) | neue Rechte | E54 |
| Ä39 | Täglicher Löschauftrag (erledigt 30 Tage, offen 90 Tage) | neuer Auftrag (Ausnahme zu 22.8) | E55 |
| Ä40 | Funktion `chat`: Antwortformat mit `aktion` (feste Liste), zweiter Weg zum Speichern einer Kontaktanfrage mit Prüfung und Mengenbremse; Fassung der Anweisung 1.2 | Funktion | E52, E56 |
| Ä41 | Chatfenster: zeigt das Kontaktformular bei `aktion = kontaktformular`; Hinweis auf Zweck und Datenschutz | Website | E52, E53 |
| Ä42 | Verwaltung (`admin.html`, `app.js` 10d): eigener Tab „Anfragen“ (statt Bereich im Tab „Chatbot“, damit Zahlen ohne Texte und Kontaktdaten getrennt bleiben) mit Filter Offen/Alle und Status ändern | Website | E54 |
| Ä43 | ER-Diagramm (Kap. 10) um `kontaktanfragen` ergänzt, ohne Beziehung; Entscheidungen E51–E56 | Dokumentation | E51–E56 |

Nicht destruktiv: keine vorhandene Tabelle, Spalte, Regel oder Zeile wird geändert. **Status: alles umgesetzt am 10.12.2026. Datenbankteil (Ä37–Ä39) getestet (7A–7D); Funktion `chat`, Chatfenster, Datenschutzseite und Verwaltung (Ä40–Ä42) online getestet, siehe unten.**

**Tests (10.12.2026, `supabase/tests_chat.sql`, Tests 7A–7D; Teil 14 lief im SQL Editor ohne Fehlermeldung, `cron.schedule` gab die Auftragsnummer 4 zurück):**
- **7A** (als `service_role`, Funktion `chat`): von der Teilnehmerin als bestanden gemeldet; die Ausgabe liegt dem Protokoll nicht im Wortlaut bei. Geprüft werden G1–G13: gültige Anfragen angenommen, zu kurzer Name, E-Mail ohne `@` und mit Leerzeichen, zu kurzes und zu langes Anliegen, Sonderzeichen in der Bestellnummer, „erledigt“ ohne Zeitpunkt und unbekannter Status abgelehnt, Zählen erlaubt, Ändern und Löschen verboten.
- **7B** (Besucher, Kunde, Admin, Ausgabe im Wortlaut): H1 und H2 `anon` Lesen und Eintragen verboten · H3 Kunde sieht 0 Zeilen · H4 Kunde ändert 0 Zeilen · H5 und H6 Kunde Löschen und Eintragen verboten · H7 Admin sieht die Anfrage · H8 Admin ändert genau 1 Zeile (Status) · H9 Admin kann den Text nicht ändern · H10 Admin Löschen verboten. **Alle zehn „ok“.**
- **7C** (nur lesen): Löschauftrag `kontaktanfragen-nach-frist-loeschen` und Row Level Security an der Tabelle; von der Teilnehmerin als bestanden gemeldet, Ausgabe nicht im Wortlaut vorgelegt.
- **7D** (Löschfristen, Ausgabe im Wortlaut): K1 genau 2 von 4 Testanfragen bleiben · K2 es sind die richtigen („Zwei“, erledigt vor 29 Tagen, und „Vier“, offen seit 89 Tagen). **Beide „ok“.**
- Alle Tests ohne Spuren (rote Meldung macht rückgängig).

**Tests Funktion, Website und Verwaltung (10.12.2026):**
- **Chatfenster lokal** (Vorschau, Antwort der Funktion im Browser **simuliert**, nur die Oberfläche geprüft): Formular erscheint bei `aktion = kontaktformular`, Fokus im Namensfeld (Fehler gefunden und behoben: Fokus sprang zurück ins Fragefeld); Prüfungen leer, ohne Häkchen, falsche E-Mail, Sonderzeichen in der Bestellnummer mit passender Meldung; gültiges Absenden sendet nur `gespraech_id` und `kontaktanfrage` (kein Verlauf); im Browser-Speicher kein Formularinhalt; 320 px in Variante Noir ohne horizontales Scrollen; keine Konsolenfehler.
- **Online** (nach Push auf `main` und Deploy der Funktion Fassung 1.2): Testfragen T1–T8 (u. a. T7 „unzufrieden“ → Formular, T8 Preisfrage → kein Formular) und Absenden in `kontaktanfragen` von der Teilnehmerin als bestanden gemeldet; die Ausgaben liegen diesem Protokoll nicht im Wortlaut bei. Ein Direktaufruf der Funktion von Claude scheiterte am Schlüssel im Aufruf („Invalid API key“, vom Tor von Supabase, nicht von der Funktion) und wurde nicht weiterverfolgt.
- **Verwaltung, Tab „Anfragen“:** Besucher ohne Login: Bereich verborgen, keine Konsolenfehler (von Claude geprüft). Admin sieht die Anfrage und setzt „erledigt“ und „wieder öffnen“: von der Teilnehmerin als bestanden gemeldet; Gegenprobe als Kunde („Kein Zugriff“) siehe Teilnehmerin, Ausgabe nicht im Wortlaut.

### Version 1.8 (10.12.2026, Kosten-Dashboard für den Chatbot)

**Änderung** (zuerst dokumentiert, dann umgesetzt: `schema.sql` Teil 13, danach Funktion `chat`, Chatfenster und Tab „Chatbot“). Grundlage: Folie „Was das Kosten-Dashboard zeigen muss“ (sechs Punkte). Abgleich vor der Umsetzung: Punkt 5 (Fehler) war schon vollständig, Punkt 1, 2, 3, 4 und 6 fehlten ganz oder teilweise. Entscheidungen der Teilnehmerin 10.12.2026: Monatsbudget 5 US-Dollar, Seite und grobe Geräteart protokollieren (E48).

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä31 | `chat_protokoll`: sechs neue Spalten `modell`, `anweisung_version`, `seite`, `geraet`, `tokens_cache_lesen`, `tokens_cache_schreiben` (alle nullable, ältere Zeilen NULL) | neue Spalten (`add column if not exists`), nicht destruktiv | E47 |
| Ä32 | `chat_protokoll`: Prüfregeln für die neuen Spalten (Zeichen und Längen, `geraet` nur `handy`/`computer`, Cache-Tokens 0 bis 200000) und `chat_protokoll_zusatz_je_status` (nur bei `ok` gefüllt); Spaltenrechte unverändert (Tabellenrecht der Rolle `service_role` gilt auch für neue Spalten) | neue Regeln auf neue Spalten | E47 |
| Ä33 | Funktion `chat_auswerten(tage)` ersetzt (`create or replace`, gleiche Unterschrift, gleiche Rechte): zusätzlich Kosten heute und im Monat, Hochrechnung, Budget, Kosten je Gespräch, Tokens mit Cache, Fragen und Gespräche je Tag, Antworten je Seite und Geräteart, Anteil ohne Antwort, Kosten je Modell und je Fassung der Anweisung | geänderte Funktion, nur Summen | E49 |
| Ä34 | Funktion `chat`: schreibt Modell, Fassung der Anweisung (`ANWEISUNG_VERSION`), Cache-Tokens, Seite und Geräteart; Seite wird gegen eine feste Liste geprüft | Funktion | E47, E48, E50 |
| Ä35 | Chatfenster: schickt Dateipfad der Seite und `handy`/`computer` mit; Hinweis im Chat und Datenschutzseite nennen es | Website | E48 |
| Ä36 | Verwaltung (`admin.html`): Tab „Chatbot“ zeigt Kostenübersicht mit Budget, Kosten je Gespräch, Tokens, Nutzung (Gespräche und Fragen je Tag, Seiten, Geräte), Fehler und Ablehnungen sowie Kosten je Modell und Anweisungsfassung | Website | E49 |

Nicht destruktiv: keine Spalte entfernt oder verengt, keine Zeile gelöscht oder geändert, keine Rechte erweitert. Die Aussage „Lesen nur im Dashboard“ (E39) gilt weiter; die Verwaltung sieht nur Summen (E45, E46). Neu erfasst werden nur Seitenpfad und `handy`/`computer` (E48). **Status: Datenbankteil umgesetzt und getestet (10.12.2026); Funktion `chat` und Website folgen.**

**Tests (10.12.2026, `supabase/tests_chat.sql`, Teil 13 im SQL Editor als `postgres` ausgeführt):** Kontrollabfrage: alle sechs neuen Spalten vorhanden (vier `text`, zwei `integer`). 6A (service_role): G1 und G2 gültige Zeilen mit und ohne neue Spalten angenommen, G3–G11 alle Regelverstöße abgelehnt (Modell bei Fehler, Seite bei Ablehnung, Gerät `tablet`, Seite mit `@`, mit Parameter und Anker, mit 61 Zeichen, Modell mit Großbuchstaben, negative Cache-Tokens, Fassung mit 21 Zeichen): alle ok. 6B (authenticated mit Admin-Konto): alle elf Schlüssel vorhanden; Zahlen schlüssig (60 Antworten in 10 Gesprächen, 20.191 Millionstel Dollar, 2.019 je Gespräch, Hochrechnung 65.953 passt zu etwa 9,5 vergangenen Tagen); Seiten, Geräte, Modelle und Anweisungen erscheinen für die älteren Zeilen als „(ohne Angabe)“. 6C (postgres): Monatskosten, Tageskosten, Anzahl und vergangene Tage stimmen mit der Funktion überein. 6D: 5A (anon) Aufruf verboten, 5B (authenticated, nicht Admin) `EB_ZUGRIFF`: beide ok. **Funktion `chat` (10.12.2026, lokal über `http://localhost:8743`, deployt):** Eine Frage auf der Startseite und eine auf `produkte/rider-portfolio.html` wurden beantwortet; die Zeilen in `chat_protokoll` haben `modell` = `claude-haiku-5-5`, `anweisung_version` = `1.0`, `geraet` = `computer`, beide Cache-Werte 0 und `seite` = `index.html` bzw. `produkte/rider-portfolio.html`: stimmt. **Online (10.12.2026, 13:07 Uhr, GitHub Pages, Admin-Konto):** Tab „Chatbot“ zeigt alle sechs Bereiche mit Werten. Von Hand nachgerechnet, alles schlüssig: Monatskosten 0,0220 $ = 0,0122 $ (heute) + 0,0098 $ (gestern); 66 Antworten = 62 ohne Angabe + 4 mit Seite und Gerät (je 2 Computer und Handy); 60 + 6 Antworten bei Modell und Anweisungsfassung (zwei Antworten mit Modell, aber ohne Seite und Gerät stammen aus einem Test mit noch zwischengespeichertem altem `app.js`); Fehleranteil 3 von 69 Anfragen = 4,3 %; Hochrechnung 0,0715 $ passt zu etwa 9,5 Tagen; Eingabe- und Ausgabe-Tokens ergeben nach der Formel die Monatskosten. Lehre: nach einem Push neue Skripte im privaten Fenster oder mit ⌘ ⇧ R testen (Zwischenspeicher bis 10 Minuten). Nicht getestet: `tage` = 14 (`EB_EINGABE`, über die Seite nicht erreichbar, nur 7 und 30).

### Version 1.6 (09.12.2026, Tag 53: Chatbot im Shop, Protokoll)

**Änderung** (zuerst dokumentiert, dann umgesetzt: `schema.sql` Teil 11 lief am 09.12.2026 im SQL Editor, Tests siehe unten). Grundlage: Aufgabe Tag 53 (`_archiv/Tag53_Aufgabe_Chatbot_im_Shop.pdf`) und `chatbot-regeln.md`. Sicherung der Fassung 1.5: Git-Commit 2135459.

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä23 | Neue Tabelle `chat_protokoll` mit 10 Spalten, Prüfregeln je Status und Sicherheitsnetz gegen E-Mail und Telefonnummern in der Frage (Kap. 6.11) | neue Tabelle, ohne Auswirkung auf vorhandene Tabellen | E36, E37 |
| Ä24 | Rechte: nur `service_role` schreibt und liest; `anon` und `authenticated` ohne Recht, Row Level Security an, keine Zugriffsregel (22.11) | neue Rechte | E39 |
| Ä25 | Täglicher Löschauftrag für Zeilen älter als 30 Tage | neuer Auftrag (Ausnahme zu 22.8) | E40 |
| Ä26 | ER-Diagramm (Kap. 10) um `chat_protokoll` ergänzt, ohne Beziehung | Dokumentation | E36 |
| Ä27 | Entscheidungen E36–E44 (Protokoll, Ersetzen persönlicher Angaben, Rechte, Löschfrist, Kosten in Millionstel Dollar, Gesprächs-ID, Mengenbremse, Status) | Dokumentation | E36–E44 |

Nicht destruktiv: keine Tabelle, Spalte, Prüfregel, kein Recht und keine Zeile der bestehenden Tabellen geändert.

**Test (09.12.2026, `supabase/tests_chat.sql`, alles zurückgerollt, Tabelle danach leer):** Test 1 (anon) A1–A4 ok: nichts erlaubt. Test 2 (authenticated) B1–B4 ok: nichts erlaubt. Test 4 (postgres) D1–D7 ok: Row Level Security an, keine Zugriffsregel, anon und authenticated ohne Recht, service_role nur Lesen und Eintragen, Löschauftrag aktiv. Test 3 (service_role, per `set local role` aus dem SQL Editor, weil die Rolle dort nicht wählbar ist) C1–C15 ok: gültige Zeilen werden eingetragen, E-Mail, Telefon- und lange Nummern in `frage`, zu lange Texte, falsche Status und negative Kosten abgelehnt, Ändern und Löschen verboten. **Funktion lokal getestet (Port 8743, echte Funktion):** sechs Testfragen T1–T6 aus `chatbot-regeln.md` passend beantwortet; E-Mail-Adresse in der Frage stand im Protokoll als `[E-Mail entfernt]`; fremde Herkunft (`https://evil.example`) wird mit 403 abgelehnt; Kosten rund 300–420 Millionstel Dollar je Antwort. **Noch nicht getestet:** Mengenbremse (E43) mit echten Anfragen, Live-Test auf GitHub Pages.

**Offen vor dem Bauen (Stand beim Entwurf):** Preise je Million Tokens für `claude-haiku-5-5` aus der aktuellen Preisliste übernehmen (E41); Mengenbremse E43 durch die Teilnehmerin bestätigen lassen; Datenschutzseite um den Abschnitt Chatbot ergänzen (Empfänger Anthropic, Zweck, 30 Tage).

### Version 1.5 (09.12.2026, Kennzahl „Ansicht → Warenkorb“ je Sitzung)

**Änderung** (zuerst dokumentiert, Umsetzung in `schema.sql` Teil 10; Sicherung der Fassung 1.4: Git-Commit ea0512e). Grundlage: `implementierungsplan.md` v0.4, Entscheidung G.

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä21 | `statistik_auswerten` rechnet K9 „Ansicht → Warenkorb“ (gesamt und je Produkt) je Sitzung und liefert zusätzlich `ansicht_gelegt_anzahl` und `sitzungen_mit_ansicht` | Funktion ersetzt | E35 |
| Ä22 | ER-Diagramm (Kap. 10): `ereignisse.ereignis` „sieben erlaubte Namen“ statt „sechs“ (seit 1.4 nicht nachgezogen) | Dokumentation | E34 |

Nicht destruktiv: keine Tabelle, Spalte, Prüfregel, kein Recht und keine Zeile geändert.

**Technische Prüfungen (09.12.2026):**

- **SQL:** Teil 10 von der Teilnehmerin im SQL Editor ausgeführt, „Success“.
- **Nachgerechnet** (Abfrage im SQL Editor, nur lesen, letzte 30 Tage): 6 Sitzungen mit Produktansicht, davon 5 mit `add_to_cart` → 83,3 %; Tab „Statistik“ online zeigt 83,3 % (Werte bis dahin noch mit dem alten Erklärtext, neue `app.js` erst nach dem Push).
- **Löschauftrag (offen seit 1.3):** `ereignisse-nach-30-tagen-loeschen`, Zeitplan `15 3 * * *` (täglich 03:15 UTC), aktiv; laut `cron.job_run_details` 4 Läufe. Ältestes Ereignis vom 04.12.2026, daher wurde zu Recht noch nichts gelöscht; die Löschwirkung ist frühestens ab 04.01.2027 sichtbar.

### Version 1.4 (04.12.2026, Tag 50, Bonus: Kasse begonnen)

**Strukturelle Änderungen** (zuerst dokumentiert, Umsetzung in `schema.sql` Teil 9; Sicherung der Fassung 1.3: `_archiv/_archiv_2026-12-04_vor-statistik/datenmodell_v1.3.md`). Grundlage: `implementierungsplan.md` v0.2.

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä19 | Prüfregeln `ereignisse_name` und `ereignisse_felder_je_ereignis` erlauben zusätzlich `begin_checkout` (Felder wie `view_cart`) | erweiterte Prüfregeln, keine Spalte und keine Daten geändert | E34 |
| Ä20 | `statistik_auswerten` liefert zusätzlich K12, K13 und die Trichterstufe „Kasse begonnen“ | Funktion ersetzt | E34 |

Nicht destruktiv: Die Prüfregeln werden weiter, nicht enger; vorhandene Zeilen erfüllen sie weiterhin.

**Technische Prüfungen (04.12.2026; Skripte in `supabase/tests_statistik.sql`, jeweils rückgängig gemacht):**

- **SQL:** Teil 9 im SQL Editor ausgeführt, „Success“.
- **Test 1 (Run as `anon`):** sieben Ereignisse eintragbar (neu E7 `begin_checkout`); neu abgewehrt mit `23514`: Kasse mit leerem Warenkorb (V14), Kasse mit Produktname (V15); alle Abwehren aus 1.3 unverändert; Mengenbremse nach 7 + 293 = 300.
- **Nebenbefund:** Test 1 versehentlich als Admin ausgeführt: Lesen, Löschen und Auswertung sind für den Admin erlaubt (richtig), Zeitpunkt setzen, Ändern und alle Prüfregeln gelten auch für ihn.
- **Test 3 (Run as `authenticated`, Admin):** 7 Zeilen in 2 Sitzungen; `kasse_quote` 100 (2 von 2), `abbruch_kasse` 50 (1 von 2), Bestellquote 50, Trichter 2 → 1 → 1 → 2 → 1, von Hand nachgerechnet.
- **Website:** Tab „Statistik“ lokal mit 13 Karten und 5 Trichterstufen (leere Tabelle: überall „–“). Online als Besucher: in den Warenkorb, Warenkorb, „Demo-Bestellung absenden“ → 4 Ereignisse mit Status 201; Tab „Statistik“ (Teilnehmerin, Admin): Kasse begonnen 100 %, Abbruch in der Kasse 100 % (1 von 1), wie erwartet. Danach 4 Testereignisse gelöscht.
- **Hinweis:** Die Doku-Seite `dokumentation/datenmodell/` zeigt den Stand 1.3; der Bonus (1.4) ist dort noch nicht eingetragen. *Nachgezogen am 09.12.2026 mit Version 1.5.*

### Version 1.3 (04.12.2026, Tag 50: Statistik im Shop)

**Strukturelle Änderungen** (zuerst dokumentiert, Umsetzung folgt in `schema.sql` Teil 8; Sicherung der Fassung 1.2: `_archiv/_archiv_2026-12-04_vor-statistik/datenmodell.md`). Grundlage: `implementierungsplan.md` v0.1, freigegeben am 04.12.2026.

| Nr. | Änderung | Art | Entscheidung |
|---:|---|---|---|
| Ä12 | Tabelle `ereignisse` mit 11 Spalten und Prüfregeln je Ereignis (Kap. 6.10) | neue Tabelle, ohne Beziehung | E26–E28, E31 |
| Ä13 | Rechte: Eintragen (nur bestimmte Spalten) für Besucher und Angemeldete; Lesen und Löschen nur über Zugriffsregeln für den Admin | neue Rechte und Zugriffsregeln | E29 |
| Ä14 | Funktion `statistik_auswerten(tage)` | neue Funktion, nur für Angemeldete ausführbar, prüft `ist_admin()` | E29 |
| Ä15 | Täglicher Löschauftrag (30 Tage) und Index auf `erstellt_am` | Datenbankauftrag, Index | E30 |
| Ä17 | Mengenbremse: Trigger `ereignisse_mengenbremse` (300 pro Minute) | neuer Trigger | E33 |
| Ä18 | Produktnamen und Pfad nur mit erlaubten Zeichen (Fund 1 des letzten Checks, 22.10) | Prüfregeln in 6.10 enger | E31 |
| Ä16 | Kap. 4, 5, 10, 12.3, 20, 22 an die neue Tabelle angepasst | Dokumentation | – |

Keine destruktive Änderung an bestehenden Tabellen: Die neun Shop-Tabellen, ihre Spalten, Rechte und Beziehungen bleiben unverändert.

**Technische Prüfungen (ausgeführt am 04.12.2026 von der Teilnehmerin; Skripte in `supabase/tests_statistik.sql`, jeder Test macht am Ende alles rückgängig, es blieben keine Testdaten):**

- **SQL:** Teil 8 von `schema.sql` im SQL Editor ausgeführt, „Success“; Löschauftrag `ereignisse-nach-30-tagen-loeschen` mit Nummer 1 eingerichtet (`pg_cron` war verfügbar).
- **Test 1 (Run as `anon`):** alle sechs Ereignisse eintragbar. Abgewehrt mit `42501` (Rechte): Zeitpunkt selbst setzen, lesen, ändern, löschen, Auswertung aufrufen. Abgewehrt mit `23514` (Prüfregeln): unbekanntes Ereignis, `page_view` mit Produkt, Suchparameter im Pfad, E-Mail-Adresse als Produktname, Summe passt nicht zur Artikelliste, Zusatzfeld in der Artikelliste, einmalig und monatlich zugleich. Mengenbremse: nach 6 + 294 = 300 Einträgen `EB_GRENZE`.
- **Test 2 (Run as `authenticated`, Kunden-Konto, `ist_admin = false`):** eintragen ok; lesen **0** Zeilen (eigene 5 nicht sichtbar, kein Fehler); ändern und Zeitpunkt setzen `42501`; Auswertung `EB_ZUGRIFF`; löschen **0** Zeilen.
- **Test 3 (Run as `authenticated`, Admin-Konto, `ist_admin = true`):** lesen 5 Zeilen; ändern und Zeitpunkt setzen `42501` (auch der Admin nicht); Zeitraum 14 Tage `EB_EINGABE`; löschen 5 Zeilen. Auswertung für eine Testsitzung (Software-Seite → EquiBill Manage – Basic → Warenkorb → Bestellung), von Hand nachgerechnet: 1 Sitzung, 1 Seitenaufruf, 1 Produktansicht, Warenkorb-Quote 100 %, Bestellquote 100 %, Abbruch 0 %, Umsatz einmalig 0 und monatlich 1900 Cent, Trichter 1/1/1/1, je Produkt eine Zeile „EquiBill Manage“ (Tarif zusammengefasst), Verlauf 2026-12-04.
- **Website lokal (localhost, 04.12.2026):** Test 1 erster Besuch: Hinweis da, nichts im Browser gespeichert, keine Anfrage an Supabase. Test 2 Ablehnen: Warenkorb funktioniert, 0 Statistik-Anfragen. Test 3 Annehmen: alle sechs Ereignisse je einmal ausgelöst, jede Anfrage Status 201; Kontrolle im SQL Editor: 12 Zeilen, eine Besuchsnummer, `purchase` ohne Bestellnummer (Demo-Bestellung `EB-2026-000007` mit den erfundenen Testdaten der Kasse, bleibt als Testbestellung stehen). Test 4 Widerruf über den Fuß: danach 0 Ereignisse, Besuchsnummer gelöscht. Test 5 Nachzählen: Tab „Statistik“ (2 Sitzungen, 8 Seitenaufrufe, Warenkorb- und Bestellquote je 50 %, Abbruch 0 von 1, 29,00 € einmalig) von Hand bestätigt. Test 6: ohne Login „Bitte anmelden“, als Admin keine Ereignisse trotz Einwilligung (Produktseite und Warenkorb). Tastatur in den Tabs, 320/390/768/1440 px ohne seitliches Scrollen.
- **Gefunden und behoben beim Testen:** Die Variable des Einwilligungshinweises hieß wie das Häkchen der Demo-Kasse (`consent`); dadurch ließ sich nicht mehr bestellen. Umbenannt vor dem Veröffentlichen.
- **Testdaten gelöscht:** 16 Ereignisse (12 Testklicks, 4 Besucheraufrufe der Vorschau), danach veröffentlicht (`ca732e2`).
- **Online (GitHub Pages, 04.12.2026):** erster Besuch ohne Statistik-Anfrage, nur eigene Seite und Supabase geladen; Annehmen: 7 Ereignisse mit Status 201; Widerruf wirkt; 320 px ohne seitliches Scrollen (Datenschutz-, Verwaltungs-, Software-Seite, Hinweis auch in Noir). Tab „Statistik“ als Admin (Teilnehmerin, eigener Browser): 1 Sitzung, 3 Seitenaufrufe, 1 Produktansicht, Warenkorb-Quote 100 %, Bestellquote 0 %, Abbruch 100 % (1 von 1), wie erwartet; eigene Klicks als Admin nicht gezählt; als Kunde „Kein Zugriff“; Webbkoll ohne Befund (nach Angabe der Teilnehmerin bestanden).
- **Online-Testdaten gelöscht:** 7 Ereignisse (genau die Online-Testreise); die Statistik startet für die Kursgruppe bei null.
- **Mermaid-Rendering (ausgeführt am 04.12.2026):** Fassung 1.3 auf `dokumentation/datenmodell/index.html` (Seite auf Stand 1.3 nachgezogen, inkl. der Inhalte von 1.2) im Browser mit Mermaid 11.4.1 gezeichnet, Ansicht „Übersicht“ und „Alle Spalten“: 11 Tabellenkästen (9 Shop-Tabellen, `auth.users`, `ereignisse` als einzelner Kasten ohne Linie, mit allen 11 Spalten), 14 Beziehungslinien, keine Fehlermeldung, Konsole ohne Fehler; kein horizontales Scrollen bei 320/390/768/1440 px. Die „Übersicht“ entfernte bisher die ganzen Tabellenblöcke und hätte `ereignisse` (ohne Beziehung) weggelassen; jetzt bleibt je Block der Tabellenname stehen (`diagramm.js`). Nicht geprüft: Darstellung in der GitHub-Ansicht.
- **Noch offen:** Löschauftrag läuft erstmals in der Nacht (Prüfung später unter Integrations > Cron). *Geprüft am 09.12.2026, siehe Version 1.5.*

## 22. Umsetzung in Supabase

Seit Version 1.1 (Tag 48). Dieses Kapitel beschreibt, **was** in Supabase umgesetzt ist und **wer was darf**. Das SQL dazu steht in `supabase/schema.sql` (Tabellen, Trigger, Admin-Prüfung, Rechte, Zugriffsregeln) und `supabase/seed.sql` (Kategorien und Produkte). Reihenfolge bei Änderungen: erst dieses Dokument, dann das SQL, dann die Datenbank.

### 22.1 Umfang

| Angabe | Wert |
|---|---|
| Projekt | `equibill`, Region Central EU (Frankfurt), kostenloser Tarif |
| Tabellen in Supabase | `kategorien`, `produkte`, `kunden`, `bestellungen`, `bestellpositionen` (E15); seit 1.3 zusätzlich `ereignisse` (22.10); seit 1.6 geplant `chat_protokoll` (22.11) |
| Nur geplant | `zahlungen`, `produktversionen`, `produktdateien`, `abonnements` |
| Daten | nur Kategorien und Produkte aus Kap. 17.1 und 17.2; **keine** Beispielkunden oder -bestellungen. Kunden entstehen nur durch Test-Registrierungen und (seit 1.2) Test-Bestellungen mit erfundenen Angaben |
| Login | Supabase Auth (E-Mail und Passwort, mind. 8 Zeichen; E-Mail-Bestätigung im Kurs ausgeschaltet) |
| Schlüssel | In die Website darf nur der **Publishable Key**. Secret Key und Datenbank-Passwort nie (Website, Repository, Chat) |

### 22.2 Wer fragt die Datenbank?

| Rolle | Wer | Woran erkannt |
|---|---|---|
| Besucher (`anon`) | jeder, der nicht angemeldet ist | Anfrage ohne Zugangsschein |
| Kunde (`authenticated`) | jeder, der angemeldet ist | Zugangsschein; die Datenbank liest daraus die UUID (`auth.uid()`) |
| Admin | angemeldet **und** `kunden.rolle = 'admin'` | Prüffunktion `ist_admin()` (22.6) |

### 22.3 Rollen-Matrix (wer darf was)

| Tabelle | Besucher | Kunde | Admin |
|---|---|---|---|
| `kategorien` | sichtbare lesen (`sichtbar = true`) | sichtbare lesen | alle lesen |
| `produkte` | verfügbare lesen (`verfuegbar = true`) | verfügbare lesen | alle lesen, anlegen, ändern; **nicht löschen** (stattdessen `verfuegbar = false`, Kap. 16) |
| `kunden` | nichts | **nur die eigene** Zeile lesen; ändern nur `vorname`, `nachname`, `firma`, `kundentyp`, `strasse`, `hausnummer`, `postleitzahl`, `ort`, `land` | alle lesen |
| `bestellungen` | nichts | eigene lesen (über `kunden.konto_id`) | alle lesen |
| `bestellpositionen` | nichts | die der eigenen Bestellungen lesen | alle lesen |
| Funktion `bestellung_anlegen` (seit 1.2) | aufrufen (Gastbestellung) | aufrufen (Bestellung über das eigene Konto) | aufrufen |
| `ereignisse` (seit 1.3) | eintragen (nur Spalten `ereignis` bis `artikel`) | eintragen (wie Besucher) | lesen und löschen; die Website des Admins sendet nichts (E32) |
| `chat_protokoll` (seit 1.6) | nichts | nichts | nichts über die Website; schreibt nur die Funktion `chat`, liest nur das Dashboard (E39) |
| Funktion `chat_auswerten` (seit 1.7, E46) | nicht aufrufbar | aufrufen; ohne Admin-Rolle Ablehnung `EB_ZUGRIFF`, als Admin nur Summen (keine Texte) | aufrufen |
| Funktion `statistik_auswerten` (seit 1.3) | nichts | aufrufen, erhält aber nur „kein Zugriff“ | aufrufen, erhält die Kennzahlen |

**Bewusst niemand über die Website:** `rolle`, `konto_id`, `email`, `kunden_id`, `erstellt_am` ändern; Kunden löschen; Bestellungen direkt in die Tabellen schreiben, ändern oder löschen (angelegt werden sie seit 1.2 nur über die Funktion, 22.9); Rollen vergeben. Grundsatz: Jede Rolle bekommt nur, was sie für ihre Aufgabe braucht.

### 22.4 Zwei Schlösser

1. **Rechte (`grant`):** welche Rolle eine Tabelle überhaupt lesen oder ändern darf, beim Ändern auch nur bestimmte Spalten. Fehlt das Recht, meldet die Datenbank `permission denied`. Besucher (`anon`) bekommen nur Leserechte auf `kategorien` und `produkte`.
2. **Zugriffsregeln (Row Level Security, RLS):** welche **Zeilen** eine Anfrage sieht oder ändert. RLS ist auf allen fünf Tabellen an. Passt keine Regel, gibt es keine Zeile und **keinen** Fehler (bei Änderungen: 0 Zeilen geändert).

Beide gehören zusammen: Neue Supabase-Projekte geben keine Tabelle automatisch frei (Projekteinstellung „Grant API access“ aus, „RLS automatisch“ an).

### 22.5 Trigger beim Registrieren

Nach jeder neuen Registrierung (neue Zeile in `auth.users`) legt ein Trigger automatisch die passende Zeile in `kunden` an:

| Spalte | Wert |
|---|---|
| `konto_id` | UUID des neuen Login-Kontos |
| `email` | E-Mail-Adresse des Login-Kontos |
| `vorname`, `nachname` | aus den Registrierungsangaben (Schlüssel `vorname` und `nachname`); Leerraum am Rand entfernt (Leerzeichen, Tabulatoren, Zeilenumbrüche), nur Leerraum = leer (NULL), auf 100 Zeichen gekürzt (E18) |
| `rolle` | immer `customer`, egal was mitgeschickt wird (E17) |
| `kundentyp` | `private` (Standard) |
| übrige Spalten | leer, in „Mein Konto“ nachtragbar |

Der Trigger darf nie scheitern, weil sonst die ganze Registrierung scheitert. Er läuft mit den Rechten der Datenbank (`security definer`) und festem Suchpfad, damit niemand ihn über eigene Funktionen umlenken kann.

**Bekannte Grenze:** Ändert jemand später seine E-Mail beim Login-Dienst, wird `kunden.email` nicht automatisch angepasst (offen, O13).

### 22.6 Admin-Prüfung und Vergabe der Rolle

- **Prüffunktion `ist_admin()`:** gibt wahr zurück, wenn es zur angemeldeten Person (`auth.uid()`) eine Zeile in `kunden` mit `rolle = 'admin'` gibt. Die Zugriffsregeln für den Admin nutzen sie. Sie läuft mit den Rechten der Datenbank, damit die Regel auf `kunden` sich nicht selbst aufruft.
- **Vergabe:** nur die Betreiberin, mit einem Befehl im SQL Editor für ein bestimmtes Test-Konto. Der Befehl sucht das Konto über das **Login-Konto** (`konto_id` aus `auth.users`), nicht über `kunden.email`: Die E-Mail ist in `kunden` nicht eindeutig (E8), ein Befehl über die E-Mail könnte also mehrere Zeilen treffen. Über die Website gibt es dafür kein Recht (22.3).
- **Verwaltungsseite (seit 03.12.2026):** `website/admin.html` fragt `ist_admin()` und zeigt Nicht-Admins „Kein Zugriff“. Das ist Komfort, kein Schutz: Geschützt wird über Rechte und Zugriffsregeln (Härtetest in Kap. 21). Der Admin trägt den **Nettopreis** (`preis_cent`) ein; den Bruttopreis rechnet die Sicht `shop_produkte` (22.7).

### 22.7 Sicht `shop_produkte`: Preise für die Anzeige (seit 1.1, E20)

Die Website liest Produkte **nicht** direkt aus `produkte`, sondern aus der Sicht `shop_produkte`. Eine Sicht ist eine gespeicherte Abfrage: Sie speichert keine eigenen Daten, sondern rechnet bei jeder Anfrage frisch aus `produkte` und `kategorien`.

| Spalte | Herkunft |
|---|---|
| `produkt_id`, `name`, `beschreibung`, `produktart`, `abrechnungsart`, `abrechnungsintervall`, `verfuegbar` | aus `produkte` |
| `sortierung`, `ist_neu`, `ist_bestseller` (seit 1.11, hinten angefügt) | aus `produkte` |
| `kategorie_slug` | aus `kategorien.slug` (z. B. `tools`) |
| `netto_cent` | `produkte.preis_cent` |
| `mwst_satz` | fest `19.00` |
| `brutto_cent` | `round(netto_cent × (100 + mwst_satz) / 100)`, kaufmännisch gerundet wie `bestellpositionen.brutto_einzelpreis_cent` (Kap. 15) |
| `steuer_cent` | `brutto_cent − netto_cent` |

Beispiel: Tournament Planner, netto 2437 → brutto round(2437 × 1,19) = round(2900,03) = **2900** (29,00 €), Steuer 463.

**Rechte:** Besucher und Angemeldete dürfen die Sicht lesen. Weil sie mit den Rechten der fragenden Person läuft (`security_invoker = true`), gelten die Zugriffsregeln von `produkte` und `kategorien`: Besucher sehen nur verfügbare Produkte in sichtbaren Kategorien (passt zu T15), der Admin alle.

### 22.8 Grundsätze für das SQL

- **Wiederholbar:** `schema.sql` und `seed.sql` dürfen mehrfach laufen, ohne Fehler und ohne vorhandene Daten zu löschen oder zu überschreiben (`create table if not exists`, Regeln werden ersetzt, `seed.sql` legt nur fehlende Kategorien und Produkte an).
- **Grenze von `create table if not exists`:** Gibt es eine Tabelle schon, überspringt `schema.sql` sie ganz, auch wenn sich ihre Definition geändert hat. Spätere Änderungen an bestehenden Tabellen brauchen einen eigenen, geprüften Änderungsbefehl (`alter table …`), erst dokumentiert, dann ausgeführt.
- **Rechte nur aus `schema.sql`:** Jeder Lauf entzieht zuerst alle Rechte (`revoke all`) und vergibt dann genau die aus 22.3. Von Hand im Dashboard vergebene Rechte verschwinden dabei; das ist gewollt, die Datei ist die einzige Quelle für Rechte.
- **`seed.sql` nur beim Einrichten:** Der Seed erkennt Produkte am Namen. Hat der Admin ein Produkt umbenannt, würde ein neuer Lauf es unter dem alten Namen noch einmal anlegen. Deshalb nur in einem neuen Projekt ausführen, nicht nach Änderungen durch den Admin.
- **Keine Löschbefehle für Daten:** kein `drop table`, kein `delete`, kein `truncate`. **Ausnahmen:** der tägliche Löschauftrag für `ereignisse` älter als 30 Tage (seit 1.3, E30) und der für `chat_protokoll` älter als 30 Tage (seit 1.6, E40); sie laufen in der Datenbank, nicht beim Ausführen von `schema.sql`.
- **Geldbeträge** in ganzen Cent, `produkte.preis_cent` ist netto (E2); den Bruttopreis rechnet die Datenbank (Sicht `shop_produkte`, E20; bei Bestellungen die Funktion, E21).
- **Tabellenübergreifende Regeln (Kap. 13.2):** T1, T2 und T16 setzt seit 1.2 die Funktion `bestellung_anlegen` durch (22.9); T15 über die Zugriffsregeln. Nicht umgesetzt: T12 als Trigger (über die Website hat niemand Änderungsrechte auf Bestellungen, ändern ginge nur im SQL Editor) und T14 (keine Zahlungen).

### 22.9 Bestellen als Gast und mit Konto (seit 1.2, Bonus Tag 48)

Die Demo-Kasse legt Bestellungen über die Funktion **`bestellung_anlegen(positionen, rechnung)`** an (E21). Ablauf:

1. **Mengenbremse** prüfen (E24). Damit zwei gleichzeitige Aufrufe die Grenze nicht gemeinsam überschreiten, laufen Bestellungen nacheinander (Sperre für die Dauer der Transaktion).
2. **Eingaben prüfen** (E24); Leerraum am Rand wird entfernt, leere Firma = keine Firma.
3. Jedes Produkt in `shop_produkte` am **Namen** suchen, wie die Website (CLAUDE.md Kap. 14). Nicht gefunden oder nicht verfügbar: Ablehnung.
4. **Kunde** bestimmen: angemeldet → eigene Zeile; sonst neue Gast-Zeile (E23).
5. **Bestellnummer** ziehen (E22), dann Bestellung und Positionen anlegen. Beträge nach Kap. 15: je Position Steuer = round(Menge × Netto × 19 / 100), Gesamtpreis = Menge × Netto + Steuer; Bestellsummen = Summen der Positionen.
6. **Rückgabe** nur `bestellnummer` und `bruttobetrag_cent`.

Scheitert ein Schritt, wird **nichts** gespeichert (eine Transaktion). Ablehnungen kommen als kurze Kennung, die die Website auf Deutsch übersetzt: `EB_GRENZE` (Mengenbremse), `EB_EINGABE` (Angaben ungültig), `EB_PRODUKT` (Produkt nicht bestellbar), `EB_KONTO` (angemeldet, aber ohne Kundenzeile).

| Thema | Regel |
|---|---|
| Rechte | Besucher und Angemeldete dürfen nur die Funktion **ausführen**. Die Funktion läuft mit den Rechten der Datenbank (`security definer`, fester Suchpfad); Tabellenrechte und Zugriffsregeln bleiben unverändert. Auf die Zahlenfolge hat die Website keinen Zugriff |
| Lesen danach | Gäste können ihre Bestellung **nicht** abrufen, sie sehen nur die Bestätigung mit der Nummer (gewollt). Angemeldete lesen die eigenen Bestellungen, der Admin alle (Verwaltung, nur lesen) |
| Abos | EquiBill-Manage-Tarife werden als Position mit `historische_abrechnungsart = 'subscription'` und Intervall `monthly` gespeichert; ein Abo-Vertrag entsteht nicht (`abonnements` ist nur geplant, E15) |
| Datenschutz | Gäste hinterlassen Name, E-Mail und Anschrift in der Datenbank. In der Demo nur erfundene Daten (Hinweis in der Kasse). Ein echter Shop bräuchte ein Lösch- und Aufbewahrungskonzept (O2) |
| Offen | Gastbestellungen später einem Konto zuordnen (O13); vollständiger Schutz vor automatisierten Bestellungen (z. B. CAPTCHA) |

**Letzter Check vor dem Ausführen (03.12.2026):** Preise unterschieben, ausgeblendete Produkte bestellen, unzulässige Mengen, übergroße Eingaben, fremde Daten lesen, die Funktion umlenken, halbe Bestellungen erzeugen: abgewehrt. Behoben: **Fund 1** – Produktnamen sind in `produkte` nicht eindeutig; passt ein Name auf mehr als ein bestellbares Produkt, lehnt die Funktion ab (`EB_PRODUKT`), statt still eines mit womöglich anderem Preis zu nehmen. Bewusst nicht geändert (bekannte Grenzen der Demo):

- **Fund 2:** Wer die Gesamtgrenze (20 pro Stunde) ausschöpft, sperrt das Bestellen für alle bis zu einer Stunde. Preis der Entscheidung „streng“ (E24); dafür kann niemand die Datenbank fluten.
- **Fund 3:** Die Grenze je E-Mail verrät, ob mit einer Adresse in der letzten Stunde schon dreimal bestellt wurde. Bei erfundenen Daten unkritisch.
- **Fund 4:** Bestellnummern sind fortlaufend und verraten die Anzahl der Bestellungen zwischen zwei Käufen. Ein echter Shop würde zufällige Nummern nutzen.
- **Fund 5:** Gäste können eine fremde E-Mail-Adresse eintragen. Es wird keine E-Mail verschickt; ein echter Shop bräuchte eine Bestätigung per E-Mail (Double-Opt-in). In der Demo: Hinweis „nur erfundene Testdaten“.

### 22.10 Statistik: Tabelle `ereignisse` (seit 1.3, Tag 50)

Grundlage: `implementierungsplan.md`. Die Website meldet nach dem Ja im Banner sechs Ereignisse, seit 1.4 sieben mit `begin_checkout` (Kap. 6.10, E34); die Verwaltung zeigt im Tab „Statistik“ nur fertige Zahlen.

| Thema | Regel |
|---|---|
| Eintragen | Besucher (`anon`) und Angemeldete (`authenticated`) dürfen Zeilen eintragen, aber nur die Spalten `ereignis`, `sitzung`, `pfad`, `produkt`, `menge`, `einmalig_cent`, `monatlich_cent`, `artikel_anzahl`, `artikel`. Nummer und Zeitpunkt setzt die Datenbank. Die Website liest nach dem Eintragen nichts zurück |
| Lesen, Löschen | nur der Admin (Zugriffsregeln mit `ist_admin()`); Ändern darf niemand |
| Auswertung | Funktion `statistik_auswerten(tage)` mit `tage` = 7 oder 30. Läuft mit den Rechten der fragenden Person (`security invoker`), prüft zuerst `ist_admin()` und lehnt sonst mit `EB_ZUGRIFF` ab. Rückgabe: Kennzahlen K1–K11 (seit 1.4 zusätzlich K12, K13), Trichter (seit 1.4 mit Stufe „Kasse begonnen“), Zahlen je Produkt, die 10 häufigsten Seiten, Verlauf je Tag (Tag nach deutscher Zeit, `Europe/Berlin`). Die drei Tarife werden je Produkt unter „EquiBill Manage“ zusammengefasst, damit Ansichten und Warenkorb zusammenpassen; im Umsatz bleiben sie getrennt nach monatlich |
| Quoten | Grundlage immer Sitzungen (Kap. 2 des Plans); bei Grundlage 0 liefert die Funktion leer statt einer Division durch null |
| Speicherdauer | täglicher Auftrag löscht Zeilen älter als 30 Tage (E30) |
| Mengenbremse | höchstens 300 Ereignisse pro Minute insgesamt (E33), sonst `EB_GRENZE`; die Website zeigt dabei nichts an, der Shop läuft weiter |
| Grenzen | Jeder kann Ereignisse eintragen; die Prüfregeln begrenzen Art und Größe, verhindern aber keine absichtlich gefälschten Zahlen. Die Bremse wirkt für alle zusammen, nicht je Absender, weil es keine Kennung gibt (O14). Bots werden nicht herausgefiltert |

**Letzter Check vor dem Ausführen (04.12.2026, durch Lesen; eine Test-Datenbank war lokal nicht vorhanden):** Zeitpunkt oder Nummer selbst setzen, als Besucher oder Kunde lesen, ändern oder löschen, die Auswertung ohne Admin aufrufen, falsche Ereignisnamen, unpassende Felder je Ereignis, übergroße oder falsch aufgebaute Artikellisten, Summen, die nicht zur Liste passen, Suchparameter im Pfad, die Funktionen über eigene Tabellen umlenken (fester Suchpfad): abgewehrt. Behoben: **Fund 1** – Produktname und Pfad waren freier Text; jetzt nur erlaubte Zeichen, sodass z. B. keine E-Mail-Adresse hineinpasst. **Fund 2** – keine Obergrenze; jetzt Mengenbremse (E33). Bewusst nicht geändert (bekannte Grenzen der Demo):

- **Fund 3:** Jeder kann erfundene Ereignisse eintragen, auch `purchase`, und so Quoten und Demo-Umsatz verfälschen. Ein `purchase` direkt aus `bestellung_anlegen` würde das verhindern, bräuchte aber die Sitzungsnummer in der Bestellung, also genau die Verbindung zur Person, die Entscheidung C ausschließt.
- **Fund 4:** Sitzungsnummern wählt der Browser; viele erfundene Nummern blähen die Zahl der Sitzungen auf (begrenzt durch die Bremse).
- **Fund 5:** Wer die Bremse ausschöpft, stoppt bis zu einer Minute die Statistik für alle (Preis von E33).
- **Fund 6:** Ob die Prüfregeln nur Lücken lassen, die hier beschrieben sind, wird erst der Test in Supabase zeigen (Tests A–F beim Ausführen).

### 22.11 Chatbot: Tabelle `chat_protokoll` und Funktion `chat` (seit 1.6, Tag 53)

Grundlage: Aufgabe Tag 53, `chatbot-regeln.md`. Die Website schickt Fragen an die Supabase-Funktion `chat` (Edge Function). Die Funktion ruft die Claude API auf (Modell `claude-haiku-5-5`) und protokolliert jede Antwort in `chat_protokoll` (Kap. 6.11). **Status: dokumentiert, noch nicht umgesetzt.**

| Thema | Regel |
|---|---|
| Schlüssel | `ANTHROPIC_API_KEY` liegt **nur** als Secret bei Supabase (Dashboard, Edge Functions, Secrets), nie in einer Datei, im Repository, in einem Prompt oder Screenshot |
| Wer ruft auf | Besucher und Angemeldete über die Website; die JWT-Prüfung der Funktion ist laut Aufgabe ausgeschaltet („Verify JWT with legacy secret“ aus). Schutz stattdessen: CORS nur für die Adresse der Website (E43), Längen- und Verlaufsgrenzen, Mengenbremse, Ausgabenlimit im Anthropic-Konto |
| Kostenbremse | höchstens 500 Zeichen je Frage, nur die letzten 10 Nachrichten des Gesprächs, kurze Antworten (`max_tokens` klein), Modell Haiku 5.5; alles **in der Funktion** erzwungen, nicht nur im Browser |
| Wissen | Systemanweisung aus `chatbot-regeln.md`; Produktliste (Name, Bruttopreis, Verfügbarkeit) liest die Funktion aus der Sicht `shop_produkte`, keine zweite Preisliste im Code |
| Protokoll schreiben | nur die Funktion, mit der Rolle `service_role` (Schlüssel als automatisch bereitgestelltes Secret der Funktion, nie in der Website) |
| Protokoll lesen | Texte nur im Dashboard (Table Editor); `anon`, `authenticated` und Admin der Website haben kein Recht auf die Tabelle (E39). Seit 1.7: Admin sieht in `admin.html` nur Summen über die Funktion `chat_auswerten` (E45, E46) |
| Personenbezug | E-Mail und Telefon werden vor Speichern **und** vor dem Senden an Claude ersetzt (E38); Hinweis im Chat vor der ersten Frage: KI, keine persönlichen Daten eingeben, 30 Tage Speicherdauer |
| Speicherdauer | täglicher Löschauftrag nach 30 Tagen (E40) |
| Datenschutzseite | `datenschutz.html` bekommt einen Abschnitt Chatbot (Empfänger Anthropic, Zweck, Speicherdauer; „Beispiel, nicht rechtlich geprüft“) |

**Kosten-Dashboard (seit 1.8, E47–E50):** `chat_protokoll` bekommt sechs Spalten (Modell, Fassung der Anweisung, Seite, Geräteart, zwei Cache-Zähler); `chat_auswerten` rechnet daraus Kosten heute und im Monat mit Hochrechnung und Budget (5 $), Kosten je Gespräch, Tokens, Nutzung, Fehleranteil sowie Kosten je Modell und je Anweisungsfassung. Wer die Systemanweisung ändert, zählt `ANWEISUNG_VERSION` in `index.ts` hoch.

**Letzter Check vor dem Ausführen** (nach dem Schreiben des SQL, Test als `anon` und `authenticated`): Lesen, Eintragen, Ändern und Löschen ohne Recht · Status `ok` ohne Texte oder Tokens · Status `zu_lang` mit Texten · zu lange Texte · Funktionen über eigene Tabellen umlenken.


### 22.12 Kontaktformular: Tabelle `kontaktanfragen` (seit 1.9, Tag 54)

Grundlage: Aufgabe Tag 54, Teil B und C. Die Funktion `chat` meldet dem Chatfenster mit `aktion = kontaktformular`, dass ein Formular erscheinen soll (E52). Das Formular schickt die Angaben an dieselbe Funktion, die sie prüft und mit `service_role` in `kontaktanfragen` (Kap. 6.12) einträgt. **Status: Tabelle, Rechte, Regeln und Löschauftrag in Supabase umgesetzt und getestet (10.12.2026); Funktion, Chatfenster, Datenschutzseite und Verwaltung seit 10.12.2026 ebenfalls umgesetzt (Kap. 21, Version 1.9).**

| Rolle | `select` | `insert` | `update` | `delete` |
|---|---|---|---|---|
| `anon` (Besucher) | nein | nein | nein | nein |
| `authenticated` (Kunde) | Recht ja, Regel lässt **0 Zeilen** durch | nein | Recht auf `status` und `erledigt_am`, Regel lässt **0 Zeilen** durch | nein |
| `authenticated` mit Rolle `admin` | alle Zeilen (Regel: `ist_admin()`) | nein | nur `status` und `erledigt_am` | nein |
| `service_role` (Funktion `chat`) | ja (Mengenbremse) | ja | nein | nein |
| Löschauftrag (`pg_cron`, Eigentümer) | – | – | – | nur nach Frist (E55) |

| Thema | Regel |
|---|---|
| Zwei Schlösser | Rechte (`grant`) **und** Zugriffsregeln (RLS) auf der Tabelle (22.4); Admin-Prüfung über `public.ist_admin()` (22.6) |
| Eintragen | nur über die Funktion `chat`, nie direkt aus dem Browser: Längen, E-Mail-Format und Mengenbremse (E56) an einer Stelle erzwungen; die Datenbank prüft zusätzlich mit Prüfregeln (Sicherheitsnetz) |
| Anzeigen | Verwaltung liest mit dem Login des Admins direkt die Tabelle (Regel greift); Ausgabe nur mit `textContent`, nie als HTML (OWASP LLM05) |
| Speicherdauer | erledigt 30 Tage, offen 90 Tage (E55) |
| Datenschutz | Abschnitt in `datenschutz.html#chatbot` und Hinweis im Formular ergänzen: Zweck, Empfänger (nur der Shop, keine KI-Verarbeitung der Formulardaten), Speicherdauer; „Beispiel, nicht rechtlich geprüft“ |
| Daten | nur erfundene Testdaten (Hinweis im Formular) |

**Letzter Check vor dem Ausführen** (Test als `anon`, als `authenticated` ohne und mit Rolle `admin` und als `service_role`): Lesen, Eintragen, Ändern und Löschen je Rolle laut Tabelle · zu kurze und zu lange Felder · E-Mail ohne `@` · Status `erledigt` ohne Zeitpunkt · Funktionen über eigene Tabellen umlenken.

### 22.13 Banner: Tabelle `banner` und Sicht `banner_aktuell` (seit 1.10, CMS light, Baustein B)

Grundlage: `konzept-cms-light.md`. Die Website liest den Banner **nur** aus der Sicht `banner_aktuell` (Spalten `text`, `link_text`, `link_ziel`, `design`; höchstens eine Zeile, sortiert nach `prioritaet` absteigend, dann `banner_id` absteigend). Die Sicht läuft wie `shop_produkte` mit den Rechten der fragenden Person (`security_invoker = true`), deshalb gilt die Zugriffsregel der Tabelle.

| Rolle | `select` | `insert` | `update` | `delete` |
|---|---|---|---|---|
| `anon` (Besucher) | nur aktuelle Zeilen (Regel) | nein | nein | nein |
| `authenticated` (Kunde) | nur aktuelle Zeilen (Regel) | nein | nein | nein |
| `authenticated` mit Rolle `admin` | alle Zeilen (`ist_admin()`) | ja | ja | ja |
| `service_role` | nein | nein | nein | nein |

| Thema | Regel |
|---|---|
| Zwei Schlösser | Rechte (`grant`) **und** Zugriffsregeln (RLS), Admin-Prüfung über `public.ist_admin()` (22.6); Regeln für Besucher und Admin getrennt |
| „Aktuell“ | `aktiv` **und** `start_am <= now()` **und** (`ende_am` leer **oder** `ende_am > now()`), in der Besucher-Regel und in der Sicht (E59) |
| Eintragen und Ändern | nur der Admin, mit seinem Login direkt in die Tabelle; Prüfregeln der Datenbank sind das Sicherheitsnetz (Längen, Format des Links, Design aus fester Liste) |
| Anzeigen | Text nur mit `textContent`, Link nur nach erneuter Prüfung des Formats im Browser (E60) |
| Zeitzone | `timestamptz`; die Verwaltung zeigt und erfasst Zeiten in der Ortszeit des Browsers |
| Datenschutz | keine Personendaten; Absatz in `datenschutz.html` ergänzen (E63) |
| Daten | nur erfundene Demo-Texte |

**Letzter Check vor dem Ausführen** (Test als `anon`, als `authenticated` ohne und mit Rolle `admin`): Besucher sieht nur ein aktuelles Banner · `aktiv = false`, `start_am` in der Zukunft und `ende_am` in der Vergangenheit sind für Besucher unsichtbar (3 Gegenproben) · Priorität und Gleichstand wählen den richtigen Banner · Besucher und Kunde können nicht eintragen, ändern, löschen (0 Zeilen bzw. Fehler) · Admin kann eintragen, ändern, löschen · zu kurzer und zu langer Text, Link mit `javascript:`, `http://`, `..` und Link ohne Linktext werden abgelehnt · `ende_am` vor `start_am` und unbekanntes Design werden abgelehnt · keine Testdaten bleiben zurück (Tests rückgängig, `supabase/tests_cms.sql`).

### 22.14 Produktfelder: drei Spalten in `produkte` (seit 1.11, CMS light, Baustein A)

Grundlage: `konzept-cms-light.md`. Die Zugriffsregeln von `produkte` bleiben **unverändert** (Besucher: verfügbare Produkte lesen; Admin: alle lesen, anlegen, ändern; niemand löscht). Neu sind nur die Spaltenrechte und die Spalten der Sicht.

| Thema | Regel |
|---|---|
| Spaltenrechte | `grant insert` und `grant update` für `authenticated` auf `sortierung`, `ist_neu`, `ist_bestseller` (zusätzlich zu den bisherigen Spalten); ohne die Zugriffsregel „Admin ändert Produkte“ ändert ein Kunde 0 Zeilen |
| Sicht | `shop_produkte` bekommt `sortierung`, `ist_neu`, `ist_bestseller` hinten angefügt; die Website sortiert danach (E66) |
| Anzeige | Marken „Neu“ und „Bestseller“ nur auf Shop-Karte und Produktseite, Text fest im Code (E67) |
| Archivieren | `verfuegbar = false` (E65) |
| Vorbelegung | einmalig, nur wo `sortierung` noch 100 ist (E66); wiederholbar |
| Datenschutz | keine Personendaten, kein neuer Dienst, kein Browser-Speicher: keine Änderung an `datenschutz.html` nötig |

**Letzter Check vor dem Ausführen** (Test als `anon`, als `authenticated` ohne und mit Rolle `admin`): Besucher sieht die neuen Spalten über die Sicht nur bei verfügbaren Produkten · Besucher und Kunde ändern 0 Zeilen und bekommen bei Spaltenänderung ohne Regel einen Fehler bzw. 0 Zeilen · Admin ändert `sortierung`, `ist_neu`, `ist_bestseller` · `sortierung` −1 und 10000 werden abgelehnt · NULL in den neuen Spalten wird abgelehnt · vorhandene Produkte, Preise und Bestellungen sind unverändert (Zeilenzahl, Preise vor und nach) · keine Testdaten bleiben zurück (`supabase/tests_cms.sql`, Tests 16A bis 16D).

### 22.15 FAQ: Tabelle `faq_eintraege` und Sicht `faq_sichtbar` (seit 1.12, CMS light, Baustein C)

Grundlage: `konzept-cms-light.md`. Die Website liest die FAQ **nur** aus der Sicht `faq_sichtbar` (Spalten `seite`, `frage`, `antwort`, `link_text`, `link_ziel`; nur `sichtbar = true`, sortiert nach `seite`, `sortierung`, `faq_id`). Die Sicht läuft mit den Rechten der fragenden Person (`security_invoker = true`), deshalb gilt die Zugriffsregel der Tabelle.

| Rolle | `select` | `insert` | `update` | `delete` |
|---|---|---|---|---|
| `anon` (Besucher) | nur sichtbare Zeilen (Regel) | nein | nein | nein |
| `authenticated` (Kunde) | nur sichtbare Zeilen (Regel) | nein | nein | nein |
| `authenticated` mit Rolle `admin` | alle Zeilen (`ist_admin()`) | ja | ja | ja |
| `service_role` | nein | nein | nein | nein |

| Thema | Regel |
|---|---|
| Zwei Schlösser | Rechte (`grant`) **und** Zugriffsregeln (RLS), Admin-Prüfung über `public.ist_admin()` (22.6); eintragen und ändern nur die redaktionellen Spalten (`seite`, `frage`, `antwort`, `link_text`, `link_ziel`, `sortierung`, `sichtbar`), nie `faq_id`, `erstellt_am`, `geaendert_am` |
| Eintragen und Ändern | nur der Admin, mit seinem Login direkt in die Tabelle; Prüfregeln sind das Sicherheitsnetz (Längen, Seite aus fester Liste, Linkformat, spitze Klammern) |
| Anzeigen | Frage und Antwort nur mit `textContent` (Absätze aus Leerzeilen), Link nur nach erneuter Prüfung des Formats im Browser (E72) |
| Rückfall | Keine sichtbare Zeile für die Seite oder keine Antwort: HTML bleibt (E73) |
| Datenschutz | keine Personendaten; Absatz in `datenschutz.html` ergänzen (E74) |
| Daten | nur erfundene Demo-Texte (Startdaten aus dem HTML, E74) |

**Geplante Tests** (`supabase/tests_cms.sql`, Reihe 17, als `anon`, als `authenticated` ohne und mit Rolle `admin`; rückgängig gemacht): **17V** Vorher/Nachher (nichts Vorhandenes verändert) · **17A** Struktur, Prüfregeln, Rechte, Sicht (nur lesen) · **17B** Besucher sieht nur sichtbare Zeilen, Entwurf unsichtbar (Gegenprobe) · Besucher und Kunde können nicht eintragen, ändern, löschen · Admin kann eintragen, ändern, löschen · **17C** zu kurze und zu lange Frage und Antwort, spitze Klammern, Zeilenumbruch in der Frage, unbekannte Seite, Link mit `javascript:`, `http://`, `..` und Link ohne Linktext, Sortierung −1 und 10000 werden abgelehnt · **17D** Startdaten: 15 Zeilen (5 und 10), keine doppelten Paare aus `seite` und `frage`, keine spitzen Klammern.

### 22.16 Einstellungen: Tabelle `einstellungen` (seit 1.13, CMS light, Baustein D)

Grundlage: `konzept-cms-light.md`. Die Website liest die Einstellungen **direkt aus der Tabelle** (Spalten `schluessel`, `wert`; höchstens drei Zeilen). Es gibt keine Sicht, weil jede Zeile bewusst öffentlich ist (E77).

| Rolle | `select` | `insert` | `update` | `delete` |
|---|---|---|---|---|
| `anon` (Besucher) | alle Zeilen | nein | nein | nein |
| `authenticated` (Kunde) | alle Zeilen | nein | nein | nein |
| `authenticated` mit Rolle `admin` | alle Zeilen | **nein** | nur Spalte `wert` | **nein** |
| `service_role` | nein | nein | nein | nein |

| Thema | Regel |
|---|---|
| Zwei Schlösser | Rechte (`grant`) **und** Zugriffsregeln (RLS), Admin-Prüfung über `public.ist_admin()` (22.6); Lesen für alle, Ändern nur für den Admin; **kein** Recht und keine Regel zum Eintragen oder Löschen |
| Schlüssel | feste Liste in der Prüfregel (E76); der Primärschlüssel verhindert doppelte Zeilen |
| Prüfung des Werts | je Schlüssel eine Prüfregel (6.15, E77, E78); der Demo-Hinweis muss „fiktiv“ und „Demo“ enthalten und darf nicht leer sein |
| Anzeigen | nur mit `textContent`; `mailto:` nur nach erneuter Prüfung des E-Mail-Formats im Browser; bei ungültigem Wert bleibt das HTML (E78) |
| Datenschutz | keine Personendaten, Absatz in `datenschutz.html` ergänzen (E80) |
| Daten | nur erfundene Demo-Texte; Kontakt-E-Mail nur eine erfundene Beispieladresse |

**Geplante Tests** (`supabase/tests_cms.sql`, Reihe 18, als `anon`, als `authenticated` ohne und mit Rolle `admin`; rückgängig gemacht): **18V** Vorher/Nachher (nichts Vorhandenes verändert) · **18A** Struktur, Prüfregeln, Rechte, Zugriffsregeln (nur lesen) · **18B** Besucher und Kunde lesen alle drei Zeilen, ändern 0 Zeilen, tragen nicht ein, löschen 0 Zeilen · Admin ändert genau 1 Zeile (nur `wert`), kann nicht eintragen, nicht löschen, `schluessel` und `geaendert_am` nicht ändern · **18C** Prüfregeln: Demo-Hinweis leer, zu kurz, ohne „fiktiv“, ohne „Demo“, mit spitzer Klammer, zu lang, mit Zeilenumbruch werden abgelehnt; E-Mail ohne `@`, mit Leerzeichen, mit zwei `@`, ohne Punkt, zu lang abgelehnt; leere E-Mail und leere Zusatzzeile angenommen; unbekannter Schlüssel abgelehnt · **18D** Startdaten: genau 3 Zeilen, Demo-Hinweis gleich dem HTML-Text, die beiden anderen leer.
