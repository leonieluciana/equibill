/* =====================================================================
   services/closing.js – Monatsabschluss: analysieren und Entwürfe sammeln erzeugen
   Regeln: domain/closing.js; ein Entwurf je Empfänger über services/invoices.js
   ===================================================================== */
import * as store from '../data/store.js';
import { analyzeMonth } from '../domain/closing.js';
import { createDraft } from './invoices.js';

export async function analyze(month) {
  const d = await store.snapshot(['customers', 'horses', 'service_entries', 'invoices', 'expenses', 'horse_customer_relationships']);
  return analyzeMonth(month, {
    customers: d.customers, horses: d.horses, entries: d.service_entries,
    invoices: d.invoices, expenses: d.expenses, relationships: d.horse_customer_relationships,
  });
}

/** Alle Monate, in denen es offene Leistungen gibt (neuester zuerst) */
export async function monthsWithOpenEntries() {
  const entries = await store.list('service_entries', (e) => e.billing_status === 'unbilled' && !e.invoice_id);
  return [...new Set(entries.map((e) => e.service_date.slice(0, 7)))].sort().reverse();
}

/**
 * Entwürfe für die gewählten Empfänger erzeugen (ein Entwurf je Empfänger).
 * Jeder Entwurf prüft selbst noch einmal frisch; ein Fehler bei einem
 * Empfänger stoppt die anderen nicht, wird aber im Ergebnis gemeldet.
 * @returns {Array<{customer_id, ok:boolean, invoice?, message?}>}
 */
export async function createDrafts(month, customerIds) {
  const { from, to } = await analyze(month);
  const results = [];
  for (const customer_id of customerIds) {
    const res = await createDraft({ customer_id, from, to });
    results.push(res.errors ? { customer_id, ok: false, message: Object.values(res.errors).join(' ') } : { customer_id, ok: true, invoice: res.invoice });
  }
  return results;
}
