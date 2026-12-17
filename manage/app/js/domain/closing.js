/* =====================================================================
   domain/closing.js – Monatsabschluss: prüfen, was in den Rechnungen landet
   Reine Regeln, kein Speicher. Der Assistent zeigt, was je Empfänger
   abgerechnet würde, und weist auf Unstimmigkeiten hin. Hinweise sperren
   nichts (die Entscheidung bleibt bei der Anwenderin), sie sollen nur
   verhindern, dass etwas übersehen wird.
   ===================================================================== */
import { sumLines } from '../core/money.js';
import { dayInMonth, lastDayOfMonth, todayISO } from '../core/dates.js';
import { billingCustomerId } from './pricing.js';
import { openEntriesFor, missingAddress } from './invoices.js';

/** Bezeichnungen der Hinweisarten (für Anzeige und Tests) */
export const ISSUE_LABEL = {
  address: 'Anschrift unvollständig',
  zero_price: 'Preis 0 €',
  duplicate: 'Mögliche Doppelung',
  existing_draft: 'Entwurf vorhanden',
  open_expense: 'Turnierkosten nicht verteilt',
  older_open: 'Ältere offene Leistungen',
  no_billing: 'Ohne Rechnungsempfänger',
};

/**
 * Mögliche Doppelungen: gleiche Leistung für dasselbe Pferd am selben Tag mit gleicher Menge.
 * Kann gewollt sein (zwei Einheiten am Tag) – deshalb nur ein Hinweis.
 */
export function findDuplicates(entries) {
  const seen = new Map();
  for (const e of entries) {
    const key = [e.horse_id, e.service_id ?? e.description, e.service_date, e.quantity_milli].join('|');
    seen.set(key, [...(seen.get(key) ?? []), e]);
  }
  return [...seen.values()].filter((list) => list.length > 1);
}

/**
 * @param {string} month  „2026-12“
 * @param {object} d  { customers, horses, entries, invoices, expenses, relationships }
 * @returns {{from, to, recipients:Array, general:Array}}
 *   recipients[i]: { customer, entries, sum, horseCount, issues:[{kind, level, text}] }
 *   general[i]:    { kind, level, text }
 */
export function analyzeMonth(month, d) {
  const from = dayInMonth(month, 1);
  const to = lastDayOfMonth(month);
  const byId = new Map(d.customers.map((c) => [c.id, c]));

  const customerIds = [...new Set(d.entries
    .filter((e) => e.billing_status === 'unbilled' && !e.invoice_id && e.service_date >= from && e.service_date <= to)
    .map((e) => e.customer_id))];

  const recipients = customerIds.map((id) => byId.get(id)).filter(Boolean).map((customer) => {
    const entries = openEntriesFor(d.entries, customer.id, from, to);
    const issues = [];
    const missing = missingAddress(customer);
    if (missing.length) issues.push({ kind: 'address', level: 'warn', text: `Auf der Rechnungsanschrift fehlt: ${missing.join(', ')}.` });
    const zero = entries.filter((e) => e.unit_price_cents === 0);
    if (zero.length) issues.push({ kind: 'zero_price', level: 'warn', text: `${zero.length} Leistung(en) mit Preis 0 €, z. B. „${zero[0].description}“.` });
    const dupes = findDuplicates(entries);
    if (dupes.length) issues.push({ kind: 'duplicate', level: 'warn', text: `${dupes.length} mögliche Doppelung(en), z. B. „${dupes[0][0].description}“ am ${dupes[0][0].service_date.split('-').reverse().join('.')}.` });
    const drafts = d.invoices.filter((i) => i.customer_id === customer.id && i.status === 'draft' && i.period_start <= to && i.period_end >= from);
    if (drafts.length) issues.push({ kind: 'existing_draft', level: 'warn', text: `Für diesen Empfänger gibt es in dem Zeitraum schon ${drafts.length} Entwurf/Entwürfe. Neue Entwürfe enthalten nur noch offene Leistungen.` });
    return { customer, entries, sum: sumLines(entries), horseCount: new Set(entries.map((e) => e.horse_id)).size, issues };
  });

  const general = [];
  const olderOpen = d.entries.filter((e) => e.billing_status === 'unbilled' && !e.invoice_id && e.service_date < from);
  if (olderOpen.length) general.push({ kind: 'older_open', level: 'info', text: `${olderOpen.length} offene Leistung(en) aus früheren Monaten sind nicht dabei. Du findest sie unter „Leistungen“ (Status: offen).` });
  const openExp = d.expenses.filter((e) => e.allocation_status === 'open' && e.expense_date <= to);
  if (openExp.length) general.push({ kind: 'open_expense', level: 'warn', text: `${openExp.length} Turnierausgabe(n) sind noch nicht auf Pferde verteilt und erscheinen deshalb auf keiner Rechnung (Verteilung folgt mit den Turnieren in Runde 5).` });
  const ref = to < todayISO() ? to : todayISO();
  const noBilling = d.horses.filter((h) => h.status === 'active' && h.care_start <= ref && (!h.care_end || h.care_end >= ref) && !billingCustomerId(d.relationships, h.id, ref));
  if (noBilling.length) general.push({ kind: 'no_billing', level: 'warn', text: `Kein Rechnungsempfänger für: ${noBilling.map((h) => h.name).join(', ')}. Leistungen für diese Pferde können nicht abgerechnet werden.` });

  recipients.sort((a, b) => (a.customer.company_name || a.customer.last_name || '').localeCompare(b.customer.company_name || b.customer.last_name || '', 'de'));
  return { from, to, recipients, general };
}
