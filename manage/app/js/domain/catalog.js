/* =====================================================================
   domain/catalog.js – Regeln für Leistungskatalog und Kategorien
   Rein: kein Speicher, kein DOM (DATA_MODEL.md, Kap. 4.8 und 4.9).
   Erfasste Leistungen frieren Preis, Einheit und Steuer ein; eine
   Katalogänderung wirkt deshalb nur auf NEUE Erfassungen.
   ===================================================================== */
import { parseEuroToCents } from '../core/money.js';
import { percentToBp } from './settings.js';
import { UNIT_LABEL } from './entries.js';

export const CATEGORY_KIND_LABEL = { service: 'Eigene Leistung', expense: 'Weiterberechnete Auslage' };
const text = (v) => String(v ?? '').trim();
const same = (a, b) => text(a).toLocaleLowerCase('de') === text(b).toLocaleLowerCase('de');

/** Eingaben einer Leistung prüfen. categories/services: bestehende Zeilen, id: die bearbeitete (oder null). */
export function validateService(v, { categories, services, id = null }) {
  const e = {};
  const name = text(v.name);
  if (!name) e.name = 'Bitte einen Namen eingeben.';
  else if (name.length > 80) e.name = 'Höchstens 80 Zeichen.';
  else if (services.some((s) => s.id !== id && same(s.name, name))) e.name = 'Eine Leistung mit diesem Namen gibt es schon.';
  const cat = categories.find((c) => c.id === v.category_id);
  if (!cat) e.category_id = 'Bitte eine Kategorie wählen.';
  else if (cat.status !== 'active') e.category_id = 'Diese Kategorie ist nicht aktiv.';
  if (!UNIT_LABEL[v.unit]) e.unit = 'Bitte eine Einheit wählen.';
  if (text(v.price) !== '') {
    const p = parseEuroToCents(v.price);
    if (!p.ok || p.value < 0) e.price = 'Bitte einen Betrag ab 0 eingeben, z. B. 45,50 – oder das Feld leer lassen.';
    else if (p.value > 100000000) e.price = 'Dieser Betrag ist zu hoch.';
  }
  if (percentToBp(v.tax_rate) === null) e.tax_rate = 'Bitte einen Steuersatz zwischen 0 und 100 % eingeben, z. B. 19.';
  return e;
}

/** Datensatz aus geprüften Eingaben (Preis leer = null) */
export function buildServiceRecord(v) {
  const priceText = text(v.price);
  return {
    name: text(v.name), category_id: v.category_id, unit: v.unit,
    default_price_cents: priceText === '' ? null : parseEuroToCents(priceText).value,
    tax_rate_bp: percentToBp(v.tax_rate),
  };
}

/** Wie oft wird eine Leistung verwendet? */
export function serviceUsage(serviceId, { entries, agreements, recurring }) {
  return {
    entries: entries.filter((x) => x.service_id === serviceId).length,
    agreements: agreements.filter((x) => x.service_id === serviceId).length,
    recurring: recurring.filter((x) => x.service_id === serviceId).length,
  };
}
export const isUsed = (u) => u.entries + u.agreements + u.recurring > 0;

/** Beschreibung der Verwendung für Hinweise */
export function usageText(u) {
  const parts = [];
  if (u.entries) parts.push(`${u.entries} erfasste Leistung(en)`);
  if (u.agreements) parts.push(`${u.agreements} Preisvereinbarung(en)`);
  if (u.recurring) parts.push(`${u.recurring} wiederkehrende Leistung(en)`);
  return parts.join(', ');
}

/** Die Einheit ändert die Bedeutung von Preisen und Vereinbarungen: gesperrt, sobald verwendet. */
export const unitLocked = (u) => isUsed(u);

/** Darf die Leistung deaktiviert werden? Aktive wiederkehrende Vorlagen würden sonst ins Leere laufen. */
export function serviceArchivability(serviceId, recurring) {
  const n = recurring.filter((r) => r.service_id === serviceId && r.status === 'active').length;
  return n ? { ok: false, reason: `Es gibt noch ${n} aktive wiederkehrende Leistung(en) mit dieser Leistung. Beende sie zuerst.` } : { ok: true };
}

/** Löschen nur, wenn nichts darauf verweist (sonst deaktivieren). */
export function serviceDeletability(u) {
  return isUsed(u) ? { ok: false, reason: `Sie wird verwendet (${usageText(u)}). Deaktiviere sie stattdessen.` } : { ok: true };
}

/** Kategorie prüfen */
export function validateCategory(v, { categories, id = null, kindLocked = false, current = null }) {
  const e = {};
  const name = text(v.name);
  if (!name) e.name = 'Bitte einen Namen eingeben.';
  else if (name.length > 60) e.name = 'Höchstens 60 Zeichen.';
  else if (categories.some((c) => c.id !== id && same(c.name, name))) e.name = 'Eine Kategorie mit diesem Namen gibt es schon.';
  if (!CATEGORY_KIND_LABEL[v.kind]) e.kind = 'Bitte eine Art wählen.';
  else if (kindLocked && current && v.kind !== current.kind) e.kind = 'Die Art lässt sich nicht mehr ändern, weil die Kategorie schon verwendet wird.';
  return e;
}

/** Nutzung einer Kategorie */
export function categoryUsage(categoryId, { services, entries, expenses }) {
  return {
    services: services.filter((s) => s.category_id === categoryId).length,
    activeServices: services.filter((s) => s.category_id === categoryId && s.status === 'active').length,
    entries: entries.filter((x) => x.category_id === categoryId).length,
    expenses: expenses.filter((x) => x.category_id === categoryId).length,
  };
}

export function categoryArchivability(u) {
  return u.activeServices ? { ok: false, reason: `Es gibt noch ${u.activeServices} aktive Leistung(en) in dieser Kategorie. Deaktiviere oder verschiebe sie zuerst.` } : { ok: true };
}
export function categoryDeletability(u) {
  const n = u.services + u.entries + u.expenses;
  return n ? { ok: false, reason: 'Sie wird verwendet (Leistungen, erfasste Leistungen oder Kosten). Deaktiviere sie stattdessen.' } : { ok: true };
}
