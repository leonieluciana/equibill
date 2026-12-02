/* =====================================================================
   domain/metrics.js – Kennzahlen aus den tatsächlichen Anwendungsdaten
   Reine Funktionen (keine Oberfläche). Wird von Übersicht und später
   von Auswertungen genutzt, damit überall dieselben Zahlen stehen.
   ===================================================================== */
import { sumLines } from '../core/money.js';
import { monthKeyOf } from '../core/dates.js';

/** Leistungen, die zählen (verworfene nicht) */
const counted = (entries) => entries.filter((e) => e.billing_status !== 'void');

export function countByStatus(rows) {
  return rows.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] ?? 0) + 1 }), {});
}

/** Leistungen eines Monats: Anzahl und Summen */
export function entriesOfMonth(entries, monthKey) {
  const list = counted(entries).filter((e) => monthKeyOf(e.service_date) === monthKey);
  return { count: list.length, ...sumLines(list) };
}

/** Noch nicht abgerechnete Leistungen: gesamt, ältestes Datum, je Kunde */
export function unbilled(entries) {
  const list = entries.filter((e) => e.billing_status === 'unbilled');
  const byCustomer = new Map();
  for (const e of list) {
    const g = byCustomer.get(e.customer_id) ?? { customer_id: e.customer_id, count: 0, lines: [], horses: new Set() };
    g.count += 1;
    g.lines.push(e);
    if (e.horse_id) g.horses.add(e.horse_id);
    byCustomer.set(e.customer_id, g);
  }
  const groups = [...byCustomer.values()]
    .map((g) => ({ customer_id: g.customer_id, count: g.count, horseCount: g.horses.size, ...sumLines(g.lines) }))
    .sort((a, b) => b.net_cents - a.net_cents);
  const oldest = list.reduce((min, e) => (!min || e.service_date < min ? e.service_date : min), null);
  return { count: list.length, oldest, groups, ...sumLines(list) };
}

/** Zuletzt erfasste Leistungen (nach Leistungsdatum, dann Erfassung) */
export function latestEntries(entries, limit = 8) {
  return [...counted(entries)]
    .sort((a, b) => b.service_date.localeCompare(a.service_date) || b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}

/** Kommende Turniere (Ende heute oder später, nicht abgesagt) */
export function upcomingTournaments(tournaments, today, limit = 4) {
  return tournaments
    .filter((t) => t.end_date >= today && t.status !== 'cancelled')
    .sort((a, b) => a.start_date.localeCompare(b.start_date))
    .slice(0, limit);
}

/** Nächste Termine (ab heute) */
export function upcomingEvents(events, today, limit = 5) {
  return events
    .filter((e) => e.starts_at.slice(0, 10) >= today)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
    .slice(0, limit);
}

/** Turnierausgaben, die noch nicht verteilt sind (wichtig für den Monatsabschluss) */
export function openExpenses(expenses) {
  const list = expenses.filter((e) => e.allocation_status === 'open');
  return { count: list.length, net_cents: list.reduce((s, e) => s + e.net_cents, 0) };
}
