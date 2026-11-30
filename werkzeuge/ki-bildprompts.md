# KI-Bildprompts – Shop-Bildserie (Stand 30.11.2026)

Vorlagen für ChatGPT (Bilderzeugung), damit alle Shop-Bilder wie **eine Serie** wirken.
Bildkonzept (Entscheidung 30.11.2026, CLAUDE.md Kap. 6):

- **Ebene 1 – Kategorien 01–03 (`shop.html`, Bildflächen):** Stimmung, **Schwarz-Weiß**, Menschen angeschnitten oder von hinten.
- **Ebene 2 – Produktkarten und Produktseiten:** eine **farbige Packshot-Serie**, gleicher Aufbau für alle sechs Produkte.

So gehst du vor:

1. Neuen Chat in ChatGPT öffnen und zuerst den **Grundstil** der jeweiligen Ebene einfügen.
2. Danach je Bild nur den **Produktteil** schicken, im selben Chat, damit Licht und Requisiten gleich bleiben.
3. Ergebnis mit der **Prüfliste** unten kontrollieren. Erst dann das PNG in `bilder-original/` legen.
4. Den verwendeten Prompt in `BILDLISTE.md` beim jeweiligen Bild eintragen (Handout 2.8).

---

## Ebene 2: Grundstil Packshot-Serie (zuerst einfügen)

```
Erstelle eine Serie fotorealistischer Produktfotos (Packshots) für eine fiktive Software- und
Vorlagenmarke im Pferdesport namens „EquiBill“. Für alle Bilder dieser Serie gilt:

- Format: Querformat 1536 × 1024 px. Hauptmotiv mittig mit etwas Luft links und rechts,
  damit ein 4:3-Ausschnitt möglich ist.
- Perspektive: Flatlay leicht schräg von oben (ca. 60°), ruhig und aufgeräumt.
- Untergrund: helles, warmes Ivory (#F3EFE8) mit einer Fläche in Blush (#E9C9C0), matt,
  feines Papier- oder Leinengefüge. Kein dunkles Holz.
- Licht: weiches Fensterlicht von links, sanfte lange Schatten, Mittelformat-Look, leichtes Korn.
- Farben: gedämpft, warm, fast monochrom; Oxblood (#6E1423) nur als kleiner Akzent.
- Requisiten (immer dieselben, sparsam): brauner Lederreithandschuh, Füllfederhalter in Oxblood,
  ein Stück Lederzügel. Höchstens zwei Requisiten pro Bild.
- Typografie auf den Vorlagen: elegante Didone-Serifenschrift für Überschriften,
  schlichte Grotesk für Text. Wortmarke „EquiBill“ dezent.
- Verboten: echte Marken, Logos, Gerätehersteller-Zeichen (kein Apfel, kein „MacBook“),
  Programmoberflächen fremder Software (kein Excel, kein Word, kein Instagram),
  erkennbare Gesichter, echte Namen. Nur Platzhalter wie „Dein Name“, „Dein Pferd“,
  „Musterstadt“, „Turnier Beispiel“.
- Texte auf den Vorlagen korrekt auf Deutsch und gut lesbar, Zahlen rechnerisch stimmig.

Bestätige kurz, dann schicke ich dir die einzelnen Produkte.
```

### Produktteile (einzeln schicken)

**EquiBill Manage** (Bildschirm bleibt leer; wir blenden die echte Oberfläche per HTML/CSS ein)
```
Bild 1: Ein schlanker, silberner Laptop ohne Herstellerlogo, frontal und gerade von vorn
fotografiert (nicht schräg), aufgeklappt auf dem Ivory-Untergrund. Der Bildschirm ist
gleichmäßig hell-elfenbeinfarben und komplett leer (kein Inhalt, keine Spiegelung),
damit später eine Oberfläche eingeblendet werden kann. Daneben der Lederhandschuh.
```

**Tournament Planner**
```
Bild 2: Gedruckte Tabellenvorlagen „Tournament Planner“: oben „Saisonplan 2026“ (Querformat)
mit Spalten Datum, Turnier, Pferd, Nenngeld, Transport, Summe; fünf Beispielzeilen mit
Platzhaltern (Turnier Beispiel, Pferd A, Pferd B), Gesamtsumme rechnerisch korrekt.
Darunter „Kostenkalkulation je Turnier“ und „Jahresübersicht“ mit kleinem Balkendiagramm.
Keine Programmoberfläche (kein Excel, kein Google Sheets), nur Papier. Füllfederhalter daneben.
```

**Rider Portfolio** (vorhanden, passt bereits; nur neu erzeugen, wenn der Untergrund heller werden soll)
```
Bild 3: Drei gedruckte Seiten „Rider Portfolio – Saison 2026“: Titelseite mit
Schwarz-Weiß-Foto einer Reiterin von hinten, Profilseite „Dein Name“ mit Platzhalterzeilen,
Seite „Sponsorenpräsentation“. Eine kleine Oxblood-Schleife als Akzent.
```

**Horse Portfolio** (vorhanden, passt bereits)
```
Bild 4: Gedrucktes Pferde-Exposé: Titelseite „Exposé – Dein Pferd“ mit Schwarz-Weiß-Porträt
eines Pferdekopfs, Innenseite mit Steckbrief (Rasse, Alter, Stockmaß als Platzhalter),
Abstammung und Kontaktfeld „Vorname Nachname“.
```

**Social Media Kit**
```
Bild 5: Ein Smartphone ohne Herstellerlogo liegt auf dem Ivory-Untergrund, daneben gedruckte
Vorlagen im EquiBill-Stil: zwei quadratische Beiträge (1:1), ein Beitrag 4:5 und eine Story (9:16):
„Training heute“, ein Zitat, „Turnierergebnis“ mit Platzhalter. Auf dem Display dieselbe
Vorlage als Beitrag, ohne Oberfläche eines sozialen Netzwerks.
```

**Equestrian Business Kit**
```
Bild 6: Eine aufgeschlagene Mappe mit mehreren gedruckten Business-Vorlagen im EquiBill-Stil:
„Angebot“ (Platzhalter-Adresse, Summe korrekt), „Kostenübersicht“ mit kleinem Diagramm,
„Checkliste“ mit Häkchen-Kästchen und ein Briefbogen mit Wortmarke „EquiBill“.
Leicht aufgefächert, ordentlich.
```

---

## Ebene 2b: Galeriebilder für die Produktseiten (Papierstapel, je Produkt 2 weitere)

Im **selben Chat** wie die Packshots erzeugen, damit Untergrund, Licht und Requisiten gleich bleiben.
Je Produkt: **G1 Detail** (eine Seite nah) und **G2 in Benutzung** (Vorlage auf Tablet/Smartphone, nur Hände).
Format wieder Querformat 1536 × 1024, Hauptmotiv mittig mit Luft links und rechts.

```
Galeriebilder: Erzeuge zu jedem Produkt zwei weitere Bilder derselben Serie (gleicher Ivory/Blush-
Untergrund, gleiches Fensterlicht von links, gleiche Requisiten, gleiche Typografie):
G1 Detail: Nahaufnahme einer einzelnen Seite der Vorlage, leicht schräg von oben, geringe
Schärfentiefe, Texte gut lesbar und korrekt.
G2 In Benutzung: Zwei Hände (nur Hände und Unterarme in dunklem Pullover, kein Gesicht, kein
Schmuck mit Logo) halten ein Tablet ohne Herstellerlogo, auf dem dieselbe Vorlage als Datei zu
sehen ist – ohne Programmoberfläche (kein Excel, kein Canva, kein PDF-Programm), nur die Seite.
Bestätige kurz, dann schicke ich dir die Produkte einzeln.
```

| Produkt | G1 Detail | G2 In Benutzung |
|---|---|---|
| Tournament Planner | „Kostenkalkulation je Turnier“ nah, Füllfederhalter am Rand | Tablet mit „Saisonplan 2027“ |
| Rider Portfolio | Profilseite „Dein Name“ nah | Tablet mit „Sponsorenpräsentation“ |
| Horse Portfolio | Seite „Steckbrief“ mit Abstammung nah | Tablet mit Titelseite „Exposé – Dein Pferd“ |
| Social Media Kit | zwei quadratische Beitragsvorlagen nah | Hand hält Smartphone ohne Logo mit der Story „Turnier Wochenende“ (ohne Oberfläche eines sozialen Netzwerks) |
| Equestrian Business Kit | „Angebot“ nah (Summe korrekt) | Tablet mit „Kostenübersicht“ |

Dateinamen nach dem Aufbereiten: `<produkt>-ki-galerie-1.webp`, `<produkt>-ki-galerie-2.webp`.

---

## Ebene 1: Grundstil Kategorien (Schwarz-Weiß-Serie)

```
Erstelle eine Serie fotorealistischer Schwarz-Weiß-Fotografien für eine fiktive Marke im
Pferdesport. Für alle Bilder gilt:

- Format: Hochformat 1024 × 1536 px.
- Stil: hochwertige Schwarz-Weiß-Fotografie, Low-Key, Gegenlicht, feines Korn,
  ruhige, intime Momente, Mittelformat-Look.
- Ort: heller, aufgeräumter Reitstall (Stallgasse, Sattelkammer, Büroecke im Stall).
- Menschen nur von hinten oder angeschnitten, keine erkennbaren Gesichter.
- Verboten: Logos, Marken, Gerätehersteller-Zeichen, lesbare fremde Programmoberflächen,
  Schriftzüge auf Kleidung.
```

**01 Software**
```
Bild A: Eine Reiterin von hinten über die Schulter fotografiert, hält ein Smartphone in der
Stallgasse; auf dem Display ist nur eine helle, unscharfe Oberfläche zu ahnen. Pferd im
Hintergrund unscharf.
```

**02 Business Tools** und **03 Marketing & Design**: vorhandene KI-Bilder (Nr. 11, 12) passen bereits.
Nur neu erzeugen, wenn sie nicht zu Bild A passen (dann mit derselben Grundbeschreibung):
```
Bild B: Hände an einem Schreibtisch in der Sattelkammer, die gedruckte Tabellen und ein
Notizbuch ordnen; Zaumzeug im Hintergrund.
Bild C: Eine Reiterin von hinten auf einer Stallbank, ein Smartphone in der Hand,
Abendlicht durch das Stalltor.
```

---

## Prüfliste vor dem Einbau (Handout Abschnitt 4)

- [ ] Keine Logos, Gerätemarken, fremden Programmoberflächen (Frage 5)
- [ ] Keine erkennbaren Gesichter, keine echten Namen (Frage 4)
- [ ] Texte auf den Vorlagen korrekt, Zahlen stimmen, nur Platzhalter (Frage 6, „Nichts erfinden“)
- [ ] Zeigt das Produkt so, wie es beschrieben ist (Frage 6)
- [ ] Untergrund, Licht und Requisiten passen zu den anderen Bildern der Serie
- [ ] Original (PNG mit C2PA) in `bilder-original/`, Prompt in `BILDLISTE.md` eingetragen
