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
import { confirmDialog, infoDialog, formDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { formatCents, formatQuantity, formatTaxRate, centsToInput } from '../../core/money.js';
import { formatDate, todayISO } from '../../core/dates.js';
import { COUNTRY } from '../../domain/labels.js';
import { UNIT_LABEL } from '../../domain/entries.js';
import { INVOICE_STATUS_LABEL, cancelability } from '../../domain/invoices.js';
import { PAYMENT_METHOD_LABEL, isPayable, paidTotal, openAmount, displayStatus } from '../../domain/payments.js';
import { addPayment, removePayment } from '../../services/payments.js';
import { loadInvoice, removeDraftItem, saveDraftTexts, discardDraft, finalizeInvoice, refreshRecipient, cancelInvoice } from '../../services/invoices.js';
import { renderMissing } from '../shared/missing.js';

const STATUS_VARIANT = { draft: 'open', finalized: 'ok', sent: 'ok', partially_paid: 'warn', paid: 'ok', cancelled: 'muted', overdue: 'warn' };
const BACK = { label: 'Abrechnungen', href: '#/abrechnungen' };
const FORM_ID = 'invoice-texts';

export async function render(main, { id, rerender, navigate }) {
  const data = await loadInvoice(id);
  if (!data) return renderMissing(main, { what: 'Rechnung', back: BACK });
  const { invoice, items } = data;
  const isDraft = invoice.status === 'draft';
  const r = invoice.recipient_snapshot ?? {};
  const seller = invoice.seller_snapshot;
  const isCancellation = invoice.kind === 'cancellation';
  const payments = (await store.list('payments', (p) => p.invoice_id === invoice.id)).sort((a, b) => a.payment_date.localeCompare(b.payment_date));
  const shownStatus = displayStatus(invoice, payments, todayISO());
  const open = openAmount(invoice, payments);
  const related = isCancellation ? await store.get('invoices', invoice.cancels_invoice_id)
    : (invoice.status === 'cancelled' ? (await store.list('invoices', (i) => i.cancels_invoice_id === invoice.id))[0] ?? null : null);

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

  const finalize = () => formDialog({
    title: 'Rechnung finalisieren?',
    intro: 'Dabei wird die Rechnungsnummer vergeben und die Rechnung eingefroren: Positionen, Beträge, Empfänger und Betriebsdaten lassen sich danach nicht mehr ändern. Die Leistungen gelten als abgerechnet. Eine Korrektur ist danach nur über eine Stornorechnung möglich. Demo – keine echte Rechnung.',
    submitLabel: 'Finalisieren',
    fields: (formId) => [field(formId, { name: 'issue_date', label: 'Rechnungsdatum', type: 'date', value: todayISO(), required: true, hint: 'Die Fälligkeit ergibt sich aus dem Zahlungsziel des Kunden.' })],
    onSubmit: async (values) => finalizeInvoice(invoice.id, values),
  }).then((done) => { if (done) { toast('Die Rechnung wurde finalisiert.'); rerender(); } });

  const cancel = () => formDialog({
    title: 'Rechnung stornieren?',
    intro: `Zu ${invoice.invoice_number} entsteht eine Stornorechnung mit eigener Nummer und negativen Beträgen. Die Rechnung selbst bleibt unverändert und gilt danach als storniert. Ihre Leistungen sind wieder offen und können neu abgerechnet werden. Das lässt sich nicht rückgängig machen.`,
    submitLabel: 'Stornorechnung erstellen',
    fields: (formId) => [field(formId, { name: 'issue_date', label: 'Datum der Stornorechnung', type: 'date', value: todayISO(), required: true })],
    onSubmit: async (values) => cancelInvoice(invoice.id, values),
  }).then((done) => { if (done) { toast('Die Rechnung wurde storniert.'); rerender(); } });

  const pay = () => formDialog({
    title: 'Zahlung erfassen',
    intro: `Rechnung ${invoice.invoice_number}: offen sind ${formatCents(open)}. Demo – es wird nichts mit einer Bank abgeglichen.`,
    submitLabel: 'Zahlung buchen',
    fields: (formId) => [
      field(formId, { name: 'payment_date', label: 'Zahlungsdatum', type: 'date', value: todayISO(), required: true }),
      field(formId, { name: 'amount', label: 'Betrag in Euro', value: centsToInput(open), required: true, inputmode: 'decimal', hint: 'Teilzahlungen sind möglich.' }),
      field(formId, { name: 'method', label: 'Zahlungsart', type: 'select', value: 'transfer', options: Object.entries(PAYMENT_METHOD_LABEL).map(([value, label]) => ({ value, label })) }),
      field(formId, { name: 'note', label: 'Notiz (optional)', maxlength: 200, wide: true }),
    ],
    onSubmit: async (values) => addPayment(invoice.id, values),
  }).then((done) => { if (done) { toast('Die Zahlung wurde gebucht.'); rerender(); } });

  const unpay = async (payment) => {
    const ok = await confirmDialog({
      title: 'Zahlung zurücknehmen?',
      message: `Die Zahlung vom ${formatDate(payment.payment_date)} über ${formatCents(payment.amount_cents)} wird gelöscht. Der Zahlungsstatus der Rechnung wird neu berechnet. Nutze das nur, wenn sie falsch erfasst wurde.`,
      confirmLabel: 'Zurücknehmen', danger: true,
    });
    if (!ok) return;
    const res = await removePayment(payment.id);
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); return; }
    toast('Die Zahlung wurde zurückgenommen.');
    rerender();
  };

  const updateAddress = async () => {
    const res = await refreshRecipient(invoice.id);
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); return; }
    toast('Die Anschrift wurde aus den Kundendaten übernommen.');
    rerender();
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
      title: isDraft ? 'Rechnungsentwurf' : `${isCancellation ? 'Stornorechnung' : 'Rechnung'} ${invoice.invoice_number ?? ''}`.trim(),
      sub: r.name ?? '', back: BACK,
      badges: [badge(INVOICE_STATUS_LABEL[shownStatus] ?? shownStatus, STATUS_VARIANT[shownStatus] ?? 'muted')],
      actions: [button({ label: 'Vorschau / Drucken', variant: 'ghost', href: `#/abrechnungen/${invoice.id}/vorschau` }), ...(isDraft ? [button({ label: 'Entwurf verwerfen', variant: 'quiet', onClick: discard }), button({ label: 'Finalisieren', variant: 'primary', onClick: finalize })] : (cancelability(invoice).ok ? [button({ label: 'Stornieren', variant: 'danger', onClick: cancel })] : []))],
    }),
    isDraft
      ? h('p', { class: 'notice', role: 'note' }, h('span', { text: 'Das ist ein Entwurf: Er hat noch keine Rechnungsnummer und lässt sich ändern. Demo – keine echte Rechnung.' }))
      : h('p', { class: 'notice', role: 'note' },
        h('span', { text: isCancellation ? 'Das ist eine Stornorechnung (negative Beträge). ' : (invoice.status === 'cancelled' ? 'Diese Rechnung ist storniert und bleibt unverändert zur Nachvollziehbarkeit. ' : 'Diese Rechnung ist finalisiert und unveränderlich. ') }),
        related ? link(isCancellation ? `Zur Rechnung ${related.invoice_number}` : `Zur Stornorechnung ${related.invoice_number}`, `#/abrechnungen/${related.id}`) : null,
        (!isCancellation && invoice.status !== 'cancelled' && !cancelability(invoice).ok) ? h('span', { text: ` ${cancelability(invoice).reason}` }) : null,
        h('span', { text: ' Demo – keine echte Rechnung, keine geprüfte Rechtskonformität (Pflichtangaben, GoBD, E-Rechnung).' })),
    kpiStrip([
      { label: 'Netto', value: formatCents(invoice.net_total_cents), sub: `${items.length} Position(en)` },
      { label: 'Steuer', value: formatCents(invoice.tax_total_cents), sub: 'je Position gerundet' },
      { label: 'Brutto', value: formatCents(invoice.gross_total_cents), sub: 'Rechnungssumme', accent: true },
    ]),
    h('div', { class: 'grid-2' },
      card({ title: 'Empfänger', id: 'empfaenger', actions: isDraft ? [button({ label: 'Anschrift aktualisieren', small: true, variant: 'quiet', onClick: updateAddress })] : [], foot: isDraft ? 'Name und Anschrift sind im Entwurf eingefroren. Wurde der Kunde geändert, übernimmst du das mit „Anschrift aktualisieren“.' : 'Name und Anschrift sind auf der Rechnung eingefroren.' },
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
    seller ? card({ title: 'Aussteller', id: 'aussteller', foot: 'Betriebsdaten zum Zeitpunkt des Finalisierens (eingefroren). Bank- und Steuerangaben sind Platzhalter.' },
      facts([
        ['Name', seller.legal_name],
        ['Anschrift', h('span', { class: 'pre-line', text: [seller.street, `${seller.postal_code} ${seller.city}`].join('\n') })],
        ['Steuernummer', seller.tax_number],
        ['Bank', [seller.bank_account_holder, seller.bank_iban, seller.bank_bic].filter(Boolean).join(' · ')],
        ['Hinweis', seller.invoice_footer_text],
      ])) : null,
    isPayable(invoice) ? card({
      title: 'Zahlungen', id: 'zahlungen',
      actions: open > 0 ? [button({ label: 'Zahlung erfassen', small: true, variant: 'primary', iconName: 'plus', onClick: pay })] : [],
      foot: 'Der Status folgt aus den Zahlungen. „Überfällig“ wird aus dem Fälligkeitsdatum berechnet. Demo: kein Bankabgleich.',
    },
      facts([
        ['Rechnungsbetrag', formatCents(invoice.gross_total_cents)],
        ['Bezahlt', formatCents(paidTotal(payments, invoice.id))],
        ['Noch offen', h('strong', { text: formatCents(open) })],
        ['Fällig am', invoice.due_date ? formatDate(invoice.due_date) : '–'],
      ]),
      payments.length ? dataTable({
        caption: 'Gebuchte Zahlungen',
        columns: [{ label: 'Datum' }, { label: 'Art' }, { label: 'Notiz', optional: true }, { label: 'Betrag', num: true }, { label: 'Aktion' }],
        rows: payments.map((p) => [formatDate(p.payment_date), PAYMENT_METHOD_LABEL[p.method] ?? p.method, p.note || '–', formatCents(p.amount_cents), button({ label: 'Zurücknehmen', small: true, variant: 'quiet', onClick: () => unpay(p) })]),
      }) : h('p', { class: 'muted', text: 'Noch keine Zahlung gebucht.' })) : null,
    card({ title: 'Positionen', id: 'positionen', foot: 'Nach Pferd gruppiert. Eine entfernte Position bleibt als Leistung erhalten und ist wieder offen.' }, itemsView),
    card({ title: 'Texte', id: 'texte' }, textsView));
}
