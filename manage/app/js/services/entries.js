/* =====================================================================
   services/entries.js – Leistungen erfassen (Runde 3)
   Das Speichern prüft alles noch einmal (nicht nur das Formular) und
   friert Preis, Steuer und Beträge in der Leistung ein (Entscheidung M7).
   ===================================================================== */
import * as store from '../data/store.js';
import { prepareServiceEntry } from '../domain/entries.js';

/** Alles, was Formular und Speichern für Preisfindung und Empfänger brauchen */
export async function loadEntryContext() {
  const d = await store.snapshot(['horses', 'service_catalog', 'service_categories', 'price_agreements', 'horse_customer_relationships', 'customers']);
  return {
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
