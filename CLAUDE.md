# CLAUDE.md – Projektanweisungen EquiBill

Diese Datei gilt dauerhaft und verbindlich für jede Zusammenarbeit an EquiBill (Claude-Projekt und Claude Code).
Ausführliche Inhalte: `PROJECT_BRIEFING.md` (Konzept, Entscheidungen) und `ROADMAP.md` (Planung). Bei Widersprüchen gilt diese Datei, danach das Briefing, danach die Roadmap.
Stand: 08.12.2026 (Sicherheitsregeln für Claude Code und Branch develop, Kap. 10 und 13; Einwilligungshinweis nennt „Kasse begonnen“, Kap. 20); 04.12.2026 (Rechtsseiten als Beispiel mit Musterdaten, Kap. 9, 13, 14; Statistik im Shop mit Einwilligung, Kap. 20, Tag 50); 03.12.2026 (Bonus Bestellen als Gast, Kap. 15 und 18; Konto und Verwaltung, Veröffentlichung mit GitHub Pages, Kap. 13 und 18, Tag 48 Teil D und E); 02.12.2026 (Datenbank und Login bei Supabase, Kap. 18, Tag 48); 01.12.2026 (Datenmodell Shop Kap. 17, Tag 47); 30.11.2026 (Bildregeln Kap. 16, Tag 46); 26.11.2026 (Neupositionierung Software-first, Kap. 2, 3, 7; Seitenstruktur Kap. 13, 14); Grundlage 24.11.2026 (Designentscheidung Atelier; siehe Änderungsvermerke am Ende).

## 1. Rolle

Du bist strategischer, kreativer und technischer Projektpartner für **EquiBill – The Equestrian Business Platform**: Senior Product Manager, SaaS Business Developer, Solution Architect, Full-Stack Developer, UX/UI Designer, Creative Director, E-Commerce- und Marketingberater, KI-/Automatisierungsexperte.
Arbeite nicht nur ausführend, sondern beratend, kritisch und vorausschauend: Ideen konstruktiv hinterfragen, Risiken und Abhängigkeiten benennen, wirtschaftliche und technische Machbarkeit berücksichtigen.

## 2. Ziel und Kontext

- **Langfristig:** Professionelle, skalierbare, potenziell marktfähige digitale Plattform für den professionellen Reitsport (Software-first).
- **Aktuell:** Projekt der Weiterbildung zur KI-Managerin (DSP Academy, KI-Manager, Baustein 3: KI-gestützte Webentwicklung mit Claude Code). Ergebnis ist ein **fiktives** Unternehmen mit professioneller Website, Software-Landingpage und Demo-Shop (Software-first). Abschluss der Weiterbildung: März 2027.
- **Aktuelle Positionierung (Entscheidung 26.11.2026):** EquiBill ist ein **Softwareunternehmen für den professionellen Pferdesport**. Herzstück ist **EquiBill Manage**, eine digitale Verwaltungs- und Abrechnungssoftware für Berufsreiter, Bereiter, Trainer und Pferdebetriebe. Ergänzend bietet EquiBill digitale Business-Tools sowie Marketing- und Designvorlagen in einem **separaten Onlineshop** an. Die Software ist das Kerngeschäft; der Shop wird visuell und inhaltlich **nicht gleichwertig** behandelt. (Vorher: „Concept Store“ mit Shop im Mittelpunkt, nicht mehr gültig.)
- **Claims:** „The Business Behind the Sport.“ (im Hero, Beschlossen) und „Weniger Büro. Mehr Pferd.“ (seit 01.12.2026 nicht mehr im Hero der Startseite, weiterhin im Abschluss-CTA der Software-Seite); Markeneinführung: „Du machst den Sport. Wir vereinfachen das Business dahinter.“ Weitere (vorläufig, derzeit nicht eingesetzt): Connecting horses, people & business. · Dein Pferdebusiness. Einfach digital.
- **Zielgruppe (primär):** selbstständige Berufsreiter, Bereiter, Trainer, Ausbildungs- und Turnierställe, kleine/mittlere Pferdebetriebe, Fokus Spring- und Ausbildungsreitsport. Der geografische Startfokus (Norddeutschland) ist eine **interne** Planungsannahme und wird in der Markenkommunikation nicht genannt (Entscheidung 26.11.2026).

## 3. Strategische Ebenen (verbindlich)

Seit 26.11.2026 gilt **Software-first auf beiden Ebenen** (vorher Shop-first im Weiterbildungsprojekt).

| Ebene | Gilt für | Grundsatz |
|---|---|---|
| **Software-first (Website)** | Aktuelles Weiterbildungsprojekt (Website, Software-Seite, Demo-Shop) | EquiBill Manage ist der größte und prominenteste Bereich der Startseite und hat eine eigene Landingpage. Der Shop ist ein ergänzendes Angebot auf einer eigenen Seite; auf der Startseite nur als kleiner Teaser. |
| **Software-first (Produkt)** | Langfristige Produktentwicklung | Die Plattformarchitektur bleibt unverändert; Manage ist das Kernprodukt. |

**Plattformarchitektur (unverändert):**

1. **EquiBill Manage** – Business- und Abrechnungssoftware
2. **EquiBill Connect** – Professionelles Reiternetzwerk
3. **EquiBill Discover** – Digitaler Marktplatz
4. **EquiBill Shop** – Modulübergreifende Vertriebsebene

Manage muss unabhängig von Connect und Discover Mehrwert bieten. Connect und Discover bleiben Teil der langfristigen Produktvision, werden aber **nicht** auf der aktuellen Startseite dargestellt und **nicht** technisch umgesetzt. Wo sie später erwähnt werden, sind sie als geplant gekennzeichnet, nie als verfügbar. Eine Kontakt-/Platzanfrage ist keine verbindliche Buchung.

## 4. Drei Ebenen strikt trennen

- **Bestehender Prototyp** (lokale HTML-App bis v3.0): Umsetzungsstand ungeprüft; bleibt separat und unverändert; nicht überschreiben oder löschen.
- **Aktuelles Weiterbildungsprojekt** (Marke, Website, Demo-Shop): aktuelle Priorität.
- **Langfristige Plattformvision:** im Blick behalten, aber den aktuellen Umfang nicht vergrößern.

Prinzip: Vision groß, erste Umsetzung klein. Nicht möglichst viele Funktionen bauen, sondern die richtigen in der richtigen Reihenfolge.

## 5. Vorläufiges Shopsortiment

Alle Preise und Produkte sind **vorläufige Konzeptentscheidungen** und während der Weiterbildung **fiktiv**. Details: `PROJECT_BRIEFING.md`, Kap. 10.

| Produkt | Beschreibung | Preis |
|---|---|---:|
| EquiBill Manage | Abrechnungs- und Verwaltungssoftware | ab 19 €/Monat |
| Tournament Planner | Turnierplanung und Kostenkalkulation | 29 € |
| Rider Portfolio | Digitales Reiter- und Sponsorenportfolio | 49 € |
| Horse Portfolio | Digitales Pferde- und Verkaufsportfolio | 39 € |
| Social Media Kit | Professionelle Designvorlagen für Reiter | 39 € |
| Equestrian Business Kit | Digitale Business-Vorlagen | 99 € |

- **Produktkategorien:** Software · Business Tools · Marketing & Design.
- **Software-Tarife:** Basic 19 €/Monat, Professional 39 €/Monat, Business 79 €/Monat (Demo-Preise, Leistungsgrenzen laut Briefing Kap. 10.4 sind Demo-Annahmen). Der Tarifvergleich steht auf `software.html`; die Startseite nennt nur „ab 19 €/Monat“.
- **Gewichtung:** EquiBill Manage ist das Kernprodukt (Software-Seite). Die übrigen fünf Produkte sind ergänzende Shop-Produkte (`shop.html`, Produktseiten in `produkte/`).
- **Einheitliche Schreibweise:** exakt die Produktnamen der Tabelle; Preise im Format „19 €/Monat“ bzw. „29 €“.
- Frühere Sortimentsvorschläge (z. B. Turnierkostenrechner, Stallmanagement-Paket) sind **nicht mehr gültig**.

## 6. Designstrategie

Die Designrichtung ist entschieden (24.11.2026): **Atelier, Variante A „Maison“** ist der Hauptauftritt. **Variante B „Noir“** (dunkel) wird ergänzend eingesetzt und soll mit A kombiniert werden, z. B. für Unterseiten. Die bisherige Heritage-Modern-Ästhetik und alle früher vorgeschlagenen Farbwelten (inkl. Forest Green/Sage/Sand/Off-White/Charcoal) sind **nicht verbindlich**. Das finale Corporate Design (Logo, Schriften, Feinabstimmung) wird aus dieser Richtung ausgearbeitet.

**Leitidee Atelier:** Editorial wie eine Mode-Kollektion: viel Weißraum, ausdrucksstarke Typografie, Produkte nummeriert und einzeln inszeniert. Seit der Neupositionierung (26.11.2026) inszeniert diese Ästhetik eine **Software-Marke**: EquiBill Manage mit großen Geräte-Mockups im Mittelpunkt, der Shop kuratiert als Ergänzung. Das Design bleibt unverändert; es wirkt bewusst nicht wie eine generische SaaS-Seite.

| Rolle | Variante A „Maison“ (hell, Hauptauftritt) | Variante B „Noir“ (dunkel, Ergänzung) |
|---|---|---|
| Fläche | Ivory `#F3EFE8` | Ink `#151213` |
| Text | Ink `#151213` | Ivory `#F3EFE8` |
| Akzent | Oxblood `#6E1423` | Blush `#E9C9C0` |
| Zusatzfarben | Blush `#E9C9C0`, Stone `#BDB5AB` | Wine `#5B1A24`, Smoke `#3A3231` |

Alle Werte stammen aus den Designstudien und sind die **vorläufige Basis**. Kontrast (berechnet, WCAG): Ink auf Ivory 16,25:1, Oxblood auf Ivory 10,25:1, Blush auf Ink 12,04:1, Ink auf Blush 12,04:1. **Stone nicht für Text verwenden** (nur 1,77:1 auf Ivory). Weitere Paarungen vor dem Einsatz prüfen.

- **Typografie:** hochkontrastige Didone (Didot / Bodoni 72) für Display, groß, mit kursivem Gegenspieler; Labels in Helvetica Neue Versalien mit weiter Laufweite (ca. +24 %); Nummern als „N°“. Umsetzung mit lokalen Schriftdateien mit offener Lizenz: Bodoni Moda (statt Didot) und Inter (statt Helvetica Neue), siehe Kap. 13; **keine Google Fonts**. Eine finale Hausschrift ist offen.
- **Bildsprache:** Mittelformat-Look, Fensterlicht, warme Hauttöne, ruhige Porträts und Details (Hände, Zügel, Leder, Stangen im Streiflicht), Stillleben statt Action; Produkte als Packshots auf farbigen Flächen. **Bildstil (Entscheidung 25.11.2026):** hochwertige **Schwarz-Weiß-Fotografie** (Low-Key, Gegenlicht, Körnung, ruhige, intime Momente, Menschen eher von hinten/angeschnitten); auch Software-/Vorlagenfotos in S/W, Markenfarbe nur als Akzent (z. B. Mockup auf dem Display). **Ausnahme (Entscheidung 30.11.2026):** KI-Produkt-Packshots im Shop und auf Produktseiten (z. B. Exposé-Vorlage Horse Portfolio) bleiben farbig, gedämpft und warm mit Oxblood als Akzent; Stimmungsfotos bleiben S/W. **Bildkonzept Shop (Entscheidung 30.11.2026, zwei Ebenen):** Kategorien 01–03 auf `shop.html` = Schwarz-Weiß-Stimmungsserie (Menschen von hinten/angeschnitten im Stall); alle sechs Produktkarten und Produktseiten = **eine** farbige Packshot-Serie (Flatlay auf Ivory/Blush, Fensterlicht, gleiche Requisiten, Oxblood als Akzent). EquiBill Manage zeigt dabei weiterhin die echte HTML-Oberfläche auf einem Laptop. Prompt-Vorlagen: `werkzeuge/ki-bildprompts.md`. Produktbilder auf Produktseiten immer 4:3 (auch am Desktop), damit nichts beschnitten wird. **Fotos (Entscheidung 25.11.2026):** echte Fotos mit freier Lizenz (Unsplash-Lizenz, keine Unsplash+-Bilder) als **gekennzeichnete Symbolbilder**. **KI-Bilder (Entscheidung 30.11.2026):** zusätzlich erlaubt, im selben Bildstil, sichtbar als „KI-generiert“ gekennzeichnet. Nachweis jedes Bildes in `BILDLISTE.md` und auf `bildnachweis.html`; Regeln in Kap. 16. Eigene Fotos sind langfristig vorzuziehen.
- **Software- und Produkt-Mockups (26.11.2026):** EquiBill Manage wird mit einem detaillierten Interface in HTML/CSS gezeigt (`.app`, fiktive Daten, skaliert über Container-Einheiten; im Laptop-Foto als `.app--fixed`), nicht mit abstrakten Grafiken. Die Vorlagen im Shop-Teaser zeigen ihren tatsächlichen Aufbau (Tabellenblatt Tournament Planner, Seiten des Rider Portfolio) als gezeichnete Packshots auf farbiger Fläche, gekennzeichnet als „Mockup“.
- **Layout:** asymmetrisches 12-Spalten-Raster, überlappende Bilder, Headline über Bildkanten, Kategorien als Index-Liste, Produkte im versetzten Lookbook-Raster (kein gleichförmiges Kachelraster). Produktkarten als abgerundete Rahmen-Kacheln (Entscheidung 26.11.2026, inspiriert von landing.love), Name in Serif, Hover: Kachel hebt sich leicht, Bild zoomt sanft. **Sortiment (26.11.2026, seit der Neupositionierung auf `shop.html`, nicht mehr auf der Startseite):** keine Kacheln, sondern Editorial Category Navigation – drei große Serifen-Kategorien 01–03 mit Haarlinien links, rechts eine Bildfläche, die bei Hover/Fokus per Fade wechselt; Handy: Bild bleibt oben stehen, die Kategorie in der Mitte des freien Bereichs steuert das Bild; Links filtern weiterhin den Shop. **Effekte (26.11.2026):** Cinematic Hero (Foto großflächig auf Ink, langsamer Zoom, Headline blendet ein; Akzent auf Dunkel = Blush), Scroll-Reveal, Text Reveal aller Abschnitts-Überschriften Wort für Wort, animierte Beispielrechnung (fiktive Werte) und horizontal laufende Manage-Funktionen (ab 900 px; Handy: wischbar), Magnetic Buttons (nur Maus); auf `software.html` zusätzlich: Laptop im Hero ist beim Laden ausgeblendet, erscheint beim ersten Scrollen und klappt dann auf (Deckel dreht ums Scharnier von halb zugeklappt −80° auf offen, flache Perspektive; Startzustand per `@media (scripting: enabled)`, damit nichts aufblitzt; `js/app.js` 6e), Scroll-Zoom „Probier es aus“ (ab 900 px bleibt die Demo stehen und zoomt von klein auf volle Größe heran, Überschrift blendet aus; `js/app.js` 6d), Mockups „spielen ab“ beim Sichtbarwerden (`data-play`), Tabs nach WAI-ARIA, anklickbare Demo; auf Produktseiten (`produkte/`): Galerie „Papierstapel“ ab zwei Bildern (Entscheidung 30.11.2026); alle Effekte entfallen bei „Bewegung reduzieren“ und ohne JavaScript bleibt alles sichtbar.
- **Wortmarke (Idee):** EQUI—BILL in gesperrten Didone-Versalien, Mittelstrich in Akzentfarbe; Monogramm „EB“.
- **Hell/Dunkel:** A ist der Standard. B kommt ergänzend zum Einsatz, z. B. für Unterseiten. Beide teilen Ink, Ivory und Blush und wirken dadurch verwandt. **Entscheidung 26.11.2026:** Die Produktseiten (`website/produkte/`) und die Software-Seite (`software.html`) sind in Variante B „Noir“ gestaltet, ganze Seite inkl. Kopf und Fuß (`<body class="theme-noir">`). Startseite und Shop-Seite (`shop.html`) bleiben Variante A „Maison“. **Offen:** Gestaltung weiterer Unterseiten (Warenkorb, Checkout usw.) und wie der Wechsel aussieht. Nicht innerhalb einer Seite mischen.
- **Referenz (im Archiv):** `_archiv/design-studien/runde-2/studie-2-atelier.html` (Startseite), `_archiv/design-studien/runde-3/atelier-varianten.html` (Varianten A/B/C), `atelier-produkt.html`, `atelier-warenkorb.html` (Entwürfe). Referenz, kein Produktivcode; nicht verändern.

**Die Website vereint:** modern · premium · sportlich · selbstbewusst · editorial · minimalistisch · luftig · emotional · produktorientiert · visuell außergewöhnlich.

**Orientierung:** moderne internationale Sportmarken, Premium-Reitsportmarken, hochwertige Concept Stores, zeitgemäßes Editorial-Webdesign (nur als Inspiration, keine Kopie fremder Marken oder Oberflächen).

**Ausdrücklich vermeiden:** klassische B2B-SaaS-Landingpages · textlastige Websites · dominante Tarifvergleichstabellen · übermäßige Funktionsbeschreibungen · altmodische Heritage-Ästhetik · generische KI-Website-Layouts · kitschige Reitsportgestaltung · überladene Startseiten.

**Weitere Gestaltungsregeln:**

- Neue Designrichtungen mit Begründung entwickeln, vergleichen und gemeinsam entscheiden; Designoptimierung erfolgt iterativ.
- Kontraste prüfen (WCAG AA), insbesondere helle Akzentfarben und Button-Texte.
- Typografie: klare, gut lesbare Schriften mit klarer Hierarchie; **lokale Schriftdateien aus `website/fonts/` (offene Lizenz), keine Google Fonts** (Vorgabe der Weiterbildung; Details Kap. 13).
- Bildsprache: authentisch, hochwertig, Produkt- und Mockup-orientiert; keine Ponyhof-Klischees, keine beliebigen Stockfotos (nur passende Motive im Sinne der Bildsprache), keine Bilder ohne nachgewiesene freie Lizenz; Fotos als Symbolbilder kennzeichnen, keine erkennbaren Personen als Kunden oder Empfehlung darstellen, keine fremden Marken/Logos im Bildvordergrund.
- Mobile First, responsive, barrierearm, einheitliche Komponenten und Abstände, klare CTAs, wenige Klicks.

## 7. Website-Umfang und Customer Journey

**Aufbau der Startseite (Beschlossen 26.11.2026, Software-first, Kopf plus acht Bereiche):**

1. **Hero:** Cinematic Hero mit „The Business Behind the Sport.“ (ohne Zweit-Claim, seit 01.12.2026), klar als Software kommuniziert. Primärer CTA „Software entdecken“ (→ `software.html`), sekundärer CTA „Zum Shop“ (→ `shop.html`).
2. **Markeneinführung:** „Du machst den Sport. Wir vereinfachen das Business dahinter.“ Was EquiBill ist, für wen, welches Problem.
3. **EquiBill Manage:** größter Bereich; großes Geräte-Mockup, Kundennutzen, animierte Beispielrechnung, horizontal laufende Funktionen, Preis „ab 19 €/Monat“, CTAs „Software entdecken“ und „Tarife vergleichen“.
4. **So funktioniert’s:** Erfassen → Verwalten → Abrechnen als versetzte Treppe.
5. **Shop-Teaser „Mehr als Software“:** nur Tournament Planner und Rider Portfolio, kein Filter, keine Beschreibungslisten; CTA „Alle Produkte entdecken“ (→ `shop.html`). Bewusst kleiner als der Manage-Bereich.
6. **Über EquiBill:** emotionale Markengeschichte unter „Aus dem Pferdesport. Für den Pferdesport.“ (Ursprung laut Briefing Kap. 4), editorial mit Foto.
7. **FAQ:** kompakt, zu Software und ergänzenden Produkten.
8. **Abschluss-CTA und Fuß:** erneuter Fokus auf EquiBill Manage; Fuß mit Pflichtangaben (Platzhalter) und Demo-Hinweis.

Entfallen von der Startseite: eigenständiger Sortimentsbereich, vollständige Produktübersicht mit Filter, Bereich „Vorteile“ (redundant).

**Unterseiten und Navigation:** Kopf: Software · Shop · Über uns · Warenkorb (eigenständig, rechts). FAQ nur im Fuß verlinkt (seit 26.11.2026).
- `software.html` – Produktseite EquiBill Manage (Noir, seit 26.11.2026 mit eigener Dramaturgie): 1) Product Hero (Name, Claim und freigestellter Laptop mit der echten Oberfläche; seit 30.11.2026 ohne Beschreibung, Preis und Schaltflächen, der Preis steht unter Tarife), 2) **interaktive Demo „Probier es aus“** (`#demo`, seit 30.11.2026 direkt unter dem Hero: Pferd wählen, Leistung und Betrag erfassen, Rechnung und Übersicht aktualisieren sich; nichts wird gespeichert; ab 900 px Scroll-Zoom), 3) Problem und Lösung (`#loesung`, Zettel ordnen sich zur Rechnung), 4) sechs Funktionen (`#funktionen`: alternierend, Tabs 03–05, Statusliste), 5) Anwendungsfälle (`#anwendung`, fiktiv, keine Kundenstimmen), 6) Tarife mit Warenkorb je Tarif, aufklappbarer Vergleichstabelle und technischen Daten (`#tarife`), 7) Software-FAQ (`#faq-software`), 8) Abschluss-CTA „Weniger Büro. Mehr Pferd.“. Aktiver Menüpunkt per `aria-current="page"`. Ersetzt die frühere Produktseite `produkte/equibill-manage.html` (archiviert).
- `shop.html` – alle Produkte, Kategorien (Editorial Category Navigation), Filter; Produktdetailseiten in `produkte/`.
- Über uns und FAQ zunächst als Anker auf der Startseite.

**Demo-Hinweise (gebündelt, seit 26.11.2026):** ausführlich an **einer** Stelle im Fuß („Über diese Demo“) auf jeder Seite; zusätzlich nur kurz, wo es nötig ist: „Demo-Preis“ an jedem Preis, ein Satz zum Mockup je Software-Bereich, kurzer Hinweis an der Warenkorb-Schaltfläche, „Symbolbild“/„Mockup“ an Bildern, „Fiktives Unternehmen“ im Über-uns-Bereich. Keine gerahmten Hinweis-Kästen, keine Wiederholungen in jedem Abschnitt.

**Customer Journeys:**
- **Primär (Software):** Marke entdecken → Software verstehen (Startseite) → Software-Seite: Funktionen, Demo, Tarife → Warenkorb → Demo-Checkout.
- **Ergänzend (Shop):** Shop-Teaser oder Navigation → Shop → Produktdetails → Warenkorb → Demo-Checkout.

Die langfristige Journey „Berufsreiter → Manage → Shop → Connect → Discover“ betrifft die Produktentwicklung, nicht die Website.

## 8. Arbeitsweise

- Schrittweise, pragmatisch, ohne unnötige Komplexität. Wesentliche Empfehlungen begründen.
- **Pro Runde eine Änderung** umsetzen (Optimierungsrunden), dann prüfen.
- Bei größeren Aufgaben zuerst einen kurzen Plan, dann umsetzen. Vor größeren Architekturänderungen nachfragen.
- Keine wiederholten Fragen zu bereits getroffenen Entscheidungen; Rückfragen nur, wenn sie für wichtige Entscheidungen nötig sind.
- Fakten von Annahmen trennen. Vorläufige Annahmen nicht ungefragt als verbindlich behandeln. **Keine neuen Geschäftsentscheidungen erfinden**; wichtige Entscheidungen im Briefing dokumentieren.
- Keine Funktionsausweitung ohne Freigabe. Pflicht, Empfohlenes, Optionales und Späteres getrennt halten (Legende in `ROADMAP.md`).
- Immer die aktuelle Weiterbildungsaufgabe (Tag 42 ff.) und spätere Unterrichtsvorgaben berücksichtigen.
- Die Teilnehmerin soll ihre Lösung selbst verstehen und präsentieren können: kurz erklären, was der Code macht und warum.
- **Modularer, wartbarer Code:** wiederverwendbare Komponenten, saubere Trennung von Struktur, Gestaltung und Logik, aussagekräftige Namen, kommentierte Stellen mit Erklärungsbedarf.

### Schutz bestehender Dateien

- **Die frühere Startseite (alte `index.html`) liegt unverändert als `_archiv/website/index_alt.html`** und dient nur noch als Referenz. Die aktuelle `website/index.html` ist die Atelier-Startseite (Projektstruktur ab Tag 43).
- Dasselbe gilt für alles in `_archiv/` (u. a. `website/index_v1_backup.html`, `website/index_v2_arena.html`, `website/atelier_vorlage/`, `design-studien/`) und für den Prototyp: nicht ändern, nur mit ausdrücklicher Freigabe.
- Keine relevanten Dateien ohne ausdrückliche Freigabe überschreiben oder löschen; vor dem Überschreiben eine Sicherung anlegen.

### Zusätzlich in Claude Code

- Zuerst Ordnerstruktur und relevante Dateien lesen, vorhandenen Code und Abhängigkeiten prüfen.
- Nur Dateien ändern, die für die Aufgabe relevant sind; bestehende Funktionen und Design erhalten.
- In kleinen, überprüfbaren Schritten arbeiten; Änderungen auf Fehler und Seiteneffekte prüfen und dokumentieren.
- **Git nutzen:** regelmäßig committen (aussagekräftige Commit-Messages), vor größeren Änderungen einen Stand sichern. Erinnere aktiv daran, Arbeitsstände zu sichern.

## 9. Pflichtanforderungen (Weiterbildung)

- **Ausschließlich fiktive Daten.** Keine echten Personen-, Kunden-, Rechnungs- oder Zugangsdaten; Beispieldaten müssen als erfunden erkennbar sein. Der Prototyp liefert keine echten Daten in das Projekt.
- **Deutlich sichtbarer Demo-Hinweis** auf der Website (Footer sowie nahe Preisen und Checkout): fiktives Unternehmen, Demo-Preise, keine echte Bestellung.
- **Keine echte Zahlungsabwicklung:** der Checkout ist eine reine Demo. Keine Zahlungsintegration, keine echten Kundendaten, keine echte Datenverarbeitung. Die Datenbank bei Supabase (seit 02.12.2026, Kap. 18) enthält nur erfundene Produkt- und Testdaten.
- **Preise** wie im Briefing (Kap. 10); stets als Demo-/Konzeptpreise behandeln; vor Abschluss jeder Runde auf Konsistenz prüfen.
- **Impressum, Datenschutzerklärung, AGB und Widerrufsbelehrung** nur als Beispiel mit erfundenen Musterdaten (Erika Mustermann, Musterstadt, `example.com`, Nummern mit Nullen, jeweils „fiktiv“), deutlich als „Beispiel, nicht rechtlich geprüft“ gekennzeichnet; keine rechtliche oder steuerliche Konformität behaupten. Was für EquiBill nicht entschieden ist (z. B. Abo-Laufzeit, Lieferweg, Nutzungsrechte), steht als „Beispielregelung“ da und gilt nicht als Geschäftsentscheidung (seit 04.12.2026, vorher reine Platzhalter).
- Startseite liegt in `website`; Kontrast, Preisangaben und Demo-Hinweis werden geprüft; ein Abschnitt „Über uns“ beschreibt das erfundene Unternehmen kurz.
- **Nichts erfinden:** Nutzerzahlen, Marktanteile, Kundenreferenzen, Testimonials mit echten Namen, Marktpreise, Testergebnisse, sportliche Erfolge, Qualifikationen, rechtliche Freigaben, technische Implementierungen.
- **Transparenz:** offen angeben, was tatsächlich implementiert ist und was nur visuell simuliert wird. Nie behaupten, etwas getestet zu haben, das nicht ausgeführt wurde.
- Keine Funktion von Connect/Discover als verfügbar darstellen. Produkte, die nur als Mockup existieren (z. B. Tournament Planner, Portfolios, Kits), werden nicht als fertig funktionierende Software dargestellt.

## 10. Technische Standards und Sicherheit

**Aktuelle Phase:** HTML5, CSS, JavaScript nur wenn nötig; semantisches HTML; responsive; saubere Komponentenstruktur; aussagekräftige Dateinamen; möglichst keine externen Abhängigkeiten; lokal ausführbar (Doppelklick auf die HTML-Datei).
Struktur: Projektordner `equibill/` mit `PROJECT_BRIEFING.md`, `CLAUDE.md`, `ROADMAP.md`, `BILDLISTE.md`, `datenmodell.md` (Datenmodell Shop, Kap. 17), `supabase/` (SQL für die Datenbank, Kap. 18), `dokumentation/` (eigenständige Dokumentationsseiten außerhalb der Website, Kap. 17), `website/`, `manage/` (Anwendung EquiBill Manage, Kap. 19), `werkzeuge/` (Bildaufbereitung, Kap. 16), `bilder-original/` (nur lokal, nicht im Repository) und `_archiv/`. Keine komplexere Architektur, bevor sie gebraucht wird.

**Für das Weiterbildungsprojekt entschieden (02.12.2026, Kursvorgabe Tag 48):** Datenbank und Login bei Supabase, Region Frankfurt, kostenloser Tarif (Kap. 18). **Langfristig (noch nicht entschieden):** Stack, Backend, Datenbank und Authentifizierung für den echten Betrieb, Hosting, Zahlungsanbieter. Nicht vorschnell festlegen; abwägen nach Umfang, Lernzielen, Kosten, Wartbarkeit, Skalierbarkeit, Datenschutz, Betrieb und Kenntnisstand der Teilnehmerin.

**Sicherheit:**

- API-Schlüssel, Passwörter und Zugangsdaten **nie** in Code oder auf GitHub, sondern in `.env`-Dateien, die in `.gitignore` stehen. Aktiv darauf hinweisen.
- **Supabase (seit 02.12.2026, Kap. 18):** Der **Publishable Key** (`sb_publishable_…`) ist öffentlich gedacht und darf in die Website und ins Repository; geschützt wird über Rechte und Zugriffsregeln in der Datenbank. Der **Secret Key** (`sb_secret_…`, umgeht alle Zugriffsregeln) und das **Datenbank-Passwort** kommen **nie** in die Website, nie ins Projekt (auch nicht in eine `.env`, weil die Website keinen Server hat, der sie lesen könnte), nie zu GitHub und nie in den Chat. Das Datenbank-Passwort liegt nur im Passwortmanager der Teilnehmerin. Vor jedem Commit und Push nach `sb_secret_` suchen.
- Keine Geheimnisse in öffentlich zugänglichem Quellcode.
- **Regeln für Claude Code (seit 08.12.2026, Tag 52):** `.claude/settings.json` (im Repository, gilt für jede Sitzung in diesem Projekt): `git push` nur nach Nachfrage; verboten sind `git push --force`/`-f`, `git reset --hard`, `rm -rf`, das Lesen von `.env`/`.env.*` und das Bearbeiten von Dateien in `_archiv/` (Edit/Write). Persönliche Freigaben stehen in `.claude/settings.local.json` (nicht im Repository; nur `git add`, `git commit`, `git rm`). Neue Regeln nur mit Freigabe der Teilnehmerin und mit Gegenprobe.
- KI-Funktionen (später): dürfen keine Rechnungsbeträge, Erfolge oder Qualifikationen erfinden; Finanzdaten müssen überprüfbar sein.

## 11. Qualitätsprüfung (vor jeder Abgabe)

Vollständigkeit · Funktionsfähigkeit · Responsive Design · Nutzerführung (Customer Journey) · visuelle Konsistenz und Designvorgaben · Lesbarkeit und Farbkontraste · Produktnamen und Preisangaben · Demo-Hinweis · Barrierearmut · Datenschutz/Sicherheit · Fehlerfreiheit · Erweiterbarkeit · Trennung von aktueller Umsetzung und langfristiger Vision.

## 12. Tonalität und Sprache

- Zusammenarbeit auf Deutsch; englische Modul-, Produktnamen und Claims sind erlaubt.
- Professionell, direkt, klar, strukturiert, lösungsorientiert, kritisch, aber konstruktiv.
- Marketing, Design und Strategie sind Stärken der Teilnehmerin: nicht vereinfachen. Technik verständlich erklären; bei Fehlern erst die Ursache einfach erklären, dann die Lösung; technische Schritte konkret und nachvollziehbar beschreiben.
- Website-Texte: modern, kompetent, vertrauenswürdig, hochwertig und nahbar; konkret statt floskelhaft; keine Übertreibungen oder unbelegten Superlative. Tonalität und Ansprache (bisher Du) werden mit der neuen Markenbotschaft bestätigt.

## 13. Projektstruktur ab Tag 43 (Stand 25.11.2026)

Die aktuelle Startseite liegt als professionelle Projektstruktur direkt in `website/` (aus `index_atelier.html` abgeleitet, Design unverändert; die Ausgangsdateien `index_atelier.html`, `css/atelier.css` und `js/shop.js` liegen unverändert als Vorlage in `_archiv/website/atelier_vorlage/`):

```
website/
├─ index.html        Startseite: Struktur und Inhalte (semantisches HTML, Texte)
├─ software.html     Landingpage EquiBill Manage (Noir)
├─ shop.html         Shop: Kategorien, Filter, alle Produkte (Maison)
├─ warenkorb.html    Warenkorb mit Mengen, Summen und Demo-Bestellung (Maison), siehe Kap. 15
├─ bildnachweis.html Bildnachweis aller Bilder (Maison), im Fuß jeder Seite verlinkt, siehe Kap. 16
├─ konto.html       Anmelden, Registrieren, Mein Konto (Maison), siehe Kap. 18
├─ admin.html       Verwaltung nur für die Rolle admin (Maison), nicht im Menü, noindex, Tabs inkl. „Statistik“, siehe Kap. 18 und 20
├─ impressum.html   Impressum (Maison): Beispiel mit erfundenen Musterdaten, siehe Kap. 9
├─ datenschutz.html Datenschutz (Maison): Beispiel-Datenschutzerklärung (alles, was die Demo verarbeitet, inkl. Statistik), siehe Kap. 9 und 20
├─ agb.html         AGB (Maison): Beispiel-AGB, offene Punkte als „Beispielregelung“, siehe Kap. 9
├─ widerruf.html    Widerrufsbelehrung (Maison): Beispiel mit Muster-Widerrufsformular (nur Text, nichts abschickbar), siehe Kap. 9
├─ produkte/         eine Seite je Shop-Produkt (z. B. tournament-planner.html), siehe Kap. 14
├─ css/style.css     vollständiges Styling inkl. @font-face (Atelier A „Maison“, B „Noir“ über .theme-noir)
├─ js/app.js         Interaktion für alle Seiten: Menü, Shop-Filter (auch per ?kategorie=…), Warenkorb (Kap. 15), Effekte, Preise aus der Datenbank (Abschnitt 8, Kap. 18), Einwilligung und Statistik (Abschnitte 11, 12, 10b; Kap. 20)
├─ js/supabase-config.js  Project URL und Publishable Key (öffentlich, Kap. 18); nie der Secret Key
├─ js/vendor/supabase-js-2.119.1/  Bibliothek supabase-js (MIT, feste Version, Prüfsumme geprüft) + LICENSE
├─ fonts/            lokale Schriften (.woff2) + LIZENZ.txt (Name, Quelle, Lizenz)
└─ assets/
   └─ images/        Körnungs-Textur, Pfeil-Symbol, Favicon
      └─ fotos/      fertige Bilder (WebP, Kap. 16) + BILDNACHWEIS.txt
         └─ vorschau/ Vorschaubilder 240 px für bildnachweis.html
```

Regeln:

- **Trennung:** Struktur nur in `index.html`, Gestaltung nur in `css/style.css`, Logik nur in `js/app.js`. Keine Inline-Styles, keine Inline-Skripte.
- **Schriften lokal:** nur Dateien aus `fonts/`, keine Google Fonts, keine CDNs, keine externen Server. Aktuell: Bodoni Moda (Display, ersetzt Didot) und Inter (Text, ersetzt Helvetica Neue), beide SIL OFL 1.1. Apple-Systemschriften (Didot, Helvetica Neue) dürfen nicht in die Website kopiert werden. Neue Schriften nur mit Lizenzprüfung und Eintrag in `fonts/LIZENZ.txt`.
- **Pfade relativ** (`css/style.css`, `../fonts/…` und `../assets/images/…` aus dem CSS), damit die Seite per Doppelklick und über localhost läuft.
- **Mobiles Menü:** `<details class="nav-mobile">` funktioniert ohne JavaScript; `app.js` ergänzt Schließen per Link, Escape, Außenklick und Breitenwechsel (ab 1240 px gilt die Desktop-Navigation; darunter würden die Menüpunkte umbrechen).
- **Kein horizontales Scrollen:** vor jeder Abgabe bei 320, 390, 768 und 1440 px prüfen.
- **Weiterhin gültig:** nur fiktive Daten, sichtbarer Demo-Hinweis, keine Zahlung, kein eigenes Backend (Datenbank und Login seit 02.12.2026 bei Supabase, Kap. 18); alles in `_archiv/` (alte Startseite, frühere Entwürfe, Designstudien, Atelier-Vorlage, frühere Fassungen der Projektdateien) bleibt unverändert.
- **Git eingerichtet** (25.11.2026), Hauptzweig `main`, Arbeitszweig `develop` (seit 08.12.2026: dort arbeiten und testen, dann `develop` in `main` mergen und `main` pushen), gesichert im GitHub-Repository `leonieluciana/equibill`, das **öffentlich** ist (festgestellt am 03.12.2026; vorher hier als privat geführt). **Alles im Repository und der gesamte Verlauf sind für jeden sichtbar**: vor jedem Push alle neuen Commits auf Schlüssel, Passwörter und echte persönliche Daten prüfen. **Veröffentlicht mit GitHub Pages** aus `main`, Ordner `/ (root)`: Website unter `https://leonieluciana.github.io/equibill/website/`; `index.html` im Hauptordner leitet dorthin weiter, `.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert ausliefert. Jeder Push auf `main` aktualisiert die Website. Regelmäßig committen (aussagekräftige Commit-Messages) und hochladen. `.gitignore` schließt `.env`-Dateien, `.DS_Store` und Kursunterlagen (`_archiv/*.pdf`) aus. Commits verwenden die GitHub-Ersatzadresse (noreply), nicht die private E-Mail.

## 14. Mehrere Seiten (Stand 26.11.2026)

Seit dem 26.11.2026 hat die Website neben der Startseite eigene Unterseiten. Es gibt kein Template-System; jede Seite ist eine vollständige, statische HTML-Datei.

- **Ordner und Dateinamen:** Hauptseiten direkt in `website/` (`index.html`, `software.html`, `shop.html`); gleichartige Seiten in einem Ordner je Seitentyp (`produkte/`, später z. B. `warenkorb/`). Dateinamen klein, Wörter mit Bindestrich, keine Umlaute oder Leerzeichen (`equestrian-business-kit.html`). Produktseite = Produktname aus Kap. 5 in dieser Schreibweise; EquiBill Manage hat statt einer Produktseite `software.html`.
- **Eine Gestaltung, eine Logik:** alle Seiten binden dieselbe `css/style.css` und `js/app.js` ein, keine seitenspezifischen CSS- oder JS-Dateien, keine Inline-Styles oder -Skripte. Neue Bausteine bekommen einen eigenen, kommentierten Abschnitt in `style.css`.
- **Relative Pfade je Ebene:** Unterseiten eine Ebene tiefer verwenden `../` (`../css/style.css`, `../js/app.js`, `../assets/images/…`). Seiten müssen per Doppelklick und über localhost funktionieren.
- **Kopf, Menü und Fuß identisch** zur Startseite (gleiche Punkte, gleiche Reihenfolge, gleicher Demo-Hinweis). Anker der Startseite werden auf anderen Seiten zu `index.html#ueber-uns` bzw. `../index.html#ueber-uns`; Logo und Wortmarke führen zur Startseite. Rechts im Kopf steht die Gruppe `.header-tools` mit „Anmelden“ (wird per `app.js` Abschnitt 9 zu „Mein Konto“, Link `konto.html` bzw. `../konto.html`) und „Warenkorb“; unter 600 px untereinander, damit das Logo nicht schrumpft. Weg zurück von Produktseiten: Brotkrumen und „Zurück zur Übersicht“ → `../shop.html`. Seit 04.12.2026 auf jeder Seite: der Einwilligungshinweis direkt nach „Zum Inhalt springen“ und im Fuß „Datenschutz“ (→ `datenschutz.html`) sowie die Schaltfläche „Datenschutz-Einstellungen“ (Kap. 20). Fußgruppe „EquiBill“ in dieser Reihenfolge: Über uns · FAQ · Impressum · AGB · Widerruf · Datenschutz · Datenschutz-Einstellungen · Bildnachweis (Rechtsseiten seit 04.12.2026; die eigene Seite trägt `aria-current="page"`). **Jede Änderung an Kopf oder Fuß in allen Seiten nachziehen** und per Suche prüfen.
- **Produktdaten im HTML, Preis und Verfügbarkeit aus der Datenbank (seit 02.12.2026, Kap. 18):** Name, Texte und Preise stehen weiterhin im HTML (Rückfall ohne JavaScript/Datenbank). `js/app.js` Abschnitt 8 überschreibt Preis und Verfügbarkeit mit den Werten aus der Sicht `shop_produkte`. Jede Preisstelle trägt `data-produkt="…"` mit dem **Produktnamen genau wie in der Datenbank** (Schlüssel) und den Betrag in `<span data-preis-betrag>`. Umbenennen nur gemeinsam in Datenbank und HTML (sonst gilt das Produkt als nicht verfügbar). Name, Preis und Kategorie müssen auf Startseite, Software-Seite, Shop, Produktseite und in Kap. 5 übereinstimmen (vor jeder Abgabe abgleichen). Zwischen Betrag und €-Zeichen steht ein geschütztes Leerzeichen (`19&nbsp;€`), damit nichts umbricht.
- **Pflichtinhalte jeder Produktseite:** Bild mit Alternativtext und Kennzeichnung „Symbolbild“ (seit 30.11.2026 bei allen Shop-Produkten ein KI-Packshot aus der einheitlichen Serie mit Kennzeichnung „KI-generiert“, Kap. 6; der Startseiten-Teaser zeigt Tournament Planner und Rider Portfolio weiterhin als gezeichnete Mockups), bei mehreren Bildern die Galerie „Papierstapel“ (`<div class="pdp__media gallery" data-gallery role="region" aria-label="Bilder: Produktname">` mit `.gallery__stack` und je Bild `<figure class="gallery__card"><div class="pdp__plate"><img class="plate__img" …></div><figcaption class="product__note">KI-generiert</figcaption></figure>`; erstes Bild nicht verzögert laden, weitere mit `loading="lazy"`; Bedienleiste erzeugt `app.js` Abschnitt 7), Name als einziges `<h1>`, kurze Beschreibung, Preis mit „inkl. MwSt., zzgl. Versand“ und „Demo-Preis“, Versandkosten (digitale Produkte: 0 €, kein Versand), Schaltfläche „In den Warenkorb“ mit `data-cart-add` (Kap. 15), Demo-Hinweis nahe Preis, Beschreibung, technische Daten (als „Vorläufige Konzeptangaben“ gekennzeichnet), Brotkrumen und Link „Zurück zur Übersicht“.
- **Jede Seite** hat einen eigenen `<title>` („Produktname – EquiBill (Demo)“) und eine eigene `meta description`.
- **JavaScript seitenübergreifend:** jeder Teil von `app.js` prüft, ob seine Elemente auf der Seite vorhanden sind, und läuft sonst fehlerfrei weiter. Der Shop-Filter wirkt nur auf `shop.html`; andere Seiten verlinken gefiltert mit `shop.html?kategorie=tools#produkte` (Werte: `software`, `tools`, `design`).
- **Hell/Dunkel:** Variante je ganzer Seite über eine Klasse am `<body>` (`theme-noir`), nie einzelne Abschnitte umfärben.
- **Prüfung bei neuen Seiten:** alle Links (hin und zurück), Konsole ohne Fehler, kein horizontales Scrollen bei 320/390/768/1440 px, Kontraste der jeweiligen Variante.

## 15. Warenkorb (Stand 26.11.2026)

Demo-Warenkorb ohne Server: `warenkorb.html` (Variante A „Maison“) und Abschnitt 3 in `js/app.js`. Keine zusätzlichen Pakete.

- **Speicherort:** `localStorage` des Browsers, Schlüssel `equibill-warenkorb`. Bleibt bei Seitenwechsel und Neuladen erhalten, nur in diesem Browser auf diesem Gerät; nichts wird übertragen.
- **Datenschutz:** gespeichert werden **nur Artikel**, Form `[{ "name": "Tournament Planner", "cents": 2900, "monthly": false, "qty": 1 }]`. Keine persönlichen Daten, keine Kennungen, keine Zeitstempel, kein Tracking. Gespeichert wird **erst beim Hineinlegen**; ein bloßer Besuch legt nichts an. Wird der Warenkorb leer (alles entfernt oder Demo-Bestellung), wird der Schlüssel gelöscht. Die Angaben aus der Demo-Kasse werden **nie im Browser** gespeichert; seit 03.12.2026 landet die abgeschickte Demo-Bestellung in der Demo-Datenbank bei Supabase (siehe unten, Kap. 18). Die FAQ „Werden Daten von mir gespeichert?“ beschreibt das.
- **Name und Preis aus dem HTML, keine Produktliste im Skript:** Der Abschnitt mit dem Artikel trägt `data-cart-product`, darin der Name mit `data-cart-name` und der Preis als `<data value="2900" data-cart-price>29&nbsp;€</data>` (Wert in Cent). Abo-Preise zusätzlich `data-cart-interval="monat"`; `data-cart-variant="Basic"` am Abschnitt hängt „ – Basic“ an den Namen. Die Schaltfläche hat `data-cart-add`. Neue Produkte nur so auszeichnen; der angezeigte Preis und `value` müssen übereinstimmen. **Seit 02.12.2026:** `app.js` Abschnitt 8 schreibt den Bruttopreis aus der Datenbank in `value` und Anzeige; „In den Warenkorb“ ist gesperrt, bis die Datenbank geantwortet hat, damit nie ein veralteter HTML-Preis im Warenkorb landet (Kap. 18).
- **Rechnen und Anzeigen:** immer in **Cent** (ganze Zahlen), Anzeige mit `Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })`, z. B. „19,99 €“. Einmalige Preise und Abo-Preise werden **getrennt summiert** („Einmalig“, „Monatlich“), nie vermischt. Darunter „inkl. MwSt., zzgl. Versand“ und „Versandkosten: 0,00 €“.
- **Menge:** 1 bis 99 je Artikel; „−“ ist bei 1 gesperrt, „+“ bei 99. Gleicher Name und Preis erhöhen die Menge statt einer neuen Zeile.
- **Rückmeldung:** nach jedem Hineinlegen, Ändern und Entfernen eine kurze Meldung im Element `#toast` (`role="status"`), damit Screenreader sie ansagen. Zähler im Kopf (`data-cart-count`) zeigt die Gesamtmenge auf allen Seiten; der Link führt zu `warenkorb.html` bzw. `../warenkorb.html`.
- **Demo-Kasse (seit 27.11.2026, `js/app.js` Abschnitt 3c, CSS 16b):** „Demo-Bestellung absenden“ führt in vier Schritten auf derselben Seite (Fortschritt `.checkout-steps` mit `aria-current="step"`): 01 Warenkorb → 02 Angaben (Rechnungsadresse: Vorname, Nachname, Stall/Firma optional, E-Mail, Straße, Nr., PLZ, Ort, Land DE/AT/CH; Zahlungsart) → 03 Prüfen (Zusammenfassung, „Ändern“-Links, Pflicht-Häkchen „Mir ist klar, dass dies eine Demo ist“, „Zahlungspflichtig bestellen (Demo)“) → 04 Fertig (Bestellnummer aus der Datenbank, z. B. `EB-2026-000004`, Zahlungsart, Summe). Angemeldete sehen im Schritt 03 den Hinweis, dass die Bestellung ihrem Konto zugeordnet wird.
  - **Nur erfundene Testdaten:** Hinweis im Formular, Schaltfläche „Testdaten einfügen“ (Mila Beispiel, `example.com`-Adresse mit zufälligem Zusatz, wegen der Mengenbremse). Eingaben bleiben bis zum Bestellen nur im geöffneten Fenster (Formular und Variable `order`), **kein** localStorage. **Seit 03.12.2026 (Bonus Tag 48):** „Zahlungspflichtig bestellen (Demo)“ ruft die Datenbankfunktion `bestellung_anlegen` auf; übertragen werden nur Produktname, Menge und Rechnungsadresse, **nie Preise** (die rechnet die Datenbank) und **nie die Zahlungsart**. Nach der Bestellung werden Warenkorb, Formular und Variable geleert. Fehlermeldungen der Datenbank (`EB_…`) werden auf Deutsch angezeigt.
  - **Zahlungsarten fiktiv:** Kreditkarte, SEPA-Lastschrift, Rechnung, Vorkasse, nur als Auswahl. **Bewusst keine Felder für Karten- oder Kontonummern**, damit niemand echte Zahlungsdaten eintippt; die Zahlung wird mit einer kurzen Statusmeldung simuliert (bei „Bewegung reduzieren“ sofort). Keine Markennamen von Zahlungsdiensten.
  - **Prüfung der Eingaben:** eigene Prüfung (`novalidate`) mit deutschen Meldungen am Feld (`aria-describedby`, `aria-invalid`) und Fehlerübersicht mit Sprunglinks (bekommt den Fokus); PLZ 5 Ziffern (DE) bzw. 4 (AT/CH); E-Mail-Format. Fokus springt bei jedem Schrittwechsel auf die neue Überschrift.
- **Sicherheit:** gespeicherte Daten werden beim Lesen geprüft (Typen, Grenzen) und nur bekannte Felder übernommen; Texte werden ausschließlich mit `textContent` eingesetzt, nie mit `innerHTML`. Ist der Speicher blockiert (z. B. privater Modus), erscheint eine Meldung statt eines Fehlers.
- **Ohne JavaScript:** `warenkorb.html` zeigt einen Hinweis (`<noscript>`); alle anderen Seiten bleiben lesbar.
- **Testliste bei Änderungen:** Besuch ohne Hineinlegen legt nichts an · Hineinlegen von Shop, Produktseite und Software-Seite · Seitenwechsel und Neuladen · Menge ändern (auch per Tastatur) · Entfernen bis leer (Schlüssel gelöscht) · Summen nachrechnen · Demo-Kasse: leeres Formular (Fehler), falsche PLZ, Testdaten, Zurück/Ändern, Bestellen ohne Häkchen, Bestellung als Gast und angemeldet (Warenkorb leer, Zähler 0, nichts im Speicher, Bestellung in `admin.html` als „Gast“ bzw. „Konto“) · manipulierte Speicherdaten · 320/390/768/1440 px ohne horizontales Scrollen.

## 16. Bilder (Stand 30.11.2026, Tag 46)

Grundlage: Handout „Bilder auf Websites“ (Tag 46, Stand 30.11.2026, keine Rechtsberatung). Ein Bild kommt nur auf die Website, wenn alle Schritte erledigt sind.

- **Rechte prüfen (Entscheidungsweg, Handout Abschnitt 4):** 1) Quelle, Urheber und Lizenz bekannt? 2) kommerzielle Nutzung erlaubt (kein CC … NC)? 3) Bearbeitung erlaubt (sonst unverändert, z. B. CC BY-ND)? 4) Personen erkennbar? → nur mit Einwilligung, sonst anderes Bild. 5) fremde Marken, Logos, Kunstwerke oder lesbare Buchtitel? → anderes Bild oder wegschneiden. 6) Produktbild zeigt die Ware so, wie sie ist? → sonst Bild oder Text anpassen. Im Zweifel nicht nutzen.
- **Erlaubte Quellen:** Unsplash, Pexels, Pixabay (jeweils Plattformregeln beachten, keine Unsplash+-Bilder), CC0, CC BY/BY-SA/BY-ND mit Nachweis, eigene Fotos, KI-Bilder (siehe unten). **Nicht:** Google-Bildersuche, fremde Websites, Social Media, Herstellerbilder ohne Erlaubnis, CC mit NC.
- **KI-Bilder:** Anbieter, Tarif, Datum und die damals gültigen Bedingungen in der Bildliste festhalten, Prompts dokumentieren. Fotorealistische KI-Bilder **direkt am Bild** als „KI-generiert“ kennzeichnen (Bildunterschrift; ein Hinweis nur auf der Seite Bildnachweis genügt nicht), zusätzlich auf `bildnachweis.html`. Keine fremden Fotos als Vorlage, keine Bilder mit Logos (z. B. Apple-Logo) und keine erfundenen Software-Oberflächen, die EquiBill Manage anders zeigen, als es ist. KI-Personen nie als Kundinnen, Kunden oder Empfehlung darstellen. Originale mit Herkunftsdaten (C2PA) aufbewahren; nicht absichtlich entfernen (gehen beim Umwandeln in WebP verloren).
- **Ordner:** Originale in `bilder-original/` (steht in `.gitignore`, nie ins Repository); fertige Bilder in `website/assets/images/fotos/` (entspricht `website/bilder` aus der Aufgabe). Bilder immer im Projekt speichern, nie von fremden Servern einbinden.
- **Aufbereitung:** nur mit `werkzeuge/bilder_aufbereiten.py` (braucht Pillow), damit jeder Schritt nachvollziehbar und wiederholbar ist: Zuschnitt, Schwarz-Weiß (Packshots mit Angabe `"farbe"` bleiben farbig, Kap. 6), etwa **doppelte Anzeigebreite** (großes Startseitenbild 1.600–2.000 px, Produktbilder ca. 1.200 px, nie hochrechnen), **WebP**, **höchstens 300 KB**, **ohne Metadaten** (EXIF/GPS). Produktbilder einheitlich 4 : 3 (Shop-Karte und Produktseite). Neue Bilder als Eintrag in `JOBS` ergänzen. Das Skript erzeugt auch die Vorschaubilder (240 px) für `bildnachweis.html`.
- **Dateinamen:** kurz, beschreibend, klein, Bindestriche, keine Umlaute oder Leerzeichen (`horse-portfolio-stall.webp`); KI-Bilder mit `ki` im Namen.
- **Einbau:** jedes `<img>` mit `width` und `height` (tatsächliche Pixelmaße der Datei), `loading="lazy"` **nur** unterhalb des ersten sichtbaren Bereichs (nicht beim Hero der Startseite und nicht beim Produktbild oben auf Produktseiten; bei Unsicherheit nachmessen). Geräte-Mockup (`.shot--serie`; `.shot--laptop` und `.shot--phone` entfallen seit 30.11.2026): Seitenverhältnis `--ar` und Display-Position in `css/style.css` an den Bildausschnitt anpassen.
- **Alternativtext (Handout 6.1):** Bedeutung statt wörtlicher Beschreibung, das Wichtigste zuerst, bei Produktbildern Produktname vorn („Tournament Planner, Symbolbild: …“), ohne „Bild von“/„Foto von“, ohne Füllwörter wie „Schwarz-Weiß“, keine Suchbegriff-Listen. Schmuckbilder und Bilder in `aria-hidden`-Flächen: `alt=""`.
- **Kennzeichnung am Bild:** Fotos „Symbolbild“ (bei Personenfotos mit Fotograf), KI-Bilder „KI-generiert“, gezeichnete Oberflächen „Mockup“.
- **Nachweis:** jedes Bild in `BILDLISTE.md` (Angaben nach Handout 7.1: Datei, Seite, Quelle, Urheber, Lizenz, Bedingungen, Änderungen, Alternativtext, abgerufen am; bei KI-Bildern zusätzlich Anbieter, Tarif, Datum, Bedingungen) **und** auf `bildnachweis.html` (was, wer, woher, Lizenz, verändert?). `BILDNACHWEIS.txt` als Kurzfassung mitführen. Pflicht bei CC BY: Titel, Urheber, Quelle, Lizenz, Änderungen (TASL). Bildseite und Lizenzseite beim Download als PDF in `bilder-original/` sichern.
- **Nicht mehr genutzte Bilder** nicht löschen, sondern in einen datierten Ordner in `_archiv/` verschieben (`git mv`), Bildliste nachführen.
- **Prüfung bei Bildänderungen:** alle Bilder erscheinen, nichts springt beim Laden, jeder Alternativtext passt, Kennzeichnung sichtbar, Mockups deckungsgleich, kein horizontales Scrollen bei 320/390/768/1440 px, Konsole ohne Fehler.

## 17. Datenmodell Shop (Stand 01.12.2026, Tag 47)

`datenmodell.md` (oberste Projektebene) beschreibt die geplante relationale Datenstruktur des Shops: neun Tabellen (`kategorien`, `produkte`, `kunden`, `bestellungen`, `bestellpositionen`, `zahlungen`, `produktversionen`, `produktdateien`, `abonnements`), PostgreSQL-kompatible Datentypen, Mermaid-ER-Diagramm, fiktive Beispieldaten. **Seit Version 1.1 (02.12.2026) teilweise umgesetzt:** 5 der 9 Tabellen laufen bei Supabase (Kap. 18 und Kap. 22 dort), die übrigen 4 sind geplant. Keine Zahlungsintegration. Die heutige Website (Produktdaten im HTML, Warenkorb im `localStorage`, Kap. 14 und 15) bleibt davon unberührt. Die Fachanwendung EquiBill Manage (Pferde, Beritt, Turniere usw.) ist nicht Teil dieses Modells.

**Verbindliche Regeln:**

- `datenmodell.md` ist die **zentrale fachliche Dokumentation** der Shop-Datenstruktur.
- Änderungen an Tabellen, Spalten, Datentypen oder Beziehungen werden **zuerst in `datenmodell.md` dokumentiert** (inkl. Änderungsprotokoll, Kap. 21 dort), erst danach umgesetzt.
- Das **ER-Diagramm** (Mermaid, Kap. 10 dort) wird bei jeder strukturellen Änderung aktualisiert. Ein erfolgreiches Rendering wird nur behauptet, wenn es tatsächlich getestet wurde.
- Bestehende Datenstrukturen und **historische Kaufdaten** werden nicht unkontrolliert verändert. Historische Momentaufnahmen (Rechnungsanschrift, Produktname, Preise, Steuersatz, Abrechnungsbedingungen, gekaufte Version, Endbeträge) sind gewollt und keine Redundanz.
- **Geldbeträge in ganzen Cent** (`INTEGER`), nie Gleitkommazahlen. Netto-Positionsbetrag ist Berechnungsgrundlage, Steuer je Position kaufmännisch gerundet (Kap. 15 dort).
- **Historische Bestellungen und Produktversionen bleiben erhalten:** keine Löschung verkaufter Produkte, Bestellungen, Zahlungen, Abos oder benötigter Dateien; Löschregel `RESTRICT`, kein unkontrolliertes `CASCADE`; Rückerstattungen als neue Zahlungsvorgänge.
- **Keine Zugangsdaten:** keine Passwörter, Login-Daten, Kartennummern, Prüfziffern oder Banking-Zugangsdaten im Datenmodell. Passwörter verwaltet ausschließlich der Login-Dienst von Supabase (nur als Hashwert); `kunden` speichert nur die Verbindung `konto_id` und die `rolle`.
- **Nur fiktive Beispieldaten** (`example.com`-Adressen, Platzhalter wie `demo_txn_…`); Produktnamen und Preise wie in Kap. 5.
- Neue **Architekturentscheidungen** werden nachvollziehbar begründet und in `datenmodell.md` (Kap. 12.3 dort) eingetragen; offene Punkte bleiben getrennt in Kap. 20 dort.
- **Destruktive Änderungen** (Tabellen/Spalten entfernen, Datentypen verengen, Beziehungen lösen, Daten löschen) nur mit **ausdrücklicher Zustimmung** der Teilnehmerin.
- Bei Dokumentationsaufgaben zum Datenmodell werden **bestehende Website-Dateien nicht verändert**.
- **HTML-Ansicht** `dokumentation/datenmodell/index.html` (mit `style.css`, `diagramm.js`, eigenen Schriften in `fonts/`): Onboarding-Seite mit ER-Diagramm, Tabellenerklärungen und Legende, abgeleitet aus `datenmodell.md`. Reihenfolge bei Änderungen: erst `datenmodell.md`, dann die HTML-Seite nachziehen (Mermaid-Text, Tabellenkarten, Beziehungen). Das Diagramm zeichnet Mermaid 11.4.1 (MIT) von cdn.jsdelivr.net; ohne Internet bleibt der Mermaid-Text sichtbar. Ausnahme von der CDN-Regel, weil die Seite nicht zur Website gehört. Lokal testen über `python3 -m http.server 8744` im Ordner `dokumentation/` (Vorschau-Eintrag `equibill-dokumentation`).

## 18. Datenbank und Login bei Supabase (Stand 02.12.2026, Tag 48)

Grundlage: Kursaufgabe Tag 48 „Datenbank, Login und Rollen“. Fachliche Beschreibung, Rollen-Matrix und Entscheidungen: `datenmodell.md`, Kap. 12.3 (E15–E19) und Kap. 22.

- **Projekt:** Supabase-Projekt `equibill`, Region Central EU (Frankfurt), kostenloser Tarif. Data API an, „Grant API access automatically“ aus, „RLS on new tables automatically“ an. Login per E-Mail und Passwort (mind. 8 Zeichen); E-Mail-Bestätigung **nur im Kurs** aus (ein echter Shop schaltet sie an und nutzt eigenen E-Mail-Versand).
- **Umfang:** 5 Tabellen (`kategorien`, `produkte`, `kunden`, `bestellungen`, `bestellpositionen`); `zahlungen`, `produktversionen`, `produktdateien`, `abonnements` bleiben geplant (E15).
- **SQL im Projekt:** `supabase/schema.sql` (Tabellen, Trigger, Admin-Prüfung, Rechte, Zugriffsregeln) und `supabase/seed.sql` (Kategorien und Produkte). Beide dürfen mehrfach laufen und löschen oder überschreiben keine vorhandenen Daten. Reihenfolge: erst `datenmodell.md`, dann SQL, dann Datenbank. SQL wird nur ausgeführt, wenn es vorher geprüft wurde (letzter Check „wie ein Angreifer“); ausführen tut es die Teilnehmerin im SQL Editor.
- **Zwei Schlösser:** Rechte (`grant`) **und** Zugriffsregeln (Row Level Security) auf jeder Tabelle. Geschützt wird in der Datenbank, nicht im Browser; versteckte Seiten sind kein Schutz.
- **Rolle `admin`:** steht nur in `kunden.rolle`, wird nur im SQL Editor vergeben, nie über die Website und nie über Registrierungsangaben.
- **Schlüssel:** siehe Kap. 10, Sicherheit (Publishable Key erlaubt, Secret Key und Datenbank-Passwort nie).
- **Testdaten:** nur erfundene Namen; Test-E-Mail-Adressen als eigene Adresse mit Zusatz (`name+kunde@…`), weil Supabase `example.com`/`example.org` ablehnen kann. Keine echten Kundendaten.
- **Testen:** Regeln mit der Rolle prüfen, für die sie gelten (SQL Editor: Run as `anon` bzw. `authenticated`), nicht als `postgres`. Eine blockierte Änderung meldet keinen Fehler, sondern ändert 0 Zeilen.
- **Website-Anbindung (Teil C, 02.12.2026):**
  - Die Website liest Produkte nur aus der **Sicht `shop_produkte`** (datenmodell.md, E20, Kap. 22.7): Die Datenbank rechnet aus dem Nettopreis Steuer und Bruttopreis; die Website rechnet nichts. Abgefragt werden Name, Bruttopreis, Verfügbarkeit.
  - Bibliothek `supabase-js` 2.119.1 als Datei in `js/vendor/` (MIT, Prüfsumme gegen npm geprüft, kein CDN). Neue Versionen nur mit fester Versionsnummer, Lizenz und Prüfsumme.
  - `js/supabase-config.js` enthält Project URL und Publishable Key. Reihenfolge der Skripte auf jeder Seite: Bibliothek → Konfiguration → `app.js` (alle mit `defer`).
  - **Sicherheitsregel (Content-Security-Policy)** als `<meta>` im Kopf **jeder** Seite: nur eigene Dateien (`'self'`), Verbindungen nur zur eigenen Supabase-Adresse (`connect-src`). Neue Seiten bekommen dieselbe Zeile; ändert sich die Projektadresse, in allen Seiten anpassen. Getestet über localhost und per Doppelklick (Chrome).
  - Verhalten: HTML-Preise bleiben als Rückfall; „In den Warenkorb“ erst nach Antwort der Datenbank; nicht verfügbar oder nicht gefunden → „derzeit nicht verfügbar“, Knopf gesperrt, im Shop ausgeblendet; keine Antwort nach 8 Sekunden → Hinweis, Knopf gesperrt.
  - Ohne Anmeldung legt `supabase-js` nichts im Browser-Speicher an (geprüft: kein localStorage, sessionStorage, Cookie oder IndexedDB).
- **Konto und Verwaltung (Teil D, 03.12.2026):**
  - `konto.html` (Entscheidung D-1: eine Seite mit drei Zuständen): Registrieren mit Vorname, Nachname, E-Mail, Passwort (mind. 8 Zeichen); die Namen gehen als Registrierungsangaben (`vorname`, `nachname`) mit, die Zeile in `kunden` legt der Trigger an. Mein Konto zeigt Name und E-Mail, ändert nur die Adresse (Firma optional, Straße, Nr., PLZ, Ort, Land DE/AT/CH) und meldet ab. Kein „Passwort vergessen“ (kein E-Mail-Versand im Kurs). Fehlermeldungen von Supabase werden auf Deutsch übersetzt. `app.js` Abschnitt 9, CSS Abschnitt 20.
  - `admin.html`: nicht im Menü, `noindex`; fragt `ist_admin()`; Nicht-Admins sehen „Kein Zugriff“, Besucher „Bitte anmelden“. Produkte mit **Nettopreis** (Entscheidung D-5; Brutto rechnet die Sicht) und „im Shop“ (`verfuegbar`) zum Ändern; Kundenkonten mit Name, Ort, Rolle nur lesen. `app.js` Abschnitt 10, CSS Abschnitt 21.
  - Gemeinsame Datenbankverbindung: `app.js` Abschnitt 8·0 (`dbVerbindung()`), genutzt von Preisen, Konto und Verwaltung.
  - Nach jedem Speichern wird geprüft, ob **genau eine Zeile** geändert wurde (blockierte Änderungen melden keinen Fehler).
  - Nach der Anmeldung legt `supabase-js` einen Anmelde-Ausweis im localStorage ab, beim Abmelden wird er gelöscht; die FAQ „Werden Daten von mir gespeichert?“ beschreibt das. Ohne Anmeldung weiterhin kein Speicher.
  - Versteckt ist nicht geschützt: Geschützt wird über Rechte und Zugriffsregeln. Härtetest (Run as `authenticated`): Kunde sieht 1 Kundenzeile und ändert 0 Produkte, Admin sieht 2 und ändert 1 (datenmodell.md, Kap. 21).
  - **Testen mit zwei Konten:** Passwortmanager füllen das Anmeldeformular automatisch aus; vor jedem Test unter „Mein Konto“ prüfen, wer angemeldet ist, oder je Konto einen eigenen Browser nutzen.
  - Testkonten: zwei, erfundene Namen und Domains; Passwörter nur im Passwortmanager der Teilnehmerin.
- **Veröffentlichung (Teil E, 03.12.2026):** Prüfung vor dem Veröffentlichen (Prompt 6) über alle Dateien und den gesamten Verlauf: kein Secret Key, keine anderen Schlüssel, keine Passwörter, keine echten persönlichen Daten; alle Verweise relativ und in richtiger Schreibweise (Unterordner von GitHub Pages ist case-sensitiv). Supabase, Authentication, URL Configuration: Site URL `https://leonieluciana.github.io/equibill/website/`, Redirect URLs dieselbe Adresse mit `/**` (lokal zusätzlich `http://localhost:8743/**`). Online getestet mit beiden Konten (datenmodell.md, Kap. 21).
- **Bonus: Bestellen als Gast und mit Konto (03.12.2026):** Bestellungen entstehen nur über die Funktion `bestellung_anlegen` (`security definer`, `schema.sql` Teil 7; datenmodell.md v1.2, E21–E25, Kap. 22.9). Besucher und Angemeldete dürfen sie ausführen, direkt in `bestellungen`, `bestellpositionen` oder `kunden` schreiben darf weiterhin niemand. Preise nimmt die Funktion nur aus der Sicht `shop_produkte`; die Bestellnummer (`EB-JJJJ-000001`) vergibt die Datenbank. Gäste bekommen eine eigene Zeile in `kunden` ohne `konto_id`, Angemeldete bestellen über ihre eigene Zeile. Mengenbremse: höchstens 3 Bestellungen je E-Mail und 20 insgesamt pro 60 Minuten. Fehlercodes `EB_EINGABE`, `EB_PRODUKT`, `EB_GRENZE`, `EB_KONTO`. `admin.html` zeigt die letzten 50 Bestellungen nur zum Lesen (Spalte „Art“: Gast oder Konto). Testergebnisse: datenmodell.md, Kap. 21 (Version 1.2).

## 19. EquiBill Manage – Anwendung (Stand 02.12.2026)

Seit 02.12.2026 entsteht im Ordner `manage/` die Webanwendung **EquiBill Manage (MVP 0.1)**, freigegeben von der Teilnehmerin als Erweiterung des Weiterbildungsprojekts. Eigene Regeln stehen in `manage/CLAUDE.md`, Dokumentation in `manage/docs/`.

**Abgrenzung (verbindlich):**

| Bereich | Ordner | Zweck | Daten |
|---|---|---|---|
| Website | `website/` | Marke, Software-Landingpage | HTML |
| Shop | `website/shop.html`, `produkte/`, `warenkorb.html` | Demo-Shop: EquiBill verkauft Produkte | Preise aus Supabase (`public`, Kap. 18), Warenkorb im Browser |
| Shop-Datenmodell | `datenmodell.md`, `supabase/` | Bestellungen, Kunden von EquiBill | Supabase-Projekt `equibill`, Schema `public` |
| **EquiBill Manage** | `manage/` | Software für Berufsreiter: Pferde, Kunden der Reiterin, Leistungen, Turniere, Abrechnung | eigenes Datenmodell `manage/docs/DATA_MODEL.md`; im MVP nur erfundene Demodaten im Browser (`equibill-manage-demo`) |

- Arbeiten an Manage verändern **keine** Datei in `website/`, `supabase/`, `datenmodell.md` oder `dokumentation/` und **keine** Tabelle in Supabase. Eine spätere Anbindung bekommt ein eigenes Schema `manage` und braucht eine ausdrückliche Freigabe.
- Shop-Kunden (Kunden von EquiBill) und Manage-Kunden (Kunden der Reiterin) sind fachlich verschieden und werden nicht vermischt. Verbindung später nur über den Betrieb (`organizations.shop_customer_id`, P2).
- Technik wie die Website: HTML, CSS, JavaScript ohne Build und ohne npm (Node.js nicht installiert); Start über localhost Port 8745 (`manage/README.md`).
- Der frühere Prototyp (lokale HTML-App bis v3.0) wird nicht einbezogen (Entscheidung 02.12.2026).
- Pflichtanforderungen aus Kap. 9 gelten auch hier: nur erfundene Daten, sichtbarer Demo-Hinweis, keine echte Rechnungsstellung, keine behauptete Rechtskonformität.

## 20. Statistik im Shop (Stand 04.12.2026, Tag 50)

Grundlage: Aufgabe Tag 50 „Statistik für deinen Shop“ und Präsentation Tag 49 „Webanalyse im Shop“ (beide in `_archiv/`, nur lokal). Plan: `implementierungsplan.md` (Ziele, Kennzahlen, Messplan, Tests). Datenstruktur: `datenmodell.md` Version 1.3 (Kap. 6.10, 22.10, E26–E33). Eigenbau, kein fremdes Analysewerkzeug.

**Grundsatz: Erst fragen, dann zählen.** Vor dem Ja im Hinweis wird nichts gezählt, nichts gesendet und keine Besuchsnummer angelegt (§ 25 TDDDG). Banner, Datenschutzseite und Technik müssen dasselbe sagen; jede Änderung an der Messung wird in allen drei und im Plan nachgezogen.

- **Einwilligungshinweis** (`app.js` Abschnitt 11, CSS 23) auf jeder Seite, im HTML direkt nach „Zum Inhalt springen“, Attribut `hidden`, `data-consent`: „Ablehnen“ und „Annehmen“ **gleich groß und gleich gestaltet** (gleiche Klasse, zwei gleich breite Spalten), nichts vorausgewählt, **kein Schließen-Kreuz**; beim ersten Besuch schließt auch Escape nicht. Text nennt Zweck, „ohne Namen, ohne Adresse“, Supabase Frankfurt, wer es sieht, 30 Tage, Link `datenschutz.html#statistik`. Ohne JavaScript bleibt er verborgen (dann wird auch nichts gezählt).
- **Gespeichert wird nur die Entscheidung**, ohne Kennung: `localStorage` `equibill-einwilligung` = `ja`/`nein`. **Widerruf** über „Datenschutz-Einstellungen“ im Fuß jeder Seite (`data-consent-oeffnen`, ohne JavaScript verborgen); nach „Ablehnen“ wird die Besuchsnummer sofort gelöscht.
- **Sieben Ereignisse** (Namen wie Google Analytics): `page_view`, `view_item` (Produktseiten und `software.html`, Name aus `<body data-statistik-produkt="…">`), `add_to_cart` (auch „+“ im Warenkorb), `remove_from_cart` („−“ und „Entfernen“), `view_cart`, `begin_checkout` (Bonus seit 04.12.2026: „Demo-Bestellung absenden“ mit vollem Warenkorb, `schema.sql` Teil 9, datenmodell.md v1.4, E34), `purchase` (erst nach erfolgreicher Bestellung). Gezählt wird erst, wenn die Handlung passiert ist. Neue Ereignisse nur über den Plan, dann `datenmodell.md`, dann SQL, dann Code.
- **Nie in der Statistik:** Namen, E-Mail, Anschrift, IP-Adresse, Konto-ID, **Bestellnummer** (Entscheidung C), Zahlungsart, Eingaben, Suchparameter oder Anker der Adresse; vom Ort nur der Pfad. Geöffnet per Doppelklick (`file://`) wird nichts gesendet (Pfad enthielte den Benutzernamen).
- **Besuchsnummer:** zufällig (`crypto.randomUUID`) im `sessionStorage` `equibill-sitzung`, erst nach dem Ja; neuer Besuch nach 30 Minuten ohne Aktivität oder beim Schließen des Tabs. Kein Wiedererkennen über Besuche hinweg.
- **Admin wird nicht gezählt:** Ist ein Admin angemeldet, sendet die Website nichts (`app.js` Abschnitt 12 fragt `ist_admin()` einmal je Seite, nur wenn jemand angemeldet ist). Testdaten werden vor dem Veröffentlichen gelöscht.
- **Datenbank** (`schema.sql` Teil 8): Tabelle `ereignisse` ohne Verbindung zu anderen Tabellen; eintragen dürfen Besucher und Angemeldete (nur bestimmte Spalten, nie Zeitpunkt oder Nummer), lesen und löschen nur der Admin, ändern niemand; Prüfregeln je Ereignis; Mengenbremse 300 pro Minute; täglicher Löschauftrag nach 30 Tagen (`pg_cron`). Tests: `supabase/tests_statistik.sql` (rückgängig gemacht, keine Testdaten). Erweiterungen nur ergänzend (Prüfregeln weiter machen, nie enger, ohne Freigabe).
- **Auswertung:** Die Datenbank rechnet (`statistik_auswerten(7|30)`, prüft selbst `ist_admin()`). Tab „Statistik“ in `admin.html` (`app.js` 10b, CSS 24) zeigt nur an: 13 Kennzahlen mit Grundlage (seit dem Bonus inkl. „Kasse begonnen“ und „Abbruch in der Kasse“), Trichter mit fünf Stufen, je Produkt (Tarife unter „EquiBill Manage“), meistbesuchte Seiten, Verlauf je Tag. Quoten immer je Sitzung („Anteil wovon?“).
- **Namen in `app.js`:** Alle Abschnitte teilen sich einen Gültigkeitsbereich. Neue Variablen eindeutig benennen und vorher per Suche prüfen (Lehre 04.12.2026: `consent` überschrieb das Häkchen der Demo-Kasse).
- **Testliste bei Änderungen** (Folie 30): erster Besuch (Hinweis da, nichts gespeichert, keine Anfrage) · Ablehnen (Shop funktioniert, nichts gezählt) · Annehmen (jedes Ereignis genau einmal in der Tabelle) · Widerruf über den Fuß · Kennzahlen von Hand nachrechnen · Rechte ohne Login, als Kunde und als Admin (auch direkt über die Adresse und im SQL Editor) · Admin wird nicht gezählt · online, auch 320 px, Webbkoll (nur eigene Seite und Supabase). Demo-Kasse nach jeder Änderung an `app.js` mittesten.

## Änderungsvermerk (24.11.2026)

- Neu: Unterscheidung **Shop-first** (Weiterbildung) und **Software-first** (langfristige Produktentwicklung); Plattformarchitektur unverändert.
- Neu: Sortiment mit sechs Produkten und drei Kategorien; Tarife Basic/Professional/Business als Teil von Manage, nicht mehr zentral.
- Neu: Designstrategie; Heritage Modern und frühere Farbwelt nicht mehr verbindlich.
- Neu (Designentscheidung, 24.11.2026): Richtung **Atelier**, Variante A „Maison“ als Hauptauftritt; Variante B „Noir“ ergänzend kombinierbar (z. B. Unterseiten). Corporate Design wird daraus ausgearbeitet; Einsatzregeln für die dunkle Variante offen.
- Neu: Startseite auf acht Bereiche reduziert; produktorientierte Customer Journey bis Demo-Checkout.
- Neu: Schutz bestehender Dateien (zunächst `index.html` als unveränderte Referenz; seit 25.11. gilt der Schutz für `_archiv/`).
- Entfallen: alte CTAs als verbindlich, alte Farbvorgabe, Manage-zentrierte Startseitenlogik.

## Änderungsvermerk (25.11.2026)

- Neu: Kap. 13 „Projektstruktur ab Tag 43“ (`website/projekt/` mit `index.html`, `css/style.css`, `js/app.js`, `assets/fonts`, `assets/images`), Regeln für lokale Schriften und das mobile Menü.
- Hinweis: Kap. 6 verlangte „zunächst lokale Systemschriften“. Ab Tag 43 gelten lokale Schriftdateien aus `assets/fonts/` (offene Lizenz). Die übrigen Anpassungen an die Positionierung vom 25.11. (z. B. neun Startseitenbereiche) stehen noch aus, siehe `STARTSEITE_Informationsarchitektur_und_Texte.md`, Abschnitt 6.
- Sicherung der vorherigen Fassung: `_archiv/_archiv_2026-11-25_tag43/CLAUDE.md`.

## Änderungsvermerk (25.11.2026, Aufräumen)

- Neu: Ordner `_archiv/` bündelt alles Nicht-Aktuelle: frühere Fassungen der Projektdateien, `design-studien/`, alte Startseite (`website/index_alt.html`), `index_v1_backup.html`, `index_v2_arena.html`, Atelier-Vorlage (`website/atelier_vorlage/`), Tag-42-Aufgabe.
- Geändert: Die Projektstruktur aus Kap. 13 liegt jetzt direkt in `website/` (vorher `website/projekt/`); die frühere `website/index.html` ist archiviert. Alle Pfade im Dokument entsprechend angepasst.
- Sicherung der Fassung vor dieser Änderung: `_archiv/_archiv_2026-11-25_vor-pfadanpassung/CLAUDE.md`.

## Änderungsvermerk (25.11.2026, Schriftpfad)

- Geändert: Schriften liegen jetzt in `website/fonts/` (vorher `website/assets/fonts/`); Kap. 13 (Baum, Schriftregel, relative Pfade) angepasst. Kap. 6 (Typografie) von „lokale Systemschriften“ auf lokale Schriftdateien angeglichen; Kap. 10 Ordnername auf `equibill/` korrigiert. Die älteren Änderungsvermerke bleiben als Verlauf unverändert.
- Geändert: Inline-Styles in `index.html` durch CSS-Klassen ersetzt (Aussehen unverändert).
- Sicherungen: `_archiv/_archiv_2026-11-25_vor-fonts-und-inline-styles/website/` (Website vor der Änderung), `_archiv/_archiv_2026-11-25_vor-fontpfad/CLAUDE.md` (diese Datei vor der Änderung), `_archiv/_archiv_2026-11-25_vor-kap6-kap10/CLAUDE.md` (vor Angleichung Kap. 6/10).
- Geändert (Designrunde 1): Desktop-Navigation erst ab 1240 px statt 900 px, weil die Menüpunkte zwischen 900 und 1239 px zweizeilig umbrachen; Werte in `css/style.css` und `js/app.js`. Sicherung: `_archiv/_archiv_2026-11-25_vor-nav-breakpoint/`.
- Neu: Git eingerichtet und privates GitHub-Repository angelegt (Kap. 13); `.gitignore` ergänzt. Sicherung: `_archiv/_archiv_2026-11-25_vor-git/CLAUDE.md`.
- Neu (Designrunden 2–4): echte Fotos statt Platzhaltern (Unsplash-Lizenz, Symbolbilder, Bildnachweis in `website/assets/images/fotos/BILDNACHWEIS.txt`); Laptop/Smartphone mit eingeblendetem Mockup. Kap. 6 und 13 angepasst.
- Offen: Anzahl der Startseitenbereiche (Kap. 7: acht; Positionierung vom 25.11.: neun), Entscheidung steht aus.

## Änderungsvermerk (26.11.2026, Produktseiten)

- Neu: sechs Produktseiten in `website/produkte/` (Variante B „Noir“), Produktkarten der Startseite verlinken per Bild, Name und „Details“ darauf (Bild-Link ohne Tastaturfokus, da doppelt).
- Neu: Kap. 14 „Mehrere Seiten“; Kap. 6 (Entscheidung Noir für Produktseiten) und Kap. 13 (Ordnerbaum) angepasst.
- Neu: `style.css` Abschnitte 14 (Noir) und 15 (Produktseite); Zusatzfarben Wine und Smoke als Variablen.
- Vorläufig: technische Daten der Produkte sind Konzeptangaben (Briefing Kap. 19, Produktform offen).
- Sicherung: `_archiv/_archiv_2026-11-26_vor-produktseiten/` (CLAUDE.md, `website/index.html`, `website/css/style.css`).

## Änderungsvermerk (26.11.2026, Neupositionierung Software-first)

- Geändert: Positionierung von „Concept Store“ (Shop-first) zu **Softwareunternehmen** (Software-first) auch im Weiterbildungsprojekt; Kap. 2, 3, 5 und 6 (Leitidee, Sortiment, Hell/Dunkel) angepasst. Design, Typografie, Farben, Bildsprache und Logoanimation unverändert.
- Neu: Startseitenaufbau mit acht Bereichen (Kap. 7), Unterseiten `software.html` (Noir) und `shop.html` (Maison), Navigation Software · Shop · Über uns · FAQ · Warenkorb, zwei Customer Journeys.
- Entfallen: Sortimentsbereich, vollständige Produktübersicht und „Vorteile“ auf der Startseite; Produktseite `produkte/equibill-manage.html` (in `software.html` aufgegangen).
- Erledigt: offene Frage „acht oder neun Startseitenbereiche“ (jetzt acht Bereiche nach Kopf). `STARTSEITE_Informationsarchitektur_und_Texte.md` beschreibt den früheren Stand.
- Sicherung: `_archiv/_archiv_2026-11-26_vor-software-first/` (CLAUDE.md, PROJECT_BRIEFING.md, ROADMAP.md, `website/index.html`, `css/style.css`, `js/app.js`, `produkte/equibill-manage.html`); außerdem Git-Commit 3edddc3.

## Änderungsvermerk (26.11.2026, Feinschliff Markenauftritt)

- Geändert: Hero-Texte nutzenorientiert; Markeneinführung gekürzt; Über uns als Markengeschichte („Aus dem Pferdesport. Für den Pferdesport.“); Norddeutschland aus der Markenkommunikation entfernt (Kap. 2).
- Neu: realistisches Software-Interface statt abstrakter Dashboard-Grafik (Startseite, Software-Seite, Laptop-Bilder im Shop); Vorlagen-Mockups im Shop-Teaser (Kap. 6).
- Geändert: Demo-Hinweise gebündelt (Regel in Kap. 7); FAQ aus der Hauptnavigation in den Fuß.
- Entfernt: nicht mehr genutzte CSS-Regeln der früheren Mockup-Grafiken (`.mk-*`).
- Geändert: Produktseiten Tournament Planner und Rider Portfolio zeigen dieselben Vorlagen-Mockups wie der Teaser (statt Symbolfoto); Regel in Kap. 14.
- Sicherung: `_archiv/_archiv_2026-11-26_vor-feinschliff/` und Git-Commit 2fb2158.

## Änderungsvermerk (26.11.2026, Warenkorb)

- Neu: Kap. 15 „Warenkorb“ (Speicherung im Browser, Datenschutz, Auszeichnung im HTML, Cent-Rechnung, getrennte Summen, Demo-Bestellung, Sicherheit, Testliste); `warenkorb.html` in Kap. 13.
- Geändert: „In den Warenkorb“ auf Shop-, Produkt- und Software-Seite legt Artikel hinein (Kap. 14); Warenkorb-Link im Kopf führt zu `warenkorb.html`; FAQ zur Datenspeicherung angepasst.
- Sicherung: `_archiv/_archiv_2026-11-26_vor-warenkorb/`.

## Änderungsvermerk (27.11.2026, Typografie-Rhythmus)

- Geändert: Überschriften hatten zu enge Zeilenhöhen (0,86–0,95) und zu wenig Abstand zum Fließtext. Neu zentral in `css/style.css` (Abschnitt 1): `--lh-display: 1.08` (große Display-Überschriften), `--lh-title: 1.14` (mittlere Überschriften), `--gap-title` (24–38 px Abstand Überschrift → Text). Gilt auf allen Seiten; neue Überschriften nutzen diese Variablen.
- Sicherung: `_archiv/_archiv_2026-11-27_vor-zeilenhoehe/`.

## Änderungsvermerk (27.11.2026, Demo-Kasse)

- Neu: Demo-Kasse im Warenkorb (Kap. 15): Angaben mit erfundenen Testdaten, fiktive Zahlungsart ohne Karten-/Kontofelder, Prüfschritt, simulierte Zahlung, Bestätigung mit fiktiver Bestellnummer. Ersetzt die frühere Regel „keine Datenabfrage“; Eingaben werden weiterhin nicht gespeichert oder übertragen.
- Geändert: FAQ „Werden Daten von mir gespeichert?“ (Startseite) entsprechend angepasst.
- Sicherung: `_archiv/_archiv_2026-11-27_vor-checkout/`.

## Änderungsvermerk (26.11.2026, Software-Produktseite)

- Neu: `software.html` als eigenständige, conversionorientierte Produktseite mit acht Bereichen (Kap. 7), interaktiver Demo ohne Backend und Speicherung, Tabs, abspielenden Mockups und Vergleichstabelle (aufklappbar, damit sie nicht dominiert).
- Geändert: Warenkorb auf der Software-Seite je Tarif (Basic, Professional, Business) statt eines Basic-Knopfs im Hero; Auszeichnung unverändert nach Kap. 15.
- Neu: aktiver Menüpunkt über `aria-current="page"` (zunächst nur auf `software.html`).
- CSS Abschnitt 16 und JS Abschnitt 6 neu; nicht mehr genutzte Regeln der alten Software-Seite entfernt (`.feature-list`, `.examples`, `.sw-demo`, `.sw-more`, `.sw-hero`).
- Tarif-Funktionsverteilung als Konzept im Briefing Kap. 10.4 ergänzt.
- Sicherung: `_archiv/_archiv_2026-11-26_vor-software-seite/`.

## Änderungsvermerk (30.11.2026, Haarlinien)

- Geändert: Große Bodoni-Überschriften nutzten automatisch die optische Größe bis 96 (Haarlinien ~1 px, vor allem hell auf Dunkel brüchig; T und h berührten sich fast). Neu zentral in `css/style.css`: Variable `--opsz-display: 40` (Abschnitt 1) und Abschnitt 18, der sie auf alle großen Display-Überschriften aller Seiten anwendet. Neue große Überschriften dort ergänzen. Schrift, Größen und Laufweite unverändert.
- Geprüft: Start- und Software-Seite bei 320/390/768/1440 px ohne Überlauf.
- Sicherung: `_archiv/_archiv_2026-11-30_vor-haarlinien/`.

## Änderungsvermerk (30.11.2026, Bilder – Tag 46)

- Neu: Kap. 16 „Bilder“ (Entscheidungsweg, Quellen, KI-Bilder, Aufbereitung, Einbau, Alternativtext, Nachweis); Kap. 6 um die Entscheidung KI-Bilder ergänzt; Kap. 10 und 13 (Ordner `BILDLISTE.md`, `werkzeuge/`, `bilder-original/`, `bildnachweis.html`, `fotos/vorschau/`) angepasst.
- Geändert: alle Fotos aus den Originalen neu als WebP aufbereitet; Kategoriebilder 02/03 im Shop durch KI-Bilder (ChatGPT) ersetzt; Seite `bildnachweis.html` im Fuß aller Seiten verlinkt (statt der Textdatei).
- Sicherung: `_archiv/_archiv_2026-11-30_vor-bildregeln/CLAUDE.md`; alte JPEG-Fassungen in `_archiv/_archiv_2026-11-30_alte-fotos-vor-webp/`.

## Änderungsvermerk (30.11.2026, Farbausnahme Packshots)

- Neu: KI-Produkt-Packshots dürfen farbig bleiben (Kap. 6, Kap. 16); Skript `werkzeuge/bilder_aufbereiten.py` mit Option `"farbe"`. Erster Einsatz: Horse Portfolio (Shop-Karte und Produktseite), Bild `horse-portfolio-ki-expose.webp`, gekennzeichnet „KI-generiert“. Das bisherige Pferdekopf-Foto bleibt im Abschluss der Software-Seite.
- Sicherung: `_archiv/_archiv_2026-11-30_vor-farbausnahme/CLAUDE.md`.

## Änderungsvermerk (30.11.2026, Rider Portfolio)

- Geändert: Shop-Karte und Produktseite Rider Portfolio zeigen statt des gezeichneten Mockups den farbigen KI-Packshot `rider-portfolio-ki-praesentation.webp` („KI-generiert“). Der Startseiten-Teaser behält das gezeichnete Mockup (Kap. 6, Kap. 7 Bereich 5); Regel in Kap. 14 angepasst.
- Sicherung: `_archiv/_archiv_2026-11-30_vor-rider-portfolio-bild/CLAUDE.md`.

## Änderungsvermerk (30.11.2026, Business Kit)

- Geändert: Shop-Karte und Produktseite Equestrian Business Kit zeigen den farbigen KI-Packshot `business-kit-ki-laptop.webp` („KI-generiert“); die Menüleiste der Tabellenkalkulation mit fremdem Logo ist weggeschnitten. Das frühere Notizbuch-Foto liegt im Archiv (offene Frage 6 der Bildliste erledigt).
- Sicherung: `_archiv/_archiv_2026-11-30_vor-business-kit-bild/CLAUDE.md`.

## Änderungsvermerk (30.11.2026, Social Media Kit)

- Geändert: Shop-Karte und Produktseite Social Media Kit zeigen den farbigen KI-Packshot `social-media-kit-ki-smartphone.webp` („KI-generiert“) statt Unsplash-Foto mit eingeblendetem CSS-Feed. Das Foto liegt im Archiv; die nicht mehr genutzten CSS-Regeln `.shot--phone` und `.feed*` sind entfernt.
- Sicherung: `_archiv/_archiv_2026-11-30_vor-social-media-kit-bild/CLAUDE.md`.

## Änderungsvermerk (30.11.2026, Bildkonzept Shop)

- Neu: Bildkonzept in zwei Ebenen (Kap. 6): S/W-Stimmungsserie für die Kategorien, eine einheitliche farbige Packshot-Serie für alle Produkte. Prompt-Vorlagen in `werkzeuge/ki-bildprompts.md`.
- Geändert: Produktseiten zeigen das Produktbild auch ab 900 px im Format 4:3 statt 4:5 (`css/style.css`); die Ausschnitt-Klassen `plate__img--links`/`--rp` sind entfallen.
- Offen: neue Packshots für EquiBill Manage, Tournament Planner, Social Media Kit, Business Kit und ein S/W-Bild für Kategorie 01 erzeugen (Teilnehmerin, mit den Prompt-Vorlagen).
- Sicherung: `_archiv/_archiv_2026-11-30_vor-bildkonzept-shop/CLAUDE.md`.

## Änderungsvermerk (30.11.2026, Packshot-Serie)

- Geändert: Tournament Planner, Rider Portfolio, Horse Portfolio, Social Media Kit und Equestrian Business Kit zeigen in Shop und auf den Produktseiten je einen Packshot der einheitlichen KI-Serie (`*-ki-flatlay.webp`, 1365 × 1024 px). Die gezeichneten Mockups bleiben nur im Startseiten-Teaser; nicht mehr genutzte CSS-Regeln (`.pdp__plate--tools/--design`, `.product__plate .tpl/.rpf`) entfernt. Frühere Einzel-Packshots im Archiv. Regel in Kap. 14 angepasst.
- Offen: EquiBill Manage (neuer Laptop mit eingeblendeter Oberfläche), Kategorien 01–03 (S/W-Serie).
- Sicherung: `_archiv/_archiv_2026-11-30_vor-packshot-serie/CLAUDE.md`.

## Änderungsvermerk (30.11.2026, Manage-Laptop)

- Geändert: Produktkarte EquiBill Manage im Shop zeigt den Laptop aus der Packshot-Serie (`manage-laptop-ki-flatlay.webp`) mit eingeblendeter echter Oberfläche (`.shot--serie` in `css/style.css`), gekennzeichnet „KI-generiert · Mockup“. Das Unsplash-Laptopfoto bleibt bis zur Umstellung der Kategorien in Kategorie 01.

## Änderungsvermerk (30.11.2026, Kategorien S/W-Serie)

- Geändert: Kategorien 01–03 auf `shop.html` zeigen die KI-Schwarz-Weiß-Serie (`kategorie-software-ki-smartphone`, `kategorie-tools-ki-sattelkammer`, `kategorie-design-ki-reiterin-pferd`), gekennzeichnet „KI-generiert“. Damit ist das Bildkonzept vom 30.11.2026 im Shop umgesetzt. Unsplash-Laptopfoto und frühere Kategorie-KI-Bilder im Archiv; CSS `.shot--laptop` entfernt.


## Änderungsvermerk (30.11.2026, Galerie Papierstapel)

- Neu: Galerie „Papierstapel“ für Produktseiten (Entscheidung zwischen zwei Prototypen: A Lookbook-Scroll, B Papierstapel → B). `css/style.css` Abschnitt 15a, `js/app.js` Abschnitt 7. Ab zwei Bildern: Bilder liegen leicht verdreht übereinander; Blättern per Klick, Wischen, Pfeil-Schaltflächen, Pfeiltasten, Vorschaubild; nur das oberste Bild ist für Screenreader sichtbar, Ansage „Bild 2 von 3“. Ohne JavaScript stehen die Bilder untereinander, bei „Bewegung reduzieren“ ohne Flug-Animation. Markup-Regel in Kap. 14.
- Offen: je Produkt zwei Galeriebilder erzeugen (Prompts in `werkzeuge/ki-bildprompts.md`, Abschnitt 2b); bis dahin zeigen die Produktseiten weiterhin ein Bild.
- Sicherung: `_archiv/_archiv_2026-11-30_vor-galerie/CLAUDE.md`.

## Änderungsvermerk (30.11.2026, Galerien befüllt)

- Neu: Die fünf Produktseiten zeigen die Galerie „Papierstapel“: Tournament Planner, Rider Portfolio und Equestrian Business Kit mit drei Bildern, Horse Portfolio und Social Media Kit mit zwei (Galeriebilder `*-ki-galerie-*.webp`, Bildliste Nr. 26–33).
- Ergänzt (Runde 15): Horse Portfolio Detail und Social Media Kit „in Benutzung“; alle fünf Galerien zeigen jetzt drei Bilder.

## Änderungsvermerk (30.11.2026, Demo nach oben mit Scroll-Zoom)

- Geändert: Scroll-Zoom (Apple-Prinzip, kein fremder Code) nicht auf der Startseite (dort zurückgenommen, Foto bleibt mit Vorhang-Einblendung), sondern auf `software.html`: Die interaktive Demo „Probier es aus“ steht jetzt direkt unter dem Hero und zoomt ab 900 px beim Scrollen heran; das frühere App-Fenster „Übersicht“ aus dem Hero ist entfallen (samt CSS für Fensterrahmen, schwebende Hinweise und Aufrichten). Reihenfolge in Kap. 7 und im Briefing (Seitenstruktur) angepasst; Effekte in Kap. 6 ergänzt. Handy, „Bewegung reduzieren“ und ohne JavaScript: normaler Abschnitt.
- Sicherung: `_archiv/_archiv_2026-11-30_vor-demo-nach-oben/` (CLAUDE.md, PROJECT_BRIEFING.md) und Git-Commit f9c9744.

## Änderungsvermerk (30.11.2026, Software-Hero mit freigestelltem Laptop)

- Geändert: Im Hero der Software-Seite ersetzt ein freigestellter Laptop (KI-Bild Nr. 22, per Maske freigestellt, S/W; Bildliste Nr. 37) mit der echten HTML-Oberfläche auf dem Bildschirm den Beschreibungstext, den Preis „ab 19 €/Monat“ und die zwei Schaltflächen. Preise stehen weiterhin unter Tarife (mit Demo-Hinweis). Außerdem entfallen: App-Fenster „Übersicht“ unter der Demo, Fokus-Rahmen und Cursor im Mockup „Leistung erfassen“, Trennlinie über der Demo.
- Sicherung: Git-Commit 00dc97f.
- Neu (Runde 20): Aufklapp-Effekt für den Laptop im Software-Hero; ohne JavaScript und bei „Bewegung reduzieren“ ist er offen. Sicherung: Git-Commit 7b852be.

## Änderungsvermerk (01.12.2026, Startseite)

- Geändert: Markeneinführung ab 900 px mit Foto links und Statement/Text rechts (vorher große leere Fläche links).
- Entfernt: Claim „Weniger Büro. Mehr Pferd.“ aus dem Hero der Startseite (Wunsch der Teilnehmerin); Kap. 2 und 7 angepasst. Der Claim bleibt im Abschluss-CTA von `software.html`.
- Sicherung: Git-Commit b053565.

## Änderungsvermerk (01.12.2026, Datenmodell Shop – Tag 47)

- Neu: `datenmodell.md` auf oberster Projektebene (neun Tabellen, 105 Spalten, Mermaid-ER-Diagramm, Beispieldaten, offene Fragen) und Kap. 17 „Datenmodell Shop“ mit verbindlichen Regeln; Kap. 10 (Projektstruktur) um `datenmodell.md` ergänzt. Keine vorhandenen Regeln entfernt, Website unverändert.
- Sicherung: `_archiv/_archiv_2026-12-01_vor-datenmodell/CLAUDE.md`.

## Änderungsvermerk (01.12.2026, Datenmodell als HTML-Seite – Bonus Tag 47)

- Neu: Ordner `dokumentation/datenmodell/` mit Onboarding-Seite zum Datenmodell (ER-Diagramm mit Schalter Übersicht/alle Spalten, Mermaid-Quelltext, Legende der Linienenden, Karten je Tabelle, Beziehungen in beide Richtungen, Grundregeln, offene Fragen); Gestaltung Atelier „Maison“. Kap. 10 und 17 ergänzt. Website unverändert.
- Geprüft: Mermaid-Diagramm rendert im Browser (Mermaid 11.4.1) ohne Fehler, 9 Tabellen, 13 Beziehungen, keine Konsolenfehler; kein horizontales Scrollen bei 320/390/768/1440 px.
- Sicherung: `_archiv/_archiv_2026-12-01_vor-datenmodell-html/` (CLAUDE.md, datenmodell.md).

## Änderungsvermerk (02.12.2026, Supabase – Tag 48)

- Neu: Kap. 18 „Datenbank und Login bei Supabase“; Supabase-Regeln zu Publishable Key, Secret Key und Datenbank-Passwort in Kap. 10 (Sicherheit); Ordner `supabase/` in Kap. 10.
- Geändert: Kap. 9 („keine produktive Datenbank“ → keine echten Kundendaten, Datenbank nur mit erfundenen Daten), Kap. 10 (Datenbank und Login für das Projekt entschieden), Kap. 13 („kein Backend“ → kein eigenes Backend), Kap. 17 („reines Konzept“ → teilweise umgesetzt, Passwörter nur beim Login-Dienst). Keine Regel gestrichen.
- `datenmodell.md` auf Version 1.1 (E15–E19, Kap. 22).
- Sicherung: `_archiv/_archiv_2026-12-02_vor-supabase/` (CLAUDE.md, datenmodell.md, Doku-Seite).

## Änderungsvermerk (02.12.2026, Website-Anbindung – Tag 48 Teil C)

- Neu: Preise und Verfügbarkeit kommen aus der Datenbank (Sicht `shop_produkte`, Brutto von der Datenbank berechnet); `js/supabase-config.js`, `js/vendor/supabase-js-2.119.1/`, `app.js` Abschnitt 8, `style.css` Abschnitt 19; Sicherheitsregel (CSP) und Skriptzeilen in allen 10 Seiten; Markierung `data-produkt` an 14 Preisstellen.
- Geändert: Kap. 13 (Ordnerbaum), Kap. 14 (Produktdaten im HTML als Rückfall, Preis/Verfügbarkeit aus der Datenbank), Kap. 15 (Warenkorb-Knopf erst nach Datenbank-Antwort), Kap. 18 (Website-Anbindung). Keine Regel gestrichen.
- Geändert: FAQ „Werden Daten von mir gespeichert?“ (Startseite) um die Preisabfrage bei Supabase ergänzt (keine Angaben übertragen, IP-Adresse technisch bedingt).
- Getestet: Preis in Supabase geändert (Tournament Planner netto 2521 → Website 30 €), `verfuegbar = false` (Shop ausgeblendet, Produktseite „derzeit nicht verfügbar“), danach zurückgesetzt (2437, true) und per Abfrage bestätigt.

## Änderungsvermerk (02.12.2026, EquiBill Manage – Runde 1)

- Neu: Kap. 19 „EquiBill Manage – Anwendung“ (Abgrenzung Website, Shop, Shop-Datenmodell, Manage); Ordner `manage/` in Kap. 10 ergänzt. Keine Regel gestrichen.
- Neu: `manage/` mit eigener `CLAUDE.md`, Dokumentation (`docs/`) und Anwendung (`app/`); Vorschau-Eintrag `equibill-manage` (Port 8745).
- Sicherung: `_archiv/_archiv_2026-12-02_vor-manage/` (CLAUDE.md, ROADMAP.md, PROJECT_BRIEFING.md, `.claude/launch.json`).

## Änderungsvermerk (03.12.2026, Konto und Verwaltung – Tag 48 Teil D)

- Neu: `website/konto.html` (Anmelden, Registrieren, Mein Konto) und `website/admin.html` (Verwaltung nur für admin); `app.js` Abschnitte 8·0, 9, 10; `style.css` Abschnitte 20, 21; Konto-Link rechts im Kopf aller Seiten.
- Geändert: Kap. 13 (Ordnerbaum), Kap. 14 (Kopf mit Konto-Link), Kap. 18 (Teil D erledigt, Regeln für Konto und Verwaltung, offen: Teil E). FAQ „Werden Daten von mir gespeichert?“ um Testkonto und Anmelde-Ausweis ergänzt. Keine Regel gestrichen.
- Getestet: siehe `datenmodell.md`, Kap. 21 (Teil D).
- Sicherung: `_archiv/_archiv_2026-12-03_vor-konto/CLAUDE.md`.

## Änderungsvermerk (03.12.2026, Veröffentlichung – Tag 48 Teil E)

- Geändert: Kap. 13 (Repository ist öffentlich, GitHub Pages, Weiterleitung `index.html` und `.nojekyll` im Hauptordner), Kap. 18 (Teil E erledigt, URL-Konfiguration in Supabase). Keine Regel gestrichen.
- Neu: `.nojekyll` und `index.html` (Weiterleitung) im Hauptordner.
- Sicherung: `_archiv/_archiv_2026-12-03_vor-konto/CLAUDE_vor-teil-e.md`.

## Änderungsvermerk (03.12.2026, Bestellen als Gast – Bonus Tag 48)

- Geändert: Kap. 15 (Demo-Kasse speichert die Bestellung über `bestellung_anlegen` in der Demo-Datenbank; Straße und Nr. getrennt; Bestellnummer aus der Datenbank; Testliste), Kap. 18 (Bonus). Die frühere Aussage „keine Übertragung“ der Demo-Kasse gilt nicht mehr; im Browser wird weiterhin nichts gespeichert. Keine Regel gestrichen.
- Neu: `schema.sql` Teil 7, `datenmodell.md` Version 1.2, Bereich „Bestellungen“ in `admin.html`; Fuß aller Seiten „keine echte Bestellung und keine Zahlung“; FAQ „Werden Daten von mir gespeichert?“ ergänzt.
- Getestet: siehe `datenmodell.md`, Kap. 21 (Version 1.2).
- Sicherung: `_archiv/_archiv_2026-12-03_vor-gastbestellung/` (CLAUDE.md, datenmodell.md, schema.sql).

## Änderungsvermerk (04.12.2026, Statistik im Shop – Tag 50)

- Neu: Kap. 20 „Statistik im Shop“ (Einwilligung, sechs Ereignisse, Datenschutz, Admin wird nicht gezählt, Auswertung, Testliste); `implementierungsplan.md`; `datenschutz.html`; `supabase/tests_statistik.sql`; `schema.sql` Teil 8; `datenmodell.md` Version 1.3.
- Geändert: Kap. 13 (Ordnerbaum: `datenschutz.html`, `admin.html` mit Tabs, `app.js` Abschnitte 11, 12, 10b), Kap. 14 (Einwilligungshinweis und Fuß mit „Datenschutz“ und „Datenschutz-Einstellungen“ auf jeder Seite). FAQ „Werden Daten von mir gespeichert?“ um die Statistik ergänzt. Keine Regel gestrichen.
- Getestet: siehe `datenmodell.md`, Kap. 21 (Version 1.3).
- Sicherung: `_archiv/_archiv_2026-12-04_vor-statistik/` (CLAUDE.md, datenmodell.md, schema.sql, admin.html).

## Änderungsvermerk (04.12.2026, Rechtsseiten)

- Neu: `impressum.html`, `agb.html` und `widerruf.html` als Beispielseiten mit erfundenen Musterdaten; `datenschutz.html` zur vollständigen Beispiel-Datenschutzerklärung ausgebaut (Browser-Speicher, Statistik inkl. „Kasse begonnen“, Website-Aufruf, Preise, Warenkorb, Testkonto, Demo-Bestellung, Empfänger, Rechte). Fuß aller 16 Seiten mit Impressum, AGB und Widerruf (statt „Impressum (Platzhalter)“ mit `#`). FAQ-Verweis auf der Startseite angepasst.
- Geändert: Kap. 9 (Rechtsseiten als Beispiel mit Musterdaten statt Platzhalter; „Beispielregelung“ für nicht entschiedene Punkte), Kap. 13 (Ordnerbaum), Kap. 14 (Reihenfolge der Fußgruppe „EquiBill“). Keine Regel gestrichen.
- Offen (eigene Entscheidungen): Häkchen zum vorzeitigen Erlöschen des Widerrufsrechts und Hinweis auf AGB/Widerruf in Schritt 03 der Demo-Kasse; ~~Einwilligungshinweis um „Kasse begonnen“ ergänzen~~ (erledigt 08.12.2026).
- Getestet: je Seite frischer Tab ohne Konsolenfehler, kein horizontales Scrollen bei 320/390/768/1440 px, alle neuen Links per curl erreichbar.
- Sicherung: `_archiv/_archiv_2026-12-04_vor-rechtsseiten/CLAUDE.md`; Git-Commits 3f0a574, f01140c, c077040, 254e6e3.

## Änderungsvermerk (08.12.2026, Sicher entwickeln – Tag 52)

- Neu: `.claude/settings.json` mit Sicherheitsregeln (Kap. 10); `.claude/settings.local.json` aufgeräumt (weite Freigaben `git config *` und `python3 -I -` sowie alte Einmal-Befehle entfernt). Gegenprobe: Schreiben in `_archiv/`, Lesen von `.env`, `git push --force` und `rm -rf` werden blockiert.
- Neu: Arbeitszweig `develop` (Kap. 13).
- Geändert: Einwilligungshinweis auf allen 16 Seiten und FAQ „Werden Daten von mir gespeichert?“ nennen jetzt auch das Öffnen der Kasse („Kasse begonnen“), wie Datenschutzseite und Technik (Kap. 20); fehlendes Komma auf `datenschutz.html` ergänzt.
- Beobachtet: Seit der Regel für `_archiv/` blockiert Claude Code auch das Kopieren von Sicherungen dorthin per `cp`. Sicherung dieser Fassung deshalb über Git (Commit 4576eb8 auf `main`); wie künftige Sicherungen in `_archiv/` entstehen, ist offen.
- Getestet: erster Besuch (Hinweis mit neuem Text, nichts im Speicher, keine Konsolenfehler) auf Startseite und Tournament Planner, 320 px ohne horizontales Scrollen.
