/* =====================================================================
   pages/tournaments/costs.js – alle gemeinsamen Kosten (auch ohne Turnier)
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, dataTable, badge, link, twoLine, emptyState, kpiStrip, searchField, selectFilter } from '../../ui/components.js';
import { formatCents } from '../../core/money.js';
import { formatDate } from '../../core/dates.js';
import { ALLOCATION_LABEL } from '../../domain/allocation.js';
import { openExpenseDialog, confirmDeleteExpense } from './expense-dialog.js';

const state = { q: '', status: 'all' };

export async function render(main, { rerender }) {
  const d = await store.snapshot(['expenses', 'tournaments', 'service_categories']);
  const tournaments = new Map(d.tournaments.map((t) => [t.id, t]));
  const categories = new Map(d.service_categories.map((c) => [c.id, c]));
  const all = [...d.expenses].sort((a, b) => b.expense_date.localeCompare(a.expense_date));
  const open = all.filter((x) => x.allocation_status === 'open');

  const count = h('p', { class: 'list-count', 'aria-live': 'polite' });
  const tableSlot = h('div');
  const update = () => {
    const q = state.q.toLocaleLowerCase('de');
    const visible = all
      .filter((x) => state.status === 'all' || x.allocation_status === state.status)
      .filter((x) => !q || [x.description, tournaments.get(x.tournament_id)?.name, categories.get(x.category_id)?.name].join(' ').toLocaleLowerCase('de').includes(q));
    count.textContent = `${visible.length} von ${all.length} Ausgaben`;
    mount(tableSlot, visible.length
      ? dataTable({
        caption: 'Gemeinsame Kosten',
        columns: [{ label: 'Datum' }, { label: 'Beschreibung' }, { label: 'Kategorie', optional: true }, { label: 'Netto', num: true }, { label: 'Verteilung' }, { label: 'Aktion' }],
        rows: visible.map((x) => {
          const t = tournaments.get(x.tournament_id);
          const locked = x.allocation_status === 'allocated';
          return [
            formatDate(x.expense_date),
            twoLine(x.description, t ? undefined : 'Ohne Turnier'),
            categories.get(x.category_id)?.name ?? '–',
            formatCents(x.net_cents),
            locked ? badge(`verteilt · ${ALLOCATION_LABEL[x.allocation_method] ?? ''}`, 'ok') : badge('noch nicht verteilt', 'warn'),
            h('span', { class: 'row-actions' },
              button({ label: locked ? 'Anteile' : 'Verteilen', small: true, variant: locked ? 'quiet' : 'primary', href: `#/turniere/kosten/${x.id}/verteilen` }),
              ...(locked ? [] : [button({ label: 'Bearbeiten', small: true, variant: 'quiet', onClick: async () => { if (await openExpenseDialog({ expense: x })) rerender(); } }),
                button({ label: 'Löschen', small: true, variant: 'quiet', onClick: async () => { if (await confirmDeleteExpense(x)) rerender(); } })]),
              t ? link(t.name, `#/turniere/${t.id}`) : null),
          ];
        }),
      })
      : emptyState({ iconName: 'list', title: 'Keine Kosten gefunden.', text: 'Suchbegriff oder Filter ändern, oder Kosten erfassen.' }));
  };

  mount(main,
    pageHead({
      title: 'Gemeinsame Kosten', sub: 'Transport, Startgelder, Übernachtung und mehr', back: { label: 'Turniere', href: '#/turniere' },
      actions: [button({ label: 'Kosten erfassen', iconName: 'plus', variant: 'primary', onClick: async () => { if (await openExpenseDialog({})) rerender(); } })],
    }),
    kpiStrip([
      { label: 'Ausgaben', value: String(all.length), sub: 'insgesamt' },
      { label: 'Noch nicht verteilt', value: String(open.length), sub: open.length ? `${formatCents(open.reduce((s, x) => s + x.net_cents, 0))} netto` : 'alles verteilt', accent: open.length > 0 },
    ]),
    h('div', { class: 'card card--flush' },
      h('div', { class: 'toolbar', role: 'search' },
        searchField('kosten-suche', 'Kosten durchsuchen', 'Beschreibung, Turnier oder Kategorie', state.q, (v) => { state.q = v; update(); }),
        selectFilter('kosten-status', 'Verteilung', state.status, [['all', 'Alle'], ['open', 'Noch nicht verteilt'], ['allocated', 'Verteilt']], (v) => { state.status = v; update(); }),
        count),
      h('div', { class: 'card__inner' }, tableSlot)),
    h('p', { class: 'footnote', text: 'Abgerechnet werden nur die Anteile je Pferd, nie die Ausgabe selbst. Verteilte Ausgaben sind gesperrt; die Verteilung lässt sich aufheben, solange nichts abgerechnet ist. Alle Daten sind erfunden.' }),
  );
  update();
}
