/* =====================================================================
   services/expenses.js – gemeinsame Kosten erfassen, ändern, löschen
   Verteilen auf Pferde kommt im nächsten Schritt (services/allocations.js).
   ===================================================================== */
import * as store from '../data/store.js';
import { parseEuroToCents } from '../core/money.js';
import { validateExpense, expenseEditability } from '../domain/expenses.js';

const str = (x) => String(x ?? '').trim();

/** Kategorien, die für Ausgaben wählbar sind (aktive, nach Sortierung) */
export async function loadExpenseContext() {
  const d = await store.snapshot(['service_categories', 'tournaments', 'organization_settings']);
  return {
    categories: d.service_categories.filter((c) => c.status === 'active').sort((a, b) => a.sort_order - b.sort_order),
    tournaments: [...d.tournaments].sort((a, b) => b.start_date.localeCompare(a.start_date)),
    defaultTaxBp: d.organization_settings[0]?.default_tax_rate_bp ?? 1900,
  };
}

/** Anlegen (id leer) oder ändern (nur solange nicht verteilt). @returns {{errors}|{row}} */
export async function saveExpense(id, values) {
  const ctx = await loadExpenseContext();
  const existing = id ? await store.get('expenses', id) : null;
  if (id && !existing) return { errors: { _form: 'Diese Ausgabe gibt es nicht mehr.' } };
  if (existing) {
    const check = expenseEditability(existing);
    if (!check.ok) return { errors: { _form: check.reason } };
  }
  const errors = validateExpense(values, { categoryIds: ctx.categories.map((c) => c.id), tournamentIds: ctx.tournaments.map((t) => t.id) });
  if (Object.keys(errors).length) return { errors };
  const data = {
    tournament_id: str(values.tournament_id) || null, expense_date: str(values.expense_date), category_id: values.category_id,
    description: str(values.description), net_cents: parseEuroToCents(values.amount).value, tax_rate_bp: Number(values.tax_rate_bp),
  };
  const row = existing
    ? await store.update('expenses', id, data)
    : await store.insert('expenses', { ...data, allocation_method: 'equal', allocation_status: 'open', receipt_document_id: null });
  return { row };
}

/** Löschen nur, solange nicht verteilt. @returns {{errors}|{ok:true}} */
export async function deleteExpense(id) {
  const existing = await store.get('expenses', id);
  if (!existing) return { errors: { _form: 'Diese Ausgabe gibt es nicht mehr.' } };
  const check = expenseEditability(existing);
  if (!check.ok) return { errors: { _form: check.reason } };
  await store.remove('expenses', id);
  return { ok: true };
}
