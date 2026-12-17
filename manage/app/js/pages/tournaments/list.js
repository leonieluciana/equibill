/* =====================================================================
   pages/tournaments/list.js – Turnierliste mit Suche und Filtern
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, dataTable, statusBadge, link, twoLine, emptyState, searchField, selectFilter } from '../../ui/components.js';
import { formatCents } from '../../core/money.js';
import { todayISO, formatDate } from '../../core/dates.js';
import { TOURNAMENT_STATUS } from '../../domain/labels.js';
import { isUpcoming } from '../../domain/tournaments.js';

const state = { q: '', when: 'all', status: 'all' };

export const formatRange = (t) => (t.start_date === t.end_date ? formatDate(t.start_date) : `${formatDate(t.start_date)} – ${formatDate(t.end_date)}`);

export async function render(main) {
  const today = todayISO();
  const d = await store.snapshot(['tournaments', 'tournament_participants', 'horses', 'expenses']);
  const horses = new Map(d.horses.map((x) => [x.id, x]));
  const rows = d.tournaments.map((t) => ({
    t,
    horseNames: d.tournament_participants.filter((p) => p.tournament_id === t.id).map((p) => horses.get(p.horse_id)?.name).filter(Boolean).sort((a, b) => a.localeCompare(b, 'de')),
    costs: d.expenses.filter((x) => x.tournament_id === t.id).reduce((s, x) => s + x.net_cents, 0),
  }));

  const count = h('p', { class: 'list-count', 'aria-live': 'polite' });
  const tableSlot = h('div');

  const update = () => {
    const q = state.q.toLocaleLowerCase('de');
    const visible = rows
      .filter(({ t }) => state.status === 'all' || t.status === state.status)
      .filter(({ t }) => state.when === 'all' || (state.when === 'upcoming' ? isUpcoming(t, today) : !isUpcoming(t, today)))
      .filter(({ t, horseNames }) => !q || [t.name, t.location, ...horseNames].join(' ').toLocaleLowerCase('de').includes(q))
      .sort((a, b) => (state.when === 'upcoming' ? a.t.start_date.localeCompare(b.t.start_date) : b.t.start_date.localeCompare(a.t.start_date)));

    count.textContent = `${visible.length} von ${rows.length} Turnieren`;
    mount(tableSlot, visible.length
      ? dataTable({
        caption: 'Turniere',
        columns: [{ label: 'Turnier' }, { label: 'Zeitraum' }, { label: 'Pferde', optional: true }, { label: 'Gemeinsame Kosten', num: true, optional: true }, { label: 'Status' }],
        rows: visible.map(({ t, horseNames, costs }) => [
          twoLine(link(t.name, `#/turniere/${t.id}`), t.location),
          formatRange(t),
          horseNames.length ? horseNames.join(', ') : '–',
          costs ? formatCents(costs) : '–',
          statusBadge(t.status, TOURNAMENT_STATUS),
        ]),
      })
      : emptyState({ iconName: 'trophy', title: 'Keine Turniere gefunden.', text: 'Suchbegriff oder Filter ändern, oder ein Turnier hinzufügen.' }));
  };

  mount(main,
    pageHead({
      title: 'Turniere', sub: 'Termine, Teilnehmende und gemeinsame Kosten',
      actions: [button({ label: 'Gemeinsame Kosten', href: '#/turniere/kosten' }), button({ label: 'Turnier hinzufügen', iconName: 'plus', variant: 'primary', href: '#/turniere/neu' })],
    }),
    h('div', { class: 'card card--flush' },
      h('div', { class: 'toolbar', role: 'search' },
        searchField('turniere-suche', 'Turniere durchsuchen', 'Name, Ort oder Pferd', state.q, (v) => { state.q = v; update(); }),
        selectFilter('turniere-zeit', 'Zeitraum', state.when, [['all', 'Alle'], ['upcoming', 'Kommende'], ['past', 'Vergangene und abgesagte']], (v) => { state.when = v; update(); }),
        selectFilter('turniere-status', 'Status', state.status, [['all', 'Alle'], ...Object.entries(TOURNAMENT_STATUS)], (v) => { state.status = v; update(); }),
        count),
      h('div', { class: 'card__inner' }, tableSlot)),
    h('p', { class: 'footnote', text: '„Gemeinsame Kosten“ = Summe der Ausgaben zum Turnier (netto), z. B. Transport und Startgelder. Alle Daten sind erfunden.' }),
  );
  update();
}
