/* =====================================================================
   services/tournaments.js – Turniere anlegen, ändern, löschen
   ===================================================================== */
import * as store from '../data/store.js';
import { todayISO } from '../core/dates.js';
import { validateTournament, deletability, canAddParticipants, candidateHorses, participantRemovability } from '../domain/tournaments.js';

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

/** Pferde zu einem Turnier hinzufügen (mehrere auf einmal; doppelte und nicht aktive werden abgelehnt) */
export async function addParticipants(tournamentId, horseIds) {
  const t = await store.get('tournaments', tournamentId);
  if (!t) return { errors: { _form: 'Dieses Turnier gibt es nicht mehr.' } };
  const check = canAddParticipants(t);
  if (!check.ok) return { errors: { _form: check.reason } };
  if (!horseIds.length) return { errors: { _form: 'Bitte mindestens ein Pferd auswählen.' } };
  const d = await store.snapshot(['horses', 'tournament_participants']);
  const there = d.tournament_participants.filter((p) => p.tournament_id === tournamentId).map((p) => p.horse_id);
  const allowed = new Set(candidateHorses(d.horses, there).map((x) => x.id));
  if (horseIds.some((id) => !allowed.has(id))) return { errors: { _form: 'Mindestens ein Pferd ist nicht (mehr) auswählbar. Bitte öffne den Dialog neu.' } };
  for (const horse_id of horseIds) await store.insert('tournament_participants', { tournament_id: tournamentId, horse_id, notes: '' });
  return { added: horseIds.length };
}

/** Pferd aus dem Turnier entfernen (nur ohne zugehörige Kostenanteile und Leistungen) */
export async function removeParticipant(tournamentId, horseId) {
  const d = await store.snapshot(['tournament_participants', 'expenses', 'expense_allocations', 'service_entries']);
  const row = d.tournament_participants.find((p) => p.tournament_id === tournamentId && p.horse_id === horseId);
  if (!row) return { errors: { _form: 'Dieses Pferd nimmt nicht (mehr) teil.' } };
  const expenseIds = new Set(d.expenses.filter((x) => x.tournament_id === tournamentId).map((x) => x.id));
  const check = participantRemovability({
    allocations: d.expense_allocations.filter((a) => expenseIds.has(a.expense_id) && a.horse_id === horseId).length,
    entries: d.service_entries.filter((e) => e.tournament_id === tournamentId && e.horse_id === horseId && e.billing_status !== 'void').length,
  });
  if (!check.ok) return { errors: { _form: check.reason } };
  await store.remove('tournament_participants', row.id);
  return { ok: true };
}
