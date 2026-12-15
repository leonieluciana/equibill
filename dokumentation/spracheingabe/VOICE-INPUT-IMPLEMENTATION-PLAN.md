# Spracheingabe im EquiBill-Chat – Implementierungsplan

**Status: Freigegeben am 15.12.2026 (Freigabe im Claude-Dialog; Ablageort `dokumentation/spracheingabe/` und JS-erzeugter Mikrofon-Knopf bestätigt).**

Gemeinsam erarbeitet mit Leonie (Vorüberlegung in Abschnitt 2 getrennt von den Ergänzungen).


## 0. Zwei Vorabentscheidungen (bitte beim Freigeben bestätigen oder ändern)
1. **Ablageort:** Es gibt keine Struktur für Markdown-Dokus (`dokumentation/` enthält nur die HTML-Seite `datenmodell/`). Vorschlag: neuer Ordner `dokumentation/spracheingabe/` mit den drei Dateien (Plan, Privacy-Assessment, Documentation) plus Abschlussbericht. Alternative: oberste Projektebene (wie `chatbot-regeln.md`).
2. **Mikrofon-Button per JavaScript erzeugen**, nicht in 17 HTML-Seiten eintragen (der Chat steckt als gleiches Markup in jeder Seite). Vorteil: nur `app.js` + `style.css` ändern sich, kein Auseinanderlaufen der Seiten, Browser ohne JS sehen nichts Kaputtes.

## 1. Bestandsanalyse (tatsächlich geprüft)
- Git: Branch `develop` (= `origin/develop`), Arbeitsbaum sauber, `main` vorhanden. `.claude/settings.json`: `git push` nur nach Nachfrage, kein Force-Push, kein `reset --hard`.
- Chat: Markup in jeder Seite, z. B. `website/index.html:326–347` (`data-chat`, `data-chat-form`, `textarea#chat-frage` maxlength 500, `data-chat-count`, `data-chat-send`).
- Logik: `website/js/app.js` Abschnitt 13, ab Zeile 3576, eigener Funktionsbereich. Wichtige Stellen: `chatFrageSenden()` (≈3949, liest `chatEingabe.value`, prüft 500 Zeichen, sendet an Supabase-Funktion `chat`), `chatSchliessen()` (≈3942), `chatFreischalten()` (≈3926), Kontaktformular-Muster `kontaktZeigen()` (Bausteine per DOM, nur `textContent`) und `chatZaehlerAktualisieren()`. Zustand nur im Arbeitsspeicher; `sessionStorage` hält nur die Gesprächsnummer `equibill-chat-id` (erst nach „Verstanden“).
- Styling: `website/css/style.css` ab Zeile 1463 (`.chat*`, Tokens `--ink`, `--ivory`, `--blush`, `--ox`, Knöpfe 44 px, Noir-Variante `.theme-noir`).
- Sicherheit: CSP-`<meta>` in jeder Seite (`default-src 'self'`, `connect-src` nur Supabase). Chat-Funktion `supabase/functions/chat/index.ts`: Herkunftsprüfung, 500 Zeichen, Mengenbremse, Ersetzen von E-Mail/Nummern. **Die Spracheingabe braucht keine Änderung daran**, weil sie nur das Textfeld füllt und der unveränderte Absende-Weg gilt.
- Datenschutz: `website/datenschutz.html` Abschnitt `#chatbot` (Zeile 169–200ff.), Stand-Datum 14.12.2026 (Zeile 248). Einwilligungs-Hinweis (Statistik) nur für Statistik; der Chat hat seinen eigenen „Verstanden“-Hinweis. Keine Statistik-Ereignisse für Chat vorhanden.
- Weitere Regeln aus `CLAUDE.md`: Datenschutzerklärung im selben Schritt anpassen (Kap. 10), Banner/Chat-Hinweis/FAQ/Datenschutz müssen dasselbe sagen, Kap. 21 und `AENDERUNGSVERLAUF.md` nachziehen, neue Variablen in `app.js` eindeutig benennen.
- Nicht vorhanden (nicht erfunden): Permissions-Policy, jegliches Mikrofon-/Audio-Code, Test-Framework. Hosting GitHub Pages erlaubt **keine eigenen HTTP-Header**; ein `<meta http-equiv="Permissions-Policy">` wird von Browsern nicht ausgewertet.

## 2. Kritische Prüfung deiner Vorüberlegungen
**Deine Vorüberlegung (unverändert dokumentiert):** Mikrofon-Icon neben dem Eingabefeld · bewusste Aktivierung · Datenschutzhinweis · Browser fragt Berechtigung · Sprache möglichst nur lokal in Text · Text im vorhandenen Eingabefeld · bearbeitbar/löschbar · erst manuelles Absenden · Chatbot wie Textnachricht · sonst bleibt Tippen · keine externen Anbieter, keine Audiospeicherung, keine Kosten.

**Bewertung:** Der Ablauf ist tragfähig und datenschutzfreundlich. Ergänzungen/Korrekturen:
| # | Punkt | Bewertung / Ergänzung |
|---|---|---|
| 1 | „möglichst lokal“ | Zu weich. Es gilt **nur lokal oder gar nicht**: `processLocally = true`, kein Fallback. Die normale Web Speech API schickt Audio in Chrome an einen Webdienst (MDN). |
| 2 | Browser-Erwartung | Realistisch nur **Chrome/Edge Desktop ab 139** (On-Device-Modell, MDN/caniuse „experimentell“). Safari (`webkitSpeechRecognition`) bietet keine `processLocally`-Garantie → bewusst **nicht** unterstützt. Firefox: Stand unklar (caniuse widersprüchlich) → nicht unterstützt, solange nicht ausdrücklich geprüft. Android/Chrome Mobil: **nicht belegt, muss getestet werden**. |
| 3 | Sprachpaket | Download (einige 10 MB, „SODA“) nur nach eigenem Klick, mit Vorabinfo. Heißt: zusätzlicher Klick „Sprachpaket laden“. |
| 4 | Mikrofonberechtigung ≠ Einwilligung | Die Browser-Abfrage ist technisch, keine DSGVO-Einwilligung. Bei rein lokaler Verarbeitung ist wahrscheinlich keine Einwilligung nötig, aber eine **Information vor Nutzung** (Art. 13-Geist). Juristisch offen, daher Phase 3. |
| 5 | Hinweis-Speicherung | Kein Merken in `localStorage`/`sessionStorage` (unnötiger Speicher, § 25 TDDDG). Hinweis wird einmal je Seitenaufruf im Arbeitsspeicher bestätigt. |
| 6 | Bestehender Text | Erkannter Text wird **an der Cursorposition angehängt**, nie überschrieben; 500-Zeichen-Grenze wird beachtet (Aufnahme stoppt automatisch). |
| 7 | Zwischenergebnisse | Live-Vorschau in einer Statuszeile (nicht ins Textfeld, nicht ansagen), nur fertige Sätze ins Feld. |
| 8 | Prompt-Injection/Sicherheit | Gesprochener Text ist wie getippter Text: gleiche Prüfungen in Funktion, gleiche 500 Zeichen. Nur `textarea.value`, nie `innerHTML`. |
| 9 | Wirtschaftlichkeit | 0 €; Modell liefert der Browser. Kein Einfluss auf Chat-Kosten (Text ist ohnehin so lang). |

## 3. Technische Lösungsanalyse
| Option | Kosten | Audio verlässt Gerät? | Browser | Aufwand | Bewertung |
|---|---|---|---|---|---|
| **A: Web Speech API mit `processLocally: true`, `available()`/`install()`** | 0 € | Nein (bei erfolgreichem Start) | Chrome/Edge ≥139 | klein | **gewählt**, experimentell |
| B: Web Speech API Standard (Cloud) | 0 € | **Ja** | breit | klein | **abgelehnt** (Datenschutz) |
| C: `webkitSpeechRecognition` (Safari) | 0 € | unklar/Apple-Dienst | Safari | klein | abgelehnt (keine Lokal-Garantie) |
| D: Whisper/Vosk per WebAssembly | 0 € Lizenz, aber 40–150 MB Modell, eigene Bibliothek | Nein | breit | hoch | verworfen (externe Bibliothek/Modell verboten, Aufwand) |
| E: Whisper-/Cloud-API | laufend | Ja | alle | mittel | ausgeschlossen (Vorgabe) |
Feature-Erkennung: `window.SpeechRecognition` vorhanden **und** `'processLocally' in SpeechRecognition.prototype` **und** `typeof SpeechRecognition.available === 'function'`. Fehlt etwas → keine Aufnahme, Hinweistext. Die genauen Statuswerte von `available()` (`available`, `downloadable`/`downloading`, `unavailable`) werden in Phase 2 vor dem Programmieren noch einmal gegen MDN geprüft.

## 4. Ziel, Anforderungen, Abgrenzung
**Ziel:** Frage einsprechen → Text im Feld → bearbeiten → manuell senden → normale Antwort.
**Funktional:** Mikrofon-Knopf neben „Senden“; Zustände *bereit / Hinweis / Paket laden / hört zu / Fehler*; Stopp und Abbrechen; Text anhängen; Escape/Chat schließen/Seite verlassen beendet Aufnahme; de-DE.
**Nichtfunktional:** WCAG 2.2 AA (Knopf ≥ 44 px, `aria-pressed`, Fokus sichtbar, Statuszeile `role="status"`, Reduced Motion), kein Layout-Sprung (Platz fest reserviert), kein Cloud-Fallback, keine Speicherung, keine neue Abhängigkeit.
**Nicht im Umfang:** weitere Sprachen, Sprachausgabe, Auto-Absenden, Statistik-Ereignis, Änderung von Funktion `chat`, Datenbank, Systemanweisung.

## 5. Architektur und Ablauf
Neuer, eigener Block **13b** innerhalb des Chat-Funktionsbereichs in `app.js` (nutzt `chatEingabe`, `chatFormular`, `chatBar`, `chatSchliessen`, `chatZaehlerAktualisieren`). Variablen mit Präfix `sprache…`. Zustand (nur Speicher): `bereit | hinweis | laedt | hoert | fehler`; ein Erkennungsobjekt höchstens gleichzeitig.
Ablauf: Klick Mikro → (erstes Mal je Seitenaufruf) Hinweis mit „Weiter“/„Abbrechen“ → `available({langs:['de-DE'], processLocally:true})` → bei „available“ `start()`; bei „downloadable“ Hinweis + Knopf „Sprachpaket laden (nur lokal)“ → `install()` → Start; sonst Fehlertext. Beim Start Browser-Abfrage Mikrofon. `result`-Ereignisse: Zwischenstand in Statuszeile, fertige Sätze an Cursorposition einfügen. `end`/`error`/Timeout 60 s/Escape/Chat zu/`pagehide`/`visibilitychange` → `stop()`/`abort()`. Fokus zurück ins Textfeld.

```mermaid
flowchart LR
  M[Mikrofon Nutzer] -- Audio --> B[Browser-Erkennung lokal, SODA-Modell]
  B -- Text --> T[Textfeld im Chat, Gerät]
  T -- Nutzer prüft/ändert --> S{Nutzer klickt Senden}
  S -- nur Text --> F[Supabase-Funktion chat, Frankfurt]
  F -- Text --> C[Claude, Anthropic]
  B -. kein Audio .-> X[(Keine Speicherung, kein Netz)]
```

## 6. Geplante Änderungen / Dateien
| Datei | Änderung | Commit |
|---|---|---|
| `website/js/app.js` | Block 13b (≈200 Zeilen), Kopfkommentar Abschnittsliste | `feat(chatbot): implement local speech recognition` |
| `website/css/style.css` | Abschnitt 25b: Knopf, Aufnahmezustand, Statuszeile, Reduced Motion, Noir | `feat(chatbot): add voice input interface` |
| (Fehlerfälle) | in 13b | `fix(chatbot): handle speech recognition errors` |
| `website/datenschutz.html` | Unterabschnitt „Spracheingabe“ unter `#chatbot`, Stand-Datum | `docs(privacy): document voice input data processing` |
| `dokumentation/spracheingabe/…` | Plan, Privacy-Assessment, Documentation, Abschlussbericht, Testprotokoll | `docs: …` |
| `CLAUDE.md` Kap. 21 + Stand, `AENDERUNGSVERLAUF.md`, `chatbot-regeln.md` (Hinweis) | nachziehen | mit Doku |
Unberührt: 17 HTML-Seiten (Markup), CSP, `supabase/`, Funktion `chat`, Consent-Banner, Statistik, Systemanweisung (daher keine Hochzählung von `ANWEISUNG_VERSION`). FAQ „Werden Daten von mir gespeichert?“ und der Chat-„Verstanden“-Hinweis werden in Phase 3 auf Widerspruch geprüft; ein neuer Satz dort nur bei Bedarf (betrifft dann 17 Seiten / Datenbank-FAQ).

## 7. Datenschutz- und Sicherheitskonzept (Vorabbild, Details Phase 3)
Audio: nur im Browser-Modell, nie in unserem Code, nie gespeichert/gesendet; Text: erst nach „Senden“ über bestehenden Weg (Supabase Frankfurt → Anthropic USA, bereits in der Erklärung). Kein Tracking, keine Statistik-Ereignisse, keine Logs von Inhalten, kein Browser-Speicher. Mikrofonzugriff nur per Klick, nur HTTPS/localhost, `file:` wird abgewiesen. Keine neue Consent-Kategorie. Offene juristische Punkte (nicht erfunden): ob die Browser-Verarbeitung für EquiBill eine Verarbeitung im Sinn der DSGVO ist, Rechtsgrundlage (Art. 6 Abs. 1 lit. b/f), § 25 TDDDG (Zugriff auf Endgerät: Mikrofon wird vom Nutzer ausgelöst), keine DSFA erwartet – alles „Beispiel, nicht rechtlich geprüft“. Restrisiko: Der Browseranbieter verantwortet das lokale Modell; die „lokal“-Aussage wird mit Netzwerk-Tab empirisch belegt (Test T3).

## 8. Fehlerbehandlung
Mikro fehlt · Erlaubnis verweigert (`not-allowed`) · lokale Erkennung nicht verfügbar · Sprachpaket fehlt/Installation scheitert · keine Sprache (`no-speech`) · Abbruch (`aborted`) · sonstiger Fehler · Mehrfachklick (Knopf sperrt, Zustandsmaschine) · Chat schließen während Aufnahme (Abort). Jeweils deutsche Kurzmeldung in der Statuszeile, nie Rohfehler. Tippen bleibt immer möglich.

## 9. Testkonzept (drei Ebenen getrennt)
- **Automatisch (von mir, ehrlich benannt):** Syntaxprüfung `app.js`; Suche nach `innerHTML`, `localStorage`, `fetch`/`XMLHttpRequest` im neuen Block (darf nichts finden); Simulation mit eingeschleustem Fake-`SpeechRecognition` im Browser-Pane (Zustände, Textanhängen, Abbruch, Chat schließen, Mehrfachklick, nicht unterstützt, 320/390/768/1440 px, Tastatur) → **nur UI-Logik, kein Beweis für echte Spracherkennung**.
- **Manuell durch dich (echtes Mikrofon):** Chrome ≥139 Desktop: erster Aufruf mit Hinweis und Paket-Download, Sätze einsprechen, bearbeiten, löschen, senden, Antwort; Berechtigung verweigern; Netzwerk-Tab (T3: keine Audio-Anfrage, nur `chat` nach Senden); Android-Chrome und Safari (soll „nicht unterstützt“ zeigen); Screenreader-Stichprobe.
- **Ausstehend/nicht durchführbar:** alles mit echtem Mikrofon durch mich; Ergebnisse trage ich erst nach deiner Rückmeldung ein.

## 10. Arbeitspakete und Aufwand
1 Doku-Commit Plan (0,25 h) · 2 Statusprüfung MDN (0,25 h) · 3 JS (2 h) · 4 CSS (1 h) · 5 Fehlerfälle (1 h) · 6 Tests (1,5 h) · 7 Datenschutz-Assessment + Erklärung (2 h) · 8 Doku/Bericht (1,5 h) · 9 Release (0,5 h) ≈ 10 h. Wartung: ~1 h je Quartal (Browser-API ist experimentell).

## 11. Kosten
Einmalig 0 €, laufend 0 €, keine API, keine Lizenz, keine Änderung der Chat-Kosten. Nur Arbeitszeit.

## 12. Risiken
API experimentell und nur Chrome/Edge; Sprachpaket-Download je Nutzer; Erkennungsqualität/Hintergrundgeräusche; Android unklar; juristische Punkte offen; Edge-Fall „Gerät ohne Modell-Unterstützung“ → dann nur Tippen.

## 13. Git-Workflow, Abnahme, Rollback
Nur `develop`, thematische Commits wie in §6, Co-Author-Zeile, kein Force, `main` unberührt. Push von `develop` nur nach Nachfrage. Phase 4: Diff `develop`↔`main`, Konfliktprüfung, Regressionstest (Chat Text, Schnellfragen, Kontaktformular), Release Notes, **deine Freigabe**, dann Merge in `main`, Push (GitHub Pages, bis 10 Min.), Live-Prüfung, Commit-IDs dokumentieren. Abnahme = Definition-of-Done-Liste aus deinem Auftrag; nur nachweislich Erfülltes wird abgehakt.
**Rollback:** Konstante `SPRACHE_AKTIV = false` in `app.js` (Knopf verschwindet) oder `git revert` der Feature-Commits; keine Datenbank-/Funktionsänderung, daher nichts zurückzurollen außerhalb Website.

## Verifikation dieses Plans
Quellen geprüft: MDN (`SpeechRecognition.available()`, `install()`, `processLocally`), Microsoft-Edge-Doku, caniuse, Chromium-Intent-to-Ship (On-Device Web Speech). Vor Phase 2 erneut prüfen (Stand Dez. 2026).
