/* =====================================================================
   domain/allocation.js – gemeinsame Kosten auf Pferde verteilen
   Ziel: Die Summe der Anteile ist IMMER genau der Gesamtbetrag – kein
   Cent geht verloren, keiner kommt dazu (DATA_MODEL.md, Kap. 4.14).
   ===================================================================== */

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
