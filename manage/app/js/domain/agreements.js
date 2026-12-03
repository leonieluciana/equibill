/* =====================================================================
   domain/agreements.js – Regeln für Preisvereinbarungen
   Für dieselbe Leistung und dasselbe Pferd (bzw. denselben Kunden) darf
   an jedem Tag höchstens EINE Vereinbarung gelten (DATA_MODEL.md, 4.10).
   Preisänderung = alte Vereinbarung endet am Vortag, neue beginnt.
   ===================================================================== */
import { addDays } from '../core/dates.js';

const OPEN_END = '9999-12-31';

/** Gleiche Leistung und gleiches Ziel (Pferd oder Kunde)? */
export function sameTarget(a, b) {
  return a.service_id === b.service_id
    && (a.horse_id ?? null) === (b.horse_id ?? null)
    && (a.customer_id ?? null) === (b.customer_id ?? null);
}

/** Überschneiden sich zwei Zeiträume? (Enddatum inklusive, leer = offen) */
export function overlaps(a, b) {
  return a.valid_from <= (b.valid_to ?? OPEN_END) && b.valid_from <= (a.valid_to ?? OPEN_END);
}

/**
 * Was passiert beim Speichern einer neuen Vereinbarung?
 * - autoEnd:  offene Vereinbarung, die VORHER beginnt → endet am Vortag (Preisänderung)
 * - blocking: alle anderen Überschneidungen → Fehler, Nutzer muss den Zeitraum anpassen
 */
export function planNewAgreement(existing, candidate) {
  const conflicts = existing.filter((e) => sameTarget(e, candidate) && overlaps(e, candidate));
  const autoEnd = conflicts.filter((e) => e.valid_to === null && e.valid_from < candidate.valid_from);
  const blocking = conflicts.filter((e) => !autoEnd.includes(e));
  return {
    blocking,
    autoEnd: autoEnd.map((e) => ({ id: e.id, price_cents: e.price_cents, valid_to: addDays(candidate.valid_from, -1) })),
  };
}

/** Zustand am Stichtag: aktuell | künftig | beendet */
export function agreementState(a, today) {
  if (a.valid_from > today) return 'future';
  if (a.valid_to && a.valid_to < today) return 'ended';
  return 'current';
}

export const AGREEMENT_STATE_LABEL = { current: 'gilt', future: 'künftig', ended: 'beendet' };
