/* =====================================================================
   domain/invoices.js – Rechnungsentwürfe (Runde 4, Schritt 1)
   Reine Regeln, kein Speicher. Ein Entwurf fasst die offenen Leistungen
   EINES Rechnungsempfängers in einem Zeitraum zusammen (Sammelrechnung,
   nach Pferd gruppiert). Beträge, Namen und Anschrift werden dabei
   eingefroren (DATA_MODEL.md, Kap. 4.16 und 4.17).
   Hinweis: Demo – keine Aussage zur Rechtskonformität (offene Frage O1).
   ===================================================================== */
import { sumLines } from '../core/money.js';
import { addDays } from '../core/dates.js';
import { customerName } from './labels.js';

export const INVOICE_STATUS_LABEL = {
  draft: 'Entwurf', finalized: 'finalisiert', sent: 'versendet', partially_paid: 'teilweise bezahlt', paid: 'bezahlt', cancelled: 'storniert', overdue: 'überfällig',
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

/** Nummer aus Nummernkreis: Kürzel, Jahr des Rechnungsdatums, laufende Nummer – z. B. RE-2026-0001 */
export function formatInvoiceNumber(prefix, issueDate, counter) {
  return `${prefix}-${issueDate.slice(0, 4)}-${String(counter).padStart(4, '0')}`;
}

/** Nächste freie Nummer (lückenlos aus dem Zähler; eine schon vergebene Nummer wird übersprungen) */
export function nextInvoiceNumber(settings, issueDate, invoices) {
  const used = new Set(invoices.map((i) => i.invoice_number).filter(Boolean));
  let counter = settings.next_invoice_number;
  let number = formatInvoiceNumber(settings.invoice_number_prefix, issueDate, counter);
  while (used.has(number)) { counter += 1; number = formatInvoiceNumber(settings.invoice_number_prefix, issueDate, counter); }
  return { number, counter };
}

/** Betriebsdaten zum Zeitpunkt des Finalisierens (bleiben auf der Rechnung, auch wenn sich die Einstellungen ändern) */
export function sellerSnapshot(settings) {
  const keys = ['legal_name', 'street', 'postal_code', 'city', 'country', 'email', 'phone', 'website', 'tax_number', 'small_business',
    'bank_account_holder', 'bank_iban', 'bank_bic', 'invoice_footer_text'];
  return Object.fromEntries(keys.map((k) => [k, settings[k] ?? null]));
}

/**
 * Finalisieren planen (noch nichts speichern).
 * Prüft, ob die Rechnung vollständig ist, und liefert, was sich ändert.
 * @param {object} p  { invoice, items, entries, customer, settings, invoices, issueDate }
 * @returns {{errors:object}|{invoicePatch:object, entryIds:string[], settingsPatch:object}}
 */
export function planFinalize({ invoice, items, entries, customer, settings, invoices, issueDate }) {
  const errors = {};
  if (!ISO_DATE.test(String(issueDate ?? ''))) errors.issue_date = 'Bitte ein Rechnungsdatum wählen.';
  if (invoice.status !== 'draft') errors._form = 'Nur ein Entwurf lässt sich finalisieren.';
  else if (!items.length) errors._form = 'Der Entwurf hat keine Positionen.';
  if (errors._form || errors.issue_date) return { errors };

  const r = invoice.recipient_snapshot ?? {};
  const missingRecipient = [!r.street && 'Straße', !r.postal_code && 'PLZ', !r.city && 'Ort'].filter(Boolean);
  if (missingRecipient.length) return { errors: { _form: `Auf der Empfängeranschrift fehlt: ${missingRecipient.join(', ')}. Ergänze sie beim Kunden und übernimm sie dann im Entwurf („Anschrift aktualisieren“).` } };
  const missingSeller = ['legal_name', 'street', 'postal_code', 'city'].filter((k) => !String(settings[k] ?? '').trim());
  if (missingSeller.length) return { errors: { _form: 'Die Betriebsdaten (Name und Anschrift) sind unvollständig. Bitte zuerst in den Einstellungen ergänzen.' } };

  // Jede Position muss noch zu einer Leistung gehören, die in genau diesem Entwurf steht
  const entryIds = [];
  for (const item of items) {
    const entry = entries.find((e) => e.id === item.service_entry_id);
    if (!entry || entry.invoice_id !== invoice.id || entry.billing_status !== 'drafted') {
      return { errors: { _form: `Die Leistung „${item.description}“ gehört nicht mehr zu diesem Entwurf. Bitte den Entwurf verwerfen und neu erzeugen.` } };
    }
    entryIds.push(entry.id);
  }

  const { number, counter } = nextInvoiceNumber(settings, issueDate, invoices);

  const terms = customer?.payment_terms_days ?? settings.default_payment_terms_days;
  return {
    entryIds,
    invoicePatch: {
      status: 'finalized', invoice_number: number, issue_date: issueDate, due_date: addDays(issueDate, terms),
      seller_snapshot: sellerSnapshot(settings), finalized_at: new Date().toISOString(),
    },
    settingsPatch: { next_invoice_number: counter + 1 },
  };
}

/** Darf diese Rechnung storniert werden? */
export function cancelability(invoice) {
  if (invoice.kind === 'cancellation') return { ok: false, reason: 'Eine Stornorechnung kann nicht storniert werden.' };
  if (invoice.status === 'draft') return { ok: false, reason: 'Ein Entwurf wird verworfen, nicht storniert.' };
  if (invoice.status === 'cancelled') return { ok: false, reason: 'Diese Rechnung ist schon storniert.' };
  if (!['finalized', 'sent'].includes(invoice.status)) return { ok: false, reason: 'Eine Rechnung mit Zahlungen lässt sich nicht stornieren. Wurde eine Zahlung falsch erfasst, nimm sie zuerst zurück.' };
  return { ok: true, reason: null };
}

/**
 * Storno planen (noch nichts speichern). Die Stornorechnung spiegelt die Positionen
 * mit negativen Beträgen; die Ursprungsrechnung bleibt unverändert bis auf den Status.
 * @returns {{errors:object}|{cancellation:object, items:Array, original:object, entryIds:string[], settingsPatch:object}}
 */
export function planCancel({ invoice, items, entries, settings, invoices, issueDate }) {
  const check = cancelability(invoice);
  if (!check.ok) return { errors: { _form: check.reason } };
  if (!ISO_DATE.test(String(issueDate ?? ''))) return { errors: { issue_date: 'Bitte ein Datum für die Stornorechnung wählen.' } };
  if (invoice.issue_date && issueDate < invoice.issue_date) return { errors: { issue_date: 'Die Stornorechnung darf nicht vor der Rechnung liegen.' } };

  const { number, counter } = nextInvoiceNumber(settings, issueDate, invoices);
  const entryIds = items.map((i) => i.service_entry_id).filter((id) => entries.some((e) => e.id === id && e.invoice_id === invoice.id && e.billing_status === 'billed'));
  const now = new Date().toISOString();
  const cancellation = {
    customer_id: invoice.customer_id, invoice_number: number, status: 'finalized', kind: 'cancellation', cancels_invoice_id: invoice.id,
    period_start: invoice.period_start, period_end: invoice.period_end, issue_date: issueDate, due_date: issueDate,
    recipient_snapshot: invoice.recipient_snapshot, seller_snapshot: invoice.seller_snapshot ?? sellerSnapshot(settings),
    net_total_cents: -invoice.net_total_cents, tax_total_cents: -invoice.tax_total_cents, gross_total_cents: -invoice.gross_total_cents,
    intro_text: '', closing_text: `Stornorechnung zu ${invoice.invoice_number}. Die ursprüngliche Rechnung bleibt unverändert und gilt als storniert.`,
    finalized_at: now, sent_at: null, cancelled_at: null,
  };
  const negItems = items.map((i) => ({
    position: i.position, service_entry_id: null, horse_id: i.horse_id, horse_name_snapshot: i.horse_name_snapshot, service_date: i.service_date,
    description: `Storno: ${i.description}`, quantity_milli: i.quantity_milli, unit: i.unit, unit_price_cents: i.unit_price_cents, tax_rate_bp: i.tax_rate_bp,
    net_cents: -i.net_cents, tax_cents: -i.tax_cents, gross_cents: -i.gross_cents,
  }));
  return { cancellation, items: negItems, original: { status: 'cancelled', cancelled_at: now }, entryIds, settingsPatch: { next_invoice_number: counter + 1 } };
}

/** Positionen für die Anzeige nach Pferd gruppieren (Reihenfolge der Positionsnummern bleibt) */
export function groupItemsByHorse(items) {
  const groups = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.horse_id === item.horse_id) last.items.push(item);
    else groups.push({ horse_id: item.horse_id, name: item.horse_name_snapshot, items: [item] });
  }
  return groups;
}

/** Steuer je Steuersatz (nur Anzeige: Summe der je Position gerundeten Beträge) */
export function taxBreakdown(items) {
  const by = new Map();
  for (const i of items) by.set(i.tax_rate_bp, (by.get(i.tax_rate_bp) ?? 0) + i.tax_cents);
  return [...by.entries()].sort((a, b) => b[0] - a[0]).map(([tax_rate_bp, tax_cents]) => ({ tax_rate_bp, tax_cents }));
}
