-- =====================================================================
-- EquiBill – Tests für das Chat-Protokoll und die Kontaktanfragen (schema.sql Teil 11 bis 14)
-- Stand: 10.12.2026 · Grundlage: datenmodell.md, Version 1.9 (E36–E56)
-- Tests 1–4 (Teil 11) am 09.12.2026 bestanden, Ergebnisse in datenmodell.md, Kap. 21.
-- Tests 5A–5C (Teil 12, Funktion chat_auswerten) stehen ganz unten.
-- Tests 6A–6D (Teil 13, Kosten-Dashboard) stehen darunter; vorher Teil 13 ausführen.
-- Nach Teil 13 auch 5A und 5B noch einmal ausführen (Rechte der neuen Funktion).
-- Tests 7A–7D (Teil 14, Kontaktanfragen) stehen ganz unten; vorher Teil 14 ausführen.
--
-- WIE: Supabase > SQL Editor. Unten rechts neben „Run“ die Rolle wählen
-- (anon, authenticated, service_role, postgres), den passenden Test
-- einfügen und „Run“ drücken. Gibt es service_role dort nicht zur Auswahl,
-- entfällt Test 3 hier; dann prüft Teil C der Aufgabe dieselben Fälle über
-- die fertige Funktion (und Test 4 als postgres prüft die Rechte).
--
-- Jeder Test meldet sein Ergebnis absichtlich als rote Fehlermeldung.
-- Dadurch wird alles rückgängig gemacht: Es bleiben KEINE Testdaten.
-- Nur erfundene Werte (keine echten E-Mail-Adressen oder Telefonnummern).
--
-- ERWARTET: Jede Zeile des Ergebnisses endet auf „ok“. Steht irgendwo
-- „FEHLER“, ist ein Schloss offen oder eine Regel zu weit: NICHT
-- weitermachen, sondern Claude die Ausgabe zeigen.
-- =====================================================================


-- ---------------------------------------------------------------------
-- TEST 1 · Rolle: anon (Besucher)
-- Erwartet: Alles verboten (permission denied), auch Lesen und Eintragen.
-- ---------------------------------------------------------------------
do $$
declare
  r text := E'TESTERGEBNIS als ' || current_user || E'\n';
begin
  begin
    perform count(*) from public.chat_protokoll;
    r := r || E'A1 Lesen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'A1 Lesen verboten: ok\n';
            when others then r := r || 'A1 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.chat_protokoll (gespraech_id, status, antwortzeit_ms)
    values (gen_random_uuid(), 'zu_lang', 5);
    r := r || E'A2 Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'A2 Eintragen verboten: ok\n';
            when others then r := r || 'A2 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    update public.chat_protokoll set status = 'ok';
    r := r || E'A3 Ändern: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'A3 Ändern verboten: ok\n';
            when others then r := r || 'A3 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    delete from public.chat_protokoll;
    r := r || E'A4 Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'A4 Löschen verboten: ok\n';
            when others then r := r || 'A4 anderer Fehler: ' || sqlerrm || E'\n'; end;

  raise exception '%', r;
end $$;


-- ---------------------------------------------------------------------
-- TEST 2 · Rolle: authenticated (angemeldeter Kunde)
-- Erwartet: genau wie anon, alles verboten.
-- (Ein Admin der Website hat ebenfalls kein Recht, E39.)
-- ---------------------------------------------------------------------
do $$
declare
  r text := E'TESTERGEBNIS als ' || current_user || E'\n';
begin
  begin
    perform count(*) from public.chat_protokoll;
    r := r || E'B1 Lesen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'B1 Lesen verboten: ok\n';
            when others then r := r || 'B1 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.chat_protokoll (gespraech_id, status, antwortzeit_ms)
    values (gen_random_uuid(), 'zu_lang', 5);
    r := r || E'B2 Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'B2 Eintragen verboten: ok\n';
            when others then r := r || 'B2 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    update public.chat_protokoll set status = 'ok';
    r := r || E'B3 Ändern: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'B3 Ändern verboten: ok\n';
            when others then r := r || 'B3 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    delete from public.chat_protokoll;
    r := r || E'B4 Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'B4 Löschen verboten: ok\n';
            when others then r := r || 'B4 anderer Fehler: ' || sqlerrm || E'\n'; end;

  raise exception '%', r;
end $$;


-- ---------------------------------------------------------------------
-- TEST 3 · Rolle: service_role (so läuft die Funktion „chat“)
-- Erwartet: Eintragen und Lesen erlaubt, aber nur gültige Zeilen;
-- Ändern und Löschen verboten.
-- ---------------------------------------------------------------------
do $$
declare
  r   text := E'TESTERGEBNIS als ' || current_user || E'\n';
  gid uuid := gen_random_uuid();
  n   integer;
begin
  -- ERLAUBT
  begin
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms)
    values (gid, 'ok', 'Was kostet Professional? Meine Mail: [E-Mail entfernt]',
            'Der Tarif Professional kostet 39 € pro Monat (Demo-Preis). Weitere Fragen an kontakt@example.de.',
            1180, 96, 1420, 1480);
    r := r || E'C1 gültige Zeile (Antwort mit @ im Kontakt): ok\n';
  exception when others then r := r || 'C1 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.chat_protokoll (gespraech_id, status, antwortzeit_ms)
    values (gid, 'zu_lang', 4), (gid, 'zu_viele_anfragen', 3), (gid, 'ungueltig', 2),
           (gid, 'claude_fehler', 8000), (gid, 'intern_fehler', 20);
    r := r || E'C2 abgelehnte Anfragen und Fehler ohne Texte: ok\n';
  exception when others then r := r || 'C2 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    select count(*) into n from public.chat_protokoll where gespraech_id = gid;
    r := r || case when n = 6 then E'C3 Zählen für die Mengenbremse (6 Zeilen): ok\n'
                   else 'C3 FEHLER: ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'C3 FEHLER: ' || sqlerrm || E'\n'; end;

  -- VERBOTEN: Zeilen, die die Prüfregeln ablehnen müssen (23514)
  begin  -- ok ohne Texte
    insert into public.chat_protokoll (gespraech_id, status, antwortzeit_ms) values (gid, 'ok', 5);
    r := r || E'C4 Status ok ohne Texte: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C4 Status ok ohne Texte abgelehnt: ok\n';
            when others then r := r || 'C4 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- zu_lang MIT Text
    insert into public.chat_protokoll (gespraech_id, status, frage, antwortzeit_ms)
    values (gid, 'zu_lang', 'zu lang', 5);
    r := r || E'C5 Text bei abgelehnter Anfrage: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C5 Text bei abgelehnter Anfrage abgelehnt: ok\n';
            when others then r := r || 'C5 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- E-Mail in der Frage (Sicherheitsnetz E38)
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms)
    values (gid, 'ok', 'Schreib an erika@beispiel.test bitte', 'ok', 1, 1, 1, 5);
    r := r || E'C6 E-Mail in der Frage: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C6 E-Mail in der Frage abgelehnt: ok\n';
            when others then r := r || 'C6 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- Telefonnummer (11 Ziffern mit Leerzeichen)
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms)
    values (gid, 'ok', 'Ruf mich an: 0000 1234567', 'ok', 1, 1, 1, 5);
    r := r || E'C7 Telefonnummer in der Frage: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C7 Telefonnummer in der Frage abgelehnt: ok\n';
            when others then r := r || 'C7 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- Telefonnummer mit Trennzeichen
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms)
    values (gid, 'ok', 'Nummer 0000-123/45-678', 'ok', 1, 1, 1, 5);
    r := r || E'C8 Nummer mit Trennzeichen: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C8 Nummer mit Trennzeichen abgelehnt: ok\n';
            when others then r := r || 'C8 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- ein Preis darf drin stehen (kurze Zahl)
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms)
    values (gid, 'ok', 'Kostet das 29 € oder 39 € im Monat 2026?', 'ok', 1, 1, 1, 5);
    r := r || E'C9 normale Zahlen in der Frage: ok\n';
  exception when others then r := r || 'C9 FEHLER: ' || sqlerrm || E'\n'; end;

  begin  -- zu lange Frage (701 Zeichen)
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms)
    values (gid, 'ok', repeat('a', 701), 'ok', 1, 1, 1, 5);
    r := r || E'C10 Frage mit 701 Zeichen: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C10 Frage mit 701 Zeichen abgelehnt: ok\n';
            when others then r := r || 'C10 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- zu lange Antwort (3001 Zeichen)
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms)
    values (gid, 'ok', 'frage', repeat('a', 3001), 1, 1, 1, 5);
    r := r || E'C11 Antwort mit 3001 Zeichen: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C11 Antwort mit 3001 Zeichen abgelehnt: ok\n';
            when others then r := r || 'C11 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- negative Kosten
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms)
    values (gid, 'ok', 'frage', 'antwort', 1, 1, -1, 5);
    r := r || E'C12 negative Kosten: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C12 negative Kosten abgelehnt: ok\n';
            when others then r := r || 'C12 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- unbekannter Status
    insert into public.chat_protokoll (gespraech_id, status, antwortzeit_ms)
    values (gid, 'egal', 5);
    r := r || E'C13 unbekannter Status: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'C13 unbekannter Status abgelehnt: ok\n';
            when others then r := r || 'C13 anderer Fehler: ' || sqlerrm || E'\n'; end;

  -- VERBOTEN: Ändern und Löschen
  begin
    update public.chat_protokoll set status = 'ok' where gespraech_id = gid;
    r := r || E'C14 Ändern: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'C14 Ändern verboten: ok\n';
            when others then r := r || 'C14 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    delete from public.chat_protokoll where gespraech_id = gid;
    r := r || E'C15 Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'C15 Löschen verboten: ok\n';
            when others then r := r || 'C15 anderer Fehler: ' || sqlerrm || E'\n'; end;

  raise exception '%', r;
end $$;


-- ---------------------------------------------------------------------
-- TEST 4 · Rolle: postgres (Dashboard) · nur LESEN, ändert nichts
-- Erwartet: Zugriffsregeln an, keine Regel, keine Rechte für Besucher
-- und Angemeldete, Rechte für service_role nur select/insert, Auftrag da.
-- ---------------------------------------------------------------------
do $$
declare
  r text := E'TESTERGEBNIS als ' || current_user || E'\n';
  n integer;
begin
  select count(*) into n from pg_class
   where oid = 'public.chat_protokoll'::regclass and relrowsecurity;
  r := r || case when n = 1 then E'D1 Row Level Security eingeschaltet: ok\n'
                 else E'D1 FEHLER: Row Level Security aus\n' end;

  select count(*) into n from pg_policies
   where schemaname = 'public' and tablename = 'chat_protokoll';
  r := r || case when n = 0 then E'D2 keine Zugriffsregel (absichtlich): ok\n'
                 else 'D2 FEHLER: ' || n || E' Regel(n) vorhanden\n' end;

  r := r || case when not has_table_privilege('anon', 'public.chat_protokoll', 'select,insert,update,delete')
                 then E'D3 anon ohne jedes Recht: ok\n' else E'D3 FEHLER: anon hat ein Recht\n' end;
  r := r || case when not has_table_privilege('authenticated', 'public.chat_protokoll', 'select,insert,update,delete')
                 then E'D4 authenticated ohne jedes Recht: ok\n' else E'D4 FEHLER: authenticated hat ein Recht\n' end;
  r := r || case when has_table_privilege('service_role', 'public.chat_protokoll', 'select')
                  and has_table_privilege('service_role', 'public.chat_protokoll', 'insert')
                  and not has_table_privilege('service_role', 'public.chat_protokoll', 'update')
                  and not has_table_privilege('service_role', 'public.chat_protokoll', 'delete')
                 then E'D5 service_role nur lesen und eintragen: ok\n'
                 else E'D5 FEHLER: Rechte von service_role stimmen nicht\n' end;

  select count(*) into n from cron.job
   where jobname = 'chat-protokoll-nach-30-tagen-loeschen' and active;
  r := r || case when n = 1 then E'D6 Löschauftrag nach 30 Tagen aktiv: ok\n'
                 else E'D6 FEHLER: Löschauftrag fehlt oder ist aus\n' end;

  select count(*) into n from public.chat_protokoll;
  r := r || 'D7 Zeilen in der Tabelle (Info, keine Testdaten erwartet): ' || n || E'\n';

  raise exception '%', r;
end $$;


-- ---------------------------------------------------------------------
-- TEST 5A · Rolle: anon (Besucher) · Funktion chat_auswerten (Teil 12)
-- Erwartet: Aufruf verboten (permission denied for function).
-- ---------------------------------------------------------------------
do $$
declare
  r text := E'TESTERGEBNIS als ' || current_user || E'\n';
begin
  begin
    perform public.chat_auswerten(30);
    r := r || E'E1 Aufruf: FEHLER, war möglich\n';
  exception
    when insufficient_privilege then r := r || E'E1 Aufruf verboten: ok\n';
    when others then r := r || 'E1 anderer Fehler: ' || sqlerrm || E'\n'; end;
  raise exception '%', r;
end $$;


-- ---------------------------------------------------------------------
-- TEST 5B · Rolle: authenticated, OHNE einen Nutzer zu wählen
-- (oder mit dem Testkonto, das KEIN Admin ist)
-- Erwartet: Aufruf erlaubt, aber die Funktion lehnt mit EB_ZUGRIFF ab.
-- ---------------------------------------------------------------------
do $$
declare
  r text := E'TESTERGEBNIS als ' || current_user || E'\n';
begin
  begin
    perform public.chat_auswerten(30);
    r := r || E'F1 Nicht-Admin: FEHLER, Zahlen geliefert\n';
  exception
    when others then
      r := r || case when sqlerrm = 'EB_ZUGRIFF' then E'F1 Nicht-Admin abgelehnt (EB_ZUGRIFF): ok\n'
                     else 'F1 anderer Fehler: ' || sqlerrm || E'\n' end;
  end;
  raise exception '%', r;
end $$;


-- ---------------------------------------------------------------------
-- TEST 5C · Rolle: authenticated MIT dem Admin-Konto als Nutzer
-- (im Auswahlfeld unter „User“ das Admin-Konto wählen) · nur LESEN
-- Erwartet: Es kommt ein JSON mit kennzahlen, status und verlauf, und
-- die Zahlen passen zu den Zeilen im Table Editor (chat_protokoll).
-- Zweiter Aufruf mit 14 Tagen muss EB_EINGABE melden (rote Meldung).
-- ---------------------------------------------------------------------
select public.chat_auswerten(30);
-- zweiter Lauf (einzeln): select public.chat_auswerten(14);


-- =====================================================================
-- TESTS ZU TEIL 13 (Kosten-Dashboard, datenmodell.md v1.8, E47–E50)
-- Alle Tests bleiben ohne Spuren (rote Meldung = Rückgängig).
-- =====================================================================

-- ---------------------------------------------------------------------
-- TEST 6A · Rolle: postgres, mit „set local role“ als service_role
-- (so schreibt die Funktion „chat“). Die zwei Zeilen „begin;“ und
-- „set local role service_role;“ MIT einfügen.
-- Erwartet: gültige Zeilen mit den neuen Spalten und ohne sie (wie ältere
-- Zeilen) werden angenommen; alle Regelverstöße werden abgelehnt.
-- ---------------------------------------------------------------------
begin;
set local role service_role;
do $$
declare
  r   text := E'TESTERGEBNIS als ' || current_user || E'\n';
  gid uuid := gen_random_uuid();
begin
  begin  -- G1 gültig, alle sechs neuen Spalten
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms,
       modell, anweisung_version, seite, geraet, tokens_cache_lesen, tokens_cache_schreiben)
    values (gid, 'ok', 'Was kostet der Tournament Planner?', '29 € (Demo-Preis).', 1180, 96, 1420, 1480,
            'claude-haiku-5-5', '1.0', 'produkte/tournament-planner.html', 'handy', 0, 0);
    r := r || E'G1 gültige Zeile mit neuen Spalten: ok\n';
  exception when others then r := r || 'G1 FEHLER: ' || sqlerrm || E'\n'; end;

  begin  -- G2 gültig, ohne die neuen Spalten (so sehen ältere Zeilen aus)
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms)
    values (gid, 'ok', 'Gibt es einen Rabatt?', 'Dazu liegen mir keine Angaben vor.', 1, 1, 1, 5);
    r := r || E'G2 gültige Zeile ohne neue Spalten: ok\n';
  exception when others then r := r || 'G2 FEHLER: ' || sqlerrm || E'\n'; end;

  begin  -- G3 Modell bei Fehler (nur bei ok erlaubt)
    insert into public.chat_protokoll (gespraech_id, status, antwortzeit_ms, modell)
    values (gid, 'claude_fehler', 5, 'claude-haiku-5-5');
    r := r || E'G3 Modell bei Status claude_fehler: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G3 Modell bei claude_fehler abgelehnt: ok\n';
            when others then r := r || 'G3 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- G4 Seite bei abgelehnter Anfrage
    insert into public.chat_protokoll (gespraech_id, status, antwortzeit_ms, seite)
    values (gid, 'zu_lang', 5, 'shop.html');
    r := r || E'G4 Seite bei zu_lang: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G4 Seite bei zu_lang abgelehnt: ok\n';
            when others then r := r || 'G4 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- G5 Geräteart nicht handy/computer
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms, geraet)
    values (gid, 'ok', 'frage', 'antwort', 1, 1, 1, 5, 'tablet');
    r := r || E'G5 Geräteart tablet: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G5 Geräteart tablet abgelehnt: ok\n';
            when others then r := r || 'G5 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- G6 Seite mit @ (Personenbezug)
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms, seite)
    values (gid, 'ok', 'frage', 'antwort', 1, 1, 1, 5, 'erika@beispiel.test');
    r := r || E'G6 Seite mit @: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G6 Seite mit @ abgelehnt: ok\n';
            when others then r := r || 'G6 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- G7 Seite mit Parameter und Anker
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms, seite)
    values (gid, 'ok', 'frage', 'antwort', 1, 1, 1, 5, 'shop.html?kategorie=tools#produkte');
    r := r || E'G7 Seite mit Parameter und Anker: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G7 Seite mit Parameter und Anker abgelehnt: ok\n';
            when others then r := r || 'G7 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- G8 Seite mit 61 Zeichen
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms, seite)
    values (gid, 'ok', 'frage', 'antwort', 1, 1, 1, 5, repeat('a', 61));
    r := r || E'G8 Seite mit 61 Zeichen: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G8 Seite mit 61 Zeichen abgelehnt: ok\n';
            when others then r := r || 'G8 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- G9 Modell mit Großbuchstaben und Leerzeichen
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms, modell)
    values (gid, 'ok', 'frage', 'antwort', 1, 1, 1, 5, 'Claude Haiku');
    r := r || E'G9 Modell mit Großbuchstaben: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G9 Modell mit Großbuchstaben abgelehnt: ok\n';
            when others then r := r || 'G9 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- G10 negative Cache-Tokens
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms, tokens_cache_lesen)
    values (gid, 'ok', 'frage', 'antwort', 1, 1, 1, 5, -1);
    r := r || E'G10 negative Cache-Tokens: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G10 negative Cache-Tokens abgelehnt: ok\n';
            when others then r := r || 'G10 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin  -- G11 Anweisungsfassung zu lang (21 Zeichen)
    insert into public.chat_protokoll
      (gespraech_id, status, frage, antwort, tokens_ein, tokens_aus, kosten_mikro_usd, antwortzeit_ms, anweisung_version)
    values (gid, 'ok', 'frage', 'antwort', 1, 1, 1, 5, repeat('1', 21));
    r := r || E'G11 Anweisungsfassung mit 21 Zeichen: FEHLER, wurde angenommen\n';
  exception when check_violation then r := r || E'G11 Anweisungsfassung mit 21 Zeichen abgelehnt: ok\n';
            when others then r := r || 'G11 anderer Fehler: ' || sqlerrm || E'\n'; end;

  raise exception '%', r;
end $$;


-- ---------------------------------------------------------------------
-- TEST 6B · Rolle: authenticated MIT dem Admin-Konto als Nutzer
-- Erwartet: alle Schlüssel der neuen Funktion sind da; die Kosten-Zahlen
-- werden zum Vergleich mit Test 6C angezeigt. Ändert nichts.
-- ---------------------------------------------------------------------
do $$
declare
  d      jsonb;
  k      text;
  fehlt  text := '';
  r      text := E'TESTERGEBNIS als ' || current_user || E'\n';
begin
  d := public.chat_auswerten(30);
  foreach k in array array['zeitraum_tage', 'stand', 'kosten', 'kennzahlen', 'gespraeche', 'status',
                           'verlauf', 'seiten', 'geraete', 'modelle', 'anweisungen'] loop
    if not jsonb_exists(d, k) then fehlt := fehlt || k || ' '; end if;
  end loop;
  r := r || case when fehlt = '' then E'H1 alle elf Schlüssel vorhanden: ok\n'
                 else 'H1 FEHLER, es fehlt: ' || fehlt || E'\n' end;
  r := r || 'H2 kosten (mit Test 6C vergleichen): ' || (d -> 'kosten')::text || E'\n';
  r := r || 'H3 gespraeche: ' || (d -> 'gespraeche')::text || E'\n';
  r := r || 'H4 seiten: ' || (d -> 'seiten')::text || E'\n';
  r := r || 'H5 geraete: ' || (d -> 'geraete')::text || E'\n';
  r := r || 'H6 modelle: ' || (d -> 'modelle')::text || E'\n';
  r := r || 'H7 anweisungen: ' || (d -> 'anweisungen')::text || E'\n';
  raise exception '%', r;
end $$;
-- zweiter Lauf (einzeln): select public.chat_auswerten(14);   -> EB_EINGABE


-- ---------------------------------------------------------------------
-- TEST 6C · Rolle: postgres (Dashboard) · nur LESEN, zum Nachrechnen
-- Die drei Zahlen müssen zu H2 aus Test 6B passen: monat_mikro_usd,
-- heute_mikro_usd (deutsche Zeit). Hochrechnung zur Probe von Hand:
-- monat / vergangene Tage im Monat x Tage im Monat.
-- ---------------------------------------------------------------------
select
  coalesce(sum(kosten_mikro_usd), 0) as monat_mikro_usd,
  coalesce(sum(kosten_mikro_usd) filter (
    where erstellt_am >= ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin'), 0)
                                     as heute_mikro_usd,
  count(*) filter (where kosten_mikro_usd is not null) as antworten_im_monat,
  round(extract(epoch from (now() - (date_trunc('month', now() at time zone 'Europe/Berlin')::timestamp
        at time zone 'Europe/Berlin'))) / 86400.0, 2) as vergangene_tage
from public.chat_protokoll
where status = 'ok'
  and erstellt_am >= date_trunc('month', now() at time zone 'Europe/Berlin')::timestamp at time zone 'Europe/Berlin';


-- ---------------------------------------------------------------------
-- TEST 6D · Rolle: anon und danach authenticated ohne Nutzer
-- Gilt Test 5A (anon: Aufruf verboten) und 5B (authenticated, nicht Admin:
-- EB_ZUGRIFF) NACH Teil 13 noch? Beide einfach noch einmal ausführen.
-- ---------------------------------------------------------------------


-- =====================================================================
-- TESTS ZU TEIL 14 (Kontaktanfragen, datenmodell.md v1.9, E51–E56)
-- Vorher schema.sql Teil 14 im SQL Editor ausführen.
-- Alle Tests laufen als „postgres“ (Standard im SQL Editor) und wechseln
-- selbst die Rolle. Alle bleiben ohne Spuren (rote Meldung = Rückgängig).
-- Nur erfundene Werte.
-- ERWARTET: Jede Zeile endet auf „ok“. Steht „FEHLER“ da: NICHT weitermachen.
-- =====================================================================

-- ---------------------------------------------------------------------
-- TEST 7A · Rolle: postgres, mit „set local role“ als service_role
-- (so schreibt die Funktion „chat“). Die zwei Zeilen „begin;“ und
-- „set local role service_role;“ MIT einfügen.
-- Erwartet: gültige Anfragen angenommen, alle Regelverstöße abgelehnt,
-- Ändern und Löschen verboten.
-- ---------------------------------------------------------------------
begin;
set local role service_role;
do $$
declare
  r   text := E'TESTERGEBNIS als ' || current_user || E'\n';
  gid uuid := gen_random_uuid();
  n   integer;
begin
  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen, bestellnummer)
    values (gid, 'Mila Beispiel', 'mila@example.com', 'Meine Bestellung ist nicht angekommen.', 'EB-2026-000004');
    r := r || E'G1 gültige Anfrage mit Bestellnummer: ok\n';
  exception when others then r := r || 'G1 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen)
    values (gid, 'Mila Beispiel', 'mila@example.com', 'Ich möchte mit einem Menschen sprechen.');
    r := r || E'G2 gültige Anfrage ohne Bestellnummer: ok\n';
  exception when others then r := r || 'G2 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen)
    values (gid, 'M', 'mila@example.com', 'Ich möchte mit einem Menschen sprechen.');
    r := r || E'G3 Name mit 1 Zeichen: FEHLER, angenommen\n';
  exception when check_violation then r := r || E'G3 Name zu kurz abgelehnt: ok\n';
            when others then r := r || 'G3 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen)
    values (gid, 'Mila Beispiel', 'mila.example.com', 'Ich möchte mit einem Menschen sprechen.');
    r := r || E'G4 E-Mail ohne @: FEHLER, angenommen\n';
  exception when check_violation then r := r || E'G4 E-Mail ohne @ abgelehnt: ok\n';
            when others then r := r || 'G4 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen)
    values (gid, 'Mila Beispiel', 'mila @example.com', 'Ich möchte mit einem Menschen sprechen.');
    r := r || E'G5 E-Mail mit Leerzeichen: FEHLER, angenommen\n';
  exception when check_violation then r := r || E'G5 E-Mail mit Leerzeichen abgelehnt: ok\n';
            when others then r := r || 'G5 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen)
    values (gid, 'Mila Beispiel', 'mila@example.com', 'Zu kurz');
    r := r || E'G6 Anliegen mit 7 Zeichen: FEHLER, angenommen\n';
  exception when check_violation then r := r || E'G6 Anliegen zu kurz abgelehnt: ok\n';
            when others then r := r || 'G6 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen)
    values (gid, 'Mila Beispiel', 'mila@example.com', repeat('a', 1001));
    r := r || E'G7 Anliegen mit 1001 Zeichen: FEHLER, angenommen\n';
  exception when check_violation then r := r || E'G7 Anliegen zu lang abgelehnt: ok\n';
            when others then r := r || 'G7 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen, bestellnummer)
    values (gid, 'Mila Beispiel', 'mila@example.com', 'Ich möchte mit einem Menschen sprechen.', 'EB<script>');
    r := r || E'G8 Bestellnummer mit Sonderzeichen: FEHLER, angenommen\n';
  exception when check_violation then r := r || E'G8 Bestellnummer mit Sonderzeichen abgelehnt: ok\n';
            when others then r := r || 'G8 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen, status)
    values (gid, 'Mila Beispiel', 'mila@example.com', 'Ich möchte mit einem Menschen sprechen.', 'erledigt');
    r := r || E'G9 erledigt ohne Zeitpunkt: FEHLER, angenommen\n';
  exception when check_violation then r := r || E'G9 erledigt ohne Zeitpunkt abgelehnt: ok\n';
            when others then r := r || 'G9 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen, status)
    values (gid, 'Mila Beispiel', 'mila@example.com', 'Ich möchte mit einem Menschen sprechen.', 'offen');
    r := r || E'G10 unbekannter Status: FEHLER, angenommen\n';
  exception when check_violation then r := r || E'G10 unbekannter Status abgelehnt: ok\n';
            when others then r := r || 'G10 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    select count(*) into n from public.kontaktanfragen where gespraech_id = gid;
    r := r || case when n = 2 then E'G11 Zählen für die Mengenbremse (2 gültige Zeilen): ok\n'
                   else 'G11 FEHLER, Anzahl ' || n || E'\n' end;
  exception when others then r := r || 'G11 FEHLER: ' || sqlerrm || E'\n'; end;

  begin
    update public.kontaktanfragen set status = 'neu' where gespraech_id = gid;
    r := r || E'G12 Ändern: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G12 Ändern verboten: ok\n';
            when others then r := r || 'G12 anderer Fehler: ' || sqlerrm || E'\n'; end;

  begin
    delete from public.kontaktanfragen where gespraech_id = gid;
    r := r || E'G13 Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'G13 Löschen verboten: ok\n';
            when others then r := r || 'G13 anderer Fehler: ' || sqlerrm || E'\n'; end;

  raise exception '%', r;
end $$;
rollback;


-- ---------------------------------------------------------------------
-- TEST 7B · Rolle: postgres; wechselt selbst zu anon, Kunde und Admin
-- Der Test legt eine Anfrage als postgres an und prüft dann, was jede
-- Rolle damit machen darf. „Kunde“ ist eine erfundene Konto-Nummer, die in
-- keiner Tabelle steht (angemeldet, aber nicht Admin); „Admin“ ist das
-- echte Admin-Konto aus der Tabelle kunden. Es werden keine Namen oder
-- Adressen von Konten ausgegeben.
-- Erwartet: anon nichts · Kunde sieht 0 und ändert 0 Zeilen · Admin sieht
-- die Zeile und ändert genau eine, aber nur Status und Zeitpunkt.
-- ---------------------------------------------------------------------
do $$
declare
  r      text := E'TESTERGEBNIS (Start als ' || current_user || E')\n';
  adm    uuid;
  kunde  uuid := gen_random_uuid();
  n      integer;
begin
  select konto_id into adm from public.kunden where rolle = 'admin' and konto_id is not null limit 1;
  if adm is null then
    raise exception 'Kein Admin-Konto gefunden: Test nicht möglich';
  end if;

  insert into public.kontaktanfragen (gespraech_id, name, email, anliegen)
  values (gen_random_uuid(), 'Test Beispiel', 'test@example.com', 'Das ist eine erfundene Testanfrage.');

  -- ===== Besucher (anon) =====
  set local role anon;
  begin
    perform count(*) from public.kontaktanfragen;
    r := r || E'H1 anon Lesen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'H1 anon Lesen verboten: ok\n';
            when others then r := r || 'H1 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen)
    values (gen_random_uuid(), 'Test Beispiel', 'test@example.com', 'Das ist eine erfundene Testanfrage.');
    r := r || E'H2 anon Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'H2 anon Eintragen verboten: ok\n';
            when others then r := r || 'H2 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== angemeldeter Kunde (nicht Admin) =====
  perform set_config('request.jwt.claim.sub', kunde::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', kunde::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.kontaktanfragen;
    r := r || case when n = 0 then E'H3 Kunde sieht 0 Zeilen: ok\n'
                   else 'H3 FEHLER, Kunde sieht ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'H3 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.kontaktanfragen set status = 'erledigt', erledigt_am = now();
    get diagnostics n = row_count;
    r := r || case when n = 0 then E'H4 Kunde ändert 0 Zeilen: ok\n'
                   else 'H4 FEHLER, Kunde änderte ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'H4 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.kontaktanfragen;
    r := r || E'H5 Kunde Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'H5 Kunde Löschen verboten: ok\n';
            when others then r := r || 'H5 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    insert into public.kontaktanfragen (gespraech_id, name, email, anliegen)
    values (gen_random_uuid(), 'Test Beispiel', 'test@example.com', 'Das ist eine erfundene Testanfrage.');
    r := r || E'H6 Kunde Eintragen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'H6 Kunde Eintragen verboten: ok\n';
            when others then r := r || 'H6 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  -- ===== Admin =====
  perform set_config('request.jwt.claim.sub', adm::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', adm::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.kontaktanfragen;
    r := r || case when n >= 1 then E'H7 Admin sieht die Anfrage: ok\n'
                   else 'H7 FEHLER, Admin sieht ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'H7 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.kontaktanfragen set status = 'erledigt', erledigt_am = now()
    where anfrage_id = (select min(anfrage_id) from public.kontaktanfragen);
    get diagnostics n = row_count;
    r := r || case when n = 1 then E'H8 Admin ändert genau 1 Zeile (Status): ok\n'
                   else 'H8 FEHLER, Admin änderte ' || n || E' Zeilen\n' end;
  exception when others then r := r || 'H8 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    update public.kontaktanfragen set anliegen = 'Ein ganz anderer Text als vorher.';
    r := r || E'H9 Admin ändert den Text: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'H9 Admin kann den Text nicht ändern: ok\n';
            when others then r := r || 'H9 anderer Fehler: ' || sqlerrm || E'\n'; end;
  begin
    delete from public.kontaktanfragen;
    r := r || E'H10 Admin Löschen: FEHLER, war möglich\n';
  exception when insufficient_privilege then r := r || E'H10 Admin Löschen verboten: ok\n';
            when others then r := r || 'H10 anderer Fehler: ' || sqlerrm || E'\n'; end;
  reset role;

  raise exception '%', r;
end $$;


-- ---------------------------------------------------------------------
-- TEST 7C · Rolle: postgres · nur LESEN
-- Erwartet: Der Löschauftrag „kontaktanfragen-nach-frist-loeschen“ steht
-- da (Zeitplan 35 3 * * *), und die Tabelle hat Row Level Security an.
-- ---------------------------------------------------------------------
select jobname, schedule, active
from cron.job
where jobname = 'kontaktanfragen-nach-frist-loeschen';

select relname, relrowsecurity as rls_an
from pg_class
where oid = 'public.kontaktanfragen'::regclass;


-- ---------------------------------------------------------------------
-- TEST 7D · Rolle: postgres · Löschfristen von Hand prüfen
-- Legt vier Anfragen mit Datum in der Vergangenheit an, führt den
-- gleichen Löschbefehl wie der Auftrag aus und zeigt, was übrig bleibt.
-- Erwartet: erledigt vor 31 Tagen und neu vor 91 Tagen sind weg;
-- erledigt vor 29 Tagen und neu vor 89 Tagen bleiben.
-- ---------------------------------------------------------------------
do $$
declare
  r   text := E'TESTERGEBNIS als ' || current_user || E'\n';
  gid uuid := gen_random_uuid();
  n   integer;
begin
  insert into public.kontaktanfragen (gespraech_id, name, email, anliegen, status, erstellt_am, erledigt_am) values
    (gid, 'Test Eins',  'eins@example.com',  'Erledigt vor 31 Tagen, wird gelöscht.', 'erledigt', now() - interval '40 days', now() - interval '31 days'),
    (gid, 'Test Zwei',  'zwei@example.com',  'Erledigt vor 29 Tagen, bleibt erhalten.', 'erledigt', now() - interval '40 days', now() - interval '29 days'),
    (gid, 'Test Drei',  'drei@example.com',  'Offen seit 91 Tagen, wird gelöscht.',    'neu', now() - interval '91 days', null),
    (gid, 'Test Vier',  'vier@example.com',  'Offen seit 89 Tagen, bleibt erhalten.',  'neu', now() - interval '89 days', null);

  delete from public.kontaktanfragen
   where (status = 'erledigt' and erledigt_am < now() - interval '30 days')
      or (status = 'neu'      and erstellt_am < now() - interval '90 days');

  select count(*) into n from public.kontaktanfragen where gespraech_id = gid;
  r := r || case when n = 2 then E'K1 genau 2 von 4 bleiben: ok\n' else 'K1 FEHLER, übrig: ' || n || E'\n' end;
  select count(*) into n from public.kontaktanfragen
   where gespraech_id = gid and name in ('Test Zwei', 'Test Vier');
  r := r || case when n = 2 then E'K2 es sind die richtigen beiden (Zwei und Vier): ok\n' else 'K2 FEHLER' || E'\n' end;

  raise exception '%', r;
end $$;
