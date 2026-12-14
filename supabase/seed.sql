-- =====================================================================
-- EquiBill – Startdaten für Supabase (seed.sql)
-- Stand: 02.12.2026 (Tag 48) · Grundlage: datenmodell.md, Kap. 17.1 und 17.2
-- =====================================================================
--
-- WAS DIESE DATEI TUT
--   Legt die 3 Kategorien und 8 Produkte des Shops an (alle Daten
--   erfunden, Demo-Preise). KEINE Kunden, KEINE Bestellungen: Kunden
--   entstehen nur durch Test-Registrierungen.
--
-- PREISE
--   preis_cent ist der NETTO-Preis in Cent (datenmodell.md, E2).
--   Brutto mit 19 % ergibt die Preise der Website, z. B.
--   2437 × 1,19 = 2900,03 → 29,00 € (Tournament Planner).
--
-- WIEDERHOLBAR
--   Angelegt wird nur, was noch fehlt (Kategorie nach slug, Produkt nach
--   Name). Was der Admin später ändert (z. B. ein neuer Preis), wird beim
--   nächsten Lauf NICHT überschrieben. Kein delete, kein update.
--
-- ⚠ NUR BEIM EINRICHTEN AUSFÜHREN
--   Produkte werden am Namen erkannt. Hat der Admin ein Produkt
--   umbenannt, würde ein neuer Lauf es unter dem alten Namen noch einmal
--   anlegen (doppelt im Shop). Deshalb nur in einem neuen Projekt
--   ausführen, nicht nach Änderungen durch den Admin.
--
-- AUSFÜHREN
--   Erst schema.sql, dann diese Datei: SQL Editor > New query > Run.
--   Erwartet: „Success. No rows returned“.
-- =====================================================================

begin;

-- 1. Kategorien (Kap. 17.1) --------------------------------------------
insert into public.kategorien (name, beschreibung, kategoriebild, slug, sortierreihenfolge, sichtbar)
values
  ('Software',           'EquiBill Manage in drei Tarifen.',
   'assets/images/fotos/kategorie-software-ki-smartphone.webp',      'software', 1, true),
  ('Business Tools',     'Digitale Vorlagen für Organisation und Kalkulation.',
   'assets/images/fotos/kategorie-tools-ki-sattelkammer.webp',       'tools',    2, true),
  ('Marketing & Design', 'Designvorlagen für Auftritt und Verkauf.',
   'assets/images/fotos/kategorie-design-ki-reiterin-pferd.webp',    'design',   3, true)
on conflict (slug) do nothing;   -- schon vorhanden: nichts tun

-- 2. Produkte (Kap. 17.2) ----------------------------------------------
-- Die Kategorie wird über ihren slug gesucht, weil die Nummer
-- (kategorie_id) die Datenbank selbst vergibt.
insert into public.produkte
  (name, beschreibung, preis_cent, kategorie_id, produktart,
   abrechnungsart, abrechnungsintervall, verfuegbar, produktbild)
select
  p.name, p.beschreibung, p.preis_cent, k.kategorie_id, p.produktart,
  p.abrechnungsart, p.abrechnungsintervall, true, p.produktbild
from (
  values
    -- name                             beschreibung                                 netto  slug        art         abrechnung      intervall  bild
    ('EquiBill Manage – Basic',        'Verwaltungs- und Abrechnungssoftware für Berufsreiter und Pferdebetriebe.', 1597, 'software', 'software', 'subscription', 'monthly', 'assets/images/fotos/manage-laptop-ki-flatlay.webp'),
    ('EquiBill Manage – Professional', 'Verwaltungs- und Abrechnungssoftware für Berufsreiter und Pferdebetriebe.', 3277, 'software', 'software', 'subscription', 'monthly', 'assets/images/fotos/manage-laptop-ki-flatlay.webp'),
    ('EquiBill Manage – Business',     'Verwaltungs- und Abrechnungssoftware für Berufsreiter und Pferdebetriebe.', 6639, 'software', 'software', 'subscription', 'monthly', 'assets/images/fotos/manage-laptop-ki-flatlay.webp'),
    ('Tournament Planner',             'Digitale Vorlage für Turnierplanung und Kostenkalkulation.', 2437, 'tools',    'download', 'one_time',     null,      'assets/images/fotos/tournament-planner-ki-flatlay.webp'),
    ('Rider Portfolio',                'Canva-Vorlage für Reiter- und Sponsorenpräsentationen.', 4118, 'design',   'download', 'one_time',     null,      'assets/images/fotos/rider-portfolio-ki-flatlay.webp'),
    ('Horse Portfolio',                'Canva-Vorlage für Pferdeverkaufsexposés.', 3277, 'design',   'download', 'one_time',     null,      'assets/images/fotos/horse-portfolio-ki-flatlay.webp'),
    ('Social Media Kit',               'Designvorlagen für den Social-Media-Auftritt von Reitern.', 3277, 'design',   'download', 'one_time',     null,      'assets/images/fotos/social-media-kit-ki-flatlay.webp'),
    ('Equestrian Business Kit',        'Digitale Vorlagen für die Betriebsorganisation.', 8319, 'tools',    'download', 'one_time',     null,      'assets/images/fotos/business-kit-ki-flatlay.webp')
) as p (name, beschreibung, preis_cent, slug, produktart, abrechnungsart, abrechnungsintervall, produktbild)
join public.kategorien k on k.slug = p.slug
where not exists (                -- schon vorhanden: nicht noch einmal anlegen
  select 1 from public.produkte vorhanden where vorhanden.name = p.name
);

commit;


-- =====================================================================
-- FAQ-STARTDATEN (datenmodell.md Version 1.12, E74, schema.sql Teil 17)
-- =====================================================================
-- 15 Fragen aus dem HTML (5 Startseite, 10 Software-Seite), Wortlaut
-- unverändert; Inline-Links stehen jetzt im Link unter der Antwort. Die FAQ
-- „Werden Daten von mir gespeichert?“ bleibt fest im HTML (E73) und ist
-- nicht dabei. Nur ERSTELLEN: schon vorhandene Paare aus Seite und Frage
-- werden nicht noch einmal angelegt, nichts wird gelöscht oder überschrieben.
-- Voraussetzung: schema.sql Teil 17 wurde ausgeführt. Läuft EINMAL; hat der
-- Admin eine Frage umformuliert, würde ein zweiter Lauf sie neu anlegen.

begin;

insert into public.faq_eintraege (seite, frage, antwort, link_text, link_ziel, sortierung, sichtbar)
select v.seite, v.frage, v.antwort, v.link_text, v.link_ziel, v.sortierung, true
from (values
  ('startseite', 'Was ist EquiBill Manage?', 'Eine Verwaltungs- und Abrechnungssoftware für Berufsreiter, Bereiter, Trainer und Pferdebetriebe: Pferde, Kunden und Kosten erfassen, Rechnungen als PDF erstellen, offene Posten im Blick behalten.', null, null, 10),
  ('startseite', 'Was kostet EquiBill Manage?', 'Geplant sind drei Tarife: Basic 19 €/Monat, Professional 39 €/Monat und Business 79 €/Monat (Demo-Preise). Der Vergleich steht auf der Software-Seite.', 'Zum Tarifvergleich', 'software.html#tarife', 20),
  ('startseite', 'Kann ich EquiBill Manage schon nutzen?', 'Nein. EquiBill Manage ist in dieser Demo ein Konzept. Abbildungen und die Beispielrechnung sind Mockups mit fiktiven Werten.', null, null, 30),
  ('startseite', 'Brauche ich Manage, um Vorlagen aus dem Shop zu nutzen?', 'Nein. Die Vorlagen im Shop sind einzeln erhältlich. Rider Portfolio, Horse Portfolio und Social Media Kit sind für Canva gedacht; EquiBill steht in keiner Verbindung zu Canva.', null, null, 40),
  ('startseite', 'Kann ich die Produkte tatsächlich kaufen?', 'Nein. EquiBill ist ein fiktives Unternehmen. Der Warenkorb ist eine Demonstration; es gibt keine echte Bestellung und keine Zahlung.', null, null, 50),
  ('software', 'Was genau ist EquiBill Manage?', 'Eine Verwaltungs- und Abrechnungssoftware für den Pferdesport: Pferde, Besitzer und Kunden verwalten, Leistungen und Kosten erfassen, Monatsrechnungen als PDF erstellen und offene Posten im Blick behalten.', null, null, 10),
  ('software', 'Brauche ich Vorkenntnisse in Buchhaltung?', 'Das Konzept setzt auf Begriffe aus dem Stallalltag: Pferd, Besitzer, Beritt, Turnier. Buchhaltungswissen soll nicht nötig sein. Steuerliche Fragen ersetzt EquiBill nicht.', null, null, 20),
  ('software', 'Wie verwalte ich Pferde, Besitzer und individuelle Preise?', 'Jedes Pferd bekommt ein Profil mit Besitzer und Vereinbarung, zum Beispiel Beritt pro Monat und Training pro Einheit. Diese Preise werden beim Erfassen automatisch vorgeschlagen und bleiben änderbar.', null, null, 30),
  ('software', 'Wie funktioniert die Monatsabrechnung?', 'Alle Einträge eines Monats werden pro Besitzer zu einer Rechnung zusammengefasst. Du prüfst sie, gibst sie frei und erhältst ein PDF. In der interaktiven Demo kannst du das Prinzip ausprobieren.', 'Zur interaktiven Demo', 'software.html#demo', 40),
  ('software', 'Kann ich Turnierkosten an Besitzer weiterberechnen?', 'Ja, das ist im Tarif Professional und Business geplant: Nenngelder, Transport und Boxenmiete werden pro Start erfasst und beim Monatsabschluss dem Besitzer zugeordnet.', null, null, 50),
  ('software', 'Welcher Tarif passt zu mir, und kann ich wechseln?', 'Grob: Basic für einen kleinen Bestand bis 5 Pferde, Professional für mehrere Kunden und Turniere, Business für Betriebe mit Team. Die Bedingungen für einen Tarifwechsel sind noch nicht festgelegt.', null, null, 60),
  ('software', 'Gibt es eine Testphase?', 'Das ist noch nicht entschieden. In dieser Demo kannst du die interaktive Demo ausprobieren.', 'Zur interaktiven Demo', 'software.html#demo', 70),
  ('software', 'Auf welchen Geräten läuft EquiBill Manage?', 'Geplant ist eine webbasierte Software für den Browser auf Computer und Tablet.', null, null, 80),
  ('software', 'Wie ist der aktuelle Entwicklungsstand?', 'EquiBill ist ein fiktives Unternehmen aus einem Weiterbildungsprojekt. EquiBill Manage ist ein Konzept: Die Abbildungen sind Mockups, die interaktive Demo läuft nur in deinem Browser und speichert nichts. Preise sind Demo-Preise; es gibt keine Bestellung, keine Registrierung und keine Zahlung.', null, null, 90),
  ('software', 'Gibt es neben der Software noch etwas?', 'Ja, ergänzend gibt es digitale Vorlagen für Turnierplanung, Auftritt und Büro, einzeln erhältlich im Shop.', 'Zum Shop', 'shop.html', 100)
) as v(seite, frage, antwort, link_text, link_ziel, sortierung)
where not exists (
  select 1 from public.faq_eintraege f where f.seite = v.seite and f.frage = v.frage
);

commit;


-- =====================================================================
-- EINSTELLUNGEN-STARTDATEN (datenmodell.md Version 1.13, E80, schema.sql Teil 18)
-- =====================================================================
-- Die drei festen Zeilen. demo_hinweis = der bisherige Text aus dem HTML
-- (auf allen Seiten gleich); kontakt_email und fuss_zusatz starten leer
-- (= nichts wird angezeigt). Nur ERSTELLEN: ist eine Zeile schon da, passiert
-- nichts (kein Überschreiben eines vom Admin geänderten Werts).
-- Voraussetzung: schema.sql Teil 18 wurde ausgeführt.

begin;

insert into public.einstellungen (schluessel, wert) values
  ('demo_hinweis', 'EquiBill ist ein fiktives Unternehmen aus einem Weiterbildungsprojekt. Alle Preise sind Demo-Preise, es gibt keine echte Bestellung und keine Zahlung. Software und Vorlagen sind Konzepte, Interface-Abbildungen sind Mockups mit fiktiven Daten.'),
  ('kontakt_email', ''),
  ('fuss_zusatz', '')
on conflict (schluessel) do nothing;

commit;
