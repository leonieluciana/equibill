# Spracheingabe im Chat – Datenschutzbewertung (Beispiel, nicht rechtlich geprüft)

Stand: 15.12.2026 · Phase 3 · Grundlage: tatsächlicher Code (`website/js/app.js`, Abschnitt 13b). Keine Rechtsberatung; EquiBill ist ein fiktives Unternehmen.

## 1. Verarbeitungsvorgang
Ein Mikrofon-Knopf im Chat wandelt Sprache **im Browser** (Web Speech API mit `processLocally = true`, Sprache de-DE) in Text. Der Text landet erst am Ende der Aufnahme im Eingabefeld, wird vom Nutzer geprüft und nur mit „Senden“ über den **unveränderten** Chat-Weg verarbeitet (Supabase-Funktion `chat`, Frankfurt → Claude/Anthropic).

## 2. Datenfluss
```mermaid
flowchart LR
  subgraph Geraet[Gerät der Nutzerin]
    M[Mikrofon] -- Audio --> E[Browser-Spracherkennung lokal]
    E -- Text --> P[Vorschau und Eingabefeld]
    P -- Nutzer ändert/löscht --> P
  end
  P -- nur nach Klick auf Senden: nur Text --> F[Supabase-Funktion chat, Frankfurt]
  F -- Text ohne E-Mail/Nummern --> C[Claude, Anthropic, USA]
  E -. Audio verlässt das Gerät nicht, keine Speicherung .-> X[(nirgends gespeichert)]
```
Audio: nur im Browser. Text: verlässt das Gerät erst mit „Senden“.

## 3. Datenkategorien
| Kategorie | Wo | Gespeichert durch EquiBill? |
|---|---|---|
| Audio (Stimme, biometrisch nutzbar) | nur im Browser-Modell | Nein, nie im EquiBill-Code zugänglich |
| Erkannter Text | Eingabefeld (Arbeitsspeicher) | erst nach „Senden“ wie jede Chatfrage (Protokoll 30 Tage) |
| Mikrofon-Berechtigung | Browser-Einstellung | vom Browser, nicht von EquiBill |
| Sprachpaket | Browser-Anbieter | nicht EquiBill |

## 4. Bewertung (Entscheidungsmatrix)
| Prüfpunkt | Erforderlich | Begründung | Maßnahme | Status |
|---|---|---|---|---|
| Art. 5 (Grundsätze: Datenminimierung, Zweckbindung) | Ja | Kein Audio bei EquiBill, Text nur nach Senden, kein Tracking | `processLocally`, kein Cloud-Fallback, kein Speicher | umgesetzt |
| Art. 6 Rechtsgrundlage | Ja (für Text ab Senden) | wie Chat: lit. b (Beispiel); Erkennung selbst läuft beim Nutzer | in Datenschutzerklärung benannt | umgesetzt; **juristisch offen** |
| Art. 7 gesonderte Einwilligung | Nein (Annahme) | Freiwillige, vom Nutzer ausgelöste Funktion; kein Audio bei EquiBill; Browser-Abfrage ist technisch, keine DSGVO-Einwilligung | Hinweis vor erster Nutzung statt Einwilligungsschalter | umgesetzt; **Prüfung offen** |
| Art. 9 besondere Kategorien | Prüfung offen | Gesprochene Inhalte könnten Gesundheitsdaten o. Ä. enthalten; Stimme als biometrisch nur bei Identifikationszweck (hier keiner) | Hinweis „keine sensiblen Daten einsprechen“, Text vor Senden prüfbar | umgesetzt |
| Art. 12/13 Information | Ja | Information vor Nutzung und in Erklärung | Panel vor Aktivierung, Abschnitt `#spracheingabe` | umgesetzt |
| Art. 25 Privacy by Design | Ja | lokale Verarbeitung, Standard = aus, keine Daten ohne Klick | siehe Code | umgesetzt |
| Art. 28 Auftragsverarbeitung | Nein (neu) | Kein neuer Dienstleister; Browser-Anbieter verarbeitet auf dem Gerät | – | nicht erforderlich |
| Art. 30 Verzeichnis | Prüfung offen | Zusatz zur bestehenden Tätigkeit „Chat“ | Eintrag nachziehen, falls Verzeichnis geführt wird (im Projekt keines vorhanden) | offen |
| Art. 32 Sicherheit | Ja | Nutzergeste, HTTPS/localhost, Timeout 60 s, Abbruch bei Schließen/Verlassen/Senden, nur `value`/`textContent` | siehe Dokumentation | umgesetzt |
| Art. 35 DSFA | Nein (Annahme) | Keine Audioverarbeitung durch EquiBill, kleiner Umfang | Begründung hier | **Prüfung offen** |
| Art. 44 ff. Drittland | Nein (neu) | Audio bleibt auf dem Gerät; der Text geht wie bisher (Anthropic, USA, bestehende Erklärung) | – | nicht erforderlich |
| § 25 TDDDG | Nein (Annahme) | Zugriff aufs Mikrofon wird vom Nutzer ausdrücklich ausgelöst, die Funktion ist von ihm gewünscht (Abs. 2 Nr. 2); es wird nichts gespeichert | kein Eintrag im Browser-Speicher | **juristisch offen** |
| Consent-Banner / Statistik | Nein | keine neue Verarbeitung, kein neues Ereignis, keine neue Kategorie | – | geprüft, unverändert |
| Datenschutzerklärung | Ja | neue Funktion | Abschnitt „Spracheingabe“, Stand 15.12.2026 | umgesetzt |
| Chat-„Verstanden“-Hinweis, FAQ | Nein | Hinweis „keine persönlichen Daten“ gilt weiter; Spracheingabe hat eigenen Hinweis; FAQ „Werden Daten von mir gespeichert?“ bleibt richtig (Audio wird nicht gespeichert) | – | geprüft, unverändert |

## 5. Risiken und Restrisiken
- **„Lokal“ liegt in der Hand des Browser-Anbieters.** Die Website erzwingt `processLocally`, kann aber nicht prüfen, was der Browser intern tut. Gegenmaßnahme: Test mit Netzwerk-Tab (offen, manuell). Restrisiko: gering.
- API experimentell, nur Chrome/Edge; Verhalten kann sich ändern → Wartung.
- Sensible Inhalte per Sprache: Hinweis, Prüfmöglichkeit vor Senden; Filter der Funktion ersetzt nur E-Mail/Nummern.
- Sprachpaket-Download durch den Browser-Anbieter (Nutzer wird vorher informiert).

## 6. Quellen
MDN: `SpeechRecognition.available()`, `install()`, `processLocally` (Seiten zuletzt geändert 11/2026); Microsoft Edge Learn „Speech Recognition API“; caniuse; Chromium „Intent to Ship: On-device Web Speech API“; DSGVO Art. 5–7, 9, 12–13, 25, 28, 30, 32, 35, 44 ff.; TDDDG § 25. Rechtstexte wurden nicht im Wortlaut neu geprüft.

## 7. Umsetzung
Umgesetzt: Hinweis-Panel, Datenschutzerklärung (`website/datenschutz.html#spracheingabe`), kein Speicher, kein Tracking. Nicht erforderlich: neue Consent-Kategorie, neuer Auftragsverarbeiter, Änderung der Chat-Funktion. **Offene Prüfpunkte für Juristen:** Art. 7-Frage, Art. 9, Art. 35, § 25 TDDDG, Verzeichnis.

## 8. Nachtrag 16.12.2026 – Hinweis auf Geräte-Diktierfunktion
Der Hinweis in nicht unterstützten Browsern verweist auf die Diktierfunktion des Geräts. Bewertung: Keine Verarbeitung durch EquiBill, kein neuer Empfänger, nur Information; Verantwortlich ist der Geräte-/Betriebssystem-Anbieter (ob lokal oder online, entscheidet dieser, hier nicht geprüft). Datenschutzerklärung (`#spracheingabe`) um einen Satz ergänzt, Stand 16.12.2026. Juristisch offen: ob ein solcher Hinweis weitere Informationspflichten auslöst (Annahme: nein).
