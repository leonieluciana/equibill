/* =====================================================================
   services/payments.js – Zahlungen buchen und zurücknehmen
   Regeln: domain/payments.js. Der Status der Rechnung wird nach jeder
   Änderung aus der Summe der Zahlungen neu bestimmt.
   ===================================================================== */
import * as store from '../data/store.js';
import { exclusive } from '../core/lock.js';
import { parseEuroToCents } from '../core/money.js';
import { validatePayment, statusForPaid, paidTotal } from '../domain/payments.js';

/** @returns {{errors}|{payment, invoice}} */
async function addPaymentUnlocked(invoiceId, values) {
  const invoice = await store.get('invoices', invoiceId);
  if (!invoice) return { errors: { _form: 'Diese Rechnung gibt es nicht mehr.' } };
  const payments = await store.list('payments', (p) => p.invoice_id === invoiceId);
  const errors = validatePayment(values, invoice, payments);
  if (Object.keys(errors).length) return { errors };
  const payment = await store.insert('payments', {
    invoice_id: invoiceId, payment_date: values.payment_date, amount_cents: parseEuroToCents(values.amount).value,
    method: values.method, note: String(values.note ?? '').trim(),
  });
  const updated = await store.update('invoices', invoiceId, { status: statusForPaid(invoice, paidTotal([...payments, payment], invoiceId)) });
  return { payment, invoice: updated };
}

/** Zahlung zurücknehmen (z. B. Tippfehler); der Status wird neu bestimmt */
async function removePaymentUnlocked(paymentId) {
  const payment = await store.get('payments', paymentId);
  if (!payment) return { errors: { _form: 'Diese Zahlung gibt es nicht mehr.' } };
  const invoice = await store.get('invoices', payment.invoice_id);
  await store.remove('payments', paymentId);
  const rest = await store.list('payments', (p) => p.invoice_id === payment.invoice_id);
  const updated = await store.update('invoices', invoice.id, { status: statusForPaid(invoice, paidTotal(rest, invoice.id)) });
  return { invoice: updated };
}

/* Schreibende Abläufe laufen nacheinander (core/lock.js), damit nichts doppelt abgerechnet wird. */
export const addPayment = (...args) => exclusive(() => addPaymentUnlocked(...args));
export const removePayment = (...args) => exclusive(() => removePaymentUnlocked(...args));
