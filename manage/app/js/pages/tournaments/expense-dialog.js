/* =====================================================================
   pages/tournaments/expense-dialog.js – gemeinsame Kosten erfassen/ändern
   Von der Turnierseite und der Kostenliste benutzt (Dialog mit Formular).
   ===================================================================== */
import { field } from '../../ui/form.js';
import { formDialog, confirmDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { centsToInput, formatCents } from '../../core/money.js';
import { todayISO } from '../../core/dates.js';
import { EXPENSE_TAX_RATES } from '../../domain/expenses.js';
import { loadExpenseContext, saveExpense, deleteExpense } from '../../services/expenses.js';

/** @returns {Promise<boolean>} true = gespeichert */
export async function openExpenseDialog({ expense = null, tournamentId = null, lockTournament = false }) {
  const ctx = await loadExpenseContext();
  const v = expense ?? { expense_date: todayISO(), tournament_id: tournamentId, tax_rate_bp: ctx.defaultTaxBp };
  const done = await formDialog({
    title: expense ? 'Kosten bearbeiten' : 'Gemeinsame Kosten erfassen',
    intro: 'Eine Ausgabe für mehrere Pferde, z. B. Transport oder Startgeld. Auf die Pferde verteilt wird sie danach. Nur erfundene Beträge.',
    submitLabel: expense ? 'Speichern' : 'Kosten erfassen',
    fields: (formId) => [
      field(formId, { name: 'description', label: 'Beschreibung', value: v.description, maxlength: 200, required: true, wide: true }),
      field(formId, { name: 'category_id', label: 'Kategorie', type: 'select', value: v.category_id ?? '', required: true, options: [{ value: '', label: 'Bitte wählen …' }, ...ctx.categories.map((c) => ({ value: c.id, label: c.name }))] }),
      field(formId, { name: 'expense_date', label: 'Datum', type: 'date', value: v.expense_date, required: true }),
      field(formId, { name: 'amount', label: 'Gesamtbetrag netto in Euro', value: expense ? centsToInput(expense.net_cents) : '', inputmode: 'decimal', required: true }),
      field(formId, { name: 'tax_rate_bp', label: 'Steuersatz', type: 'select', value: v.tax_rate_bp, options: EXPENSE_TAX_RATES.map((r) => ({ value: r.value, label: r.label })), hint: 'Demo-Annahme, steuerlich nicht geprüft.' }),
      field(formId, { name: 'tournament_id', label: 'Turnier (optional)', type: 'select', value: v.tournament_id ?? '', wide: true,
        options: [{ value: '', label: 'Kein Turnier' }, ...ctx.tournaments.filter((t) => !lockTournament || t.id === v.tournament_id).map((t) => ({ value: t.id, label: t.name }))] }),
    ],
    onSubmit: async (values) => saveExpense(expense?.id ?? null, values),
  });
  if (done) toast(expense ? 'Die Kosten wurden gespeichert.' : 'Die Kosten wurden erfasst.');
  return done;
}

/** Löschen mit Bestätigung. @returns {Promise<boolean>} true = gelöscht */
export async function confirmDeleteExpense(expense) {
  const ok = await confirmDialog({ title: 'Kosten löschen?', message: `„${expense.description}“ (${formatCents(expense.net_cents)} netto) wird gelöscht. Das lässt sich nicht rückgängig machen.`, confirmLabel: 'Löschen', danger: true });
  if (!ok) return false;
  const res = await deleteExpense(expense.id);
  if (res.errors) { await infoDialog({ title: 'Löschen nicht möglich', message: Object.values(res.errors).join(' ') }); return false; }
  toast('Die Kosten wurden gelöscht.');
  return true;
}
