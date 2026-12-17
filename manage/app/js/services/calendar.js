/* =====================================================================
   services/calendar.js – Termine laden, speichern, löschen
   ===================================================================== */
import * as store from '../data/store.js';
import { validateEvent, buildEventRecord } from '../domain/calendar.js';

/** Alles, was die Kalenderseite braucht */
export async function loadCalendarData() {
  const d = await store.snapshot(['calendar_events', 'tournaments', 'recurring_services', 'horses', 'service_catalog']);
  return { events: d.calendar_events, tournaments: d.tournaments, recurring: d.recurring_services, horses: d.horses, services: d.service_catalog };
}

/** Anlegen (id leer) oder ändern. @returns {{errors}|{row}} */
export async function saveEvent(id, values) {
  const horses = await store.list('horses');
  const errors = validateEvent(values, horses.map((x) => x.id));
  if (Object.keys(errors).length) return { errors };
  if (id && !(await store.get('calendar_events', id))) return { errors: { _form: 'Dieser Termin existiert nicht mehr.' } };
  const data = buildEventRecord(values);
  const row = id ? await store.update('calendar_events', id, data) : await store.insert('calendar_events', data);
  return { row };
}

export async function deleteEvent(id) {
  if (!(await store.get('calendar_events', id))) return { errors: { _form: 'Dieser Termin existiert nicht mehr.' } };
  await store.remove('calendar_events', id);
  return { ok: true };
}
