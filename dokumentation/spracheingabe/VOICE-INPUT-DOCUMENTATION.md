# Spracheingabe im EquiBill-Chat – Technische Dokumentation

Stand: 15.12.2026 · Status: auf `develop` umgesetzt, **echte Mikrofontests stehen aus** (siehe Testing).

## 1. Überblick
- **Auftrag:** Kunden sollen Fragen einsprechen können; Text landet im Chat; keine neuen Kosten; Datenschutz prüfen; dokumentieren.
- **Lösung:** Web Speech API mit `processLocally = true` (Browser-Modell, kein Server). Chrome/Edge am Computer.
- **Begründung:** kostenlos, keine Bibliothek, keine API, Audio bleibt auf dem Gerät. Alternativen siehe `VOICE-INPUT-IMPLEMENTATION-PLAN.md` §3.
- **Abweichungen vom Plan:** (1) Hinweis- und Sprachpaket-Feld erscheint im scrollbaren Chat-Verlauf statt im Formular (sonst schrumpfte der Verlauf auf kleinen Fenstern). (2) Der Text wird erst beim Beenden ins Feld übernommen (Live-Vorschau in der Statuszeile), damit „Verwerfen“ sauber ist. (3) Nach dem Sprachpaket-Download startet die Aufnahme **nicht** von allein (neue Nutzergeste). (4) Der Chat-Hinweis und die FAQ blieben unverändert (Prüfung in `VOICE-INPUT-PRIVACY-ASSESSMENT.md`).

## 2. Architektur
- **Geändert:** `website/js/app.js` (Block 13b, im Chat-Bereich, Variablen `sprache…`), `website/css/style.css` (Abschnitt 25b), `website/datenschutz.html` (`#spracheingabe`, Stand 15.12.2026), `CLAUDE.md` Kap. 21, `AENDERUNGSVERLAUF.md`. **Neu:** dieser Ordner.
- **Unverändert:** die 17 HTML-Seiten (Knopf entsteht per JS), CSP, Supabase-Funktion `chat`, Datenbank, Statistik, Consent.
- **Abhängigkeiten:** keine. Nutzt vorhandene `chatEingabe`, `chatFormular`, `chatSenden`, `chatLog`, `chatFenster`, `chatZaehlerAktualisieren`, `CHAT_MAX_ZEICHEN`.
- **Zustand (nur Arbeitsspeicher):** `bereit | hinweis | laedt | hoert`; `spracheHinweisOk` (je Seitenaufruf); höchstens ein `spracheErkenner`.
- **Event-Listener:** Klick Mikrofon/Weiter/Abbrechen/Verwerfen; `MutationObserver` auf `hidden` des Chatfensters; `submit` des Formulars; `keydown` Enter (Textfeld) und Escape (Chat-Wurzel, Capture); `pagehide`; `visibilitychange`; Recognition-Events `result`, `error`, `end`.
- **Konstanten:** `SPRACHE_AKTIV` (Abschaltung), `SPRACHE_LANG = 'de-DE'`, `SPRACHE_MAX_MS = 60000`.

## 3. Ablauf
1. Klick auf Mikrofon (Fehlermeldung bei fehlender Unterstützung, `file:` oder unsicherem Kontext). 2. Datenschutzhinweis (einmal je Seitenaufruf) mit „Weiter/Abbrechen“. 3. `SpeechRecognition.available({langs:['de-DE'], processLocally:true})` (ohne Mikrofon, ohne Download). 4. „available“ → weiter; „downloadable/downloading“ → Feld „Sprachpaket laden“, `install()` im Klick; sonst Fehlertext. 5. `new SpeechRecognition()`, `processLocally = true`, Rückprüfung `=== true`, `start()`; der Browser fragt das Mikrofon. 6./7. Browser wandelt lokal um; `result`-Events füllen Vorschau. 8. Beim Beenden (Mikro-Klick, Timeout, Browserende) Einfügen an der Cursorstelle, 500-Zeichen-Grenze. 9. Nutzer bearbeitet. 10./11. „Senden“ wie bisher (`chatFrageSenden`).

## 4. Datenfluss
```mermaid
flowchart LR
  subgraph Geraet[Gerät]
    M[Mikrofon] -- Audio --> E[Browser-Erkennung lokal]
    E -- Text --> V[Vorschau, dann Eingabefeld]
  end
  V -- Senden: nur Text --> F[Supabase chat, Frankfurt] --> C[Claude, Anthropic]
  E -. kein Audio nach außen, keine Speicherung .-> X[(keine Ablage)]
```

## 5. Grenzen
Nur Chrome/Edge am Computer (≥139, experimentell); Safari/Firefox bewusst nicht (keine Lokal-Garantie); Android nicht belegt; Sprachpaket nötig (Download durch Browser); Erkennungsfehler und Hintergrundgeräusche möglich; `available()` meldet aus Datenschutzgründen „downloadable“, bis die Seite `install()` aufgerufen hat (daher der Klick „Sprachpaket laden“, auch wenn schon installiert); Mikrofonberechtigung kann dauerhaft verweigert sein; Chat per Doppelklick (`file:`) geht nicht. Bekannte Fehler: keine bekannt; ungetestet auf echter Hardware.

**Erweiterung A (16.12.2026):** Der Hinweis in nicht unterstützten Browsern nennt zusätzlich die Diktierfunktion des Geräts (z. B. Mikrofon der Handy-Tastatur). Das ist ein Textverweis, keine EquiBill-Funktion; die Verarbeitung liegt beim Gerät. Test (simuliert, Browser ohne `SpeechRecognition`, kein echtes Safari/Firefox): Hinweis erscheint, Tippen funktioniert, Konsole ohne Fehler. **Safari (echt, Leonie, 16.12.2026): Test bestanden** (Version nicht angegeben; Hinweis erscheint laut Rückmeldung wie erwartet). Firefox und Handy stehen aus.

## 6. Testing
**Testumgebung:** Browser im Claude-Programm (Chromium 156), localhost:8743. **Automatisiert/simuliert** (Browser-Pane, Fake-Methoden für `available/install/start/stop/abort`, **kein echtes Audio**): Hinweis, Abbrechen, Sprachpaket-Panel, `install()`, kein Auto-Start nach Install, Einfügen an Cursor mit vorhandenem Text, Mehrfachklick, Verwerfen, Chat schließen (Abbruch), Fehler `not-allowed`, 500-Zeichen-Kürzung, Escape, Senden während Aufnahme, kein neuer Eintrag in localStorage/sessionStorage, 390 px ohne horizontales Scrollen, Konsole ohne Fehler: **alle bestanden**.
**Manuell durchgeführt (echtes Mikrofon, Leonie, 15.12.2026, Screenshot vorliegend):** T1 Normalfall **bestanden**: eingesprochene Frage („was kostet der Tarif professional und wie funktioniert der Widerruf“) erschien als Text, wurde gesendet und vom Chat beantwortet; Statuszeile „Text übernommen“. Browser: Chrome 158.0.8127.108 (Offizieller Build, arm64), angegeben von Leonie.
**Manuell durchgeführt, Rückmeldung von Leonie am 15.12.2026 („alle Tests bestanden“):** T2 bis T10 (Netzwerk-Nachweis, Cursor-Einfügen, Abbruch/Escape/Chat schließen, Mikrofon verweigert, Stille, Mehrfachklick, Safari/Firefox-Hinweis, Tastatur/Darstellung, Regression Chat). Einzelbeobachtungen, Browser-Versionen und Screenshots zu T2 bis T10 wurden nicht übermittelt und sind hier nicht belegt; T11 (Android) war optional und wurde nicht gesondert gemeldet.
**Live-Test nach dem Deployment:** Chrome, funktioniert (Leonie, 15.12.2026). Browser der echten Mikrofontests: Chrome 158.0.8127.108 (arm64). T1 Chrome ≥139 Desktop: einsprechen, mehrere Sätze, bearbeiten, löschen, senden, Antwort; T2 Mikrofon verweigern; T3 Netzwerk-Tab: während der Aufnahme keine Audio-Anfrage; T4 Sprachpaket-Download; T5 Safari/Firefox: Hinweis „nicht unterstützt“; T6 Android-Chrome; T7 Tastatur (Tab, Enter, Escape); T8 Screenreader-Stichprobe; T9 320/768/1440 px; T10 Regression: Text-Chat, Schnellfragen, Kontaktformular; T11 online nach Deployment. Ergebnisse werden hier nachgetragen.

## 7. Kosten
Einmalig 0 €, laufend 0 €, keine API. Entwicklung ca. 10 h (Schätzung), Wartung ca. 1 h/Quartal. Chat-Kosten unverändert (Text wie bisher).

## 8. Wartung
- **Browser-Updates:** API ist experimentell; bei Änderungen MDN prüfen. **Weitere Sprachen:** `SPRACHE_LANG` und Hinweistexte; Prüfung `available()` je Sprache. **Technik tauschen:** nur Block 13b (nur lokal erlaubte Lösungen).
- **Fehlerdiagnose:** Konsole; Statuszeile zeigt Klartext; `SpeechRecognition.available(...)` in der Konsole abfragen.
- **Deaktivieren:** `SPRACHE_AKTIV = false`. **Rollback:** `git revert 776efcc 42ce5b6 4247e8c` (Spracheingabe, Oberfläche, Datenschutz).

## 9. Definition of Done (nur Nachgewiesenes abgehakt)
- [x] Vorüberlegungen und Plan dokumentiert, vor Entwicklung freigegeben (Freigabe im Dialog, 15.12.2026)
- [x] Entwicklung nur auf develop · [x] Mikrofon-Knopf integriert · [x] keine Kosten, keine externen Tools, keine Audiospeicherung im Code, kein Cloud-Fallback (Code)
- [x] Fehlerbehandlung implementiert · [x] Datenschutzbewertung und -erklärung · [x] Consent geprüft
- [x] Lokale Spracheingabe auf echtem Gerät (T1, Browser-Version offen) · [x] gesprochene Frage → Text → Antwort (T1) · [x] Netzwerk-Nachweis „kein Audio“ (gemeldet) · [x] Responsive/Barrierefreiheit (gemeldet, ohne Details) · [x] Regression Chat (gemeldet) · [ ] abschließende Freigabe · [ ] Merge in main · [ ] Live-Prüfung
