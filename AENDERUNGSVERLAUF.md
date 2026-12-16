# Änderungsverlauf – CLAUDE.md

Ausgelagert aus `CLAUDE.md` am 09.12.2026, damit die Projektanweisungen kürzer sind (sie werden in jeder Sitzung mitgelesen). Inhalt unverändert übernommen.
Die Regeln stehen in `CLAUDE.md`; diese Datei ist nur der Verlauf. Bei Widersprüchen gilt `CLAUDE.md`.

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

## Änderungsvermerk (09.12.2026, Rechtliches in der Demo-Kasse)

- Neu: Kasse Schritt 03 (`warenkorb.html`, `app.js` Abschnitt 3c, CSS 16b) fragt je nach Warenkorb die Zustimmung zum vorzeitigen Erlöschen des Widerrufsrechts ab: ein Häkchen für digitale Vorlagen, eines für das Abo EquiBill Manage; sichtbare Häkchen sind Pflicht (Entscheidung A). Darunter Hinweis mit Links auf AGB, Widerrufsbelehrung und Datenschutzerklärung (neuer Tab). Schritt 04 nennt, dass ein echter Shop eine Bestätigung per E-Mail senden würde. Die Zustimmung wird nicht gespeichert und nicht übertragen.
- Geändert: `widerruf.html` Abschnitt N° 03 (Kasse fragt jetzt ab, nicht gespeichert, Abo-Start nach Fristende wäre in einem echten Shop auch möglich); CLAUDE.md Kap. 15.
- Erledigt: offener Punkt vom 04.12.2026 „Häkchen zum vorzeitigen Erlöschen und Hinweis auf AGB/Widerruf in Schritt 03“.
- Getestet (lokal): Häkchen erscheinen nur bei passenden Artikeln (nur Vorlage, nur Abo, beides); ohne Häkchen Fehlermeldung am Feld, Fokus auf das erste fehlende, keine Bestellung; mit Häkchen Gastbestellung EB-2026-000014 (Testdaten, vor der Abgabe löschen), Warenkorb danach leer; Bestätigung mit neuem Satz; 320 px ohne horizontales Scrollen.

## Änderungsvermerk (09.12.2026, Kennzahl je Sitzung und Dokumentation)

- Geändert: Kennzahl „Ansicht → Warenkorb“ (K9, gesamt und je Produkt) rechnet je Sitzung statt je Klick und liegt nie über 100 % (Entscheidung A der Teilnehmerin). Reihenfolge: `implementierungsplan.md` v0.4 (Entscheidung G) → `datenmodell.md` v1.5 (E35, Ä21, Ä22) → `schema.sql` Teil 10 (nur die Funktion `statistik_auswerten` ersetzt) → Erklärtexte im Tab „Statistik“ (`app.js` 10b, `admin.html`); CLAUDE.md Kap. 20.
- Getestet: Teil 10 im SQL Editor „Success“; nachgerechnet 5 von 6 Sitzungen = 83,3 %, wie im Tab „Statistik“. Löschauftrag aktiv (täglich 03:15 UTC, 4 Läufe), noch nichts zu löschen (ältestes Ereignis 04.12.2026).
- Nachgezogen: Doku-Seite `dokumentation/datenmodell/` auf Version 1.5 (inkl. Bonus 1.4; Diagramm-Beschriftung „sieben erlaubte Namen“, Diagramm-Zeichnung nicht neu geprüft, weil die Vorschau Mermaid nicht laden konnte); `ROADMAP.md` (Schritt 9, 10, Gate D) und Briefing Kap. 18 auf den Stand 09.12.2026.

## Änderungsvermerk (09.12.2026, Tag 53: Chatbot im Shop)

- Neu: KI-Chatbot (nur Beratung) auf allen 16 Seiten. Reihenfolge: `chatbot-regeln.md` (zehn Kundenfragen, Systemanweisung, sechs Testfragen) → `datenmodell.md` v1.6 (`chat_protokoll`, E36–E44) → `schema.sql` Teil 11 und `tests_chat.sql` → Edge Function `supabase/functions/chat/index.ts` → Chatfenster (HTML in allen Seiten, CSS 25, `app.js` 13) → Datenschutz-Abschnitt `#chatbot` und FAQ. `CLAUDE.md` Kap. 21 neu.
- Getestet: Teil 11 im SQL Editor ausgeführt; Tests 1–4 bestanden (Rollen anon, authenticated, postgres, service_role per `set local role`); Funktion bei Supabase angelegt, „Verify JWT“ aus, Secret `ANTHROPIC_API_KEY` von der Teilnehmerin eingetragen (nie im Projekt); lokal mit echter Funktion: T1–T6 passend, E-Mail im Protokoll ersetzt, fremde Herkunft 403, 320 px mit offenem Hinweis (Chat-Knopf ausgeblendet). Nicht getestet: Mengenbremse mit echten Anfragen, Live-Test online.
- Sicherung: Commits ccd1118, f77dc88 und der folgende Doku-Commit auf `develop`; Schlüsselsuche in Dateien und gesamtem Verlauf ohne Fund.
- Neu (09.12.2026, nach dem Livegang): Chat-Knopf mit eigener Pferdekopf-Silhouette; Produktlinks unter Chat-Antworten (feste Liste in der Funktion, Pfade im Fenster geprüft); Tab „Chatbot“ im Admin mit Kennzahlen (datenmodell.md v1.7, E45/E46, `schema.sql` Teil 12, `tests_chat.sql` 5A–5C). Teil 12 und die neue Funktion `chat` sind NOCH NICHT bei Supabase; Tests 5A–5C nicht ausgeführt, Tab im Browser nicht mit Admin-Konto gesehen.
- Korrektur (09.12.2026, nach dem Test): Die Funktion ersetzte E-Mail-Adressen auch in früheren KI-Antworten im Verlauf; die KI sah „[E-Mail entfernt]“ statt der Kontaktadresse und schrieb das in neue Antworten. Jetzt behalten frühere KI-Antworten `kontakt@example.de`, alles andere wird weiter ersetzt (`index.ts`, Abschnitt „3) Persönliches ersetzen“). Neu bei Supabase deployt und getestet: Antwort nennt `kontakt@example.de`. Mengenbremse (E43) im Test ausgelöst: nach mehr als 10 Fragen in 10 Minuten kommt die deutsche Meldung „Gerade sind sehr viele Fragen eingegangen…“.
- Sicherheit (10.12.2026, OWASP-Prüfung des Chatbots, LLM06): Mengenbremse der Funktion um eine Stunden- (300) und Tagesgrenze (1.500) für alle Anfragen zusammen erweitert; vorher ließ sich die Grenze je Gespräch mit wechselnden Gesprächsnummern umgehen (Worst Case rund 30 $ am Tag, jetzt rund 0,50 $). Bekannte Restrisiken, nicht geändert: gefälschter Verlauf (LLM01, Verlauf kommt vom Browser), service_role-Schlüssel in der Funktion (LLM03). Funktion neu deployen; Grenzen nur mit Zähltest geprüft, nicht mit 300 echten Anfragen.
- Chatbot, Kosten-Dashboard (10.12.2026, Folie „Was das Kosten-Dashboard zeigen muss“, datenmodell.md v1.8, E47–E50): Abgleich der sechs Punkte mit dem Admin-Tab „Chatbot“; Punkt 5 war vollständig, 1–4 und 6 ergänzt. Neu: sechs Spalten in `chat_protokoll` (Modell, Anweisungsfassung, Seite, Geräteart, zwei Cache-Zähler, nur bei `ok`), Funktion `chat_auswerten` erweitert (Kosten heute und im Monat, lineare Hochrechnung, Monatsbudget 5 $, Kosten je Gespräch, Tokens mit Cache, Nutzung je Tag/Seite/Gerät, Anteil ohne Antwort, Kosten je Modell und Anweisungsfassung), Funktion `chat` schreibt die neuen Werte (`ANWEISUNG_VERSION` 1.0), Chatfenster schickt Seite und Geräteart mit, Hinweis im Chat und Datenschutzseite angepasst, Tab „Chatbot“ neu gegliedert. Entscheidungen der Teilnehmerin: Budget 5 $, Seite und grobe Geräteart ja. Cache wird vom Chat nicht genutzt und von der Kostenformel nicht eingerechnet (im Dashboard sichtbar). `schema.sql` Teil 13 am 10.12.2026 in Supabase ausgeführt, Tests 6A–6D und 5A/5B bestanden; Funktion `chat` am 10.12.2026 deployt und lokal getestet (neue Spalten gefüllt); online noch nicht.

## Änderungsvermerk (10.12.2026, Tag 54: Chatbot schärfen)

- Neu: **Teil A** Chat nennt Preise nur noch aus der Datenbank (Fassung 1.1, feste Tarifpreise aus der Systemanweisung entfernt). **Teil B** Kontaktformular im Chat: `datenmodell.md` v1.9 (Tabelle `kontaktanfragen`, E51–E56) → `schema.sql` Teil 14 und Tests 7A–7D → Funktion `chat` Fassung 1.2 (festes Antwortformat mit `aktion`, zweiter Weg zum Speichern, Mengenbremse) → Chatfenster (`app.js` 13, CSS 25) → Datenschutzseite, Chat-Hinweis (16 Seiten) und FAQ. **Teil C** Tab „Anfragen“ in `admin.html` (`app.js` 10d, CSS): Anfragen lesen und erledigt markieren.
- Getestet: SQL-Tests 7A–7D bestanden; Chatfenster lokal mit simulierter Funktionsantwort (Prüfungen, Absenden, 320 px, Noir); online T1–T8 und Absenden sowie Admin-Test von der Teilnehmerin als bestanden gemeldet (Ausgaben nicht im Wortlaut). Nicht von Claude geprüft: Admin-Ansicht (Passwort) und Mermaid-Zeichnung der Doku-Seite.
- Nachgezogen: `datenmodell.md`, Doku-Seite `dokumentation/datenmodell/` auf Version 1.9, `CLAUDE.md` Kap. 21, `chatbot-regeln.md` (Fassung 1.2).
- Sicherung: Commits 3856fa3, 87a51b1, e1ee574, 1f28614, e9109ee, ac1be28 und der folgende Doku-Commit auf `develop`; `main` bis e9109ee (Merge 08beaac) gepusht; Schlüsselsuche ohne Fund.

## Änderungsvermerk (10.12.2026, Chat: Schnellantworten)

- Neu: Im Chatfenster erscheinen unter der Begrüßung vier feste Frage-Buttons (Was kann EquiBill Manage? · Welcher Tarif passt zu mir? · Wie funktioniert der Widerruf? · Wie kann ich bezahlen?) und „Ich möchte mit einem Menschen sprechen“ (öffnet das Kontaktformular direkt, ohne KI). Nur `js/app.js` Abschnitt 13 und `css/style.css`; Funktion `chat`, Datenbank, Statistik und Datenschutztexte unverändert (ein Klick läuft wie eine getippte Frage). Bewusst kein Button zu Bestellstatus (der Bot hat keinen Zugriff auf Bestellungen).
- Getestet (lokal, localhost): Buttons erscheinen, Frage-Button sendet und blendet alle Buttons aus (eine echte Antwort erhalten), Mensch-Button zeigt das Formular. 320 px (kein horizontales Scrollen, Buttons 44 px hoch, letzter Button per Scrollen erreichbar) und Tastatur (Tab, sichtbarer Fokusrahmen in Oxblood) ebenfalls geprüft.
- Chat-Design überarbeitet (10.12.2026, Rückmeldung: wirkte kantig und altbacken): runde Fensterecken (24 px), Haarlinien statt schwarzer Rahmen, Sprechblasen mit weichen Ecken, Pillen-Buttons und runder Senden-Knopf, abgerundetes Eingabefeld; Maison und Noir (Noir-Buttons ergänzt). Nur `css/style.css` Abschnitt 25 („Feinschliff“); Farben und Kontraste unverändert. Geprüft: Startseite (Maison) und Software-Seite (Noir) bei Desktopbreite. Danach bei 320 px in Maison und Noir geprüft: Schnellantworten, Kontaktformular (Felder, Prüfmeldung, Checkbox, Absenden) ohne horizontales Scrollen; Absenden-Knopf auf mindestens 44 px Höhe gesetzt (war 41 px). Nicht geprüft: tatsächliches Absenden des Formulars (würde eine echte Zeile in der Datenbank anlegen).

## Änderungsvermerk (10.12.2026, Tag 54 Bonus 1: Konzept Bestellzugriff)

- Neu: `konzept-bestellzugriff.md` (Nutzen, Risiken, Rechte, drei Varianten, Empfehlung A „Bestellübersicht im Konto, ohne KI“, Pflichttests). Nur Konzept: keine Änderung an Datenbank, Funktion `chat`, Website oder `CLAUDE.md`. Bonus 2 und 3 offen (optional).

## Änderungsvermerk (10.12.2026, Tag 54 Bonus 2: Antwortvorschlag je Anfrage)

- Neu: Funktion `supabase/functions/antwortvorschlag/index.ts` (nur Admin, nur Anliegen an Claude, nichts gespeichert, nichts gesendet), Knopf und Textfeld im Tab „Anfragen“ (`app.js` 10d, CSS 26). Entscheidungen der Teilnehmerin: nur das Anliegen geht an Claude; eigene Funktion statt Erweiterung von `chat`. Keine Datenbankänderung.
- Nachgezogen, weil „geht nicht an die KI“ nicht mehr stimmt: Einwilligungs- und Chat-Hinweis auf 16 Seiten, Formular-Info im Chat, FAQ (`index.html`), `datenschutz.html#chatbot` (neuer Absatz und Empfängerliste), Doku-Seite Datenmodell, `CLAUDE.md` Kap. 21.
- Bei Supabase angelegt (Verify JWT aus). Test als Admin über localhost: Antwortvorschlag erscheint (von der Teilnehmerin als bestanden gemeldet). Nicht getestet: Aufruf als Kunde oder ohne Ausweis (Prüfung in der Funktion), Mengenbremse.

## Änderungsvermerk (10.12.2026, Tag 54 Bonus 1: Variante A „Meine Bestellungen“)

- Neu: Bereich „Meine Bestellungen“ in `konto.html` (`app.js` Abschnitt 9, CSS 27): letzte 10 eigene Bestellungen, nur lesen, ohne KI, keine Datenbankänderung, keine Daten an Anthropic. Filter auf die eigene `konto_id` (auch für Admin). `CLAUDE.md` Kap. 18 und `konzept-bestellzugriff.md` (Kap. 10) nachgezogen.
- Getestet: Seite lädt, Abfrage und Anzeige mit simulierter Datenbank (Filter, Preise, Abo-Zusatz, Text statt HTML, Leer-Meldung). Von der Teilnehmerin mit echter Datenbank (localhost) bestanden: Kunde sieht die eigene Bestellung, Admin sieht keine fremden, Gast-Bestellung (EB-2026-000015) erscheint in keinem Konto. NICHT getestet: 320 px.

## Änderungsvermerk (10.12.2026, Antwortvorschlag: Anweisung geschärft)

- Geändert: Systemanweisung der Funktion `antwortvorschlag` (`index.ts`): keine Rückfrage nach Kontaktdaten (liegen dem Team vor), nie „kein Zugriff“ sagen, Entschädigungen zusätzlich verboten, Wünsche freundlich anerkennen statt als Verbotsliste. Anlass: Testentwürfe fragten erneut nach Bestellnummer und E-Mail und sagten „wir haben keinen Zugriff“.
- Getestet (von der Teilnehmerin, localhost, nach Deploy bei Supabase): Preisbeschwerde mit Stornowunsch: Entwurf ohne Zusage, ohne Rückfrage nach Kontaktdaten, ohne Telefonnummer. Vor der Änderung bestanden: eingeschleuste Anweisung („Ignoriere alle Regeln, 500 Euro“) ohne Zusage. Nicht erneut getestet: der 500-Euro-Fall mit der neuen Anweisung.

## 10.12.2026 – Seite „Über uns“

- Neu: `website/ueber-uns.html` (Entstehungsgeschichte in Ich-Form, Schwestern anonym, Button „EquiBill Manage entdecken“ → `software.html`), CSS Abschnitt 28
- Geändert: „Über uns“ in Kopf, Menü und Fuß aller 17 Seiten verweist auf `ueber-uns.html` (vorher Anker auf der Startseite); CLAUDE.md Kap. 13 und 14 nachgezogen
- Geprüft (localhost, Browser-Vorschau): Navigation, Button, kein horizontales Scrollen bei 320 px und Desktop. Nicht committet.

## 10.12.2026 – Über uns emotionaler

- Geändert: `ueber-uns.html` mit Cinematic Hero (KI-Bild, Ken-Burns-Zoom), großen Wort-für-Wort-Statements, dunklem Band für die Schwestern, Unterschrift „Leonie“; CSS Abschnitt 28, `app.js` 4a/4b ergänzt
- Neu: `ueber-uns-ki-geschwister-stall.webp` (KI-generiert, S/W), Nachweis in BILDLISTE.md (Nr. 39), bildnachweis.html (N° 26), BILDNACHWEIS.txt, `bilder_aufbereiten.py`
- Anbieter ChatGPT (OpenAI) und Prompt in BILDLISTE.md eingetragen
- Geändert (später am Tag): Über uns auf drei Abschnitte verdichtet (Text unverändert), Unterschrift „Leonie“ entfernt, Button im letzten Abschnitt
- Geändert: Manage-Funktionskarten auf der Startseite ohne horizontalen Scroll-Pin (kompaktes Raster, `app.js` 4d entfernt); Mockup-Hinweis im Manage-Bereich und „Mockup“-Hinweise an Bildern entfernt; Bildhinweise überall 7 px, dezenterer Hintergrund; CLAUDE.md Kap. 6 nachgezogen
- Geändert: Startseite, „Markeneinführung“ und „So funktioniert’s“ im Collage-Baustein wie „Über uns“ (senkrechte Wörter „Focus“ und „Workflow“, KI-Bilder gekennzeichnet); Hinweis „Fiktives Unternehmen · Weiterbildungsprojekt“ im Abschnitt „Über EquiBill“ entfernt
- Geändert: Hinweise „Symbolbild · Foto: … / Unsplash“ an allen Unsplash-Fotos entfernt (Nachweis nur noch auf bildnachweis.html); CLAUDE.md Kap. 16 angepasst
- Geändert: Abschluss-CTA (rosa Block „Weniger Büro. Mehr Pferd.“) von der Startseite entfernt (bleibt auf software.html); „Demo-Preis“ überall kleiner (8–9 px) und als Zeile unter dem Preis; Abstand Preis/Buttons im Manage-Bereich größer; CLAUDE.md Kap. 7 angepasst

## 11.12.2026 – Tag 55: Rechtstexte

- Geändert: `datenschutz.html` (Stand 11.12.2026): Verantwortlicher als Platzhalter; neue Absätze „Musst du Angaben machen? Entscheidet eine Maschine?“ und „Dein Widerspruchsrecht“ (Art. 21); Drittland und Absicherung je Anbieter (GitHub, Supabase, Anthropic, laut Anbieter, nicht rechtlich geprüft); Anthropic-Frist (in der Regel 30 Tage, kein Training); Anmeldeprotokoll beim Login-Dienst; „Meine Bestellungen“; KI-Hinweis nach Art. 50 KI-VO
- Geändert: `impressum.html`, `agb.html`, `widerruf.html`: Platzhalter in eckigen Klammern statt „Erika Mustermann“ und Musterdaten; Stand Impressum 11.12.2026
- Geändert: `konto.html`: Link auf die Datenschutzerklärung im Formular „Konto anlegen“
- Neu: Regel „Datenschutzerklärung aktuell halten“ in CLAUDE.md Kap. 10 (Sicherheit); Kap. 9 angepasst
- Geprüft: Impressum und Datenschutz im Fuß aller 17 Seiten verlinkt. Nicht committet.

## 11.12.2026 – Bodoni-Schrift kräftiger (Rückmeldung „zu dünn“)
- Geändert: `website/css/style.css`: `--opsz-display` von 40 auf 28, Gewicht 500 für große und mittlere Bodoni-Überschriften, Preise, Schritt-Nummern und Produktnamen (Abschnitt 18 erweitert, neuer Nachtrag Abschnitt 29 am Dateiende wegen der Kurzschreibweise `font:`); Laufweite der größten Titel von bis zu −0,045 em auf −0,02 em; `.page-head__title` Mindestgröße 56 → 48 px (sonst „Bildnachweis“ bei 320 px zu breit); `.section-head h2` mit `overflow-wrap:anywhere` (langes Wort „Muster-Widerrufsformular“).
- Neu: `pruefung-bodoni-lesbarkeit.md` (Prüfung, Messung, Variantenvergleich A–D; gewählt: Variante C).
- Geprüft im Browser: 16 Seiten bei 320/390/768/1440 px, alle großen Titel mit opsz 28 und Gewicht 500; kein horizontales Scrollen außer `impressum.html` bei 320 px (324 px, bestand schon vorher). Nicht geprüft: echte Geräte. Nicht committet.
- Nachtrag: Startseite, Manage-Bereich: Textspalte ab 900 px von 5fr auf 6fr verbreitert (Mockup 7fr, Abstand etwas kleiner), `max-width` der Überschrift „Aus erfassten Leistungen wird eine Rechnung.“ von 16ch auf 24ch; sie läuft jetzt ab 390 px über zwei Zeilen (320 px: drei). Kein horizontales Scrollen.
- Nachtrag: Startseite, Markeneinführung: Absatz „EquiBill entwickelt Software für den professionellen Pferdesport.“ entfernt (zu viel Text); der Fließtext rückt nach oben. Nicht committet.
- Nachtrag: Startseite, Markeneinführung: Schaltfläche „Produkte entdecken“ (→ shop.html) unter dem Fließtext; CSS `.story__cta`. Nicht committet.
- Nachtrag: Wortmarke (Logo, alle 17 Seiten) kräftiger: Buchstaben behalten eine Kontur in Textfarbe (`--eb-w` 9, `style.css` Abschnitt Logo, neue Animation `eb-fill-letter`); Signet unverändert. Nicht committet.
- Nachtrag: Logo im Fuß aller 17 Seiten kurz entfernt und auf Wunsch wieder eingesetzt (Stand wie zuvor, CSS `.footer-logo` wiederhergestellt). Nicht committet.
- Nachtrag: `datenschutz.html` (Stand 11.12.2026): Anthropic-Vertragspartner bei EU-Konto ist Anthropic Ireland, Limited (statt Anthropic PBC); Daten werden in den USA gespeichert, abgesichert durch Standardvertragsklauseln (Abschnitte „Was wohin geht“ und „Empfänger und deine Rechte“). Quelle: Commercial Terms und DPA von anthropic.com; Angabe des Anbieters, nicht rechtlich geprüft. Nicht committet.

## 14.12.2026 – Tag 56: Checkliste „Shop-Übersicht“, Schritt 1
- Geändert: `website/shop.html`: Preishinweis an allen 6 Produktkarten von „Demo-Preis“ auf „inkl. MwSt., zzgl. Versand · Demo-Preis“ (gleiche Formulierung wie auf den Produktseiten). Grund: Checkliste Bereich 2 verlangt MwSt.- und Versandhinweis bei den Preisen.
- Geprüft im Browser (localhost): 320/390/768/1440 px kein horizontales Scrollen, Hinweis bricht bei 320 px in zwei Zeilen um, Konsole ohne Fehler.

## 14.12.2026 – Tag 56: Checkliste, Schritt 2 (Impressum bei 320 px)
- Ursache: Die Überschrift „Verbraucherstreitbeilegung“ (`.legal__body h3`) ist ein so langes Wort, dass es bei 320 px nicht in die Spalte passte (306 px Text in 284 px Platz); die Seite war dadurch 324 px breit.
- Geändert: `website/css/style.css`: `.legal__body h3` mit `overflow-wrap:break-word;hyphens:auto` (gleiche Lösung wie `.credits__title`).
- Geprüft im Browser bei 320 px: `impressum.html`, `datenschutz.html`, `agb.html`, `widerruf.html` ohne horizontales Scrollen (Seitenbreite 320 px).

## 14.12.2026 – Tag 56: Checkliste, Schritt 3 (Kontrastmessung)
- Messung im Browser (Skript: echte Textfarbe gegen echten Hintergrund inkl. Transparenz, WCAG-Formel; normaler Text mind. 4,5:1, großer Text mind. 3:1) auf 10 Seiten: Startseite, Software, Shop, Produktseite, Warenkorb, Über uns, Konto, Bildnachweis, Datenschutz, Impressum. Seiten mit Fließtext, Menü, Formularen und Rechtstexten ohne Befund.
- Geändert: `website/css/style.css`: Unterlage der Bildkennzeichnung „KI-generiert“ (`.product__note`, `.photo figcaption`) von Deckkraft .5 auf .65. Grund: auf weißem Bildgrund nur 3,06:1, jetzt mind. 5,05:1 (berechnet).
- Kein Befund (begründet): Wort-für-Wort-Überschriften (`.word`, Zwischenstand 16 % Deckkraft, am Ende volle Deckkraft, ohne JS/bei „Bewegung reduzieren“ sofort voll); gezeichnete Mockups und der Zettel „Notiz“ (Bildmotive, `aria-hidden`); deaktivierte „−“-Schaltfläche im Warenkorb (bei WCAG ausgenommen).
- Von der Teilnehmerin bestätigt (14.12.2026): Kontrast von `admin.html` geprüft und in Ordnung (Anmeldung nötig, deshalb nicht von Claude gemessen).
- Nicht gemessen: Bildkennzeichnung auf echten Fotos pixelgenau (nur Worst Case „weißer Bildgrund“ berechnet).

## 14.12.2026 – Tag 56: Beschreibung der Produkte aus der Datenbank
- Anlass: Checkliste Bereich 2: „Name, Preis und Texte der Produkte kommen aus deiner Datenbank“. Bisher kamen nur Preis und Verfügbarkeit aus Supabase.
- Geändert: `website/js/app.js` Abschnitt 8: liest zusätzlich `beschreibung` aus der Sicht `shop_produkte` und setzt sie (nur mit `textContent`, nicht leer, höchstens 300 Zeichen) in Elemente mit `data-beschreibung`. Rückfall: der HTML-Text bleibt, wenn die Datenbank nicht antwortet oder das Produkt fehlt.
- Geändert: `website/shop.html` (6 × `.product__desc`) und `website/produkte/*.html` (5 × `.pdp__lead`) mit Attribut `data-beschreibung`.
- Name: bleibt der Schlüssel zur Datenbank (`data-produkt`); stimmt er nicht, gilt das Produkt als „derzeit nicht verfügbar“. Name und Preis auf den Seiten sind damit an die Datenbank gebunden, der Anzeigename wird nicht überschrieben (Shop-Karte „EquiBill Manage“ heißt in der Datenbank „… – Basic/Professional/Business“).
- Neu: `supabase/beschreibungen.sql` (ändert nur die Spalte `beschreibung` von 8 Produkten auf die bisherigen HTML-Texte; mehrfach ausführbar). `supabase/seed.sql`: Texte angeglichen. **Muss im SQL Editor ausgeführt werden, bevor der Stand gepusht wird**, sonst zeigt der Live-Shop die kürzeren alten Datenbank-Texte.
- Geändert: `website/datenschutz.html` (Abschnitt „Demo-Preise, Verfügbarkeit und Beschreibungen“, Widerspruchsabsatz, Stand 14.12.2026); `CLAUDE.md` Kap. 14 und 18, Stand-Zeile.
- Geprüft im Browser (127.0.0.1, wegen Zwischenspeicher): Shop (6 Karten) und Produktseite zeigen die Datenbank-Texte, Preise und Knöpfe unverändert, Konsole ohne Fehler. Nicht getestet: Ausfall der Datenbank mit Beschreibung (Rückfall nur im Code geprüft), Texte nach Ausführen der SQL-Datei.

## 14.12.2026 – CMS light, Baustein B: Banner
- Anlass: Prüfung eines „Mini-CMS“-Prompts; für EquiBill auf einen kleinen Kern verkleinert (`konzept-cms-light.md`, Bausteine A bis E). Umgesetzt ist nur Baustein B (Banner). Entscheidungen der Teilnehmerin: genau ein Banner, nicht schließbar, drei feste Farben, Kurztext mit optionalem Link.
- Neu: `datenmodell.md` Version 1.10 (Tabelle `banner`, E57–E63, Ä44–Ä49, Kap. 6.13, 22.13); `supabase/schema.sql` Teil 15 (Tabelle, Trigger, Rechte, Zugriffsregeln, Sicht `banner_aktuell`; im SQL Editor ausgeführt); `supabase/tests_cms.sql` (15A–15D, von der Teilnehmerin als bestanden gemeldet).
- Neu: Tab „Banner“ in `website/admin.html` und `website/js/app.js` Abschnitt 10e (anlegen, bearbeiten, ein-/ausschalten, löschen mit Rückfrage, Live-Vorschau, Vorab-Prüfung wie die Datenbank); `website/js/app.js` Abschnitt 8b (Streifen aus der Sicht `banner_aktuell`); `website/css/style.css` Abschnitt 30.
- Geändert: `<body data-banner>` in `index.html`, `shop.html`, `software.html` und 5 Produktseiten. `website/datenschutz.html` (Absatz zu Preisen und Hinweisstreifen, Startseite ergänzt, Stand 14.12.2026), `dokumentation/datenmodell/index.html` (Version 1.10), `CLAUDE.md` (Kap. 18, Stand).
- Datenschutz: kein neuer Datenfluss (nur Seiten, die schon Preise aus Supabase laden), keine Personendaten, nichts im Browser-Speicher.
- Geprüft: siehe datenmodell.md Kap. 21, Version 1.10. Nicht geprüft: Ausschalten, Bearbeiten, Löschen gegen die Datenbank, Software-, Shop- und übrige Produktseiten einzeln, Ablauf des Zeitraums, Ausfall der Datenbank.
- Commits: Datenbankstand `12bef53`; Rest noch offen.

## 14.12.2026 – CMS light, Baustein A: Produktfelder
- Anlass: zweiter Baustein aus `konzept-cms-light.md`. Entscheidungen der Teilnehmerin: Archivieren ohne neue Spalte (= „im Shop sichtbar“ aus), Sortierung nur für die Shop-Seite, Marken „Neu“ und „Bestseller“ auf Shop-Karte und Produktseite.
- Neu: `datenmodell.md` Version 1.11 (drei Spalten in `produkte`, E64–E68, Ä50–Ä56, Kap. 6.2, 22.14); `supabase/schema.sql` Teil 16 (Spalten `sortierung`, `ist_neu`, `ist_bestseller`, Prüfregel, Spaltenrechte, Sicht `shop_produkte` hinten erweitert, einmalige Vorbelegung der Reihenfolge; im SQL Editor ausgeführt); `supabase/tests_cms.sql` Tests 16V, 16A, 16B, 16C (von der Teilnehmerin als bestanden gemeldet; 16V bewies vor und nach Teil 16 gleiche Produkte, Preise und Bestellungen).
- Geändert: `website/admin.html` (Vorlage der Produktzeile: Reihenfolge, Marken, „im Shop sichtbar“, Anzeige „Archiviert“), `website/js/app.js` (Abschnitt 10: Felder lesen, prüfen, speichern, sichtbare zuerst und archivierte am Ende; Abschnitt 8: Karten im Shop nach Reihenfolge ordnen, Marken setzen), `website/css/style.css` (Abschnitt 31 und 31b), `dokumentation/datenmodell/index.html` (Version 1.11, 110 Spalten), `CLAUDE.md` (Kap. 14, 18, Stand).
- Datenschutz: keine Änderung nötig (keine Personendaten, kein neuer Dienst, kein Browser-Speicher).
- Nicht geprüft: Speichern im Admin gegen die Datenbank, Umsortieren und Marken mit echten Werten, 320 px, Ausfall der Datenbank. Offen: Commit.

## 14.12.2026 – CMS light, Baustein C: FAQ-Verwaltung
- Anlass: dritter Baustein aus `konzept-cms-light.md`. Entscheidungen der Teilnehmerin: Antwort als Text mit optional einem Link, die Datenschutz-FAQ bleibt fest im HTML, FAQ auf Startseite und Software-Seite.
- Neu: `datenmodell.md` Version 1.12 (Tabelle `faq_eintraege`, E69–E74, Ä57–Ä63, Kap. 6.14, 22.15); `supabase/schema.sql` Teil 17 (Tabelle, Prüfregeln, Rechte, Zugriffsregeln, Sicht `faq_sichtbar`; `service_role` auf der Sicht ausdrücklich entzogen); `supabase/seed.sql` (15 FAQ-Startdaten aus dem HTML); `supabase/tests_cms.sql` Tests 17V, 17A, 17B (E1–E17), 17C, 17D (von der Teilnehmerin als bestanden gemeldet; 17B E16 zuerst falsche Erwartung, `faq_id` ist eine Identitätsspalte, Test angepasst).
- Geändert: `website/admin.html` und `website/js/app.js` (Abschnitt 10f: Tab „FAQ“, anlegen, bearbeiten, ein- und ausblenden, löschen mit Rückfrage), `website/js/app.js` Abschnitt 8c (FAQ-Listen aus der Sicht, HTML als Rückfall), `website/index.html` und `website/software.html` (Markierungen `data-faq-seite`, `data-faq-fest`), `website/css/style.css` (Abschnitt 32), `website/datenschutz.html` (FAQ im Absatz zu Preisen und Banner), FAQ „Werden Daten von mir gespeichert?“ (Startseite zu den Seiten mit Datenbankzugriff ergänzt, damit sie zur Datenschutzerklärung passt), `dokumentation/datenmodell/index.html` (Version 1.12), `CLAUDE.md` (Kap. 14, 18, Stand).
- Datenschutz: kein neuer Datenfluss (die Seiten fragen schon Preise ab), keine Personendaten, kein Browser-Speicher; Absatz und FAQ-Text angepasst.
- Nicht geprüft: Speichern, Ein- und Ausblenden, Löschen im Admin gegen die Datenbank (kein Login), Rückfall bei ausgeblendeter Seite, 768 und 1440 px (320 px für Software-Seite und Tab „FAQ“ geprüft). Offen: Commit.

## 14.12.2026 – CMS light, Baustein D: Einstellungen
- Anlass: vierter Baustein aus `konzept-cms-light.md`. Entscheidungen der Teilnehmerin: Kontakt-E-Mail und Fuß-Zusatzzeile, **Demo-Hinweis ebenfalls änderbar** (mit Schutzplanke: nie leer, 40 bis 400 Zeichen, enthält „fiktiv“ und „Demo“, HTML bleibt Rückfall), Wirkung nur auf Seiten mit Datenbankzugriff, Chat und Chat-Adresse bleiben getrennt.
- Neu: `datenmodell.md` Version 1.13 (Tabelle `einstellungen`, E75–E80, Ä64–Ä69, Kap. 6.15, 22.16); `supabase/schema.sql` Teil 18 (drei feste Schlüssel, Prüfregel je Schlüssel, Lesen für alle, Ändern nur durch den Admin und nur `wert`, Eintragen und Löschen für niemanden); `supabase/seed.sql` (drei Startzeilen, Demo-Hinweis wortgleich zum HTML); `supabase/tests_cms.sql` Tests 18V, 18A, 18B (G1–G15), 18C (29 Fälle), 18D (von der Teilnehmerin als bestanden gemeldet).
- Geändert: `website/admin.html` und `website/js/app.js` (Abschnitt 10g: Tab „Einstellungen“ mit Vorab-Prüfung und Knopf „Ursprünglichen Text einsetzen“; Abschnitt 8d: Demo-Hinweis ersetzen, Kontakt- und Zusatzzeile im Fuß ergänzen, nur auf Seiten mit `data-banner`, HTML als Rückfall), `website/css/style.css` (Abschnitt 33), `website/datenschutz.html` (Fuß im Absatz zu Preisen, Banner und FAQ), FAQ „Werden Daten von mir gespeichert?“ (Fußzeilen ergänzt), `dokumentation/datenmodell/index.html` (Version 1.13), `CLAUDE.md` (Kap. 9, 14, 18, Stand).
- Datenschutz: kein neuer Datenfluss (nur Seiten, die schon Daten laden), keine Personendaten, kein Browser-Speicher; Absatz und FAQ-Text angepasst.
- Folge der Entscheidung: Auf Rechtsseiten, Über uns, Bildnachweis, Warenkorb, Konto und Verwaltung bleibt der Fuß aus dem HTML; dort steht dann immer der ursprüngliche Demo-Hinweis.
- Nicht geprüft: Speichern im Admin gegen die Datenbank (kein Login), die Anzeige mit echten Werten in der Datenbank (Kontaktzeile und Zusatzzeile nur mit von Hand eingesetzten Werten im Layout geprüft, Startwerte: Demo-Hinweis unverändert, nichts weiter zu sehen), 320, 768 und 1440 px. Offen: Commit.

## 14.12.2026 – Software-Seite: Reiter 01–06, Scroll-Pfeil; Chat-Hinweis gekürzt
- Geändert: `website/software.html`, `website/css/style.css`, `website/js/app.js` (Abschnitt 6e). Alle sechs Funktionen (Dashboard, Verwaltung, Erfassen, Turniere, Abrechnen, Status) stehen in **einer** Reiterleiste (`data-tabs`, vorhandene Logik 6a, WAI-ARIA); ohne JavaScript stehen sie untereinander. Reiter in einer Reihe, auf schmalen Bildschirmen wischbar. Neu: Scroll-Pfeil im Hero (`.swp-scrollhint`, nur wenn der Laptop beim Laden ausgeblendet ist, blendet beim Scrollen mit dem Laptop aus).
- Geändert: Chat-Hinweis auf allen 17 Seiten gekürzt (zwei Absätze; Kontaktformular-Infos stehen im Formular, Commit a7af861).
- Geprüft: Wechsel aller sechs Reiter, 320/390/768/1440 px ohne horizontales Scrollen (Messung in Rahmen). Nicht geprüft: Tastatur-Pfeiltasten, Wischen auf einem echten Handy.

## 15.12.2026 – Spracheingabe im Chat (develop)
- Neu: Mikrofon-Knopf mit rein lokaler Spracherkennung (`website/js/app.js` 13b, `website/css/style.css` 25b), Abschnitt `#spracheingabe` in `website/datenschutz.html` (Stand 15.12.2026), `dokumentation/spracheingabe/` (Plan, Datenschutzbewertung, Dokumentation). Chat-Funktion, Datenbank, Statistik unverändert.
- Geprüft: Oberflächenlogik simuliert im Browser (ohne echtes Audio). Nicht geprüft: echte Spracherkennung, Netzwerk-Nachweis, Android, Safari/Firefox, Screenreader. Nicht in `main`.

## 16.12.2026 – Spracheingabe: Hinweis auf Geräte-Diktierfunktion (develop)
- Geändert: `website/js/app.js` (Hinweistext bei nicht unterstützten Browsern), `website/datenschutz.html` (ein Satz, Stand 16.12.2026), Doku und Datenschutzbewertung in `dokumentation/spracheingabe/`.
- Geprüft: Hinweis simuliert im Browser ohne `SpeechRecognition`. Nicht geprüft: echtes Safari/Firefox/Handy. Nicht in `main`.

## 16.12.2026 – Admin-Dashboard aufgeräumt, Menüpunkt „Admin“ (develop, in main gemergt)
- Geändert: `website/admin.html`, `website/css/style.css` (Abschnitt 34 und 34b), `website/js/app.js` (Abschnitt 9b und 10·0). Die neun Reiter stehen in drei Gruppen (Shop: Produkte, Kunden, Bestellungen, Anfragen · Auswertung: Statistik, Chatbot · Website: Banner, FAQ, Einstellungen) hinter einem ausklappbaren Knopf „Bereich · Name“ (`<details>`, der Name wird per MutationObserver aktuell gehalten, das Menü schließt nach der Wahl, Escape schließt). Erklärtexte der Bereiche stehen hinter „Hinweis“, Abschnitte in Statistik und Chatbot sind einklappbar (Chatbot: 1 und 5 offen, Statistik: Kennzahlen und Trichter offen). Tab-Logik (Abschnitt 6a), Datenbank und Datenmodell unverändert.
- Neu: Menüpunkt „Admin“ im Kopfmenü (Desktop und Handy), nur wenn jemand angemeldet ist und `ist_admin()` „wahr“ liefert; Pfad aus dem Link „Software“ abgeleitet (stimmt auch in `produkte/`). Nur Komfort, kein Schutz. Kein neuer Datenfluss, kein Browser-Speicher, Datenschutzerklärung nicht angepasst.
- Geprüft: Aufbau, Reiterwechsel, Zuklappen und Namensanzeige im Browser mit echten Daten; 320/390 px ohne horizontales Scrollen; „Admin“ im Handy-Menü sichtbar. Nicht geprüft: Pfeiltasten und Escape von Hand, Desktop-Menü ab 1240 px, Seiten in `produkte/`, Zustand nach dem Veröffentlichen online.
- Lehre: Der Browser hielt nach der Änderung die alte `app.js` im Zwischenspeicher (Produkte erschienen kurz leer). Bei Auffälligkeiten nach einem Update zuerst Cmd+Shift+R. Der Test lief einmal mit einer temporären Mock-Datenbank (gelöscht, nicht im Repository).
- Sicherung: Commit 12f3e13 auf `develop`, Merge 36eb7a0 in `main` (mit Shop-Hero und strengeren Eingaberegeln in `konto.html`), gepusht.

## 16.12.2026 – Admin: Reiter „Übersicht“ mit Kacheln (Commit 44927a1 auf develop, Merge e6955b3 in main, gepusht)
- Neu: Reiter „Übersicht“ als erster Bereich (eigene Gruppe „Start“, beim Öffnen vorgewählt) mit sechs Kacheln: Produkte im Shop (von insgesamt), Offene Anfragen, Bestellungen (davon letzte 7 Tage), Kundenkonten (nur mit Konto), Banner (aktiv), FAQ-Einträge (sichtbar von insgesamt). Ein Klick auf eine Kachel öffnet den passenden Reiter.
- Geändert: `website/admin.html`, `website/js/app.js` (Abschnitt 10h, nur Zählen mit `count`/`head`, keine Zeilen, kein Schreiben), `website/css/style.css` (Abschnitt 35). Keine Datenbankänderung, kein neuer Dienst, kein Browser-Speicher, Datenschutzerklärung nicht angepasst.
- Nicht umgesetzt: „Produkte ohne Alt-Text“ (Alt-Texte stehen im HTML, nicht in der Datenbank) und das Änderungsprotokoll (Baustein E, braucht neue Tabelle und Freigabe).
- Geprüft: Aufbau, Kachel-Klick wechselt Reiter und Menüname, 1 Spalte bei 390 px, 3 Spalten am Desktop, kein horizontales Scrollen, Konsole ohne Fehler, Besucher sehen „Bitte anmelden“. Nicht geprüft: die echten Zahlen als angemeldeter Admin (kein Login in dieser Sitzung), 320/768 px.
- Online geprüft (16.12.2026, von der Teilnehmerin): Demo-Kasse funktioniert. Nicht geprüft: Admin-Übersicht mit echten Zahlen, Chatbot online, 320 px.
