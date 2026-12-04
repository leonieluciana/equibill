-- =====================================================================
-- EquiBill – Tests für die Statistik (schema.sql Teil 8)
-- Stand: 04.12.2026 (mit Bonus begin_checkout, Teil 9) · zuerst ausgeführt am 04.12.2026
-- (Ergebnisse: datenmodell.md, Kap. 21, Version 1.3)
--
-- Jeder Test meldet sein Ergebnis absichtlich als rote Fehlermeldung.
-- Dadurch wird alles rückgängig gemacht: Es bleiben KEINE Testdaten.
-- Nach Änderungen an Teil 8 erneut ausführen. Nur erfundene Werte.
-- =====================================================================

-- ---------------------------------------------------------------------
-- TEST 1 · Rolle: anon
-- ---------------------------------------------------------------------
-- EquiBill Statistik – TEST 1 als Besucher (oben rechts: Rolle "anon")
-- Probiert erlaubte und verbotene Einträge. Am Ende meldet der Test sein
-- Ergebnis als (rote) Fehlermeldung. Das ist ABSICHT: Dadurch wird alles
-- rückgängig gemacht und es bleiben KEINE Testdaten in der Tabelle.
do $$
declare
  r   text := E'TESTERGEBNIS als ' || current_user || E'\n';
  sid uuid := gen_random_uuid();
  n   integer := 0;
begin
  -- ERLAUBT: die sechs Ereignisse, so wie die Website sie schicken wird
  begin
    insert into public.ereignisse (ereignis, sitzung, pfad)
    values ('page_view', sid, '/equibill/website/shop.html');
    r := r || E'E1 page_view eingetragen: ok\n';
  exception when others then r := r || 'E1 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, produkt)
    values ('view_item', sid, '/equibill/website/produkte/tournament-planner.html', 'Tournament Planner');
    r := r || E'E2 view_item eingetragen: ok\n';
  exception when others then r := r || 'E2 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, produkt, menge, einmalig_cent, monatlich_cent)
    values ('add_to_cart', sid, '/equibill/website/software.html', 'EquiBill Manage – Basic', 1, 0, 1900);
    r := r || E'E3 add_to_cart eingetragen: ok\n';
  exception when others then r := r || 'E3 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, produkt, menge)
    values ('remove_from_cart', sid, '/equibill/website/warenkorb.html', 'Tournament Planner', 1);
    r := r || E'E4 remove_from_cart eingetragen: ok\n';
  exception when others then r := r || 'E4 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel_anzahl)
    values ('view_cart', sid, '/equibill/website/warenkorb.html', 2900, 1900, 2);
    r := r || E'E5 view_cart eingetragen: ok\n';
  exception when others then r := r || 'E5 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel)
    values ('purchase', sid, '/equibill/website/warenkorb.html', 2900, 1900,
      '[{"produkt":"Tournament Planner","menge":1,"cent":2900,"monatlich":false},
        {"produkt":"EquiBill Manage – Basic","menge":1,"cent":1900,"monatlich":true}]');
    r := r || E'E6 purchase eingetragen: ok\n';
  exception when others then r := r || 'E6 FEHLER: ' || sqlerrm || E'\n'; end;

  -- seit Teil 9 (Bonus): Kasse begonnen
  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel_anzahl)
    values ('begin_checkout', sid, '/equibill/website/warenkorb.html', 2900, 1900, 2);
    r := r || E'E7 begin_checkout eingetragen: ok\n';
  exception when others then r := r || 'E7 FEHLER: ' || sqlerrm || E'\n'; end;

  -- VERBOTEN: jede Zeile muss "abgewehrt" melden
  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, erstellt_am)
    values ('page_view', sid, '/x.html', now() - interval '20 days');
    r := r || E'V1 Zeitpunkt selbst setzen: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V1 Zeitpunkt selbst setzen: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    perform count(*) from public.ereignisse;
    r := r || E'V2 lesen: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V2 lesen: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    update public.ereignisse set pfad = '/x.html';
    r := r || E'V3 ändern: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V3 ändern: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    delete from public.ereignisse;
    r := r || E'V4 löschen: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V4 löschen: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad) values ('login', sid, '/x.html');
    r := r || E'V5 unbekanntes Ereignis: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V5 unbekanntes Ereignis: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, produkt) values ('page_view', sid, '/x.html', 'Tournament Planner');
    r := r || E'V6 page_view mit Produkt: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V6 page_view mit Produkt: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad) values ('page_view', sid, '/shop.html?email=x');
    r := r || E'V7 Suchparameter im Pfad: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V7 Suchparameter im Pfad: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, produkt) values ('view_item', sid, '/x.html', 'mila@example.com');
    r := r || E'V8 E-Mail als Produktname: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V8 E-Mail als Produktname: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel)
    values ('purchase', sid, '/x.html', 99999, 0, '[{"produkt":"Tournament Planner","menge":1,"cent":2900,"monatlich":false}]');
    r := r || E'V9 Summe passt nicht zur Liste: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V9 Summe passt nicht zur Liste: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel)
    values ('purchase', sid, '/x.html', 2900, 0, '[{"produkt":"Tournament Planner","menge":1,"cent":2900,"monatlich":false,"email":"mila@example.com"}]');
    r := r || E'V10 Zusatzfeld in Artikelliste: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V10 Zusatzfeld in Artikelliste: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, produkt, menge, einmalig_cent, monatlich_cent)
    values ('add_to_cart', sid, '/x.html', 'Tournament Planner', 1, 2900, 1900);
    r := r || E'V11 einmalig und monatlich zugleich: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V11 einmalig und monatlich zugleich: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    perform public.statistik_auswerten(30);
    r := r || E'V12 Auswertung aufrufen: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V12 Auswertung aufrufen: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel_anzahl)
    values ('begin_checkout', sid, '/x.html', 0, 0, 0);
    r := r || E'V14 Kasse mit leerem Warenkorb: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V14 Kasse mit leerem Warenkorb: abgewehrt (' || sqlstate || E')\n'; end;

  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, produkt, einmalig_cent, monatlich_cent, artikel_anzahl)
    values ('begin_checkout', sid, '/x.html', 'Tournament Planner', 2900, 0, 1);
    r := r || E'V15 Kasse mit Produktname: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'V15 Kasse mit Produktname: abgewehrt (' || sqlstate || E')\n'; end;

  -- MENGENBREMSE: so lange eintragen, bis die Datenbank ablehnt
  begin
    loop
      insert into public.ereignisse (ereignis, sitzung, pfad) values ('page_view', sid, '/bremse.html');
      n := n + 1;
      exit when n > 400;
    end loop;
    r := r || E'V13 Mengenbremse: NICHT ABGEWEHRT (über 400 eingetragen)!\n';
  exception when others then
    r := r || 'V13 Mengenbremse: abgewehrt nach ' || n || ' weiteren Einträgen (' || sqlerrm || E')\n';
  end;

  -- Ende: Ergebnis zeigen und ALLES rückgängig machen
  raise exception '%', r || 'Alles wurde rückgängig gemacht, keine Testdaten gespeichert.';
end
$$;

-- ---------------------------------------------------------------------
-- TEST 2/3 · Rolle: authenticated, einmal Kunden-, einmal Admin-Konto
-- ---------------------------------------------------------------------
-- EquiBill Statistik – TEST 2/3 mit Konto
-- Rolle oben rechts: "authenticated" und dann das Testkonto wählen.
-- Zweimal ausführen: einmal mit dem KUNDEN-Konto, einmal mit dem ADMIN-Konto.
-- Auch hier kommt das Ergebnis absichtlich als rote Meldung: alles wird
-- rückgängig gemacht, es bleiben keine Testdaten.
do $$
declare
  r   text := E'TESTERGEBNIS als ' || current_user || ', ist_admin = '
              || coalesce(public.ist_admin()::text, 'leer') || E'\n';
  sid uuid := gen_random_uuid();
  n   bigint;
  j   jsonb;
begin
  -- K1: eintragen wie die Website (eine kleine Einkaufsreise)
  begin
    insert into public.ereignisse (ereignis, sitzung, pfad) values
      ('page_view', sid, '/equibill/website/software.html');
    insert into public.ereignisse (ereignis, sitzung, pfad, produkt) values
      ('view_item', sid, '/equibill/website/software.html', 'EquiBill Manage');
    insert into public.ereignisse (ereignis, sitzung, pfad, produkt, menge, einmalig_cent, monatlich_cent) values
      ('add_to_cart', sid, '/equibill/website/software.html', 'EquiBill Manage – Basic', 1, 0, 1900);
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel_anzahl) values
      ('view_cart', sid, '/equibill/website/warenkorb.html', 0, 1900, 1);
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel_anzahl) values
      ('begin_checkout', sid, '/equibill/website/warenkorb.html', 0, 1900, 1);
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel) values
      ('purchase', sid, '/equibill/website/warenkorb.html', 0, 1900,
       '[{"produkt":"EquiBill Manage – Basic","menge":1,"cent":1900,"monatlich":true}]');
    -- zweite Sitzung: Kasse begonnen, aber nicht bestellt (für K13)
    insert into public.ereignisse (ereignis, sitzung, pfad, einmalig_cent, monatlich_cent, artikel_anzahl) values
      ('begin_checkout', gen_random_uuid(), '/equibill/website/warenkorb.html', 2900, 0, 1);
    r := r || E'K1 sieben Ereignisse in zwei Sitzungen eingetragen: ok\n';
  exception when others then r := r || 'K1 FEHLER: ' || sqlerrm || E'\n'; end;

  -- K2: lesen – wie viele Zeilen sieht dieses Konto?
  begin
    select count(*) into n from public.ereignisse;
    r := r || 'K2 lesen: sieht ' || n || E' Zeilen\n';
  exception when others then r := r || 'K2 lesen: abgewehrt (' || sqlstate || E')\n'; end;

  -- K3: ändern
  begin
    update public.ereignisse set pfad = '/x.html';
    r := r || E'K3 ändern: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'K3 ändern: abgewehrt (' || sqlstate || E')\n'; end;

  -- K4: Zeitpunkt selbst setzen
  begin
    insert into public.ereignisse (ereignis, sitzung, pfad, erstellt_am)
    values ('page_view', sid, '/x.html', now() - interval '20 days');
    r := r || E'K4 Zeitpunkt setzen: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'K4 Zeitpunkt setzen: abgewehrt (' || sqlstate || E')\n'; end;

  -- K5: Auswertung (Kennzahlen und Trichter)
  begin
    j := public.statistik_auswerten(30);
    r := r || 'K5 Auswertung: geliefert' || E'\n   Kennzahlen: ' || (j -> 'kennzahlen')::text
          || E'\n   Trichter: '  || (j -> 'trichter')::text
          || E'\n   Produkte: '  || (j -> 'produkte')::text
          || E'\n   Seiten: '    || (j -> 'seiten')::text
          || E'\n   Verlauf (letzter Tag): ' || (j -> 'verlauf' -> -1)::text || E'\n';
  exception when others then r := r || 'K5 Auswertung: abgewehrt (' || sqlerrm || E')\n'; end;

  -- K6: falscher Zeitraum
  begin
    perform public.statistik_auswerten(14);
    r := r || E'K6 Zeitraum 14 Tage: NICHT ABGEWEHRT!\n';
  exception when others then r := r || 'K6 Zeitraum 14 Tage: abgewehrt (' || sqlerrm || E')\n'; end;

  -- K7: löschen – wie viele Zeilen wurden gelöscht?
  begin
    delete from public.ereignisse where sitzung = sid;
    get diagnostics n = row_count;
    r := r || 'K7 löschen: ' || n || E' Zeilen gelöscht\n';
  exception when others then r := r || 'K7 löschen: abgewehrt (' || sqlstate || E')\n'; end;

  raise exception '%', r || 'Alles wurde rückgängig gemacht, keine Testdaten gespeichert.';
end
$$;
