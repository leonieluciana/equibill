/* =====================================================================
   services/allocations.js – gemeinsame Kosten auf Pferde verteilen
   Regeln: domain/allocation.js. Erst alles planen und prüfen, dann schreiben
   („alles oder nichts“). Abgerechnet wird nur der Anteil je Pferd.
   ===================================================================== */
import * as store from '../data/store.js';
import { planExpenseAllocation, parseShareAmounts, canUndoAllocation } from '../domain/allocation.js';

/** Alles, was die Seite zum Verteilen einer Ausgabe braucht */
export async function loadAllocationContext(expenseId) {
  const d = await store.snapshot(['expenses', 'tournaments', 'tournament_participants', 'horses', 'horse_customer_relationships', 'customers', 'expense_allocations', 'service_entries', 'service_categories']);
  const expense = d.expenses.find((x) => x.id === expenseId);
  if (!expense) return null;
  const tournament = d.tournaments.find((t) => t.id === expense.tournament_id) ?? null;
  const participantIds = tournament ? d.tournament_participants.filter((p) => p.tournament_id === tournament.id).map((p) => p.horse_id) : null;
  const horses = d.horses.filter((x) => x.status === 'active' && (!participantIds || participantIds.includes(x.id))).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const allocations = d.expense_allocations.filter((a) => a.expense_id === expenseId);
  const entries = d.service_entries.filter((e) => allocations.some((a) => a.id === e.expense_allocation_id));
  return {
    expense, tournament, horses, allHorses: d.horses, relationships: d.horse_customer_relationships, customers: d.customers,
    category: d.service_categories.find((c) => c.id === expense.category_id) ?? null, allocations, entries,
  };
}

/** Vorschau/Planung aus Formularwerten: { method, horse_ids: string[], amounts: {pferdId: 'Text'} } */
export function plan(ctx, input) {
  const horseIds = ctx.horses.filter((x) => input.horse_ids.includes(x.id)).map((x) => x.id);
  const parsed = input.method === 'custom' ? parseShareAmounts(Object.fromEntries(horseIds.map((id) => [id, input.amounts?.[id] ?? '']))) : { amounts: {}, errors: {} };
  if (Object.keys(parsed.errors).length) return { errors: parsed.errors };
  return planExpenseAllocation({ expense: ctx.expense, tournamentName: ctx.tournament?.name ?? null, method: input.method, horseIds, amounts: parsed.amounts, horses: ctx.allHorses, relationships: ctx.relationships });
}

/** Verteilen: Anteile und Leistungen anlegen, Ausgabe auf „verteilt“ setzen. @returns {{errors}|{count}} */
export async function allocateExpense(expenseId, input) {
  const ctx = await loadAllocationContext(expenseId);
  if (!ctx) return { errors: { _form: 'Diese Ausgabe gibt es nicht mehr.' } };
  const result = plan(ctx, input);
  if (result.errors) return { errors: result.errors };
  for (const share of result.shares) {
    const a = await store.insert('expense_allocations', { expense_id: expenseId, horse_id: share.horse_id, customer_id: share.customer_id, net_cents: share.net_cents });
    await store.insert('service_entries', { ...share.entry, expense_allocation_id: a.id });
  }
  await store.update('expenses', expenseId, { allocation_method: input.method, allocation_status: 'allocated' });
  return { count: result.shares.length };
}

/** Verteilung aufheben (nur solange nichts abgerechnet ist): Anteile und deren Leistungen werden entfernt. */
export async function undoAllocation(expenseId) {
  const ctx = await loadAllocationContext(expenseId);
  if (!ctx) return { errors: { _form: 'Diese Ausgabe gibt es nicht mehr.' } };
  if (ctx.expense.allocation_status !== 'allocated') return { errors: { _form: 'Diese Ausgabe ist nicht verteilt.' } };
  const check = canUndoAllocation(ctx.entries);
  if (!check.ok) return { errors: { _form: check.reason } };
  for (const e of ctx.entries) await store.remove('service_entries', e.id);
  for (const a of ctx.allocations) await store.remove('expense_allocations', a.id);
  await store.update('expenses', expenseId, { allocation_status: 'open' });
  return { ok: true };
}
