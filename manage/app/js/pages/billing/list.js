/* =====================================================================
   pages/billing/list.js – Abrechnungen (Runde 4, Schritt 1)
   Oben: Entwurf erzeugen (Empfänger + Zeitraum, mit Vorschau).
   Unten: vorhandene Entwürfe und Rechnungen.
   ===================================================================== */
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, dataTable, badge, link, twoLine, emptyState, kpiStrip } from '../../ui/components.js';
import { field } from '../../ui/form.js';
import { confirmDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { todayISO, monthKeyOf, dayInMonth, lastDayOfMonth, formatDate } from '../../core/dates.js';
import { formatCents, formatQuantity, sumLines } from '../../core/money.js';
import { customerName, customerSortKey } from '../../domain/labels.js';
import { UNIT_LABEL } from '../../domain/entries.js';
import { INVOICE_STATUS_LABEL, groupByHorse, missingAddress, validatePeriod } from '../../domain/invoices.js';
import { displayStatus, receivables, openAmount, isPayable } from '../../domain/payments.js';
import { loadBillingContext, previewDraft, createDraft, discardDraft } from '../../services/invoices.js';

const STATUS_VARIANT = { draft: 'open', finalized: 'ok', sent: 'ok', partially_paid: 'warn', paid: 'ok', cancelled: 'muted', overdue: 'warn' };
const month = monthKeyOf(todayISO());
const state = { customer: '', from: dayInMonth(month, 1), to: lastDayOfMonth(month) };

export async function render(main, { rerender }) {
  const d = await loadBillingContext();
  const customers = new Map(d.customers.map((c) => [c.id, c]));

  // Empfänger mit offenen Leistungen (jeder Zeitraum)
  const openByCustomer = new Map();
  for (const e of d.entries.filter((x) => x.billing_status === 'unbilled' && !x.invoice_id)) {
    openByCustomer.set(e.customer_id, [...(openByCustomer.get(e.customer_id) ?? []), e]);
  }
  const recipients = [...openByCustomer.keys()].map((id) => customers.get(id)).filter(Boolean)
    .sort((a, b) => customerSortKey(a).localeCompare(customerSortKey(b), 'de'));
  if (state.customer && !openByCustomer.has(state.customer)) state.customer = '';

  const previewSlot = h('div', { 'aria-live': 'polite' });
  const form = h('form', { id: 'draft-form', novalidate: true, class: 'form-grid' });
  const errorBox = h('p', { class: 'field__error', role: 'alert', hidden: true });

  const drawPreview = async () => {
    const errs = validatePeriod({ from: state.from, to: state.to });
    errorBox.hidden = true;
    if (!state.customer) { mount(previewSlot, h('p', { class: 'muted', text: 'Wähle einen Rechnungsempfänger, um die Leistungen zu sehen.' })); return; }
    if (Object.keys(errs).length) { mount(previewSlot, h('p', { class: 'field__error', text: Object.values(errs).join(' ') })); return; }
    const { customer, entries, horses } = await previewDraft({ customer_id: state.customer, from: state.from, to: state.to });
    if (!entries.length) { mount(previewSlot, h('p', { class: 'muted', text: 'Im gewählten Zeitraum gibt es keine offenen Leistungen für diesen Empfänger.' })); return; }
    const total = sumLines(entries);
    const missing = missingAddress(customer);
    mount(previewSlot,
      missing.length ? h('p', { class: 'notice notice--warn', text: `Auf der Rechnungsanschrift fehlt: ${missing.join(', ')}. Du kannst den Entwurf trotzdem erzeugen und die Anschrift später ergänzen.` }) : null,
      ...groupByHorse(entries, horses).map((g) => h('div', { class: 'month-group' },
        h('h3', { class: 'month-group__title' }, h('span', { text: g.horse_name }), h('span', { class: 'month-group__sum', text: `${formatCents(sumLines(g.lines).net_cents)} netto` })),
        dataTable({
          caption: `Leistungen ${g.horse_name}`,
          columns: [{ label: 'Datum' }, { label: 'Leistung' }, { label: 'Menge', num: true, optional: true }, { label: 'Netto', num: true }],
          rows: g.lines.map((e) => [formatDate(e.service_date), e.description, `${formatQuantity(e.quantity_milli)} ${UNIT_LABEL[e.unit] ?? ''}`.trim(), formatCents(e.net_cents)]),
        }))),
      h('div', { class: 'form-actions' },
        h('p', { class: 'muted', text: `${entries.length} Leistung(en): ${formatCents(total.net_cents)} netto, ${formatCents(total.tax_cents)} Steuer, ${formatCents(total.gross_cents)} brutto.` }),
        button({ label: 'Entwurf erzeugen', variant: 'primary', type: 'button', onClick: () => create(customer, entries.length, total) })));
  };

  async function create(customer, count, total) {
    const ok = await confirmDialog({
      title: 'Rechnungsentwurf erzeugen?',
      message: `${count} Leistung(en) von ${customerName(customer)} kommen in einen Entwurf (${formatCents(total.gross_cents)} brutto). Sie sind danach nicht mehr offen, bis du den Entwurf verwirfst.`,
      confirmLabel: 'Entwurf erzeugen',
    });
    if (!ok) return;
    const res = await createDraft({ customer_id: state.customer, from: state.from, to: state.to });
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); drawPreview(); return; }
    toast('Der Rechnungsentwurf wurde erzeugt.');
    rerender();
  }

  const onChange = (key) => (e) => { state[key] = e.target.value; drawPreview(); };
  const sel = field('draft-form', {
    name: 'customer', label: 'Rechnungsempfänger', type: 'select', value: state.customer, wide: true,
    options: [{ value: '', label: recipients.length ? 'Bitte wählen …' : 'Keine offenen Leistungen' },
      ...recipients.map((c) => ({ value: c.id, label: `${customerName(c)} – ${openByCustomer.get(c.id).length} offen, ${formatCents(sumLines(openByCustomer.get(c.id)).net_cents)} netto` }))],
  });
  const fromF = field('draft-form', { name: 'from', label: 'Leistungen von', type: 'date', value: state.from });
  const toF = field('draft-form', { name: 'to', label: 'bis', type: 'date', value: state.to });
  sel.querySelector('select').addEventListener('change', onChange('customer'));
  fromF.querySelector('input').addEventListener('change', onChange('from'));
  toF.querySelector('input').addEventListener('change', onChange('to'));
  form.addEventListener('submit', (e) => e.preventDefault());
  form.append(sel, fromF, toF);

  /* ---------- vorhandene Entwürfe und Rechnungen ---------- */
  const invoices = [...d.invoices].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const discard = async (inv) => {
    const ok = await confirmDialog({
      title: 'Entwurf verwerfen?',
      message: `Der Entwurf für ${inv.recipient_snapshot?.name ?? 'diesen Empfänger'} wird gelöscht. Die Leistungen darin sind danach wieder offen und können neu abgerechnet werden.`,
      confirmLabel: 'Verwerfen', danger: true,
    });
    if (!ok) return;
    const res = await discardDraft(inv.id);
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); return; }
    toast(`Entwurf verworfen, ${res.releasedCount} Leistung(en) sind wieder offen.`);
    rerender();
  };
  const itemCount = (id) => d.items.filter((i) => i.invoice_id === id).length;

  const drafts = invoices.length
    ? dataTable({
      caption: 'Rechnungen und Entwürfe',
      columns: [{ label: 'Empfänger' }, { label: 'Zeitraum', optional: true }, { label: 'Pos.', num: true, optional: true }, { label: 'Netto', num: true }, { label: 'Brutto', num: true, optional: true }, { label: 'Noch offen', num: true, optional: true }, { label: 'Status' }, { label: 'Aktion' }],
      rows: invoices.map((inv) => [
        twoLine(link(inv.recipient_snapshot?.name ?? '–', `#/abrechnungen/${inv.id}`), `${inv.kind === 'cancellation' ? 'Storno ' : ''}${inv.invoice_number ?? 'ohne Nummer (Entwurf)'}`),
        `${formatDate(inv.period_start)} – ${formatDate(inv.period_end)}`,
        String(itemCount(inv.id)),
        formatCents(inv.net_total_cents), formatCents(inv.gross_total_cents),
        isPayable(inv) ? formatCents(openAmount(inv, d.payments)) : '–',
        badge(INVOICE_STATUS_LABEL[displayStatus(inv, d.payments, todayISO())] ?? inv.status, STATUS_VARIANT[displayStatus(inv, d.payments, todayISO())] ?? 'muted'),
        inv.status === 'draft' ? button({ label: 'Verwerfen', small: true, variant: 'quiet', onClick: () => discard(inv) }) : null,
      ]),
    })
    : emptyState({ iconName: 'invoice', title: 'Noch keine Entwürfe oder Rechnungen.', text: 'Wähle oben einen Empfänger und einen Zeitraum und erzeuge den ersten Entwurf.' });

  const claims = receivables(d.invoices, d.payments, todayISO());
  const openAll = sumLines([...openByCustomer.values()].flat());
  const openCount = [...openByCustomer.values()].reduce((n, l) => n + l.length, 0);

  mount(main,
    pageHead({ title: 'Abrechnungen', sub: 'Rechnungsentwürfe aus offenen Leistungen', actions: [button({ label: 'Monatsabschluss starten', variant: 'primary', href: '#/abrechnungen/monatsabschluss?neu=1' })] }),
    kpiStrip([
      { label: 'Noch offen (netto)', value: formatCents(openAll.net_cents), sub: `${openCount} Leistungen ohne Rechnung`, accent: openCount > 0 },
      { label: 'Entwürfe', value: String(invoices.filter((i) => i.status === 'draft').length), sub: 'noch nicht finalisiert' },
      { label: 'Offene Forderungen', value: formatCents(claims.open_cents), sub: claims.count ? `${claims.count} Rechnung(en)${claims.overdue_count ? `, davon ${claims.overdue_count} überfällig` : ''}` : 'keine', accent: claims.overdue_count > 0 },
    ]),
    card({ title: 'Entwurf erzeugen', id: 'erzeugen', foot: 'Eine Rechnung fasst alle offenen Leistungen eines Rechnungsempfängers zusammen, nach Pferd gruppiert. Beträge und Anschrift werden im Entwurf eingefroren. Demo: keine echte Rechnung, keine Rechtsprüfung.' },
      form, errorBox, previewSlot),
    card({ title: 'Entwürfe und Rechnungen', id: 'liste', foot: 'Klicke einen Empfänger an, um den Entwurf zu sehen und anzupassen. Die Vorschau zum Drucken folgt in den nächsten Schritten von Runde 4. Alle Daten sind erfunden.' }, drafts));
  await drawPreview();
}
