/* =====================================================================
   services/entries.js – Leistungen erfassen (Runde 3)
   Das Speichern prüft alles noch einmal (nicht nur das Formular) und
   friert Preis, Steuer und Beträge in der Leistung ein (Entscheidung M7).
   ===================================================================== */
import * as store from '../data/store.js';
import { prepareServiceEntry } from '../domain/entries.js';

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
