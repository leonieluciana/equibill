/* =====================================================================
   data/seed.js – erfundener Demobetrieb
   ALLE Namen, Adressen, Telefonnummern, Bankdaten und Beträge sind
   erfunden (example.com, Nullen, „fiktiv“). Keine echten Personen/Pferde.

   Die Daten werden relativ zum heutigen Datum erzeugt (die letzten drei
   Monate plus der laufende Monat), damit „aktueller Monat“ immer stimmt.
   Beträge entstehen mit derselben Logik wie in der Anwendung
   (resolvePrice → buildServiceEntry → calcLine), daher sind sie konsistent.
   ===================================================================== */
import { TABLES, DATA_VERSION } from '../config.js';
import { newId } from '../core/ids.js';
import { toISODate, monthKeyOf, addMonths, addDays, dayInMonth, lastDayOfMonth, formatMonth, isWithin } from '../core/dates.js';
import { resolvePrice, billingCustomerId } from '../domain/pricing.js';
import { buildServiceEntry } from '../domain/entries.js';
import { allocate } from '../domain/allocation.js';

export function createDemoData(refDate) {
  const today = toISODate(refDate);
  const ts = refDate.toISOString();
  const m0 = monthKeyOf(today);
  const months = [addMonths(m0, -3), addMonths(m0, -2), addMonths(m0, -1), m0];
  const [m3, m2, m1] = months;
  const dataStart = `${m3}-01`;

  const T = Object.fromEntries(TABLES.map((t) => [t, []]));
  const orgId = newId();
  const add = (table, row) => {
    const r = { id: newId(), organization_id: orgId, ...row, created_at: ts, updated_at: ts };
    T[table].push(r);
    return r;
  };

  /* ---------- Betrieb, Person, Einstellungen ---------- */
  T.organizations.push({ id: orgId, name: 'Ausbildungsstall Beispielhof', shop_customer_id: null, created_at: ts, updated_at: ts });
  const user = { id: newId(), display_name: 'Mila Beispiel', email: 'mila.beispiel@example.com', created_at: ts, updated_at: ts };
  T.users.push(user);
  add('organization_members', { user_id: user.id, role: 'owner' });
  add('organization_settings', {
    legal_name: 'Ausbildungsstall Beispielhof – Mila Beispiel (fiktiv)',
    street: 'Musterweg 1', postal_code: '12345', city: 'Musterstadt', country: 'DE',
    email: 'kontakt@example.com', phone: '+49 000 0000000', website: 'www.example.com',
    tax_number: '00/000/00000 (Platzhalter)', small_business: false,
    default_tax_rate_bp: 1900, default_payment_terms_days: 14,
    bank_account_holder: 'Mila Beispiel', bank_iban: 'DE00 0000 0000 0000 0000 00', bank_bic: 'XXXXDEXXXXX',
    invoice_number_prefix: 'RE', next_invoice_number: 1,
    invoice_footer_text: 'Demo-Rechnung eines fiktiven Betriebs – keine echte Forderung.',
    logo_document_id: null,
  });

  /* ---------- Kategorien und Leistungskatalog ---------- */
  const cat = {};
  [
    ['beritt', 'Beritt', 'service'], ['training', 'Training', 'service'], ['unterricht', 'Unterricht', 'service'],
    ['turnier', 'Turnierservice', 'service'], ['transport', 'Transport & Fahrten', 'service'],
    ['unterbringung', 'Unterbringung', 'expense'], ['auslagen', 'Weiterberechnete Auslagen', 'expense'],
    ['sonstiges', 'Sonstige Dienstleistungen', 'service'],
  ].forEach(([key, name, kind], i) => { cat[key] = add('service_categories', { name, kind, sort_order: i + 1, status: 'active' }); });

  const svc = {};
  [
    ['vollberitt', 'beritt', 'Vollberitt', 'month', 69000],
    ['teilberitt', 'beritt', 'Teilberitt', 'month', 42000],
    ['beritt', 'beritt', 'Beritt (Einzeleinheit)', 'session', 4500],
    ['training', 'training', 'Trainingseinheit', 'session', 5000],
    ['unterricht', 'unterricht', 'Unterricht (45 Min.)', 'session', 5500],
    ['vorstellung', 'turnier', 'Turniervorstellung je Start', 'piece', 6000],
    ['vorbereitung', 'turnier', 'Turniervorbereitung', 'session', 4500],
    ['transport_km', 'transport', 'Pferdetransport je km', 'km', 110],
    ['fahrt_km', 'transport', 'Fahrtkosten Reiterin je km', 'km', 30],
    ['boxenmiete', 'unterbringung', 'Boxenmiete (Auslage)', 'day', null],
    ['hufschmied', 'auslagen', 'Hufschmied (Auslage)', 'flat', null],
    ['startgeld', 'auslagen', 'Start-/Nenngeld (Auslage)', 'flat', null],
    ['sonstiges', 'sonstiges', 'Sonstige Leistung', 'flat', null],
  ].forEach(([key, c, name, unit, price]) => {
    svc[key] = add('service_catalog', { category_id: cat[c].id, name, unit, default_price_cents: price, tax_rate_bp: 1900, status: 'active' });
  });

  /* ---------- Kunden ---------- */
  const cust = {};
  const customer = (key, data) => {
    cust[key] = add('customers', {
      first_name: '', last_name: '', company_name: '', street: '', postal_code: '', city: '', country: 'DE',
      email: '', phone: '', payment_terms_days: null, notes: '', status: 'active', ...data,
    });
  };
  customer('beispiel', { first_name: 'Johanna', last_name: 'Beispiel', street: 'Lindenallee 4', postal_code: '12345', city: 'Musterstadt', email: 'johanna.beispiel@example.com', phone: '+49 000 0000101' });
  customer('sonnenwiese', { first_name: 'Maren', last_name: 'Probe', company_name: 'Gestüt Sonnenwiese GmbH', street: 'Am Gestüt 12', postal_code: '23456', city: 'Beispielhausen', email: 'buchhaltung@example.com', phone: '+49 000 0000102', payment_terms_days: 30, notes: 'Rahmenvereinbarung für alle Gestütspferde. Rechnungen bitte an die Buchhaltung.' });
  customer('lea', { first_name: 'Lea', last_name: 'Testmann', street: 'Kastanienweg 7', postal_code: '12345', city: 'Musterstadt', email: 'lea.testmann@example.com', notes: 'Eigentümerin von Nuvola, nimmt Unterricht. Rechnungen gehen an Thomas Testmann.' });
  customer('thomas', { first_name: 'Thomas', last_name: 'Testmann', street: 'Kastanienweg 7', postal_code: '12345', city: 'Musterstadt', email: 'thomas.testmann@example.com', phone: '+49 000 0000104', payment_terms_days: 14 });
  customer('clara', { first_name: 'Clara', last_name: 'Fiktiv', street: 'Feldstraße 21', postal_code: '34567', city: 'Probefeld', email: 'clara.fiktiv@example.com', phone: '+49 000 0000105', notes: 'Pferd steht im eigenen Stall (18 km), Anfahrt wird berechnet.' });
  customer('musterhof', { first_name: 'Jonas', last_name: 'Muster', company_name: 'Reitsport Musterhof KG', street: 'Hofweg 3', postal_code: '45678', city: 'Musterdorf', email: 'info.musterhof@example.com', phone: '+49 000 0000106', payment_terms_days: 21 });
  customer('felix', { first_name: 'Felix', last_name: 'Exempel', street: 'Uferweg 9', postal_code: '12345', city: 'Musterstadt', email: 'felix.exempel@example.com', status: 'archived', notes: `Betreuung von Florentin endete zum ${lastDayOfMonth(m3).split('-').reverse().join('.')}.` });

  /* ---------- Pferde mit Eigentümer und Rechnungsempfänger ---------- */
  const horse = {};
  const addHorse = (key, data, owners, billing) => {
    horse[key] = add('horses', {
      birth_year: null, sex: null, breed: '', location: 'Beispielhof', care_end: null,
      status: 'active', photo_document_id: null, notes: '', ...data,
    });
    const from = data.care_start;
    const to = data.care_end ?? null;
    owners.forEach((o) => add('horse_customer_relationships', { horse_id: horse[key].id, customer_id: cust[o].id, role: 'owner', valid_from: from, valid_to: to }));
    add('horse_customer_relationships', { horse_id: horse[key].id, customer_id: cust[billing].id, role: 'billing', valid_from: from, valid_to: to });
  };
  addHorse('herbstwind', { name: 'Herbstwind', birth_year: 2016, sex: 'gelding', breed: 'Holsteiner', location: 'Beispielhof, Box 3', care_start: '2024-04-01', notes: 'Springpferd, Ziel: Klasse M. Reagiert empfindlich auf Wetterwechsel.' }, ['beispiel'], 'beispiel');
  addHorse('sternschnuppe', { name: 'Sternschnuppe', birth_year: 2019, sex: 'mare', breed: 'Hannoveraner', location: 'Beispielhof, Box 5', care_start: '2025-02-01' }, ['beispiel'], 'beispiel');
  addHorse('ventoux', { name: 'Ventoux', birth_year: 2015, sex: 'gelding', breed: 'Oldenburger', location: 'Beispielhof, Box 1', care_start: '2023-09-01' }, ['sonnenwiese'], 'sonnenwiese');
  addHorse('quinta', { name: 'Quinta Rosa', birth_year: 2021, sex: 'mare', breed: 'Holsteiner', location: 'Beispielhof, Box 2', care_start: '2025-08-01', notes: 'Jungpferd, erste Turniere. Aufpreis für Jungpferdeausbildung vereinbart.' }, ['sonnenwiese'], 'sonnenwiese');
  addHorse('lindgren', { name: 'Lindgren', birth_year: 2012, sex: 'gelding', breed: 'Westfale', location: 'Gestüt Sonnenwiese (Weide)', care_start: '2024-01-15', status: 'inactive', notes: `Weidepause seit ${formatMonth(m1)}, Beritt pausiert.` }, ['sonnenwiese'], 'sonnenwiese');
  addHorse('nuvola', { name: 'Nuvola', birth_year: 2017, sex: 'mare', breed: 'KWPN', location: 'Beispielhof, Box 7', care_start: '2025-03-01' }, ['lea'], 'thomas');
  addHorse('merlot', { name: 'Merlot', birth_year: 2014, sex: 'gelding', breed: 'Trakehner', location: 'Stall Fiktiv, Probefeld (18 km)', care_start: '2025-06-01' }, ['clara'], 'clara');
  addHorse('amira', { name: 'Amira', birth_year: 2018, sex: 'mare', breed: 'Oldenburger', location: 'Beispielhof, Box 4', care_start: '2024-11-01' }, ['musterhof'], 'musterhof');
  addHorse('kalinka', { name: 'Kalinka', birth_year: 2020, sex: 'mare', breed: 'Holsteiner', location: 'Reitsport Musterhof', care_start: '2025-10-01', notes: 'Turniervorbereitung beim Eigentümer vor Ort.' }, ['musterhof'], 'musterhof');
  addHorse('florentin', { name: 'Florentin', birth_year: 2010, sex: 'gelding', breed: 'Hannoveraner', location: 'Beispielhof, Box 6', care_start: '2025-05-01', care_end: lastDayOfMonth(m3), status: 'archived', notes: 'Betreuung beendet (Verkauf). Historie bleibt erhalten.' }, ['felix'], 'felix');

  /* ---------- Preisvereinbarungen ---------- */
  add('price_agreements', { service_id: svc.vollberitt.id, horse_id: null, customer_id: cust.sonnenwiese.id, price_cents: 65000, valid_from: '2025-01-01', valid_to: null, note: 'Rahmenvereinbarung Gestüt' });
  add('price_agreements', { service_id: svc.vollberitt.id, horse_id: horse.quinta.id, customer_id: null, price_cents: 72000, valid_from: '2025-08-01', valid_to: null, note: 'Jungpferdeausbildung (Aufpreis)' });
  add('price_agreements', { service_id: svc.vollberitt.id, horse_id: horse.amira.id, customer_id: null, price_cents: 66000, valid_from: '2024-11-01', valid_to: lastDayOfMonth(m1), note: 'Einführungspreis' });
  add('price_agreements', { service_id: svc.vollberitt.id, horse_id: horse.amira.id, customer_id: null, price_cents: 68000, valid_from: `${m0}-01`, valid_to: null, note: `Preisanpassung ab ${formatMonth(m0)}` });
  add('price_agreements', { service_id: svc.beritt.id, horse_id: null, customer_id: cust.clara.id, price_cents: 4000, valid_from: '2025-06-01', valid_to: null, note: 'Sonderpreis bei 4 Einheiten pro Monat' });

  /* ---------- Hilfsfunktion: Leistung erfassen wie in der App ---------- */
  const entry = (horseKey, svcKey, date, opts = {}) => {
    if (date > today) return null; // nichts in der Zukunft erfassen
    const h = horse[horseKey];
    if (!isWithin(date, h.care_start, h.care_end)) return null;
    const service = svc[svcKey];
    const customerId = billingCustomerId(T.horse_customer_relationships, h.id, date);
    const price = opts.unit_price_cents !== undefined
      ? { price_cents: opts.unit_price_cents, price_source: 'manual', price_agreement_id: null }
      : resolvePrice({ agreements: T.price_agreements, service, horseId: h.id, customerId, date });
    return add('service_entries', buildServiceEntry({
      service_date: date, category_id: service.category_id, service_id: service.id,
      horse_id: h.id, customer_id: customerId,
      description: opts.description ?? service.name,
      quantity_milli: opts.quantity_milli ?? 1000, unit: service.unit,
      unit_price_cents: price.price_cents, tax_rate_bp: service.tax_rate_bp,
      price_source: price.price_source, price_agreement_id: price.price_agreement_id,
      recurring_service_id: opts.recurring_service_id, recurring_period: opts.recurring_period,
      tournament_id: opts.tournament_id,
    }));
  };

  /* ---------- Wiederkehrende Leistungen und ihre Monatseinträge ---------- */
  const recurring = (horseKey, svcKey, extra = {}) => {
    const h = horse[horseKey];
    const r = add('recurring_services', {
      horse_id: h.id, customer_id: null, service_id: svc[svcKey].id, quantity_milli: 1000,
      interval: 'monthly', day_of_month: 1,
      start_date: h.care_start > dataStart ? h.care_start : dataStart,
      end_date: h.care_end ?? null, status: h.care_end ? 'ended' : 'active', ...extra,
    });
    for (const m of months) {
      const date = dayInMonth(m, r.day_of_month);
      if (!isWithin(date, r.start_date, r.end_date)) continue;
      entry(horseKey, svcKey, date, { description: `${svc[svcKey].name} ${formatMonth(m)}`, recurring_service_id: r.id, recurring_period: m });
    }
  };
  ['herbstwind', 'ventoux', 'quinta', 'amira', 'florentin'].forEach((k) => recurring(k, 'vollberitt'));
  ['sternschnuppe', 'nuvola'].forEach((k) => recurring(k, 'teilberitt'));

  /* ---------- Einzelne Leistungen je Monat ---------- */
  for (const m of months) {
    [4, 11, 18, 25].forEach((d) => {
      const date = dayInMonth(m, d);
      entry('merlot', 'beritt', date);
      entry('merlot', 'fahrt_km', date, { quantity_milli: 36000, description: 'Anfahrt Stall Fiktiv (hin und zurück, 36 km)' });
    });
    [6, 20].forEach((d) => entry('merlot', 'unterricht', dayInMonth(m, d), { description: 'Unterricht Clara Fiktiv mit Merlot (45 Min.)' }));
    [5, 12, 19, 26].forEach((d) => entry('nuvola', 'unterricht', dayInMonth(m, d), { description: 'Unterricht Lea Testmann mit Nuvola (45 Min.)' }));
    [3, 10, 17, 24].forEach((d) => entry('kalinka', 'vorbereitung', dayInMonth(m, d)));
    [9, 23].forEach((d) => entry('herbstwind', 'training', dayInMonth(m, d), { description: 'Springtraining (Gymnastikreihe)' }));
    if (m === m3 || m === m2) [7, 14, 21].forEach((d) => entry('lindgren', 'beritt', dayInMonth(m, d)));
  }
  entry('ventoux', 'hufschmied', dayInMonth(m1, 8), { unit_price_cents: 9500, description: 'Hufschmied – Auslage laut Beleg (vier Eisen)' });

  /* ---------- Turniere, gemeinsame Kosten und deren Verteilung ---------- */
  const tournament = (data, horseKeys) => {
    const t = add('tournaments', { notes: '', ...data });
    horseKeys.forEach((k) => add('tournament_participants', { tournament_id: t.id, horse_id: horse[k].id, notes: '' }));
    return t;
  };
  const expense = (t, data, horseKeys, customAmounts) => {
    const e = add('expenses', {
      tournament_id: t.id, expense_date: data.date, category_id: cat[data.cat].id, description: data.description,
      net_cents: data.net_cents, tax_rate_bp: 1900, allocation_method: data.method,
      allocation_status: horseKeys.length ? 'allocated' : 'open', receipt_document_id: null,
    });
    if (!horseKeys.length) return e;
    const shares = allocate(data.method, data.net_cents, horseKeys.map((k) => horse[k].id), customAmounts);
    shares.forEach((s) => {
      const customerId = billingCustomerId(T.horse_customer_relationships, s.horse_id, data.date);
      const a = add('expense_allocations', { expense_id: e.id, horse_id: s.horse_id, customer_id: customerId, net_cents: s.net_cents });
      add('service_entries', buildServiceEntry({
        service_date: data.date, category_id: e.category_id, service_id: null, horse_id: s.horse_id, customer_id: customerId,
        description: `${data.description} – Anteil (${t.name})`, quantity_milli: 1000, unit: 'flat',
        unit_price_cents: s.net_cents, tax_rate_bp: e.tax_rate_bp, price_source: 'allocation',
        tournament_id: t.id, expense_allocation_id: a.id,
      }));
    });
    return e;
  };

  const t1Start = dayInMonth(m2, 13);
  const t1 = tournament({ name: 'Reitturnier Musterstadt', location: 'Musterstadt (fiktiv)', start_date: t1Start, end_date: addDays(t1Start, 2), status: 'completed' }, ['herbstwind', 'ventoux', 'kalinka']);
  expense(t1, { date: t1Start, cat: 'transport', description: 'LKW-Transport (Fremdspedition)', net_cents: 36000, method: 'equal' }, ['herbstwind', 'ventoux', 'kalinka']);
  expense(t1, { date: t1Start, cat: 'auslagen', description: 'Startgelder', net_cents: 18000, method: 'custom' }, ['herbstwind', 'ventoux', 'kalinka'], [4500, 9000, 4500]);
  expense(t1, { date: t1Start, cat: 'unterbringung', description: 'Übernachtung Reiterin, 2 Nächte', net_cents: 20000, method: 'equal' }, ['herbstwind', 'ventoux', 'kalinka']);
  entry('herbstwind', 'vorstellung', t1Start, { quantity_milli: 2000, tournament_id: t1.id, description: `Turniervorstellung ${t1.name} (2 Starts)` });
  entry('ventoux', 'vorstellung', t1Start, { quantity_milli: 3000, tournament_id: t1.id, description: `Turniervorstellung ${t1.name} (3 Starts)` });
  entry('kalinka', 'vorstellung', t1Start, { quantity_milli: 2000, tournament_id: t1.id, description: `Turniervorstellung ${t1.name} (2 Starts)` });

  const t2Start = dayInMonth(m1, 20);
  const t2 = tournament({ name: 'Hallenturnier Beispielhausen', location: 'Beispielhausen (fiktiv)', start_date: t2Start, end_date: addDays(t2Start, 1), status: 'completed' }, ['ventoux', 'quinta']);
  expense(t2, { date: t2Start, cat: 'transport', description: 'Transport eigener LKW (190 km × 1,10 €)', net_cents: 20900, method: 'equal' }, ['ventoux', 'quinta']);
  expense(t2, { date: t2Start, cat: 'unterbringung', description: 'Boxenmiete 2 Tage', net_cents: 24000, method: 'equal' }, ['ventoux', 'quinta']);
  expense(t2, { date: t2Start, cat: 'auslagen', description: 'Startgelder', net_cents: 9000, method: 'custom' }, ['ventoux', 'quinta'], [6000, 3000]);
  entry('ventoux', 'vorstellung', t2Start, { quantity_milli: 2000, tournament_id: t2.id, description: `Turniervorstellung ${t2.name} (2 Starts)` });
  entry('quinta', 'vorstellung', t2Start, { quantity_milli: 2000, tournament_id: t2.id, description: `Turniervorstellung ${t2.name} (2 Starts)` });

  const t3Start = addDays(today, 17);
  const t3 = tournament({ name: 'Wintercup Probefeld', location: 'Probefeld (fiktiv)', start_date: t3Start, end_date: addDays(t3Start, 2), status: 'entered', notes: 'Nennung erfolgt, Nenngeld noch nicht verteilt.' }, ['herbstwind', 'amira', 'kalinka']);
  // Bewusst NICHT verteilt: zeigt im Monatsabschluss „noch nicht verteilte Turnierkosten“
  expense(t3, { date: addDays(today, -1) < `${m0}-01` ? today : addDays(today, -1), cat: 'auslagen', description: 'Nenngeld Wintercup', net_cents: 13500, method: 'equal' }, []);

  /* ---------- Kalender ---------- */
  const at = (iso, time) => `${iso}T${time}`;
  [
    { type: 'training', title: 'Springtraining Herbstwind', starts_at: at(addDays(today, 2), '10:00'), ends_at: at(addDays(today, 2), '11:00'), all_day: false, horse_id: horse.herbstwind.id },
    { type: 'appointment', title: 'Hufschmied: Ventoux und Quinta Rosa', starts_at: at(addDays(today, 5), '08:00'), ends_at: at(addDays(today, 5), '09:30'), all_day: false, horse_id: null },
    { type: 'deadline', title: 'Nennschluss Wintercup Probefeld', starts_at: at(addDays(today, 6), '00:00'), ends_at: null, all_day: true, horse_id: null },
    { type: 'appointment', title: 'Tierarzt: Impfung Kalinka', starts_at: at(addDays(today, 9), '14:00'), ends_at: at(addDays(today, 9), '14:30'), all_day: false, horse_id: horse.kalinka.id },
    { type: 'training', title: 'Lehrgang Dressurgymnastik (Amira)', starts_at: at(addDays(today, 12), '09:00'), ends_at: at(addDays(today, 12), '12:00'), all_day: false, horse_id: horse.amira.id },
    { type: 'deadline', title: `Monatsabrechnung ${formatMonth(m0)} vorbereiten`, starts_at: at(dayInMonth(addMonths(m0, 1), 3), '00:00'), ends_at: null, all_day: true, horse_id: null },
  ].forEach((e) => add('calendar_events', { notes: '', ...e }));

  return { version: DATA_VERSION, created_at: ts, tables: T };
}
