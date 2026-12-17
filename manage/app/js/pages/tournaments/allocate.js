/* =====================================================================
   pages/tournaments/allocate.js – Kosten auf Pferde verteilen
   Ablauf: Art wählen (gleichmäßig · individuell · ein Pferd), Pferde wählen,
   bei „individuell“ Beträge eingeben. Die Vorschau rechnet live mit denselben
   Regeln wie das Speichern (domain/allocation.js); die Summe stimmt immer.
   Ist die Ausgabe verteilt, zeigt die Seite die Anteile (nur Ansicht) und
   erlaubt „Verteilung aufheben“, solange nichts abgerechnet ist.
   ===================================================================== */
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, dataTable, badge, facts, link, emptyState } from '../../ui/components.js';
import { field, fieldset, errorSummary, readValues, showErrors, clearErrors, toggleField } from '../../ui/form.js';
import { confirmDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { formatCents, formatTaxRate } from '../../core/money.js';
import { formatDate } from '../../core/dates.js';
import { customerName } from '../../domain/labels.js';
import { ALLOCATION_LABEL, canUndoAllocation } from '../../domain/allocation.js';
import { BILLING_STATUS_LABEL } from '../../domain/entries.js';
import { loadAllocationContext, plan, allocateExpense, undoAllocation } from '../../services/allocations.js';
import { renderMissing } from '../shared/missing.js';

const FORM_ID = 'allocation-form';

export async function render(main, { id, navigate, rerender }) {
  const ctx = await loadAllocationContext(id);
  const back = { label: 'Gemeinsame Kosten', href: '#/turniere/kosten' };
  if (!ctx) return renderMissing(main, { what: 'Ausgabe', back });
  const { expense, tournament } = ctx;
  document.title = `Verteilen: ${expense.description} – EquiBill Manage (Demo)`;
  const customers = new Map(ctx.customers.map((c) => [c.id, c]));
  const horseName = new Map(ctx.allHorses.map((x) => [x.id, x.name]));

  const summaryCard = card({ title: 'Ausgabe', id: 'ausgabe' },
    facts([
      ['Beschreibung', expense.description], ['Datum', formatDate(expense.expense_date)], ['Kategorie', ctx.category?.name ?? '–'],
      ['Turnier', tournament ? link(tournament.name, `#/turniere/${tournament.id}`) : 'Ohne Turnier'],
      ['Gesamtbetrag netto', h('strong', { text: formatCents(expense.net_cents) })], ['Steuersatz', formatTaxRate(expense.tax_rate_bp)],
    ]));
  const head = pageHead({ title: 'Kosten verteilen', sub: expense.description, back });

  /* ---------- schon verteilt: Anteile ansehen ---------- */
  if (expense.allocation_status === 'allocated') {
    const undo = canUndoAllocation(ctx.entries);
    const doUndo = async () => {
      const ok = await confirmDialog({ title: 'Verteilung aufheben?', message: 'Die Anteile und die daraus entstandenen offenen Leistungen werden entfernt. Danach kannst du die Ausgabe neu verteilen.', confirmLabel: 'Aufheben', danger: true });
      if (!ok) return;
      const res = await undoAllocation(id);
      if (res.errors) { await infoDialog({ title: 'Aufheben nicht möglich', message: Object.values(res.errors).join(' ') }); return; }
      toast('Die Verteilung wurde aufgehoben.');
      rerender();
    };
    const rows = ctx.allocations.map((a) => ({ a, e: ctx.entries.find((x) => x.expense_allocation_id === a.id) }))
      .sort((x, y) => horseName.get(x.a.horse_id).localeCompare(horseName.get(y.a.horse_id), 'de'));
    return mount(main, head, summaryCard,
      card({ title: `Verteilt · ${ALLOCATION_LABEL[expense.allocation_method] ?? ''}`, id: 'anteile',
        actions: [button({ label: 'Verteilung aufheben', small: true, variant: 'quiet', onClick: doUndo })],
        foot: undo.ok ? 'Solange kein Anteil in einem Rechnungsentwurf steht, lässt sich die Verteilung aufheben.' : undo.reason },
      dataTable({
        caption: 'Anteile je Pferd',
        columns: [{ label: 'Pferd' }, { label: 'Rechnungsempfänger', optional: true }, { label: 'Anteil netto', num: true }, { label: 'Brutto', num: true, optional: true }, { label: 'Leistung' }],
        rows: rows.map(({ a, e }) => [link(horseName.get(a.horse_id), `#/pferde/${a.horse_id}`), customerName(customers.get(a.customer_id) ?? {}), formatCents(a.net_cents), e ? formatCents(e.gross_cents) : '–',
          e ? badge(BILLING_STATUS_LABEL[e.billing_status] ?? e.billing_status, e.billing_status === 'unbilled' ? 'warn' : 'ok') : '–']),
      })));
  }

  /* ---------- noch offen: Verteilung festlegen ---------- */
  const summary = errorSummary();
  const previewSlot = h('div', { 'aria-live': 'polite' });
  const f = (spec) => field(FORM_ID, spec);
  const horseFields = ctx.horses.flatMap((x) => [
    f({ name: `horse_${x.id}`, label: x.name, type: 'checkbox', checked: true, wide: true }),
    f({ name: `amount_${x.id}`, label: `Betrag für ${x.name} (netto, Euro)`, inputmode: 'decimal' }),
  ]);
  const form = h('form', { id: FORM_ID, class: 'card form-card', novalidate: true },
    summary,
    fieldset('Art der Verteilung',
      f({ name: 'method', label: 'Verteilen', type: 'select', value: 'equal', wide: true, options: [
        { value: 'equal', label: 'Gleichmäßig auf die gewählten Pferde' }, { value: 'custom', label: 'Individuelle Beträge' }, { value: 'single', label: 'Auf ein Pferd' }],
      hint: 'Rest-Cent gehen an die ersten Pferde in alphabetischer Reihenfolge, die Summe stimmt immer genau.' })),
    fieldset(tournament ? 'Pferde des Turniers' : 'Pferde', ...(ctx.horses.length ? horseFields : [h('p', { class: 'muted field--full', text: tournament ? 'Diesem Turnier sind keine aktiven Pferde zugeordnet. Füge sie zuerst auf der Turnierseite hinzu.' : 'Es gibt keine aktiven Pferde.' })])),
    h('div', { class: 'form-actions' },
      h('button', { type: 'submit', class: 'btn btn--primary', text: 'Verteilen', disabled: ctx.horses.length ? null : true }),
      button({ label: 'Abbrechen', href: tournament ? `#/turniere/${tournament.id}` : '#/turniere/kosten' })));

  const input = () => {
    const v = readValues(form);
    return {
      method: v.method,
      horse_ids: ctx.horses.filter((x) => v[`horse_${x.id}`] === true).map((x) => x.id),
      amounts: Object.fromEntries(ctx.horses.map((x) => [x.id, v[`amount_${x.id}`]])),
    };
  };

  const refresh = () => {
    const inp = input();
    ctx.horses.forEach((x) => toggleField(form, `amount_${x.id}`, inp.method === 'custom' && inp.horse_ids.includes(x.id)));
    const result = plan(ctx, inp);
    if (result.errors) {
      const text = Object.values(result.errors).filter((m) => !/^Bitte einen (gültigen )?Betrag/.test(m)).join(' ');
      return mount(previewSlot, h('p', { class: 'muted', text: text || 'Gib die Beträge für alle gewählten Pferde ein, dann erscheint die Vorschau.' }));
    }
    const total = result.shares.reduce((s, x) => s + x.net_cents, 0);
    mount(previewSlot,
      dataTable({
        caption: 'Vorschau der Anteile',
        columns: [{ label: 'Pferd' }, { label: 'Rechnungsempfänger', optional: true }, { label: 'Anteil netto', num: true }, { label: 'Brutto', num: true, optional: true }],
        rows: [...result.shares.map((s) => [s.horse_name, customerName(customers.get(s.customer_id) ?? {}), formatCents(s.net_cents), formatCents(s.entry.gross_cents)]),
          [h('strong', { text: 'Summe' }), '', h('strong', { text: formatCents(total) }), formatCents(result.shares.reduce((s, x) => s + x.entry.gross_cents, 0))]],
      }),
      h('p', { class: 'muted', text: total === expense.net_cents ? `Die Anteile ergeben genau den Gesamtbetrag von ${formatCents(expense.net_cents)}.` : '' }));
  };
  form.addEventListener('input', () => { clearErrors(form, summary); refresh(); });
  form.addEventListener('change', refresh);

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // nichts wird gesendet
    const res = await allocateExpense(id, input());
    if (res.errors) { showErrors(form, res.errors, summary); return; }
    toast(`Die Kosten wurden auf ${res.count} Pferd(e) verteilt.`);
    navigate(tournament ? `turniere/${tournament.id}` : 'turniere/kosten');
  });

  mount(main, head, summaryCard, form, card({ title: 'Vorschau', id: 'vorschau', foot: 'Jeder Anteil wird zu einer offenen Leistung beim Rechnungsempfänger des Pferdes und erscheint im Monatsabschluss. Nur die Anteile werden abgerechnet, nie die Ausgabe selbst.' }, previewSlot));
  refresh();
}
