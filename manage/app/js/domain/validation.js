/* =====================================================================
   domain/validation.js – Eingaben prüfen (deutsche Meldungen)
   Jede Prüffunktion gibt ein Objekt { feldname: 'Meldung' } zurück;
   leer = alles in Ordnung. Dieselben Regeln prüft später die Datenbank.
   ===================================================================== */

import { parseEuroToCents, parseQuantityToMilli } from '../core/money.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9 +()/-]{5,30}$/;
const PLZ = { DE: /^\d{5}$/, AT: /^\d{4}$/, CH: /^\d{4}$/ };

const text = (v) => String(v ?? '').trim();
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (v) => ISO_DATE.test(String(v ?? ''));

export function validateCustomer(c) {
  const e = {};
  if (!text(c.last_name) && !text(c.company_name)) e.last_name = 'Bitte Nachname oder Firmenname angeben.';
  if (text(c.last_name).length > 80) e.last_name = 'Höchstens 80 Zeichen.';
  if (text(c.email) && !EMAIL.test(text(c.email))) e.email = 'Bitte eine gültige E-Mail-Adresse eingeben.';
  if (text(c.phone) && !PHONE.test(text(c.phone))) e.phone = 'Bitte nur Ziffern, Leerzeichen und + ( ) / - verwenden.';
  const country = c.country || 'DE';
  if (text(c.postal_code) && PLZ[country] && !PLZ[country].test(text(c.postal_code))) {
    e.postal_code = country === 'DE' ? 'Die PLZ muss 5 Ziffern haben.' : 'Die PLZ muss 4 Ziffern haben.';
  }
  if (c.payment_terms_days !== null && c.payment_terms_days !== undefined && c.payment_terms_days !== '') {
    const n = Number(c.payment_terms_days);
    if (!Number.isInteger(n) || n < 0 || n > 120) e.payment_terms_days = 'Bitte 0 bis 120 Tage eingeben.';
  }
  if (text(c.company_name).length > 120) e.company_name = 'Höchstens 120 Zeichen.';
  if (text(c.notes).length > 2000) e.notes = 'Höchstens 2000 Zeichen.';
  return e;
}

export function validateHorse(h, currentYear = new Date().getFullYear()) {
  const e = {};
  if (!text(h.name)) e.name = 'Bitte einen Namen eingeben.';
  else if (text(h.name).length > 80) e.name = 'Höchstens 80 Zeichen.';
  if (h.birth_year !== null && h.birth_year !== undefined && h.birth_year !== '') {
    const y = Number(h.birth_year);
    if (!Number.isInteger(y) || y < 1980 || y > currentYear) e.birth_year = `Bitte ein Jahr zwischen 1980 und ${currentYear} eingeben.`;
  }
  if (h.care_start && h.care_end && h.care_end < h.care_start) e.care_end = 'Das Ende liegt vor dem Beginn.';
  if (text(h.notes).length > 2000) e.notes = 'Höchstens 2000 Zeichen.';
  return e;
}

/**
 * Pferd im Formular: zusätzlich Betreuungsbeginn, Eigentümer und
 * Rechnungsempfänger (stehen nicht im Pferd, sondern in den Beziehungen).
 */
export function validateHorseInput(v, { editing = false, relationsChanged = false } = {}) {
  const e = validateHorse(v);
  if (!isDate(v.care_start)) e.care_start = 'Bitte den Betreuungsbeginn wählen.';
  if (v.care_end && !isDate(v.care_end)) e.care_end = 'Bitte ein gültiges Datum wählen.';
  if (!v.owner_id) e.owner_id = 'Bitte den Eigentümer wählen.';
  if (!v.billing_same && !v.billing_id) e.billing_id = 'Bitte den Rechnungsempfänger wählen.';
  if (editing && relationsChanged && !isDate(v.change_date)) e.change_date = 'Bitte wählen, ab wann der Wechsel gilt.';
  return e;
}

/** Preisvereinbarung (Eingabe als Text, z. B. „650,00“) */
export function validatePriceAgreement(v) {
  const e = {};
  if (!v.service_id) e.service_id = 'Bitte eine Leistung wählen.';
  const price = parseEuroToCents(v.price);
  if (!price.ok) {
    e.price = price.error === 'empty' ? 'Bitte einen Preis eingeben.'
      : price.error === 'decimals' ? 'Höchstens zwei Nachkommastellen, z. B. 45,50.'
        : 'Bitte einen Preis in Euro eingeben, z. B. 45,00.';
  } else if (price.value < 0) e.price = 'Der Preis darf nicht negativ sein.';
  if (!isDate(v.valid_from)) e.valid_from = 'Bitte ein Datum wählen.';
  if (v.valid_to && !isDate(v.valid_to)) e.valid_to = 'Bitte ein gültiges Datum wählen.';
  else if (v.valid_to && isDate(v.valid_from) && v.valid_to < v.valid_from) e.valid_to = 'Das Ende liegt vor dem Beginn.';
  if (text(v.note).length > 200) e.note = 'Höchstens 200 Zeichen.';
  return e;
}

/**
 * Leistung erfassen (Eingabe als Text: Menge „1,5“, Preis „45,00“).
 * Prüft nur die Eingabe; ob es an dem Tag einen Rechnungsempfänger gibt,
 * prüft domain/entries.js (dafür braucht es die Beziehungen).
 */
export function validateServiceEntryInput(v) {
  const e = {};
  if (!v.horse_id) e.horse_id = 'Bitte ein Pferd wählen.';
  if (!v.service_id) e.service_id = 'Bitte eine Leistung wählen.';
  if (!isDate(v.service_date)) e.service_date = 'Bitte ein Datum wählen.';

  const qty = parseQuantityToMilli(v.quantity);
  if (!qty.ok) {
    e.quantity = qty.error === 'empty' ? 'Bitte eine Menge eingeben.'
      : qty.error === 'decimals' ? 'Höchstens drei Nachkommastellen, z. B. 1,5.'
        : 'Bitte eine Zahl eingeben, z. B. 1 oder 1,5.';
  } else if (qty.value <= 0) e.quantity = 'Die Menge muss größer als 0 sein.';
  else if (qty.value > 99999000) e.quantity = 'Die Menge ist zu groß (höchstens 99.999).';

  const price = parseEuroToCents(v.price);
  if (!price.ok) {
    e.price = price.error === 'empty' ? 'Bitte einen Preis eingeben.'
      : price.error === 'decimals' ? 'Höchstens zwei Nachkommastellen, z. B. 45,50.'
        : 'Bitte einen Preis in Euro eingeben, z. B. 45,00.';
  } else if (price.value < 0) e.price = 'Der Preis darf nicht negativ sein.';
  else if (price.value > 100000000) e.price = 'Der Preis ist zu hoch (höchstens 1.000.000 €).';

  if (text(v.description).length > 200) e.description = 'Höchstens 200 Zeichen.';
  return e;
}

/**
 * Mehrfacherfassung: nur die Angaben, die für alle Pferde gleich sind
 * (Leistung, Datum, Menge, Bezeichnung). Preis und Pferd prüft jede Zeile einzeln.
 */
export function validateSharedEntryInput(v) {
  const all = validateServiceEntryInput({ ...v, horse_id: 'x', price: '0' });
  const shared = {};
  for (const key of ['service_id', 'service_date', 'quantity', 'description']) if (all[key]) shared[key] = all[key];
  return shared;
}

/** Datum zum Beenden einer Vereinbarung */
export function validateEndDate(date, validFrom) {
  if (!isDate(date)) return { valid_to: 'Bitte ein Datum wählen.' };
  if (date < validFrom) return { valid_to: 'Das Ende darf nicht vor dem Beginn liegen. Eine Vereinbarung, die nie gegolten hat, kann gelöscht werden.' };
  return {};
}

export const isValid = (errors) => Object.keys(errors).length === 0;
