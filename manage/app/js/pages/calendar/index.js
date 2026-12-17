/* =====================================================================
   pages/calendar/index.js – Kalender: Monatsraster und Liste
   Termine (eigene Tabelle), Turniere und wiederkehrende Leistungen werden
   aus ihren Tabellen angezeigt. Auf schmalen Bildschirmen ersetzt die Liste
   das Raster (CSS). Der gewählte Monat und die Filter bleiben beim
   Seitenwechsel erhalten.
   ===================================================================== */
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, emptyState } from '../../ui/components.js';
import { field } from '../../ui/form.js';
import { formDialog, confirmDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { todayISO, monthKeyOf, addMonths, formatMonth, formatDate, formatWeekday, lastDayOfMonth } from '../../core/dates.js';
import { EVENT_TYPE } from '../../domain/labels.js';
import { calendarItems, monthGrid, eventToForm, ITEM_KIND_LABEL } from '../../domain/calendar.js';
import { loadCalendarData, saveEvent, deleteEvent } from '../../services/calendar.js';

const state = { month: null, show: { event: true, tournament: true, recurring: false } };
const SHOW_LABEL = { event: 'Termine', tournament: 'Turniere', recurring: 'Wiederkehrende Leistungen' };
const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const MAX_CHIPS = 3;

const typeLabel = (it) => (it.kind === 'event' ? EVENT_TYPE[it.type] : ITEM_KIND_LABEL[it.kind]);
const timeText = (it) => (it.time ? `${it.time}${it.endTime ? `–${it.endTime}` : ''} Uhr` : 'ganztägig');

export async function render(main, { rerender }) {
  const today = todayISO();
  state.month ??= monthKeyOf(today);
  const d = await loadCalendarData();
  const horses = d.horses.filter((x) => x.status !== 'archived').sort((a, b) => a.name.localeCompare(b.name, 'de'));

  const edit = async (event) => {
    const v = event ? eventToForm(event) : { type: 'appointment', date: todayISO(), all_day: false, start_time: '09:00', end_time: '', horse_id: '', notes: '', title: '' };
    const done = await formDialog({
      title: event ? 'Termin bearbeiten' : 'Termin hinzufügen', submitLabel: event ? 'Speichern' : 'Termin anlegen',
      intro: 'Turniere und wiederkehrende Leistungen erscheinen automatisch im Kalender und werden dort nicht eingetragen.',
      fields: (formId) => [
        field(formId, { name: 'title', label: 'Titel', value: v.title, maxlength: 120, required: true, wide: true }),
        field(formId, { name: 'type', label: 'Art', type: 'select', value: v.type, options: Object.entries(EVENT_TYPE).map(([value, label]) => ({ value, label })) }),
        field(formId, { name: 'date', label: 'Datum', type: 'date', value: v.date, required: true }),
        field(formId, { name: 'all_day', label: 'Ganztägig (Uhrzeiten werden ignoriert)', type: 'checkbox', checked: v.all_day, wide: true }),
        field(formId, { name: 'start_time', label: 'Beginn', type: 'time', value: v.start_time }),
        field(formId, { name: 'end_time', label: 'Ende (optional)', type: 'time', value: v.end_time }),
        field(formId, { name: 'horse_id', label: 'Pferd (optional)', type: 'select', value: v.horse_id, wide: true, options: [{ value: '', label: 'Kein Pferd' }, ...horses.map((x) => ({ value: x.id, label: x.name }))] }),
        field(formId, { name: 'notes', label: 'Notizen (optional)', type: 'textarea', rows: 2, value: v.notes, maxlength: 1000, wide: true }),
      ],
      onSubmit: async (values) => saveEvent(event?.id ?? null, values),
    });
    if (done) { toast(event ? 'Der Termin wurde gespeichert.' : 'Der Termin wurde angelegt.'); rerender(); }
  };

  const remove = async (event) => {
    const ok = await confirmDialog({ title: 'Termin löschen?', message: `„${event.title}“ am ${formatDate(event.starts_at.slice(0, 10))} wird gelöscht. Das lässt sich nicht rückgängig machen.`, confirmLabel: 'Löschen', danger: true });
    if (!ok) return;
    const res = await deleteEvent(event.id);
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); return; }
    toast('Der Termin wurde gelöscht.');
    rerender();
  };

  /** Ein Eintrag als anklickbares Element: Termin → bearbeiten, sonst → zur Seite */
  const target = (it) => (it.kind === 'tournament' ? { href: `#/turniere/${it.id}` } : it.kind === 'recurring' ? { href: '#/leistungen/wiederkehrend' } : { onClick: () => edit(it.event) });
  const chip = (it) => {
    const t = target(it);
    const cls = `cal__chip cal__chip--${it.type}`;
    const label = `${it.time ? `${it.time} ` : ''}${it.title}`;
    const aria = `${typeLabel(it)}: ${it.title}, ${timeText(it)}${it.sub ? `, ${it.sub}` : ''}`;
    return t.href ? h('a', { class: cls, href: t.href, title: aria, 'aria-label': aria, text: label })
      : h('button', { type: 'button', class: cls, title: aria, 'aria-label': aria, onclick: t.onClick, text: label });
  };

  const from = `${state.month}-01`;
  const to = lastDayOfMonth(state.month);
  const gridFrom = monthGrid(state.month)[0][0].date;
  const gridTo = monthGrid(state.month).at(-1).at(-1).date;
  const visible = (list) => list.filter((it) => state.show[it.kind]);
  const gridItems = visible(calendarItems(gridFrom, gridTo, d));
  const monthItems = visible(calendarItems(from, to, d));

  const nav = h('div', { class: 'cal__nav', role: 'group', 'aria-label': 'Monat wählen' },
    button({ label: 'Vorheriger Monat', small: true, variant: 'ghost', iconName: 'back', onClick: () => { state.month = addMonths(state.month, -1); rerender(); } }),
    h('h2', { class: 'cal__month', 'aria-live': 'polite', text: formatMonth(state.month) }),
    button({ label: 'Nächster Monat', small: true, variant: 'ghost', iconName: 'arrow', onClick: () => { state.month = addMonths(state.month, 1); rerender(); } }),
    button({ label: 'Heute', small: true, variant: 'quiet', onClick: () => { state.month = monthKeyOf(today); rerender(); } }));

  const filters = h('fieldset', { class: 'cal__filters' }, h('legend', { class: 'visually-hidden', text: 'Anzeigen' }),
    Object.entries(SHOW_LABEL).map(([key, label]) => h('label', { class: 'cal__filter' },
      h('input', { type: 'checkbox', class: 'checkbox', checked: state.show[key] ? true : null, onchange: (e) => { state.show[key] = e.target.checked; rerender(); } }), ` ${label}`)));

  const grid = h('div', { class: 'cal__grid', role: 'table', 'aria-label': `Monatsraster ${formatMonth(state.month)}` },
    h('div', { class: 'cal__row cal__row--head', role: 'row' }, WEEKDAYS.map((w) => h('div', { class: 'cal__wd', role: 'columnheader', text: w }))),
    monthGrid(state.month).map((week) => h('div', { class: 'cal__row', role: 'row' }, week.map((day) => {
      const items = gridItems.filter((it) => it.date === day.date);
      return h('div', { class: `cal__day${day.inMonth ? '' : ' cal__day--out'}${day.date === today ? ' cal__day--today' : ''}`, role: 'cell' },
        h('span', { class: 'cal__num', 'aria-label': formatDate(day.date), text: String(Number(day.date.slice(8))) }),
        items.slice(0, MAX_CHIPS).map(chip),
        items.length > MAX_CHIPS ? h('span', { class: 'cal__more', text: `+${items.length - MAX_CHIPS} weitere` }) : null);
    }))));

  /* Liste (Agenda): zeigt alle Einträge des Monats, auch dort, wo das Raster zu schmal für Texte ist */
  const byDay = new Map();
  monthItems.forEach((it) => byDay.set(it.date, [...(byDay.get(it.date) ?? []), it]));
  const agenda = monthItems.length
    ? h('ol', { class: 'cal__agenda' }, [...byDay.entries()].map(([date, items]) => h('li', { class: `cal__agenda-day${date === today ? ' cal__agenda-day--today' : ''}` },
      h('h3', { class: 'cal__agenda-date', text: `${formatWeekday(date)}, ${formatDate(date)}` }),
      h('ul', { class: 'cal__agenda-list' }, items.map((it) => h('li', { class: 'cal__agenda-item' },
        h('span', { class: `badge badge--${it.type === 'tournament' || it.type === 'recurring' ? 'planned' : it.type}`, text: typeLabel(it) }),
        h('span', { class: 'cal__agenda-main' }, target(it).href ? h('a', { class: 'link', href: target(it).href, text: it.title }) : h('strong', { text: it.title }),
          h('span', { class: 'muted', text: [it.kind === 'tournament' ? it.day : timeText(it), it.sub].filter(Boolean).join(' · ') })),
        it.kind === 'event' ? h('span', { class: 'row-actions' }, button({ label: 'Bearbeiten', small: true, variant: 'quiet', onClick: () => edit(it.event) }), button({ label: 'Löschen', small: true, variant: 'quiet', onClick: () => remove(it.event) })) : null))))))
    : emptyState({ iconName: 'calendar', title: 'Keine Einträge in diesem Monat.', text: 'Füge einen Termin hinzu oder ändere die Anzeige-Filter.' });

  mount(main,
    pageHead({ title: 'Kalender', sub: 'Termine, Turniere und wiederkehrende Leistungen', actions: [button({ label: 'Termin hinzufügen', iconName: 'plus', variant: 'primary', onClick: () => edit(null) })] }),
    h('div', { class: 'card cal' }, nav, filters, grid),
    card({ title: `Einträge im ${formatMonth(state.month)}`, id: 'liste', foot: 'Ein Klick auf einen Termin im Raster öffnet ihn zum Bearbeiten. Turniere und wiederkehrende Leistungen führen zu ihren Seiten.' }, agenda),
    h('p', { class: 'footnote', text: 'Gespeichert werden nur Termine. Turniere und wiederkehrende Leistungen stammen aus ihren eigenen Bereichen. Alle Daten sind erfunden.' }));
}
