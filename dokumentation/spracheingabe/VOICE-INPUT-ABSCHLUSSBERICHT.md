# Spracheingabe im Chat – Abschlussbericht und Release Notes

Stand: 15.12.2026 · Status: **zur Abnahme, noch nicht in `main`**

## Bericht an die Geschäftsführung
- **Auftrag:** Kunden sollen ihre Frage einsprechen können, kostenlos, datenschutzgeprüft, dokumentiert.
- **Lösung:** Mikrofon-Knopf im Chat. Die Sprache wird nur im Browser des Kunden in Text umgewandelt. Der Text erscheint im Eingabefeld, kann geändert werden und geht erst mit „Senden“ an den bestehenden Chat.
- **Nutzen:** schnellere Eingabe, besonders bei längeren Fragen; Kundenservice-Wunsch erfüllt. Tippen bleibt immer möglich.
- **Kosten:** 0 € einmalig, 0 € laufend, keine neuen Dienste, keine Schlüssel, keine Bibliotheken.
- **Datenschutz (umgesetzt):** kein Audio bei EquiBill, keine Speicherung, kein Online-Ausweichen, Hinweis vor erster Nutzung, Datenschutzerklärung ergänzt, keine neue Statistik. **Offen (juristisch):** Einwilligungsfrage, Art. 9, Datenschutz-Folgenabschätzung, § 25 TDDDG, Verzeichnis. Alles Beispiel, nicht rechtlich geprüft.
- **Sicherheit:** nur nach Klick, nur HTTPS/localhost, Abbruch bei Schließen/Verlassen/Senden, 60 Sekunden Höchstdauer, nur sichere Textausgabe, Chat-Regeln unverändert.
- **Tests:** Oberfläche simuliert (ich, ohne echtes Audio) und alle Testfälle T1 bis T10 mit echtem Mikrofon von Leonie als bestanden gemeldet (Details und Browser-Versionen nicht festgehalten).
- **Einschränkungen:** nur Chrome/Edge am Computer (Version 139+, experimentelle Browser-Funktion); Safari/Firefox zeigen einen Hinweis; Android nicht belegt; Sprachpaket-Download durch den Browser.
- **Release-Status:** auf `develop`, Merge in `main` wartet auf Freigabe.
- **Empfehlung:** nach dem Livegang beobachten, ob Browser die Funktion ändern; Aussagen zu „lokal“ gelegentlich erneut mit dem Netzwerk-Tab prüfen.

## Release Notes
- Neu: Spracheingabe im Chat (lokal, de-DE), Mikrofon-Knopf, Sprachpaket-Hinweis, Verwerfen.
- Geändert: Datenschutzerklärung (Abschnitt Spracheingabe, Stand 15.12.2026).
- Mitgeliefert (bereits auf `develop`, noch nicht in `main`): Software-Seite mit Reitern 01–06 und Scroll-Pfeil (Commit 67d04dc).
- Nicht geändert: Chat-Funktion, Datenbank, Statistik, Consent.
- Commits: de5f317, 42ce5b6, 776efcc, 4247e8c, 9a51638, bfc2d5d (Spracheingabe); 67d04dc (Software-Seite).

## Release-Status (15.12.2026)
- Merge `develop` → `main`: Commit `00359ba` (kein Konflikt); `develop` auf `e9f6619`, `main` gepusht (`68a120b..00359ba`), kein Force-Push.
- Live-Prüfung (nur lesend, ohne Mikrofon, ca. 1 Minute nach dem Push): `app.js` und `datenschutz.html#spracheingabe` ausgeliefert; Chat zeigt den Mikrofon-Knopf und den Hinweis, Link zur Datenschutzerklärung stimmt, Konsole ohne Fehler, kein horizontales Scrollen bei 1024 px. Echte Spracherkennung live: noch nicht gesondert geprüft.
- Live-Test mit echtem Mikrofon in Chrome auf der veröffentlichten Website (Leonie, 15.12.2026): **funktioniert**. Browser: Chrome 158.0.8127.108 (arm64).
