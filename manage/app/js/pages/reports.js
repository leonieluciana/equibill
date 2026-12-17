/* =====================================================================
   pages/reports.js – Auswertungen (Runde 6, Schritt 5)
   Alles wird aus den Anwendungsdaten berechnet (domain/reports.js), nichts
   ist erfunden. Die Seite nennt ihre Grundlage und zeigt nur an.
   ===================================================================== */
import * as store from '../data/store.js';
import { h, mount } from '../ui/dom.js';
import { pageHead, card, dataTable, emptyState, kpiStrip, link } from '../ui/components.js';
import { formatCents } from '../core/money.js';
import { todayISO, formatDate, formatMonth } from '../core/dates.js';
import { customerName } from '../domain/labels.js';
import { receivables, openAmount, displayStatus, isPayable } from '../domain/payments.js';
import * as r from '../domain/reports.js';

const state = { preset: 'year', from: '', to: '', focus: null }; // focus: Feld, das nach dem Neuzeichnen den Fokus bekommt (Router: data-section-focus)
const pct = (v) => (v === null ? '–' : `${v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`);

export async function render(main, { rerender }) {
  const today = todayISO();
  if (state.preset !== 'custom') Object.assign(state, r.presetRange(state.preset, today));
  const d = await store.snapshot(['invoices', 'invoice_items', 'service_entries', 'service_categories', 'customers', 'payments', 'expenses']);
  const customers = new Map(d.customers.map((c) => [c.id, customerName(c)]));
  const cats = new Map(d.service_categories.map((c) => [c.id, c.name]));
  cats.set(r.NO_CATEGORY, 'Ohne Kategorie');
  const rangeErrors = r.validateRange(state);

  const lines = rangeErrors.from || rangeErrors.to ? [] : r.revenueLines({ invoices: d.invoices, items: d.invoice_items, entries: d.service_entries, from: state.from || null, to: state.to || null });
  const total = r.totalNet(lines);
  const invoiceCount = new Set(lines.map((l) => l.invoice_id)).size;
  const claims = receivables(d.invoices, d.payments, today);
  const unb = r.unbilledReport(d.service_entries);
  const exp = r.expenseReport({ lines, categories: d.service_categories, expenses: d.expenses, from: state.from || null, to: state.to || null });

  const table = (title, id, rows, label) => card({ title, id },
    rows.length ? dataTable({
      caption: title,
      columns: [{ label }, { label: 'Netto', num: true }, { label: 'Anteil', num: true, optional: true }, { label: 'Positionen', num: true, optional: true }],
      rows: [...rows.map((x) => [x.label, formatCents(x.net_cents), pct(r.share(x.net_cents, total)), String(x.count)]),
        [h('strong', { text: 'Summe' }), h('strong', { text: formatCents(rows.reduce((s, x) => s + x.net_cents, 0)) }), '', '']],
    }) : emptyState({ iconName: 'chart', title: 'Keine Daten im Zeitraum', text: 'In diesem Zeitraum gibt es keine finalisierten Rechnungen.' }));

  const open = d.invoices.filter((i) => isPayable(i) && i.status !== 'paid' && openAmount(i, d.payments) > 0)
    .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''));

  /* ----- Zeitraum-Auswahl ----- */
  const apply = () => rerender();
  const dateInput = (id, label, key) => h('div', { class: 'toolbar__filter' },
    h('label', { class: 'toolbar__label', for: id, text: label }),
    h('input', { id, class: 'input', type: 'date', value: state[key], 'data-section-focus': state.focus === id ? '' : null, 'aria-invalid': rangeErrors[key] ? 'true' : null, 'aria-describedby': rangeErrors[key] ? `${id}-err` : null,
      onchange: (e) => { state[key] = e.target.value; state.preset = 'custom'; state.focus = id; apply(); } }),
    rangeErrors[key] ? h('p', { id: `${id}-err`, class: 'field__error', role: 'alert', text: rangeErrors[key] }) : null);
  const presetSel = h('div', { class: 'toolbar__filter' },
    h('label', { class: 'toolbar__label', for: 'rep-preset', text: 'Zeitraum' }),
    h('select', { id: 'rep-preset', class: 'input', 'data-section-focus': state.focus === 'rep-preset' ? '' : null, onchange: (e) => { state.preset = e.target.value; state.focus = 'rep-preset'; apply(); } },
      Object.entries(r.PRESET_LABEL).map(([v, l]) => h('option', { value: v, selected: v === state.preset ? true : null, text: l }))));
  const rangeText = state.from || state.to ? `${state.from ? formatDate(state.from) : 'Beginn'} bis ${state.to ? formatDate(state.to) : 'heute und später'}` : 'Gesamter Zeitraum';

  mount(main,
    pageHead({ title: 'Auswertungen', sub: 'Umsatz, Forderungen und offene Leistungen aus den Anwendungsdaten' }),
    h('div', { class: 'toolbar' }, presetSel, dateInput('rep-from', 'Von', 'from'), dateInput('rep-to', 'Bis', 'to')),
    h('p', { class: 'notice notice--info' },
      `Grundlage (Zeitraum: ${rangeText}): Umsatz ist netto und gilt nach Rechnungsdatum, aus den Positionen finalisierter Rechnungen. Entwürfe zählen nicht. Eine stornierte Rechnung bleibt in ihrem Monat stehen, die Stornorechnung zieht den Betrag im Monat ihres Datums mit negativem Vorzeichen wieder ab. Forderungen und nicht abgerechnete Leistungen zeigen den heutigen Stand, unabhängig vom Zeitraum. Demo-Auswertung, keine Buchhaltung.`),
    kpiStrip([
      { label: 'Umsatz netto', value: formatCents(total), sub: `${invoiceCount} Rechnung(en) im Zeitraum`, accent: true },
      { label: 'Offene Forderungen', value: formatCents(claims.open_cents), sub: claims.count ? `${claims.count} Rechnung(en)${claims.overdue_count ? `, davon ${claims.overdue_count} überfällig (${formatCents(claims.overdue_cents)})` : ''} · brutto` : 'keine offenen Rechnungen' },
      { label: 'Noch nicht abgerechnet', value: formatCents(unb.open.net_cents), sub: `${unb.open.count} Leistung(en) · netto` },
      { label: 'In Entwürfen', value: formatCents(unb.drafted.net_cents), sub: `${unb.drafted.count} Leistung(en) · netto` },
    ]),
    table('Umsatz nach Monat', 'rep-month', r.byMonth(lines).map((x) => ({ ...x, label: formatMonth(x.key) })), 'Monat'),
    table('Umsatz nach Kunde', 'rep-customer', r.byCustomer(lines).map((x) => ({ ...x, label: customers.get(x.key) ?? 'Unbekannt' })), 'Kunde'),
    table('Umsatz nach Pferd', 'rep-horse', r.byHorse(lines).map((x) => ({ ...x, label: x.key ? (lines.find((l) => l.horse_id === x.key)?.horse_name ?? 'Pferd') : 'Betrieb (ohne Pferd)' })), 'Pferd'),
    table('Umsatz nach Kategorie', 'rep-category', r.byCategory(lines).map((x) => ({ ...x, label: cats.get(x.key) ?? 'Unbekannt' })), 'Kategorie'),
    card({ title: 'Offene Forderungen', id: 'rep-claims', foot: 'Stand heute. Beträge brutto (inkl. MwSt.), abzüglich Zahlungen. Überfällig = Fälligkeit vor heute und noch nicht ganz bezahlt.' },
      open.length ? dataTable({
        caption: 'Offene Rechnungen',
        columns: [{ label: 'Rechnung' }, { label: 'Kunde', optional: true }, { label: 'Fällig', optional: true }, { label: 'Offen', num: true }, { label: 'Status' }],
        rows: open.map((i) => [link(i.invoice_number, `#/abrechnungen/${i.id}`), customers.get(i.customer_id) ?? '–', formatDate(i.due_date), formatCents(openAmount(i, d.payments)),
          displayStatus(i, d.payments, today) === 'overdue' ? 'Überfällig' : 'Offen']),
      }) : emptyState({ iconName: 'invoice', title: 'Keine offenen Forderungen', text: 'Alle finalisierten Rechnungen sind bezahlt.' })),
    card({ title: 'Nicht abgerechnet je Kunde', id: 'rep-unbilled', foot: 'Nur Leistungen mit Status „offen“ (noch in keinem Entwurf). Stand heute, netto.' },
      unb.byCustomer.length ? dataTable({
        caption: 'Nicht abgerechnete Leistungen', columns: [{ label: 'Kunde' }, { label: 'Netto', num: true }, { label: 'Leistungen', num: true, optional: true }],
        rows: unb.byCustomer.map((x) => [customers.get(x.key) ?? '–', formatCents(x.net_cents), String(x.count)]),
      }) : emptyState({ iconName: 'list', title: 'Alles abgerechnet', text: 'Es gibt keine offenen Leistungen.' })),
    card({ title: 'Auslagen und gemeinsame Kosten', id: 'rep-expenses', foot: 'Weiterberechnete Auslagen: Umsatz in Kategorien der Art „Auslage“ im Zeitraum. Gemeinsame Kosten: Turnierausgaben, netto.' },
      h('dl', { class: 'facts' },
        fact('Weiterberechnete Auslagen im Zeitraum', formatCents(exp.billedNet)),
        fact('Gemeinsame Kosten, verteilt (im Zeitraum)', `${formatCents(exp.sharedAllocated.net_cents)} · ${exp.sharedAllocated.count} Ausgabe(n)`),
        fact('Gemeinsame Kosten, noch nicht verteilt (heute)', `${formatCents(exp.sharedOpen.net_cents)} · ${exp.sharedOpen.count} Ausgabe(n)`))));
  state.focus = null;
}

function fact(label, value) { return h('div', { class: 'facts__row' }, h('dt', { text: label }), h('dd', { text: value })); }
