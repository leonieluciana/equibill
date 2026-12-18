/* =====================================================================
   services/invoices.js – Rechnungsentwürfe erzeugen und verwerfen
   Regeln: domain/invoices.js. Entwürfe sind veränderlich; finalisierte
   Rechnungen werden nie gelöscht.
   ===================================================================== */
import * as store from '../data/store.js';
import { exclusive } from '../core/lock.js';
import { buildInvoiceDraft, openEntriesFor, validateInvoiceTexts, invoiceTotals, planFinalize, planCancel, recipientSnapshot } from '../domain/invoices.js';

export async function loadBillingContext() {
  const d = await store.snapshot(['customers', 'horses', 'service_entries', 'invoices', 'invoice_items', 'payments']);
  return { customers: d.customers, horses: d.horses, entries: d.service_entries, invoices: d.invoices, items: d.invoice_items, payments: d.payments };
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
async function createDraftUnlocked({ customer_id, from, to }) {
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

/** Entwurf mit Positionen laden (null, wenn es ihn nicht gibt) */
export async function loadInvoice(id) {
  const invoice = await store.get('invoices', id);
  if (!invoice) return null;
  const items = (await store.list('invoice_items', (i) => i.invoice_id === id)).sort((a, b) => a.position - b.position);
  return { invoice, items };
}

/** Eine Position aus dem Entwurf nehmen: Die Leistung wird wieder offen, Summen werden neu gerechnet */
export async function removeDraftItem(invoiceId, itemId) {
  const invoice = await store.get('invoices', invoiceId);
  if (!invoice) return { errors: { _form: 'Diesen Entwurf gibt es nicht mehr.' } };
  if (invoice.status !== 'draft') return { errors: { _form: 'Nur ein Entwurf lässt sich ändern. Eine finalisierte Rechnung bleibt unverändert.' } };
  const items = (await store.list('invoice_items', (i) => i.invoice_id === invoiceId)).sort((a, b) => a.position - b.position);
  const item = items.find((i) => i.id === itemId);
  if (!item) return { errors: { _form: 'Diese Position gibt es nicht mehr.' } };
  if (items.length === 1) return { errors: { _form: 'Ein Entwurf braucht mindestens eine Position. Verwirf stattdessen den ganzen Entwurf.' } };

  if (item.service_entry_id) {
    const entry = await store.get('service_entries', item.service_entry_id);
    if (entry && entry.invoice_id === invoiceId) await store.update('service_entries', entry.id, { billing_status: 'unbilled', invoice_id: null });
  }
  await store.remove('invoice_items', itemId);
  const rest = items.filter((i) => i.id !== itemId);
  for (const [index, i] of rest.entries()) if (i.position !== index + 1) await store.update('invoice_items', i.id, { position: index + 1 });
  const updated = await store.update('invoices', invoiceId, invoiceTotals(rest));
  return { invoice: updated };
}

/** Einleitung und Schlusstext des Entwurfs speichern */
export async function saveDraftTexts(invoiceId, values) {
  const invoice = await store.get('invoices', invoiceId);
  if (!invoice) return { errors: { _form: 'Diesen Entwurf gibt es nicht mehr.' } };
  if (invoice.status !== 'draft') return { errors: { _form: 'Nur ein Entwurf lässt sich ändern.' } };
  const errors = validateInvoiceTexts(values);
  if (Object.keys(errors).length) return { errors };
  return { invoice: await store.update('invoices', invoiceId, { intro_text: String(values.intro_text ?? '').trim(), closing_text: String(values.closing_text ?? '').trim() }) };
}

/**
 * Entwurf finalisieren: Nummer und Datum vergeben, Betriebsdaten einfrieren,
 * Leistungen auf „abgerechnet“ setzen. Danach ist die Rechnung unveränderlich.
 * Es wird erst alles geprüft (planFinalize), dann geschrieben.
 * @returns {{errors}|{invoice}}
 */
async function finalizeInvoiceUnlocked(id, { issue_date }) {
  const invoice = await store.get('invoices', id);
  if (!invoice) return { errors: { _form: 'Diesen Entwurf gibt es nicht mehr.' } };
  const d = await store.snapshot(['invoices', 'invoice_items', 'service_entries', 'customers', 'organization_settings']);
  const settings = d.organization_settings[0];
  if (!settings) return { errors: { _form: 'Die Betriebseinstellungen fehlen.' } };

  const plan = planFinalize({
    invoice, items: d.invoice_items.filter((i) => i.invoice_id === id), entries: d.service_entries,
    customer: d.customers.find((c) => c.id === invoice.customer_id), settings, invoices: d.invoices, issueDate: issue_date,
  });
  if (plan.errors) return { errors: plan.errors };

  for (const entryId of plan.entryIds) await store.update('service_entries', entryId, { billing_status: 'billed' });
  const updated = await store.update('invoices', id, plan.invoicePatch);
  await store.update('organization_settings', settings.id, plan.settingsPatch);
  return { invoice: updated };
}

/** Empfängeranschrift im Entwurf aus den aktuellen Kundendaten neu übernehmen (nur Entwürfe) */
export async function refreshRecipient(id) {
  const invoice = await store.get('invoices', id);
  if (!invoice) return { errors: { _form: 'Diesen Entwurf gibt es nicht mehr.' } };
  if (invoice.status !== 'draft') return { errors: { _form: 'Nur ein Entwurf lässt sich ändern.' } };
  const customer = await store.get('customers', invoice.customer_id);
  if (!customer) return { errors: { _form: 'Den Kunden gibt es nicht mehr.' } };
  return { invoice: await store.update('invoices', id, { recipient_snapshot: recipientSnapshot(customer) }) };
}

/**
 * Finalisierte Rechnung stornieren: Es entsteht eine Stornorechnung mit eigener Nummer und
 * negativen Beträgen, die Ursprungsrechnung wird „storniert“, ihre Leistungen sind wieder offen.
 * Nichts wird gelöscht. Erst planen und prüfen, dann schreiben.
 * @returns {{errors}|{cancellation, original}}
 */
async function cancelInvoiceUnlocked(id, { issue_date }) {
  const invoice = await store.get('invoices', id);
  if (!invoice) return { errors: { _form: 'Diese Rechnung gibt es nicht mehr.' } };
  const d = await store.snapshot(['invoices', 'invoice_items', 'service_entries', 'organization_settings']);
  const settings = d.organization_settings[0];
  const plan = planCancel({
    invoice, items: d.invoice_items.filter((i) => i.invoice_id === id).sort((a, b) => a.position - b.position),
    entries: d.service_entries, settings, invoices: d.invoices, issueDate: issue_date,
  });
  if (plan.errors) return { errors: plan.errors };

  const cancellation = await store.insert('invoices', plan.cancellation);
  for (const item of plan.items) await store.insert('invoice_items', { ...item, invoice_id: cancellation.id });
  for (const entryId of plan.entryIds) await store.update('service_entries', entryId, { billing_status: 'unbilled', invoice_id: null });
  const original = await store.update('invoices', id, plan.original);
  await store.update('organization_settings', settings.id, plan.settingsPatch);
  return { cancellation, original };
}

/* Schreibende Abläufe laufen nacheinander (core/lock.js), damit nichts doppelt abgerechnet wird. */
export const createDraft = (...args) => exclusive(() => createDraftUnlocked(...args));
export const finalizeInvoice = (...args) => exclusive(() => finalizeInvoiceUnlocked(...args));
export const cancelInvoice = (...args) => exclusive(() => cancelInvoiceUnlocked(...args));
