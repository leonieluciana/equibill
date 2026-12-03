/* =====================================================================
   services/horses.js – Abläufe rund um Pferde
   Eigentümer und Rechnungsempfänger stehen nicht im Pferd, sondern in
   horse_customer_relationships – mit Zeitraum, damit die Historie bleibt
   (DATA_MODEL.md, Kap. 4.7).
   ===================================================================== */
import * as store from '../data/store.js';
import { todayISO, addDays, isWithin } from '../core/dates.js';
import { sumLines } from '../core/money.js';
import { validateHorseInput } from '../domain/validation.js';

const REL = 'horse_customer_relationships';
const str = (x) => String(x ?? '').trim();

/** Formularwerte → Felder der Tabelle horses */
function horseFields(v) {
  return {
    name: str(v.name),
    birth_year: str(v.birth_year) === '' ? null : Number(str(v.birth_year)),
    sex: ['mare', 'gelding', 'stallion'].includes(v.sex) ? v.sex : null,
    breed: str(v.breed),
    location: str(v.location),
    care_start: str(v.care_start) || null,
    care_end: str(v.care_end) || null,
    notes: str(v.notes),
  };
}

/** Wer ist an einem Tag Eigentümer bzw. Rechnungsempfänger? */
export function currentRelations(relationships, horseId, date = todayISO()) {
  const valid = relationships.filter((r) => r.horse_id === horseId && isWithin(date, r.valid_from, r.valid_to));
  return {
    owner: valid.find((r) => r.role === 'owner') ?? null,
    billing: valid.find((r) => r.role === 'billing') ?? null,
  };
}

/** Neues Pferd mit Eigentümer und Rechnungsempfänger anlegen */
export async function createHorse(values) {
  const errors = validateHorseInput(values);
  if (Object.keys(errors).length) return { errors };
  const fields = horseFields(values);
  const status = values.status === 'inactive' ? 'inactive' : 'active';
  const horse = await store.insert('horses', { ...fields, status, photo_document_id: null });
  const billingId = values.billing_same ? values.owner_id : values.billing_id;
  await store.insert(REL, { horse_id: horse.id, customer_id: values.owner_id, role: 'owner', valid_from: fields.care_start, valid_to: null });
  await store.insert(REL, { horse_id: horse.id, customer_id: billingId, role: 'billing', valid_from: fields.care_start, valid_to: null });
  return { row: horse };
}

/**
 * Pferd ändern. Wechselt Eigentümer oder Rechnungsempfänger, endet die
 * bisherige Beziehung am Vortag des Wechsels und eine neue beginnt.
 * Bereits erfasste Leistungen behalten ihren Rechnungsempfänger.
 */
export async function updateHorse(id, values) {
  const horse = await store.get('horses', id);
  const relationships = await store.list(REL, (r) => r.horse_id === id);
  const changeDate = values.change_date || todayISO();
  const now = currentRelations(relationships, id, changeDate);
  const billingId = values.billing_same ? values.owner_id : values.billing_id;
  const relationsChanged = now.owner?.customer_id !== values.owner_id || now.billing?.customer_id !== billingId;

  const errors = validateHorseInput(values, { editing: true, relationsChanged });
  if (Object.keys(errors).length) return { errors };

  const fields = horseFields(values);
  // Archivierte Pferde bleiben archiviert; sonst aktiv/inaktiv aus dem Formular
  const status = horse.status === 'archived' ? 'archived' : (values.status === 'inactive' ? 'inactive' : 'active');
  const row = await store.update('horses', id, { ...fields, status });
  await extendToCareStart(relationships, fields.care_start);
  const fresh = await store.list(REL, (r) => r.horse_id === id);
  await changeRelation(fresh, id, 'owner', values.owner_id, changeDate);
  await changeRelation(fresh, id, 'billing', billingId, changeDate);
  return { row, relationsChanged };
}

/** Wird der Betreuungsbeginn vorverlegt, beginnen die ersten Beziehungen ebenfalls früher. */
async function extendToCareStart(relationships, careStart) {
  for (const role of ['owner', 'billing']) {
    const first = relationships.filter((r) => r.role === role).sort((a, b) => a.valid_from.localeCompare(b.valid_from))[0];
    if (first && careStart && careStart < first.valid_from) await store.update(REL, first.id, { valid_from: careStart });
  }
}

async function changeRelation(relationships, horseId, role, customerId, date) {
  const ofRole = relationships.filter((r) => r.role === role).sort((a, b) => a.valid_from.localeCompare(b.valid_from));
  // gültige Beziehung am Wechseltag – oder die erste spätere (Datum vor Betreuungsbeginn = Korrektur)
  const current = ofRole.find((r) => isWithin(date, r.valid_from, r.valid_to)) ?? ofRole.find((r) => r.valid_from > date);
  if (current?.customer_id === customerId) return; // nichts geändert
  if (current && current.valid_from >= date) {
    // Beziehung beginnt erst am Wechseltag → es ist eine Korrektur, kein Wechsel.
    // Schließt sie nahtlos an dieselbe Person an, werden beide Einträge zu einem zusammengeführt.
    const previous = ofRole.find((r) => r.customer_id === customerId && r.valid_to === addDays(current.valid_from, -1));
    if (previous) {
      await store.update(REL, previous.id, { valid_to: current.valid_to });
      await store.remove(REL, current.id);
    } else {
      await store.update(REL, current.id, { customer_id: customerId });
    }
    return;
  }
  if (current) await store.update(REL, current.id, { valid_to: addDays(date, -1) });
  await store.insert(REL, { horse_id: horseId, customer_id: customerId, role, valid_from: date, valid_to: current?.valid_to ?? null });
}

/** Was passiert beim Archivieren? (für den Bestätigungsdialog) */
export async function archiveCheck(id) {
  const d = await store.snapshot(['service_entries', 'recurring_services']);
  const open = d.service_entries.filter((e) => e.horse_id === id && e.billing_status === 'unbilled');
  const recurring = d.recurring_services.filter((r) => r.horse_id === id && r.status === 'active');
  return { unbilledCount: open.length, unbilledNet: sumLines(open).net_cents, recurringCount: recurring.length };
}

/**
 * Archivieren: Status „archiviert“, Betreuungsende (falls leer) = heute,
 * wiederkehrende Leistungen enden. Nichts wird gelöscht; offene
 * Leistungen bleiben abrechenbar.
 */
export async function archiveHorse(id) {
  const today = todayISO();
  const horse = await store.get('horses', id);
  await store.update('horses', id, { status: 'archived', care_end: horse.care_end ?? today });
  const recurring = await store.list('recurring_services', (r) => r.horse_id === id && r.status === 'active');
  for (const r of recurring) {
    await store.update('recurring_services', r.id, { status: 'ended', end_date: r.start_date > today ? r.start_date : today });
  }
}

/** Wieder in Betreuung nehmen (wiederkehrende Leistungen bitte neu anlegen) */
export async function restoreHorse(id) {
  return store.update('horses', id, { status: 'active', care_end: null });
}

export async function saveNotes(id, notes) {
  if (String(notes).length > 2000) return { errors: { notes: 'Höchstens 2000 Zeichen.' } };
  return { row: await store.update('horses', id, { notes: String(notes).trim() }) };
}
