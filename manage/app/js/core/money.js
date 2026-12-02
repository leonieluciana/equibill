/* =====================================================================
   core/money.js – Rechnen mit Geld in ganzen Cent
   Warum: 0,1 + 0,2 ergibt in JavaScript 0,30000000000000004. Deshalb
   rechnen wir nur mit ganzen Zahlen:
     Geld      in Cent          (4550 = 45,50 €)
     Steuersatz in Basispunkten (1900 = 19,00 %)
     Menge     in Tausendsteln  (1500 = 1,5)
   Diese Datei kennt weder Oberfläche noch Speicher (reine Funktionen).
   ===================================================================== */

const EUR = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const NUM = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 });

/** Kaufmännisch runden (ab ,5 weg von 0) – auch für negative Beträge (Storno). */
export function roundHalfAwayFromZero(value) {
  return value < 0 ? -Math.round(-value) : Math.round(value);
}

/** 4550 → „45,50 €“ */
export function formatCents(cents) {
  return EUR.format(cents / 100);
}

/** 1500 → „1,5“ */
export function formatQuantity(milli) {
  return NUM.format(milli / 1000);
}

/** 1900 → „19 %“, 700 → „7 %“ */
export function formatTaxRate(bp) {
  return `${NUM.format(bp / 100)} %`;
}

/**
 * Deutsche Dezimaleingabe in eine ganze Zahl umwandeln – ohne Gleitkomma.
 * Wir zerlegen den Text in Vorkomma- und Nachkommastellen.
 * @param {string} text  z. B. „1.234,5“
 * @param {number} decimals  erlaubte Nachkommastellen (2 für Euro, 3 für Mengen)
 * @returns {{ok:true,value:number}|{ok:false,error:string}}
 */
export function parseDecimal(text, decimals) {
  const raw = String(text ?? '').trim().replace(/\s|€/g, '');
  if (raw === '') return { ok: false, error: 'empty' };
  // Tausenderpunkte nur zulassen, wenn ein Komma als Dezimaltrenner folgt oder Dreiergruppen stehen
  const normalized = raw.includes(',') ? raw.replace(/\./g, '') : (/^\d{1,3}(\.\d{3})+$/.test(raw) ? raw.replace(/\./g, '') : raw.replace('.', ','));
  const match = /^(-?)(\d+)(?:,(\d*))?$/.exec(normalized);
  if (!match) return { ok: false, error: 'format' };
  const [, sign, whole, frac = ''] = match;
  if (frac.length > decimals) return { ok: false, error: 'decimals' };
  const factor = 10 ** decimals;
  const value = Number(whole) * factor + Number(frac.padEnd(decimals, '0') || 0);
  if (!Number.isSafeInteger(value)) return { ok: false, error: 'range' };
  return { ok: true, value: sign ? -value : value };
}

/** „45,50“ → 4550 Cent */
export function parseEuroToCents(text) {
  return parseDecimal(text, 2);
}

/** „1,5“ → 1500 Tausendstel */
export function parseQuantityToMilli(text) {
  return parseDecimal(text, 3);
}

/** 4550 → „45,50“ (für Eingabefelder, ohne €-Zeichen) */
export function centsToInput(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)},${String(abs % 100).padStart(2, '0')}`;
}

/**
 * Beträge einer Position berechnen (Regel aus DATA_MODEL.md, Kap. 4.11):
 *   netto  = Menge × Einzelpreis, auf Cent gerundet
 *   Steuer = netto × Steuersatz, je Position kaufmännisch gerundet
 *   brutto = netto + Steuer
 */
export function calcLine(quantityMilli, unitPriceCents, taxRateBp) {
  const net = roundHalfAwayFromZero((quantityMilli * unitPriceCents) / 1000);
  const tax = roundHalfAwayFromZero((net * taxRateBp) / 10000);
  return { net_cents: net, tax_cents: tax, gross_cents: net + tax };
}

/** Summe mehrerer Positionen (nur ganze Zahlen, daher exakt). */
export function sumLines(lines) {
  return lines.reduce(
    (acc, l) => ({
      net_cents: acc.net_cents + l.net_cents,
      tax_cents: acc.tax_cents + l.tax_cents,
      gross_cents: acc.gross_cents + l.gross_cents,
    }),
    { net_cents: 0, tax_cents: 0, gross_cents: 0 },
  );
}
