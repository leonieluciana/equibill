/* =====================================================================
   domain/entries.js – eine Leistung (service_entries) korrekt bauen
   Eine Stelle für alle: Erfassung in der Oberfläche, wiederkehrende
   Leistungen, Kostenanteile und Demodaten nutzen dieselbe Funktion.
   So stimmen die Beträge immer mit der Regel in money.js überein.
   ===================================================================== */
import { calcLine } from '../core/money.js';

/**
 * @param {object} p  Felder laut DATA_MODEL.md, Kap. 4.11 (ohne Beträge)
 * @returns {object}  Datensatz inkl. net/tax/gross und billing_status
 */
export function buildServiceEntry(p) {
  if (!Number.isInteger(p.quantity_milli) || p.quantity_milli <= 0) throw new Error('Menge muss größer als 0 sein.');
  if (!Number.isInteger(p.unit_price_cents) || p.unit_price_cents < 0) throw new Error('Preis ungültig.');
  if (!Number.isInteger(p.tax_rate_bp) || p.tax_rate_bp < 0 || p.tax_rate_bp > 10000) throw new Error('Steuersatz ungültig.');
  return {
    service_date: p.service_date,
    category_id: p.category_id,
    service_id: p.service_id ?? null,
    horse_id: p.horse_id ?? null,
    customer_id: p.customer_id,
    description: p.description,
    quantity_milli: p.quantity_milli,
    unit: p.unit,
    unit_price_cents: p.unit_price_cents,
    tax_rate_bp: p.tax_rate_bp,
    ...calcLine(p.quantity_milli, p.unit_price_cents, p.tax_rate_bp),
    price_source: p.price_source,
    price_agreement_id: p.price_agreement_id ?? null,
    recurring_service_id: p.recurring_service_id ?? null,
    recurring_period: p.recurring_period ?? null,
    tournament_id: p.tournament_id ?? null,
    expense_allocation_id: p.expense_allocation_id ?? null,
    billing_status: 'unbilled',
    invoice_id: null,
    receipt_document_id: null,
  };
}

export const UNIT_LABEL = { month: 'Monat', session: 'Einheit', hour: 'Std.', day: 'Tag', km: 'km', flat: 'Pauschale', piece: 'Stück' };

export const BILLING_STATUS_LABEL = { unbilled: 'offen', drafted: 'im Entwurf', billed: 'abgerechnet', void: 'verworfen' };
