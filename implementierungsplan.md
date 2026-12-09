# Implementierungsplan Statistik im Shop – EquiBill (Demo)

Stand: 09.12.2026 · Version 0.4 (K9 je Sitzung statt je Klick, Entscheidung G); 04.12.2026 · Version 0.3 (Pflichtteil und Bonus `begin_checkout` umgesetzt, getestet und online)
Grundlage: Aufgabe Tag 50 „Statistik für deinen Shop“, Präsentation Tag 49 „Webanalyse im Shop“ (Folien 5–34).
Alles ist erfunden: fiktives Unternehmen, Demo-Shop, keine echten Kundendaten. Keine Rechtsberatung.

Der Plan lebt (Folie 29): Jede Änderung an Shop oder Messung wird hier nachgetragen und getestet.

---

## 1. Ziele und Fragen

**Ziel:** Verstehen, wie Besucher Website und Shop nutzen und wo sie zwischen Interesse und Demo-Bestellung aussteigen. Daraus sollen Ideen für Verbesserungen entstehen (Grundlage für das A/B-Testing ab Tag 51).

**Fragen der Betreiberin** (eigene Formulierung, 04.12.2026):

| Nr. | Frage | beantwortet durch (Kap. 2) |
|---:|---|---|
| 1 | Wie häufig wird die Website aufgerufen? | K1 Sitzungen, K2 Seitenaufrufe |
| 2 | Welche Seiten erzeugen das größte Interesse? | Tabelle „Seiten“ |
| 3 | Welche Produkte werden besonders häufig angesehen? | Tabelle „Produkte“, Spalte Ansichten |
| 4 | Welche Produkte werden häufig in den Warenkorb gelegt? | Tabelle „Produkte“, Spalte In den Warenkorb |
| 5 | Welche Produkte werden wieder aus dem Warenkorb entfernt? | Tabelle „Produkte“, Spalte Entfernt |
| 6 | Wie häufig wird der Warenkorb aufgerufen? | K4, Trichter Stufe 3 |
| 7 | Wie viele Demo-Bestellungen werden erfolgreich abgeschickt? | K8 Demo-Bestellungen |
| 8 | Verhältnis Produktaufrufe zu Warenkorb-Hinzufügungen? | K9 und Tabelle „Produkte“, Spalte Ansicht → Warenkorb |
| 9 | Verhältnis Besuche zu Bestellungen? | K6 Bestellquote (je Sitzung, nicht je Seitenaufruf, Folie 11) |
| 10 | Welche Auffälligkeiten gibt es im Shopping-Funnel? | Trichter, K7 Abbruch im Warenkorb |
| 11 | Welche Produkte erzeugen Interesse, aber wenige Bestellungen? | Tabelle „Produkte“, Ansichten neben Bestellt |
| 12 | Wie entwickelt sich die Nutzung im Zeitverlauf? | Verlauf je Tag (nur letzte 30 Tage, siehe Kap. 5) |
| 13 | **Bonus:** Steigen Besucher vor der Kasse aus oder erst im Formular der Kasse? | K12, K13, Trichterstufe „Kasse begonnen“ |

---

## 2. Kennzahlen

Jede Quote nennt ihre Grundlage (Folie 11: „Anteil wovon?“). Grundlage ist immer die **Sitzung** (ein Besuch, endet nach 30 Minuten ohne Aktivität). Zeitraum: wählbar 7 oder 30 Tage.

| Nr. | Kennzahl | Berechnung | Pflicht |
|---|---|---|---|
| K1 | Sitzungen | Anzahl verschiedener Sitzungsnummern | ja (Zielbild) |
| K2 | Seitenaufrufe | Anzahl `page_view` | ja (Zielbild) |
| K3 | Produktansichten | Anzahl `view_item` | ja (Zielbild) |
| K4 | Warenkorb-Aufrufe | Anzahl `view_cart` | Frage 6 |
| K5 | **Warenkorb-Quote** | Sitzungen mit `add_to_cart` ÷ alle Sitzungen | **ja (Aufgabe)** |
| K6 | **Bestellquote** | Sitzungen mit `purchase` ÷ alle Sitzungen | **ja (Aufgabe)** |
| K7 | **Abbruch im Warenkorb** | Sitzungen mit `add_to_cart` ohne `purchase` ÷ Sitzungen mit `add_to_cart` | **ja (Aufgabe)** |
| K8 | Demo-Bestellungen | Anzahl `purchase` | ja (Zielbild) |
| K9 | Ansicht → Warenkorb | Sitzungen mit `view_item` und `add_to_cart` ÷ Sitzungen mit `view_item` (seit 0.4, Entscheidung G; vorher Anzahl `add_to_cart` ÷ Anzahl `view_item`, konnte über 100 % liegen) | Frage 8 |
| K10 | Demo-Umsatz einmalig | Summe der Einmalpreise aus `purchase` | Entscheidung B |
| K11 | Demo-Umsatz monatlich | Summe der Abo-Preise aus `purchase` (pro Monat) | Entscheidung B |
| K12 | Kasse begonnen (Bonus) | Sitzungen mit `begin_checkout` ÷ alle Sitzungen | Frage 13 |
| K13 | Abbruch in der Kasse (Bonus) | Sitzungen mit `begin_checkout` ohne `purchase` ÷ Sitzungen mit `begin_checkout` | Frage 13 |

**Trichter** (wie Zielbild Folie 33): Sitzungen → in den Warenkorb gelegt → Warenkorb angesehen → **Kasse begonnen (Bonus)** → Demo-Bestellung, je Stufe Anzahl Sitzungen und Anteil an allen Sitzungen.

**Je Produkt** (Fragen 3, 4, 5, 8, 11): Ansichten · in den Warenkorb · entfernt · bestellt (Menge) · Ansicht → Warenkorb in % (seit 0.4: Sitzungen, in denen das Produkt angesehen und hineingelegt wurde ÷ Sitzungen, in denen es angesehen wurde).

**Seiten** (Frage 2): die 10 meistaufgerufenen Pfade mit Anzahl.

**Verlauf** (Frage 12): Sitzungen und Bestellungen je Tag.

Bei Quoten mit 0 als Grundlage zeigt das Dashboard „–“ statt eines Fehlers.

---

## 3. Messplan

Ereignisnamen wie die empfohlenen Ereignisse von Google Analytics (Folie 10). Gezählt wird erst, wenn die Handlung passiert ist (z. B. Artikel liegt wirklich im Warenkorb).

| Ereignis | Auslöser (Stelle in `js/app.js`) | Details | Frage |
|---|---|---|---|
| `page_view` | jede Seite nach dem Laden | Pfad | 1, 2, 12 |
| `view_item` | Produktseiten in `produkte/` **und `software.html`** (Entscheidung A) | Produktname | 3, 8, 11 |
| `add_to_cart` | Abschnitt 3, nachdem der Artikel gespeichert ist (Shop, Produktseite, Software-Tarife) | Produktname (bei Tarifen „EquiBill Manage – Basic“ usw.), Menge, Wert in Cent, einmalig/monatlich | 4, 8 |
| `remove_from_cart` | Abschnitt 3, beim Entfernen oder Verringern der Menge | Produktname, Menge (entfernte Stückzahl) | 5 |
| `view_cart` | Aufruf von `warenkorb.html` (nur Schritt 01, nicht bei jedem Kassen-Schritt) | Anzahl Artikel, Summe einmalig/monatlich in Cent | 6, 10 |
| `begin_checkout` (Bonus) | Abschnitt 3c, Klick auf „Demo-Bestellung absenden“, wenn der Warenkorb nicht leer ist und die Kasse (Schritt 02) wirklich geöffnet wurde; jeder Klick zählt, Kennzahlen rechnen je Sitzung | wie `view_cart`: Anzahl Artikel, Summe einmalig, Summe monatlich; **keine** Formulareingaben (das Formular ist zu diesem Zeitpunkt noch leer) | 13 |
| `purchase` | Abschnitt 3c, **erst nachdem** `bestellung_anlegen` erfolgreich war | Artikel (Name, Menge, Cent, einmalig/monatlich), Summe einmalig, Summe monatlich – **ohne Bestellnummer** (Entscheidung C) | 7, 9, 11 |

**Jedes Ereignis bekommt zusätzlich:** Zeitpunkt (von der Datenbank gesetzt, mit Zeitzone) und Sitzungsnummer.

**Nie im Ereignis:** Namen, E-Mail-Adressen, Anschrift, IP-Adresse, Konto-ID, Bestellnummer, Zahlungsart, Formulareingaben, Suchparameter oder Anker der Adresse (`?…`, `#…`), Gerätemerkmale.

**Pfad:** nur `location.pathname`, z. B. `/equibill/website/shop.html`. Wird die Seite per Doppelklick geöffnet (`file://…`), wird **nichts gesendet**, weil der Pfad dann den Benutzernamen des Rechners enthielte.

**Sitzungsnummer:** zufällige Kennung (`crypto.randomUUID()`), erst nach dem Ja angelegt, im `sessionStorage` (Schlüssel `equibill-sitzung`) zusammen mit dem Zeitpunkt der letzten Aktivität. Nach 30 Minuten ohne Aktivität oder beim Schließen des Tabs beginnt eine neue Sitzung. Kein Wiedererkennen über Besuche hinweg (keine „Besucher“-Kennzahl, bewusst).

**Admin wird nicht gezählt (Entscheidung D):** Ist im Browser ein Konto mit der Rolle `admin` angemeldet (Prüfung über `ist_admin()`), sendet die Website keine Ereignisse. Die Datenbank kann das selbst nicht erkennen, weil keine Konto-ID mitgeht. Testdaten werden vor dem Start zusätzlich gelöscht (Kap. 8).

**Bonus (Entscheidung F, 04.12.2026): `begin_checkout`**, Standardname von Google Analytics für „Kasse begonnen“. Damit hat der Messplan sieben Ereignisse. Andere geprüfte Kandidaten (nicht umgesetzt): Nutzung der Demo „Probier es aus“, Tarifvergleich geöffnet, Shop-Kategorie gewählt.

---

## 4. Einwilligung

**Banner** (Folie 23) beim ersten Besuch auf jeder Seite, im Atelier-Design (Maison bzw. Noir je Seite):

- Frage und kurzer Text: was gezählt wird (Seiten, Produkte, Warenkorb, Demo-Bestellung), ohne Namen und Adresse, wo (eigene Datenbank bei Supabase, Frankfurt), wer es sieht (nur EquiBill als Betreiberin), wie lange (30 Tage), Link zur Datenschutzseite, Hinweis auf „Datenschutz-Einstellungen“ im Fuß.
- Zwei Schaltflächen **„Ablehnen“ und „Annehmen“, gleich groß und gleich gestaltet**, auf der ersten Ebene.
- Nichts vorausgewählt, kein Schließen-Kreuz, Wegklicken zählt nicht als Ja.
- Barrierearm: als Bereich mit Überschrift (`role="region"`, `aria-labelledby`), per Tastatur erreichbar, blockiert die Seite nicht, Kontrast nach WCAG AA.
- Ohne JavaScript erscheint kein Banner und es wird nichts gezählt.

**Gespeichert wird nur die Entscheidung**, ohne Kennung: `localStorage`, Schlüssel `equibill-einwilligung`, Wert `ja` oder `nein` (Folie 21). Vor der Entscheidung wird nichts gezählt, nichts gesendet und keine Sitzungsnummer angelegt.

**Widerruf** (Folie 24): Schaltfläche „Datenschutz-Einstellungen“ im Fuß **jeder Seite** öffnet den Banner wieder. Nach „Ablehnen“ wird sofort nicht mehr gezählt und die Sitzungsnummer gelöscht. Bereits gesendete Ereignisse lassen sich keiner Person zuordnen und werden nach 30 Tagen gelöscht.

**Datenschutzseite** `website/datenschutz.html` (neu, Platzhalter, Maison): Der allgemeine Teil bleibt Platzhalter; der Teil **Statistik** muss zur Technik passen (Art. 13 DSGVO): verantwortlich (fiktiv, Platzhalter), Zweck und Rechtsgrundlage (Einwilligung, § 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO), welche Daten (Kap. 3), wo (Supabase, Frankfurt, Auftragsverarbeitung), wie lange (30 Tage), Empfänger, Rechte inkl. Widerruf und Beschwerde. Banner, Datenschutzseite und Technik sagen dasselbe. Die Fußlinks „Datenschutz (Platzhalter)“ zeigen auf die neue Seite. Die FAQ „Werden Daten von mir gespeichert?“ wird ergänzt.

---

## 5. Datenfluss

| Fall | Weg | Was, wo, wie lange |
|---|---|---|
| **Ja** | Browser → Datenbank bei Supabase (Frankfurt) → Tab „Statistik“ nur für Admin | Ereignisse nach Kap. 3; Supabase verarbeitet im Auftrag; Löschen nach 30 Tagen |
| **Nein** | Browser → keine Ereignisse → nichts im Dashboard | Nur die Entscheidung `nein` im Browser |
| **Hintergrund** | Supabase verarbeitet technisch die IP-Adresse (z. B. Begrenzung von Anmeldungen) | gehört nicht in die Statistik und wird dort nicht gespeichert |

- **Neue Tabelle** `public.ereignisse` (Teil 8 in `supabase/schema.sql`, Beschreibung zuerst in `datenmodell.md`): Nummer, Zeitpunkt, Ereignisname (nur die sechs erlaubten), Sitzungsnummer, Pfad, Produktname, Menge, Wert in Cent, einmalig/monatlich, Artikelliste (nur bei `purchase`). Grenzen für jede Spalte (Länge, Wertebereich), damit niemand beliebige Daten ablegen kann.
- **Löschen nach 30 Tagen:** täglicher Auftrag in der Datenbank (Erweiterung `pg_cron`, im Dashboard von Supabase einzuschalten). Rückfall, falls nicht verfügbar: wird in Schritt 2 geklärt.
- **Zeitverlauf** (Frage 12) daher höchstens 30 Tage.
- **Keine neuen Verbindungen:** gleiche Supabase-Adresse wie bisher, die Sicherheitsregel (CSP) bleibt unverändert; keine fremden Dienste, keine Cookies.

---

## 6. Rollen und Rechte

So wenig Zugriff wie nötig (Folie 28). Geschützt wird in der Datenbank (Rechte **und** Row Level Security), nicht im Browser.

| Rolle | Ereignisse eintragen | Ereignisse lesen | Ereignisse löschen | Statistik-Tab |
|---|---|---|---|---|
| Besucher (`anon`) | ja, nur nach Ja im Banner | nein | nein | nein |
| Kunde (`authenticated`, kein Admin) | ja, nur nach Ja im Banner | nein | nein | nein, „Kein Zugriff“ |
| Admin | nein (Browser sendet nichts) | ja | ja | ja |

- Eintragen: `grant insert` für `anon` und `authenticated`, Regel prüft die Grenzen. Die Website liest nach dem Eintragen nichts zurück.
- Auswerten: Datenbankfunktion `statistik_auswerten(tage)`, die selbst `ist_admin()` prüft und **nur fertige Zahlen** zurückgibt (Aufgabe: „Die Zahlen rechnet die Datenbank aus“).
- Löschen: Regel nur für Admin (Testdaten) und für den Auftrag nach 30 Tagen.

---

## 7. Umsetzung (Schritte in Reihenfolge, nach jedem Schritt testen und committen)

| Schritt | Inhalt | Dateien | Test danach |
|---|---|---|---|
| 1 | Dieser Plan, Freigabe durch die Teilnehmerin | `implementierungsplan.md` | Plan geprüft |
| 2a | Tabelle beschreiben | `datenmodell.md` (neue Version, Änderungsprotokoll, ER-Diagramm) | Text stimmt mit Plan überein |
| 2b | SQL: Tabelle, Rechte, Regeln, Auswertefunktion, Löschauftrag | `supabase/schema.sql` Teil 8 | Prüfung „wie ein Angreifer“, dann führt die Teilnehmerin es im SQL Editor aus; Tests als `anon`, `authenticated`, Admin |
| 3a | Datenschutzseite (Platzhalter mit Teil Statistik) | `website/datenschutz.html` | Links hin und zurück |
| 3b | Banner, Fußschaltfläche „Datenschutz-Einstellungen“, Fußlinks auf allen 13 Seiten | alle HTML-Seiten, `css/style.css` (neuer Abschnitt), `js/app.js` (neuer Abschnitt 11) | Tests 1, 2, 4 (Kap. 8) |
| 3c | Ereignisse senden | `js/app.js` Abschnitt 11, Aufrufe in Abschnitt 3 und 3c | Test 3 |
| 4 | Tabs in der Verwaltung und Tab „Statistik“ (Kennzahlen, Trichter, je Produkt, Seiten, Verlauf) | `admin.html`, `js/app.js` Abschnitt 10, `css/style.css` Abschnitt 21 | Tests 5, 6 |
| 5 | Regeln nachziehen | `CLAUDE.md` (neues Kapitel), FAQ, `BILDLISTE`/Doku-Seite nur falls betroffen | – |
| 6 | Testdaten löschen, veröffentlichen, online testen, Webbkoll | GitHub Pages | Test 7 |

Vor jedem Push: Suche nach `sb_secret_`, keine Passwörter, keine echten persönlichen Daten (Repository ist öffentlich).

---

## 8. Tests (Prüfliste vor dem Livegang, Folie 30)

| Nr. | Test | erwartet |
|---|---|---|
| 1 | Erster Besuch | Banner da; in der Tabelle kein neues Ereignis (Table Editor); im Browser-Speicher nichts außer ggf. Warenkorb |
| 2 | Ablehnen | Shop funktioniert vollständig; keine Anfrage an die Tabelle; nur `equibill-einwilligung = nein` |
| 3 | Annehmen | jedes der sechs Ereignisse (mit Bonus: sieben) einmal auslösen; jedes steht genau einmal in der Tabelle und im Dashboard; Inhalte ohne Personendaten |
| 4 | Widerruf | „Datenschutz-Einstellungen“ im Fuß jeder Seite; nach Ablehnen keine weiteren Ereignisse, Sitzungsnummer gelöscht |
| 5 | Nachzählen | Kennzahlen K1–K11 von Hand aus der Tabelle nachrechnen (SQL Editor) |
| 6 | Rechte | ohne Login und als Kunde: kein Statistik-Tab, keine Daten, auch nicht direkt über die Adresse oder die Datenbank (Run as `anon`/`authenticated`); als Admin: Tab sichtbar, eigene Besuche nicht gezählt |
| 7 | Online | alles noch einmal auf GitHub Pages, auch bei 320 px; Webbkoll: Anfragen nur an die eigene Seite und Supabase, keine Cookies |

Zusätzlich wie bei jeder Abgabe: kein horizontales Scrollen bei 320/390/768/1440 px, Konsole ohne Fehler, „Bewegung reduzieren“ beachtet, Banner per Tastatur bedienbar.

---

## 9. Entscheidungen (04.12.2026)

| Nr. | Entscheidung | Begründung |
|---|---|---|
| A | `software.html` zählt als Produktansicht (`view_item`, Produkt „EquiBill Manage“) | Kernprodukt; Tarife werden dort in den Warenkorb gelegt |
| B | Demo-Umsatz getrennt: einmalig und monatlich | Regel aus dem Warenkorb (CLAUDE.md Kap. 15): nie vermischen |
| C | Keine Bestellnummer in `purchase` | Sonst ließe sich eine Sitzung über die Bestellung einer Person zuordnen |
| D | Admin-Browser sendet keine Ereignisse | Ohne Konto-ID kann die Datenbank den Admin nicht erkennen |
| E | Verwaltung bekommt echte Tabs: Produkte · Kunden · Bestellungen · Statistik | Übersicht; Tab-Muster wie auf der Software-Seite (WAI-ARIA) |
| F | Bonus-Ereignis `begin_checkout` („Kasse begonnen“) mit eigener Trichterstufe und den Kennzahlen K12, K13 | Standardname (Werkzeugwechsel bleibt möglich); beantwortet Frage 13, ob Besucher vor oder in der Kasse aussteigen. Umsetzung: erst `datenmodell.md` (v1.4), dann `schema.sql` (Prüfregeln um einen Namen erweitern, Auswertung ergänzen; nicht destruktiv), dann Code und Tab „Statistik“ |
| G | K9 „Ansicht → Warenkorb“ je Sitzung statt je Klick (09.12.2026) | Die alte Formel zählte auch „+“ im Warenkorb, mehrere Tarife nach einer Ansicht und Doppelklicks und konnte über 100 % liegen. Je Sitzung wie alle anderen Quoten („Anteil wovon?“), nie über 100 %. Umsetzung: `datenmodell.md` v1.5 (E35), `schema.sql` Teil 10 (nur Auswertung ersetzt), Erklärtexte im Tab „Statistik“ |

## 10. Grenzen (ehrlich benannt)

- Gezählt wird nur, wer einwilligt; Blocker, gelöschter Speicher und mehrere Geräte führen zu Lücken (Folie 9). Die Zahlen zeigen Trends und Verhältnisse, keine exakte Anzahl von Menschen.
- Keine Herkunft der Besucher, keine Geräteberichte, kein Wiedererkennen über Besuche hinweg.
- Bots werden nicht herausgefiltert.
- Jeder kann Ereignisse eintragen; die Grenzen in der Tabelle begrenzen Unsinn, verhindern aber keine absichtlich gefälschten Zahlen.
- Zeitverlauf höchstens 30 Tage.
