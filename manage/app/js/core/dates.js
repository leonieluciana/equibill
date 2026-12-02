/* =====================================================================
   core/dates.js – Datumshilfen
   Gespeichert wird immer als Text im ISO-Format „2026-12-02“ (lässt sich
   direkt vergleichen und sortieren). Angezeigt wird deutsch („02.12.2026“).
   ===================================================================== */

const DATE_DE = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const MONTH_DE = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' });
const SHORT_DE = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: 'short' });
const WEEKDAY_DE = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });

/** Date → „2026-12-02“ (Ortszeit, nicht UTC – sonst springt das Datum nachts) */
export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** „2026-12-02“ → Date (Mittag, damit Zeitumstellungen nicht stören) */
export function fromISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export const todayISO = () => toISODate(new Date());

export function formatDate(iso) {
  return iso ? DATE_DE.format(fromISODate(iso)) : '–';
}

export function formatShortDate(iso) {
  return SHORT_DE.format(fromISODate(iso));
}

export function formatWeekday(iso) {
  return WEEKDAY_DE.format(fromISODate(iso));
}

/** „2026-12“ → „Dezember 2026“ */
export function formatMonth(monthKey) {
  return MONTH_DE.format(fromISODate(`${monthKey}-01`));
}

/** „2026-12-02“ → „2026-12“ */
export const monthKeyOf = (iso) => iso.slice(0, 7);

/** Monat verschieben: addMonths('2026-12', -1) → „2026-11“ */
export function addMonths(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1, 12);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Tage verschieben: addDays('2026-12-02', 3) → „2026-12-05“ */
export function addDays(iso, delta) {
  const d = fromISODate(iso);
  d.setDate(d.getDate() + delta);
  return toISODate(d);
}

export function daysInMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

/** Datum im Monat: dayInMonth('2026-12', 5) → „2026-12-05“ (begrenzt auf Monatsende) */
export function dayInMonth(monthKey, day) {
  return `${monthKey}-${String(Math.min(day, daysInMonth(monthKey))).padStart(2, '0')}`;
}

export const lastDayOfMonth = (monthKey) => dayInMonth(monthKey, 31);

/** Liegt ein Datum in einem Zeitraum? (leeres Ende = offen) */
export function isWithin(iso, from, to) {
  return (!from || iso >= from) && (!to || iso <= to);
}
