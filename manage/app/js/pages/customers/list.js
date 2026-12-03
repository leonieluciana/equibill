/* =====================================================================
   pages/customers/list.js – Kundenliste mit Suche, Filter und Sortierung
   Die Suche zeichnet nur die Tabelle neu (der Cursor bleibt im Feld).
   Filter bleiben erhalten, wenn man zur Detailseite und zurück wechselt.
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, dataTable, statusBadge, avatar, link, twoLine, emptyState, searchField, selectFilter } from '../../ui/components.js';
import { formatCents, sumLines } from '../../core/money.js';
import { todayISO, isWithin } from '../../core/dates.js';
import { customerName, customerSortKey, contactPerson, CUSTOMER_STATUS } from '../../domain/labels.js';

const state = { q: '', status: 'active', sort: 'name' };

export async function render(main) {
  const today = todayISO();
  const d = await store.snapshot(['customers', 'horses', 'horse_customer_relationships', 'organization_settings', 'service_entries']);
  const horses = new Map(d.horses.map((x) => [x.id, x]));
  const defaultTerms = d.organization_settings[0]?.default_payment_terms_days ?? 14;

  // Abgeleitete Werte je Kunde einmal berechnen
  const rows = d.customers.map((c) => {
    const horseNames = [...new Set(d.horse_customer_relationships
      .filter((r) => r.customer_id === c.id && isWithin(today, r.valid_from, r.valid_to) && horses.get(r.horse_id)?.status !== 'archived')
      .map((r) => horses.get(r.horse_id)?.name).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));
    const open = d.service_entries.filter((e) => e.customer_id === c.id && e.billing_status === 'unbilled');
    return { c, name: customerName(c), horseNames, open: { count: open.length, ...sumLines(open) } };
  });

  const count = h('p', { class: 'list-count', 'aria-live': 'polite' });
  const tableSlot = h('div');

  const update = () => {
    const q = state.q.toLocaleLowerCase('de');
    const visible = rows
      .filter(({ c }) => state.status === 'all' || c.status === state.status)
      .filter(({ c, name, horseNames }) => !q || [name, contactPerson(c), c.email, c.city, ...horseNames].join(' ').toLocaleLowerCase('de').includes(q))
      .sort((a, b) => state.sort === 'open'
        ? b.open.net_cents - a.open.net_cents
        : customerSortKey(a.c).localeCompare(customerSortKey(b.c), 'de'));

    count.textContent = `${visible.length} von ${rows.length} Kunden`;
    mount(tableSlot, visible.length
      ? dataTable({
        caption: 'Kunden',
        columns: [{ label: 'Kunde' }, { label: 'Ort', optional: true }, { label: 'Pferde' }, { label: 'Zahlungsziel', optional: true }, { label: 'Nicht abgerechnet', num: true }, { label: 'Status', optional: true }],
        rows: visible.map(({ c, name, horseNames, open }) => [
          twoLine(link(name, `#/kunden/${c.id}`), contactPerson(c) || c.email, avatar(name, 's')),
          c.city || '–',
          horseNames.length ? horseNames.join(', ') : '–',
          `${c.payment_terms_days ?? defaultTerms} Tage${c.payment_terms_days === null ? ' (Standard)' : ''}`,
          open.count ? formatCents(open.net_cents) : '–',
          statusBadge(c.status, CUSTOMER_STATUS),
        ]),
      })
      : emptyState({ iconName: 'users', title: 'Keine Kunden gefunden.', text: 'Suchbegriff oder Filter ändern.' }));
  };

  mount(main,
    pageHead({
      title: 'Kunden',
      sub: 'Eigentümer und Rechnungsempfänger',
      actions: [button({ label: 'Kunden hinzufügen', iconName: 'plus', variant: 'primary', href: '#/kunden/neu' })],
    }),
    h('div', { class: 'card card--flush' },
      h('div', { class: 'toolbar', role: 'search' },
        searchField('kunden-suche', 'Kunden durchsuchen', 'Name, Ort, E-Mail oder Pferd', state.q, (v) => { state.q = v; update(); }),
        selectFilter('kunden-status', 'Status', state.status, [['active', 'Aktiv'], ['archived', 'Archiviert'], ['all', 'Alle']], (v) => { state.status = v; update(); }),
        selectFilter('kunden-sort', 'Sortieren', state.sort, [['name', 'Name A–Z'], ['open', 'Nicht abgerechnet']], (v) => { state.sort = v; update(); }),
        count),
      h('div', { class: 'card__inner' }, tableSlot)),
    h('p', { class: 'footnote', text: '„Nicht abgerechnet“ = erfasste Leistungen ohne Rechnung (netto). Offene Forderungen aus Rechnungen folgen mit der Abrechnung (Runde 4). Alle Daten sind erfunden.' }),
  );
  update();
}
