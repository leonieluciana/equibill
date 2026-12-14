-- =====================================================================
-- EquiBill – Datenbankschema für Supabase (schema.sql)
-- Stand: 10.12.2026 (Teil 13: Kosten-Dashboard Chat) · Grundlage: datenmodell.md, Version 1.8
-- =====================================================================
--
-- WAS DIESE DATEI TUT
--   1. Tabellen anlegen: kategorien, produkte, kunden, bestellungen,
--      bestellpositionen (mit Schlüsseln, Prüfregeln und Löschregeln aus
--      datenmodell.md, Kap. 6 und E15)
--   2. Admin-Prüfung: Funktion ist_admin()
--   3. Trigger: legt beim Registrieren automatisch die Zeile in kunden an
--   4. Schloss 1 – Rechte (grant): welche Rolle welche Tabelle lesen oder
--      ändern darf
--   5. Schloss 2 – Zugriffsregeln (Row Level Security): welche Zeilen
--      jemand sieht oder ändert
--   6. Sicht shop_produkte: rechnet aus dem Nettopreis Steuer und
--      Bruttopreis für die Anzeige (datenmodell.md, E20, Kap. 22.7)
--   7. Bestellen als Gast und mit Konto: Funktion bestellung_anlegen,
--      Bestellnummern, Längengrenzen, Mengenbremse (datenmodell.md,
--      E21–E25, Kap. 22.9)
--   8. Statistik: Tabelle ereignisse, Rechte, Zugriffsregeln, Funktion
--      statistik_auswerten, täglicher Löschauftrag nach 30 Tagen
--      (datenmodell.md, E26–E33, Kap. 6.10 und 22.10)
--   9. Bonus „Kasse begonnen“: siebtes Ereignis begin_checkout, Prüfregeln
--      erweitert, Auswertung mit K12/K13 (datenmodell.md v1.4, E34)
--  10. Kennzahl „Ansicht → Warenkorb“ je Sitzung statt je Klick, nie über
--      100 % (datenmodell.md v1.5, E35); nur die Auswertung wird ersetzt
--  11. Chatbot: Tabelle chat_protokoll, Rechte nur für die Funktion chat,
--      täglicher Löschauftrag nach 30 Tagen (datenmodell.md v1.6, E36–E44)
--  12. Chat-Kennzahlen für die Verwaltung: Funktion chat_auswerten
--      (datenmodell.md v1.7, E45–E46)
--  13. Kosten-Dashboard Chat: sechs neue Spalten in chat_protokoll und
--      erweiterte Funktion chat_auswerten (datenmodell.md v1.8, E47–E50)
--
-- WIEDERHOLBAR
--   Die Datei darf mehrfach laufen.
--   Grenze: Gibt es eine Tabelle schon, wird sie übersprungen, auch wenn
--   sich ihre Definition hier geändert hat (dafür später ein eigener,
--   geprüfter alter-table-Befehl). Rechte werden bei jedem Lauf neu
--   gesetzt; von Hand im Dashboard vergebene Rechte entfallen (gewollt). Vorhandene Tabellen und Daten bleiben
--   erhalten (create table if not exists). Ersetzt werden nur Funktionen,
--   der Trigger, Rechte und Zugriffsregeln. Supabase warnt deshalb vor
--   einer „destructive operation“ (drop trigger / drop policy if exists):
--   Das ist hier in Ordnung, es werden keine Daten gelöscht.
--   Diese Datei enthält KEIN drop table, KEIN delete und KEIN truncate.
--   Ausnahmen (Teil 8.6 und Teil 11.5): Sie RICHTEN je einen täglichen
--   Auftrag EIN, der Statistik-Ereignisse (E30) bzw. Chat-Protokolle (E40)
--   älter als 30 Tage löscht. Beim Ausführen dieser Datei selbst wird
--   nichts gelöscht.
--
-- AUSFÜHREN
--   Supabase > SQL Editor > New query > Inhalt einfügen > Run.
--   Erwartet: „Success. No rows returned“. Danach seed.sql.
--
-- ROLLEN
--   anon           = Besucher, nicht angemeldet
--   authenticated  = angemeldet (Kunde oder Admin)
--   Admin          = angemeldet und kunden.rolle = 'admin'
--                    (vergeben NUR im SQL Editor, nie über die Website)
--
-- Alles läuft in einem Durchgang (Transaktion): Bricht ein Befehl ab,
-- bleibt die Datenbank, wie sie vorher war.
-- =====================================================================

begin;


-- =====================================================================
-- 1. TABELLEN
-- =====================================================================

-- 1.1 kategorien: Gliederung des Sortiments (datenmodell.md, Kap. 6.1)
create table if not exists public.kategorien (
  kategorie_id        integer generated always as identity primary key,
  name                text        not null check (btrim(name) <> ''),
  beschreibung        text,
  kategoriebild       text,
  slug                text        not null unique
                                  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sortierreihenfolge  integer     not null default 0 check (sortierreihenfolge >= 0),
  sichtbar            boolean     not null default false,
  erstellt_am         timestamptz not null default now()
);

-- 1.2 produkte: Angebot des Shops, Preis NETTO in Cent (Kap. 6.2, E2)
create table if not exists public.produkte (
  produkt_id            integer generated always as identity primary key,
  name                  text        not null check (btrim(name) <> ''),
  beschreibung          text,
  preis_cent            integer     not null check (preis_cent >= 0),
  waehrung              text        not null default 'EUR' check (waehrung = 'EUR'),
  kategorie_id          integer     not null
                                    references public.kategorien (kategorie_id)
                                    on delete restrict on update restrict,
  produktart            text        not null check (produktart in ('download', 'software')),
  abrechnungsart        text        not null check (abrechnungsart in ('one_time', 'subscription')),
  abrechnungsintervall  text        check (abrechnungsintervall in ('monthly', 'yearly')),
  verfuegbar            boolean     not null default false,
  produktbild           text,
  erstellt_am           timestamptz not null default now(),
  -- Einmalzahlung: kein Intervall; Abo: Intervall Pflicht
  constraint produkte_intervall_passt check (
    (abrechnungsart = 'one_time'     and abrechnungsintervall is null) or
    (abrechnungsart = 'subscription' and abrechnungsintervall is not null)
  )
);

-- 1.3 kunden: aktuelle Kundendaten, KEINE Passwörter (Kap. 6.3, E16–E19)
--     konto_id verbindet mit dem Login-Konto von Supabase (auth.users).
create table if not exists public.kunden (
  kunden_id     integer generated always as identity primary key,
  vorname       text check (vorname  is null or (btrim(vorname)  <> '' and char_length(vorname)  <= 100)),
  nachname      text check (nachname is null or (btrim(nachname) <> '' and char_length(nachname) <= 100)),
  email         text        not null check (email like '_%@_%'),
  -- Längengrenzen: Kunden ändern diese Felder selbst (Schutz vor Missbrauch)
  firma         text        check (char_length(firma)        <= 100),
  strasse       text        check (char_length(strasse)      <= 100),
  hausnummer    text        check (char_length(hausnummer)   <= 10),
  postleitzahl  text        check (char_length(postleitzahl) <= 10),
  ort           text        check (char_length(ort)          <= 100),
  land          text        check (land ~ '^[A-Z]{2}$'),
  erstellt_am   timestamptz not null default now(),
  kundentyp     text        not null default 'private' check (kundentyp in ('private', 'business')),
  -- Login-Konto: optional (Gast), höchstens ein Kunde je Konto,
  -- beim Löschen des Kontos wird nur die Verbindung geleert (E19)
  konto_id      uuid        unique
                            references auth.users (id)
                            on delete set null,
  rolle         text        not null default 'customer' check (rolle in ('customer', 'admin')),
  -- Geschäftskunden brauchen eine Firma
  constraint kunden_firma_bei_business check (
    kundentyp = 'private' or (firma is not null and btrim(firma) <> '')
  )
);

-- 1.4 bestellungen: ein Einkauf mit Rechnungsanschrift zum Kaufzeitpunkt
--     (Kap. 6.4). Heute legt niemand über die Website Bestellungen an.
create table if not exists public.bestellungen (
  bestell_id             integer generated always as identity primary key,
  bestellnummer          text        not null unique check (btrim(bestellnummer) <> ''),
  kunden_id              integer     not null
                                     references public.kunden (kunden_id)
                                     on delete restrict on update restrict,
  bestelldatum           timestamptz not null default now(),
  bestellstatus          text        not null default 'created'
                                     check (bestellstatus in ('created', 'processing', 'completed', 'cancelled')),
  nettobetrag_cent       integer     not null check (nettobetrag_cent  >= 0),
  steuerbetrag_cent      integer     not null check (steuerbetrag_cent >= 0),
  bruttobetrag_cent      integer     not null check (bruttobetrag_cent >= 0),
  waehrung               text        not null default 'EUR' check (waehrung = 'EUR'),
  rechnung_vorname       text        not null check (btrim(rechnung_vorname)      <> ''),
  rechnung_nachname      text        not null check (btrim(rechnung_nachname)     <> ''),
  rechnung_firma         text,
  rechnung_strasse       text        not null check (btrim(rechnung_strasse)      <> ''),
  rechnung_hausnummer    text        not null check (btrim(rechnung_hausnummer)   <> ''),
  rechnung_postleitzahl  text        not null check (btrim(rechnung_postleitzahl) <> ''),
  rechnung_ort           text        not null check (btrim(rechnung_ort)          <> ''),
  rechnung_land          text        not null check (rechnung_land ~ '^[A-Z]{2}$'),
  constraint bestellungen_summe_passt check (
    bruttobetrag_cent = nettobetrag_cent + steuerbetrag_cent
  )
);

-- 1.5 bestellpositionen: Produkte einer Bestellung mit Preisen zum
--     Kaufzeitpunkt (Kap. 6.5). produktversion_id und abonnement_id
--     bleiben vorerst leer und OHNE Fremdschlüssel, weil die Tabellen
--     produktversionen und abonnements noch nicht existieren (E15).
create table if not exists public.bestellpositionen (
  positions_id                       integer generated always as identity primary key,
  bestell_id                         integer       not null
                                                   references public.bestellungen (bestell_id)
                                                   on delete restrict on update restrict,
  produkt_id                         integer       not null
                                                   references public.produkte (produkt_id)
                                                   on delete restrict on update restrict,
  produktversion_id                  integer,
  abonnement_id                      integer,
  historischer_produktname           text          not null check (btrim(historischer_produktname) <> ''),
  menge                              integer       not null check (menge >= 1),
  netto_einzelpreis_cent             integer       not null check (netto_einzelpreis_cent >= 0),
  brutto_einzelpreis_cent            integer       not null,
  mehrwertsteuersatz                 numeric(5, 2) not null check (mehrwertsteuersatz between 0 and 100),
  steuerbetrag_cent                  integer       not null,
  gesamtpreis_cent                   integer       not null,
  historische_abrechnungsart         text          not null
                                                   check (historische_abrechnungsart in ('one_time', 'subscription')),
  historisches_abrechnungsintervall  text          check (historisches_abrechnungsintervall in ('monthly', 'yearly')),
  -- Rechenregeln aus Kap. 15 (kaufmännisch gerundet)
  constraint bestellpositionen_brutto_passt check (
    brutto_einzelpreis_cent = round(netto_einzelpreis_cent * (100 + mehrwertsteuersatz) / 100)
  ),
  constraint bestellpositionen_steuer_passt check (
    steuerbetrag_cent = round(menge * netto_einzelpreis_cent * mehrwertsteuersatz / 100)
  ),
  constraint bestellpositionen_gesamt_passt check (
    gesamtpreis_cent = menge * netto_einzelpreis_cent + steuerbetrag_cent
  ),
  constraint bestellpositionen_intervall_passt check (
    (historische_abrechnungsart = 'one_time'     and historisches_abrechnungsintervall is null) or
    (historische_abrechnungsart = 'subscription' and historisches_abrechnungsintervall is not null)
  ),
  constraint bestellpositionen_abo_nur_bei_subscription check (
    abonnement_id is null or historische_abrechnungsart = 'subscription'
  ),
  -- technische Hilfsregel für einen späteren Fremdschlüssel aus abonnements
  constraint bestellpositionen_position_produkt_eindeutig unique (positions_id, produkt_id)
);

-- Verzeichnisse (Indizes) auf Fremdschlüsseln: Die Datenbank findet
-- zugehörige Zeilen schneller (Empfehlung von Supabase).
create index if not exists produkte_kategorie_id_idx           on public.produkte (kategorie_id);
create index if not exists bestellungen_kunden_id_idx          on public.bestellungen (kunden_id);
create index if not exists bestellpositionen_bestell_id_idx    on public.bestellpositionen (bestell_id);
create index if not exists bestellpositionen_produkt_id_idx    on public.bestellpositionen (produkt_id);


-- =====================================================================
-- 2. ADMIN-PRÜFUNG
-- =====================================================================
-- Gibt „wahr“ zurück, wenn die angemeldete Person in kunden die Rolle
-- admin hat. auth.uid() ist die UUID aus dem Zugangsschein.
-- security definer: läuft mit den Rechten der Datenbank, damit die
-- Zugriffsregel auf kunden sich nicht selbst aufruft.
-- set search_path = '': feste Suchreihenfolge, niemand kann die Funktion
-- mit eigenen gleichnamigen Tabellen umlenken.
create or replace function public.ist_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.kunden
    where konto_id = (select auth.uid())
      and rolle = 'admin'
  );
$$;

-- Nur Angemeldete dürfen die Prüfung aufrufen (Besucher brauchen sie nicht).
revoke all     on function public.ist_admin() from public, anon;
grant  execute on function public.ist_admin() to authenticated;


-- =====================================================================
-- 3. TRIGGER BEIM REGISTRIEREN (datenmodell.md, Kap. 22.5)
-- =====================================================================
-- Nach jeder neuen Registrierung (neue Zeile in auth.users) wird die
-- passende Zeile in kunden angelegt.
--   - Vor- und Nachname kommen aus den Registrierungsangaben
--     (Schlüssel „vorname“ und „nachname“). Leerraum am Rand (Leerzeichen,
--     Tabulatoren, Zeilenumbrüche) wird entfernt, reiner Leerraum gilt als
--     leer, höchstens 100 Zeichen.
--   - Fehlt ein Name, bleibt das Feld leer (NULL): lieber ein leeres Feld
--     als eine gescheiterte Registrierung (E18).
--   - Die Rolle ist IMMER customer, egal was mitgeschickt wird (E17).
--   - Ohne E-Mail-Adresse (z. B. anonyme Anmeldung, im Projekt nicht
--     eingeschaltet) wird keine Zeile angelegt, damit die Registrierung
--     nicht an der Pflicht-E-Mail scheitert.
create or replace function public.kunde_bei_registrierung_anlegen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- regexp_replace: entfernt jeden Leerraum (\s) am Anfang und am Ende
  v_vorname  text := left(nullif(regexp_replace(coalesce(new.raw_user_meta_data ->> 'vorname',  ''), '^\s+|\s+$', '', 'g'), ''), 100);
  v_nachname text := left(nullif(regexp_replace(coalesce(new.raw_user_meta_data ->> 'nachname', ''), '^\s+|\s+$', '', 'g'), ''), 100);
begin
  if new.email is not null then
    insert into public.kunden (konto_id, email, vorname, nachname)
    values (new.id, new.email, v_vorname, v_nachname)
    on conflict (konto_id) do nothing;
  end if;
  return new;
end;
$$;

-- Die Funktion darf niemand direkt aufrufen, nur der Trigger.
revoke all on function public.kunde_bei_registrierung_anlegen() from public, anon, authenticated;

-- Trigger ersetzen (wiederholbar). Löscht keine Daten.
drop trigger if exists bei_registrierung_kunde_anlegen on auth.users;
create trigger bei_registrierung_kunde_anlegen
  after insert on auth.users
  for each row
  execute function public.kunde_bei_registrierung_anlegen();


-- =====================================================================
-- 4. SCHLOSS 1 – RECHTE (grant)
-- =====================================================================
-- Erst alle Rechte für Besucher und Angemeldete entziehen, dann genau
-- die vergeben, die die Rollen-Matrix (Kap. 22.3) erlaubt. So bleibt
-- kein altes Recht versehentlich stehen. Löscht keine Daten.
revoke all on table
  public.kategorien,
  public.produkte,
  public.kunden,
  public.bestellungen,
  public.bestellpositionen
from anon, authenticated;

-- Besucher und Angemeldete: Kategorien und Produkte lesen
-- (WELCHE Zeilen, regeln die Zugriffsregeln unten)
grant select on public.kategorien, public.produkte to anon, authenticated;

-- Angemeldete: Produkte anlegen und ändern – aber NUR, wenn die
-- Zugriffsregel unten bestätigt, dass es der Admin ist. Kein Löschen.
-- produkt_id und erstellt_am vergibt die Datenbank selbst.
grant insert (name, beschreibung, preis_cent, waehrung, kategorie_id, produktart,
              abrechnungsart, abrechnungsintervall, verfuegbar, produktbild)
  on public.produkte to authenticated;
grant update (name, beschreibung, preis_cent, waehrung, kategorie_id, produktart,
              abrechnungsart, abrechnungsintervall, verfuegbar, produktbild)
  on public.produkte to authenticated;

-- Angemeldete: Kundendaten lesen (welche Zeile: Regel unten) und NUR
-- diese Spalten ändern. rolle, konto_id, email, kunden_id und erstellt_am
-- sind bewusst NICHT dabei: Niemand kann sich so zum Admin machen.
grant select on public.kunden to authenticated;
grant update (vorname, nachname, firma, kundentyp, strasse, hausnummer,
              postleitzahl, ort, land)
  on public.kunden to authenticated;

-- Angemeldete: Bestellungen und Positionen nur lesen (welche: Regel unten)
grant select on public.bestellungen, public.bestellpositionen to authenticated;

-- Besucher (anon) bekommen auf kunden, bestellungen und
-- bestellpositionen KEIN Recht: Anfragen enden mit „permission denied“.


-- =====================================================================
-- 5. SCHLOSS 2 – ZUGRIFFSREGELN (Row Level Security)
-- =====================================================================
-- RLS an: Ohne passende Regel sieht niemand eine Zeile.
alter table public.kategorien        enable row level security;
alter table public.produkte          enable row level security;
alter table public.kunden            enable row level security;
alter table public.bestellungen      enable row level security;
alter table public.bestellpositionen enable row level security;

-- Regeln werden ersetzt (wiederholbar): erst entfernen, dann neu anlegen.

-- 5.1 kategorien -------------------------------------------------------
drop policy if exists "Sichtbare Kategorien lesen"      on public.kategorien;
drop policy if exists "Admin liest alle Kategorien"     on public.kategorien;

create policy "Sichtbare Kategorien lesen"
  on public.kategorien for select
  to anon, authenticated
  using (sichtbar = true);

create policy "Admin liest alle Kategorien"
  on public.kategorien for select
  to authenticated
  using ((select public.ist_admin()));

-- 5.2 produkte ---------------------------------------------------------
drop policy if exists "Verfügbare Produkte lesen"       on public.produkte;
drop policy if exists "Admin liest alle Produkte"       on public.produkte;
drop policy if exists "Admin legt Produkte an"          on public.produkte;
drop policy if exists "Admin ändert Produkte"           on public.produkte;

create policy "Verfügbare Produkte lesen"
  on public.produkte for select
  to anon, authenticated
  using (verfuegbar = true);

create policy "Admin liest alle Produkte"
  on public.produkte for select
  to authenticated
  using ((select public.ist_admin()));

create policy "Admin legt Produkte an"
  on public.produkte for insert
  to authenticated
  with check ((select public.ist_admin()));

create policy "Admin ändert Produkte"
  on public.produkte for update
  to authenticated
  using ((select public.ist_admin()))
  with check ((select public.ist_admin()));

-- Keine Regel für delete: Produkte löscht niemand (Kap. 16).

-- 5.3 kunden -----------------------------------------------------------
drop policy if exists "Eigenes Kundenprofil lesen"      on public.kunden;
drop policy if exists "Admin liest alle Kunden"         on public.kunden;
drop policy if exists "Eigenes Kundenprofil ändern"     on public.kunden;

create policy "Eigenes Kundenprofil lesen"
  on public.kunden for select
  to authenticated
  using (konto_id = (select auth.uid()));

create policy "Admin liest alle Kunden"
  on public.kunden for select
  to authenticated
  using ((select public.ist_admin()));

-- using: welche Zeile darf geändert werden (die eigene)
-- with check: wie muss sie danach aussehen (immer noch die eigene)
create policy "Eigenes Kundenprofil ändern"
  on public.kunden for update
  to authenticated
  using      (konto_id = (select auth.uid()))
  with check (konto_id = (select auth.uid()));

-- Keine Regeln für insert und delete: Kunden legt nur der Trigger an,
-- löschen tut sie niemand über die Website.

-- 5.4 bestellungen -----------------------------------------------------
drop policy if exists "Eigene Bestellungen lesen"       on public.bestellungen;
drop policy if exists "Admin liest alle Bestellungen"   on public.bestellungen;

create policy "Eigene Bestellungen lesen"
  on public.bestellungen for select
  to authenticated
  using (
    exists (
      select 1
      from public.kunden k
      where k.kunden_id = bestellungen.kunden_id
        and k.konto_id  = (select auth.uid())
    )
  );

create policy "Admin liest alle Bestellungen"
  on public.bestellungen for select
  to authenticated
  using ((select public.ist_admin()));

-- 5.5 bestellpositionen ------------------------------------------------
drop policy if exists "Positionen eigener Bestellungen lesen" on public.bestellpositionen;
drop policy if exists "Admin liest alle Positionen"           on public.bestellpositionen;

create policy "Positionen eigener Bestellungen lesen"
  on public.bestellpositionen for select
  to authenticated
  using (
    exists (
      select 1
      from public.bestellungen b
      join public.kunden k on k.kunden_id = b.kunden_id
      where b.bestell_id = bestellpositionen.bestell_id
        and k.konto_id   = (select auth.uid())
    )
  );

create policy "Admin liest alle Positionen"
  on public.bestellpositionen for select
  to authenticated
  using ((select public.ist_admin()));

-- Keine Regeln für insert, update und delete auf bestellungen und
-- bestellpositionen: Bestellungen anlegen kommt erst mit dem Bonus
-- „Bestellen als Gast“ (eigene Regeln und Missbrauchsschutz).


-- =====================================================================
-- 6. SICHT shop_produkte – Preise für die Anzeige (E20, Kap. 22.7)
-- =====================================================================
-- Eine Sicht (View) ist eine gespeicherte Abfrage: Sie speichert keine
-- eigenen Daten, sondern rechnet bei jeder Anfrage frisch aus produkte.
-- Gespeichert bleibt nur der Nettopreis; Steuer und Brutto rechnet die
-- Datenbank hier an EINER Stelle aus. Die Website zeigt nur an.
--
-- security_invoker = true: Die Sicht läuft mit den Rechten der Person,
-- die fragt. Ohne diese Einstellung liefe sie mit den Rechten ihres
-- Besitzers (postgres) und würde die Zugriffsregeln umgehen – dann sähe
-- ein Besucher auch nicht verfügbare Produkte.
--
-- create or replace view: wiederholbar. Spalten dürfen später nur hinten
-- ergänzt werden (Umbenennen oder Entfernen braucht einen eigenen Befehl).
create or replace view public.shop_produkte
with (security_invoker = true)
as
select
  p.produkt_id,
  p.name,
  p.beschreibung,
  k.slug                                                      as kategorie_slug,
  p.produktart,
  p.abrechnungsart,
  p.abrechnungsintervall,
  p.preis_cent                                                as netto_cent,
  19.00::numeric(5, 2)                                        as mwst_satz,   -- Steuersatz Deutschland (O4, O5 offen)
  round(p.preis_cent * (100 + 19.00) / 100)::integer          as brutto_cent, -- kaufmännisch gerundet (Kap. 15)
  (round(p.preis_cent * (100 + 19.00) / 100) - p.preis_cent)::integer as steuer_cent,
  p.verfuegbar
from public.produkte p
join public.kategorien k on k.kategorie_id = p.kategorie_id;

-- Rechte: erst entziehen, dann nur Lesen erlauben.
-- WELCHE Zeilen, entscheiden die Zugriffsregeln von produkte und kategorien.
revoke all    on public.shop_produkte from anon, authenticated;
grant  select on public.shop_produkte to   anon, authenticated;


-- =====================================================================
-- 7. BESTELLEN ALS GAST UND MIT KONTO (datenmodell.md E21–E25, Kap. 22.9)
-- =====================================================================
-- Grundidee: Niemand bekommt Schreibrechte auf kunden, bestellungen oder
-- bestellpositionen. Bestellt wird nur über die Funktion
-- bestellung_anlegen – wie an einem Schalter, an dem jemand jede Angabe
-- prüft. Der Browser schickt nur Produktnamen, Mengen und die
-- Rechnungsangaben. Preise, Steuer und Summen holt bzw. rechnet die
-- Funktion selbst. Ein manipulierter Preis aus dem Browser kann also gar
-- nicht ankommen.

-- 7.1 Neue Längengrenzen für bestehende Tabellen (Ä7, Ä8)
-- create table if not exists überspringt vorhandene Tabellen, deshalb
-- werden die Prüfregeln hier einzeln ergänzt – nur, wenn es sie noch
-- nicht gibt (wiederholbar). Verstößt eine vorhandene Zeile dagegen,
-- bricht der ganze Lauf ab und nichts wird geändert.
do $$
begin
  if not exists (select 1 from pg_constraint
                 where conname = 'kunden_email_laenge'
                   and conrelid = 'public.kunden'::regclass) then
    alter table public.kunden
      add constraint kunden_email_laenge
      check (char_length(email) <= 254);
  end if;

  if not exists (select 1 from pg_constraint
                 where conname = 'bestellungen_rechnung_laengen'
                   and conrelid = 'public.bestellungen'::regclass) then
    alter table public.bestellungen
      add constraint bestellungen_rechnung_laengen
      check (
            char_length(rechnung_vorname)      <= 100
        and char_length(rechnung_nachname)     <= 100
        and (rechnung_firma is null or char_length(rechnung_firma) <= 100)
        and char_length(rechnung_strasse)      <= 100
        and char_length(rechnung_hausnummer)   <= 10
        and char_length(rechnung_postleitzahl) <= 10
        and char_length(rechnung_ort)          <= 100
      );
  end if;
end
$$;

-- 7.2 Zahlenfolge für Bestellnummern (E22, Ä9)
-- Liefert 1, 2, 3 … Lücken sind möglich und unschädlich (keine
-- Rechnungsnummer). Die Website bekommt keinen Zugriff darauf.
create sequence if not exists public.bestellnummer_folge;
revoke all on sequence public.bestellnummer_folge from public, anon, authenticated;

-- 7.3 Index für die Mengenbremse (Ä11): Bestellungen der letzten Stunde
-- schnell zählen
create index if not exists bestellungen_bestelldatum_idx on public.bestellungen (bestelldatum);

-- 7.4 Die Funktion bestellung_anlegen (E21, E23–E25, Ä10)
--
-- Aufruf von der Website (supabase-js):
--   rpc('bestellung_anlegen', {
--     positionen: [ { "name": "Tournament Planner", "menge": 1 }, … ],
--     rechnung:   { "vorname": …, "nachname": …, "firma": …, "email": …,
--                   "strasse": …, "hausnummer": …, "postleitzahl": …,
--                   "ort": …, "land": "DE" }
--   })
-- Rückgabe: { "bestellnummer": "EB-2026-000001", "bruttobetrag_cent": 2900 }
--
-- Ablehnungen (die Website übersetzt sie auf Deutsch):
--   EB_EINGABE  Angaben fehlen, sind zu lang oder ungültig (detail: welches Feld)
--   EB_PRODUKT  Produkt unbekannt oder nicht im Shop (detail: Produktname)
--   EB_GRENZE   Mengenbremse erreicht
--   EB_KONTO    angemeldet, aber ohne Kundenzeile
-- Bei jeder Ablehnung wird NICHTS gespeichert (eine Transaktion).
--
-- security definer: Die Funktion läuft mit den Rechten der Datenbank,
-- damit sie schreiben darf, was der Aufrufer selbst nicht darf. Deshalb
-- prüft sie alles selbst. set search_path = '': feste Suchreihenfolge,
-- alle Namen sind voll ausgeschrieben (public.…, auth.…).
create or replace function public.bestellung_anlegen(positionen jsonb, rechnung jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  -- Mengenbremse (E24, Entscheidung „streng“). Hier ändern, dann Datei neu ausführen.
  c_max_je_email  constant integer := 3;    -- Bestellungen je E-Mail in 60 Minuten
  c_max_gesamt    constant integer := 20;   -- Bestellungen insgesamt in 60 Minuten
  c_max_positionen constant integer := 20;

  v_konto         uuid := (select auth.uid());   -- leer bei Gästen
  v_kunden_id     integer;
  v_email         text;
  v_vorname       text;
  v_nachname      text;
  v_firma         text;
  v_strasse       text;
  v_hausnummer    text;
  v_plz           text;
  v_ort           text;
  v_land          text;

  v_anzahl        integer;
  v_pos           record;
  v_produkt       record;
  v_menge         integer;
  v_steuer_pos    integer;
  v_berechnet     jsonb := '[]'::jsonb;   -- geprüfte Positionen mit Preisen aus der Datenbank
  v_netto         integer := 0;
  v_steuer        integer := 0;

  v_bestell_id    integer;
  v_folge         bigint;
  v_bestellnummer text;
begin
  -- 1. Form der Eingaben ------------------------------------------------
  if jsonb_typeof(positionen) is distinct from 'array'
     or jsonb_typeof(rechnung) is distinct from 'object' then
    raise exception 'EB_EINGABE' using detail = 'format';
  end if;

  v_anzahl := jsonb_array_length(positionen);
  if v_anzahl < 1 or v_anzahl > c_max_positionen then
    raise exception 'EB_EINGABE' using detail = 'positionen';
  end if;

  -- Jedes Produkt höchstens einmal je Bestellung
  if (select count(distinct e ->> 'name') from jsonb_array_elements(positionen) e) <> v_anzahl then
    raise exception 'EB_EINGABE' using detail = 'positionen';
  end if;

  -- 2. Rechnungsangaben: Leerraum am Rand entfernen, leer = NULL ---------
  v_vorname    := nullif(regexp_replace(coalesce(rechnung ->> 'vorname',      ''), '^\s+|\s+$', '', 'g'), '');
  v_nachname   := nullif(regexp_replace(coalesce(rechnung ->> 'nachname',     ''), '^\s+|\s+$', '', 'g'), '');
  v_firma      := nullif(regexp_replace(coalesce(rechnung ->> 'firma',        ''), '^\s+|\s+$', '', 'g'), '');
  v_email      := nullif(regexp_replace(coalesce(rechnung ->> 'email',        ''), '^\s+|\s+$', '', 'g'), '');
  v_strasse    := nullif(regexp_replace(coalesce(rechnung ->> 'strasse',      ''), '^\s+|\s+$', '', 'g'), '');
  v_hausnummer := nullif(regexp_replace(coalesce(rechnung ->> 'hausnummer',   ''), '^\s+|\s+$', '', 'g'), '');
  v_plz        := nullif(regexp_replace(coalesce(rechnung ->> 'postleitzahl', ''), '^\s+|\s+$', '', 'g'), '');
  v_ort        := nullif(regexp_replace(coalesce(rechnung ->> 'ort',          ''), '^\s+|\s+$', '', 'g'), '');
  v_land       := nullif(regexp_replace(coalesce(rechnung ->> 'land',         ''), '^\s+|\s+$', '', 'g'), '');

  if v_vorname    is null or char_length(v_vorname)    > 100 then raise exception 'EB_EINGABE' using detail = 'vorname';      end if;
  if v_nachname   is null or char_length(v_nachname)   > 100 then raise exception 'EB_EINGABE' using detail = 'nachname';     end if;
  if char_length(v_firma) > 100                              then raise exception 'EB_EINGABE' using detail = 'firma';        end if;
  if v_strasse    is null or char_length(v_strasse)    > 100 then raise exception 'EB_EINGABE' using detail = 'strasse';      end if;
  if v_hausnummer is null or char_length(v_hausnummer) > 10  then raise exception 'EB_EINGABE' using detail = 'hausnummer';   end if;
  if v_ort        is null or char_length(v_ort)        > 100 then raise exception 'EB_EINGABE' using detail = 'ort';          end if;
  if v_land is null or v_land not in ('DE', 'AT', 'CH')      then raise exception 'EB_EINGABE' using detail = 'land';         end if;
  if v_plz is null
     or (v_land = 'DE' and v_plz !~ '^[0-9]{5}$')
     or (v_land in ('AT', 'CH') and v_plz !~ '^[0-9]{4}$')   then raise exception 'EB_EINGABE' using detail = 'postleitzahl'; end if;

  -- 3. Wer bestellt? (E23) ---------------------------------------------
  if v_konto is not null then
    -- Angemeldet: eigene Kundenzeile; die E-Mail kommt aus dem Konto
    select k.kunden_id, k.email into v_kunden_id, v_email
    from public.kunden k
    where k.konto_id = v_konto;
    if v_kunden_id is null then
      raise exception 'EB_KONTO';
    end if;
  else
    -- Gast: E-Mail aus dem Formular prüfen
    if v_email is null or char_length(v_email) > 254
       or v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then
      raise exception 'EB_EINGABE' using detail = 'email';
    end if;
  end if;

  -- 4. Mengenbremse (E24) ----------------------------------------------
  -- Die Sperre lässt gleichzeitige Bestellungen nacheinander laufen,
  -- damit zwei Aufrufe die Grenze nicht gemeinsam überschreiten. Sie
  -- endet automatisch mit der Transaktion.
  perform pg_advisory_xact_lock(hashtext('equibill_bestellung_anlegen'));

  if (select count(*) from public.bestellungen b
      where b.bestelldatum > now() - interval '60 minutes') >= c_max_gesamt then
    raise exception 'EB_GRENZE';
  end if;

  if (select count(*) from public.bestellungen b
      join public.kunden k on k.kunden_id = b.kunden_id
      where lower(k.email) = lower(v_email)
        and b.bestelldatum > now() - interval '60 minutes') >= c_max_je_email then
    raise exception 'EB_GRENZE';
  end if;

  -- 5. Positionen prüfen, Preise aus der Datenbank holen (T16) ----------
  for v_pos in
    select e.wert
    from jsonb_array_elements(positionen) with ordinality as e(wert, nr)
    order by e.nr
  loop
    if jsonb_typeof(v_pos.wert) is distinct from 'object'
       or jsonb_typeof(v_pos.wert -> 'name') is distinct from 'string'
       or coalesce(v_pos.wert ->> 'menge', '') !~ '^[0-9]{1,2}$' then   -- fehlt die Menge: ebenfalls ablehnen
      raise exception 'EB_EINGABE' using detail = 'positionen';
    end if;
    v_menge := (v_pos.wert ->> 'menge')::integer;
    if v_menge < 1 or v_menge > 99 then
      raise exception 'EB_EINGABE' using detail = 'menge';
    end if;

    -- Nur verfügbare Produkte in sichtbaren Kategorien (T15); Preise aus
    -- der Sicht shop_produkte, damit Shop und Bestellung gleich rechnen (E20).
    -- Produktnamen sind in produkte nicht eindeutig (letzter Check, Fund 1):
    -- Passt der Name auf mehr als ein bestellbares Produkt, wird abgelehnt
    -- statt still irgendeines mit womöglich anderem Preis zu nehmen.
    if (select count(*)
        from public.shop_produkte sp
        join public.kategorien k on k.slug = sp.kategorie_slug
        where sp.name = (v_pos.wert ->> 'name')
          and sp.verfuegbar = true
          and k.sichtbar = true) <> 1 then
      raise exception 'EB_PRODUKT' using detail = left(v_pos.wert ->> 'name', 100);
    end if;

    select sp.produkt_id, sp.name, sp.netto_cent, sp.brutto_cent, sp.mwst_satz,
           sp.abrechnungsart, sp.abrechnungsintervall
      into v_produkt
    from public.shop_produkte sp
    join public.kategorien k on k.slug = sp.kategorie_slug
    where sp.name = (v_pos.wert ->> 'name')
      and sp.verfuegbar = true
      and k.sichtbar = true;
    if not found then
      raise exception 'EB_PRODUKT' using detail = left(v_pos.wert ->> 'name', 100);
    end if;

    -- Kap. 15: Steuer je Position kaufmännisch gerundet
    v_steuer_pos := round(v_menge * v_produkt.netto_cent * v_produkt.mwst_satz / 100)::integer;
    v_netto  := v_netto  + v_menge * v_produkt.netto_cent;
    v_steuer := v_steuer + v_steuer_pos;

    v_berechnet := v_berechnet || jsonb_build_object(
      'produkt_id', v_produkt.produkt_id,
      'name',       v_produkt.name,
      'menge',      v_menge,
      'netto',      v_produkt.netto_cent,
      'brutto',     v_produkt.brutto_cent,
      'mwst',       v_produkt.mwst_satz,
      'steuer',     v_steuer_pos,
      'gesamt',     v_menge * v_produkt.netto_cent + v_steuer_pos,
      'art',        v_produkt.abrechnungsart,
      'intervall',  v_produkt.abrechnungsintervall
    );
  end loop;

  -- 6. Gast: neue Kundenzeile ohne Konto (E23) --------------------------
  if v_konto is null then
    insert into public.kunden (vorname, nachname, email, firma, strasse,
                               hausnummer, postleitzahl, ort, land)
    values (v_vorname, v_nachname, v_email, v_firma, v_strasse,
            v_hausnummer, v_plz, v_ort, v_land)
    returning kunden_id into v_kunden_id;
  end if;

  -- 7. Bestellnummer (E22) und Bestellung (Summen = Summe der Positionen, T2)
  v_folge := nextval('public.bestellnummer_folge');
  v_bestellnummer := 'EB-' || to_char(now() at time zone 'Europe/Berlin', 'YYYY') || '-'
                     || lpad(v_folge::text, greatest(6, char_length(v_folge::text)), '0');

  insert into public.bestellungen (
    bestellnummer, kunden_id, nettobetrag_cent, steuerbetrag_cent, bruttobetrag_cent,
    rechnung_vorname, rechnung_nachname, rechnung_firma, rechnung_strasse,
    rechnung_hausnummer, rechnung_postleitzahl, rechnung_ort, rechnung_land)
  values (
    v_bestellnummer, v_kunden_id, v_netto, v_steuer, v_netto + v_steuer,
    v_vorname, v_nachname, v_firma, v_strasse,
    v_hausnummer, v_plz, v_ort, v_land)
  returning bestell_id into v_bestell_id;

  -- 8. Positionen (mindestens eine, T1) ----------------------------------
  insert into public.bestellpositionen (
    bestell_id, produkt_id, historischer_produktname, menge,
    netto_einzelpreis_cent, brutto_einzelpreis_cent, mehrwertsteuersatz,
    steuerbetrag_cent, gesamtpreis_cent,
    historische_abrechnungsart, historisches_abrechnungsintervall)
  select v_bestell_id, x.produkt_id, x.name, x.menge,
         x.netto, x.brutto, x.mwst,
         x.steuer, x.gesamt,
         x.art, x.intervall
  from jsonb_to_recordset(v_berechnet) as x(
    produkt_id integer, name text, menge integer, netto integer, brutto integer,
    mwst numeric(5, 2), steuer integer, gesamt integer, art text, intervall text);

  -- 9. Nur Bestellnummer und Summe zurückgeben, keine weiteren Daten ----
  return jsonb_build_object(
    'bestellnummer',     v_bestellnummer,
    'bruttobetrag_cent', v_netto + v_steuer
  );
end;
$$;

-- Rechte: Funktionen sind in PostgreSQL zunächst für alle ausführbar.
-- Deshalb erst allen entziehen, dann nur Besuchern und Angemeldeten
-- das Ausführen erlauben. Tabellenrechte (Teil 4) bleiben unverändert.
revoke all     on function public.bestellung_anlegen(jsonb, jsonb) from public, anon, authenticated;
grant  execute on function public.bestellung_anlegen(jsonb, jsonb) to   anon, authenticated;


-- =====================================================================
-- 8. STATISTIK (datenmodell.md E26–E32, Kap. 6.10 und 22.10)
-- =====================================================================
-- Grundidee: Nach dem Ja im Banner meldet der Browser sechs Ereignisse
-- (page_view, view_item, add_to_cart, remove_from_cart, view_cart,
-- purchase). Jeder darf EINTRAGEN, aber nichts lesen, ändern oder
-- löschen. Lesen und löschen darf nur der Admin. Die Zahlen für den Tab
-- „Statistik“ rechnet die Datenbank (Funktion statistik_auswerten).
-- Die Tabelle hat bewusst KEINE Verbindung zu kunden, bestellungen oder
-- produkte und keine Spalte für Namen, E-Mail, IP-Adresse, Konto-ID oder
-- Bestellnummer (E27).

-- 8.1 Prüffunktion für die Artikelliste bei purchase (Kap. 6.10)
-- Erwartet: Liste mit 1 bis 20 Einträgen, jeder Eintrag GENAU
--   { "produkt": Text 1–100, "menge": ganze Zahl 1–99,
--     "cent": ganze Zahl 0–10000000 (Einzelpreis brutto),
--     "monatlich": true/false }
-- und: Summe cent × menge der Einmalpreise = einmalig_cent,
--      Summe cent × menge der Abo-Preise   = monatlich_cent.
-- immutable: gleiche Eingabe, gleiches Ergebnis; nur so darf eine
-- Funktion in einer Prüfregel (check) stehen. Sie liest keine Tabelle.
-- Ausführen darf sie jeder (Standard), weil die Prüfregel sie beim
-- Eintragen mit den Rechten der eintragenden Person aufruft. Sie verrät
-- nichts, sie prüft nur die übergebene Liste.
create or replace function public.ereignis_artikel_gueltig(
  p_artikel   jsonb,
  p_einmalig  integer,
  p_monatlich integer)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_eintrag   jsonb;
  v_menge     numeric;
  v_cent      numeric;
  v_einmalig  numeric := 0;
  v_monatlich numeric := 0;
begin
  if p_artikel is null or jsonb_typeof(p_artikel) is distinct from 'array' then
    return false;
  end if;
  if jsonb_array_length(p_artikel) not between 1 and 20 then
    return false;
  end if;

  for v_eintrag in select value from jsonb_array_elements(p_artikel) loop
    -- jeder Eintrag ist ein Objekt mit genau vier Feldern der richtigen Art
    if jsonb_typeof(v_eintrag) is distinct from 'object' then
      return false;
    end if;
    if (select count(*) from jsonb_object_keys(v_eintrag)) <> 4
       or jsonb_typeof(v_eintrag -> 'produkt')   is distinct from 'string'
       or jsonb_typeof(v_eintrag -> 'menge')     is distinct from 'number'
       or jsonb_typeof(v_eintrag -> 'cent')      is distinct from 'number'
       or jsonb_typeof(v_eintrag -> 'monatlich') is distinct from 'boolean' then
      return false;
    end if;

    -- Produktname: 1 bis 100 Zeichen, nur Zeichen, die in Produktnamen
    -- vorkommen (wie Spalte produkt, 8.2), nicht nur Leerraum
    if (v_eintrag ->> 'produkt') !~ '^[A-Za-zÄÖÜäöüß0-9 &–-]{1,100}$'
       or btrim(v_eintrag ->> 'produkt') = '' then
      return false;
    end if;

    -- Menge und Preis: ganze Zahlen in festen Grenzen
    v_menge := (v_eintrag ->> 'menge')::numeric;
    v_cent  := (v_eintrag ->> 'cent')::numeric;
    if v_menge <> trunc(v_menge) or v_menge not between 1 and 99
       or v_cent <> trunc(v_cent) or v_cent not between 0 and 10000000 then
      return false;
    end if;

    if (v_eintrag ->> 'monatlich')::boolean then
      v_monatlich := v_monatlich + v_menge * v_cent;
    else
      v_einmalig  := v_einmalig  + v_menge * v_cent;
    end if;
  end loop;

  -- Summen müssen zur Liste passen (Entscheidung B: getrennt)
  return v_einmalig = p_einmalig and v_monatlich = p_monatlich;
end;
$$;

-- 8.2 Tabelle ereignisse (Kap. 6.10, Ä12)
create table if not exists public.ereignisse (
  ereignis_id    bigint      generated always as identity primary key,
  erstellt_am    timestamptz not null default now(),
  ereignis       text        not null,
  sitzung        uuid        not null,
  pfad           text        not null,
  produkt        text,
  menge          integer,
  einmalig_cent  integer,
  monatlich_cent integer,
  artikel_anzahl integer,
  artikel        jsonb,

  -- nur die sechs Ereignisse aus dem Messplan (E26); Teil 9 erweitert
  -- diese Regel und die Regel „Felder je Ereignis“ um begin_checkout (E34)
  constraint ereignisse_name check (ereignis in (
    'page_view', 'view_item', 'add_to_cart',
    'remove_from_cart', 'view_cart', 'purchase')),

  -- nur der Pfad: beginnt mit /, höchstens 200 Zeichen, nur kleine
  -- Buchstaben, Ziffern, Punkt, Unterstrich, Bindestrich und / (so sind
  -- alle Dateinamen der Website gebaut, CLAUDE.md Kap. 14) – also kein
  -- ?…, kein #…, kein @, keine Leerzeichen (E31)
  constraint ereignisse_pfad check (
    char_length(pfad) <= 200 and pfad ~ '^/[a-z0-9._/-]*$'),

  -- Grenzen der einzelnen Werte. Produktnamen nur aus Buchstaben (auch
  -- Umlaute), Ziffern, Leerzeichen, &, Bindestrich und Gedankenstrich
  -- („EquiBill Manage – Basic“): So passt z. B. keine E-Mail-Adresse hinein.
  constraint ereignisse_produkt check (
    produkt is null or (produkt ~ '^[A-Za-zÄÖÜäöüß0-9 &–-]{1,100}$' and btrim(produkt) <> '')),
  constraint ereignisse_menge          check (menge          is null or menge          between 1 and 99),
  constraint ereignisse_einmalig_cent  check (einmalig_cent  is null or einmalig_cent  between 0 and 10000000),
  constraint ereignisse_monatlich_cent check (monatlich_cent is null or monatlich_cent between 0 and 10000000),
  constraint ereignisse_artikel_anzahl check (artikel_anzahl is null or artikel_anzahl between 0 and 1980),

  -- welche Spalte bei welchem Ereignis gefüllt sein MUSS und welche leer
  -- bleiben MUSS (Tabelle in Kap. 6.10)
  constraint ereignisse_felder_je_ereignis check (
    case ereignis
      when 'page_view' then
            produkt is null and menge is null
        and einmalig_cent is null and monatlich_cent is null
        and artikel_anzahl is null and artikel is null
      when 'view_item' then
            produkt is not null and menge is null
        and einmalig_cent is null and monatlich_cent is null
        and artikel_anzahl is null and artikel is null
      when 'add_to_cart' then
            produkt is not null and menge is not null
        and einmalig_cent is not null and monatlich_cent is not null
        and (einmalig_cent = 0 or monatlich_cent = 0)
        and artikel_anzahl is null and artikel is null
      when 'remove_from_cart' then
            produkt is not null and menge is not null
        and einmalig_cent is null and monatlich_cent is null
        and artikel_anzahl is null and artikel is null
      when 'view_cart' then
            produkt is null and menge is null
        and einmalig_cent is not null and monatlich_cent is not null
        and artikel_anzahl is not null and artikel is null
      when 'purchase' then
            produkt is null and menge is null
        and einmalig_cent is not null and monatlich_cent is not null
        and artikel_anzahl is null
        and public.ereignis_artikel_gueltig(artikel, einmalig_cent, monatlich_cent)
      else false
    end)
);

-- schnelles Filtern nach Zeitraum (Auswertung und Löschauftrag, Ä15)
create index if not exists ereignisse_erstellt_am_idx on public.ereignisse (erstellt_am);

-- 8.3 Schloss 1 – Rechte (Ä13, E29)
-- Erst alles entziehen, dann genau das Nötige vergeben.
revoke all on table public.ereignisse from anon, authenticated;

-- Eintragen: Besucher und Angemeldete, aber NUR diese Spalten.
-- ereignis_id und erstellt_am setzt die Datenbank; niemand kann ein
-- Ereignis in die Vergangenheit datieren.
grant insert (ereignis, sitzung, pfad, produkt, menge,
              einmalig_cent, monatlich_cent, artikel_anzahl, artikel)
  on public.ereignisse to anon, authenticated;

-- Lesen und Löschen: nur Angemeldete – und von denen lässt die
-- Zugriffsregel unten nur den Admin durch. Ändern (update) darf niemand.
grant select, delete on public.ereignisse to authenticated;

-- 8.4 Schloss 2 – Zugriffsregeln (Row Level Security)
alter table public.ereignisse enable row level security;

drop policy if exists "Ereignisse eintragen"         on public.ereignisse;
drop policy if exists "Admin liest Ereignisse"        on public.ereignisse;
drop policy if exists "Admin löscht Ereignisse"       on public.ereignisse;

-- Eintragen darf jeder. Was erlaubt ist, prüfen die Prüfregeln der
-- Tabelle (8.2): Name, Pfad, Grenzen, Felder je Ereignis, Artikelliste.
-- Supabase weist bei „with check (true)“ auf eine offene Regel hin: Das
-- ist hier gewollt (Aufgabe Tag 50: „eintragen darf jeder“).
create policy "Ereignisse eintragen"
  on public.ereignisse for insert
  to anon, authenticated
  with check (true);

create policy "Admin liest Ereignisse"
  on public.ereignisse for select
  to authenticated
  using ((select public.ist_admin()));

create policy "Admin löscht Ereignisse"
  on public.ereignisse for delete
  to authenticated
  using ((select public.ist_admin()));

-- 8.4b Mengenbremse (E33, Ä17)
-- Höchstens 300 Ereignisse pro Minute, alle Besucher zusammen. Bei
-- normaler Nutzung (auch wenn die Kursgruppe gleichzeitig testet) wird
-- das nie erreicht; es schützt den kostenlosen Tarif vor einer Flut.
-- security definer: Besucher dürfen die Tabelle nicht lesen, die Bremse
-- muss aber zählen können. Sie gibt nur „weiter“ oder EB_GRENZE zurück.
-- Gleichzeitige Einträge können die Grenze knapp überschreiten (keine
-- Sperre, damit sich Besucher nicht gegenseitig ausbremsen).
create or replace function public.ereignisse_mengenbremse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*)
      from public.ereignisse
      where erstellt_am > now() - interval '1 minute') >= 300 then
    raise exception 'EB_GRENZE' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- Niemand ruft die Funktion direkt auf; nur der Trigger nutzt sie.
revoke all on function public.ereignisse_mengenbremse() from public, anon, authenticated;

drop trigger if exists ereignisse_mengenbremse on public.ereignisse;
create trigger ereignisse_mengenbremse
  before insert on public.ereignisse
  for each row execute function public.ereignisse_mengenbremse();

-- 8.5 Funktion statistik_auswerten (Ä14, E29, Kap. 22.10)
--
-- Aufruf von der Verwaltung (supabase-js):
--   rpc('statistik_auswerten', { tage: 30 })      erlaubt: 7 oder 30
-- Rückgabe (jsonb):
--   kennzahlen  K1–K11 aus implementierungsplan.md, Kap. 2
--               (Quoten in Prozent mit einer Nachkommastelle;
--                null, wenn die Grundlage 0 ist)
--   trichter    Sitzungen → in den Warenkorb gelegt → Warenkorb (mit
--               Artikeln) angesehen → Demo-Bestellung, je Stufe Anzahl
--               Sitzungen und Anteil an allen Sitzungen
--   produkte    je Produkt: Ansichten, in den Warenkorb (Anzahl), entfernt
--               (Anzahl), bestellt (Menge), Ansicht → Warenkorb in %;
--               die drei Tarife zusammengefasst als „EquiBill Manage“
--   seiten      die 10 meistaufgerufenen Pfade
--   verlauf     je Tag (deutsche Zeit): Sitzungen und Bestellungen
-- Ablehnungen:
--   EB_ZUGRIFF  nicht der Admin
--   EB_EINGABE  tage ist nicht 7 oder 30
--
-- security invoker: Die Funktion läuft mit den Rechten der fragenden
-- Person. Sie bekommt also keine zusätzlichen Rechte; die Zugriffsregel
-- „Admin liest Ereignisse“ gilt auch hier. Die eigene Prüfung am Anfang
-- sorgt für eine klare Meldung statt stiller Nullen.
--
-- Hinweis zum Lesen der Zahlen: Der Warenkorb bleibt im Browser über
-- Besuche hinweg erhalten. Eine Sitzung kann also bestellen oder den
-- Warenkorb ansehen, ohne in DIESER Sitzung etwas hineingelegt zu haben.
-- Deshalb kann eine spätere Trichterstufe größer sein als eine frühere.
create or replace function public.statistik_auswerten(tage integer)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_ab         timestamptz;
  v_kennzahlen jsonb;
  v_trichter   jsonb;
  v_produkte   jsonb;
  v_seiten     jsonb;
  v_verlauf    jsonb;
begin
  if not coalesce((select public.ist_admin()), false) then
    raise exception 'EB_ZUGRIFF' using errcode = 'P0001';
  end if;
  if tage is null or tage not in (7, 30) then
    raise exception 'EB_EINGABE' using errcode = 'P0001', detail = 'tage';
  end if;

  -- Zeitraum: ab Mitternacht (deutsche Zeit) vor tage − 1 Tagen, damit
  -- der Verlauf ganze Tage zeigt
  v_ab := ((now() at time zone 'Europe/Berlin')::date - (tage - 1))
          ::timestamp at time zone 'Europe/Berlin';

  -- Kennzahlen K1–K11 und Trichter ------------------------------------
  with e as (
    select * from public.ereignisse where erstellt_am >= v_ab
  ),
  s as (   -- eine Zeile je Sitzung: was ist in diesem Besuch passiert?
    select sitzung,
           bool_or(ereignis = 'add_to_cart')                          as gelegt,
           bool_or(ereignis = 'view_cart' and artikel_anzahl > 0)     as angesehen,
           bool_or(ereignis = 'purchase')                             as bestellt
    from e
    group by sitzung
  ),
  z as (
    select
      (select count(*) from s)                                         as sitzungen,
      (select count(*) from e where ereignis = 'page_view')            as seitenaufrufe,
      (select count(*) from e where ereignis = 'view_item')            as produktansichten,
      (select count(*) from e where ereignis = 'view_cart')            as warenkorb_aufrufe,
      (select count(*) from e where ereignis = 'add_to_cart')          as hineingelegt,
      (select count(*) from e where ereignis = 'purchase')             as bestellungen,
      (select count(*) from s where gelegt)                            as s_gelegt,
      (select count(*) from s where angesehen)                         as s_angesehen,
      (select count(*) from s where bestellt)                          as s_bestellt,
      (select count(*) from s where gelegt and not bestellt)           as s_abbruch,
      (select coalesce(sum(einmalig_cent), 0)  from e where ereignis = 'purchase') as umsatz_einmalig,
      (select coalesce(sum(monatlich_cent), 0) from e where ereignis = 'purchase') as umsatz_monatlich
  )
  select
    jsonb_build_object(
      'sitzungen',              sitzungen,
      'seitenaufrufe',          seitenaufrufe,
      'produktansichten',       produktansichten,
      'warenkorb_aufrufe',      warenkorb_aufrufe,
      'warenkorb_quote',        round(100.0 * s_gelegt   / nullif(sitzungen, 0), 1),
      'bestellquote',           round(100.0 * s_bestellt / nullif(sitzungen, 0), 1),
      'abbruch_warenkorb',      round(100.0 * s_abbruch  / nullif(s_gelegt, 0), 1),
      'abbruch_anzahl',         s_abbruch,
      'sitzungen_mit_warenkorb', s_gelegt,
      'demo_bestellungen',      bestellungen,
      'ansicht_zu_warenkorb',   round(100.0 * hineingelegt / nullif(produktansichten, 0), 1),
      'umsatz_einmalig_cent',   umsatz_einmalig,
      'umsatz_monatlich_cent',  umsatz_monatlich
    ),
    jsonb_build_array(
      jsonb_build_object('stufe', 'sitzungen',  'anzahl', sitzungen,
                         'anteil', case when sitzungen > 0 then 100.0 end),
      jsonb_build_object('stufe', 'gelegt',     'anzahl', s_gelegt,
                         'anteil', round(100.0 * s_gelegt    / nullif(sitzungen, 0), 1)),
      jsonb_build_object('stufe', 'angesehen',  'anzahl', s_angesehen,
                         'anteil', round(100.0 * s_angesehen / nullif(sitzungen, 0), 1)),
      jsonb_build_object('stufe', 'bestellt',   'anzahl', s_bestellt,
                         'anteil', round(100.0 * s_bestellt  / nullif(sitzungen, 0), 1))
    )
  into v_kennzahlen, v_trichter
  from z;

  -- Je Produkt ---------------------------------------------------------
  -- Tarife („EquiBill Manage – Basic“ …) zählen unter „EquiBill Manage“,
  -- damit Ansichten (software.html) und Warenkorb zusammenpassen.
  with e as (
    select * from public.ereignisse where erstellt_am >= v_ab
  ),
  einzeln as (
    select produkt, ereignis, menge
    from e
    where ereignis in ('view_item', 'add_to_cart', 'remove_from_cart')
    union all
    select a ->> 'produkt', 'purchase', (a ->> 'menge')::integer
    from e, jsonb_array_elements(e.artikel) as a
    where e.ereignis = 'purchase'
  ),
  gruppiert as (
    select
      case when produkt like 'EquiBill Manage%' then 'EquiBill Manage' else produkt end as produkt,
      count(*) filter (where ereignis = 'view_item')                      as ansichten,
      count(*) filter (where ereignis = 'add_to_cart')                    as in_warenkorb,
      count(*) filter (where ereignis = 'remove_from_cart')               as entfernt,
      coalesce(sum(menge) filter (where ereignis = 'purchase'), 0)        as bestellt
    from einzeln
    group by 1
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'produkt',              produkt,
           'ansichten',            ansichten,
           'in_warenkorb',         in_warenkorb,
           'entfernt',             entfernt,
           'bestellt',             bestellt,
           'ansicht_zu_warenkorb', round(100.0 * in_warenkorb / nullif(ansichten, 0), 1)
         ) order by ansichten desc, produkt), '[]'::jsonb)
  into v_produkte
  from gruppiert;

  -- Die 10 meistaufgerufenen Seiten -----------------------------------
  select coalesce(jsonb_agg(jsonb_build_object('pfad', pfad, 'aufrufe', aufrufe)
                            order by aufrufe desc, pfad), '[]'::jsonb)
  into v_seiten
  from (
    select pfad, count(*) as aufrufe
    from public.ereignisse
    where erstellt_am >= v_ab and ereignis = 'page_view'
    group by pfad
    order by aufrufe desc, pfad
    limit 10
  ) as t;

  -- Verlauf je Tag (deutsche Zeit), auch Tage ohne Besuche ------------
  select jsonb_agg(jsonb_build_object(
           'tag',          to_char(t.tag, 'YYYY-MM-DD'),
           'sitzungen',    coalesce(d.sitzungen, 0),
           'bestellungen', coalesce(d.bestellungen, 0)
         ) order by t.tag)
  into v_verlauf
  from generate_series(
         (v_ab at time zone 'Europe/Berlin')::date,
         (now() at time zone 'Europe/Berlin')::date,
         interval '1 day') as t(tag)
  left join (
    select (erstellt_am at time zone 'Europe/Berlin')::date    as tag,
           count(distinct sitzung)                             as sitzungen,
           count(*) filter (where ereignis = 'purchase')        as bestellungen
    from public.ereignisse
    where erstellt_am >= v_ab
    group by 1
  ) as d on d.tag = t.tag::date;

  return jsonb_build_object(
    'zeitraum_tage', tage,
    'stand',         now(),
    'kennzahlen',    v_kennzahlen,
    'trichter',      v_trichter,
    'produkte',      v_produkte,
    'seiten',        v_seiten,
    'verlauf',       v_verlauf
  );
end;
$$;

-- Nur Angemeldete dürfen die Funktion aufrufen; Nicht-Admins bekommen
-- EB_ZUGRIFF. Besucher dürfen sie gar nicht aufrufen.
revoke all     on function public.statistik_auswerten(integer) from public, anon, authenticated;
grant  execute on function public.statistik_auswerten(integer) to   authenticated;

-- 8.6 Täglicher Löschauftrag: Ereignisse älter als 30 Tage (E30, Ä15)
-- pg_cron ist eine Erweiterung, die Supabase mitbringt (Dashboard:
-- Integrations > Cron). Dieser Befehl schaltet sie ein, falls sie noch
-- aus ist. Der Auftrag läuft jeden Tag um 03:15 Uhr (Zeit des Servers,
-- UTC) und löscht NUR alte Zeilen aus ereignisse. Gibt es den Auftrag
-- schon, wird er mit gleichem Namen ersetzt (wiederholbar).
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'ereignisse-nach-30-tagen-loeschen',
  '15 3 * * *',
  $job$delete from public.ereignisse where erstellt_am < now() - interval '30 days'$job$
);


-- =====================================================================
-- 9. BONUS: KASSE BEGONNEN (datenmodell.md v1.4, E34, Ä19, Ä20)
-- =====================================================================
-- Siebtes Ereignis begin_checkout („Kasse begonnen“, Standardname wie bei
-- Google Analytics): Klick auf „Demo-Bestellung absenden“ mit vollem
-- Warenkorb. Felder wie view_cart: Anzahl Artikel, Summe einmalig, Summe
-- monatlich; keine Formulareingaben.
-- NUR ERWEITERND: Die beiden Prüfregeln aus Teil 8.2 lassen einen Namen
-- mehr zu; keine Spalte, kein Recht und keine Zeile wird geändert.
-- Wiederholbar: Die Regeln werden ersetzt (drop … if exists, dann add).
-- Beim Hinzufügen prüft die Datenbank alle vorhandenen Zeilen; da die
-- Regeln nur weiter werden, erfüllen sie sie weiterhin.

alter table public.ereignisse
  drop constraint if exists ereignisse_name,
  add constraint ereignisse_name check (ereignis in (
    'page_view', 'view_item', 'add_to_cart',
    'remove_from_cart', 'view_cart', 'begin_checkout', 'purchase'));

alter table public.ereignisse
  drop constraint if exists ereignisse_felder_je_ereignis,
  add constraint ereignisse_felder_je_ereignis check (
    case ereignis
      when 'page_view' then
            produkt is null and menge is null
        and einmalig_cent is null and monatlich_cent is null
        and artikel_anzahl is null and artikel is null
      when 'view_item' then
            produkt is not null and menge is null
        and einmalig_cent is null and monatlich_cent is null
        and artikel_anzahl is null and artikel is null
      when 'add_to_cart' then
            produkt is not null and menge is not null
        and einmalig_cent is not null and monatlich_cent is not null
        and (einmalig_cent = 0 or monatlich_cent = 0)
        and artikel_anzahl is null and artikel is null
      when 'remove_from_cart' then
            produkt is not null and menge is not null
        and einmalig_cent is null and monatlich_cent is null
        and artikel_anzahl is null and artikel is null
      -- view_cart und begin_checkout haben dieselben Felder
      when 'view_cart' then
            produkt is null and menge is null
        and einmalig_cent is not null and monatlich_cent is not null
        and artikel_anzahl is not null and artikel is null
      when 'begin_checkout' then
            produkt is null and menge is null
        and einmalig_cent is not null and monatlich_cent is not null
        and artikel_anzahl is not null and artikel_anzahl > 0 and artikel is null
      when 'purchase' then
            produkt is null and menge is null
        and einmalig_cent is not null and monatlich_cent is not null
        and artikel_anzahl is null
        and public.ereignis_artikel_gueltig(artikel, einmalig_cent, monatlich_cent)
      else false
    end);

-- Auswertung ersetzt (Ä20): wie Teil 8.5, zusätzlich
--   kennzahlen.kasse_quote / kasse_anzahl            K12 Kasse begonnen
--   kennzahlen.abbruch_kasse / abbruch_kasse_anzahl  K13 Abbruch in der Kasse
--   trichter: Stufe „kasse“ zwischen „angesehen“ und „bestellt“
create or replace function public.statistik_auswerten(tage integer)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_ab         timestamptz;
  v_kennzahlen jsonb;
  v_trichter   jsonb;
  v_produkte   jsonb;
  v_seiten     jsonb;
  v_verlauf    jsonb;
begin
  if not coalesce((select public.ist_admin()), false) then
    raise exception 'EB_ZUGRIFF' using errcode = 'P0001';
  end if;
  if tage is null or tage not in (7, 30) then
    raise exception 'EB_EINGABE' using errcode = 'P0001', detail = 'tage';
  end if;

  -- Zeitraum: ab Mitternacht (deutsche Zeit) vor tage − 1 Tagen, damit
  -- der Verlauf ganze Tage zeigt
  v_ab := ((now() at time zone 'Europe/Berlin')::date - (tage - 1))
          ::timestamp at time zone 'Europe/Berlin';

  -- Kennzahlen K1–K11 und Trichter ------------------------------------
  with e as (
    select * from public.ereignisse where erstellt_am >= v_ab
  ),
  s as (   -- eine Zeile je Sitzung: was ist in diesem Besuch passiert?
    select sitzung,
           bool_or(ereignis = 'add_to_cart')                          as gelegt,
           bool_or(ereignis = 'view_cart' and artikel_anzahl > 0)     as angesehen,
           bool_or(ereignis = 'begin_checkout')                       as kasse,
           bool_or(ereignis = 'purchase')                             as bestellt
    from e
    group by sitzung
  ),
  z as (
    select
      (select count(*) from s)                                         as sitzungen,
      (select count(*) from e where ereignis = 'page_view')            as seitenaufrufe,
      (select count(*) from e where ereignis = 'view_item')            as produktansichten,
      (select count(*) from e where ereignis = 'view_cart')            as warenkorb_aufrufe,
      (select count(*) from e where ereignis = 'add_to_cart')          as hineingelegt,
      (select count(*) from e where ereignis = 'purchase')             as bestellungen,
      (select count(*) from s where gelegt)                            as s_gelegt,
      (select count(*) from s where angesehen)                         as s_angesehen,
      (select count(*) from s where bestellt)                          as s_bestellt,
      (select count(*) from s where gelegt and not bestellt)           as s_abbruch,
      (select count(*) from s where kasse)                             as s_kasse,
      (select count(*) from s where kasse and not bestellt)            as s_kasse_abbruch,
      (select coalesce(sum(einmalig_cent), 0)  from e where ereignis = 'purchase') as umsatz_einmalig,
      (select coalesce(sum(monatlich_cent), 0) from e where ereignis = 'purchase') as umsatz_monatlich
  )
  select
    jsonb_build_object(
      'sitzungen',              sitzungen,
      'seitenaufrufe',          seitenaufrufe,
      'produktansichten',       produktansichten,
      'warenkorb_aufrufe',      warenkorb_aufrufe,
      'warenkorb_quote',        round(100.0 * s_gelegt   / nullif(sitzungen, 0), 1),
      'bestellquote',           round(100.0 * s_bestellt / nullif(sitzungen, 0), 1),
      'abbruch_warenkorb',      round(100.0 * s_abbruch  / nullif(s_gelegt, 0), 1),
      'abbruch_anzahl',         s_abbruch,
      'sitzungen_mit_warenkorb', s_gelegt,
      'demo_bestellungen',      bestellungen,
      'ansicht_zu_warenkorb',   round(100.0 * hineingelegt / nullif(produktansichten, 0), 1),
      'umsatz_einmalig_cent',   umsatz_einmalig,
      'umsatz_monatlich_cent',  umsatz_monatlich,
      'kasse_quote',            round(100.0 * s_kasse          / nullif(sitzungen, 0), 1),
      'kasse_anzahl',           s_kasse,
      'abbruch_kasse',          round(100.0 * s_kasse_abbruch  / nullif(s_kasse, 0), 1),
      'abbruch_kasse_anzahl',   s_kasse_abbruch
    ),
    jsonb_build_array(
      jsonb_build_object('stufe', 'sitzungen',  'anzahl', sitzungen,
                         'anteil', case when sitzungen > 0 then 100.0 end),
      jsonb_build_object('stufe', 'gelegt',     'anzahl', s_gelegt,
                         'anteil', round(100.0 * s_gelegt    / nullif(sitzungen, 0), 1)),
      jsonb_build_object('stufe', 'angesehen',  'anzahl', s_angesehen,
                         'anteil', round(100.0 * s_angesehen / nullif(sitzungen, 0), 1)),
      jsonb_build_object('stufe', 'kasse',      'anzahl', s_kasse,
                         'anteil', round(100.0 * s_kasse     / nullif(sitzungen, 0), 1)),
      jsonb_build_object('stufe', 'bestellt',   'anzahl', s_bestellt,
                         'anteil', round(100.0 * s_bestellt  / nullif(sitzungen, 0), 1))
    )
  into v_kennzahlen, v_trichter
  from z;

  -- Je Produkt ---------------------------------------------------------
  -- Tarife („EquiBill Manage – Basic“ …) zählen unter „EquiBill Manage“,
  -- damit Ansichten (software.html) und Warenkorb zusammenpassen.
  with e as (
    select * from public.ereignisse where erstellt_am >= v_ab
  ),
  einzeln as (
    select produkt, ereignis, menge
    from e
    where ereignis in ('view_item', 'add_to_cart', 'remove_from_cart')
    union all
    select a ->> 'produkt', 'purchase', (a ->> 'menge')::integer
    from e, jsonb_array_elements(e.artikel) as a
    where e.ereignis = 'purchase'
  ),
  gruppiert as (
    select
      case when produkt like 'EquiBill Manage%' then 'EquiBill Manage' else produkt end as produkt,
      count(*) filter (where ereignis = 'view_item')                      as ansichten,
      count(*) filter (where ereignis = 'add_to_cart')                    as in_warenkorb,
      count(*) filter (where ereignis = 'remove_from_cart')               as entfernt,
      coalesce(sum(menge) filter (where ereignis = 'purchase'), 0)        as bestellt
    from einzeln
    group by 1
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'produkt',              produkt,
           'ansichten',            ansichten,
           'in_warenkorb',         in_warenkorb,
           'entfernt',             entfernt,
           'bestellt',             bestellt,
           'ansicht_zu_warenkorb', round(100.0 * in_warenkorb / nullif(ansichten, 0), 1)
         ) order by ansichten desc, produkt), '[]'::jsonb)
  into v_produkte
  from gruppiert;

  -- Die 10 meistaufgerufenen Seiten -----------------------------------
  select coalesce(jsonb_agg(jsonb_build_object('pfad', pfad, 'aufrufe', aufrufe)
                            order by aufrufe desc, pfad), '[]'::jsonb)
  into v_seiten
  from (
    select pfad, count(*) as aufrufe
    from public.ereignisse
    where erstellt_am >= v_ab and ereignis = 'page_view'
    group by pfad
    order by aufrufe desc, pfad
    limit 10
  ) as t;

  -- Verlauf je Tag (deutsche Zeit), auch Tage ohne Besuche ------------
  select jsonb_agg(jsonb_build_object(
           'tag',          to_char(t.tag, 'YYYY-MM-DD'),
           'sitzungen',    coalesce(d.sitzungen, 0),
           'bestellungen', coalesce(d.bestellungen, 0)
         ) order by t.tag)
  into v_verlauf
  from generate_series(
         (v_ab at time zone 'Europe/Berlin')::date,
         (now() at time zone 'Europe/Berlin')::date,
         interval '1 day') as t(tag)
  left join (
    select (erstellt_am at time zone 'Europe/Berlin')::date    as tag,
           count(distinct sitzung)                             as sitzungen,
           count(*) filter (where ereignis = 'purchase')        as bestellungen
    from public.ereignisse
    where erstellt_am >= v_ab
    group by 1
  ) as d on d.tag = t.tag::date;

  return jsonb_build_object(
    'zeitraum_tage', tage,
    'stand',         now(),
    'kennzahlen',    v_kennzahlen,
    'trichter',      v_trichter,
    'produkte',      v_produkte,
    'seiten',        v_seiten,
    'verlauf',       v_verlauf
  );
end;
$$;

revoke all     on function public.statistik_auswerten(integer) from public, anon, authenticated;
grant  execute on function public.statistik_auswerten(integer) to   authenticated;

commit;

-- =====================================================================
-- 10. KENNZAHL „ANSICHT → WARENKORB“ JE SITZUNG (datenmodell.md v1.5, E35, Ä21)
-- =====================================================================
-- Bisher: alle add_to_cart ÷ alle view_item. Das konnte über 100 % liegen,
-- weil auch „+“ im Warenkorb, mehrere Tarife nach einer Ansicht und
-- Doppelklicks als add_to_cart zählen.
-- Neu (wie alle anderen Quoten, CLAUDE.md Kap. 20: „Anteil wovon?“):
--   K9 gesamt:   Sitzungen mit view_item UND add_to_cart
--                ÷ Sitzungen mit view_item                         (≤ 100 %)
--   je Produkt:  Sitzungen, in denen dieses Produkt angesehen UND
--                hineingelegt wurde ÷ Sitzungen, in denen es angesehen
--                wurde (Tarife zählen unter „EquiBill Manage“)
--   zusätzlich:  kennzahlen.ansicht_gelegt_anzahl, sitzungen_mit_ansicht
--                (Grundlage für die Anzeige „x von y“)
-- NUR DIE FUNKTION WIRD ERSETZT: keine Tabelle, keine Spalte, keine Zeile,
-- keine Prüfregel geändert. Rechte wie in Teil 9 (nur Angemeldete,
-- Funktion prüft selbst ist_admin()). Wiederholbar.

create or replace function public.statistik_auswerten(tage integer)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_ab         timestamptz;
  v_kennzahlen jsonb;
  v_trichter   jsonb;
  v_produkte   jsonb;
  v_seiten     jsonb;
  v_verlauf    jsonb;
begin
  if not coalesce((select public.ist_admin()), false) then
    raise exception 'EB_ZUGRIFF' using errcode = 'P0001';
  end if;
  if tage is null or tage not in (7, 30) then
    raise exception 'EB_EINGABE' using errcode = 'P0001', detail = 'tage';
  end if;

  -- Zeitraum: ab Mitternacht (deutsche Zeit) vor tage − 1 Tagen, damit
  -- der Verlauf ganze Tage zeigt
  v_ab := ((now() at time zone 'Europe/Berlin')::date - (tage - 1))
          ::timestamp at time zone 'Europe/Berlin';

  -- Kennzahlen K1–K11 und Trichter ------------------------------------
  with e as (
    select * from public.ereignisse where erstellt_am >= v_ab
  ),
  s as (   -- eine Zeile je Sitzung: was ist in diesem Besuch passiert?
    select sitzung,
           bool_or(ereignis = 'view_item')                            as produkt_gesehen,
           bool_or(ereignis = 'add_to_cart')                          as gelegt,
           bool_or(ereignis = 'view_cart' and artikel_anzahl > 0)     as angesehen,
           bool_or(ereignis = 'begin_checkout')                       as kasse,
           bool_or(ereignis = 'purchase')                             as bestellt
    from e
    group by sitzung
  ),
  z as (
    select
      (select count(*) from s)                                         as sitzungen,
      (select count(*) from e where ereignis = 'page_view')            as seitenaufrufe,
      (select count(*) from e where ereignis = 'view_item')            as produktansichten,
      (select count(*) from e where ereignis = 'view_cart')            as warenkorb_aufrufe,
      (select count(*) from e where ereignis = 'add_to_cart')          as hineingelegt,
      (select count(*) from e where ereignis = 'purchase')             as bestellungen,
      (select count(*) from s where gelegt)                            as s_gelegt,
      (select count(*) from s where produkt_gesehen)                   as s_produktansicht,
      (select count(*) from s where produkt_gesehen and gelegt)        as s_ansicht_gelegt,
      (select count(*) from s where angesehen)                         as s_angesehen,
      (select count(*) from s where bestellt)                          as s_bestellt,
      (select count(*) from s where gelegt and not bestellt)           as s_abbruch,
      (select count(*) from s where kasse)                             as s_kasse,
      (select count(*) from s where kasse and not bestellt)            as s_kasse_abbruch,
      (select coalesce(sum(einmalig_cent), 0)  from e where ereignis = 'purchase') as umsatz_einmalig,
      (select coalesce(sum(monatlich_cent), 0) from e where ereignis = 'purchase') as umsatz_monatlich
  )
  select
    jsonb_build_object(
      'sitzungen',              sitzungen,
      'seitenaufrufe',          seitenaufrufe,
      'produktansichten',       produktansichten,
      'warenkorb_aufrufe',      warenkorb_aufrufe,
      'warenkorb_quote',        round(100.0 * s_gelegt   / nullif(sitzungen, 0), 1),
      'bestellquote',           round(100.0 * s_bestellt / nullif(sitzungen, 0), 1),
      'abbruch_warenkorb',      round(100.0 * s_abbruch  / nullif(s_gelegt, 0), 1),
      'abbruch_anzahl',         s_abbruch,
      'sitzungen_mit_warenkorb', s_gelegt,
      'demo_bestellungen',      bestellungen,
      'ansicht_zu_warenkorb',   round(100.0 * s_ansicht_gelegt / nullif(s_produktansicht, 0), 1),
      'ansicht_gelegt_anzahl',  s_ansicht_gelegt,
      'sitzungen_mit_ansicht',  s_produktansicht,
      'umsatz_einmalig_cent',   umsatz_einmalig,
      'umsatz_monatlich_cent',  umsatz_monatlich,
      'kasse_quote',            round(100.0 * s_kasse          / nullif(sitzungen, 0), 1),
      'kasse_anzahl',           s_kasse,
      'abbruch_kasse',          round(100.0 * s_kasse_abbruch  / nullif(s_kasse, 0), 1),
      'abbruch_kasse_anzahl',   s_kasse_abbruch
    ),
    jsonb_build_array(
      jsonb_build_object('stufe', 'sitzungen',  'anzahl', sitzungen,
                         'anteil', case when sitzungen > 0 then 100.0 end),
      jsonb_build_object('stufe', 'gelegt',     'anzahl', s_gelegt,
                         'anteil', round(100.0 * s_gelegt    / nullif(sitzungen, 0), 1)),
      jsonb_build_object('stufe', 'angesehen',  'anzahl', s_angesehen,
                         'anteil', round(100.0 * s_angesehen / nullif(sitzungen, 0), 1)),
      jsonb_build_object('stufe', 'kasse',      'anzahl', s_kasse,
                         'anteil', round(100.0 * s_kasse     / nullif(sitzungen, 0), 1)),
      jsonb_build_object('stufe', 'bestellt',   'anzahl', s_bestellt,
                         'anteil', round(100.0 * s_bestellt  / nullif(sitzungen, 0), 1))
    )
  into v_kennzahlen, v_trichter
  from z;

  -- Je Produkt ---------------------------------------------------------
  -- Tarife („EquiBill Manage – Basic“ …) zählen unter „EquiBill Manage“,
  -- damit Ansichten (software.html) und Warenkorb zusammenpassen.
  with e as (
    select * from public.ereignisse where erstellt_am >= v_ab
  ),
  roh as (
    select sitzung, produkt, ereignis, menge
    from e
    where ereignis in ('view_item', 'add_to_cart', 'remove_from_cart')
    union all
    select e.sitzung, a ->> 'produkt', 'purchase', (a ->> 'menge')::integer
    from e, jsonb_array_elements(e.artikel) as a
    where e.ereignis = 'purchase'
  ),
  einzeln as (
    select sitzung,
           case when produkt like 'EquiBill Manage%' then 'EquiBill Manage' else produkt end as produkt,
           ereignis, menge
    from roh
  ),
  -- Ansicht → Warenkorb je Sitzung (Ä21): Besuche, in denen dieses Produkt
  -- angesehen UND hineingelegt wurde ÷ Besuche, in denen es angesehen wurde
  je_sitzung as (
    select produkt, sitzung,
           bool_or(ereignis = 'view_item')   as gesehen,
           bool_or(ereignis = 'add_to_cart') as gelegt
    from einzeln
    group by produkt, sitzung
  ),
  quoten as (
    select produkt,
           count(*) filter (where gesehen)            as s_gesehen,
           count(*) filter (where gesehen and gelegt) as s_beides
    from je_sitzung
    group by produkt
  ),
  gruppiert as (
    select
      produkt,
      count(*) filter (where ereignis = 'view_item')                      as ansichten,
      count(*) filter (where ereignis = 'add_to_cart')                    as in_warenkorb,
      count(*) filter (where ereignis = 'remove_from_cart')               as entfernt,
      coalesce(sum(menge) filter (where ereignis = 'purchase'), 0)        as bestellt
    from einzeln
    group by 1
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'produkt',              produkt,
           'ansichten',            ansichten,
           'in_warenkorb',         in_warenkorb,
           'entfernt',             entfernt,
           'bestellt',             bestellt,
           'ansicht_zu_warenkorb', round(100.0 * q.s_beides / nullif(q.s_gesehen, 0), 1)
         ) order by ansichten desc, produkt), '[]'::jsonb)
  into v_produkte
  from gruppiert g
  left join quoten q using (produkt);

  -- Die 10 meistaufgerufenen Seiten -----------------------------------
  select coalesce(jsonb_agg(jsonb_build_object('pfad', pfad, 'aufrufe', aufrufe)
                            order by aufrufe desc, pfad), '[]'::jsonb)
  into v_seiten
  from (
    select pfad, count(*) as aufrufe
    from public.ereignisse
    where erstellt_am >= v_ab and ereignis = 'page_view'
    group by pfad
    order by aufrufe desc, pfad
    limit 10
  ) as t;

  -- Verlauf je Tag (deutsche Zeit), auch Tage ohne Besuche ------------
  select jsonb_agg(jsonb_build_object(
           'tag',          to_char(t.tag, 'YYYY-MM-DD'),
           'sitzungen',    coalesce(d.sitzungen, 0),
           'bestellungen', coalesce(d.bestellungen, 0)
         ) order by t.tag)
  into v_verlauf
  from generate_series(
         (v_ab at time zone 'Europe/Berlin')::date,
         (now() at time zone 'Europe/Berlin')::date,
         interval '1 day') as t(tag)
  left join (
    select (erstellt_am at time zone 'Europe/Berlin')::date    as tag,
           count(distinct sitzung)                             as sitzungen,
           count(*) filter (where ereignis = 'purchase')        as bestellungen
    from public.ereignisse
    where erstellt_am >= v_ab
    group by 1
  ) as d on d.tag = t.tag::date;

  return jsonb_build_object(
    'zeitraum_tage', tage,
    'stand',         now(),
    'kennzahlen',    v_kennzahlen,
    'trichter',      v_trichter,
    'produkte',      v_produkte,
    'seiten',        v_seiten,
    'verlauf',       v_verlauf
  );
end;
$$;

revoke all     on function public.statistik_auswerten(integer) from public, anon, authenticated;
grant  execute on function public.statistik_auswerten(integer) to   authenticated;


-- =====================================================================
-- 11. CHATBOT: PROTOKOLL (datenmodell.md v1.6, E36–E44, Ä23–Ä25)
-- =====================================================================
-- Tabelle chat_protokoll: eine Zeile je Antwort der Supabase-Funktion
-- „chat“ (Kap. 6.11). Geschrieben wird NUR von der Funktion (Rolle
-- service_role), gelesen NUR im Dashboard. Besucher, Angemeldete und der
-- Admin der Website haben KEIN Recht (E39).
-- Nur NEUE Tabelle: keine vorhandene Tabelle, Spalte, Regel oder Zeile
-- wird angefasst. Wiederholbar. Kein drop table, kein truncate.
-- Zwei Schlösser: Rechte (11.2) und Row Level Security (11.3).

begin;

-- 11.1 Tabelle (Kap. 6.11, Ä23)
create table if not exists public.chat_protokoll (
  chat_id           bigint      generated always as identity primary key,
  erstellt_am       timestamptz not null default now(),
  gespraech_id      uuid        not null,
  status            text        not null,
  frage             text,
  antwort           text,
  tokens_ein        integer,
  tokens_aus        integer,
  kosten_mikro_usd  integer,
  antwortzeit_ms    integer     not null,

  -- die sechs Status aus E44
  constraint chat_protokoll_status check (status in (
    'ok', 'zu_lang', 'zu_viele_anfragen', 'ungueltig',
    'claude_fehler', 'intern_fehler')),

  -- Grenzen der einzelnen Werte (Frage nach dem Ersetzen etwas länger
  -- als die erlaubten 500 Zeichen der Eingabe, E38)
  constraint chat_protokoll_frage_laenge
    check (frage   is null or char_length(frage)   between 1 and 700),
  constraint chat_protokoll_antwort_laenge
    check (antwort is null or char_length(antwort) between 1 and 3000),
  constraint chat_protokoll_tokens_ein
    check (tokens_ein is null or tokens_ein between 0 and 200000),
  constraint chat_protokoll_tokens_aus
    check (tokens_aus is null or tokens_aus between 0 and 10000),
  constraint chat_protokoll_kosten
    check (kosten_mikro_usd is null or kosten_mikro_usd between 0 and 1000000),
  constraint chat_protokoll_antwortzeit
    check (antwortzeit_ms between 0 and 120000),

  -- Texte, Tokens und Kosten gibt es NUR bei Status „ok“; bei allen
  -- anderen Status müssen sie leer sein (E37, E44)
  constraint chat_protokoll_felder_je_status check (
    case status
      when 'ok' then
            frage is not null and antwort is not null
        and tokens_ein is not null and tokens_aus is not null
        and kosten_mikro_usd is not null
      else
            frage is null and antwort is null
        and tokens_ein is null and tokens_aus is null
        and kosten_mikro_usd is null
    end),

  -- Sicherheitsnetz zu E38: Die Funktion ersetzt E-Mail-Adressen und
  -- Telefonnummern, BEVOR sie speichert. Sollte das einmal misslingen,
  -- lehnt die Datenbank die Zeile ab (fail-closed), statt sie zu speichern:
  --   - kein @ in der Frage
  --   - keine Ziffernfolge mit 9 oder mehr Ziffern (auch mit einzelnen
  --     Leerzeichen, Punkten, Strichen, Schrägstrichen oder Klammern
  --     dazwischen)
  -- In der ANTWORT ist ein @ erlaubt (sie nennt den Kontakt, z. B.
  -- kontakt@example.de).
  constraint chat_protokoll_frage_ohne_personenbezug check (
    frage is null
    or (frage !~ '@' and frage !~ '[0-9]([ ./()-]?[0-9]){8,}'))
);

-- Zählen für die Mengenbremse (E43) und für den Löschauftrag (11.5)
create index if not exists chat_protokoll_erstellt_am_idx
  on public.chat_protokoll (erstellt_am);
create index if not exists chat_protokoll_gespraech_idx
  on public.chat_protokoll (gespraech_id, erstellt_am);

-- 11.2 Schloss 1 – Rechte (Ä24, E39)
-- Erst ALLES entziehen, dann genau das Nötige vergeben. Besucher (anon)
-- und Angemeldete (authenticated) bekommen nichts. Die Funktion „chat“
-- läuft mit der Rolle service_role und darf eintragen und zählen/lesen.
-- Ändern und Löschen darf sie nicht; gelöscht wird nur durch den
-- Auftrag in 11.5. (Die Nummer chat_id vergibt die Datenbank selbst; für
-- Identitätsspalten braucht niemand ein Recht auf die Zahlenfolge.)
revoke all on table public.chat_protokoll from public, anon, authenticated;
revoke all on table public.chat_protokoll from service_role;
grant select, insert on public.chat_protokoll to service_role;

-- 11.3 Schloss 2 – Zugriffsregeln (Row Level Security)
-- Eingeschaltet und ABSICHTLICH ohne jede Regel (policy): Selbst wenn
-- jemand später versehentlich ein Recht vergibt, sieht und ändert er
-- trotzdem keine Zeile. service_role umgeht die Regeln (Supabase-Standard),
-- das Dashboard (Table Editor) läuft als Datenbank-Eigentümer.
alter table public.chat_protokoll enable row level security;
drop policy if exists "Chat-Protokoll nur Funktion" on public.chat_protokoll;

-- 11.4 (bewusst leer) Kein Lesen, Eintragen, Ändern oder Löschen über die
-- Website, auch nicht für den Admin (E39).

-- 11.5 Täglicher Löschauftrag: Chat-Protokolle älter als 30 Tage (E40, Ä25)
-- Wie Teil 8.6 (pg_cron, Zeit des Servers = UTC). Läuft um 03:25 Uhr, also
-- zehn Minuten nach dem Auftrag für ereignisse. Löscht NUR alte Zeilen aus
-- chat_protokoll. Gibt es den Auftrag schon, wird er ersetzt (wiederholbar).
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'chat-protokoll-nach-30-tagen-loeschen',
  '25 3 * * *',
  $job$delete from public.chat_protokoll where erstellt_am < now() - interval '30 days'$job$
);

commit;


-- =====================================================================
-- 12. CHATBOT: KENNZAHLEN FÜR DIE VERWALTUNG (datenmodell.md v1.7, E45–E46)
-- =====================================================================
-- Die Verwaltung (admin.html, Tab „Chatbot“) zeigt nur ZAHLEN aus dem
-- Chat-Protokoll, nie Fragen oder Antworten (E45). Die Tabelle selbst
-- bleibt für Besucher, Angemeldete UND Admin über die Website gesperrt
-- (Teil 11.4 gilt weiter). Der einzige Weg ist diese Funktion.
--
-- Aufruf (supabase-js): rpc('chat_auswerten', { tage: 30 })   erlaubt: 7 oder 30
-- Rückgabe (jsonb):
--   kennzahlen  Anfragen, Antworten (status ok), Gespräche, abgelehnt,
--               Fehler, Fehlerquote in %, Tokens, Kosten in Millionstel
--               Dollar (gesamt und je Antwort), Antwortzeit (Mittel, 95 %)
--   status      Anzahl je Status (alle sechs, auch mit 0)
--   verlauf     je Tag (deutsche Zeit): Antworten und Kosten
-- Ablehnungen:
--   EB_ZUGRIFF  nicht der Admin
--   EB_EINGABE  tage ist nicht 7 oder 30
--
-- security definer: Die Funktion läuft mit den Rechten ihres Eigentümers,
-- weil niemand sonst die Tabelle lesen darf. Deshalb prüft sie als Erstes
-- selbst ist_admin(), liefert ausschließlich Summen (keine Zeile der
-- Tabelle, keine Texte) und hat eine feste Suchreihenfolge (search_path
-- leer), damit niemand sie mit eigenen gleichnamigen Tabellen umlenken kann.
-- Hinweis: Abgelehnte Anfragen werden nur mit gültiger Gesprächsnummer und
-- höchstens 10 je Minute protokolliert (E43); ihre Zahlen sind Mindestwerte.
begin;

create or replace function public.chat_auswerten(tage integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ab         timestamptz;
  v_kennzahlen jsonb;
  v_status     jsonb;
  v_verlauf    jsonb;
begin
  if not coalesce((select public.ist_admin()), false) then
    raise exception 'EB_ZUGRIFF' using errcode = 'P0001';
  end if;
  if tage is null or tage not in (7, 30) then
    raise exception 'EB_EINGABE' using errcode = 'P0001', detail = 'tage';
  end if;

  v_ab := ((now() at time zone 'Europe/Berlin')::date - (tage - 1))
          ::timestamp at time zone 'Europe/Berlin';

  -- Kennzahlen ----------------------------------------------------------
  select jsonb_build_object(
           'anfragen',            count(*),
           'antworten',           count(*) filter (where status = 'ok'),
           'gespraeche',          count(distinct gespraech_id) filter (where status = 'ok'),
           'abgelehnt',           count(*) filter (where status in ('zu_lang', 'zu_viele_anfragen', 'ungueltig')),
           'fehler',              count(*) filter (where status in ('claude_fehler', 'intern_fehler')),
           'fehlerquote',         case when count(*) = 0 then null
                                  else round(100.0 * count(*) filter (where status in ('claude_fehler', 'intern_fehler')) / count(*), 1) end,
           'tokens_ein',          coalesce(sum(tokens_ein)  filter (where status = 'ok'), 0),
           'tokens_aus',          coalesce(sum(tokens_aus)  filter (where status = 'ok'), 0),
           'kosten_mikro_usd',    coalesce(sum(kosten_mikro_usd) filter (where status = 'ok'), 0),
           'kosten_je_antwort_mikro_usd',
                                  round(avg(kosten_mikro_usd) filter (where status = 'ok')),
           'antwortzeit_mittel_ms',
                                  round(avg(antwortzeit_ms) filter (where status = 'ok')),
           'antwortzeit_p95_ms',  round((percentile_cont(0.95) within group (order by antwortzeit_ms)
                                          filter (where status = 'ok'))::numeric)
         )
  into v_kennzahlen
  from public.chat_protokoll
  where erstellt_am >= v_ab;

  -- Anzahl je Status (alle sechs, auch mit 0) -----------------------------
  select jsonb_agg(jsonb_build_object('status', s.status, 'anzahl', coalesce(c.anzahl, 0)) order by s.nr)
  into v_status
  from (values (1, 'ok'), (2, 'zu_lang'), (3, 'zu_viele_anfragen'), (4, 'ungueltig'),
               (5, 'claude_fehler'), (6, 'intern_fehler')) as s(nr, status)
  left join (
    select status, count(*) as anzahl
    from public.chat_protokoll
    where erstellt_am >= v_ab
    group by status
  ) as c on c.status = s.status;

  -- Verlauf je Tag (deutsche Zeit), auch Tage ohne Chat --------------------
  select jsonb_agg(jsonb_build_object(
           'tag',               to_char(t.tag, 'YYYY-MM-DD'),
           'antworten',         coalesce(d.antworten, 0),
           'kosten_mikro_usd',  coalesce(d.kosten, 0)
         ) order by t.tag)
  into v_verlauf
  from generate_series(
         (v_ab at time zone 'Europe/Berlin')::date,
         (now() at time zone 'Europe/Berlin')::date,
         interval '1 day') as t(tag)
  left join (
    select (erstellt_am at time zone 'Europe/Berlin')::date                       as tag,
           count(*) filter (where status = 'ok')                                  as antworten,
           coalesce(sum(kosten_mikro_usd) filter (where status = 'ok'), 0)        as kosten
    from public.chat_protokoll
    where erstellt_am >= v_ab
    group by 1
  ) as d on d.tag = t.tag::date;

  return jsonb_build_object(
    'zeitraum_tage', tage,
    'stand',         now(),
    'kennzahlen',    v_kennzahlen,
    'status',        v_status,
    'verlauf',       v_verlauf
  );
end;
$$;

-- Nur Angemeldete dürfen aufrufen (Nicht-Admins bekommen EB_ZUGRIFF),
-- Besucher gar nicht.
revoke all     on function public.chat_auswerten(integer) from public, anon, authenticated;
grant  execute on function public.chat_auswerten(integer) to   authenticated;

commit;


-- =====================================================================
-- 13. CHATBOT: KOSTEN-DASHBOARD (datenmodell.md v1.8, E47–E50)
-- =====================================================================
-- 13.1 Sechs neue Spalten in chat_protokoll (Ä31) und ihre Prüfregeln (Ä32)
-- 13.2 Funktion chat_auswerten neu (Ä33): zusätzlich Kosten heute und im
--      Monat mit Hochrechnung und Budget, Kosten je Gespräch, Tokens mit
--      Cache, Nutzung (Gespräche und Fragen je Tag, Seiten, Geräte),
--      Anteil ohne Antwort, Kosten je Modell und je Anweisungsfassung.
--
-- NICHT DESTRUKTIV: Es werden nur Spalten HINZUGEFÜGT (add column if not
-- exists). Keine Spalte wird entfernt oder verengt, keine Zeile geändert
-- oder gelöscht, kein Recht erweitert. Ältere Zeilen behalten NULL in den
-- neuen Spalten. Wiederholbar: Spalten nur, wenn sie fehlen; die neuen
-- Prüfregeln werden vor dem Anlegen entfernt, wenn es sie schon gibt (sie
-- gelten nur für die neuen Spalten). Das Tabellenrecht der Rolle
-- service_role (select, insert, Teil 11.2) gilt automatisch auch für die
-- neuen Spalten; Besucher, Angemeldete und Admin bekommen KEIN Recht (E39).
begin;

alter table public.chat_protokoll
  add column if not exists modell                  text,
  add column if not exists anweisung_version       text,
  add column if not exists seite                   text,
  add column if not exists geraet                  text,
  add column if not exists tokens_cache_lesen      integer,
  add column if not exists tokens_cache_schreiben  integer;

-- Zeichen und Längen. Die Funktion „chat“ prüft Seite und Geräteart vorher
-- selbst gegen eine feste Liste; diese Regeln sind das Sicherheitsnetz
-- dahinter (kein @, keine Leerzeichen, keine Parameter oder Anker).
alter table public.chat_protokoll drop constraint if exists chat_protokoll_modell;
alter table public.chat_protokoll add  constraint chat_protokoll_modell
  check (modell is null or modell ~ '^[a-z0-9.-]{1,60}$');

alter table public.chat_protokoll drop constraint if exists chat_protokoll_anweisung_version;
alter table public.chat_protokoll add  constraint chat_protokoll_anweisung_version
  check (anweisung_version is null or anweisung_version ~ '^[a-z0-9.-]{1,20}$');

alter table public.chat_protokoll drop constraint if exists chat_protokoll_seite;
alter table public.chat_protokoll add  constraint chat_protokoll_seite
  check (seite is null or seite ~ '^[a-z0-9/_.-]{1,60}$');

alter table public.chat_protokoll drop constraint if exists chat_protokoll_geraet;
alter table public.chat_protokoll add  constraint chat_protokoll_geraet
  check (geraet is null or geraet in ('handy', 'computer'));

alter table public.chat_protokoll drop constraint if exists chat_protokoll_tokens_cache_lesen;
alter table public.chat_protokoll add  constraint chat_protokoll_tokens_cache_lesen
  check (tokens_cache_lesen is null or tokens_cache_lesen between 0 and 200000);

alter table public.chat_protokoll drop constraint if exists chat_protokoll_tokens_cache_schreiben;
alter table public.chat_protokoll add  constraint chat_protokoll_tokens_cache_schreiben
  check (tokens_cache_schreiben is null or tokens_cache_schreiben between 0 and 200000);

-- Wie bei Texten und Tokens (E37, E44): Die neuen Angaben gibt es NUR bei
-- Status „ok“. Bei jedem anderen Status müssen alle sechs leer sein.
-- Bei „ok“ sind sie erlaubt, aber nicht erzwungen, weil ältere Zeilen sie
-- nicht haben (die Funktion füllt sie immer).
alter table public.chat_protokoll drop constraint if exists chat_protokoll_zusatz_je_status;
alter table public.chat_protokoll add  constraint chat_protokoll_zusatz_je_status
  check (
    status = 'ok'
    or (modell is null and anweisung_version is null and seite is null
        and geraet is null and tokens_cache_lesen is null
        and tokens_cache_schreiben is null));

commit;


-- 13.2 Funktion chat_auswerten (ersetzt die Fassung aus Teil 12)
-- Gleiche Unterschrift (tage integer, Rückgabe jsonb), gleiche Rechte:
-- security definer, prüft als Erstes selbst ist_admin(), liefert nur
-- Summen, feste Suchreihenfolge (search_path leer). Aufruf:
--   rpc('chat_auswerten', { tage: 30 })   erlaubt: 7 oder 30
-- Ablehnungen: EB_ZUGRIFF (nicht Admin), EB_EINGABE (tage nicht 7 oder 30)
--
-- Rückgabe (jsonb), neu seit Teil 13 mit (neu) markiert:
--   kosten (neu)       heute und im Monat (deutsche Zeit, unabhängig von
--                      tage), Hochrechnung bis Monatsende, Budget,
--                      Anteile am Budget
--   kennzahlen         wie bisher, dazu Cache-Tokens und Anteil ohne
--                      Antwort (neu)
--   gespraeche (neu)   Anzahl, Kosten je Gespräch (Durchschnitt), Fragen
--                      je Gespräch, die fünf teuersten (erste 8 Zeichen
--                      der zufälligen Gesprächsnummer, Fragen, Kosten)
--   status             wie bisher
--   verlauf            je Tag: Antworten, Gespräche (neu), Kosten
--   seiten, geraete (neu)   Antworten je Seite (bis 10) und je Geräteart
--   modelle, anweisungen (neu)   Antworten, Kosten, Kosten je Antwort
--
-- BUDGET: 5 US-Dollar im Monat = 5.000.000 Millionstel Dollar (Annahme der
-- Teilnehmerin für diese Demo, E49). Ändern: Zahl bei v_budget ersetzen.
-- HOCHRECHNUNG: Kosten im Monat / vergangene Tage x Tage im Monat. Früh im
-- Monat ungenau (die Seite sagt das).
-- Ohne Angabe: Zeilen aus der Zeit vor Teil 13 haben keine Seite, kein
-- Gerät, kein Modell und keine Anweisungsfassung und erscheinen als
-- "(ohne Angabe)".
begin;

create or replace function public.chat_auswerten(tage integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_budget        constant bigint := 5000000;   -- 5 $ in Millionstel Dollar (E49)
  v_ab            timestamptz;
  v_heute         date;
  v_heute_ab      timestamptz;
  v_monat_start   timestamp;
  v_monat_ab      timestamptz;
  v_tage_im_monat integer;
  v_vergangen     numeric;
  v_kosten_heute  bigint;
  v_kosten_monat  bigint;
  v_hochrechnung  bigint;
  v_kosten        jsonb;
  v_kennzahlen    jsonb;
  v_gespraeche    jsonb;
  v_status        jsonb;
  v_verlauf       jsonb;
  v_seiten        jsonb;
  v_geraete       jsonb;
  v_modelle       jsonb;
  v_anweisungen   jsonb;
begin
  if not coalesce((select public.ist_admin()), false) then
    raise exception 'EB_ZUGRIFF' using errcode = 'P0001';
  end if;
  if tage is null or tage not in (7, 30) then
    raise exception 'EB_EINGABE' using errcode = 'P0001', detail = 'tage';
  end if;

  v_ab := ((now() at time zone 'Europe/Berlin')::date - (tage - 1))
          ::timestamp at time zone 'Europe/Berlin';

  -- Kosten heute und im Monat (deutsche Zeit), Hochrechnung, Budget ------
  v_heute         := (now() at time zone 'Europe/Berlin')::date;
  v_heute_ab      := v_heute::timestamp at time zone 'Europe/Berlin';
  v_monat_start   := date_trunc('month', v_heute::timestamp);
  v_monat_ab      := v_monat_start at time zone 'Europe/Berlin';
  v_tage_im_monat := extract(day from (v_monat_start + interval '1 month' - interval '1 day'))::integer;
  v_vergangen     := extract(epoch from (now() - v_monat_ab)) / 86400.0;

  select coalesce(sum(kosten_mikro_usd) filter (where erstellt_am >= v_heute_ab), 0),
         coalesce(sum(kosten_mikro_usd), 0)
  into v_kosten_heute, v_kosten_monat
  from public.chat_protokoll
  where status = 'ok' and erstellt_am >= v_monat_ab;

  v_hochrechnung := case when v_vergangen > 0
                         then round(v_kosten_monat * v_tage_im_monat / v_vergangen)
                    end;

  v_kosten := jsonb_build_object(
    'heute_mikro_usd',         v_kosten_heute,
    'monat_mikro_usd',         v_kosten_monat,
    'hochrechnung_mikro_usd',  v_hochrechnung,
    'budget_mikro_usd',        v_budget,
    'monat_anteil_budget',     round(100.0 * v_kosten_monat / v_budget, 2),
    'hochrechnung_anteil_budget', round(100.0 * v_hochrechnung / v_budget, 2),
    'tag_im_monat',            extract(day from v_heute)::integer,
    'tage_im_monat',           v_tage_im_monat
  );

  -- Kennzahlen im gewählten Zeitraum --------------------------------------
  select jsonb_build_object(
           'anfragen',            count(*),
           'antworten',           count(*) filter (where status = 'ok'),
           'gespraeche',          count(distinct gespraech_id) filter (where status = 'ok'),
           'abgelehnt',           count(*) filter (where status in ('zu_lang', 'zu_viele_anfragen', 'ungueltig')),
           'fehler',              count(*) filter (where status in ('claude_fehler', 'intern_fehler')),
           'fehlerquote',         case when count(*) = 0 then null
                                  else round(100.0 * count(*) filter (where status in ('claude_fehler', 'intern_fehler')) / count(*), 1) end,
           'ohne_antwort_quote',  case when count(*) = 0 then null
                                  else round(100.0 * count(*) filter (where status <> 'ok') / count(*), 1) end,
           'tokens_ein',          coalesce(sum(tokens_ein)  filter (where status = 'ok'), 0),
           'tokens_aus',          coalesce(sum(tokens_aus)  filter (where status = 'ok'), 0),
           'tokens_cache_lesen',  coalesce(sum(tokens_cache_lesen)     filter (where status = 'ok'), 0),
           'tokens_cache_schreiben',
                                  coalesce(sum(tokens_cache_schreiben) filter (where status = 'ok'), 0),
           'kosten_mikro_usd',    coalesce(sum(kosten_mikro_usd) filter (where status = 'ok'), 0),
           'kosten_je_antwort_mikro_usd',
                                  round(avg(kosten_mikro_usd) filter (where status = 'ok')),
           'antwortzeit_mittel_ms',
                                  round(avg(antwortzeit_ms) filter (where status = 'ok')),
           'antwortzeit_p95_ms',  round((percentile_cont(0.95) within group (order by antwortzeit_ms)
                                          filter (where status = 'ok'))::numeric)
         )
  into v_kennzahlen
  from public.chat_protokoll
  where erstellt_am >= v_ab;

  -- Kosten je Gespräch: Durchschnitt und die fünf teuersten ---------------
  -- Gezeigt werden nur die ersten 8 Zeichen der zufälligen Gesprächsnummer.
  with g as (
    select gespraech_id,
           count(*)                       as fragen,
           sum(kosten_mikro_usd)          as kosten,
           min(erstellt_am)               as erste
    from public.chat_protokoll
    where status = 'ok' and erstellt_am >= v_ab
    group by gespraech_id
  )
  select jsonb_build_object(
           'anzahl',                        count(*),
           'kosten_je_gespraech_mikro_usd', round(avg(kosten)),
           'fragen_je_gespraech',           round(avg(fragen), 1),
           'teuerste', (
             select coalesce(jsonb_agg(jsonb_build_object(
                      'nr',               left(t.gespraech_id::text, 8),
                      'fragen',           t.fragen,
                      'kosten_mikro_usd', t.kosten
                    ) order by t.kosten desc, t.erste), '[]'::jsonb)
             from (select * from g order by kosten desc, erste limit 5) as t
           )
         )
  into v_gespraeche
  from g;

  -- Anzahl je Status (alle sechs, auch mit 0) ------------------------------
  select jsonb_agg(jsonb_build_object('status', s.status, 'anzahl', coalesce(c.anzahl, 0)) order by s.nr)
  into v_status
  from (values (1, 'ok'), (2, 'zu_lang'), (3, 'zu_viele_anfragen'), (4, 'ungueltig'),
               (5, 'claude_fehler'), (6, 'intern_fehler')) as s(nr, status)
  left join (
    select status, count(*) as anzahl
    from public.chat_protokoll
    where erstellt_am >= v_ab
    group by status
  ) as c on c.status = s.status;

  -- Verlauf je Tag (deutsche Zeit), auch Tage ohne Chat ---------------------
  select jsonb_agg(jsonb_build_object(
           'tag',               to_char(t.tag, 'YYYY-MM-DD'),
           'antworten',         coalesce(d.antworten, 0),
           'gespraeche',        coalesce(d.gespraeche, 0),
           'kosten_mikro_usd',  coalesce(d.kosten, 0)
         ) order by t.tag)
  into v_verlauf
  from generate_series(
         (v_ab at time zone 'Europe/Berlin')::date,
         (now() at time zone 'Europe/Berlin')::date,
         interval '1 day') as t(tag)
  left join (
    select (erstellt_am at time zone 'Europe/Berlin')::date                       as tag,
           count(*) filter (where status = 'ok')                                  as antworten,
           count(distinct gespraech_id) filter (where status = 'ok')              as gespraeche,
           coalesce(sum(kosten_mikro_usd) filter (where status = 'ok'), 0)        as kosten
    from public.chat_protokoll
    where erstellt_am >= v_ab
    group by 1
  ) as d on d.tag = t.tag::date;

  -- Antworten je Seite (bis zu 10) und je Geräteart --------------------------
  select coalesce(jsonb_agg(jsonb_build_object('seite', x.seite, 'antworten', x.antworten)
                            order by x.antworten desc, x.seite), '[]'::jsonb)
  into v_seiten
  from (
    select coalesce(seite, '(ohne Angabe)') as seite, count(*) as antworten
    from public.chat_protokoll
    where status = 'ok' and erstellt_am >= v_ab
    group by 1
    order by 2 desc, 1
    limit 10
  ) as x;

  select coalesce(jsonb_agg(jsonb_build_object('geraet', x.geraet, 'antworten', x.antworten)
                            order by x.antworten desc, x.geraet), '[]'::jsonb)
  into v_geraete
  from (
    select coalesce(geraet, '(ohne Angabe)') as geraet, count(*) as antworten
    from public.chat_protokoll
    where status = 'ok' and erstellt_am >= v_ab
    group by 1
  ) as x;

  -- Kosten je Modell und je Fassung der Anweisung ----------------------------
  select coalesce(jsonb_agg(jsonb_build_object(
           'modell', x.modell, 'antworten', x.antworten,
           'kosten_mikro_usd', x.kosten, 'kosten_je_antwort_mikro_usd', x.je
         ) order by x.kosten desc, x.modell), '[]'::jsonb)
  into v_modelle
  from (
    select coalesce(modell, '(ohne Angabe)') as modell, count(*) as antworten,
           sum(kosten_mikro_usd) as kosten, round(avg(kosten_mikro_usd)) as je
    from public.chat_protokoll
    where status = 'ok' and erstellt_am >= v_ab
    group by 1
  ) as x;

  select coalesce(jsonb_agg(jsonb_build_object(
           'version', x.version, 'antworten', x.antworten,
           'kosten_mikro_usd', x.kosten, 'kosten_je_antwort_mikro_usd', x.je
         ) order by x.version desc), '[]'::jsonb)
  into v_anweisungen
  from (
    select coalesce(anweisung_version, '(ohne Angabe)') as version, count(*) as antworten,
           sum(kosten_mikro_usd) as kosten, round(avg(kosten_mikro_usd)) as je
    from public.chat_protokoll
    where status = 'ok' and erstellt_am >= v_ab
    group by 1
  ) as x;

  return jsonb_build_object(
    'zeitraum_tage', tage,
    'stand',         now(),
    'kosten',        v_kosten,
    'kennzahlen',    v_kennzahlen,
    'gespraeche',    v_gespraeche,
    'status',        v_status,
    'verlauf',       v_verlauf,
    'seiten',        v_seiten,
    'geraete',       v_geraete,
    'modelle',       v_modelle,
    'anweisungen',   v_anweisungen
  );
end;
$$;

-- Rechte wie in Teil 12: nur Angemeldete dürfen aufrufen (Nicht-Admins
-- bekommen EB_ZUGRIFF), Besucher gar nicht.
revoke all     on function public.chat_auswerten(integer) from public, anon, authenticated;
grant  execute on function public.chat_auswerten(integer) to   authenticated;

commit;


-- =====================================================================
-- 14. KONTAKTFORMULAR: ANFRAGEN (datenmodell.md v1.9, E51–E56, Ä37–Ä39)
-- =====================================================================
-- Tabelle kontaktanfragen: Will jemand im Chat einen Menschen sprechen,
-- zeigt das Chatfenster ein Formular. Die Funktion „chat“ prüft die
-- Angaben und trägt sie ein (Rolle service_role). Gelesen und im Status
-- geändert werden sie NUR vom Admin (Verwaltung, Tab „Chatbot“).
-- Nur NEUE Tabelle: keine vorhandene Tabelle, Spalte, Regel oder Zeile
-- wird angefasst. Wiederholbar. Kein drop table, kein truncate.
-- Zwei Schlösser: Rechte (14.2) und Row Level Security (14.3).

begin;

-- 14.1 Tabelle (Kap. 6.12, Ä37)
create table if not exists public.kontaktanfragen (
  anfrage_id    bigint      generated always as identity primary key,
  erstellt_am   timestamptz not null default now(),
  gespraech_id  uuid        not null,   -- nur zum Zählen (Mengenbremse), keine Verbindung zu einem Konto
  name          text        not null,
  email         text        not null,
  anliegen      text        not null,
  bestellnummer text,                   -- nur ein Textfeld, wird NICHT gegen bestellungen geprüft (E53)
  status        text        not null default 'neu',
  erledigt_am   timestamptz,

  constraint kontaktanfragen_name_laenge
    check (char_length(name) between 2 and 80),
  -- einfaches Format: ein @, keine Leerzeichen, ein Punkt nach dem @
  constraint kontaktanfragen_email_format
    check (char_length(email) between 5 and 200
           and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  constraint kontaktanfragen_anliegen_laenge
    check (char_length(anliegen) between 10 and 1000),
  constraint kontaktanfragen_bestellnummer_format
    check (bestellnummer is null
           or (char_length(bestellnummer) between 1 and 30
               and bestellnummer ~ '^[A-Za-z0-9 -]+$')),
  constraint kontaktanfragen_status
    check (status in ('neu', 'erledigt')),
  -- erledigt gehört zusammen mit einem Zeitpunkt, neu ohne (Grundlage der Löschfrist, E55)
  constraint kontaktanfragen_erledigt_zu_status
    check ((status = 'neu'      and erledigt_am is null)
        or (status = 'erledigt' and erledigt_am is not null))
);

-- Zählen für die Mengenbremse (E56), Sortieren in der Verwaltung, Löschauftrag (14.5)
create index if not exists kontaktanfragen_erstellt_am_idx
  on public.kontaktanfragen (erstellt_am);
create index if not exists kontaktanfragen_gespraech_idx
  on public.kontaktanfragen (gespraech_id, erstellt_am);
create index if not exists kontaktanfragen_status_idx
  on public.kontaktanfragen (status, erstellt_am);

-- 14.2 Schloss 1 – Rechte (Ä38, E54)
-- Erst ALLES entziehen, dann genau das Nötige vergeben:
--   service_role (Funktion „chat“)  lesen (zählen) und eintragen
--   authenticated                   lesen und NUR status/erledigt_am ändern
--                                   (die Regeln in 14.3 lassen nur den Admin durch)
--   anon (Besucher)                 gar nichts
-- Löschen darf niemand über die Website; gelöscht wird nur durch den Auftrag in 14.5.
revoke all on table public.kontaktanfragen from public, anon, authenticated;
revoke all on table public.kontaktanfragen from service_role;
grant select, insert on public.kontaktanfragen to service_role;
grant select on public.kontaktanfragen to authenticated;
grant update (status, erledigt_am) on public.kontaktanfragen to authenticated;

-- 14.3 Schloss 2 – Zugriffsregeln (Row Level Security)
-- Eingeschaltet. Nur der Admin kommt durch: Ein angemeldeter Kunde sieht
-- 0 Zeilen und ändert 0 Zeilen (blockierte Änderungen melden keinen Fehler).
-- service_role umgeht die Regeln (Supabase-Standard).
-- (select ...) um den Aufruf: wird nur einmal je Abfrage ausgewertet.
alter table public.kontaktanfragen enable row level security;

drop policy if exists "Kontaktanfragen Admin liest" on public.kontaktanfragen;
create policy "Kontaktanfragen Admin liest"
  on public.kontaktanfragen
  for select
  to authenticated
  using ((select public.ist_admin()));

drop policy if exists "Kontaktanfragen Admin ändert Status" on public.kontaktanfragen;
create policy "Kontaktanfragen Admin ändert Status"
  on public.kontaktanfragen
  for update
  to authenticated
  using ((select public.ist_admin()))
  with check ((select public.ist_admin()));

-- 14.4 (bewusst keine Regel für insert und delete) Eintragen nur über die
-- Funktion „chat“, Löschen nur durch den Auftrag in 14.5 (E54, E55).

-- 14.5 Täglicher Löschauftrag (E55, Ä39)
-- Wie Teil 8.6 und 11.5 (pg_cron, Zeit des Servers = UTC). Läuft um 03:35 Uhr.
-- Löscht NUR aus kontaktanfragen: erledigte nach 30 Tagen (ab erledigt_am),
-- offene nach 90 Tagen (ab erstellt_am). Gibt es den Auftrag schon, wird er
-- ersetzt (wiederholbar). Die Fristen sind Demo-Annahmen.
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'kontaktanfragen-nach-frist-loeschen',
  '35 3 * * *',
  $job$delete from public.kontaktanfragen
       where (status = 'erledigt' and erledigt_am < now() - interval '30 days')
          or (status = 'neu'      and erstellt_am < now() - interval '90 days')$job$
);

commit;


-- =====================================================================
-- 15. BANNER (datenmodell.md Version 1.10, E57–E63, Kap. 6.13 und 22.13)
-- =====================================================================
-- CMS light, Baustein B: Ein kurzer Hinweisstreifen, den der Admin in der
-- Verwaltung pflegt. Besucher sehen höchstens EIN aktuelles Banner.
-- „Aktuell“ heißt: aktiv UND Start erreicht UND Ende nicht überschritten.
-- Das prüft die Datenbank bei jeder Anfrage mit now() (E59), nicht der Browser.
-- Nur NEUE Tabelle, Funktion und Sicht: keine vorhandene Tabelle, Spalte,
-- Regel oder Zeile wird angefasst. Wiederholbar. Kein drop table, kein
-- truncate, kein Cron-Auftrag. Zwei Schlösser: Rechte (15.2) und Row Level
-- Security (15.3).

begin;

-- 15.1 Tabelle (Kap. 6.13, Ä44)
create table if not exists public.banner (
  banner_id    integer     generated always as identity primary key,
  text         text        not null,
  link_text    text,
  link_ziel    text,
  design       text        not null default 'ink',
  prioritaet   integer     not null default 0,
  start_am     timestamptz not null default now(),
  ende_am      timestamptz,
  aktiv        boolean     not null default false,   -- false = Entwurf, nie öffentlich (E59)
  erstellt_am  timestamptz not null default now(),
  geaendert_am timestamptz not null default now(),

  -- nur Text: 5 bis 120 Zeichen, ohne Leerraum am Rand, ohne Zeilenumbruch
  -- und ohne spitze Klammern (zusätzliche Sicherheit, ausgegeben wird ohnehin
  -- nur mit textContent, E60)
  constraint banner_text_laenge
    check (char_length(text) between 5 and 120
           and text = btrim(text)
           and text !~ '[\n\r<>]'),
  constraint banner_link_text_laenge
    check (link_text is null
           or (char_length(link_text) between 2 and 40
               and link_text = btrim(link_text)
               and link_text !~ '[\n\r<>]')),
  -- Ziel nur relativ (kleine Buchstaben, Ziffern, / _ . -, endet auf .html,
  -- optional ?Teil und #Anker, nie „..“) oder https://… (E60).
  -- Nicht erlaubt: javascript:, data:, http://, //host, Leerzeichen.
  constraint banner_link_ziel_format
    check (link_ziel is null
           or (char_length(link_ziel) between 1 and 200
               and link_ziel !~ '\.\.'
               and (link_ziel ~ '^[a-z0-9][a-z0-9/_.-]*\.html(\?[a-z0-9=&_-]+)?(#[a-z0-9_-]+)?$'
                    or link_ziel ~ '^https://[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(/[A-Za-z0-9._~/?#=&%+-]*)?$'))),
  -- Linktext und Ziel gehören zusammen
  constraint banner_link_paar
    check ((link_text is null) = (link_ziel is null)),
  constraint banner_design
    check (design in ('ink', 'oxblood', 'blush')),
  constraint banner_prioritaet
    check (prioritaet between 0 and 100),
  constraint banner_zeitraum
    check (ende_am is null or ende_am > start_am)
);

-- 15.1b Zeitpunkt der letzten Änderung wird bei jeder Änderung von der
-- Datenbank gesetzt (nicht vom Browser). search_path leer = sicher.
create or replace function public.banner_geaendert_setzen()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.geaendert_am := now();
  return new;
end;
$$;

revoke all on function public.banner_geaendert_setzen() from public, anon, authenticated;

drop trigger if exists banner_geaendert on public.banner;
create trigger banner_geaendert
  before update on public.banner
  for each row
  execute function public.banner_geaendert_setzen();

-- 15.2 Schloss 1 – Rechte (Ä45, E61)
-- Erst ALLES entziehen, dann genau das Nötige vergeben:
--   anon, authenticated   lesen (die Regeln in 15.3 filtern die Zeilen)
--   authenticated         eintragen, ändern, löschen – die Regeln lassen
--                         nur den Admin durch; eintragen und ändern nur
--                         die redaktionellen Spalten, nie banner_id,
--                         erstellt_am oder geaendert_am
--   service_role          nichts (die Funktionen brauchen den Banner nicht)
revoke all on table public.banner from public, anon, authenticated;
revoke all on table public.banner from service_role;
grant select on public.banner to anon, authenticated;
grant insert (text, link_text, link_ziel, design, prioritaet, start_am, ende_am, aktiv)
  on public.banner to authenticated;
grant update (text, link_text, link_ziel, design, prioritaet, start_am, ende_am, aktiv)
  on public.banner to authenticated;
grant delete on public.banner to authenticated;

-- 15.3 Schloss 2 – Zugriffsregeln (Row Level Security)
-- Eingeschaltet. Besucher und Kunden sehen NUR aktuelle Zeilen und ändern
-- nichts (blockierte Änderungen melden bei update/delete keinen Fehler,
-- sondern ändern 0 Zeilen; ein verbotenes insert meldet einen Fehler).
-- Der Admin darf alles. Mehrere Regeln gelten zusammen mit „oder“.
-- (select ...) um den Aufruf: wird nur einmal je Abfrage ausgewertet.
alter table public.banner enable row level security;

drop policy if exists "Banner Besucher sehen aktuelle" on public.banner;
create policy "Banner Besucher sehen aktuelle"
  on public.banner
  for select
  to anon, authenticated
  using (aktiv
         and start_am <= now()
         and (ende_am is null or ende_am > now()));

drop policy if exists "Banner Admin liest alle" on public.banner;
create policy "Banner Admin liest alle"
  on public.banner
  for select
  to authenticated
  using ((select public.ist_admin()));

drop policy if exists "Banner Admin trägt ein" on public.banner;
create policy "Banner Admin trägt ein"
  on public.banner
  for insert
  to authenticated
  with check ((select public.ist_admin()));

drop policy if exists "Banner Admin ändert" on public.banner;
create policy "Banner Admin ändert"
  on public.banner
  for update
  to authenticated
  using ((select public.ist_admin()))
  with check ((select public.ist_admin()));

drop policy if exists "Banner Admin löscht" on public.banner;
create policy "Banner Admin löscht"
  on public.banner
  for delete
  to authenticated
  using ((select public.ist_admin()));

-- 15.4 Sicht für die Website (Ä46, E58, E59)
-- Höchstens eine Zeile und nur vier Spalten. Läuft mit den Rechten der
-- fragenden Person (security_invoker), die Regel aus 15.3 gilt also; die
-- Bedingung steht hier noch einmal, damit auch der Admin über die Sicht
-- nur das aktuelle Banner bekommt. Priorität gewinnt, bei Gleichstand der
-- neuere Eintrag. create or replace view: wiederholbar.
create or replace view public.banner_aktuell
with (security_invoker = true)
as
select
  b.text,
  b.link_text,
  b.link_ziel,
  b.design
from public.banner b
where b.aktiv
  and b.start_am <= now()
  and (b.ende_am is null or b.ende_am > now())
order by b.prioritaet desc, b.banner_id desc
limit 1;

revoke all    on public.banner_aktuell from public, anon, authenticated;
grant  select on public.banner_aktuell to   anon, authenticated;

commit;


-- =====================================================================
-- 16. PRODUKTFELDER (datenmodell.md Version 1.11, E64–E68, Kap. 6.2 und 22.14)
-- =====================================================================
-- CMS light, Baustein A: drei neue Spalten in produkte.
--   sortierung       Reihenfolge im Shop (kleiner = weiter vorn, Standard 100)
--   ist_neu          Marke „Neu“ auf Shop-Karte und Produktseite
--   ist_bestseller   Marke „Bestseller“ (redaktionell, keine Verkaufszahl)
-- Archivieren ist KEINE neue Spalte: verfuegbar = false (E65).
-- Nicht destruktiv: nur Spalten HINZUFÜGEN (add column if not exists),
-- Rechte ergänzen, Sicht hinten erweitern, einmalig die neue Spalte
-- sortierung vorbelegen. Kein drop, kein delete, keine vorhandene Spalte,
-- Regel oder Zeile (Preise, Namen, Bestellungen) wird geändert.
-- Die Zugriffsregeln (RLS) von produkte bleiben unverändert. Wiederholbar.

begin;

-- 16.1 Spalten (Kap. 6.2, Ä50). Bestehende Zeilen bekommen die Standardwerte.
alter table public.produkte add column if not exists sortierung      integer not null default 100;
alter table public.produkte add column if not exists ist_neu         boolean not null default false;
alter table public.produkte add column if not exists ist_bestseller  boolean not null default false;

-- Prüfregel nur anlegen, wenn es sie noch nicht gibt (wiederholbar)
do $$
begin
  if not exists (select 1 from pg_constraint
                 where conname = 'produkte_sortierung_bereich'
                   and conrelid = 'public.produkte'::regclass) then
    alter table public.produkte
      add constraint produkte_sortierung_bereich
      check (sortierung between 0 and 9999);
  end if;
end $$;

-- 16.2 Rechte (Ä51, E68): die drei Spalten zu den bisherigen ergänzen.
-- Welche ZEILEN geändert werden dürfen, regelt weiter allein die Zugriffsregel
-- „Admin ändert Produkte“ (ein Kunde ändert 0 Zeilen).
grant insert (sortierung, ist_neu, ist_bestseller) on public.produkte to authenticated;
grant update (sortierung, ist_neu, ist_bestseller) on public.produkte to authenticated;

-- 16.3 Sicht (Ä52, E68): Spalten nur HINTEN anfügen (create or replace view
-- erlaubt kein Umbenennen oder Entfernen). Alle bisherigen Spalten
-- bleiben unverändert; security_invoker bleibt an.
create or replace view public.shop_produkte
with (security_invoker = true)
as
select
  p.produkt_id,
  p.name,
  p.beschreibung,
  k.slug                                                      as kategorie_slug,
  p.produktart,
  p.abrechnungsart,
  p.abrechnungsintervall,
  p.preis_cent                                                as netto_cent,
  19.00::numeric(5, 2)                                        as mwst_satz,
  round(p.preis_cent * (100 + 19.00) / 100)::integer          as brutto_cent,
  (round(p.preis_cent * (100 + 19.00) / 100) - p.preis_cent)::integer as steuer_cent,
  p.verfuegbar,
  p.sortierung,
  p.ist_neu,
  p.ist_bestseller
from public.produkte p
join public.kategorien k on k.kategorie_id = p.kategorie_id;

-- Rechte der Sicht wie bisher (erst entziehen, dann Lesen)
revoke all    on public.shop_produkte from anon, authenticated;
grant  select on public.shop_produkte to   anon, authenticated;

-- 16.4 Einmalige Vorbelegung der Reihenfolge (Ä53, E66)
-- Nur dort, wo noch der Standardwert 100 steht: Eine später im Admin
-- geänderte Reihenfolge wird bei einem zweiten Lauf NICHT überschrieben.
-- Das ändert ausschließlich die neue Spalte sortierung.
update public.produkte p
set    sortierung = v.reihenfolge
from (
  values
    ('EquiBill Manage – Basic',        10),
    ('EquiBill Manage – Professional', 11),
    ('EquiBill Manage – Business',     12),
    ('Tournament Planner',             20),
    ('Rider Portfolio',                30),
    ('Horse Portfolio',                40),
    ('Social Media Kit',               50),
    ('Equestrian Business Kit',        60)
) as v (name, reihenfolge)
where p.name = v.name
  and p.sortierung = 100;

commit;


-- =====================================================================
-- 17. FAQ (datenmodell.md Version 1.12, E69–E74, Kap. 6.14 und 22.15)
-- =====================================================================
-- CMS light, Baustein C: Die häufigen Fragen von Startseite und
-- Software-Seite pflegt der Admin in der Verwaltung. Besucher sehen nur
-- Zeilen mit sichtbar = true (E71).
-- Nur NEUE Tabelle, Funktion und Sicht: keine vorhandene Tabelle, Spalte,
-- Regel oder Zeile wird angefasst. Wiederholbar. Kein drop table, kein
-- truncate, kein Cron-Auftrag. Zwei Schlösser: Rechte (17.2) und Row Level
-- Security (17.3). Die Startdaten stehen in seed.sql (nach diesem Teil).

begin;

-- 17.1 Tabelle (Kap. 6.14, Ä57)
create table if not exists public.faq_eintraege (
  faq_id       integer     generated always as identity primary key,
  seite        text        not null,
  frage        text        not null,
  antwort      text        not null,
  link_text    text,
  link_ziel    text,
  sortierung   integer     not null default 100,
  sichtbar     boolean     not null default false,   -- false = Entwurf, nie öffentlich (E71)
  erstellt_am  timestamptz not null default now(),
  geaendert_am timestamptz not null default now(),

  -- feste Liste der Seiten (E70)
  constraint faq_seite
    check (seite in ('startseite', 'software')),
  -- Frage: einzeilig, 5 bis 200 Zeichen, ohne Leerraum am Rand, ohne spitze Klammern
  constraint faq_frage_laenge
    check (char_length(frage) between 5 and 200
           and frage = btrim(frage)
           and frage !~ '[\n\r<>]'),
  -- Antwort: 5 bis 1000 Zeichen, Absätze (Zeilenumbruch) erlaubt, keine spitzen
  -- Klammern (zusätzliche Sicherheit, ausgegeben wird nur mit textContent, E72)
  constraint faq_antwort_laenge
    check (char_length(antwort) between 5 and 1000
           and antwort = btrim(antwort)
           and antwort !~ '[<>]'),
  constraint faq_link_text_laenge
    check (link_text is null
           or (char_length(link_text) between 2 and 40
               and link_text = btrim(link_text)
               and link_text !~ '[\n\r<>]')),
  -- Ziel nur relativ (kleine Buchstaben, Ziffern, / _ . -, endet auf .html,
  -- optional ?Teil und #Anker, nie „..“) oder https://… – wie beim Banner (E72).
  constraint faq_link_ziel_format
    check (link_ziel is null
           or (char_length(link_ziel) between 1 and 200
               and link_ziel !~ '\.\.'
               and (link_ziel ~ '^[a-z0-9][a-z0-9/_.-]*\.html(\?[a-z0-9=&_-]+)?(#[a-z0-9_-]+)?$'
                    or link_ziel ~ '^https://[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(/[A-Za-z0-9._~/?#=&%+-]*)?$'))),
  constraint faq_link_paar
    check ((link_text is null) = (link_ziel is null)),
  constraint faq_sortierung
    check (sortierung between 0 and 9999)
);

-- 17.1b Zeitpunkt der letzten Änderung setzt die Datenbank (nicht der Browser).
create or replace function public.faq_geaendert_setzen()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.geaendert_am := now();
  return new;
end;
$$;

revoke all on function public.faq_geaendert_setzen() from public, anon, authenticated;

drop trigger if exists faq_geaendert on public.faq_eintraege;
create trigger faq_geaendert
  before update on public.faq_eintraege
  for each row
  execute function public.faq_geaendert_setzen();

-- 17.2 Schloss 1 – Rechte (Ä58, E71)
-- Erst ALLES entziehen, dann genau das Nötige vergeben:
--   anon, authenticated   lesen (die Regeln in 17.3 filtern die Zeilen)
--   authenticated         eintragen, ändern, löschen – die Regeln lassen nur
--                         den Admin durch; eintragen und ändern nur die
--                         redaktionellen Spalten, nie faq_id, erstellt_am
--                         oder geaendert_am
--   service_role          nichts
revoke all on table public.faq_eintraege from public, anon, authenticated;
revoke all on table public.faq_eintraege from service_role;
grant select on public.faq_eintraege to anon, authenticated;
grant insert (seite, frage, antwort, link_text, link_ziel, sortierung, sichtbar)
  on public.faq_eintraege to authenticated;
grant update (seite, frage, antwort, link_text, link_ziel, sortierung, sichtbar)
  on public.faq_eintraege to authenticated;
grant delete on public.faq_eintraege to authenticated;

-- 17.3 Schloss 2 – Zugriffsregeln (Row Level Security)
-- Besucher und Kunden sehen NUR sichtbare Zeilen und ändern nichts (blockierte
-- Änderungen melden bei update/delete keinen Fehler, sondern ändern 0 Zeilen;
-- ein verbotenes insert meldet einen Fehler). Der Admin darf alles.
alter table public.faq_eintraege enable row level security;

drop policy if exists "FAQ Besucher sehen sichtbare" on public.faq_eintraege;
create policy "FAQ Besucher sehen sichtbare"
  on public.faq_eintraege
  for select
  to anon, authenticated
  using (sichtbar);

drop policy if exists "FAQ Admin liest alle" on public.faq_eintraege;
create policy "FAQ Admin liest alle"
  on public.faq_eintraege
  for select
  to authenticated
  using ((select public.ist_admin()));

drop policy if exists "FAQ Admin trägt ein" on public.faq_eintraege;
create policy "FAQ Admin trägt ein"
  on public.faq_eintraege
  for insert
  to authenticated
  with check ((select public.ist_admin()));

drop policy if exists "FAQ Admin ändert" on public.faq_eintraege;
create policy "FAQ Admin ändert"
  on public.faq_eintraege
  for update
  to authenticated
  using ((select public.ist_admin()))
  with check ((select public.ist_admin()));

drop policy if exists "FAQ Admin löscht" on public.faq_eintraege;
create policy "FAQ Admin löscht"
  on public.faq_eintraege
  for delete
  to authenticated
  using ((select public.ist_admin()));

-- 17.4 Sicht für die Website (Ä59, E70, E71)
-- Fünf Spalten, nur sichtbare Zeilen, sortiert nach Seite, Reihenfolge und
-- Nummer. Läuft mit den Rechten der fragenden Person (security_invoker);
-- die Bedingung steht hier noch einmal, damit auch der Admin über die Sicht
-- nur Sichtbares bekommt. create or replace view: wiederholbar.
create or replace view public.faq_sichtbar
with (security_invoker = true)
as
select
  f.seite,
  f.frage,
  f.antwort,
  f.link_text,
  f.link_ziel
from public.faq_eintraege f
where f.sichtbar
order by f.seite, f.sortierung, f.faq_id;

revoke all    on public.faq_sichtbar from public, anon, authenticated;
grant  select on public.faq_sichtbar to   anon, authenticated;
-- service_role bekommt von Supabase standardmäßig Reste (REFERENCES, TRIGGER, TRUNCATE) auf neue Sichten; hier ausdrücklich entzogen (22.15: service_role nichts)
revoke all    on public.faq_sichtbar from service_role;

commit;


-- =====================================================================
-- 18. EINSTELLUNGEN (datenmodell.md Version 1.13, E75–E80, Kap. 6.15 und 22.16)
-- =====================================================================
-- CMS light, Baustein D: Drei feste Einstellungen für den Fuß der Website
-- (Demo-Hinweis, Kontakt-E-Mail, Zusatzzeile). Alle Werte sind öffentlich
-- lesbar (E77). Eintragen und Löschen kann NIEMAND (nur die Startdaten in
-- seed.sql legen die drei Zeilen an); der Admin ändert nur die Spalte wert.
-- Nur NEUE Tabelle, Funktion: keine vorhandene Tabelle, Spalte, Regel oder
-- Zeile wird angefasst. Wiederholbar. Kein drop table, kein truncate, kein
-- Cron-Auftrag. Zwei Schlösser: Rechte (18.2) und Row Level Security (18.3).

begin;

-- 18.1 Tabelle (Kap. 6.15, Ä64)
create table if not exists public.einstellungen (
  schluessel   text        primary key,
  wert         text        not null,
  geaendert_am timestamptz not null default now(),

  -- feste Liste der Schlüssel (E76)
  constraint einstellungen_schluessel
    check (schluessel in ('demo_hinweis', 'kontakt_email', 'fuss_zusatz')),

  -- Regel je Schlüssel (E77, E78). Unbekannter Schlüssel = false.
  --   demo_hinweis  : 40 bis 400 Zeichen, einzeilig, keine spitzen Klammern, ohne
  --                   Leerraum am Rand, enthält „fiktiv“ und „demo“ (Pflichtangabe,
  --                   CLAUDE.md Kap. 9); nie leer
  --   kontakt_email : leer ODER eine E-Mail-Adresse (höchstens 120 Zeichen, genau ein @)
  --   fuss_zusatz   : leer ODER 3 bis 160 Zeichen, einzeilig, keine spitzen Klammern
  constraint einstellungen_wert
    check (
      case schluessel
        when 'demo_hinweis' then
          char_length(wert) between 40 and 400
          and wert = btrim(wert)
          and wert !~ '[\n\r<>]'
          and wert ~* 'fiktiv'
          and wert ~* 'demo'
        when 'kontakt_email' then
          wert = ''
          or (char_length(wert) <= 120
              and wert ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$')
        when 'fuss_zusatz' then
          wert = ''
          or (char_length(wert) between 3 and 160
              and wert = btrim(wert)
              and wert !~ '[\n\r<>]')
        else false
      end)
);

-- 18.1b Zeitpunkt der letzten Änderung setzt die Datenbank (nicht der Browser).
create or replace function public.einstellungen_geaendert_setzen()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.geaendert_am := now();
  return new;
end;
$$;

revoke all on function public.einstellungen_geaendert_setzen() from public, anon, authenticated;

drop trigger if exists einstellungen_geaendert on public.einstellungen;
create trigger einstellungen_geaendert
  before update on public.einstellungen
  for each row
  execute function public.einstellungen_geaendert_setzen();

-- 18.2 Schloss 1 – Rechte (Ä65, E77)
-- Erst ALLES entziehen, dann genau das Nötige vergeben:
--   anon, authenticated   lesen
--   authenticated         NUR die Spalte wert ändern (die Regel in 18.3 lässt nur den
--                         Admin durch); KEIN Recht zum Eintragen oder Löschen
--   service_role          nichts
revoke all on table public.einstellungen from public, anon, authenticated;
revoke all on table public.einstellungen from service_role;
grant select on public.einstellungen to anon, authenticated;
grant update (wert) on public.einstellungen to authenticated;

-- 18.3 Schloss 2 – Zugriffsregeln (Row Level Security)
-- Lesen darf jeder (alle Werte sind öffentlich, E77). Ändern nur der Admin.
-- Es gibt KEINE Regel zum Eintragen oder Löschen: beides ist doppelt verboten
-- (kein Recht, keine Regel).
alter table public.einstellungen enable row level security;

drop policy if exists "Einstellungen alle lesen" on public.einstellungen;
create policy "Einstellungen alle lesen"
  on public.einstellungen
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Einstellungen Admin ändert" on public.einstellungen;
create policy "Einstellungen Admin ändert"
  on public.einstellungen
  for update
  to authenticated
  using ((select public.ist_admin()))
  with check ((select public.ist_admin()));

commit;
