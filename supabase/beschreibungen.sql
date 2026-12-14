-- EquiBill – Kurzbeschreibungen der Produkte angleichen (beschreibungen.sql)
-- Stand: 14.12.2026 (Tag 56, Checkliste „Name, Preis und Texte aus der Datenbank“)
--
-- Warum: Die Website liest die Kurzbeschreibung jetzt aus der Sicht shop_produkte
--   (js/app.js, Abschnitt 8, Markierung data-beschreibung). Damit der Shop so
--   aussieht wie vorher, bekommen die Produkte in der Datenbank dieselben Texte,
--   die bisher im HTML standen.
--
-- Was es tut: ändert NUR die Spalte beschreibung von 8 Produkten (nach Name).
--   Keine Preise, keine Verfügbarkeit, keine Bestellungen, nichts wird gelöscht.
--   Darf mehrfach laufen (gleiches Ergebnis).
--
-- Ausführen: Supabase, SQL Editor, einfügen, Run. Danach prüft die Abfrage unten,
--   dass 8 Zeilen geändert wurden.

update public.produkte p
set beschreibung = n.beschreibung
from (
  values
    ('EquiBill Manage – Basic',        'Verwaltungs- und Abrechnungssoftware für Berufsreiter und Pferdebetriebe.'),
    ('EquiBill Manage – Professional', 'Verwaltungs- und Abrechnungssoftware für Berufsreiter und Pferdebetriebe.'),
    ('EquiBill Manage – Business',     'Verwaltungs- und Abrechnungssoftware für Berufsreiter und Pferdebetriebe.'),
    ('Tournament Planner',             'Digitale Vorlage für Turnierplanung und Kostenkalkulation.'),
    ('Rider Portfolio',                'Canva-Vorlage für Reiter- und Sponsorenpräsentationen.'),
    ('Horse Portfolio',                'Canva-Vorlage für Pferdeverkaufsexposés.'),
    ('Social Media Kit',               'Designvorlagen für den Social-Media-Auftritt von Reitern.'),
    ('Equestrian Business Kit',        'Digitale Vorlagen für die Betriebsorganisation.')
) as n (name, beschreibung)
where p.name = n.name
  and p.beschreibung is distinct from n.beschreibung;   -- nur ändern, was abweicht

-- Kontrolle: alle 8 Produkte mit ihrem Text
select produkt_id, name, beschreibung from public.produkte order by produkt_id;
