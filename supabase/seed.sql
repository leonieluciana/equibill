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
