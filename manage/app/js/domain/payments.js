/* =====================================================================
   domain/payments.js – Zahlungen und offene Forderungen (Runde 4, Schritt 7)
   Reine Regeln, kein Speicher. Der Zahlungsstatus einer Rechnung folgt aus
   der Summe ihrer Zahlungen (DATA_MODEL.md, Kap. 4.18). „Überfällig“ wird
   nie gespeichert, sondern aus dem Fälligkeitsdatum berechnet.
   Demo: keine Bankanbindung, nichts wird abgeglichen.
   ===================================================================== */
import { parseEuroToCents } from '../core/money.js';

export const PAYMENT_METHOD_LABEL = { transfer: 'Überweisung', cash: 'Bar', other: 'Sonstiges' };
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Rechnungen, auf die Zahlungen gebucht werden dürfen: finalisierte echte Rechnungen */
export const isPayable = (invoice) => invoice.kind === 'invoice' && ['finalized', 'sent', 'partially_paid', 'paid'].includes(invoice.status);

export const paidTotal = (payments, invoiceId) => payments.filter((p) => p.invoice_id === invoiceId).reduce((s, p) => s + p.amount_cents, 0);

/** Offener Betrag in Cent (nie negativ) */
export const openAmount = (invoice, payments) => Math.max(0, invoice.gross_total_cents - paidTotal(payments, invoice.id));

/** Status aus der Zahlungssumme: nichts → finalisiert, Teil → teilweise bezahlt, alles → bezahlt */
export function statusForPaid(invoice, paidCents) {
  if (paidCents <= 0) return invoice.sent_at ? 'sent' : 'finalized';
  return paidCents >= invoice.gross_total_cents ? 'paid' : 'partially_paid';
}

/** Anzeigestatus: überfällig = fällig vor heute und noch nicht ganz bezahlt (berechnet, nicht gespeichert) */
export function displayStatus(invoice, payments, today) {
  if (isPayable(invoice) && invoice.status !== 'paid' && invoice.due_date && invoice.due_date < today && openAmount(invoice, payments) > 0) return 'overdue';
  return invoice.status;
}

/** Summe der offenen Forderungen (nur finalisierte, nicht stornierte Rechnungen) */
export function receivables(invoices, payments, today, customerId = null) {
  const list = invoices.filter((i) => isPayable(i) && i.status !== 'paid' && (!customerId || i.customer_id === customerId));
  const open = list.map((i) => ({ invoice: i, open_cents: openAmount(i, payments) })).filter((x) => x.open_cents > 0);
  const overdue = open.filter((x) => x.invoice.due_date && x.invoice.due_date < today);
  return {
    count: open.length, open_cents: open.reduce((s, x) => s + x.open_cents, 0),
    overdue_count: overdue.length, overdue_cents: overdue.reduce((s, x) => s + x.open_cents, 0),
  };
}

/** Eingabe einer Zahlung prüfen (Texte aus dem Formular) */
export function validatePayment(v, invoice, payments) {
  const e = {};
  if (!isPayable(invoice)) { e._form = 'Auf diese Rechnung kann keine Zahlung gebucht werden.'; return e; }
  if (!ISO_DATE.test(String(v.payment_date ?? ''))) e.payment_date = 'Bitte ein Zahlungsdatum wählen.';
  else if (invoice.issue_date && v.payment_date < invoice.issue_date) e.payment_date = 'Die Zahlung darf nicht vor dem Rechnungsdatum liegen.';
  const amount = parseEuroToCents(v.amount);
  if (!amount.ok) e.amount = amount.error === 'empty' ? 'Bitte einen Betrag eingeben.' : amount.error === 'decimals' ? 'Höchstens zwei Nachkommastellen, z. B. 100,50.' : 'Bitte einen Betrag in Euro eingeben, z. B. 100,00.';
  else if (amount.value <= 0) e.amount = 'Der Betrag muss größer als 0 sein.';
  else if (amount.value > openAmount(invoice, payments)) e.amount = 'Der Betrag ist höher als der offene Betrag der Rechnung.';
  if (!Object.keys(PAYMENT_METHOD_LABEL).includes(v.method)) e.method = 'Bitte eine Zahlungsart wählen.';
  if (String(v.note ?? '').length > 200) e.note = 'Höchstens 200 Zeichen.';
  return e;
}
