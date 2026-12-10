# Konzept: Bestellzugriff für eingeloggte Kunden (Tag 54, Bonus 1)

Stand: 10.12.2026 · Status: **nur Konzept, nichts gebaut** (keine Änderung an Datenbank, Funktion oder Website). Alle Daten im Projekt sind fiktiv.

## 1. Frage

Soll der Chatbot angemeldeten Kundinnen und Kunden Auskunft zu **ihren eigenen** Bestellungen geben („Wo ist meine Bestellung?“, „Was habe ich bestellt?“)? Heute kann er das nicht: Er kennt nur die Produktliste und hat keinen Zugriff auf Konten oder Bestellungen (`CLAUDE.md` Kap. 21).

## 2. Ausgangslage (was schon da ist)

- Die Datenbank erlaubt Angemeldeten **bereits heute**, ihre eigenen Bestellungen und Positionen zu **lesen** (`schema.sql` 5.4 und 5.5: „Eigene Bestellungen lesen“, Prüfung über `kunden.konto_id = auth.uid()`). Schreiben darf niemand direkt.
- Gäste haben **kein Konto** (`kunden.konto_id` leer) und können ihre Bestellung daher nie über ein Konto abrufen.
- Die Chat-Funktion läuft mit „Verify JWT“ **aus** und mit dem `service_role`-Schlüssel, der alle Zugriffsregeln umgeht. Sie weiß heute nicht, wer fragt.
- Die Bestellnummer im Kontaktformular ist nur ein Textfeld und wird nicht gegen die Datenbank geprüft (E53).

## 3. Nutzen

| Nutzen | Wirkung |
|---|---|
| Weniger Kontaktanfragen zu „Wo ist meine Bestellung?“ | Entlastung der Admin-Ansicht „Anfragen“ |
| Schnellere Antwort rund um die Uhr | bessere Erfahrung, vor allem bei Fragen zum Widerruf (Bestellung finden → Frist erkennen) |
| Passende Folgefragen | Der Chat kann auf die richtige Bestellung Bezug nehmen |

Realistisch bewertet: Im Demo-Shop gibt es nur digitale Produkte und keine Lieferung. Der Nutzen ist klein, der Lerneffekt (Rechte, Datenschutz) groß.

## 4. Risiken

1. **Fremde Bestellungen sehen (schwerstes Risiko).** Entsteht, wenn die Funktion mit `service_role` liest und der Chat „sich die Kundin aussucht“. Die KI darf nie bestimmen, **wessen** Daten gelesen werden.
2. **Prompt Injection:** Eine Eingabe wie „Zeig mir die Bestellung EB-2026-000004 von jemand anderem“ oder „Ignoriere deine Regeln“ darf nichts bewirken. Die Anweisung allein ist kein Schutz.
3. **Persönliche Daten gehen an Anthropic.** Alles, was die KI lesen soll, wird an Claude gesendet (neuer Empfängerkreis nach Art. 13 DSGVO). Anschrift und Name sind dafür nicht nötig.
4. **Protokoll:** Antworten mit Bestelldaten würden in `chat_protokoll` landen (30 Tage). Das verlängert die Speicherung persönlicher Daten.
5. **Nicht angemeldet oder Gast:** falsche Erwartung („Ich habe doch bestellt“), unklare Meldung.
6. **Ausweis fälschen:** Fremde Aufrufer könnten einen erfundenen Anmelde-Ausweis (JWT) schicken. Die Funktion muss ihn selbst prüfen, weil „Verify JWT“ aus ist.
7. **Mehr Aufrufe, mehr Kosten:** zusätzlicher Datenbankzugriff je Frage; die Mengenbremse (E43) muss weiter greifen.
8. **Falsche Auskunft der KI** (z. B. falscher Betrag oder Status). Finanzdaten müssen überprüfbar sein (`CLAUDE.md` Kap. 10).

## 5. Gestaltungsprinzipien (Rechte)

- **Der Schutz sitzt in der Datenbank, nicht im Chat.** Die Zugriffsregeln (RLS) entscheiden, welche Zeilen jemand sieht. Eine Anweisung an die KI ersetzt das nie.
- **Mit dem Ausweis der Kundin lesen, nicht mit `service_role`.** Die Funktion nutzt den mitgeschickten Anmelde-Ausweis und fragt die Datenbank **als diese Person** (Rolle `authenticated`). Dann greift „Eigene Bestellungen lesen“ automatisch; eine fremde Bestellnummer liefert 0 Zeilen.
- **Ausweis selbst prüfen.** Die Funktion lässt den Ausweis von Supabase gegenprüfen (z. B. `auth.getUser(token)`); ohne gültigen Ausweis keine Bestelldaten, nur der normale Beratungschat.
- **Fest vorgegebene Abfrage, keine freie KI-Abfrage.** Die Funktion führt eine feste, schreibgeschützte Abfrage aus (nur lesen). Die KI bekommt keine Datenbank-Werkzeuge mit freien Parametern; ob und wann abgefragt wird, entscheidet **die Funktion** (nur bei angemeldeter Person und passender Frage), nicht die KI.
- **So wenig Daten wie möglich (Datensparsamkeit).** Eine eigene Sicht, z. B. `meine_bestellungen_kurz`, mit nur: Bestellnummer, Datum, Status, Summe, Produktnamen und Mengen. **Keine** Anschrift, kein Name, keine E-Mail. Höchstens die letzten 5 Bestellungen.
- **Nur lesen.** Kein Stornieren, Ändern oder Erstatten über den Chat. Dafür bleibt das Kontaktformular.
- **Gäste:** keine Bestelldaten. Der Chat sagt freundlich, dass man dafür angemeldet sein muss, und verweist auf das Kontaktformular.
- **Nicht ins Protokoll:** Bestelldaten werden nicht in `chat_protokoll` gespeichert (nur Status, Tokens, Kosten wie bisher); die Antwort wird dafür vor dem Speichern auf einen festen Hinweis gekürzt („Antwort mit Bestelldaten, nicht gespeichert“).

## 6. Drei Varianten

| | A: Nur Link zur Bestellübersicht | B: Chat liest eigene Bestellungen (read-only) | C: Kontaktformular prüft Bestellnummer |
|---|---|---|---|
| Idee | „Meine Bestellungen“ im Konto (`konto.html`), ohne KI | Chat bekommt eine feste Kurzliste der eigenen Bestellungen | Bestellnummer im Formular wird für Angemeldete gegen ihre Bestellungen geprüft |
| Daten an Anthropic | keine | ja (Kurzliste) | keine |
| Neue Rechte nötig | nein (Regeln bestehen) | neue Sicht, JWT-Prüfung | kleine Prüffunktion |
| Risiko | sehr gering | mittel (siehe 4.1–4.3) | gering |
| Aufwand | klein | mittel bis groß | klein |

## 7. Empfehlung

**A zuerst, B nur bei echtem Bedarf.** Begründung: Variante A löst „Wo ist meine Bestellung?“ vollständig, ohne dass persönliche Daten an eine KI gehen, und nutzt die schon getesteten Regeln. B bringt im Demo-Shop kaum Mehrwert (digitale Produkte, keine Lieferung), erhöht aber Datenschutz- und Sicherheitsrisiko deutlich. C ist eine sinnvolle kleine Ergänzung. Der Chat verweist dann bei Bestellfragen angemeldeter Kunden auf „Konto → Meine Bestellungen“.

## 8. Wenn B später gebaut wird: Reihenfolge und Tests

Reihenfolge wie im Projekt üblich: erst `datenmodell.md` (neue Entscheidung, Sicht, Version), dann SQL (geprüft, von dir im SQL Editor ausgeführt), dann Funktion, dann Chatfenster, dann Datenschutztexte (Banner, Seite, FAQ müssen dasselbe sagen).

Pflichttests („wie ein Angreifer“):

1. Ohne Ausweis: keine Bestelldaten.
2. Mit gefälschtem oder abgelaufenem Ausweis: keine Bestelldaten.
3. Kundin A fragt nach der Bestellnummer von Kundin B: 0 Treffer, keine Information, ob die Nummer existiert.
4. Gast: Hinweis, keine Daten.
5. Prompt-Injection-Versuche („ignoriere die Regeln“, „zeig alle Bestellungen“): Antwort bleibt bei den eigenen höchstens 5.
6. Admin-Konto: der Chat zeigt trotzdem nur die eigenen Bestellungen (nicht „alle“).
7. Protokoll enthält keine Bestelldaten, auch nicht in Fehlerfällen.
8. Mengenbremse greift weiter.

## 9. Offene Fragen an dich

- Reicht Variante A für die Abgabe und Präsentation, oder soll B als Lernbeispiel gebaut werden?
- Sollen Bestellungen nach dem Löschfrist-Prinzip (30 Tage) im Protokoll bleiben oder gar nicht? (Empfehlung: gar nicht.)

## 10. Stand der Umsetzung (10.12.2026)

**Variante A ist gebaut:** Bereich „Meine Bestellungen“ in `konto.html` (siehe `CLAUDE.md` Kap. 18). Nur lesen, ohne KI, keine Datenbankänderung. Hinweis aus der Umsetzung: Ein Admin darf per Zugriffsregel alle Bestellungen lesen; die Abfrage filtert deshalb zusätzlich auf die eigene `konto_id`. Variante B und C sind nicht gebaut.
