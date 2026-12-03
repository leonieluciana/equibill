/* =====================================================================
   services/customers.js – Abläufe rund um Kunden
   „Services“ verbinden Regeln (domain/) mit dem Speichern (data/store.js).
   Seiten rufen nur diese Funktionen auf. Später werden daraus Funktionen
   in der Datenbank (eine Transaktion statt mehrerer Speicherschritte).
   ===================================================================== */
import * as store from '../data/store.js';
import { todayISO, isWithin } from '../core/dates.js';
import { sumLines } from '../core/money.js';
import { validateCustomer } from '../domain/validation.js';

/** Formularwerte in einen Datensatz umwandeln (Texte gekürzt, Zahl oder leer) */
function normalize(v) {
  const str = (x) => String(x ?? '').trim();
  return {
    company_name: str(v.company_name),
    first_name: str(v.first_name),
    last_name: str(v.last_name),
    street: str(v.street),
    postal_code: str(v.postal_code),
    city: str(v.city),
    country: ['DE', 'AT', 'CH'].includes(v.country) ? v.country : 'DE',
    email: str(v.email),
    phone: str(v.phone),
    payment_terms_days: str(v.payment_terms_days) === '' ? null : Number(str(v.payment_terms_days)),
    notes: str(v.notes),
  };
}

/** Anlegen (id leer) oder ändern. @returns {{errors}|{row}} */
export async function saveCustomer(id, values) {
  const data = normalize(values);
  const errors = validateCustomer({ ...data, payment_terms_days: values.payment_terms_days });
  if (Object.keys(errors).length) return { errors };
  const row = id
    ? await store.update('customers', id, data)
    : await store.insert('customers', { ...data, status: 'active' });
  return { row };
}

/** Fehlt etwas, das für eine Rechnung nötig ist? (kein Fehler, nur Hinweis) */
export function missingInvoiceData(c) {
  const missing = [];
  if (!c.street) missing.push('Straße');
  if (!c.postal_code) missing.push('PLZ');
  if (!c.city) missing.push('Ort');
  return missing;
}

/**
 * Darf der Kunde archiviert werden?
 * Nein, solange er heute Eigentümer oder Rechnungsempfänger eines nicht
 * archivierten Pferdes ist – sonst gäbe es Pferde ohne Rechnungsempfänger.
 */
export async function archiveCheck(id) {
  const today = todayISO();
  const d = await store.snapshot(['horses', 'horse_customer_relationships', 'service_entries']);
  const activeHorses = new Map(d.horses.filter((h) => h.status !== 'archived').map((h) => [h.id, h]));
  const blockedHorses = [...new Set(d.horse_customer_relationships
    .filter((r) => r.customer_id === id && activeHorses.has(r.horse_id) && isWithin(today, r.valid_from, r.valid_to))
    .map((r) => activeHorses.get(r.horse_id).name))];
  const open = d.service_entries.filter((e) => e.customer_id === id && e.billing_status === 'unbilled');
  return { blockedHorses, unbilledCount: open.length, unbilledNet: sumLines(open).net_cents };
}

export async function archiveCustomer(id) {
  const check = await archiveCheck(id);
  if (check.blockedHorses.length) throw new Error('Kunde ist noch Eigentümer oder Rechnungsempfänger.');
  return store.update('customers', id, { status: 'archived' });
}

export async function restoreCustomer(id) {
  return store.update('customers', id, { status: 'active' });
}

export async function saveNotes(id, notes) {
  if (String(notes).length > 2000) return { errors: { notes: 'Höchstens 2000 Zeichen.' } };
  return { row: await store.update('customers', id, { notes: String(notes).trim() }) };
}
