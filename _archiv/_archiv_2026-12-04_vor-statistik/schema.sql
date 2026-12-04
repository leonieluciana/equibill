-- =====================================================================
-- EquiBill – Datenbankschema für Supabase (schema.sql)
-- Stand: 03.12.2026 (Tag 48, Bonus) · Grundlage: datenmodell.md, Version 1.2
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

commit;
