/* =====================================================================
   domain/entries.js – eine Leistung (service_entries) korrekt bauen
   Eine Stelle für alle: Erfassung in der Oberfläche, wiederkehrende
   Leistungen, Kostenanteile und Demodaten nutzen dieselbe Funktion.
   So stimmen die Beträge immer mit der Regel in money.js überein.
   ===================================================================== */
import { calcLine, parseEuroToCents, parseQuantityToMilli } from '../core/money.js';
import { formatDate } from '../core/dates.js';
import { resolvePrice, billingCustomerId } from './pricing.js';
import { validateServiceEntryInput } from './validation.js';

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

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Was gilt für diese Eingabe? Rechnungsempfänger und Preis werden aus den
 * Stammdaten gefunden (Regel: DATA_MODEL.md, Kap. 4.10), nie vom Formular
 * vorgegeben. Die Vorschau im Formular und das Speichern nutzen diese
 * Funktion gemeinsam, damit beide immer dasselbe zeigen.
 * @param {object} v  Formularwerte (horse_id, service_id, service_date)
 * @param {object} data  { horses, catalog, agreements, relationships }
 */
export function lookupEntryContext(v, { horses, catalog, agreements, relationships }) {
  const horse = horses.find((x) => x.id === v.horse_id) ?? null;
  const service = catalog.find((x) => x.id === v.service_id) ?? null;
  const date = ISO_DATE.test(String(v.service_date ?? '')) ? v.service_date : null;
  if (!horse || !service || !date) return { horse, service, customerId: null, price: null };
  const customerId = billingCustomerId(relationships, horse.id, date);
  const price = resolvePrice({ agreements, service, horseId: horse.id, customerId, date });
  return { horse, service, customerId, price };
}

/**
 * Eingabe prüfen und daraus eine Leistung bauen (noch nicht gespeichert).
 * Der Preis darf überschrieben werden; dann gilt die Quelle „manuell“ –
 * es sei denn, der eingegebene Preis entspricht dem gefundenen.
 * @returns {{errors:object}|{entry:object, context:object}}
 */
export function prepareServiceEntry(v, data) {
  const errors = validateServiceEntryInput(v);
  const context = lookupEntryContext(v, data);
  if (v.horse_id && !context.horse) errors.horse_id = 'Dieses Pferd gibt es nicht mehr. Bitte neu wählen.';
  if (v.service_id && !context.service) errors.service_id = 'Diese Leistung gibt es nicht mehr. Bitte neu wählen.';
  if (context.horse && context.service && !errors.service_date && !context.customerId) {
    errors.service_date = `An diesem Datum gibt es für ${context.horse.name} keinen Rechnungsempfänger (Betreuung ab ${formatDate(context.horse.care_start)}). Bitte das Datum prüfen.`;
  }
  if (Object.keys(errors).length) return { errors };

  const unitPrice = parseEuroToCents(v.price).value;
  const found = context.price;
  const sameAsFound = found.price_cents === unitPrice;
  const entry = buildServiceEntry({
    service_date: v.service_date,
    category_id: context.service.category_id,
    service_id: context.service.id,
    horse_id: context.horse.id,
    customer_id: context.customerId,
    description: String(v.description ?? '').trim() || context.service.name,
    quantity_milli: parseQuantityToMilli(v.quantity).value,
    unit: context.service.unit,
    unit_price_cents: unitPrice,
    tax_rate_bp: context.service.tax_rate_bp,
    price_source: sameAsFound ? found.price_source : 'manual',
    price_agreement_id: sameAsFound ? found.price_agreement_id : null,
  });
  return { entry, context };
}

/**
 * Darf eine erfasste Leistung geändert oder gelöscht werden?
 * Historie schützen (DATA_MODEL.md, Kap. 5): Was in einer Rechnung oder einem
 * Rechnungsentwurf steht, bleibt unverändert. Auch Kostenanteile aus einem
 * Turnier werden dort gepflegt, nicht hier (sonst stimmt die Verteilung nicht mehr).
 * @returns {{canEdit:boolean, reason:string|null, lockedFields:string[]}}
 *   lockedFields: Felder, die bei einer änderbaren Leistung fest bleiben
 */
export function entryEditability(entry) {
  if (entry.billing_status === 'drafted') {
    return { canEdit: false, lockedFields: [], reason: 'Die Leistung steht in einem Rechnungsentwurf. Um sie zu ändern, müsste zuerst der Entwurf verworfen werden (Abrechnung, Runde 4).' };
  }
  if (entry.billing_status === 'billed') {
    return { canEdit: false, lockedFields: [], reason: 'Die Leistung ist abgerechnet und bleibt unverändert, damit Rechnungen nachvollziehbar bleiben. Korrekturen laufen über eine Stornorechnung.' };
  }
  if (entry.billing_status === 'void') {
    return { canEdit: false, lockedFields: [], reason: 'Die Leistung wurde verworfen und kann nicht mehr geändert werden.' };
  }
  if (entry.expense_allocation_id) {
    return { canEdit: false, lockedFields: [], reason: 'Diese Leistung ist ein Kostenanteil aus einem Turnier. Sie wird über die Kostenverteilung geändert (Turniere, Gemeinsame Kosten: „Anteile“, Verteilung aufheben).' };
  }
  if (!entry.service_id) {
    return { canEdit: false, lockedFields: [], reason: 'Freie Leistungen ohne Vorlage aus dem Katalog lassen sich hier noch nicht bearbeiten.' };
  }
  // Aus einer wiederkehrenden Leistung erzeugt: Pferd, Leistung und Datum bleiben fest
  // (je Vorlage und Monat gibt es höchstens eine Leistung).
  const lockedFields = entry.recurring_service_id ? ['horse_id', 'service_id', 'service_date'] : [];
  return { canEdit: true, reason: null, lockedFields };
}

export const UNIT_LABEL = { month: 'Monat', session: 'Einheit', hour: 'Std.', day: 'Tag', km: 'km', flat: 'Pauschale', piece: 'Stück' };

export const BILLING_STATUS_LABEL = { unbilled: 'offen', drafted: 'im Entwurf', billed: 'abgerechnet', void: 'verworfen' };
