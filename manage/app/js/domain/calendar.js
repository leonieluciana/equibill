/* =====================================================================
   domain/calendar.js – Termine und Kalenderansicht (Runde 5, Schritt 5)
   Rein: kein Speicher, kein DOM. Turniere und wiederkehrende Leistungen
   werden aus ihren eigenen Tabellen angezeigt, nie doppelt gespeichert
   (DATA_MODEL.md, Kap. 4.15).
   ===================================================================== */
import { addDays, daysInMonth, dayInMonth, fromISODate, isWithin } from '../core/dates.js';
import { EVENT_TYPE } from './labels.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const text = (v) => String(v ?? '').trim();

/** Termin prüfen (Formularwerte: type, title, date, all_day, start_time, end_time, notes) */
export function validateEvent(v, horseIds = []) {
  const e = {};
  if (!Object.keys(EVENT_TYPE).includes(v.type)) e.type = 'Bitte eine Art wählen.';
  if (!text(v.title)) e.title = 'Bitte einen Titel eingeben.';
  else if (text(v.title).length > 120) e.title = 'Höchstens 120 Zeichen.';
  if (!ISO_DATE.test(text(v.date))) e.date = 'Bitte ein Datum wählen.';
  if (!v.all_day) {
    if (!TIME.test(text(v.start_time))) e.start_time = 'Bitte eine Uhrzeit wählen (oder „ganztägig“ ankreuzen).';
    if (text(v.end_time) && !TIME.test(text(v.end_time))) e.end_time = 'Bitte eine gültige Uhrzeit wählen.';
    else if (text(v.end_time) && !e.start_time && v.end_time < v.start_time) e.end_time = 'Das Ende darf nicht vor dem Beginn liegen.';
  }
  if (text(v.horse_id) && !horseIds.includes(v.horse_id)) e.horse_id = 'Dieses Pferd gibt es nicht (mehr).';
  if (text(v.notes).length > 1000) e.notes = 'Höchstens 1000 Zeichen.';
  return e;
}

/** Formularwerte → Datensatz (lokale Zeit ohne Zeitzone, wie in den Demodaten) */
export function buildEventRecord(v) {
  const date = text(v.date);
  const allDay = !!v.all_day;
  return {
    type: v.type, title: text(v.title), all_day: allDay,
    starts_at: `${date}T${allDay ? '00:00' : text(v.start_time)}`,
    ends_at: allDay || !text(v.end_time) ? null : `${date}T${text(v.end_time)}`,
    horse_id: text(v.horse_id) || null, notes: text(v.notes),
  };
}

/** Datensatz → Formularwerte */
export function eventToForm(e) {
  return { type: e.type, title: e.title, date: e.starts_at.slice(0, 10), all_day: e.all_day, start_time: e.all_day ? '' : e.starts_at.slice(11, 16), end_time: e.ends_at ? e.ends_at.slice(11, 16) : '', horse_id: e.horse_id ?? '', notes: e.notes ?? '' };
}

/**
 * Alle Einträge eines Zeitraums (inklusive Grenzen) in einer Liste.
 * kind: 'event' | 'tournament' | 'recurring'. Ein Turnier erscheint an jedem seiner Tage.
 */
export function calendarItems(from, to, { events, tournaments, recurring, horses, services }) {
  const items = [];
  const horseName = (id) => horses.find((x) => x.id === id)?.name ?? null;
  for (const e of events) {
    const date = e.starts_at.slice(0, 10);
    if (date < from || date > to) continue;
    items.push({ kind: 'event', id: e.id, date, type: e.type, title: e.title, time: e.all_day ? null : e.starts_at.slice(11, 16), endTime: e.ends_at ? e.ends_at.slice(11, 16) : null, sub: horseName(e.horse_id), event: e });
  }
  for (const t of tournaments) {
    if (t.status === 'cancelled') continue;
    for (let d = t.start_date < from ? from : t.start_date; d <= t.end_date && d <= to; d = addDays(d, 1)) {
      items.push({ kind: 'tournament', id: t.id, date: d, type: 'tournament', title: t.name, time: null, sub: t.location, day: d === t.start_date ? 'Beginn' : d === t.end_date ? 'Ende' : 'Turniertag' });
    }
  }
  for (const r of recurring) {
    if (r.status !== 'active') continue;
    for (let m = from.slice(0, 7); m <= to.slice(0, 7); m = nextMonth(m)) {
      const date = dayInMonth(m, r.day_of_month);
      if (date < from || date > to || !isWithin(date, r.start_date, r.end_date)) continue;
      const svc = services.find((s) => s.id === r.service_id);
      items.push({ kind: 'recurring', id: r.id, date, type: 'recurring', title: svc?.name ?? 'Wiederkehrende Leistung', time: null, sub: horseName(r.horse_id) });
    }
  }
  return items.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? '') || a.title.localeCompare(b.title, 'de'));
}

const nextMonth = (m) => { const [y, mo] = m.split('-').map(Number); return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}`; };

/** Wochen (Mo–So) eines Monats für das Raster: Array von 7er-Reihen mit ISO-Datum und „im Monat“-Marke */
export function monthGrid(monthKey) {
  const first = `${monthKey}-01`;
  const weekday = (fromISODate(first).getDay() + 6) % 7; // Montag = 0
  const start = addDays(first, -weekday);
  const total = Math.ceil((weekday + daysInMonth(monthKey)) / 7) * 7;
  const days = Array.from({ length: total }, (_, i) => { const date = addDays(start, i); return { date, inMonth: date.startsWith(monthKey) }; });
  return Array.from({ length: total / 7 }, (_, w) => days.slice(w * 7, w * 7 + 7));
}

export const ITEM_KIND_LABEL = { tournament: 'Turnier', recurring: 'Wiederkehrend' };
