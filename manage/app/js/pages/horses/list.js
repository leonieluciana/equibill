/* =====================================================================
   pages/horses/list.js – Pferdeübersicht mit Suche, Filter, Sortierung
   Die Suche zeichnet nur die Tabelle neu (der Cursor bleibt im Feld).
   Filter bleiben erhalten, wenn man zur Detailseite und zurück wechselt.
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, dataTable, statusBadge, avatar, link, twoLine, emptyState, searchField, selectFilter } from '../../ui/components.js';
import { formatCents, sumLines } from '../../core/money.js';
import { todayISO, formatDate } from '../../core/dates.js';
import { customerName, customerSortKey, HORSE_STATUS, HORSE_SEX } from '../../domain/labels.js';
import { currentRelations } from '../../services/horses.js';

const state = { q: '', status: 'current', customer: '', sort: 'name' };

export async function render(main) {
  const today = todayISO();
  const d = await store.snapshot(['horses', 'customers', 'horse_customer_relationships', 'service_entries']);
  const customers = new Map(d.customers.map((c) => [c.id, c]));

  const rows = d.horses.map((horse) => {
    // archivierte Pferde: letzte bekannte Beziehung anzeigen
    const date = horse.status === 'archived' && horse.care_end && horse.care_end < today ? horse.care_end : today;
    const rel = currentRelations(d.horse_customer_relationships, horse.id, date);
    const owner = customers.get(rel.owner?.customer_id);
    const billing = customers.get(rel.billing?.customer_id);
    const open = d.service_entries.filter((e) => e.horse_id === horse.id && e.billing_status === 'unbilled');
    return { horse, owner, billing, open: { count: open.length, ...sumLines(open) } };
  });

  // Kundenfilter: alle Kunden, die bei mindestens einem Pferd vorkommen
  const customerOptions = [['', 'Alle Kunden'], ...[...new Set(d.horse_customer_relationships.map((r) => r.customer_id))]
    .map((id) => customers.get(id)).filter(Boolean)
    .sort((a, b) => customerSortKey(a).localeCompare(customerSortKey(b), 'de'))
    .map((c) => [c.id, customerName(c)])];

  const count = h('p', { class: 'list-count', 'aria-live': 'polite' });
  const tableSlot = h('div');

  const byStatus = ({ horse }) => {
    if (state.status === 'all') return true;
    if (state.status === 'current') return horse.status !== 'archived';
    return horse.status === state.status;
  };
  const sorters = {
    name: (a, b) => a.horse.name.localeCompare(b.horse.name, 'de'),
    young: (a, b) => (b.horse.birth_year ?? 0) - (a.horse.birth_year ?? 0),
    care: (a, b) => (b.horse.care_start ?? '').localeCompare(a.horse.care_start ?? ''),
    open: (a, b) => b.open.net_cents - a.open.net_cents,
  };

  const update = () => {
    const q = state.q.toLocaleLowerCase('de');
    const visible = rows
      .filter(byStatus)
      .filter(({ owner, billing }) => !state.customer || owner?.id === state.customer || billing?.id === state.customer)
      .filter(({ horse, owner, billing }) => !q || [horse.name, horse.breed, horse.location, customerName(owner), customerName(billing)]
        .join(' ').toLocaleLowerCase('de').includes(q))
      .sort(sorters[state.sort]);

    count.textContent = `${visible.length} von ${rows.length} Pferden`;
    mount(tableSlot, visible.length
      ? dataTable({
        caption: 'Pferde',
        columns: [{ label: 'Pferd' }, { label: 'Eigentümer' }, { label: 'Rechnungsempfänger' }, { label: 'Standort', optional: true }, { label: 'Status' }, { label: 'Nicht abgerechnet', num: true }],
        rows: visible.map(({ horse, owner, billing, open }) => [
          twoLine(link(horse.name, `#/pferde/${horse.id}`), describe(horse), avatar(horse.name, 's')),
          owner ? link(customerName(owner), `#/kunden/${owner.id}`) : h('span', { class: 'text-warn', text: 'fehlt' }),
          billing
            ? (billing.id === owner?.id ? h('span', { class: 'muted', text: 'wie Eigentümer' }) : link(customerName(billing), `#/kunden/${billing.id}`))
            : h('span', { class: 'text-warn', text: 'fehlt' }),
          horse.location || '–',
          statusBadge(horse.status, HORSE_STATUS),
          open.count ? formatCents(open.net_cents) : '–',
        ]),
      })
      : emptyState({ iconName: 'horse', title: 'Keine Pferde gefunden.', text: 'Suchbegriff oder Filter ändern.' }));
  };

  mount(main,
    pageHead({
      title: 'Pferde',
      sub: 'Betreute Pferde mit Eigentümer und Rechnungsempfänger',
      actions: [button({ label: 'Pferd hinzufügen', iconName: 'plus', variant: 'primary', href: '#/pferde/neu' })],
    }),
    h('div', { class: 'card card--flush' },
      h('div', { class: 'toolbar', role: 'search' },
        searchField('pferde-suche', 'Pferde durchsuchen', 'Name, Rasse, Standort oder Kunde', state.q, (v) => { state.q = v; update(); }),
        selectFilter('pferde-status', 'Status', state.status, [['current', 'Aktiv und inaktiv'], ['active', 'Aktiv'], ['inactive', 'Inaktiv'], ['archived', 'Archiviert'], ['all', 'Alle']], (v) => { state.status = v; update(); }),
        selectFilter('pferde-kunde', 'Kunde', state.customer, customerOptions, (v) => { state.customer = v; update(); }),
        selectFilter('pferde-sort', 'Sortieren', state.sort, [['name', 'Name A–Z'], ['young', 'Jüngste zuerst'], ['care', 'Neueste Betreuung'], ['open', 'Nicht abgerechnet']], (v) => { state.sort = v; update(); }),
        count),
      h('div', { class: 'card__inner' }, tableSlot)),
    h('p', { class: 'footnote', text: '„Nicht abgerechnet“ = erfasste Leistungen ohne Rechnung (netto). Alle Pferde und Personen sind erfunden.' }),
  );
  update();
}

/** „Holsteiner · Wallach · 2016“ bzw. „Betreuung bis 30.09.2026“ bei archivierten */
function describe(horse) {
  const parts = [horse.breed, HORSE_SEX[horse.sex], horse.birth_year].filter(Boolean);
  if (horse.status === 'archived' && horse.care_end) parts.push(`bis ${formatDate(horse.care_end)}`);
  return parts.join(' · ');
}
