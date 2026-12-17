/* =====================================================================
   services/recurring.js – wiederkehrende Leistungen anlegen, ändern, erzeugen
   Regeln: domain/recurring.js
   ===================================================================== */
import * as store from '../data/store.js';
import { parseQuantityToMilli } from '../core/money.js';
import { todayISO } from '../core/dates.js';
import { validateRecurringInput, planMonth } from '../domain/recurring.js';

export async function loadRecurringContext() {
  const d = await store.snapshot(['recurring_services', 'horses', 'service_catalog', 'service_categories', 'price_agreements', 'horse_customer_relationships', 'customers', 'service_entries']);
  return {
    recurring: d.recurring_services, horses: d.horses, catalog: d.service_catalog, categories: d.service_categories,
    agreements: d.price_agreements, relationships: d.horse_customer_relationships, customers: d.customers, entries: d.service_entries,
  };
}

/** Vorschau für einen Monat (ändert nichts) */
export async function previewMonth(month) {
  return planMonth(month, await loadRecurringContext());
}

/** @returns {{errors}|{row}} */
export async function createRecurring(values) {
  const errors = validateRecurringInput(values);
  if (Object.keys(errors).length) return { errors };
  const d = await loadRecurringContext();
  if (!d.horses.some((x) => x.id === values.horse_id && x.status !== 'archived')) return { errors: { horse_id: 'Dieses Pferd ist nicht mehr aktiv. Bitte ein anderes wählen.' } };
  if (!d.catalog.some((x) => x.id === values.service_id && x.status === 'active')) return { errors: { service_id: 'Diese Leistung ist nicht mehr aktiv. Bitte eine andere wählen.' } };
  if (d.recurring.some((r) => r.horse_id === values.horse_id && r.service_id === values.service_id && r.status !== 'ended')) {
    return { errors: { service_id: 'Für dieses Pferd gibt es diese Leistung schon als wiederkehrende Leistung. Bitte die bestehende ändern.' } };
  }
  const row = await store.insert('recurring_services', {
    horse_id: values.horse_id, customer_id: null, service_id: values.service_id,
    quantity_milli: parseQuantityToMilli(values.quantity).value,
    interval: 'monthly', day_of_month: Number(values.day_of_month),
    start_date: values.start_date, end_date: values.end_date || null, status: 'active',
  });
  return { row };
}

/** active ⇄ paused, oder beenden (endgültig, bereits erzeugte Leistungen bleiben) */
export async function setRecurringStatus(id, status) {
  const r = await store.get('recurring_services', id);
  if (!r) return { errors: { _form: 'Diese wiederkehrende Leistung gibt es nicht mehr.' } };
  if (r.status === 'ended') return { errors: { _form: 'Eine beendete wiederkehrende Leistung bleibt beendet.' } };
  if (!['active', 'paused', 'ended'].includes(status)) return { errors: { _form: 'Unbekannter Status.' } };
  const patch = { status };
  if (status === 'ended') {
    const today = todayISO();
    patch.end_date = r.end_date && r.end_date < today ? r.end_date : today;
    if (patch.end_date < r.start_date) patch.end_date = r.start_date;
  }
  return { row: await store.update('recurring_services', id, patch) };
}

/**
 * Leistungen für einen Monat erzeugen. Plant frisch beim Speichern (nicht aus
 * der Vorschau), damit nie doppelt erzeugt wird, auch bei zwei offenen Fenstern.
 * @returns {{created:Array, skipped:Array}}
 */
export async function generateMonth(month) {
  const plan = planMonth(month, await loadRecurringContext());
  const created = [];
  for (const item of plan.filter((p) => p.status === 'create')) created.push(await store.insert('service_entries', item.entry));
  return { created, skipped: plan.filter((p) => p.status !== 'create') };
}
