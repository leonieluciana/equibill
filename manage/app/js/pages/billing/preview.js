/* =====================================================================
   pages/billing/preview.js – Rechnungsvorschau zum Drucken (Runde 4, Schritt 6)
   Zeigt die Rechnung wie ein Blatt Papier. „Drucken / Als PDF speichern“
   öffnet den Druckdialog des Browsers (dort „Als PDF speichern“ wählen);
   die Gestaltung fürs Papier steht in css/app.css (@media print).
   Es wird kein PDF erzeugt und nichts verschickt. Demo – keine echte Rechnung.
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button } from '../../ui/components.js';
import { formatCents, formatQuantity, formatTaxRate } from '../../core/money.js';
import { formatDate } from '../../core/dates.js';
import { COUNTRY } from '../../domain/labels.js';
import { UNIT_LABEL } from '../../domain/entries.js';
import { groupItemsByHorse, taxBreakdown, sellerSnapshot } from '../../domain/invoices.js';
import { loadInvoice } from '../../services/invoices.js';
import { renderMissing } from '../shared/missing.js';

export async function render(main, { id }) {
  const data = await loadInvoice(id);
  if (!data) return renderMissing(main, { what: 'Rechnung', back: { label: 'Abrechnungen', href: '#/abrechnungen' } });
  const { invoice, items } = data;
  const isDraft = invoice.status === 'draft';
  const isCancellation = invoice.kind === 'cancellation';
  const settings = (await store.list('organization_settings'))[0] ?? {};
  const seller = invoice.seller_snapshot ?? sellerSnapshot(settings); // Entwurf: aktuelle Betriebsdaten (noch nicht eingefroren)
  const r = invoice.recipient_snapshot ?? {};

  const addressLines = (a) => [a.street, [a.postal_code, a.city].filter(Boolean).join(' '), a.country && a.country !== 'DE' ? COUNTRY[a.country] : null].filter(Boolean);
  const title = isDraft ? 'Rechnungsentwurf' : (isCancellation ? 'Stornorechnung' : 'Rechnung');

  const meta = [
    ['Rechnungsnummer', invoice.invoice_number ?? 'wird beim Finalisieren vergeben'],
    ['Rechnungsdatum', invoice.issue_date ? formatDate(invoice.issue_date) : '–'],
    ['Leistungszeitraum', `${formatDate(invoice.period_start)} – ${formatDate(invoice.period_end)}`],
    ['Fällig am', invoice.due_date ? formatDate(invoice.due_date) : '–'],
  ];

  const itemTables = groupItemsByHorse(items).map((g) => h('div', { class: 'paper__group' },
    h('h3', { class: 'paper__horse', text: g.name }),
    h('table', { class: 'paper__table' },
      h('thead', {}, h('tr', {}, ['Pos.', 'Datum', 'Leistung', 'Menge', 'Einzelpreis', 'USt.', 'Netto'].map((t, i) => h('th', { scope: 'col', class: i >= 3 ? 'num' : null, text: t })))),
      h('tbody', {}, g.items.map((i) => h('tr', {},
        h('td', { text: String(i.position) }), h('td', { text: formatDate(i.service_date) }), h('td', { text: i.description }),
        h('td', { class: 'num', text: `${formatQuantity(i.quantity_milli)} ${UNIT_LABEL[i.unit] ?? ''}`.trim() }),
        h('td', { class: 'num', text: formatCents(i.unit_price_cents) }), h('td', { class: 'num', text: formatTaxRate(i.tax_rate_bp) }),
        h('td', { class: 'num', text: formatCents(i.net_cents) })))))));

  const totals = h('table', { class: 'paper__totals' }, h('tbody', {},
    h('tr', {}, h('th', { scope: 'row', text: 'Summe netto' }), h('td', { class: 'num', text: formatCents(invoice.net_total_cents) })),
    ...taxBreakdown(items).map((t) => h('tr', {}, h('th', { scope: 'row', text: `Umsatzsteuer ${formatTaxRate(t.tax_rate_bp)}` }), h('td', { class: 'num', text: formatCents(t.tax_cents) }))),
    h('tr', { class: 'paper__grand' }, h('th', { scope: 'row', text: 'Rechnungsbetrag' }), h('td', { class: 'num', text: formatCents(invoice.gross_total_cents) }))));

  const paper = h('article', { class: 'paper', 'aria-label': `${title} ${invoice.invoice_number ?? ''}`.trim() },
    h('p', { class: 'paper__demo', text: isDraft ? 'ENTWURF · DEMO – keine echte Rechnung' : 'DEMO – keine echte Rechnung, erfundene Daten' }),
    h('header', { class: 'paper__head' },
      h('div', {}, h('p', { class: 'paper__sender-line', text: `${seller.legal_name} · ${seller.street} · ${seller.postal_code} ${seller.city}` }),
        h('p', { class: 'paper__recipient' }, h('strong', { text: r.name ?? '' }), r.contact ? h('br') : null, r.contact ?? null, ...addressLines(r).flatMap((l) => [h('br'), l]))),
      h('div', { class: 'paper__seller' }, h('strong', { text: seller.legal_name }), ...addressLines(seller).flatMap((l) => [h('br'), l]),
        seller.email ? [h('br'), seller.email] : null, seller.phone ? [h('br'), seller.phone] : null, seller.tax_number ? [h('br'), `Steuernr.: ${seller.tax_number}`] : null)),
    h('h2', { class: 'paper__title', text: title }),
    h('dl', { class: 'paper__meta' }, meta.map(([k, v]) => h('div', {}, h('dt', { text: k }), h('dd', { text: v })))),
    invoice.intro_text ? h('p', { class: 'paper__text', text: invoice.intro_text }) : null,
    ...itemTables, totals,
    invoice.closing_text ? h('p', { class: 'paper__text', text: invoice.closing_text }) : null,
    h('footer', { class: 'paper__foot' },
      seller.bank_iban ? h('p', {}, `Bankverbindung (Platzhalter): ${[seller.bank_account_holder, seller.bank_iban, seller.bank_bic].filter(Boolean).join(' · ')}`) : null,
      seller.small_business ? h('p', { text: 'Kleinunternehmerregelung: nur ein Merker, fachlich nicht geprüft.' }) : null,
      seller.invoice_footer_text ? h('p', { text: seller.invoice_footer_text }) : null,
      h('p', { text: 'Beispielrechnung eines fiktiven Betriebs. Pflichtangaben, GoBD und E-Rechnung sind nicht geprüft.' })));

  mount(main,
    h('div', { class: 'no-print stack' },
      pageHead({
        title: 'Rechnungsvorschau', sub: `${title} ${invoice.invoice_number ?? ''}`.trim(),
        back: { label: isDraft ? 'Zum Entwurf' : 'Zur Rechnung', href: `#/abrechnungen/${invoice.id}` },
        actions: [button({ label: 'Drucken / Als PDF speichern', variant: 'primary', onClick: () => window.print() })],
      }),
      h('p', { class: 'muted', text: 'Im Druckdialog deines Browsers kannst du „Als PDF speichern“ wählen. Es wird nichts verschickt.' })),
    paper);
}
