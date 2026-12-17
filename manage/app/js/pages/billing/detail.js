/* =====================================================================
   pages/billing/detail.js – Rechnungsentwurf ansehen und anpassen (Runde 4, Schritt 2)
   Positionen nach Pferd gruppiert; einzelne Positionen lassen sich aus dem
   Entwurf nehmen (die Leistung wird dann wieder offen); Einleitung und
   Schlusstext sind frei wählbar. Nur Entwürfe sind änderbar.
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, dataTable, badge, facts, kpiStrip, link } from '../../ui/components.js';
import { field, errorSummary, readValues, showErrors } from '../../ui/form.js';
import { confirmDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { formatCents, formatQuantity, formatTaxRate } from '../../core/money.js';
import { formatDate } from '../../core/dates.js';
import { COUNTRY } from '../../domain/labels.js';
import { UNIT_LABEL } from '../../domain/entries.js';
import { INVOICE_STATUS_LABEL } from '../../domain/invoices.js';
import { loadInvoice, removeDraftItem, saveDraftTexts, discardDraft } from '../../services/invoices.js';
import { renderMissing } from '../shared/missing.js';

const STATUS_VARIANT = { draft: 'open', finalized: 'ok', sent: 'ok', partially_paid: 'warn', paid: 'ok', cancelled: 'muted' };
const BACK = { label: 'Abrechnungen', href: '#/abrechnungen' };
const FORM_ID = 'invoice-texts';

export async function render(main, { id, rerender, navigate }) {
  const data = await loadInvoice(id);
  if (!data) return renderMissing(main, { what: 'Rechnung', back: BACK });
  const { invoice, items } = data;
  const isDraft = invoice.status === 'draft';
  const r = invoice.recipient_snapshot ?? {};

  const address = [r.contact, r.street, [r.postal_code, r.city].filter(Boolean).join(' '), COUNTRY[r.country] && r.country !== 'DE' ? COUNTRY[r.country] : null].filter(Boolean).join('\n');

  /* ---------- Aktionen ---------- */
  const remove = async (item) => {
    const ok = await confirmDialog({
      title: 'Position aus dem Entwurf nehmen?',
      message: `„${item.description}“ (${item.horse_name_snapshot}, ${formatDate(item.service_date)}) wird aus diesem Entwurf entfernt. Die Leistung ist danach wieder offen und kann später abgerechnet werden.`,
      confirmLabel: 'Entfernen', danger: true,
    });
    if (!ok) return;
    const res = await removeDraftItem(invoice.id, item.id);
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); return; }
    toast('Die Position wurde entfernt, die Leistung ist wieder offen.');
    rerender();
  };

  const discard = async () => {
    const ok = await confirmDialog({
      title: 'Entwurf verwerfen?',
      message: 'Der ganze Entwurf wird gelöscht. Alle Leistungen darin sind danach wieder offen.',
      confirmLabel: 'Verwerfen', danger: true,
    });
    if (!ok) return;
    const res = await discardDraft(invoice.id);
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); return; }
    toast(`Entwurf verworfen, ${res.releasedCount} Leistung(en) sind wieder offen.`);
    navigate('abrechnungen');
  };

  /* ---------- Positionen nach Pferd ---------- */
  const groups = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.horse_id === item.horse_id) last.items.push(item);
    else groups.push({ horse_id: item.horse_id, name: item.horse_name_snapshot, items: [item] });
  }
  const itemsView = groups.map((g) => {
    const net = g.items.reduce((s, i) => s + i.net_cents, 0);
    return h('div', { class: 'month-group' },
      h('h3', { class: 'month-group__title' }, h('span', { text: g.name }), h('span', { class: 'month-group__sum', text: `${formatCents(net)} netto` })),
      dataTable({
        caption: `Positionen ${g.name}`,
        columns: [{ label: 'Pos.', num: true, optional: true }, { label: 'Datum' }, { label: 'Leistung' }, { label: 'Menge', num: true, optional: true }, { label: 'Einzelpreis', num: true, optional: true }, { label: 'USt.', num: true, optional: true }, { label: 'Netto', num: true }, ...(isDraft ? [{ label: 'Aktion' }] : [])],
        rows: g.items.map((i) => [
          String(i.position), formatDate(i.service_date), i.description,
          `${formatQuantity(i.quantity_milli)} ${UNIT_LABEL[i.unit] ?? ''}`.trim(), formatCents(i.unit_price_cents), formatTaxRate(i.tax_rate_bp), formatCents(i.net_cents),
          ...(isDraft ? [button({ label: 'Entfernen', small: true, variant: 'quiet', onClick: () => remove(i) })] : []),
        ]),
      }));
  });

  /* ---------- Texte ---------- */
  const summary = errorSummary();
  const textForm = h('form', { id: FORM_ID, novalidate: true, class: 'stack' },
    summary,
    field(FORM_ID, { name: 'intro_text', label: 'Einleitung (optional)', type: 'textarea', rows: 3, maxlength: 1000, value: invoice.intro_text ?? '', hint: 'Steht über den Positionen, z. B. „Vielen Dank für Ihr Vertrauen.“', wide: true }),
    field(FORM_ID, { name: 'closing_text', label: 'Schlusstext (optional)', type: 'textarea', rows: 3, maxlength: 1000, value: invoice.closing_text ?? '', hint: 'Steht unter den Summen, z. B. ein Hinweis zur Zahlung.', wide: true }),
    h('div', { class: 'form-actions' }, button({ label: 'Texte speichern', variant: 'primary', type: 'submit' })));
  textForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const res = await saveDraftTexts(invoice.id, readValues(textForm));
    if (res.errors) { showErrors(textForm, res.errors, summary); return; }
    toast('Die Texte wurden gespeichert.');
  });
  const textsView = isDraft ? textForm : facts([['Einleitung', invoice.intro_text], ['Schlusstext', invoice.closing_text]]);

  mount(main,
    pageHead({
      title: isDraft ? 'Rechnungsentwurf' : `Rechnung ${invoice.invoice_number ?? ''}`.trim(),
      sub: r.name ?? '', back: BACK,
      badges: [badge(INVOICE_STATUS_LABEL[invoice.status] ?? invoice.status, STATUS_VARIANT[invoice.status] ?? 'muted')],
      actions: isDraft ? [button({ label: 'Entwurf verwerfen', variant: 'quiet', onClick: discard })] : [],
    }),
    isDraft ? h('p', { class: 'notice', role: 'note' }, h('span', { text: 'Das ist ein Entwurf: Er hat noch keine Rechnungsnummer und lässt sich ändern. Demo – keine echte Rechnung.' })) : null,
    kpiStrip([
      { label: 'Netto', value: formatCents(invoice.net_total_cents), sub: `${items.length} Position(en)` },
      { label: 'Steuer', value: formatCents(invoice.tax_total_cents), sub: 'je Position gerundet' },
      { label: 'Brutto', value: formatCents(invoice.gross_total_cents), sub: 'Rechnungssumme', accent: true },
    ]),
    h('div', { class: 'grid-2' },
      card({ title: 'Empfänger', id: 'empfaenger', foot: 'Name und Anschrift sind im Entwurf eingefroren. Spätere Änderungen am Kunden wirken nicht auf diesen Entwurf.' },
        facts([
          ['Name', r.name],
          ['Anschrift', address ? h('span', { class: 'pre-line', text: address }) : h('span', { class: 'text-warn', text: 'fehlt' })],
          ['Kunde', link('Zur Kundenseite', `#/kunden/${invoice.customer_id}`)],
        ])),
      card({ title: 'Angaben', id: 'angaben' },
        facts([
          ['Rechnungsnummer', invoice.invoice_number ?? 'wird beim Finalisieren vergeben'],
          ['Leistungszeitraum', `${formatDate(invoice.period_start)} – ${formatDate(invoice.period_end)}`],
          ['Rechnungsdatum', invoice.issue_date ? formatDate(invoice.issue_date) : 'beim Finalisieren'],
          ['Fällig am', invoice.due_date ? formatDate(invoice.due_date) : 'beim Finalisieren'],
        ]))),
    card({ title: 'Positionen', id: 'positionen', foot: 'Nach Pferd gruppiert. Eine entfernte Position bleibt als Leistung erhalten und ist wieder offen.' }, itemsView),
    card({ title: 'Texte', id: 'texte' }, textsView));
}
