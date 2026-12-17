/* =====================================================================
   services/invoices.js – Rechnungsentwürfe erzeugen und verwerfen
   Regeln: domain/invoices.js. Entwürfe sind veränderlich; finalisierte
   Rechnungen werden nie gelöscht (kommt in Schritt 4).
   ===================================================================== */
import * as store from '../data/store.js';
import { buildInvoiceDraft, openEntriesFor } from '../domain/invoices.js';

export async function loadBillingContext() {
  const d = await store.snapshot(['customers', 'horses', 'service_entries', 'invoices', 'invoice_items']);
  return { customers: d.customers, horses: d.horses, entries: d.service_entries, invoices: d.invoices, items: d.invoice_items };
}

/** Vorschau: was käme in den Entwurf? (ändert nichts) */
export async function previewDraft({ customer_id, from, to }) {
  const d = await loadBillingContext();
  const customer = d.customers.find((c) => c.id === customer_id) ?? null;
  const entries = customer ? openEntriesFor(d.entries, customer.id, from, to) : [];
  return { customer, entries, horses: d.horses };
}

/**
 * Entwurf erzeugen. Plant frisch beim Speichern (nicht aus der Vorschau),
 * damit eine Leistung nie in zwei Entwürfe gerät (zwei offene Fenster).
 * Alles oder nichts: Erst wird geprüft, dann geschrieben.
 * @returns {{errors}|{invoice, items}}
 */
export async function createDraft({ customer_id, from, to }) {
  const d = await loadBillingContext();
  const customer = d.customers.find((c) => c.id === customer_id) ?? null;
  const entries = customer ? openEntriesFor(d.entries, customer.id, from, to) : [];
  const built = buildInvoiceDraft({ customer, entries, horses: d.horses, from, to });
  if (built.errors) return { errors: built.errors };

  const invoice = await store.insert('invoices', built.invoice);
  const items = [];
  for (const item of built.items) items.push(await store.insert('invoice_items', { ...item, invoice_id: invoice.id }));
  for (const e of entries) await store.update('service_entries', e.id, { billing_status: 'drafted', invoice_id: invoice.id });
  return { invoice, items };
}

/** Entwurf verwerfen: Leistungen werden wieder offen. Finalisierte Rechnungen nie. */
export async function discardDraft(id) {
  const invoice = await store.get('invoices', id);
  if (!invoice) return { errors: { _form: 'Diesen Entwurf gibt es nicht mehr.' } };
  if (invoice.status !== 'draft') return { errors: { _form: 'Nur Entwürfe können verworfen werden. Eine finalisierte Rechnung wird storniert.' } };
  const entries = await store.list('service_entries', (e) => e.invoice_id === id);
  for (const e of entries) await store.update('service_entries', e.id, { billing_status: 'unbilled', invoice_id: null });
  const items = await store.list('invoice_items', (i) => i.invoice_id === id);
  for (const i of items) await store.remove('invoice_items', i.id);
  await store.remove('invoices', id);
  return { ok: true, releasedCount: entries.length };
}
