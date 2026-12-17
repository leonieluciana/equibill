/* =====================================================================
   pages/services/list.js – Liste der erfassten Leistungen (Runde 3, Schritt 1)
   Filter: Monat, Pferd, Kunde, Kategorie, Status + Suche.
   Die Summen oben gelten immer für genau die Zeilen, die gerade sichtbar
   sind. Gerechnet wird nur mit ganzen Cent (core/money.js).
   Nur lesen: Erfassen und Bearbeiten folgen in den nächsten Schritten.
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, dataTable, badge, link, twoLine, emptyState, searchField, selectFilter, kpiStrip } from '../../ui/components.js';
import { formatCents, formatQuantity, sumLines } from '../../core/money.js';
import { todayISO, formatDate, formatMonth, monthKeyOf } from '../../core/dates.js';
import { customerName, customerSortKey } from '../../domain/labels.js';
import { UNIT_LABEL, BILLING_STATUS_LABEL } from '../../domain/entries.js';
import { PRICE_SOURCE_LABEL } from '../../domain/pricing.js';

/** Farbe des Status-Abzeichens: offen fällt auf, abgerechnet ist ruhig */
const STATUS_VARIANT = { unbilled: 'open', drafted: 'warn', billed: 'ok', void: 'muted' };

/** Filter bleiben erhalten, wenn man zu einer Detailseite und zurück wechselt */
const state = { q: '', month: null, horse: 'all', customer: 'all', category: 'all', status: 'all' };

export async function render(main, { query }) {
  const d = await store.snapshot(['service_entries', 'service_categories', 'horses', 'customers']);
  const horses = new Map(d.horses.map((x) => [x.id, x]));
  const customers = new Map(d.customers.map((x) => [x.id, x]));
  const categories = new Map(d.service_categories.map((x) => [x.id, x]));

  // Monate, in denen es Leistungen gibt (neuester zuerst)
  const months = [...new Set(d.service_entries.map((e) => monthKeyOf(e.service_date)))].sort().reverse();

  // Verweise von anderen Seiten (z. B. #/leistungen?pferd=…) setzen die Filter neu
  if (query.pferd || query.kunde || query.monat || query.status) {
    Object.assign(state, { q: '', month: query.monat ?? 'all', horse: query.pferd ?? 'all', customer: query.kunde ?? 'all', category: 'all', status: query.status ?? 'all' });
  }
  // Erster Besuch: der aktuelle Monat, sonst der neueste mit Leistungen
  if (state.month === null || (state.month !== 'all' && !months.includes(state.month) && !query.monat)) {
    const thisMonth = monthKeyOf(todayISO());
    state.month = months.includes(thisMonth) ? thisMonth : (months[0] ?? 'all');
  }

  const kpiSlot = h('div');
  const tableSlot = h('div');
  const count = h('p', { class: 'list-count', 'aria-live': 'polite' });

  const update = () => {
    const q = state.q.toLocaleLowerCase('de');
    const visible = d.service_entries
      .filter((e) => state.month === 'all' || monthKeyOf(e.service_date) === state.month)
      .filter((e) => state.horse === 'all' || e.horse_id === state.horse)
      .filter((e) => state.customer === 'all' || e.customer_id === state.customer)
      .filter((e) => state.category === 'all' || e.category_id === state.category)
      .filter((e) => state.status === 'all' || e.billing_status === state.status)
      .filter((e) => !q || [e.description, horses.get(e.horse_id)?.name, customerName(customers.get(e.customer_id)), categories.get(e.category_id)?.name]
        .join(' ').toLocaleLowerCase('de').includes(q))
      .sort((a, b) => b.service_date.localeCompare(a.service_date) || a.description.localeCompare(b.description, 'de'));

    const total = sumLines(visible);
    const open = sumLines(visible.filter((e) => e.billing_status === 'unbilled'));
    const openCount = visible.filter((e) => e.billing_status === 'unbilled').length;

    count.textContent = `${visible.length} von ${d.service_entries.length} Leistungen`;

    mount(kpiSlot, kpiStrip([
      { label: 'Leistungen', value: String(visible.length), sub: state.month === 'all' ? 'alle Monate' : formatMonth(state.month) },
      { label: 'Netto', value: formatCents(total.net_cents), sub: 'ohne Steuer' },
      { label: 'Brutto', value: formatCents(total.gross_cents), sub: `inkl. ${formatCents(total.tax_cents)} Steuer` },
      { label: 'Noch offen (netto)', value: formatCents(open.net_cents), sub: `${openCount} ohne Rechnung`, accent: openCount > 0 },
    ]));

    mount(tableSlot, visible.length
      ? dataTable({
        caption: 'Erfasste Leistungen',
        columns: [
          { label: 'Datum' }, { label: 'Pferd' }, { label: 'Leistung' }, { label: 'Kunde', optional: true },
          { label: 'Menge', num: true, optional: true }, { label: 'Einzelpreis', num: true, optional: true },
          { label: 'Netto', num: true }, { label: 'Status' },
        ],
        rows: visible.map((e) => {
          const horse = horses.get(e.horse_id);
          const customer = customers.get(e.customer_id);
          return [
            formatDate(e.service_date),
            horse ? link(horse.name, `#/pferde/${horse.id}`) : 'Betrieb',
            twoLine(link(e.description, `#/leistungen/${e.id}/bearbeiten`), categories.get(e.category_id)?.name),
            customer ? link(customerName(customer), `#/kunden/${customer.id}`) : '–',
            `${formatQuantity(e.quantity_milli)} ${UNIT_LABEL[e.unit] ?? e.unit}`,
            twoLine(formatCents(e.unit_price_cents), PRICE_SOURCE_LABEL[e.price_source] ?? e.price_source),
            formatCents(e.net_cents),
            badge(BILLING_STATUS_LABEL[e.billing_status] ?? e.billing_status, STATUS_VARIANT[e.billing_status] ?? 'muted'),
          ];
        }),
      })
      : emptyState({ iconName: 'list', title: 'Keine Leistungen gefunden.', text: 'Monat, Filter oder Suchbegriff ändern.' }));
  };

  const sortedHorses = [...d.horses].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const sortedCustomers = [...d.customers].sort((a, b) => customerSortKey(a).localeCompare(customerSortKey(b), 'de'));
  const sortedCategories = [...d.service_categories].sort((a, b) => a.sort_order - b.sort_order);

  mount(main,
    pageHead({
      title: 'Leistungen & Kosten',
      sub: 'Alle erfassten Leistungen mit eingefrorenem Preis',
      actions: [
        button({ label: 'Wiederkehrende', variant: 'ghost', href: '#/leistungen/wiederkehrend' }),
        button({ label: 'Für mehrere Pferde', variant: 'ghost', href: '#/leistungen/mehrfach' }),
        button({ label: 'Leistung erfassen', iconName: 'plus', variant: 'primary', href: '#/leistungen/neu' }),
      ],
    }),
    kpiSlot,
    h('div', { class: 'card card--flush' },
      h('div', { class: 'toolbar', role: 'search' },
        searchField('leistungen-suche', 'Leistungen durchsuchen', 'Leistung, Pferd oder Kunde', state.q, (v) => { state.q = v; update(); }),
        selectFilter('leistungen-monat', 'Monat', state.month, [['all', 'Alle Monate'], ...months.map((m) => [m, formatMonth(m)])], (v) => { state.month = v; update(); }),
        selectFilter('leistungen-pferd', 'Pferd', state.horse, [['all', 'Alle Pferde'], ...sortedHorses.map((x) => [x.id, x.name])], (v) => { state.horse = v; update(); }),
        selectFilter('leistungen-kunde', 'Kunde', state.customer, [['all', 'Alle Kunden'], ...sortedCustomers.map((x) => [x.id, customerName(x)])], (v) => { state.customer = v; update(); }),
        selectFilter('leistungen-kategorie', 'Kategorie', state.category, [['all', 'Alle Kategorien'], ...sortedCategories.map((x) => [x.id, x.name])], (v) => { state.category = v; update(); }),
        selectFilter('leistungen-status', 'Status', state.status, [['all', 'Alle'], ...Object.entries(BILLING_STATUS_LABEL)], (v) => { state.status = v; update(); }),
        count),
      h('div', { class: 'card__inner' }, tableSlot)),
    h('p', { class: 'footnote', text: 'Preise sind beim Erfassen eingefroren: Spätere Preisänderungen verändern diese Beträge nicht. Klicke auf eine Leistung, um sie zu bearbeiten oder zu löschen (nur solange sie offen ist). Wiederkehrende Leistungen (z. B. Vollberitt monatlich) verwaltest du über „Wiederkehrende“. Alle Daten sind erfunden.' }),
  );
  update();
}
