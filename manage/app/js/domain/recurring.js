/* =====================================================================
   domain/recurring.js – wiederkehrende Leistungen (Runde 3, Schritt 5)
   Reine Regeln, kein Speicher. Eine Vorlage (recurring_services) erzeugt
   je Monat höchstens EINE Leistung. Der Preis steht nicht in der Vorlage,
   sondern wird bei jeder Erzeugung neu gefunden und eingefroren
   (DATA_MODEL.md, Kap. 4.12). So wirkt eine Preisanpassung automatisch.
   ===================================================================== */
import { dayInMonth, formatDate, formatMonth, isWithin } from '../core/dates.js';
import { parseQuantityToMilli } from '../core/money.js';
import { buildServiceEntry } from './entries.js';
import { resolvePrice, billingCustomerId } from './pricing.js';

export const RECURRING_STATUS_LABEL = { active: 'aktiv', paused: 'pausiert', ended: 'beendet' };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Eingabe einer neuen Vorlage prüfen (Texte aus dem Formular) */
export function validateRecurringInput(v) {
  const e = {};
  if (!v.horse_id) e.horse_id = 'Bitte ein Pferd wählen.';
  if (!v.service_id) e.service_id = 'Bitte eine Leistung wählen.';

  const qty = parseQuantityToMilli(v.quantity);
  if (!qty.ok) e.quantity = qty.error === 'empty' ? 'Bitte eine Menge eingeben.' : 'Bitte eine Zahl eingeben, z. B. 1 oder 2,5.';
  else if (qty.value <= 0) e.quantity = 'Die Menge muss größer als 0 sein.';
  else if (qty.value > 99999000) e.quantity = 'Die Menge ist zu groß (höchstens 99.999).';

  const day = Number(v.day_of_month);
  if (!/^\d{1,2}$/.test(String(v.day_of_month ?? '')) || day < 1 || day > 28) {
    e.day_of_month = 'Bitte einen Tag von 1 bis 28 eingeben (so gibt es ihn in jedem Monat).';
  }
  if (!ISO_DATE.test(String(v.start_date ?? ''))) e.start_date = 'Bitte ein Startdatum wählen.';
  if (v.end_date) {
    if (!ISO_DATE.test(v.end_date)) e.end_date = 'Bitte ein gültiges Datum wählen.';
    else if (!e.start_date && v.end_date < v.start_date) e.end_date = 'Das Ende darf nicht vor dem Start liegen.';
  }
  return e;
}

/**
 * Was würde für einen Monat erzeugt? (Vorschau und Speichern nutzen dasselbe.)
 * Nur aktive Vorlagen, die in dem Monat gelten, kommen vor.
 * @param {string} month  „2026-12“
 * @param {object} data  { recurring, horses, catalog, agreements, relationships, entries }
 * @returns {Array<{recurring, horse, service, date, status:'create'|'exists'|'blocked', reason?, entry?}>}
 */
export function planMonth(month, { recurring, horses, catalog, agreements, relationships, entries }) {
  const items = [];
  for (const r of recurring) {
    if (r.status !== 'active') continue;
    const date = dayInMonth(month, r.day_of_month);
    if (!isWithin(date, r.start_date, r.end_date)) continue;

    const horse = horses.find((x) => x.id === r.horse_id) ?? null;
    const service = catalog.find((x) => x.id === r.service_id) ?? null;
    const base = { recurring: r, horse, service, date };

    if (entries.some((e) => e.recurring_service_id === r.id && e.recurring_period === month)) {
      items.push({ ...base, status: 'exists', reason: 'Für diesen Monat gibt es schon eine Leistung.' });
      continue;
    }
    if (!horse || !service) { items.push({ ...base, status: 'blocked', reason: 'Pferd oder Leistung gibt es nicht mehr.' }); continue; }
    if (!isWithin(date, horse.care_start, horse.care_end)) {
      items.push({ ...base, status: 'blocked', reason: `${horse.name} ist am ${formatDate(date)} nicht in Betreuung.` });
      continue;
    }
    const customerId = r.customer_id ?? billingCustomerId(relationships, horse.id, date);
    if (!customerId) { items.push({ ...base, status: 'blocked', reason: 'Es gibt an diesem Datum keinen Rechnungsempfänger.' }); continue; }
    const price = resolvePrice({ agreements, service, horseId: horse.id, customerId, date });
    if (!Number.isInteger(price.price_cents)) { items.push({ ...base, status: 'blocked', reason: 'Kein Preis gefunden (weder Vereinbarung noch Standardpreis).' }); continue; }

    const entry = buildServiceEntry({
      service_date: date, category_id: service.category_id, service_id: service.id,
      horse_id: horse.id, customer_id: customerId,
      description: `${service.name} ${formatMonth(month)}`,
      quantity_milli: r.quantity_milli, unit: service.unit,
      unit_price_cents: price.price_cents, tax_rate_bp: service.tax_rate_bp,
      price_source: price.price_source, price_agreement_id: price.price_agreement_id,
      recurring_service_id: r.id, recurring_period: month,
    });
    items.push({ ...base, status: 'create', entry });
  }
  return items;
}
