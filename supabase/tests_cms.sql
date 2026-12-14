-- =====================================================================
-- EquiBill – Tests für das CMS light, Baustein B: Banner (schema.sql Teil 15)
-- Stand: 14.12.2026 · Grundlage: datenmodell.md, Version 1.10 (E57–E63)
-- Status: am 14.12.2026 ausgeführt, 15A–15D bestanden (datenmodell.md, Kap. 21,
-- Version 1.10). Vorher Teil 15 in schema.sql im SQL Editor ausführen.
--
-- WIE: Supabase > SQL Editor. Jeden Test einzeln einfügen und „Run“
-- drücken. Rolle unten rechts neben „Run“: bei allen Tests hier postgres
-- (die Tests wechseln selbst zu anon, Kunde und Admin).
--
-- Jeder Test meldet sein Ergebnis absichtlich als rote Fehlermeldung.
-- Dadurch wird alles rückgängig gemacht: Es bleiben KEINE Testdaten und
-- vorhandene Banner bleiben unverändert (Test 15D ändert nichts, nur lesen).
-- Nur erfundene Texte.
--
-- ERWARTET: Jede Zeile des Ergebnisses endet auf „ok“. Steht irgendwo
-- „FEHLER“, ist ein Schloss offen oder eine Regel zu weit: NICHT
-- weitermachen, sondern Claude die Ausgabe zeigen.
-- =====================================================================


-- ---------------------------------------------------------------------
-- TEST 15A · Rolle: postgres; wechselt selbst zu anon
-- Prüft, welches Banner Besucher sehen (Sicht banner_aktuell) und was sie
-- NICHT dürfen. Vorhandene Banner werden nur innerhalb des Tests
-- abgeschaltet (wird mit dem Test rückgängig gemacht).
-- Erwartet: Besucher sehen nur aktuelle Zeilen (Entwurf, Zukunft,
-- abgelaufen unsichtbar) · die Sicht liefert genau eines: höhere Priorität
-- gewinnt, bei Gleichstand das neuere · anon darf nicht eintragen, ändern,
-- löschen · der Trigger setzt „geaendert_am“.
-- ---------------------------------------------------------------------
do $test$
declare
  r  text := E'TESTERGEBNIS 15A (Start als ' || current_user || E')\n';
  n  integer;
  t  text;
  g  timestamptz;
  id1 integer;
begin
  update public.banner set aktiv = false;   -- nur im Test, wird zurückgerollt

  insert into public.banner (text, prioritaet, aktiv, start_am)
    values ('Aktuell niedrig', 1, true, now() - interval '1 hour') returning banner_id into id1;
  insert into public.banner (text, aktiv)
    values ('Entwurf nicht aktiv', false);
  insert into public.banner (text, aktiv, start_am)
    values ('Zukunft Banner', true, now() + interval '1 day');
  insert into public.banner (text, aktiv, start_am, ende_am)
    values ('Abgelaufen Banner', true, now() - interval '2 days', now() - interval '1 day');
  insert into public.banner (text, prioritaet, aktiv, start_am)
    values ('Gleichstand Alt', 5, true, now() - interval '1 hour');
  insert into public.banner (text, prioritaet, aktiv, start_am)
    values ('Gleichstand Neu', 5, true, now() - interval '1 hour');

  -- ===== Besucher (anon) =====
  set local role anon;
  begin
    select count(*) into n from public.banner;
    r := r || case when n = 3 then E'A1 anon sieht in der Tabelle genau die 3 aktuellen Zeilen: ok\n'
                   else 'A1 FEHLER, anon sieht ' || n || E' Zeilen (erwartet 3)\n' end;
  exception when others then r := r || 'A1 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*) into n from public.banner where text in ('Entwurf nicht aktiv', 'Zukunft Banner', 'Abgelaufen Banner');
    r := r || case when n = 0 then E'A2 Entwurf, Zukunft und abgelaufen sind unsichtbar: ok\n'
                   else 'A2 FEHLER, anon sieht ' || n || E' unzulässige Zeilen\n' end;
  exception when others then r := r || 'A2 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*), min(text) into n, t from public.banner_aktuell;
    r := r || case when n = 1 and t = 'Gleichstand Neu' then E'A3 Sicht liefert 1 Zeile, bei Gleichstand das neuere: ok\n'
                   else 'A3 FEHLER, Sicht liefert ' || n || ' Zeilen, Text ' || coalesce(t, 'NULL') || E'\n' end;
  exception when others then r := r || 'A3 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.banner (text) values ('Hallo Welt Test');
    r := r || E'A4 anon Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'A4 anon Eintragen verboten: ok\n';
            when others then r := r || 'A4 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.banner set text = 'Gehackt Banner';
    r := r || E'A5 anon Ändern: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'A5 anon Ändern verboten: ok\n';
            when others then r := r || 'A5 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.banner;
    r := r || E'A6 anon Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'A6 anon Löschen verboten: ok\n';
            when others then r := r || 'A6 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== Priorität und Ersatz, als postgres geändert, als anon gelesen =====
  update public.banner set aktiv = false where text = 'Gleichstand Neu';
  set local role anon;
  select min(text) into t from public.banner_aktuell;
  r := r || case when t = 'Gleichstand Alt' then E'A7 ohne „Neu“ gewinnt „Alt“: ok\n'
                 else 'A7 FEHLER, Sicht zeigt ' || coalesce(t, 'NULL') || E'\n' end;
  reset role;

  update public.banner set prioritaet = 50 where banner_id = id1;
  set local role anon;
  select min(text) into t from public.banner_aktuell;
  r := r || case when t = 'Aktuell niedrig' then E'A8 höhere Priorität (50) gewinnt: ok\n'
                 else 'A8 FEHLER, Sicht zeigt ' || coalesce(t, 'NULL') || E'\n' end;
  reset role;

  update public.banner set ende_am = now() + interval '1 hour' where banner_id = id1;
  set local role anon;
  select count(*) into n from public.banner_aktuell where text = 'Aktuell niedrig';
  r := r || case when n = 1 then E'A9 Ende in der Zukunft: noch sichtbar: ok\n'
                 else 'A9 FEHLER, Banner mit Ende in der Zukunft fehlt' || E'\n' end;
  reset role;

  -- ===== Trigger geaendert_am =====
  update public.banner set geaendert_am = now() - interval '1 day' where banner_id = id1;
  -- (geaendert_am wird vom Trigger bei jedem update überschrieben, auch hier)
  select geaendert_am into g from public.banner where banner_id = id1;
  r := r || case when g > now() - interval '1 minute' then E'A10 Trigger setzt geaendert_am bei jeder Änderung: ok\n'
                 else 'A10 FEHLER, geaendert_am ist ' || g::text || E'\n' end;

  raise exception '%', r;
end $test$;
rollback;


-- ---------------------------------------------------------------------
-- TEST 15B · Rolle: postgres; wechselt selbst zu Kunde und Admin
-- „Kunde“ ist eine erfundene Konto-Nummer, die in keiner Tabelle steht
-- (angemeldet, aber nicht Admin); „Admin“ ist das echte Admin-Konto aus
-- der Tabelle kunden. Es werden keine Namen oder Adressen ausgegeben.
-- Erwartet: Kunde sieht nur aktuelle Zeilen, trägt nichts ein, ändert und
-- löscht 0 Zeilen · Admin sieht alle, trägt ein, ändert und löscht, aber
-- kann banner_id, erstellt_am und geaendert_am nicht selbst setzen.
-- ---------------------------------------------------------------------
do $test$
declare
  r      text := E'TESTERGEBNIS 15B (Start als ' || current_user || E')\n';
  adm    uuid;
  kunde  uuid := gen_random_uuid();
  n      integer;
begin
  select konto_id into adm from public.kunden where rolle = 'admin' and konto_id is not null limit 1;
  if adm is null then
    raise exception 'Kein Admin-Konto gefunden: Test nicht möglich';
  end if;

  update public.banner set aktiv = false;   -- nur im Test, wird zurückgerollt
  insert into public.banner (text, aktiv, start_am)
    values ('Aktuell sichtbar', true, now() - interval '1 hour');
  insert into public.banner (text, aktiv)
    values ('Entwurf versteckt', false);
  insert into public.banner (text, aktiv, start_am)
    values ('Zukunft versteckt', true, now() + interval '1 day');

  -- ===== angemeldeter Kunde (nicht Admin) =====
  perform set_config('request.jwt.claim.sub', kunde::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', kunde::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.banner;
    r := r || case when n = 1 then E'B1 Kunde sieht nur die 1 aktuelle Zeile: ok\n'
                   else 'B1 FEHLER, Kunde sieht ' || n || E' Zeilen (erwartet 1)\n' end;
  exception when others then r := r || 'B1 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.banner (text) values ('Kunde schreibt Test');
    r := r || E'B2 Kunde Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'B2 Kunde Eintragen verboten: ok\n';
            when others then r := r || 'B2 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.banner set text = 'Gehackt vom Kunden';
    get diagnostics n = row_count;
    r := r || case when n = 0 then E'B3 Kunde ändert 0 Zeilen: ok\n'
                   else 'B3 FEHLER, Kunde änderte ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'B3 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.banner;
    get diagnostics n = row_count;
    r := r || case when n = 0 then E'B4 Kunde löscht 0 Zeilen: ok\n'
                   else 'B4 FEHLER, Kunde löschte ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'B4 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*) into n from public.banner_aktuell;
    r := r || case when n = 1 then E'B5 Kunde bekommt über die Sicht 1 Zeile: ok\n'
                   else 'B5 FEHLER, Sicht liefert ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'B5 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== Admin =====
  perform set_config('request.jwt.claim.sub', adm::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', adm::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.banner;
    r := r || case when n >= 3 then E'B6 Admin sieht alle Zeilen, auch Entwurf und Zukunft: ok\n'
                   else 'B6 FEHLER, Admin sieht ' || n || E' Zeilen (erwartet mindestens 3)\n' end;
  exception when others then r := r || 'B6 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*) into n from public.banner_aktuell;
    r := r || case when n = 1 then E'B7 Admin bekommt über die Sicht nur 1 Zeile: ok\n'
                   else 'B7 FEHLER, Sicht liefert ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'B7 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.banner (text, link_text, link_ziel, design, prioritaet)
    values ('Admin legt an Test', 'Zum Shop', 'shop.html', 'oxblood', 3);
    r := r || E'B8 Admin trägt ein: ok\n';
  exception when others then r := r || 'B8 FEHLER: ' || sqlerrm || E'\n'; end;
  begin
    update public.banner set aktiv = true, text = 'Admin ändert Test' where text = 'Admin legt an Test';
    get diagnostics n = row_count;
    r := r || case when n = 1 then E'B9 Admin ändert genau 1 Zeile: ok\n'
                   else 'B9 FEHLER, Admin änderte ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'B9 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.banner set banner_id = 99999 where text = 'Admin ändert Test';
    r := r || E'B10 Admin ändert banner_id: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'B10 Admin kann banner_id nicht ändern: ok\n';
            when others then r := r || 'B10 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.banner set erstellt_am = now() - interval '5 years' where text = 'Admin ändert Test';
    r := r || E'B11 Admin ändert erstellt_am: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'B11 Admin kann erstellt_am nicht ändern: ok\n';
            when others then r := r || 'B11 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.banner set geaendert_am = now() - interval '5 years' where text = 'Admin ändert Test';
    r := r || E'B12 Admin ändert geaendert_am: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'B12 Admin kann geaendert_am nicht ändern: ok\n';
            when others then r := r || 'B12 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.banner where text = 'Admin ändert Test';
    get diagnostics n = row_count;
    r := r || case when n = 1 then E'B13 Admin löscht genau 1 Zeile: ok\n'
                   else 'B13 FEHLER, Admin löschte ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'B13 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  raise exception '%', r;
end $test$;
rollback;


-- ---------------------------------------------------------------------
-- TEST 15C · Rolle: postgres · Prüfregeln der Tabelle
-- Jeder Fall wird versucht und meldet, ob er angenommen oder abgelehnt
-- wurde. „fail“ = muss abgelehnt werden, „ok“ = muss angenommen werden.
-- Erwartet: jede Zeile endet auf „ok“.
-- ---------------------------------------------------------------------
do $test$
declare
  r text := E'TESTERGEBNIS 15C (Start als ' || current_user || E')\n';
  f record;
begin
  for f in
    select * from (values
      ('C01 Text zu kurz (4 Zeichen)',        $q$insert into public.banner (text) values ('abcd')$q$, 'fail'),
      ('C02 Text zu lang (121 Zeichen)',      $q$insert into public.banner (text) values (repeat('a', 121))$q$, 'fail'),
      ('C03 Text mit spitzer Klammer',        $q$insert into public.banner (text) values ('Hallo <b>Welt</b>')$q$, 'fail'),
      ('C04 Text mit Zeilenumbruch',          $q$insert into public.banner (text) values (E'Hallo\nWelt')$q$, 'fail'),
      ('C05 Text mit Leerraum am Rand',       $q$insert into public.banner (text) values (' Hallo Welt ')$q$, 'fail'),
      ('C06 Text fehlt',                      $q$insert into public.banner (aktiv) values (true)$q$, 'fail'),
      ('C07 Link javascript:',                $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Mehr', 'javascript:alert(1)')$q$, 'fail'),
      ('C08 Link http:// (nicht https)',      $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Mehr', 'http://example.com/x')$q$, 'fail'),
      ('C09 Link mit „..“',                   $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Mehr', '../index.html')$q$, 'fail'),
      ('C10 Link //fremde-adresse',           $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Mehr', '//evil.example/x')$q$, 'fail'),
      ('C11 Link mit Großbuchstaben',         $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Mehr', 'Shop.html')$q$, 'fail'),
      ('C12 Link ohne .html',                 $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Mehr', 'shop')$q$, 'fail'),
      ('C13 Link mit Leerzeichen',            $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Mehr', 'shop .html')$q$, 'fail'),
      ('C14 Linktext ohne Ziel',              $q$insert into public.banner (text, link_text) values ('Hallo Welt', 'Mehr')$q$, 'fail'),
      ('C15 Ziel ohne Linktext',              $q$insert into public.banner (text, link_ziel) values ('Hallo Welt', 'shop.html')$q$, 'fail'),
      ('C16 Linktext zu kurz (1 Zeichen)',    $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'M', 'shop.html')$q$, 'fail'),
      ('C17 Design unbekannt',                $q$insert into public.banner (text, design) values ('Hallo Welt', 'rot')$q$, 'fail'),
      ('C18 Priorität 101',                   $q$insert into public.banner (text, prioritaet) values ('Hallo Welt', 101)$q$, 'fail'),
      ('C19 Priorität −1',                    $q$insert into public.banner (text, prioritaet) values ('Hallo Welt', -1)$q$, 'fail'),
      ('C20 Ende vor Start',                  $q$insert into public.banner (text, start_am, ende_am) values ('Hallo Welt', now(), now() - interval '1 hour')$q$, 'fail'),
      ('C21 Ende gleich Start',               $q$insert into public.banner (text, start_am, ende_am) values ('Hallo Welt', now(), now())$q$, 'fail'),
      ('O01 nur Text',                        $q$insert into public.banner (text) values ('Hallo Welt')$q$, 'ok'),
      ('O02 Text mit genau 120 Zeichen',      $q$insert into public.banner (text) values (repeat('a', 120))$q$, 'ok'),
      ('O03 Link mit Abfrage und Anker',      $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Zum Shop', 'shop.html?kategorie=design#produkte')$q$, 'ok'),
      ('O04 Link auf Produktseite',           $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Ansehen', 'produkte/tournament-planner.html')$q$, 'ok'),
      ('O05 Link nur mit Anker',              $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Tarife', 'software.html#tarife')$q$, 'ok'),
      ('O06 Link https',                      $q$insert into public.banner (text, link_text, link_ziel) values ('Hallo Welt', 'Mehr', 'https://example.com/seite?x=1')$q$, 'ok'),
      ('O07 alle drei Designs und Priorität 100', $q$insert into public.banner (text, design, prioritaet) values ('Hallo Welt', 'blush', 100), ('Hallo Welt', 'oxblood', 0), ('Hallo Welt', 'ink', 50)$q$, 'ok')
    ) as v(label, stmt, erwartet)
  loop
    begin
      execute f.stmt;
      if f.erwartet = 'ok' then
        r := r || f.label || E': angenommen: ok\n';
      else
        r := r || f.label || E': FEHLER, wurde angenommen\n';
      end if;
    exception
      when check_violation or not_null_violation then
        if f.erwartet = 'fail' then
          r := r || f.label || E': abgelehnt: ok\n';
        else
          r := r || f.label || E': FEHLER, wurde abgelehnt\n';
        end if;
      when others then
        r := r || f.label || ': anderer Fehler: ' || sqlerrm || E'\n';
    end;
  end loop;

  raise exception '%', r;
end $test$;
rollback;


-- ---------------------------------------------------------------------
-- TEST 15D · Rolle: postgres · nur LESEN
-- Erwartet:
--   1. banner: rls_an = true
--   2. Rechte (Zeile für Zeile): anon nur SELECT; authenticated SELECT,
--      INSERT, UPDATE, DELETE; service_role und PUBLIC gar nichts
--      (Spaltenrechte für INSERT/UPDATE stehen unter Punkt 3)
--   3. Spaltenrechte für authenticated: genau text, link_text, link_ziel,
--      design, prioritaet, start_am, ende_am, aktiv (INSERT und UPDATE);
--      NICHT banner_id, erstellt_am, geaendert_am
--   4. fünf Regeln (policies) und der Trigger banner_geaendert
--   5. Die Sicht hat security_invoker=true
-- ---------------------------------------------------------------------
select relname, relrowsecurity as rls_an
from pg_class
where oid = 'public.banner'::regclass;

select grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'banner'
order by grantee, privilege_type;

select grantee, privilege_type, column_name
from information_schema.column_privileges
where table_schema = 'public' and table_name = 'banner'
  and grantee in ('authenticated', 'anon', 'service_role')
  and privilege_type in ('INSERT', 'UPDATE')
order by privilege_type, column_name, grantee;

select policyname, cmd, roles
from pg_policies
where schemaname = 'public' and tablename = 'banner'
order by policyname;

select tgname, tgenabled
from pg_trigger
where tgrelid = 'public.banner'::regclass and not tgisinternal;

select relname, reloptions
from pg_class
where oid = 'public.banner_aktuell'::regclass;


-- =====================================================================
-- BAUSTEIN A: PRODUKTFELDER (schema.sql Teil 16, datenmodell.md 1.11, E64–E68)
-- Status: am 14.12.2026 ausgeführt, 16V, 16A, 16B, 16C bestanden (datenmodell.md,
-- Kap. 21, Version 1.11).
-- Reihenfolge: 1. Test 16V (VORHER) ausführen und die Zeile notieren
--              2. schema.sql Teil 16 ausführen
--              3. Test 16V (NACHHER) ausführen: Zeile muss GLEICH sein
--              4. Tests 16A, 16B, 16C
-- Rolle bei allen: postgres. 16B und 16C melden ihr Ergebnis als rote
-- Fehlermeldung und lassen keine Daten zurück.
-- =====================================================================


-- ---------------------------------------------------------------------
-- TEST 16V · Rolle: postgres · nur LESEN · VORHER und NACHHER
-- Beweist, dass Teil 16 vorhandene Produkte, Preise und Bestellungen
-- nicht verändert. Erwartet: vor und nach Teil 16 stehen in allen fünf
-- Spalten dieselben Werte (die Prüfsumme umfasst Name, Beschreibung,
-- Preis, Kategorie, Art, Abrechnung und „verfuegbar“, NICHT die neuen
-- Spalten).
-- ---------------------------------------------------------------------
select
  count(*)        as produkte,
  sum(preis_cent) as preissumme,
  md5(string_agg(concat_ws('|', produkt_id, name, coalesce(beschreibung, ''), preis_cent,
                           kategorie_id, produktart, abrechnungsart,
                           coalesce(abrechnungsintervall, ''), verfuegbar),
                 ',' order by produkt_id)) as pruefsumme,
  (select count(*) from public.bestellungen)       as bestellungen,
  (select count(*) from public.bestellpositionen)  as positionen
from public.produkte;


-- ---------------------------------------------------------------------
-- TEST 16A · Rolle: postgres · nur LESEN · eine Tabelle
-- Erwartet (Zeile für Zeile, sortiert nach „pruefung“):
--   spalte ist_bestseller   boolean default false null:NO
--   spalte ist_neu          boolean default false null:NO
--   spalte sortierung       integer default 100 null:NO
--   regel produkte_sortierung_bereich   CHECK ((sortierung >= 0) AND (sortierung <= 9999))
--   sicht-spalte 12/13/14   sortierung, ist_neu, ist_bestseller (hinten)
--   recht INSERT authenticated … und recht UPDATE authenticated … für die
--     drei Spalten; KEINE Zeile „recht … anon …“
--   produkt 0010 … bis 0060: die 8 Produkte in der Reihenfolge Basic 10,
--     Professional 11, Business 12, Tournament Planner 20, Rider Portfolio 30,
--     Horse Portfolio 40, Social Media Kit 50, Equestrian Business Kit 60,
--     jeweils neu=false best=false (Ausnahme: im Admin schon geändert)
-- ---------------------------------------------------------------------
select 'spalte ' || column_name as pruefung,
       data_type || ' default ' || coalesce(column_default, '-') || ' null:' || is_nullable as ergebnis
from information_schema.columns
where table_schema = 'public' and table_name = 'produkte'
  and column_name in ('sortierung', 'ist_neu', 'ist_bestseller')
union all
select 'regel ' || conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'public.produkte'::regclass and conname = 'produkte_sortierung_bereich'
union all
select 'sicht-spalte ' || lpad(ordinal_position::text, 2, '0'), column_name
from information_schema.columns
where table_schema = 'public' and table_name = 'shop_produkte' and ordinal_position >= 12
union all
select 'recht ' || privilege_type || ' ' || grantee || ' ' || column_name, 'ja'
from information_schema.column_privileges
where table_schema = 'public' and table_name = 'produkte'
  and column_name in ('sortierung', 'ist_neu', 'ist_bestseller')
  and grantee in ('anon', 'authenticated')
  and privilege_type in ('INSERT', 'UPDATE')
union all
select 'produkt ' || lpad(sortierung::text, 4, '0') || ' ' || name,
       'neu=' || ist_neu || ' best=' || ist_bestseller || ' shop=' || verfuegbar
from public.produkte
order by 1;


-- ---------------------------------------------------------------------
-- TEST 16B · Rolle: postgres; wechselt selbst zu anon, Kunde und Admin
-- „Kunde“ ist eine erfundene Konto-Nummer (angemeldet, nicht Admin);
-- „Admin“ ist das echte Admin-Konto. Es werden keine Namen oder Adressen
-- ausgegeben. „Social Media Kit“ wird NUR im Test ausgeblendet
-- (archiviert) und mit dem Test zurückgerollt.
-- Erwartet: C1–C12 alle „ok“.
-- ---------------------------------------------------------------------
do $test$
declare
  r      text := E'TESTERGEBNIS 16B (Start als ' || current_user || E')\n';
  adm    uuid;
  kunde  uuid := gen_random_uuid();
  n      integer;
  n_verf integer;
begin
  select konto_id into adm from public.kunden where rolle = 'admin' and konto_id is not null limit 1;
  if adm is null then
    raise exception 'Kein Admin-Konto gefunden: Test nicht möglich';
  end if;

  update public.produkte set verfuegbar = false where name = 'Social Media Kit';   -- archiviert, nur im Test
  select count(*) into n_verf from public.produkte where verfuegbar;

  -- ===== Besucher (anon) =====
  set local role anon;
  begin
    select count(*) into n from public.shop_produkte;
    r := r || case when n = n_verf then E'C1 Besucher sieht über die Sicht genau die verfügbaren Produkte: ok\n'
                   else 'C1 FEHLER, Besucher sieht ' || n || ' statt ' || n_verf || E'\n' end;
  exception when others then r := r || 'C1 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*) into n from public.shop_produkte where name = 'Social Media Kit';
    r := r || case when n = 0 then E'C2 Archiviertes Produkt ist für Besucher unsichtbar: ok\n'
                   else 'C2 FEHLER, Besucher sieht das archivierte Produkt' || E'\n' end;
  exception when others then r := r || 'C2 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*) into n from public.shop_produkte where sortierung is null or ist_neu is null or ist_bestseller is null;
    r := r || case when n = 0 then E'C3 Neue Spalten sind nie leer: ok\n'
                   else 'C3 FEHLER, ' || n || E' Zeilen mit leeren neuen Spalten\n' end;
  exception when others then r := r || 'C3 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.produkte set ist_neu = true;
    r := r || E'C4 anon Ändern: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'C4 anon Ändern verboten: ok\n';
            when others then r := r || 'C4 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== angemeldeter Kunde (nicht Admin) =====
  perform set_config('request.jwt.claim.sub', kunde::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', kunde::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    update public.produkte set ist_neu = true, ist_bestseller = true;
    get diagnostics n = row_count;
    r := r || case when n = 0 then E'C5 Kunde ändert Kennzeichen bei 0 Produkten: ok\n'
                   else 'C5 FEHLER, Kunde änderte ' || n || E' Produkte\n' end;
  exception when others then r := r || 'C5 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.produkte set sortierung = 1;
    get diagnostics n = row_count;
    r := r || case when n = 0 then E'C6 Kunde ändert Sortierung bei 0 Produkten: ok\n'
                   else 'C6 FEHLER, Kunde änderte ' || n || E' Produkte\n' end;
  exception when others then r := r || 'C6 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*) into n from public.shop_produkte;
    r := r || case when n = n_verf then E'C7 Kunde sieht nur verfügbare Produkte: ok\n'
                   else 'C7 FEHLER, Kunde sieht ' || n || ' statt ' || n_verf || E'\n' end;
  exception when others then r := r || 'C7 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== Admin =====
  perform set_config('request.jwt.claim.sub', adm::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', adm::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.shop_produkte where name = 'Social Media Kit';
    r := r || case when n = 1 then E'C8 Admin sieht auch das archivierte Produkt: ok\n'
                   else 'C8 FEHLER, Admin sieht ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'C8 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.produkte set ist_neu = true, ist_bestseller = true, sortierung = 5
    where name = 'Tournament Planner';
    get diagnostics n = row_count;
    r := r || case when n = 1 then E'C9 Admin ändert genau 1 Produkt (Neu, Bestseller, Sortierung): ok\n'
                   else 'C9 FEHLER, Admin änderte ' || n || E' Produkte\n' end;
  exception when others then r := r || 'C9 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*) into n from public.shop_produkte
    where name = 'Tournament Planner' and ist_neu and ist_bestseller and sortierung = 5;
    r := r || case when n = 1 then E'C10 Die Sicht zeigt die neuen Werte: ok\n'
                   else 'C10 FEHLER, Sicht zeigt ' || n || E' passende Zeilen\n' end;
  exception when others then r := r || 'C10 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.produkte set sortierung = -1 where name = 'Tournament Planner';
    r := r || E'C11 Sortierung −1: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C11 Sortierung −1 abgelehnt: ok\n';
            when others then r := r || 'C11 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.produkte set sortierung = 10000 where name = 'Tournament Planner';
    r := r || E'C12 Sortierung 10000: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C12 Sortierung 10000 abgelehnt: ok\n';
            when others then r := r || 'C12 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  raise exception '%', r;
end $test$;
rollback;


-- ---------------------------------------------------------------------
-- TEST 16C · Rolle: postgres · Prüfregeln der neuen Spalten
-- Erwartet: jede Zeile endet auf „ok“. Wird mit dem Test zurückgerollt.
-- ---------------------------------------------------------------------
do $test$
declare
  r text := E'TESTERGEBNIS 16C (Start als ' || current_user || E')\n';
  f record;
begin
  for f in
    select * from (values
      ('D1 Sortierung −1',            $q$update public.produkte set sortierung = -1 where name = 'Tournament Planner'$q$, 'fail'),
      ('D2 Sortierung 10000',         $q$update public.produkte set sortierung = 10000 where name = 'Tournament Planner'$q$, 'fail'),
      ('D3 Sortierung leer (NULL)',   $q$update public.produkte set sortierung = null where name = 'Tournament Planner'$q$, 'fail'),
      ('D4 ist_neu leer (NULL)',      $q$update public.produkte set ist_neu = null where name = 'Tournament Planner'$q$, 'fail'),
      ('D5 ist_bestseller leer (NULL)', $q$update public.produkte set ist_bestseller = null where name = 'Tournament Planner'$q$, 'fail'),
      ('D6 Sortierung 0',             $q$update public.produkte set sortierung = 0 where name = 'Tournament Planner'$q$, 'ok'),
      ('D7 Sortierung 9999',          $q$update public.produkte set sortierung = 9999 where name = 'Tournament Planner'$q$, 'ok'),
      ('D8 beide Kennzeichen zugleich', $q$update public.produkte set ist_neu = true, ist_bestseller = true where name = 'Tournament Planner'$q$, 'ok')
    ) as v(label, stmt, erwartet)
  loop
    begin
      execute f.stmt;
      if f.erwartet = 'ok' then r := r || f.label || E': angenommen: ok\n';
      else r := r || f.label || E': FEHLER, wurde angenommen\n'; end if;
    exception
      when check_violation or not_null_violation then
        if f.erwartet = 'fail' then r := r || f.label || E': abgelehnt: ok\n';
        else r := r || f.label || E': FEHLER, wurde abgelehnt\n'; end if;
      when others then
        r := r || f.label || ': anderer Fehler: ' || sqlerrm || E'\n';
    end;
  end loop;

  raise exception '%', r;
end $test$;
rollback;


-- =====================================================================
-- BAUSTEIN C: FAQ (schema.sql Teil 17 + seed.sql FAQ-Startdaten,
-- datenmodell.md 1.12, E69–E74)
-- Status: am 14.12.2026 ausgeführt, 17V, 17A, 17B, 17C, 17D bestanden (datenmodell.md,
-- Kap. 21, Version 1.12).
-- Reihenfolge: 1. Test 17V (VORHER) ausführen und die Zeile notieren
--              2. schema.sql Teil 17 ausführen
--              3. Test 17V (NACHHER) ausführen: Spalten 2 bis 6 GLEICH
--              4. seed.sql, Abschnitt FAQ-Startdaten, ausführen
--              5. Tests 17A, 17D (nur lesen), dann 17B und 17C
-- Rolle bei allen: postgres. 17B und 17C melden ihr Ergebnis als rote
-- Fehlermeldung und lassen keine Daten zurück.
-- =====================================================================


-- ---------------------------------------------------------------------
-- TEST 17V · Rolle: postgres · nur LESEN · VORHER und NACHHER
-- Beweist, dass Teil 17 und die Startdaten nichts Vorhandenes verändern.
-- Erwartet: vorher ist „tabelle_faq“ leer (NULL), nachher „faq_eintraege“.
-- Alle anderen Spalten vor und nach Teil 17 gleich (Produkte wie nach
-- Baustein A: 8 Produkte, Preissumme 32941, Prüfsumme
-- 9fc860b9cec22aeb5f5f3cf6bdf5667c, 17 Bestellungen, 36 Positionen,
-- sofern du im Admin nichts an Preisen oder „im Shop“ geändert hast).
-- ---------------------------------------------------------------------
select
  to_regclass('public.faq_eintraege')::text as tabelle_faq,
  (select count(*) from public.produkte)    as produkte,
  (select sum(preis_cent) from public.produkte) as preissumme,
  (select md5(string_agg(concat_ws('|', produkt_id, name, coalesce(beschreibung, ''), preis_cent,
                           kategorie_id, produktart, abrechnungsart,
                           coalesce(abrechnungsintervall, ''), verfuegbar),
                 ',' order by produkt_id)) from public.produkte) as pruefsumme,
  (select count(*) from public.bestellungen)       as bestellungen,
  (select count(*) from public.bestellpositionen)  as positionen,
  (select count(*) from public.banner)             as banner;


-- ---------------------------------------------------------------------
-- TEST 17A · Rolle: postgres · nur LESEN · eine Tabelle (nach Teil 17)
-- Erwartet (nach „pruefung“ sortiert):
--   regel faq_* (7 Regeln): faq_antwort_laenge, faq_frage_laenge,
--     faq_link_paar, faq_link_text_laenge, faq_link_ziel_format,
--     faq_seite, faq_sortierung
--   rls   RLS an: true
--   regel-zeilen: 5 Zugriffsregeln (Besucher sehen sichtbare, Admin liest
--     alle, trägt ein, ändert, löscht)
--   recht anon: nur SELECT (Tabelle), keine INSERT/UPDATE/DELETE-Zeile
--   recht authenticated: DELETE, SELECT (Tabelle); INSERT und UPDATE nur als
--     Spaltenrechte für die 7 redaktionellen Spalten (keine für faq_id,
--     erstellt_am, geaendert_am)
--   recht service_role: keine Zeile
--   spalte … : 10 Spalten, sichtbar boolean default false, sortierung
--     integer default 100, seite text null:NO usw.
--   sicht-spalte 1–5: seite, frage, antwort, link_text, link_ziel
--   sicht-recht: SELECT für anon und authenticated
-- ---------------------------------------------------------------------
select 'spalte ' || lpad(ordinal_position::text, 2, '0') || ' ' || column_name as pruefung,
       data_type || ' default ' || coalesce(column_default, '-') || ' null:' || is_nullable as ergebnis
from information_schema.columns
where table_schema = 'public' and table_name = 'faq_eintraege'
union all
select 'regel ' || conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'public.faq_eintraege'::regclass and contype = 'c'
union all
select 'rls an', relrowsecurity::text from pg_class where oid = 'public.faq_eintraege'::regclass
union all
select 'zugriffsregeln', count(*)::text from pg_policies
where schemaname = 'public' and tablename = 'faq_eintraege'
union all
select 'recht-tabelle ' || grantee || ' ' || privilege_type, 'ja'
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'faq_eintraege'
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
union all
select 'recht-spalte ' || grantee || ' ' || privilege_type || ' ' || column_name, 'ja'
from information_schema.column_privileges
where table_schema = 'public' and table_name = 'faq_eintraege'
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
  and privilege_type in ('INSERT', 'UPDATE')
  and column_name in ('faq_id', 'erstellt_am', 'geaendert_am')
union all
select 'sicht-spalte ' || lpad(ordinal_position::text, 2, '0'), column_name
from information_schema.columns
where table_schema = 'public' and table_name = 'faq_sichtbar'
union all
select 'sicht-recht ' || grantee || ' ' || privilege_type, 'ja'
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'faq_sichtbar'
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
order by 1;


-- ---------------------------------------------------------------------
-- TEST 17B · Rolle: postgres; wechselt selbst zu anon, Kunde und Admin
-- „Kunde“ ist eine erfundene Konto-Nummer (angemeldet, nicht Admin); „Admin“
-- ist das echte Admin-Konto. Es werden keine Namen oder Adressen ausgegeben.
-- Im Test entstehen zwei Zeilen (ein Entwurf, eine sichtbare), die mit dem
-- Test zurückgerollt werden. Erwartet: E1–E17 alle „ok“.
-- ---------------------------------------------------------------------
do $test$
declare
  r      text := E'TESTERGEBNIS 17B (Start als ' || current_user || E')\n';
  adm    uuid;
  kunde  uuid := gen_random_uuid();
  n      integer;
  n_vis  integer;
  entw   integer;
  vis    integer;
begin
  select konto_id into adm from public.kunden where rolle = 'admin' and konto_id is not null limit 1;
  if adm is null then
    raise exception 'Kein Admin-Konto gefunden: Test nicht möglich';
  end if;

  insert into public.faq_eintraege (seite, frage, antwort, sortierung, sichtbar)
    values ('software', 'ZZ Testentwurf nicht öffentlich', 'Entwurf nur für den Test.', 9990, false) returning faq_id into entw;
  insert into public.faq_eintraege (seite, frage, antwort, sortierung, sichtbar)
    values ('software', 'ZZ Testfrage sichtbar', 'Sichtbare Antwort nur für den Test.', 9991, true) returning faq_id into vis;
  select count(*) into n_vis from public.faq_eintraege where sichtbar;

  -- ===== Besucher (anon) =====
  set local role anon;
  begin
    select count(*) into n from public.faq_sichtbar;
    r := r || case when n = n_vis then E'E1 Besucher sieht über die Sicht genau die sichtbaren Fragen: ok\n'
                   else 'E1 FEHLER, Besucher sieht ' || n || ' statt ' || n_vis || E'\n' end;
  exception when others then r := r || 'E1 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*) into n from public.faq_sichtbar where frage like 'ZZ Testentwurf%';
    r := r || case when n = 0 then E'E2 Entwurf ist für Besucher unsichtbar: ok\n'
                   else E'E2 FEHLER, Besucher sieht den Entwurf\n' end;
    select count(*) into n from public.faq_sichtbar where frage = 'ZZ Testfrage sichtbar';
    r := r || case when n = 1 then E'E3 Sichtbare Testfrage ist für Besucher sichtbar: ok\n'
                   else 'E3 FEHLER, ' || n || E' Treffer\n' end;
  exception when others then r := r || 'E2/E3 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    select count(*) into n from public.faq_eintraege where not sichtbar;
    r := r || case when n = 0 then E'E4 Auch direkt aus der Tabelle sieht Besucher keinen Entwurf: ok\n'
                   else E'E4 FEHLER, Besucher sieht Entwürfe in der Tabelle\n' end;
  exception when others then r := r || 'E4 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.faq_eintraege (seite, frage, antwort) values ('software', 'ZZ Eindringling', 'Sollte nicht gehen.');
    r := r || E'E5 anon Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'E5 anon Eintragen verboten: ok\n';
            when others then r := r || 'E5 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.faq_eintraege set antwort = 'geändert von anon';
    r := r || E'E6 anon Ändern: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'E6 anon Ändern verboten: ok\n';
            when others then r := r || 'E6 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.faq_eintraege;
    r := r || E'E7 anon Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'E7 anon Löschen verboten: ok\n';
            when others then r := r || 'E7 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== angemeldeter Kunde (nicht Admin) =====
  perform set_config('request.jwt.claim.sub', kunde::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', kunde::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.faq_eintraege;
    r := r || case when n = n_vis then E'E8 Kunde sieht nur sichtbare Zeilen, keinen Entwurf: ok\n'
                   else 'E8 FEHLER, Kunde sieht ' || n || ' statt ' || n_vis || E'\n' end;
  exception when others then r := r || 'E8 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.faq_eintraege set antwort = 'geändert vom Kunden', sichtbar = false;
    get diagnostics n = row_count;
    r := r || case when n = 0 then E'E9 Kunde ändert 0 Fragen: ok\n'
                   else 'E9 FEHLER, Kunde änderte ' || n || E' Fragen\n' end;
  exception when others then r := r || 'E9 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.faq_eintraege;
    get diagnostics n = row_count;
    r := r || case when n = 0 then E'E10 Kunde löscht 0 Fragen: ok\n'
                   else 'E10 FEHLER, Kunde löschte ' || n || E' Fragen\n' end;
  exception when others then r := r || 'E10 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.faq_eintraege (seite, frage, antwort) values ('software', 'ZZ Kundeneintrag', 'Sollte nicht gehen.');
    r := r || E'E11 Kunde Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'E11 Kunde Eintragen durch Regel verboten: ok\n';
            when others then r := r || 'E11 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== Admin =====
  perform set_config('request.jwt.claim.sub', adm::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', adm::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.faq_eintraege where faq_id = entw;
    r := r || case when n = 1 then E'E12 Admin sieht auch den Entwurf in der Tabelle: ok\n'
                   else 'E12 FEHLER, Admin sieht ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'E12 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.faq_eintraege (seite, frage, antwort, link_text, link_ziel, sortierung, sichtbar)
      values ('startseite', 'ZZ Admin-Testfrage', 'Antwort des Admins.', 'Zum Shop', 'shop.html', 9992, false);
    get diagnostics n = row_count;
    r := r || case when n = 1 then E'E13 Admin trägt 1 Frage ein: ok\n'
                   else 'E13 FEHLER, ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'E13 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.faq_eintraege set antwort = 'Neue Antwort des Admins.', sichtbar = true where frage = 'ZZ Admin-Testfrage';
    get diagnostics n = row_count;
    r := r || case when n = 1 then E'E14 Admin ändert genau 1 Frage: ok\n'
                   else 'E14 FEHLER, ' || n || E' Zeilen\n' end;
    delete from public.faq_eintraege where frage = 'ZZ Admin-Testfrage';
    get diagnostics n = row_count;
    r := r || case when n = 1 then E'E15 Admin löscht genau 1 Frage: ok\n'
                   else 'E15 FEHLER, ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'E14/E15 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.faq_eintraege set faq_id = faq_id + 1000 where faq_id = vis;
    r := r || E'E16 Admin ändert faq_id: FEHLER, war möglich\n';
  exception when insufficient_privilege or generated_always then r := r || E'E16 Admin kann faq_id nicht ändern (Recht fehlt bzw. Identitätsspalte): ok\n';
            when others then r := r || 'E16 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.faq_eintraege set erstellt_am = now() - interval '1 year' where faq_id = vis;
    r := r || E'E17 Admin ändert erstellt_am: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'E17 Admin kann erstellt_am nicht ändern: ok\n';
            when others then r := r || 'E17 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  raise exception '%', r;
end $test$;
rollback;


-- ---------------------------------------------------------------------
-- TEST 17C · Rolle: postgres · Prüfregeln (rückgängig)
-- Erwartet: jede Zeile endet auf „ok“ (F1–F18 abgelehnt, G1–G6 angenommen).
-- ---------------------------------------------------------------------
do $test$
declare
  r text := E'TESTERGEBNIS 17C (Start als ' || current_user || E')\n';
  f record;
begin
  for f in
    select * from (values
      ('F1 Seite „shop“ (nicht erlaubt)', 'shop', 'Gültige Frage?', 'Gültige Antwort.', null, null, 100, false, 'fail'),
      ('F2 Frage zu kurz (4)', 'software', 'Hm??', 'Gültige Antwort.', null, null, 100, false, 'fail'),
      ('F3 Frage zu lang (201)', 'software', repeat('a', 201), 'Gültige Antwort.', null, null, 100, false, 'fail'),
      ('F4 Frage mit Zeilenumbruch', 'software', E'Erste Zeile\nzweite Zeile', 'Gültige Antwort.', null, null, 100, false, 'fail'),
      ('F5 Frage mit spitzer Klammer', 'software', 'Frage <b>fett</b>?', 'Gültige Antwort.', null, null, 100, false, 'fail'),
      ('F6 Frage mit Leerzeichen am Ende', 'software', 'Gültige Frage? ', 'Gültige Antwort.', null, null, 100, false, 'fail'),
      ('F7 Antwort zu kurz (4)', 'software', 'Gültige Frage?', 'Kurz', null, null, 100, false, 'fail'),
      ('F8 Antwort zu lang (1001)', 'software', 'Gültige Frage?', repeat('a', 1001), null, null, 100, false, 'fail'),
      ('F9 Antwort mit spitzer Klammer', 'software', 'Gültige Frage?', 'Antwort mit <script>alert(1)</script>', null, null, 100, false, 'fail'),
      ('F10 Linktext ohne Ziel', 'software', 'Gültige Frage?', 'Gültige Antwort.', 'Zum Shop', null, 100, false, 'fail'),
      ('F11 Link mit javascript:', 'software', 'Gültige Frage?', 'Gültige Antwort.', 'Klick', 'javascript:alert(1)', 100, false, 'fail'),
      ('F12 Link mit http://', 'software', 'Gültige Frage?', 'Gültige Antwort.', 'Klick', 'http://example.com/', 100, false, 'fail'),
      ('F13 Link mit „..“', 'software', 'Gültige Frage?', 'Gültige Antwort.', 'Klick', '../geheim.html', 100, false, 'fail'),
      ('F14 Link //host', 'software', 'Gültige Frage?', 'Gültige Antwort.', 'Klick', '//example.com/x.html', 100, false, 'fail'),
      ('F15 Sortierung −1', 'software', 'Gültige Frage?', 'Gültige Antwort.', null, null, -1, false, 'fail'),
      ('F16 Sortierung 10000', 'software', 'Gültige Frage?', 'Gültige Antwort.', null, null, 10000, false, 'fail'),
      ('F17 sichtbar leer (NULL)', 'software', 'Gültige Frage?', 'Gültige Antwort.', null, null, 100, null::boolean, 'fail'),
      ('F18 Seite leer (NULL)', null, 'Gültige Frage?', 'Gültige Antwort.', null, null, 100, false, 'fail'),
      ('G1 Minimal gültig', 'software', 'Gültige Frage?', 'Gültige Antwort.', null, null, 100, false, 'ok'),
      ('G2 Antwort mit Absatz', 'startseite', 'Frage mit Absatz?', E'Erster Absatz.\n\nZweiter Absatz.', null, null, 100, false, 'ok'),
      ('G3 Link relativ mit Anker', 'software', 'Frage mit Link?', 'Antwort.', 'Zur Demo', 'software.html#demo', 100, false, 'ok'),
      ('G4 Link https', 'software', 'Frage mit https?', 'Antwort.', 'Mehr', 'https://example.com/seite', 100, false, 'ok'),
      ('G5 Sortierung 0', 'software', 'Frage Sortierung null?', 'Antwort.', null, null, 0, false, 'ok'),
      ('G6 Sortierung 9999', 'software', 'Frage Sortierung max?', 'Antwort.', null, null, 9999, true, 'ok')
    ) as v(label, seite, frage, antwort, lt, lz, so, sicht, erwartet)
  loop
    begin
      execute format('insert into public.faq_eintraege (seite, frage, antwort, link_text, link_ziel, sortierung, sichtbar) values (%L, %L, %L, %L, %L, %L, %L)',
                     f.seite, f.frage, f.antwort, f.lt, f.lz, f.so, f.sicht);
      if f.erwartet = 'ok' then r := r || f.label || E': angenommen: ok\n';
      else r := r || f.label || E': FEHLER, wurde angenommen\n'; end if;
    exception
      when check_violation or not_null_violation then
        if f.erwartet = 'fail' then r := r || f.label || E': abgelehnt: ok\n';
        else r := r || f.label || E': FEHLER, wurde abgelehnt\n'; end if;
      when others then
        r := r || f.label || ': anderer Fehler: ' || sqlerrm || E'\n';
    end;
  end loop;

  raise exception '%', r;
end $test$;
rollback;


-- ---------------------------------------------------------------------
-- TEST 17D · Rolle: postgres · nur LESEN · Startdaten (nach seed.sql)
-- Erwartet: jede Zeile unter „ergebnis“ wie in Klammern:
--   gesamt 15 · startseite 5 · software 10 · sichtbar 15 ·
--   doppelte Paare 0 · mit spitzer Klammer 0 · Datenschutz-FAQ 0 (bleibt
--   im HTML) · mit Link 4 · Reihenfolge Startseite 10 bis 50, Software
--   10 bis 100
-- ---------------------------------------------------------------------
select 'gesamt (15)' as pruefung, count(*)::text as ergebnis from public.faq_eintraege
union all select 'startseite (5)', count(*)::text from public.faq_eintraege where seite = 'startseite'
union all select 'software (10)', count(*)::text from public.faq_eintraege where seite = 'software'
union all select 'sichtbar (15)', count(*)::text from public.faq_eintraege where sichtbar
union all select 'doppelte Paare (0)', count(*)::text from (
  select seite, frage from public.faq_eintraege group by seite, frage having count(*) > 1) d
union all select 'mit spitzer Klammer (0)', count(*)::text from public.faq_eintraege
  where frage ~ '[<>]' or antwort ~ '[<>]'
union all select 'Datenschutz-FAQ (0)', count(*)::text from public.faq_eintraege where frage like 'Werden Daten von mir%'
union all select 'mit Link (4)', count(*)::text from public.faq_eintraege where link_ziel is not null
union all select 'sortierung startseite (10-50)', min(sortierung) || '-' || max(sortierung) from public.faq_eintraege where seite = 'startseite'
union all select 'sortierung software (10-100)', min(sortierung) || '-' || max(sortierung) from public.faq_eintraege where seite = 'software'
order by 1;



-- =====================================================================
-- BAUSTEIN D: EINSTELLUNGEN (schema.sql Teil 18 + seed.sql Einstellungen-Startdaten,
-- datenmodell.md 1.13, E75–E80)
-- Status: am 14.12.2026 ausgeführt, 18V, 18A, 18B, 18C, 18D bestanden (datenmodell.md,
-- Kap. 21, Version 1.13).
-- Reihenfolge: 1. Test 18V (VORHER) ausführen und die Zeile notieren
--              2. schema.sql Teil 18 ausführen
--              3. Test 18V (NACHHER) ausführen: alle Spalten außer
--                 „tabelle_einstellungen“ GLEICH
--              4. seed.sql, Abschnitt Einstellungen-Startdaten, ausführen
--              5. Tests 18A, 18D (nur lesen), dann 18B und 18C
-- Rolle bei allen: postgres. 18B und 18C melden ihr Ergebnis als rote
-- Fehlermeldung und lassen keine Daten zurück.
-- =====================================================================


-- ---------------------------------------------------------------------
-- TEST 18V · Rolle: postgres · nur LESEN · VORHER und NACHHER
-- Erwartet: vorher ist „tabelle_einstellungen“ leer (NULL), nachher
-- „einstellungen“. Alle anderen Spalten vor und nach Teil 18 gleich.
-- ---------------------------------------------------------------------
select
  to_regclass('public.einstellungen')::text as tabelle_einstellungen,
  (select count(*) from public.produkte)    as produkte,
  (select sum(preis_cent) from public.produkte) as preissumme,
  (select md5(string_agg(concat_ws('|', produkt_id, name, coalesce(beschreibung, ''), preis_cent,
                           kategorie_id, produktart, abrechnungsart,
                           coalesce(abrechnungsintervall, ''), verfuegbar),
                 ',' order by produkt_id)) from public.produkte) as pruefsumme,
  (select count(*) from public.bestellungen)       as bestellungen,
  (select count(*) from public.bestellpositionen)  as positionen,
  (select count(*) from public.banner)             as banner,
  (select count(*) from public.faq_eintraege)      as faq;


-- ---------------------------------------------------------------------
-- TEST 18A · Rolle: postgres · nur LESEN · eine Tabelle (nach Teil 18)
-- Erwartet (nach „pruefung“ sortiert):
--   spalte 01 schluessel  text null:NO · 02 wert text null:NO ·
--     03 geaendert_am timestamp with time zone default now() null:NO
--   regel einstellungen_schluessel und einstellungen_wert (je ein CHECK)
--   pk einstellungen_pkey
--   rls an: true · zugriffsregeln: 2
--   recht-tabelle anon SELECT · authenticated SELECT (sonst keine Zeile:
--     KEIN INSERT, KEIN DELETE, KEIN UPDATE auf Tabellenebene, nichts für
--     service_role)
--   recht-spalte authenticated UPDATE wert (nur diese eine Zeile; keine
--     INSERT-Spaltenrechte, kein UPDATE für schluessel und geaendert_am)
-- ---------------------------------------------------------------------
select 'spalte ' || lpad(ordinal_position::text, 2, '0') || ' ' || column_name as pruefung,
       data_type || ' default ' || coalesce(column_default, '-') || ' null:' || is_nullable as ergebnis
from information_schema.columns
where table_schema = 'public' and table_name = 'einstellungen'
union all
select 'regel ' || conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'public.einstellungen'::regclass and contype in ('c', 'p')
union all
select 'rls an', relrowsecurity::text from pg_class where oid = 'public.einstellungen'::regclass
union all
select 'zugriffsregeln', count(*)::text from pg_policies
where schemaname = 'public' and tablename = 'einstellungen'
union all
select 'recht-tabelle ' || grantee || ' ' || privilege_type, 'ja'
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'einstellungen'
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
union all
select 'recht-spalte ' || grantee || ' ' || privilege_type || ' ' || column_name, 'ja'
from information_schema.column_privileges
where table_schema = 'public' and table_name = 'einstellungen'
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
  and privilege_type in ('INSERT', 'UPDATE')
order by 1;


-- ---------------------------------------------------------------------
-- TEST 18B · Rolle: postgres; wechselt selbst zu anon, Kunde und Admin
-- „Kunde“ ist eine erfundene Konto-Nummer (angemeldet, nicht Admin); „Admin“
-- ist das echte Admin-Konto. Es werden keine Namen oder Adressen ausgegeben.
-- Alles wird zurückgerollt. Erwartet: G1–G15 alle „ok“.
-- ---------------------------------------------------------------------
do $test$
declare
  r      text := E'TESTERGEBNIS 18B (Start als ' || current_user || E')\n';
  adm    uuid;
  kunde  uuid := gen_random_uuid();
  n      integer;
begin
  select konto_id into adm from public.kunden where rolle = 'admin' and konto_id is not null limit 1;
  if adm is null then
    raise exception 'Kein Admin-Konto gefunden: Test nicht möglich';
  end if;

  -- ===== Besucher (anon) =====
  set local role anon;
  begin
    select count(*) into n from public.einstellungen;
    r := r || case when n = 3 then E'G1 Besucher liest alle 3 Einstellungen: ok\n'
                   else 'G1 FEHLER, Besucher sieht ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'G1 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.einstellungen set wert = 'geändert von anon';
    r := r || E'G2 anon Ändern: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G2 anon Ändern verboten: ok\n';
            when others then r := r || 'G2 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.einstellungen (schluessel, wert) values ('fuss_zusatz', 'doppelt');
    r := r || E'G3 anon Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G3 anon Eintragen verboten: ok\n';
            when others then r := r || 'G3 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.einstellungen;
    r := r || E'G4 anon Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G4 anon Löschen verboten: ok\n';
            when others then r := r || 'G4 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== angemeldeter Kunde (nicht Admin) =====
  perform set_config('request.jwt.claim.sub', kunde::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', kunde::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.einstellungen;
    r := r || case when n = 3 then E'G5 Kunde liest alle 3 Einstellungen: ok\n'
                   else 'G5 FEHLER, Kunde sieht ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'G5 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.einstellungen set wert = 'geändert vom Kunden';
    get diagnostics n = row_count;
    r := r || case when n = 0 then E'G6 Kunde ändert 0 Einstellungen: ok\n'
                   else 'G6 FEHLER, Kunde änderte ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'G6 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.einstellungen (schluessel, wert) values ('fuss_zusatz', 'doppelt');
    r := r || E'G7 Kunde Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G7 Kunde Eintragen verboten: ok\n';
            when others then r := r || 'G7 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.einstellungen;
    r := r || E'G8 Kunde Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G8 Kunde Löschen verboten: ok\n';
            when others then r := r || 'G8 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== Admin =====
  perform set_config('request.jwt.claim.sub', adm::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', adm::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.einstellungen;
    r := r || case when n = 3 then E'G9 Admin liest alle 3 Einstellungen: ok\n'
                   else 'G9 FEHLER, Admin sieht ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'G9 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.einstellungen set wert = 'Testzeile im Fuß' where schluessel = 'fuss_zusatz';
    get diagnostics n = row_count;
    r := r || case when n = 1 then E'G10 Admin ändert genau 1 Einstellung: ok\n'
                   else 'G10 FEHLER, ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'G10 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.einstellungen (schluessel, wert) values ('fuss_zusatz', 'doppelt');
    r := r || E'G11 Admin Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G11 Admin Eintragen verboten: ok\n';
            when others then r := r || 'G11 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.einstellungen where schluessel = 'fuss_zusatz';
    r := r || E'G12 Admin Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G12 Admin Löschen verboten: ok\n';
            when others then r := r || 'G12 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.einstellungen set schluessel = 'andere' where schluessel = 'fuss_zusatz';
    r := r || E'G13 Admin ändert den Schlüssel: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G13 Admin kann den Schlüssel nicht ändern: ok\n';
            when others then r := r || 'G13 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.einstellungen set geaendert_am = now() - interval '1 year' where schluessel = 'fuss_zusatz';
    r := r || E'G14 Admin ändert geaendert_am: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G14 Admin kann geaendert_am nicht ändern: ok\n';
            when others then r := r || 'G14 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.einstellungen set wert = '' where schluessel = 'demo_hinweis';
    r := r || E'G15 Admin leert den Demo-Hinweis: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G15 Admin kann den Demo-Hinweis nicht leeren: ok\n';
            when others then r := r || 'G15 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  raise exception '%', r;
end $test$;
rollback;


-- ---------------------------------------------------------------------
-- TEST 18C · Rolle: postgres · Prüfregeln (rückgängig)
-- Erwartet: jede Zeile endet auf „ok“ (…abgelehnt oder …angenommen).
-- ---------------------------------------------------------------------
do $test$
declare
  r text := E'TESTERGEBNIS 18C (Start als ' || current_user || E')\n';
  f record;
  stmt text;
begin
  for f in
    select * from (values
      ('H1 Demo-Hinweis leer', 'upd', 'demo_hinweis', '', 'fail'),
      ('H2 Demo-Hinweis zu kurz (unter 40)', 'upd', 'demo_hinweis', 'Fiktives Demo-Unternehmen.', 'fail'),
      ('H3 Demo-Hinweis ohne „fiktiv“', 'upd', 'demo_hinweis', 'Alle Preise sind Demo-Preise, es gibt keine echte Bestellung und keine Zahlung.', 'fail'),
      ('H4 Demo-Hinweis ohne „Demo“', 'upd', 'demo_hinweis', 'EquiBill ist ein fiktives Unternehmen aus einem Weiterbildungsprojekt, es gibt keine echte Bestellung.', 'fail'),
      ('H5 Demo-Hinweis mit spitzer Klammer', 'upd', 'demo_hinweis', 'EquiBill ist ein <b>fiktives</b> Unternehmen, alle Preise sind Demo-Preise.', 'fail'),
      ('H6 Demo-Hinweis zu lang (402)', 'upd', 'demo_hinweis', 'fiktiv Demo ' || repeat('a', 390), 'fail'),
      ('H7 Demo-Hinweis mit Zeilenumbruch', 'upd', 'demo_hinweis', E'EquiBill ist ein fiktives Unternehmen.\nAlle Preise sind Demo-Preise.', 'fail'),
      ('H8 Demo-Hinweis mit Leerzeichen am Ende', 'upd', 'demo_hinweis', 'EquiBill ist ein fiktives Unternehmen, alle Preise sind Demo-Preise. ', 'fail'),
      ('H9 Demo-Hinweis gültig geändert', 'upd', 'demo_hinweis', 'Fiktives Demo-Unternehmen aus einem Weiterbildungsprojekt, keine echte Bestellung.', 'ok'),
      ('H10 Demo-Hinweis, Groß- und Kleinschreibung egal', 'upd', 'demo_hinweis', 'Dies ist ein FIKTIVES Unternehmen, alle Preise sind DEMO-Preise.', 'ok'),
      ('I1 E-Mail ohne @', 'upd', 'kontakt_email', 'kontakt', 'fail'),
      ('I2 E-Mail mit Leerzeichen', 'upd', 'kontakt_email', 'a b@example.de', 'fail'),
      ('I3 E-Mail mit zwei @ nebeneinander', 'upd', 'kontakt_email', 'a@@example.de', 'fail'),
      ('I4 E-Mail ohne Punkt in der Domain', 'upd', 'kontakt_email', 'a@example', 'fail'),
      ('I5 E-Mail mit zwei @', 'upd', 'kontakt_email', 'a@b@example.de', 'fail'),
      ('I6 E-Mail zu lang (über 120)', 'upd', 'kontakt_email', repeat('a', 120) || '@example.de', 'fail'),
      ('I7 E-Mail mit spitzen Klammern', 'upd', 'kontakt_email', '<a@example.de>', 'fail'),
      ('I8 E-Mail mit „mailto:“', 'upd', 'kontakt_email', 'mailto:a@example.de', 'fail'),
      ('I9 E-Mail leer', 'upd', 'kontakt_email', '', 'ok'),
      ('I10 E-Mail gültig', 'upd', 'kontakt_email', 'kontakt@example.de', 'ok'),
      ('J1 Zusatzzeile zu kurz (2)', 'upd', 'fuss_zusatz', 'ab', 'fail'),
      ('J2 Zusatzzeile zu lang (161)', 'upd', 'fuss_zusatz', repeat('a', 161), 'fail'),
      ('J3 Zusatzzeile mit spitzer Klammer', 'upd', 'fuss_zusatz', 'Hinweis <script>', 'fail'),
      ('J4 Zusatzzeile mit Zeilenumbruch', 'upd', 'fuss_zusatz', E'Zeile eins\nZeile zwei', 'fail'),
      ('J5 Zusatzzeile mit Leerzeichen am Ende', 'upd', 'fuss_zusatz', 'Sommerpause ', 'fail'),
      ('J6 Zusatzzeile leer', 'upd', 'fuss_zusatz', '', 'ok'),
      ('J7 Zusatzzeile gültig', 'upd', 'fuss_zusatz', 'Sommerpause bis 10. Januar.', 'ok'),
      ('K1 unbekannter Schlüssel (Eintragen)', 'ins', 'unbekannt', 'irgendein Wert', 'fail'),
      ('K2 doppelter Schlüssel (Eintragen)', 'ins', 'fuss_zusatz', 'doppelt', 'fail'),
      ('K3 Schlüssel umbenennen', 'key', 'fuss_zusatz', 'andere', 'fail')
    ) as v(label, art, schluessel, wert, erwartet)
  loop
    begin
      stmt := case f.art
        when 'upd' then format('update public.einstellungen set wert = %L where schluessel = %L', f.wert, f.schluessel)
        when 'ins' then format('insert into public.einstellungen (schluessel, wert) values (%L, %L)', f.schluessel, f.wert)
        else format('update public.einstellungen set schluessel = %L where schluessel = %L', f.wert, f.schluessel)
      end;
      execute stmt;
      if f.erwartet = 'ok' then r := r || f.label || E': angenommen: ok\n';
      else r := r || f.label || E': FEHLER, wurde angenommen\n'; end if;
    exception
      when check_violation or not_null_violation or unique_violation then
        if f.erwartet = 'fail' then r := r || f.label || E': abgelehnt: ok\n';
        else r := r || f.label || E': FEHLER, wurde abgelehnt\n'; end if;
      when others then
        r := r || f.label || ': anderer Fehler: ' || sqlerrm || E'\n';
    end;
  end loop;

  raise exception '%', r;
end $test$;
rollback;


-- ---------------------------------------------------------------------
-- TEST 18D · Rolle: postgres · nur LESEN · Startdaten (nach seed.sql)
-- Erwartet: gesamt 3 · demo_hinweis gleich dem Text aus dem HTML (Wahrheitswert
-- true) · kontakt_email leer (Länge 0) · fuss_zusatz leer (Länge 0) · alle drei
-- Schlüssel vorhanden · keine spitze Klammer.
-- ---------------------------------------------------------------------
select 'gesamt (3)' as pruefung, count(*)::text as ergebnis from public.einstellungen
union all select 'demo_hinweis gleich HTML-Text (true)',
  (wert = 'EquiBill ist ein fiktives Unternehmen aus einem Weiterbildungsprojekt. Alle Preise sind Demo-Preise, es gibt keine echte Bestellung und keine Zahlung. Software und Vorlagen sind Konzepte, Interface-Abbildungen sind Mockups mit fiktiven Daten.')::text
  from public.einstellungen where schluessel = 'demo_hinweis'
union all select 'kontakt_email Länge (0)', char_length(wert)::text from public.einstellungen where schluessel = 'kontakt_email'
union all select 'fuss_zusatz Länge (0)', char_length(wert)::text from public.einstellungen where schluessel = 'fuss_zusatz'
union all select 'Schlüssel vorhanden (3)', count(*)::text from public.einstellungen where schluessel in ('demo_hinweis', 'kontakt_email', 'fuss_zusatz')
union all select 'mit spitzer Klammer (0)', count(*)::text from public.einstellungen where wert ~ '[<>]'
order by 1;
