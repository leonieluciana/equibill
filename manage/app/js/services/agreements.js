/* =====================================================================
   services/agreements.js – Preisvereinbarungen anlegen, beenden, löschen
   Regeln: domain/agreements.js · Prüfung: domain/validation.js
   ===================================================================== */
import * as store from '../data/store.js';
import { parseEuroToCents, formatCents } from '../core/money.js';
import { formatDate } from '../core/dates.js';
import { planNewAgreement } from '../domain/agreements.js';
import { validatePriceAgreement, validateEndDate } from '../domain/validation.js';

/**
 * @param {{horse_id?:string, customer_id?:string}} target  genau eines von beiden
 * @param {object} values  Formularwerte: service_id, price, valid_from, valid_to, note
 * @returns {{errors}|{row, autoEnded:Array}}
 */
export async function addAgreement(target, values) {
  const errors = validatePriceAgreement(values);
  if (Object.keys(errors).length) return { errors };

  const candidate = {
    service_id: values.service_id,
    horse_id: target.horse_id ?? null,
    customer_id: target.customer_id ?? null,
    price_cents: parseEuroToCents(values.price).value,
    valid_from: values.valid_from,
    valid_to: values.valid_to || null,
    note: String(values.note ?? '').trim(),
  };
  const plan = planNewAgreement(await store.list('price_agreements'), candidate);
  if (plan.blocking.length) {
    const b = plan.blocking[0];
    const until = b.valid_to ? ` bis ${formatDate(b.valid_to)}` : ' (ohne Ende)';
    return { errors: { valid_from: `Überschneidet sich mit der Vereinbarung ab ${formatDate(b.valid_from)}${until} über ${formatCents(b.price_cents)}. Bitte den Zeitraum anpassen oder die bestehende Vereinbarung beenden.` } };
  }
  for (const e of plan.autoEnd) await store.update('price_agreements', e.id, { valid_to: e.valid_to });
  const row = await store.insert('price_agreements', candidate);
  return { row, autoEnded: plan.autoEnd };
}

export async function endAgreement(id, date) {
  const agreement = await store.get('price_agreements', id);
  const errors = validateEndDate(date, agreement.valid_from);
  if (Object.keys(errors).length) return { errors };
  return { row: await store.update('price_agreements', id, { valid_to: date }) };
}

/** Wurde die Vereinbarung schon für eine Leistung genutzt? Dann nicht löschen. */
export async function usageCount(id) {
  return (await store.list('service_entries', (e) => e.price_agreement_id === id)).length;
}

export async function deleteAgreement(id) {
  if (await usageCount(id)) throw new Error('Vereinbarung wird schon verwendet.');
  return store.remove('price_agreements', id);
}
