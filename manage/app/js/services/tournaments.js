/* =====================================================================
   services/tournaments.js – Turniere anlegen, ändern, löschen
   ===================================================================== */
import * as store from '../data/store.js';
import { todayISO } from '../core/dates.js';
import { validateTournament, deletability } from '../domain/tournaments.js';

const str = (x) => String(x ?? '').trim();

/** Anlegen (id leer) oder ändern. @returns {{errors}|{row}} */
export async function saveTournament(id, values) {
  const data = { name: str(values.name), location: str(values.location), start_date: str(values.start_date), end_date: str(values.end_date), status: values.status, notes: str(values.notes) };
  const errors = validateTournament(data, todayISO());
  if (Object.keys(errors).length) return { errors };
  const row = id ? await store.update('tournaments', id, data) : await store.insert('tournaments', data);
  return { row };
}

/** Wie viele Teilnehmende, Kosten und Leistungen hängen am Turnier? */
export async function tournamentUsage(id) {
  const d = await store.snapshot(['tournament_participants', 'expenses', 'service_entries']);
  return {
    participants: d.tournament_participants.filter((p) => p.tournament_id === id).length,
    expenses: d.expenses.filter((x) => x.tournament_id === id).length,
    entries: d.service_entries.filter((x) => x.tournament_id === id).length,
  };
}

/** Löschen nur ohne Verknüpfungen. @returns {{errors}|{ok:true}} */
export async function deleteTournament(id) {
  if (!(await store.get('tournaments', id))) return { errors: { _form: 'Dieses Turnier gibt es nicht mehr.' } };
  const check = deletability(await tournamentUsage(id));
  if (!check.ok) return { errors: { _form: check.reason } };
  await store.remove('tournaments', id);
  return { ok: true };
}
