/* =====================================================================
   domain/reports.js – Auswertungen aus den Anwendungsdaten (Runde 6)
   Rein: kein Speicher, kein DOM. Alle Beträge in Cent.

   GRUNDLAGE des Umsatzes (steht so auch auf der Seite):
   - NETTO, nach RECHNUNGSDATUM, aus den Positionen finalisierter Rechnungen.
   - Entwürfe zählen nicht.
   - Stornierte Rechnungen bleiben mit ihrem ursprünglichen Betrag im Monat
     ihres Rechnungsdatums; die Stornorechnung zieht ihn mit NEGATIVEM Betrag
     im Monat ihres Datums wieder ab. Zusammen ergibt das 0.
   - Das ist eine Demo-Auswertung, keine Buchhaltung und keine Steuererklärung.
   ===================================================================== */
import { monthKeyOf } from '../core/dates.js';

const inRange = (iso, from, to) => Boolean(iso) && (!from || iso >= from) && (!to || iso <= to);
export const NO_CATEGORY = 'ohne-kategorie';

/**
 * Umsatzzeilen: je Rechnungsposition eine Zeile mit Monat, Kunde, Pferd, Kategorie.
 * Stornopositionen haben keine Leistung mehr; ihre Kategorie kommt aus der Position
 * mit gleicher Nummer auf der stornierten Rechnung.
 */
export function revenueLines({ invoices, items, entries, from = null, to = null }) {
  const entryCat = new Map(entries.map((e) => [e.id, e.category_id]));
  const byId = new Map(invoices.map((i) => [i.id, i]));
  const itemsOf = new Map();
  for (const it of items) { if (!itemsOf.has(it.invoice_id)) itemsOf.set(it.invoice_id, []); itemsOf.get(it.invoice_id).push(it); }
  const categoryOf = (invoice, item) => {
    if (item.service_entry_id && entryCat.has(item.service_entry_id)) return entryCat.get(item.service_entry_id);
    if (invoice.kind === 'cancellation' && invoice.cancels_invoice_id) {
      const orig = (itemsOf.get(invoice.cancels_invoice_id) ?? []).find((o) => o.position === item.position);
      if (orig?.service_entry_id && entryCat.has(orig.service_entry_id)) return entryCat.get(orig.service_entry_id);
    }
    return NO_CATEGORY;
  };
  const lines = [];
  for (const invoice of invoices) {
    if (invoice.status === 'draft' || !inRange(invoice.issue_date, from, to)) continue;
    for (const item of itemsOf.get(invoice.id) ?? []) {
      lines.push({
        invoice_id: invoice.id, month: monthKeyOf(invoice.issue_date), customer_id: invoice.customer_id,
        horse_id: item.horse_id ?? null, horse_name: item.horse_name_snapshot ?? 'Betrieb',
        category_id: categoryOf(invoice, item), net_cents: item.net_cents, tax_cents: item.tax_cents,
      });
    }
  }
  return lines;
}

/** Summe nach Schlüssel, größter Betrag zuerst (oder per sort) */
export function groupSum(lines, keyOf, sort = (a, b) => b.net_cents - a.net_cents) {
  const map = new Map();
  for (const l of lines) {
    const key = keyOf(l);
    const g = map.get(key) ?? { key, net_cents: 0, count: 0 };
    g.net_cents += l.net_cents; g.count += 1;
    map.set(key, g);
  }
  return [...map.values()].sort(sort);
}
export const byMonth = (lines) => groupSum(lines, (l) => l.month, (a, b) => a.key.localeCompare(b.key));
export const byCustomer = (lines) => groupSum(lines, (l) => l.customer_id);
export const byHorse = (lines) => groupSum(lines, (l) => l.horse_id ?? '');
export const byCategory = (lines) => groupSum(lines, (l) => l.category_id);
export const totalNet = (lines) => lines.reduce((s, l) => s + l.net_cents, 0);

/** Anteil in Prozent mit einer Nachkommastelle; bei Gesamt 0 → null */
export function share(part, whole) {
  return whole ? Math.round((part / whole) * 1000) / 10 : null;
}

/** Nicht abgerechnete Leistungen (netto): offen vs. schon in einem Entwurf */
export function unbilledReport(entries) {
  const sum = (list) => list.reduce((s, e) => s + e.net_cents, 0);
  const open = entries.filter((e) => e.billing_status === 'unbilled');
  const drafted = entries.filter((e) => e.billing_status === 'drafted');
  const byC = groupSum(open.map((e) => ({ customer_id: e.customer_id, net_cents: e.net_cents })), (l) => l.customer_id);
  return { open: { count: open.length, net_cents: sum(open) }, drafted: { count: drafted.length, net_cents: sum(drafted) }, byCustomer: byC };
}

/** Auslagen: weiterberechneter Umsatz (Kategorien der Art „Auslage“) und gemeinsame Kosten */
export function expenseReport({ lines, categories, expenses, from = null, to = null }) {
  const expenseCats = new Set(categories.filter((c) => c.kind === 'expense').map((c) => c.id));
  const billed = lines.filter((l) => expenseCats.has(l.category_id));
  const inPeriod = expenses.filter((x) => inRange(x.expense_date, from, to));
  const sum = (list) => list.reduce((s, x) => s + x.net_cents, 0);
  const open = expenses.filter((x) => x.allocation_status === 'open'); // unabhängig vom Zeitraum: offener Stand
  return {
    billedNet: totalNet(billed),
    sharedAllocated: { count: inPeriod.filter((x) => x.allocation_status === 'allocated').length, net_cents: sum(inPeriod.filter((x) => x.allocation_status === 'allocated')) },
    sharedOpen: { count: open.length, net_cents: sum(open) },
  };
}

/** Zeiträume zum Auswählen; today = 'YYYY-MM-DD'. Liefert { from, to } */
export function presetRange(key, today) {
  const year = today.slice(0, 4); const month = today.slice(0, 7);
  const lastDay = (m) => { const [y, mo] = m.split('-').map(Number); return `${m}-${String(new Date(y, mo, 0).getDate()).padStart(2, '0')}`; };
  const shift = (m, delta) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + delta, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  switch (key) {
    case 'month': return { from: `${month}-01`, to: lastDay(month) };
    case 'lastmonth': { const m = shift(month, -1); return { from: `${m}-01`, to: lastDay(m) }; }
    case 'last12': return { from: `${shift(month, -11)}-01`, to: lastDay(month) };
    case 'lastyear': return { from: `${Number(year) - 1}-01-01`, to: `${Number(year) - 1}-12-31` };
    case 'all': return { from: '', to: '' };
    default: return { from: `${year}-01-01`, to: `${year}-12-31` }; // 'year'
  }
}
export const PRESET_LABEL = { year: 'Dieses Jahr', last12: 'Letzte 12 Monate', month: 'Dieser Monat', lastmonth: 'Letzter Monat', lastyear: 'Letztes Jahr', all: 'Alles', custom: 'Eigener Zeitraum' };

/** Zeitraum prüfen */
export function validateRange({ from, to }) {
  const e = {};
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  if (from && !ISO.test(from)) e.from = 'Bitte ein gültiges Datum wählen.';
  if (to && !ISO.test(to)) e.to = 'Bitte ein gültiges Datum wählen.';
  if (!e.from && !e.to && from && to && to < from) e.to = 'Das Ende darf nicht vor dem Beginn liegen.';
  return e;
}

/**
 * Umsatzverlauf der letzten n Monate bis einschließlich des laufenden (netto, wie die Auswertungen).
 * Monate ohne Umsatz stehen mit 0 in der Reihe, damit der Verlauf nicht springt.
 */
export function revenueTrend(lines, currentMonth, n = 6) {
  const shift = (m, delta) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + delta, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const sums = new Map(byMonth(lines).map((x) => [x.key, x.net_cents]));
  return Array.from({ length: n }, (_, i) => { const key = shift(currentMonth, i - (n - 1)); return { key, net_cents: sums.get(key) ?? 0 }; });
}

/** Zahlungseingang eines Monats und Zahl vollständig bezahlter Rechnungen */
export function paymentsSummary(payments, invoices, monthKey) {
  const inMonth = payments.filter((p) => monthKeyOf(p.payment_date) === monthKey);
  return {
    received_cents: inMonth.reduce((s, p) => s + p.amount_cents, 0), payment_count: inMonth.length,
    paid_invoices: invoices.filter((i) => i.kind === 'invoice' && i.status === 'paid').length,
  };
}
