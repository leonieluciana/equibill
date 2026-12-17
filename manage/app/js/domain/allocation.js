/* =====================================================================
   domain/allocation.js – gemeinsame Kosten auf Pferde verteilen
   Ziel: Die Summe der Anteile ist IMMER genau der Gesamtbetrag – kein
   Cent geht verloren, keiner kommt dazu (DATA_MODEL.md, Kap. 4.14).
   ===================================================================== */

import { parseEuroToCents } from '../core/money.js';
import { billingCustomerId } from './pricing.js';
import { buildServiceEntry } from './entries.js';

/**
 * Gleichmäßig verteilen. Rest-Cent gehen an die ersten Pferde.
 * splitEqually(10000, 3) → [3334, 3333, 3333]
 */
export function splitEqually(totalCents, count) {
  if (!Number.isInteger(totalCents) || totalCents < 0) throw new Error('Betrag ungültig.');
  if (!Number.isInteger(count) || count < 1) throw new Error('Mindestens ein Pferd nötig.');
  const base = Math.floor(totalCents / count);
  const rest = totalCents - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < rest ? 1 : 0));
}

/**
 * Individuelle Beträge prüfen.
 * @returns {{ok:true}|{ok:false, differenceCents:number}}
 */
export function checkCustomSplit(totalCents, amounts) {
  const sum = amounts.reduce((a, b) => a + b, 0);
  return sum === totalCents ? { ok: true } : { ok: false, differenceCents: totalCents - sum };
}

/**
 * Anteile für eine Ausgabe berechnen.
 * @param {'equal'|'custom'|'single'} method
 * @param {number} totalCents
 * @param {string[]} horseIds   in fester Reihenfolge
 * @param {number[]} [customAmounts]  nur bei 'custom'
 * @returns {Array<{horse_id:string, net_cents:number}>}
 */
export function allocate(method, totalCents, horseIds, customAmounts = []) {
  if (method === 'single') {
    if (horseIds.length !== 1) throw new Error('Bei „ein Pferd“ genau ein Pferd wählen.');
    return [{ horse_id: horseIds[0], net_cents: totalCents }];
  }
  if (method === 'equal') {
    return splitEqually(totalCents, horseIds.length).map((c, i) => ({ horse_id: horseIds[i], net_cents: c }));
  }
  if (method === 'custom') {
    if (customAmounts.length !== horseIds.length) throw new Error('Für jedes Pferd einen Betrag angeben.');
    const check = checkCustomSplit(totalCents, customAmounts);
    if (!check.ok) throw new Error('Die Anteile ergeben nicht den Gesamtbetrag.');
    return horseIds.map((id, i) => ({ horse_id: id, net_cents: customAmounts[i] }));
  }
  throw new Error(`Unbekannte Verteilung: ${method}`);
}

export const ALLOCATION_LABEL = { equal: 'gleichmäßig', custom: 'individuell', single: 'ein Pferd' };

/**
 * Eingegebene Beträge (Texte je Pferd) in Cent umwandeln.
 * @param {Object<string,string>} texts  { pferdId: '45,50' }
 * @returns {{amounts:Object<string,number|null>, errors:Object<string,string>}}
 */
export function parseShareAmounts(texts) {
  const amounts = {}; const errors = {};
  for (const [horseId, text] of Object.entries(texts)) {
    const r = parseEuroToCents(text);
    if (r.ok && r.value >= 0) amounts[horseId] = r.value;
    else {
      amounts[horseId] = null;
      errors[`amount_${horseId}`] = r.ok ? 'Der Betrag darf nicht negativ sein.' : r.error === 'empty' ? 'Bitte einen Betrag eingeben.' : r.error === 'decimals' ? 'Höchstens zwei Nachkommastellen.' : 'Bitte einen Betrag in Euro eingeben.';
    }
  }
  return { amounts, errors };
}

/**
 * Verteilung einer Ausgabe planen (noch nichts speichern). Die Summe der Anteile ist
 * immer genau der Gesamtbetrag; jeder Anteil wird später zu einer Leistung beim
 * Rechnungsempfänger des Pferdes (DATA_MODEL.md, Kap. 4.14).
 * @param {object} p  expense, tournamentName, method, horseIds (in Anzeigereihenfolge),
 *   amounts ({pferdId: Cent|null}, nur bei 'custom'), horses, relationships
 * @returns {{errors:object}|{shares:Array<{horse_id, horse_name, customer_id, net_cents, entry}>}}
 */
export function planExpenseAllocation({ expense, tournamentName, method, horseIds, amounts = {}, horses, relationships }) {
  const errors = {};
  if (expense.allocation_status === 'allocated') return { errors: { _form: 'Diese Ausgabe ist schon verteilt.' } };
  if (!Object.keys(ALLOCATION_LABEL).includes(method)) return { errors: { method: 'Bitte eine Verteilung wählen.' } };
  if (!horseIds.length) return { errors: { horse_ids: 'Bitte mindestens ein Pferd auswählen.' } };
  if (method === 'single' && horseIds.length !== 1) return { errors: { horse_ids: 'Bei „ein Pferd“ bitte genau ein Pferd auswählen.' } };

  const byId = new Map(horses.map((x) => [x.id, x]));
  const bad = horseIds.filter((id) => byId.get(id)?.status !== 'active');
  if (bad.length) return { errors: { horse_ids: 'Mindestens ein Pferd ist nicht (mehr) aktiv. Bitte Auswahl prüfen.' } };

  // Rechnungsempfänger je Pferd am Ausgabedatum – ohne Empfänger kann nichts abgerechnet werden
  const customers = horseIds.map((id) => billingCustomerId(relationships, id, expense.expense_date));
  const missing = horseIds.filter((_, i) => !customers[i]).map((id) => byId.get(id).name);
  if (missing.length) errors.horse_ids = `Für ${missing.join(', ')} gibt es am ${expense.expense_date.split('-').reverse().join('.')} keinen Rechnungsempfänger. Bitte zuerst beim Pferd eintragen.`;

  let cents;
  if (method === 'custom') {
    const values = horseIds.map((id) => amounts[id]);
    values.forEach((v, i) => { if (v === null || v === undefined) errors[`amount_${horseIds[i]}`] = 'Bitte einen gültigen Betrag eingeben.'; });
    if (!Object.keys(errors).length) {
      const check = checkCustomSplit(expense.net_cents, values);
      if (!check.ok) errors._form = check.differenceCents > 0 ? `Es fehlen noch ${(check.differenceCents / 100).toFixed(2).replace('.', ',')} € zum Gesamtbetrag.` : `Die Anteile liegen ${(-check.differenceCents / 100).toFixed(2).replace('.', ',')} € über dem Gesamtbetrag.`;
      else cents = values;
    }
  } else if (!errors.horse_ids) {
    cents = allocate(method, expense.net_cents, horseIds).map((s) => s.net_cents);
  }
  if (Object.keys(errors).length) return { errors };
  if (cents.some((c) => c <= 0)) return { errors: { _form: method === 'custom' ? 'Jeder Anteil muss größer als 0 sein. Pferde ohne Anteil bitte abwählen.' : 'Der Betrag ist zu klein für so viele Pferde (ein Anteil wäre 0 €).' } };

  const shares = horseIds.map((id, i) => ({
    horse_id: id, horse_name: byId.get(id).name, customer_id: customers[i], net_cents: cents[i],
    entry: buildServiceEntry({
      service_date: expense.expense_date, category_id: expense.category_id, service_id: null, horse_id: id, customer_id: customers[i],
      description: `${expense.description} – Anteil${tournamentName ? ` (${tournamentName})` : ''}`, quantity_milli: 1000, unit: 'flat',
      unit_price_cents: cents[i], tax_rate_bp: expense.tax_rate_bp, price_source: 'allocation', tournament_id: expense.tournament_id,
    }),
  }));
  return { shares };
}

/** Darf eine Verteilung aufgehoben werden? Nur, solange kein Anteil in einem Entwurf oder auf einer Rechnung steht. */
export function canUndoAllocation(entries) {
  const used = entries.filter((e) => e.billing_status !== 'unbilled');
  if (used.length) return { ok: false, reason: `${used.length} Anteil(e) stehen schon in einem Rechnungsentwurf oder auf einer Rechnung. Die Verteilung bleibt gesperrt, damit Rechnungen nachvollziehbar bleiben.` };
  return { ok: true, reason: null };
}
