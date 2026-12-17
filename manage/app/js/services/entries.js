/* =====================================================================
   services/entries.js – Leistungen erfassen (Runde 3)
   Das Speichern prüft alles noch einmal (nicht nur das Formular) und
   friert Preis, Steuer und Beträge in der Leistung ein (Entscheidung M7).
   ===================================================================== */
import * as store from '../data/store.js';
import { prepareServiceEntry, buildServiceEntry, entryEditability } from '../domain/entries.js';

/** Alles, was Formular und Speichern für Preisfindung und Empfänger brauchen */
export async function loadEntryContext() {
  const d = await store.snapshot(['horses', 'service_catalog', 'service_categories', 'price_agreements', 'horse_customer_relationships', 'customers', 'service_entries']);
  return {
    entries: d.service_entries,
    horses: d.horses,
    catalog: d.service_catalog,
    categories: d.service_categories,
    agreements: d.price_agreements,
    relationships: d.horse_customer_relationships,
    customers: d.customers,
  };
}

/** @returns {{errors}|{row}} */
export async function createServiceEntry(values) {
  const result = prepareServiceEntry(values, await loadEntryContext());
  if (result.errors) return { errors: result.errors };
  return { row: await store.insert('service_entries', result.entry) };
}

/**
 * Mehrere Leistungen auf einmal (eine Leistung, mehrere Pferde).
 * Alles oder nichts: Erst wird JEDE Zeile geprüft und gebaut; nur wenn alle
 * in Ordnung sind, wird gespeichert. So bleibt nie eine halbe Erfassung zurück.
 * @param {object} shared  service_id, service_date, quantity, description
 * @param {Array<{horse_id:string, price:string}>} rows  je Pferd der Preis (Text)
 * @returns {{rowErrors:object}|{rows:Array}}  rowErrors: { pferdId: 'Meldung' }
 */
export async function createServiceEntries(shared, rows) {
  const context = await loadEntryContext();
  const prepared = rows.map((r) => ({ horseId: r.horse_id, result: prepareServiceEntry({ ...shared, horse_id: r.horse_id, price: r.price }, context) }));

  const rowErrors = {};
  for (const p of prepared) if (p.result.errors) rowErrors[p.horseId] = Object.values(p.result.errors).join(' ');
  if (Object.keys(rowErrors).length) return { rowErrors };

  const saved = [];
  for (const p of prepared) saved.push(await store.insert('service_entries', p.result.entry));
  return { rows: saved };
}

/**
 * Eine offene Leistung ändern. Eingefroren bleibt, was sich nicht ändert:
 * - gleicher Preis und gleiches Pferd/Datum/Leistung → Preisquelle bleibt
 * - gleiche Leistung, gleiches Pferd und Datum → der damalige Steuersatz bleibt
 * - gleiches Pferd und Datum → der damalige Rechnungsempfänger bleibt
 * Pferd, Leistung und Datum einer wiederkehrenden Leistung bleiben fest.
 * @returns {{errors}|{row}}
 */
export async function updateServiceEntry(id, values) {
  const old = await store.get('service_entries', id);
  if (!old) return { errors: { _form: 'Diese Leistung gibt es nicht mehr.' } };
  const rule = entryEditability(old);
  if (!rule.canEdit) return { errors: { _form: rule.reason } };

  const input = { ...values };
  for (const key of rule.lockedFields) input[key] = old[key];

  const result = prepareServiceEntry(input, await loadEntryContext());
  if (result.errors) return { errors: result.errors };

  let entry = result.entry;
  const sameService = old.service_id === entry.service_id;
  const sameHorseDate = old.horse_id === entry.horse_id && old.service_date === entry.service_date;
  // Wechselt Pferd oder Datum, wird neu gesucht (Preis, Empfänger) und es gilt der aktuelle Steuersatz
  if (sameService && sameHorseDate) entry = buildServiceEntry({ ...entry, tax_rate_bp: old.tax_rate_bp });
  if (sameHorseDate) entry.customer_id = old.customer_id;
  if (sameService && sameHorseDate && old.unit_price_cents === entry.unit_price_cents) {
    entry.price_source = old.price_source;
    entry.price_agreement_id = old.price_agreement_id;
  }
  // Verbindungen und Status gehören nicht ins Formular und bleiben, wie sie sind
  entry.recurring_service_id = old.recurring_service_id;
  entry.recurring_period = old.recurring_period;
  entry.tournament_id = old.tournament_id;
  entry.expense_allocation_id = old.expense_allocation_id;
  entry.receipt_document_id = old.receipt_document_id;
  return { row: await store.update('service_entries', id, entry) };
}

/** Eine offene Leistung löschen (nur wenn sie in keiner Rechnung steht) */
export async function deleteServiceEntry(id) {
  const old = await store.get('service_entries', id);
  if (!old) return { errors: { _form: 'Diese Leistung gibt es nicht mehr.' } };
  const rule = entryEditability(old);
  if (!rule.canEdit) return { errors: { _form: rule.reason } };
  await store.remove('service_entries', id);
  return { ok: true };
}
