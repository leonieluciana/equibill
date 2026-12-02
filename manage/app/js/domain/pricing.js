/* =====================================================================
   domain/pricing.js – Preisfindung und Rechnungsempfänger
   Reine Funktionen: bekommen Listen, geben Ergebnisse zurück.
   Regel (DATA_MODEL.md, Kap. 4.10), am Leistungsdatum:
     1. Vereinbarung für das Pferd  2. Vereinbarung für den Kunden
     3. Standardpreis aus dem Katalog  4. kein Preis
   ===================================================================== */
import { isWithin } from '../core/dates.js';

const validOn = (row, date) => isWithin(date, row.valid_from, row.valid_to);

/**
 * @param {object} p
 * @param {Array} p.agreements  price_agreements
 * @param {object} p.service    Eintrag aus service_catalog
 * @param {string|null} p.horseId
 * @param {string|null} p.customerId
 * @param {string} p.date       Leistungsdatum (ISO)
 * @returns {{price_cents:number|null, price_source:string, price_agreement_id:string|null}}
 */
export function resolvePrice({ agreements, service, horseId, customerId, date }) {
  const forService = agreements.filter((a) => a.service_id === service.id && validOn(a, date));

  const horseDeal = horseId && forService.find((a) => a.horse_id === horseId);
  if (horseDeal) return { price_cents: horseDeal.price_cents, price_source: 'horse_agreement', price_agreement_id: horseDeal.id };

  const customerDeal = customerId && forService.find((a) => a.customer_id === customerId);
  if (customerDeal) return { price_cents: customerDeal.price_cents, price_source: 'customer_agreement', price_agreement_id: customerDeal.id };

  if (Number.isInteger(service.default_price_cents)) {
    return { price_cents: service.default_price_cents, price_source: 'catalog', price_agreement_id: null };
  }
  return { price_cents: null, price_source: 'manual', price_agreement_id: null };
}

/** Rechnungsempfänger eines Pferdes an einem Tag (role = 'billing'). */
export function billingCustomerId(relationships, horseId, date) {
  const rel = relationships.find((r) => r.horse_id === horseId && r.role === 'billing' && validOn(r, date));
  return rel ? rel.customer_id : null;
}

/** Eigentümer eines Pferdes an einem Tag (kann mehrere geben). */
export function ownerCustomerIds(relationships, horseId, date) {
  return relationships.filter((r) => r.horse_id === horseId && r.role === 'owner' && validOn(r, date)).map((r) => r.customer_id);
}

/** Bezeichnungen für die Preisquelle (Nachvollziehbarkeit in der Oberfläche) */
export const PRICE_SOURCE_LABEL = {
  horse_agreement: 'Vereinbarung Pferd',
  customer_agreement: 'Vereinbarung Kunde',
  catalog: 'Standardpreis',
  manual: 'manuell',
  allocation: 'Kostenanteil',
};
