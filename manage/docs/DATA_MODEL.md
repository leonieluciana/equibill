# EquiBill Manage – Datenmodell

Version 0.1.1 · Stand 02.12.2026 · Status: **Entwurf** (MVP 0.1)

Dieses Dokument beschreibt die fachliche Datenstruktur von **EquiBill Manage** (Pferde, Kunden, Leistungen, Turniere, Abrechnung). Es ist **eigenständig** und vom Shop-Datenmodell (`/datenmodell.md`) getrennt: Der Shop verkauft Produkte an Kundinnen und Kunden von EquiBill; Manage verwaltet den Betrieb einer Berufsreiterin und ihre eigenen Kundinnen und Kunden. Beide Bereiche haben andere Begriffe, andere Regeln und andere Lebenszyklen.

> **Wichtig:** Das Modell ist ein Entwurf für das MVP. Im MVP liegen die Daten als erfundene Demodaten im Browser (Kap. 9). Es gibt **keine** Tabellen in Supabase und es wird keine bestehende Tabelle verändert. Steuer- und rechnungsrechtliche Regeln (UStG, GoBD, E-Rechnung) sind **nicht geprüft** (Kap. 11).

---

## 1. Grundentscheidungen

| Nr. | Entscheidung | Begründung |
|---|---|---|
| M1 | **Tabellen- und Spaltennamen englisch** (`horses`, `service_entries`), Oberfläche deutsch | Wie im Projektauftrag vorgegeben; klare Abgrenzung zu den deutschen Shop-Tabellen (`kunden`, `produkte`), damit nichts verwechselt wird. In Supabase später in einem eigenen Schema `manage`. |
| M2 | **Jede Tabelle trägt `organization_id`** (Mandant), auch Kindtabellen | Mandantentrennung mit einer einzigen, einfachen Regel (Row Level Security: „gehört die Zeile zu einem Betrieb, in dem ich Mitglied bin?“). Fremdschlüssel prüfen zusätzlich, dass Eltern und Kind zum selben Betrieb gehören (Kap. 6). |
| M3 | **Primärschlüssel `uuid`** | Kann im Browser erzeugt werden (Demodaten, später Offline-Erfassung im Stall) und verrät nichts über die Anzahl der Datensätze. |
| M4 | **Geld in ganzen Cent** (`integer`, Suffix `_cents`) | Keine Gleitkommafehler. Gleiche Regel wie im Shop. |
| M5 | **Steuersatz in Basispunkten** (`tax_rate_bp`, `1900` = 19,00 %) | Ganze Zahl; in der Datenbank später gleichwertig `numeric(5,2)`. |
| M6 | **Menge in Tausendsteln** (`quantity_milli`, `1500` = 1,5) | Mengen wie 1,5 Stunden oder 212 km ohne Gleitkomma. In der Datenbank später `numeric(10,3)`. |
| M7 | **Preise werden beim Erfassen eingefroren** | `service_entries` speichert Einzelpreis, Steuersatz und Beträge als Momentaufnahme. Spätere Preisänderungen (Katalog oder Vereinbarung) verändern keine erfassten Leistungen. |
| M8 | **Rechnungen sind Momentaufnahmen** | `invoices` und `invoice_items` speichern Empfänger, Absender, Pferdename, Texte und Beträge zum Zeitpunkt der Erstellung. Finalisierte Rechnungen werden nicht mehr verändert, sondern storniert (Kap. 5.4). |
| M9 | **Archivieren statt Löschen** | Pferde, Kunden, Leistungsarten mit Historie bekommen Status `archived`. Löschen ist nur erlaubt, solange nichts darauf verweist (Löschregel `RESTRICT`). |
| M10 | **„Überfällig“ wird berechnet, nicht gespeichert** | Ergibt sich aus Fälligkeitsdatum, Zahlungen und heutigem Datum. Ein gespeicherter Status würde veralten. |
| M11 | **Steuer je Position kaufmännisch gerundet** | Wie im Shop-Datenmodell (Kap. 15 dort). Ob die Rechnung stattdessen je Steuersatz gerundet werden muss, ist offen (O3). |

---

## 2. Übersicht der Tabellen

| Bereich | Tabelle | Zweck | MVP 0.1 |
|---|---|---|---|
| Mandant | `organizations` | Betrieb (Mandant) | Demo: 1 Betrieb |
| | `users` | Benutzerprofil (Anmeldung übernimmt später Supabase Auth) | Demo: 1 Person |
| | `organization_members` | Wer gehört mit welcher Rolle zu welchem Betrieb | Demo |
| | `organization_settings` | Betriebsprofil, Steuer, Zahlungsziel, Nummernkreis | ja |
| Stammdaten | `customers` | Kundinnen, Kunden, Firmen (Eigentümer, Rechnungsempfänger) | ja |
| | `horses` | Pferde | ja |
| | `horse_customer_relationships` | Eigentum und Rechnungsempfang je Pferd, mit Zeitraum | ja |
| Leistungen | `service_categories` | Leistungskategorien (Beritt, Training, Transport …) | ja |
| | `service_catalog` | Leistungskatalog mit Einheit und Standardpreis | ja |
| | `price_agreements` | Individuelle Preise je Pferd oder Kunde, mit Gültigkeit | ja |
| | `service_entries` | Erfasste Leistungen und weiterberechnete Auslagen | ja |
| | `recurring_services` | Wiederkehrende Leistungen (z. B. Vollberitt monatlich) | ja |
| Turniere | `tournaments` | Turniere | ja |
| | `tournament_participants` | Teilnehmende Pferde je Turnier | ja |
| | `expenses` | Gemeinsame Kosten (Startgeld, Transport, Hotel …) | ja |
| | `expense_allocations` | Verteilung einer Ausgabe auf Pferde | ja |
| Kalender | `calendar_events` | Trainings, Termine, Fristen | ja |
| Abrechnung | `invoices` | Rechnungen (Entwurf bis bezahlt/storniert) | ab Runde 4 |
| | `invoice_items` | Rechnungspositionen (Momentaufnahme) | ab Runde 4 |
| | `payments` | Zahlungseingänge | Runde 4 |
| Dokumente | `documents` | Dateien (Belege, Verträge, Fotos) | Metadaten |
| | `document_links` | Zuordnung eines Dokuments zu Pferd, Kunde, Turnier, Leistung oder Rechnung | Metadaten |
| Protokoll | `audit_logs` | Wer hat wann was geändert | ja (lokal) |

**Geprüft und bewusst nicht aufgenommen:**

- *Eigene Tabelle für Preisverläufe des Katalogs* – nicht nötig: Erfasste Leistungen frieren den Preis ein (M7), Änderungen am Katalog stehen im `audit_logs`. Vereinbarungen haben ohnehin `valid_from`/`valid_to`.
- *Turnierstarts/Prüfungen je Pferd* (Klasse, Platzierung) – Turnierhistorie zeigt im MVP Teilnahme und Kosten. Ergebnisse sind P2 (und dürfen nicht erfunden werden).
- *Shop-Bestellungen und Software-Abonnements* – gehören zum Shop (`bestellungen`, geplant `abonnements`). Verbindung später nur über `organizations.shop_customer_id` (P2, Kap. 10).

---

## 3. ER-Diagramm

Mermaid-Quelltext (Spalten gekürzt auf Schlüssel und wichtigste Felder). Das Rendering wurde in dieser Runde **nicht** getestet.

```mermaid
erDiagram
    organizations ||--|| organization_settings : "hat"
    organizations ||--o{ organization_members : "hat"
    users ||--o{ organization_members : "ist Mitglied"
    organizations ||--o{ customers : "verwaltet"
    organizations ||--o{ horses : "betreut"
    horses ||--o{ horse_customer_relationships : "hat"
    customers ||--o{ horse_customer_relationships : "ist Eigentuemer/Empfaenger"
    service_categories ||--o{ service_catalog : "gruppiert"
    service_catalog ||--o{ price_agreements : "wird vereinbart"
    horses |o--o{ price_agreements : "gilt fuer"
    customers |o--o{ price_agreements : "gilt fuer"
    service_catalog |o--o{ service_entries : "Vorlage fuer"
    service_categories ||--o{ service_entries : "ordnet"
    horses |o--o{ service_entries : "betrifft"
    customers ||--o{ service_entries : "wird berechnet an"
    price_agreements |o--o{ service_entries : "Preisquelle"
    recurring_services |o--o{ service_entries : "erzeugt"
    horses ||--o{ recurring_services : "hat"
    customers ||--o{ recurring_services : "zahlt"
    service_catalog ||--o{ recurring_services : "nutzt"
    tournaments ||--o{ tournament_participants : "hat"
    horses ||--o{ tournament_participants : "startet"
    tournaments |o--o{ expenses : "verursacht"
    expenses ||--|{ expense_allocations : "wird verteilt"
    horses ||--o{ expense_allocations : "traegt Anteil"
    expense_allocations ||--|| service_entries : "wird zu"
    tournaments |o--o{ service_entries : "gehoert zu"
    customers ||--o{ invoices : "erhaelt"
    invoices ||--|{ invoice_items : "enthaelt"
    service_entries |o--o| invoice_items : "wird abgerechnet in"
    invoices ||--o{ payments : "wird bezahlt durch"
    invoices |o--o{ invoices : "storniert"
    documents ||--o{ document_links : "ist zugeordnet"
    organizations ||--o{ calendar_events : "plant"
    horses |o--o{ calendar_events : "betrifft"
    organizations ||--o{ audit_logs : "protokolliert"

    organizations {
        uuid id PK
        text name
    }
    customers {
        uuid id PK
        uuid organization_id FK
        text last_name
        text status
    }
    horses {
        uuid id PK
        uuid organization_id FK
        text name
        text status
    }
    service_entries {
        uuid id PK
        uuid organization_id FK
        date service_date
        int quantity_milli
        int unit_price_cents
        int tax_rate_bp
        int net_cents
        int tax_cents
        int gross_cents
        text billing_status
        uuid invoice_id FK
    }
    invoices {
        uuid id PK
        uuid organization_id FK
        text invoice_number
        text status
        int gross_total_cents
    }
    invoice_items {
        uuid id PK
        uuid invoice_id FK
        uuid service_entry_id FK
        text horse_name_snapshot
        int net_cents
    }
```

Kardinalitäten in Worten:

- Ein Betrieb hat viele Kunden, Pferde, Leistungen, Rechnungen … Jede Zeile gehört zu genau einem Betrieb.
- Ein Kunde kann **mehrere Pferde** besitzen und/oder für mehrere Pferde Rechnungen erhalten; ein Pferd kann mehrere Eigentümer haben (Miteigentum) und hat **zu jedem Zeitpunkt genau einen** Rechnungsempfänger.
- Eine Leistung betrifft höchstens ein Pferd (betriebliche Leistungen ohne Pferd sind möglich) und genau einen Rechnungsempfänger.
- Eine Leistung steht in **höchstens einer** nicht stornierten Rechnung (Schutz vor Doppelabrechnung, Kap. 5.3).
- Eine Turnier-Ausgabe wird auf **mindestens ein** Pferd verteilt; jeder Anteil wird zu genau einer Leistung.

---

## 4. Tabellen im Einzelnen

Legende: **PK** Primärschlüssel · **FK** Fremdschlüssel · **P** Pflichtfeld (NOT NULL) · Alle Tabellen haben zusätzlich `created_at timestamptz P` und `updated_at timestamptz P` (nicht jedes Mal aufgeführt). Alle Fremdschlüssel: `ON DELETE RESTRICT`, sofern nicht anders genannt.

### 4.1 `organizations` – Betrieb (Mandant)

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `name` | text | P, 2–120 Zeichen | Anzeigename des Betriebs |
| `shop_customer_id` | uuid | optional, später FK auf Shop | Verbindung zum Shop-Kundenkonto (P2) |

### 4.2 `users` – Benutzerprofil

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK; später = `auth.users.id` | Kein Passwort hier – das verwaltet nur der Login-Dienst |
| `display_name` | text | P, 2–80 | |
| `email` | text | P, E-Mail-Format | Anzeige; maßgeblich ist der Login-Dienst |

### 4.3 `organization_members` – Mitgliedschaft und Rolle

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `organization_id` | uuid | PK (zusammen mit `user_id`), FK | |
| `user_id` | uuid | PK, FK → users | |
| `role` | text | P, CHECK in (`owner`, `admin`, `staff`, `accountant`) | `owner` darf alles; `staff` erfasst Leistungen, sieht keine Rechnungen (P2); `accountant` liest Abrechnung (P2) |

Regel: Jeder Betrieb hat mindestens einen `owner` (in der App und später per Trigger geprüft). Rollen werden nie über Registrierungsangaben vergeben (wie Kap. 18 der zentralen CLAUDE.md).

### 4.4 `organization_settings` – Einstellungen (1 : 1 zum Betrieb)

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `organization_id` | uuid | PK, FK | |
| `legal_name` | text | P | Name auf Rechnungen |
| `street`, `postal_code`, `city`, `country` | text | P; `country` ISO-Code `DE`/`AT`/`CH` | Anschrift |
| `email`, `phone`, `website` | text | optional, Formatprüfung | Kontakt |
| `tax_number` | text | optional | Steuernummer bzw. USt-IdNr. (nur Platzhalter in der Demo) |
| `small_business` | boolean | P, Standard `false` | Kleinunternehmerregelung (§ 19 UStG) – nur Merker, fachlich ungeprüft |
| `default_tax_rate_bp` | integer | P, 0–10000, Standard `1900` | Vorgabe für neue Leistungsarten |
| `default_payment_terms_days` | integer | P, 0–120, Standard `14` | Standard-Zahlungsziel |
| `bank_account_holder`, `bank_iban`, `bank_bic` | text | optional | **Nur Demo-Platzhalter** (`DE00 0000 …`); keine echte Bankverbindung |
| `invoice_number_prefix` | text | P, 1–10, Standard `RE` | Nummernkreis, z. B. `RE-2026-0001` |
| `next_invoice_number` | integer | P, ≥ 1 | Nächste laufende Nummer (wird beim **Finalisieren** vergeben, nicht beim Entwurf) |
| `invoice_footer_text` | text | optional | Freitext im Rechnungsfuß |
| `logo_document_id` | uuid | optional, FK → documents | Logo (P1) |

### 4.5 `customers` – Kundinnen, Kunden, Firmen

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `first_name` | text | optional, ≤ 80 | |
| `last_name` | text | ≤ 80 | |
| `company_name` | text | optional, ≤ 120 | |
| `street`, `postal_code`, `city` | text | für Rechnungen nötig (Unstimmigkeit, wenn leer) | Rechnungsanschrift |
| `country` | text | P, Standard `DE` | |
| `email` | text | optional, E-Mail-Format | |
| `phone` | text | optional, nur Ziffern, Leerzeichen, `+ ( ) / -` | |
| `payment_terms_days` | integer | optional, 0–120 | Leer = Standard aus Einstellungen |
| `notes` | text | optional, ≤ 2000 | |
| `status` | text | P, CHECK in (`active`, `archived`) | |

CHECK: `last_name` **oder** `company_name` muss gefüllt sein (eine Firma braucht keinen Personennamen).

### 4.6 `horses` – Pferde

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `name` | text | P, 1–80 | Rufname |
| `birth_year` | integer | optional, 1980 bis aktuelles Jahr | |
| `sex` | text | optional, CHECK in (`mare`, `gelding`, `stallion`) | Stute, Wallach, Hengst |
| `breed` | text | optional, ≤ 80 | Rasse/Zuchtverband |
| `location` | text | optional, ≤ 120 | Standort/Stall |
| `care_start` | date | optional | Betreuungsbeginn |
| `care_end` | date | optional, CHECK `care_end >= care_start` | Betreuungsende |
| `status` | text | P, CHECK in (`active`, `inactive`, `archived`) | `inactive` = vorübergehend nicht in Betreuung; `archived` = abgeschlossen, Historie bleibt |
| `photo_document_id` | uuid | optional, FK → documents | Profilbild |
| `notes` | text | optional | |

Eigentümer und Rechnungsempfänger stehen **nicht** im Pferd, sondern in `horse_customer_relationships` – weil sie auseinanderfallen und sich ändern können.

### 4.7 `horse_customer_relationships` – Eigentum und Rechnungsempfang

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `horse_id` | uuid | P, FK | |
| `customer_id` | uuid | P, FK | |
| `role` | text | P, CHECK in (`owner`, `billing`) | Eigentümer bzw. Rechnungsempfänger |
| `valid_from` | date | P | |
| `valid_to` | date | optional, ≥ `valid_from` | leer = gilt weiterhin |

Regeln:
- Je Pferd und Tag **genau ein** Rechnungsempfänger (`role = 'billing'`); Zeiträume dürfen sich nicht überschneiden (später: Ausschluss-Constraint `EXCLUDE USING gist (horse_id WITH =, daterange(valid_from, valid_to) WITH &&) WHERE role = 'billing'`).
- Wechselt der Empfänger, wird die alte Zeile beendet (`valid_to`) und eine neue angelegt – nichts wird überschrieben.
- Miteigentum mit Anteilen (z. B. 50 / 50 abrechnen) ist **P2** (O2).
- **Korrektur statt Wechsel** (seit 0.1.1): Liegt das Wechseldatum am oder vor dem Beginn der geltenden Zuordnung, wird nur der Kunde ersetzt (es gab noch keinen Tag mit der alten Zuordnung). Schließt die korrigierte Zuordnung nahtlos an eine frühere desselben Kunden an, werden beide zusammengeführt.
- **Betreuungsbeginn vorverlegt** (seit 0.1.1): Die jeweils erste Zuordnung beginnt dann ebenfalls früher, damit jeder Tag der Betreuung einen Rechnungsempfänger hat.
- Bereits erfasste Leistungen behalten ihren Rechnungsempfänger (`service_entries.customer_id` ist eine Momentaufnahme).

### 4.8 `service_categories` – Leistungskategorien

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `name` | text | P, 1–60, eindeutig je Betrieb | z. B. Beritt, Transport |
| `kind` | text | P, CHECK in (`service`, `expense`) | eigene Leistung oder weiterberechnete Auslage |
| `sort_order` | integer | P | Reihenfolge |
| `status` | text | P, (`active`, `archived`) | |

### 4.9 `service_catalog` – Leistungskatalog mit Standardpreis

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `category_id` | uuid | P, FK | |
| `name` | text | P, 1–80 | z. B. „Vollberitt“ |
| `unit` | text | P, CHECK in (`month`, `session`, `hour`, `day`, `km`, `flat`, `piece`) | Monat, Einheit, Stunde, Tag, km, Pauschale, Stück |
| `default_price_cents` | integer | optional, ≥ 0 | **Netto**-Standardpreis; leer = Preis wird beim Erfassen eingegeben |
| `tax_rate_bp` | integer | P, 0–10000 | |
| `status` | text | P, (`active`, `archived`) | |

### 4.10 `price_agreements` – individuelle Preise

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `service_id` | uuid | P, FK → service_catalog | |
| `horse_id` | uuid | optional, FK | Preis gilt für dieses Pferd |
| `customer_id` | uuid | optional, FK | Preis gilt für alle Pferde dieses Kunden |
| `price_cents` | integer | P, ≥ 0 | Netto |
| `valid_from` | date | P | |
| `valid_to` | date | optional | |
| `note` | text | optional | z. B. „Treuerabatt 2026“ |

CHECK: genau eines von `horse_id` / `customer_id` ist gefüllt (`num_nonnulls(horse_id, customer_id) = 1`). Zeiträume derselben Kombination dürfen sich nicht überschneiden.

**Preisfindung** (Funktion `resolvePrice` in `app/js/domain/pricing.js`), am Leistungsdatum:
1. Vereinbarung für **Pferd** und Leistung → 2. Vereinbarung für **Kunde** und Leistung → 3. **Standardpreis** des Katalogs → 4. kein Preis (muss eingegeben werden; im Monatsabschluss als Unstimmigkeit gemeldet).

Eine Preisänderung = alte Vereinbarung mit `valid_to` beenden, neue mit `valid_from` anlegen. Bereits erfasste Leistungen bleiben unverändert (M7).

### 4.11 `service_entries` – erfasste Leistungen und Auslagen (Kern)

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `service_date` | date | P | Leistungsdatum (für Rechnungen relevant) |
| `category_id` | uuid | P, FK | |
| `service_id` | uuid | optional, FK | Katalog-Vorlage; leer = freie Leistung |
| `horse_id` | uuid | optional, FK | |
| `customer_id` | uuid | P, FK | Rechnungsempfänger (**beim Erfassen** aus der Beziehung übernommen, danach änderbar, solange offen) |
| `description` | text | P, 1–200 | Text für die Rechnung |
| `quantity_milli` | integer | P, > 0 | Menge × 1000 |
| `unit` | text | P, wie `service_catalog.unit` | Momentaufnahme |
| `unit_price_cents` | integer | P, ≥ 0 | Netto-Einzelpreis, **Momentaufnahme** |
| `tax_rate_bp` | integer | P, 0–10000 | Momentaufnahme |
| `net_cents` | integer | P, CHECK `= round(quantity_milli × unit_price_cents / 1000)` | |
| `tax_cents` | integer | P, CHECK `= round(net_cents × tax_rate_bp / 10000)` | |
| `gross_cents` | integer | P, CHECK `= net_cents + tax_cents` | |
| `price_source` | text | P, CHECK in (`horse_agreement`, `customer_agreement`, `catalog`, `manual`, `allocation`) | Woher kam der Preis – macht die Berechnung nachvollziehbar |
| `price_agreement_id` | uuid | optional, FK | bei Vereinbarung |
| `recurring_service_id` | uuid | optional, FK | wenn aus wiederkehrender Leistung erzeugt |
| `recurring_period` | text | optional, `JJJJ-MM` | Monat, für den erzeugt wurde |
| `tournament_id` | uuid | optional, FK | Bezug zum Turnier |
| `expense_allocation_id` | uuid | optional, FK, UNIQUE | wenn aus Kostenverteilung entstanden |
| `billing_status` | text | P, CHECK in (`unbilled`, `drafted`, `billed`, `void`) | offen · im Rechnungsentwurf · abgerechnet · verworfen |
| `invoice_id` | uuid | optional, FK → invoices | Rechnung, in der die Leistung steht |
| `receipt_document_id` | uuid | optional, FK → documents | Beleg |

Regeln:
- **Bearbeiten/Löschen** nur bei `billing_status = 'unbilled'`. Bei `drafted` erst aus dem Entwurf nehmen; bei `billed` nur über Storno der Rechnung.
- Konsistenz: `billing_status in ('drafted','billed')` ⇔ `invoice_id` gefüllt.
- UNIQUE (`recurring_service_id`, `recurring_period`): eine wiederkehrende Leistung erzeugt je Monat höchstens einen Eintrag (Schutz vor doppelter Erzeugung).
- „Mögliche Doppelerfassung“ (gleiches Pferd, gleiche Leistung, gleicher Tag, gleiche Menge) ist **kein** Fehler, sondern ein Hinweis im Monatsabschluss.

### 4.12 `recurring_services` – wiederkehrende Leistungen

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `horse_id` | uuid | P, FK | |
| `customer_id` | uuid | optional, FK | leer = jeweils aktueller Rechnungsempfänger |
| `service_id` | uuid | P, FK | |
| `quantity_milli` | integer | P, > 0 | |
| `interval` | text | P, CHECK in (`monthly`) | weitere Intervalle P2 |
| `day_of_month` | integer | P, 1–28 | Leistungsdatum im Monat |
| `start_date` | date | P | |
| `end_date` | date | optional | |
| `status` | text | P, (`active`, `paused`, `ended`) | |

Der Preis wird **nicht** hier gespeichert, sondern bei jeder Erzeugung neu über die Preisfindung ermittelt und in der Leistung eingefroren. So wirkt eine Preiserhöhung ab dem gültigen Monat automatisch.

### 4.13 `tournaments` und `tournament_participants`

`tournaments`: `id` PK, `organization_id` P, `name` P (1–120), `location` P, `start_date` P, `end_date` P (≥ `start_date`), `status` P in (`planned`, `entered`, `completed`, `cancelled`) – geplant, genannt, abgeschlossen, abgesagt –, `notes`.

`tournament_participants`: `id` PK, `organization_id` P, `tournament_id` P FK, `horse_id` P FK, `notes`; UNIQUE (`tournament_id`, `horse_id`).

### 4.14 `expenses` und `expense_allocations` – gemeinsame Kosten verteilen

`expenses` (eine Ausgabe, z. B. „LKW-Transport Turnier X“):

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `tournament_id` | uuid | optional, FK | |
| `expense_date` | date | P | |
| `category_id` | uuid | P, FK | |
| `description` | text | P | |
| `net_cents` | integer | P, > 0 | Gesamtbetrag netto |
| `tax_rate_bp` | integer | P | Steuersatz der Weiterberechnung (fachlich prüfen, O4) |
| `allocation_method` | text | P, CHECK in (`equal`, `custom`, `single`) | gleichmäßig · individuelle Beträge · ein Pferd |
| `allocation_status` | text | P, CHECK in (`open`, `allocated`) | |
| `receipt_document_id` | uuid | optional | Beleg |

`expense_allocations` (ein Anteil je Pferd): `id` PK, `organization_id` P, `expense_id` P FK (`ON DELETE CASCADE` nur solange keine Leistung daraus abgerechnet ist), `horse_id` P FK, `customer_id` P FK, `net_cents` P ≥ 0; UNIQUE (`expense_id`, `horse_id`).

Regeln gegen doppelte oder verlorene Kosten:
- **Summe der Anteile = Gesamtbetrag** (`sum(net_cents) = expenses.net_cents`), sonst bleibt der Status `open`.
- Gleichmäßige Verteilung in Cent: jeder Anteil `floor(Gesamt / n)`, der Rest (0 bis n−1 Cent) geht cent-weise an die ersten Pferde in fester Reihenfolge. Beispiel: 100,00 € auf 3 Pferde = 33,34 + 33,33 + 33,33.
- Abgerechnet wird **nur der Anteil** als eigene Leistung (`service_entries.expense_allocation_id`, UNIQUE), **nie die Ausgabe selbst**. So kann ein Betrag nicht doppelt auf Rechnungen landen.
- Ist ein Anteil bereits abgerechnet, ist die Verteilung gesperrt.

### 4.15 `calendar_events`

`id` PK, `organization_id` P, `type` P in (`training`, `appointment`, `deadline`, `other`), `title` P, `starts_at` timestamptz P, `ends_at` (≥ `starts_at`), `all_day` boolean P, `horse_id` optional, `notes`. Turniere und wiederkehrende Leistungen werden im Kalender **aus ihren eigenen Tabellen** angezeigt und nicht doppelt gespeichert.

### 4.16 `invoices` – Rechnungen

| Spalte | Typ | Regeln | Bedeutung |
|---|---|---|---|
| `id` | uuid | PK | |
| `organization_id` | uuid | P, FK | |
| `customer_id` | uuid | P, FK | Rechnungsempfänger |
| `invoice_number` | text | erst beim Finalisieren, UNIQUE je Betrieb | lückenlos fortlaufend aus dem Nummernkreis |
| `status` | text | P, CHECK in (`draft`, `finalized`, `sent`, `partially_paid`, `paid`, `cancelled`) | „überfällig“ wird berechnet (M10) |
| `kind` | text | P, CHECK in (`invoice`, `cancellation`) | Rechnung oder Stornorechnung |
| `cancels_invoice_id` | uuid | optional, FK → invoices | bei Stornorechnung |
| `period_start`, `period_end` | date | P | Leistungszeitraum |
| `issue_date` | date | beim Finalisieren P | Rechnungsdatum |
| `due_date` | date | beim Finalisieren P | = `issue_date` + Zahlungsziel |
| `recipient_snapshot` | jsonb | P | Name und Anschrift zum Erstellzeitpunkt |
| `seller_snapshot` | jsonb | beim Finalisieren P | Betriebsdaten zum Finalisierungszeitpunkt |
| `net_total_cents`, `tax_total_cents`, `gross_total_cents` | integer | P, = Summen der Positionen | |
| `intro_text`, `closing_text` | text | optional | individuelle Ergänzungen |
| `finalized_at`, `sent_at`, `cancelled_at` | timestamptz | optional | |

### 4.17 `invoice_items` – Rechnungspositionen

`id` PK, `organization_id` P, `invoice_id` P FK (`ON DELETE CASCADE` **nur** für Entwürfe – finalisierte Rechnungen werden nie gelöscht), `position` P (Reihenfolge), `service_entry_id` optional FK (leer = individuelle Ergänzung), `horse_id` optional, `horse_name_snapshot`, `service_date` P, `description` P, `quantity_milli` P, `unit` P, `unit_price_cents` P, `tax_rate_bp` P, `net_cents` P, `tax_cents` P, `gross_cents` P.

Positionen werden auf der Rechnung **nach Pferd gruppiert** (Sammelrechnung: mehrere Pferde eines Empfängers).

### 4.18 `payments`

`id` PK, `organization_id` P, `invoice_id` P FK, `payment_date` P, `amount_cents` P (> 0), `method` P in (`transfer`, `cash`, `other`), `note`. Der Status `partially_paid`/`paid` folgt aus der Summe der Zahlungen (ohne Zahlung: `finalized` bzw. `sent`); „überfällig“ wird berechnet, nicht gespeichert. Zahlungen dürfen den offenen Betrag nicht übersteigen und können (Tippfehler) zurückgenommen werden; Rechnungen mit Zahlungen lassen sich nicht stornieren. Erstattungen sind P2.

### 4.19 `documents` und `document_links`

`documents`: `id` PK, `organization_id` P, `title` P, `doc_type` P in (`receipt`, `contract`, `photo`, `invoice_pdf`, `other`), `file_name` P, `mime_type` P, `size_bytes` P (≤ 10 MB), `storage_path` (später Supabase Storage, privater Bucket), `uploaded_at` P.

`document_links`: `id` PK, `organization_id` P, `document_id` P FK, und **genau eines** von `horse_id`, `customer_id`, `tournament_id`, `service_entry_id`, `invoice_id` (CHECK `num_nonnulls(...) = 1`). So kann ein Beleg mehreren Dingen zugeordnet werden, ohne „Alleskönner“-Spalten.

Im MVP 0.1 werden nur **Metadaten** gespeichert; echte Dateien kommen mit Supabase Storage (P2). OCR und automatische Zuordnung: P2.

**Umsetzung in Runde 6 (Schritt 3):** Die Anwendung speichert Titel, Art, Dateiname, Größe (in KB eingegeben, höchstens 10 MB) und leitet `mime_type` aus der Endung ab (pdf, jpg, jpeg, png, webp, docx, xlsx, txt; andere Endungen werden abgelehnt). `storage_path` bleibt leer, es wird **keine Datei gelesen oder gespeichert**. Zuordnungen (`document_links`) gibt es zu Pferd, Kunde, Turnier und Rechnung (die Verknüpfung zu einer Leistung ist im Modell vorgesehen, aber noch ohne Oberfläche); ein Dokument kann mehrere Zuordnungen haben, doppelte werden abgelehnt. Wird das Ziel einer Zuordnung später gelöscht, zeigt die Anwendung sie als „nicht mehr vorhanden“. Ein Dokument, auf das `expenses.receipt_document_id` oder `horses.photo_document_id` verweist, lässt sich nicht löschen. Ein Dokument gilt als „nicht zugeordnet“, solange es keine Zuordnung hat.

### 4.20 `audit_logs`

`id` PK, `organization_id` P, `user_id`, `occurred_at` P, `action` P in (`create`, `update`, `archive`, `delete`, `finalize`, `cancel`, `reset`), `entity_type` P, `entity_id`, `changes` jsonb (vorher/nachher, ohne sensible Daten). Nur Anhängen, nie Ändern oder Löschen (später: keine `update`/`delete`-Rechte).

---

## 5. Statuswerte und Abläufe

### 5.1 Pferd: `active` → `inactive` ↔ `active`; jederzeit → `archived` (Historie bleibt, erscheint nicht mehr in Auswahllisten).

### 5.2 Leistung: `unbilled` → `drafted` (in Rechnungsentwurf) → `billed` (Rechnung finalisiert). `drafted` → `unbilled` (aus Entwurf entfernt). `billed` → `unbilled` nur durch Storno der Rechnung. `unbilled` → `void` (verworfen, bleibt sichtbar).

### 5.3 Schutz vor Doppelabrechnung

1. Eine Leistung hat höchstens eine `invoice_id`.
2. In einen Rechnungsentwurf kommen nur Leistungen mit `billing_status = 'unbilled'`.
3. Später in der Datenbank: Setzen von `invoice_id` nur, wenn es vorher leer war (`UPDATE … WHERE invoice_id IS NULL`, 0 Zeilen = schon vergeben).
4. Turnierkosten: nur Anteile werden abgerechnet (Kap. 4.14).

### 5.4 Rechnung

`draft` → `finalized` (Nummer und Datum werden vergeben, Positionen eingefroren) → `sent` → `partially_paid` → `paid`. Ab `finalized` sind Positionen und Beträge **unveränderlich**. Korrektur = `cancelled` + Stornorechnung (`kind = 'cancellation'`, negative Beträge, eigene Nummer); die Leistungen werden wieder `unbilled`. Entwürfe dürfen gelöscht werden.

---

## 6. Mandantentrennung und Sicherheit (für die spätere Supabase-Anbindung)

- Eigenes Schema `manage`; die Shop-Tabellen im Schema `public` bleiben unberührt.
- Auf **jeder** Tabelle: Rechte (`grant`) nur für `authenticated` **und** Row Level Security mit `organization_id in (select organization_id from manage.organization_members where user_id = auth.uid())`.
- Zusammengesetzte Fremdschlüssel `(organization_id, horse_id) → horses (organization_id, id)`, damit niemand ein fremdes Pferd verknüpfen kann.
- Rollenrechte (z. B. nur `owner`/`admin` finalisieren) per Hilfsfunktion `manage.has_role(org, roles[])`.
- Beträge prüft die Datenbank selbst (CHECK-Bedingungen oben); Finalisieren, Nummernvergabe und Storno als Datenbankfunktionen (eine Transaktion), nicht im Browser.
- Keine Bankzugangsdaten, keine Kartendaten, keine Passwörter in diesen Tabellen.

---

## 7. Validierungsregeln (Oberfläche und später Datenbank)

| Feld | Regel | Meldung |
|---|---|---|
| Name (Kunde) | Nachname oder Firma | „Bitte Nachname oder Firmenname angeben.“ |
| E-Mail | Format `x@y.z` | „Bitte eine gültige E-Mail-Adresse eingeben.“ |
| PLZ | DE 5 Ziffern, AT/CH 4 Ziffern | „Die PLZ muss 5 Ziffern haben.“ |
| Pferdename | 1–80 Zeichen | „Bitte einen Namen eingeben.“ |
| Geburtsjahr | 1980 bis aktuelles Jahr | „Bitte ein Jahr zwischen 1980 und 2026 eingeben.“ |
| Betreuungsende | ≥ Betreuungsbeginn | „Das Ende liegt vor dem Beginn.“ |
| Menge | > 0, höchstens 3 Nachkommastellen | „Bitte eine Menge größer als 0 eingeben.“ |
| Preis | ≥ 0, höchstens 2 Nachkommastellen | „Bitte einen Preis in Euro eingeben, z. B. 45,00.“ |
| Steuersatz | 0–100 % | |

Eingaben mit Komma werden als deutsche Dezimalzahl gelesen (`45,50`); Umrechnung in Cent ohne Gleitkomma (Textzerlegung, `app/js/core/money.js`).

---

## 8. Historische Datenhaltung – Zusammenfassung

| Was | Wie gesichert |
|---|---|
| Preis einer erfassten Leistung | Momentaufnahme in `service_entries` |
| Preisvereinbarung | Zeitraum `valid_from`/`valid_to`, nie überschreiben |
| Rechnungsempfänger eines Pferdes | Zeitraum in `horse_customer_relationships` |
| Rechnungsinhalt | `invoice_items` + `recipient_snapshot`/`seller_snapshot`, ab Finalisierung unveränderlich |
| Archivierte Pferde/Kunden | Status `archived`, keine Löschung |
| Wer hat was geändert | `audit_logs` (nur anhängen) |

---

## 9. Umsetzung im MVP 0.1 (Browser)

- Die Demodaten liegen im `localStorage` des Browsers unter dem Schlüssel `equibill-manage-demo` als ein JSON-Objekt mit einer Liste je Tabelle (gleiche Namen und Spalten wie oben).
- Zugriff nur über die Datenzugriffsschicht `app/js/data/store.js` (asynchrone Funktionen `list`, `get`, `insert`, `update`, `remove`). Später ersetzt ein Supabase-Adapter den lokalen Adapter, ohne dass Seiten geändert werden müssen.
- Die Demodaten werden relativ zum heutigen Datum erzeugt (`app/js/data/seed.js`), damit „aktueller Monat“ immer passt. „Demodaten zurücksetzen“ erzeugt sie neu.

---

## 10. Spätere Verbindungen (P2, nicht im MVP)

- `organizations.shop_customer_id` → Shop-Konto (`public.kunden`), um Tarif und Abonnement (geplante Shop-Tabelle `abonnements`) zuzuordnen. Die Abrechnungslogik von Manage hängt **nicht** davon ab.
- Kundenportal: Pferdebesitzer sehen eigene Rechnungen (eigene Rolle, eigene Regeln).
- Bankabgleich, DATEV-Export, E-Rechnung (XRechnung/ZUGFeRD): bauen auf `invoices`/`invoice_items`/`payments` auf.

---

## 11. Offene Fragen

| Nr. | Frage |
|---|---|
| O1 | Rechtliche Prüfung: Pflichtangaben auf Rechnungen (§ 14 UStG), GoBD (Unveränderbarkeit, Aufbewahrung), E-Rechnungspflicht im B2B-Bereich ab 2025/2027/2028 – **nicht geprüft**. |
| O2 | Miteigentum mit anteiliger Abrechnung (z. B. 50/50) – wie häufig, wie abbilden? |
| O3 | Steuer je Position oder je Steuersatz auf der Rechnungssumme runden? |
| O4 | Steuersatz bei weiterberechneten Auslagen (z. B. Startgelder) – fachlich klären (Durchlaufposten?). |
| O5 | Pensions- und Boxenmiete: eigener Bereich oder Leistungskategorie? |

---

## 12. Änderungsprotokoll

| Version | Datum | Änderung |
|---|---|---|
| 0.1 | 02.12.2026 | Erster Entwurf (22 Tabellen), Grundentscheidungen M1–M11, ER-Diagramm, Umsetzung im Browser. |
| 0.1.1 | 02.12.2026 | Präzisierung der Regeln in 4.7 (Korrektur, Zusammenführen, vorverlegter Betreuungsbeginn). Keine Änderung an Tabellen oder Spalten. |
| 0.1.2 | 17.12.2026 | Umsetzung der Dokumente (4.19) in Runde 6 ohne Änderung an Tabellen oder Spalten: Metadaten, Endungen, Zuordnungsregeln. |
