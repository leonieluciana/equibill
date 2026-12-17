/* =====================================================================
   domain/invoices.js – Rechnungsentwürfe (Runde 4, Schritt 1)
   Reine Regeln, kein Speicher. Ein Entwurf fasst die offenen Leistungen
   EINES Rechnungsempfängers in einem Zeitraum zusammen (Sammelrechnung,
   nach Pferd gruppiert). Beträge, Namen und Anschrift werden dabei
   eingefroren (DATA_MODEL.md, Kap. 4.16 und 4.17).
   Hinweis: Demo – keine Aussage zur Rechtskonformität (offene Frage O1).
   ===================================================================== */
import { sumLines } from '../core/money.js';
import { customerName } from './labels.js';

export const INVOICE_STATUS_LABEL = {
  draft: 'Entwurf', finalized: 'finalisiert', sent: 'versendet', partially_paid: 'teilweise bezahlt', paid: 'bezahlt', cancelled: 'storniert',
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Zeitraum prüfen */
export function validatePeriod({ from, to }) {
  const e = {};
  if (!ISO_DATE.test(String(from ?? ''))) e.period_start = 'Bitte ein Startdatum wählen.';
  if (!ISO_DATE.test(String(to ?? ''))) e.period_end = 'Bitte ein Enddatum wählen.';
  if (!e.period_start && !e.period_end && to < from) e.period_end = 'Das Ende darf nicht vor dem Start liegen.';
  return e;
}

/**
 * Offene Leistungen eines Empfängers im Zeitraum.
 * Nur „unbilled“ kommt in Frage – so kann nichts doppelt abgerechnet werden
 * (DATA_MODEL.md, Kap. 5.3).
 */
export function openEntriesFor(entries, customerId, from, to) {
  return entries
    .filter((e) => e.customer_id === customerId && e.billing_status === 'unbilled' && !e.invoice_id
      && e.service_date >= from && e.service_date <= to)
    .sort((a, b) => a.service_date.localeCompare(b.service_date) || a.description.localeCompare(b.description, 'de'));
}

/** Gruppen nach Pferd (alphabetisch), je Gruppe die Leistungen nach Datum; ohne Pferd zuletzt */
export function groupByHorse(lines, horses) {
  const byId = new Map(horses.map((h) => [h.id, h]));
  const groups = new Map();
  for (const l of lines) {
    const key = l.horse_id ?? '';
    if (!groups.has(key)) groups.set(key, { horse_id: l.horse_id ?? null, horse_name: byId.get(l.horse_id)?.name ?? 'Betrieb', lines: [] });
    groups.get(key).lines.push(l);
  }
  return [...groups.values()].sort((a, b) => (a.horse_id === null) - (b.horse_id === null) || a.horse_name.localeCompare(b.horse_name, 'de'));
}

/** Empfänger-Momentaufnahme: bleibt auf der Rechnung, auch wenn sich der Kunde später ändert */
export function recipientSnapshot(customer) {
  return {
    name: customerName(customer),
    contact: customer.company_name ? [customer.first_name, customer.last_name].filter(Boolean).join(' ') : '',
    street: customer.street ?? '',
    postal_code: customer.postal_code ?? '',
    city: customer.city ?? '',
    country: customer.country ?? 'DE',
  };
}

/** Was auf der Anschrift fehlt (nur Hinweis, sperrt den Entwurf nicht – der Monatsabschluss meldet es) */
export function missingAddress(customer) {
  const missing = [];
  if (!customer.street) missing.push('Straße');
  if (!customer.postal_code) missing.push('PLZ');
  if (!customer.city) missing.push('Ort');
  return missing;
}

/**
 * Entwurf und Positionen bauen (noch nicht gespeichert).
 * Reihenfolge der Positionen: nach Pferd gruppiert, darin nach Datum.
 * @returns {{errors:object}|{invoice:object, items:Array}}
 */
export function buildInvoiceDraft({ customer, entries, horses, from, to, introText = '', closingText = '' }) {
  const errors = validatePeriod({ from, to });
  if (!customer) errors.customer_id = 'Bitte einen Rechnungsempfänger wählen.';
  if (Object.keys(errors).length) return { errors };
  if (!entries.length) return { errors: { _form: 'Im gewählten Zeitraum gibt es keine offenen Leistungen für diesen Empfänger.' } };

  const sum = sumLines(entries);
  const invoice = {
    customer_id: customer.id, invoice_number: null, status: 'draft', kind: 'invoice', cancels_invoice_id: null,
    period_start: from, period_end: to, issue_date: null, due_date: null,
    recipient_snapshot: recipientSnapshot(customer), seller_snapshot: null,
    net_total_cents: sum.net_cents, tax_total_cents: sum.tax_cents, gross_total_cents: sum.gross_cents,
    intro_text: introText, closing_text: closingText,
    finalized_at: null, sent_at: null, cancelled_at: null,
  };
  const horseName = new Map(horses.map((h) => [h.id, h.name]));
  let position = 0;
  const items = [];
  for (const group of groupByHorse(entries, horses)) {
    for (const e of group.lines) {
      items.push({
        position: ++position, service_entry_id: e.id, horse_id: e.horse_id ?? null,
        horse_name_snapshot: horseName.get(e.horse_id) ?? 'Betrieb',
        service_date: e.service_date, description: e.description,
        quantity_milli: e.quantity_milli, unit: e.unit, unit_price_cents: e.unit_price_cents, tax_rate_bp: e.tax_rate_bp,
        net_cents: e.net_cents, tax_cents: e.tax_cents, gross_cents: e.gross_cents,
      });
    }
  }
  return { invoice, items };
}

/** Texte auf dem Entwurf prüfen (frei wählbar, aber begrenzt) */
export function validateInvoiceTexts({ intro_text = '', closing_text = '' }) {
  const e = {};
  if (String(intro_text).length > 1000) e.intro_text = 'Höchstens 1.000 Zeichen.';
  if (String(closing_text).length > 1000) e.closing_text = 'Höchstens 1.000 Zeichen.';
  return e;
}

/** Summen einer Rechnung aus ihren Positionen (Kopf = Summe der Positionen, DATA_MODEL.md 4.16) */
export function invoiceTotals(items) {
  const s = sumLines(items);
  return { net_total_cents: s.net_cents, tax_total_cents: s.tax_cents, gross_total_cents: s.gross_cents };
}
