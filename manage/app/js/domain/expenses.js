/* =====================================================================
   domain/expenses.js – Regeln für gemeinsame Kosten (Ausgaben, Runde 5)
   Rein: kein Speicher, kein DOM. Eine Ausgabe ist z. B. „LKW-Transport“;
   abgerechnet werden später nur die Anteile je Pferd (DATA_MODEL.md 4.14).
   ===================================================================== */
import { parseEuroToCents } from '../core/money.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const text = (v) => String(v ?? '').trim();

/** Steuersätze für die Weiterberechnung. Demo-Annahme, fachlich nicht geprüft (DATA_MODEL.md, O4). */
export const EXPENSE_TAX_RATES = [{ value: 1900, label: '19 %' }, { value: 700, label: '7 %' }, { value: 0, label: '0 %' }];
export const MAX_EXPENSE_CENTS = 99_999_999; // knapp 1 Mio. €, Schutz vor Tippfehlern

/** Eingabe prüfen. ctx = { categoryIds: string[], tournamentIds: string[] } */
export function validateExpense(v, ctx) {
  const e = {};
  if (!ISO_DATE.test(text(v.expense_date))) e.expense_date = 'Bitte ein Datum wählen.';
  if (!text(v.description)) e.description = 'Bitte eine Beschreibung eingeben.';
  else if (text(v.description).length > 200) e.description = 'Höchstens 200 Zeichen.';
  if (!ctx.categoryIds.includes(v.category_id)) e.category_id = 'Bitte eine Kategorie wählen.';
  const amount = parseEuroToCents(v.amount);
  if (!amount.ok) e.amount = amount.error === 'empty' ? 'Bitte einen Betrag eingeben.' : amount.error === 'decimals' ? 'Höchstens zwei Nachkommastellen, z. B. 180,50.' : 'Bitte einen Betrag in Euro eingeben, z. B. 180,00.';
  else if (amount.value <= 0) e.amount = 'Der Betrag muss größer als 0 sein.';
  else if (amount.value > MAX_EXPENSE_CENTS) e.amount = 'Der Betrag ist zu hoch (höchstens 999.999,99 €).';
  if (!EXPENSE_TAX_RATES.some((r) => String(r.value) === String(v.tax_rate_bp))) e.tax_rate_bp = 'Bitte einen Steuersatz wählen.';
  if (text(v.tournament_id) && !ctx.tournamentIds.includes(v.tournament_id)) e.tournament_id = 'Dieses Turnier gibt es nicht (mehr).';
  return e;
}

/** Ausgabe ändern oder löschen? Nur solange sie noch nicht auf Pferde verteilt ist. */
export function expenseEditability(expense) {
  if (expense.allocation_status === 'allocated') {
    return { ok: false, reason: 'Diese Ausgabe ist schon auf Pferde verteilt. Ändern und Löschen sind gesperrt, damit sich keine Anteile verschieben.' };
  }
  return { ok: true, reason: null };
}
