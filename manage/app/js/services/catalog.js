/* =====================================================================
   services/catalog.js – Leistungskatalog und Kategorien speichern
   Gelöscht wird nur, was nirgends verwendet wird; sonst deaktivieren.
   ===================================================================== */
import * as store from '../data/store.js';
import * as rules from '../domain/catalog.js';

const TABLES = ['service_categories', 'service_catalog', 'service_entries', 'price_agreements', 'recurring_services', 'expenses'];

export async function loadCatalogData() {
  const d = await store.snapshot(TABLES);
  return { categories: d.service_categories, services: d.service_catalog, entries: d.service_entries, agreements: d.price_agreements, recurring: d.recurring_services, expenses: d.expenses };
}

/** Leistung anlegen (id leer) oder ändern. @returns {{errors}|{row}} */
export async function saveService(id, values) {
  const d = await loadCatalogData();
  const errors = rules.validateService(values, { categories: d.categories, services: d.services, id });
  const existing = id ? d.services.find((s) => s.id === id) : null;
  if (id && !existing) return { errors: { _form: 'Diese Leistung gibt es nicht mehr.' } };
  if (existing && values.unit !== existing.unit && rules.unitLocked(rules.serviceUsage(id, d))) {
    errors.unit = 'Die Einheit lässt sich nicht mehr ändern, weil die Leistung schon verwendet wird.';
  }
  if (Object.keys(errors).length) return { errors };
  const record = rules.buildServiceRecord(values);
  const row = id ? await store.update('service_catalog', id, record) : await store.insert('service_catalog', { ...record, status: 'active' });
  return { row };
}

/** Deaktivieren (archived) oder wieder aktivieren */
export async function setServiceActive(id, active) {
  const d = await loadCatalogData();
  const s = d.services.find((x) => x.id === id);
  if (!s) return { errors: { _form: 'Diese Leistung gibt es nicht mehr.' } };
  if (active) {
    const cat = d.categories.find((c) => c.id === s.category_id);
    if (!cat || cat.status !== 'active') return { errors: { _form: 'Die Kategorie ist deaktiviert. Aktiviere zuerst die Kategorie.' } };
  } else {
    const check = rules.serviceArchivability(id, d.recurring);
    if (!check.ok) return { errors: { _form: check.reason } };
  }
  return { row: await store.update('service_catalog', id, { status: active ? 'active' : 'archived' }) };
}

export async function deleteService(id) {
  const d = await loadCatalogData();
  const check = rules.serviceDeletability(rules.serviceUsage(id, d));
  if (!check.ok) return { errors: { _form: check.reason } };
  await store.remove('service_catalog', id);
  return { ok: true };
}

export async function saveCategory(id, values) {
  const d = await loadCatalogData();
  const current = id ? d.categories.find((c) => c.id === id) : null;
  if (id && !current) return { errors: { _form: 'Diese Kategorie gibt es nicht mehr.' } };
  const u = id ? rules.categoryUsage(id, d) : null;
  const errors = rules.validateCategory(values, { categories: d.categories, id, current, kindLocked: u ? u.services + u.entries + u.expenses > 0 : false });
  if (Object.keys(errors).length) return { errors };
  const name = String(values.name).trim();
  if (id) return { row: await store.update('service_categories', id, { name, kind: values.kind }) };
  const next = Math.max(0, ...d.categories.map((c) => c.sort_order)) + 1;
  return { row: await store.insert('service_categories', { name, kind: values.kind, sort_order: next, status: 'active' }) };
}

export async function setCategoryActive(id, active) {
  const d = await loadCatalogData();
  if (!d.categories.some((c) => c.id === id)) return { errors: { _form: 'Diese Kategorie gibt es nicht mehr.' } };
  if (!active) {
    const check = rules.categoryArchivability(rules.categoryUsage(id, d));
    if (!check.ok) return { errors: { _form: check.reason } };
  }
  return { row: await store.update('service_categories', id, { status: active ? 'active' : 'archived' }) };
}

export async function deleteCategory(id) {
  const d = await loadCatalogData();
  const check = rules.categoryDeletability(rules.categoryUsage(id, d));
  if (!check.ok) return { errors: { _form: check.reason } };
  await store.remove('service_categories', id);
  return { ok: true };
}
