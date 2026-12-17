/* =====================================================================
   pages/settings.js – Einstellungen (Runde 1)
   Umgesetzt: Betriebsprofil bearbeiten (settings-form.js), Leistungskatalog
   verwalten (catalog.js), Demodaten zurücksetzen.
   ===================================================================== */
import * as store from '../data/store.js';
import { h, mount } from '../ui/dom.js';
import { confirmDialog } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { formatCents, formatTaxRate } from '../core/money.js';
import { UNIT_LABEL } from '../domain/entries.js';

import { render as renderForm } from './settings-form.js';
import { render as renderCatalog } from './catalog.js';

export async function render(main, ctx) {
  if (ctx.segments?.[0] === 'betrieb') return renderForm(main, ctx);
  if (ctx.segments?.[0] === 'katalog') return renderCatalog(main, ctx);
  return renderOverview(main, ctx);
}

async function renderOverview(main, { rerender }) {
  const [settings] = await store.list('organization_settings');
  const categories = await store.list('service_categories');
  const catalog = await store.list('service_catalog');
  const stats = await store.stats();
  const catName = new Map(categories.map((c) => [c.id, c.name]));
  const order = new Map(categories.map((c) => [c.id, c.sort_order]));
  catalog.sort((a, b) => order.get(a.category_id) - order.get(b.category_id));

  mount(main,
    h('header', { class: 'page-head' },
      h('div', {},
        h('h1', { class: 'page-title', tabindex: '-1', text: 'Einstellungen' }),
        h('p', { class: 'page-sub', text: 'Betriebsprofil, Leistungskatalog und Demodaten' }),
      ),
    ),

    section('Betriebsprofil', 'profile', 'Änderungen gelten für neue Rechnungen. Finalisierte Rechnungen behalten ihre eingefrorenen Betriebsdaten.',
      h('p', {}, h('a', { class: 'btn btn--ghost', href: '#/einstellungen/betrieb', text: 'Betriebsprofil bearbeiten' })),
      h('dl', { class: 'facts' },
        fact('Firmenname', settings.legal_name),
        fact('Anschrift', `${settings.street}, ${settings.postal_code} ${settings.city}`),
        fact('Kontakt', [settings.email, settings.phone, settings.website].filter(Boolean).join(' · ')),
        fact('Steuernummer', settings.tax_number),
        fact('Bankverbindung', `${settings.bank_iban} (Demo-Platzhalter)`),
        fact('Standard-Steuersatz', formatTaxRate(settings.default_tax_rate_bp)),
        fact('Standard-Zahlungsziel', `${settings.default_payment_terms_days} Tage`),
        fact('Rechnungsfuß', settings.invoice_footer_text),
        fact('Nummernkreis', `${settings.invoice_number_prefix}-JJJJ-0001 · nächste Nummer ${settings.next_invoice_number}`),
      )),

    section('Leistungskatalog', 'catalog', 'Standardpreise sind Netto-Demopreise. Individuelle Preise je Pferd oder Kunde haben Vorrang.',
      h('p', {}, h('a', { class: 'btn btn--ghost', href: '#/einstellungen/katalog', text: 'Katalog verwalten' })),
      h('div', { class: 'table-wrap' },
        h('table', { class: 'table' },
          h('thead', {}, h('tr', {},
            h('th', { scope: 'col', text: 'Leistung' }), h('th', { scope: 'col', text: 'Kategorie' }),
            h('th', { scope: 'col', text: 'Einheit' }), h('th', { scope: 'col', class: 'num', text: 'Standardpreis netto' }),
            h('th', { scope: 'col', class: 'num', text: 'USt.' }))),
          h('tbody', {}, catalog.map((s) => h('tr', {},
            h('td', { text: s.name }), h('td', { text: catName.get(s.category_id) }),
            h('td', { text: UNIT_LABEL[s.unit] }),
            h('td', { class: 'num', text: s.default_price_cents === null ? 'wird erfasst' : formatCents(s.default_price_cents) }),
            h('td', { class: 'num', text: formatTaxRate(s.tax_rate_bp) }))))))),

    section('Demodaten', 'demo', null,
      h('p', { text: 'Alle Daten in EquiBill Manage sind erfunden. Sie liegen nur im Speicher dieses Browsers (localStorage) und werden nicht übertragen.' }),
      stats.persistent ? null : h('p', { class: 'error-box', text: 'Der Browser-Speicher ist gesperrt: Änderungen gehen beim Neuladen verloren.' }),
      h('dl', { class: 'facts facts--inline' },
        fact('Pferde', String(stats.counts.horses)),
        fact('Kunden', String(stats.counts.customers)),
        fact('Leistungen', String(stats.counts.service_entries)),
        fact('Turniere', String(stats.counts.tournaments)),
        fact('Protokolleinträge', String(stats.counts.audit_logs)),
        fact('Datenversion', String(stats.version)),
      ),
      h('button', {
        class: 'btn btn--danger', type: 'button',
        onclick: async () => {
          const ok = await confirmDialog({
            title: 'Demodaten zurücksetzen?',
            message: 'Alle Änderungen werden verworfen und der erfundene Beispielbetrieb wird neu erzeugt (bezogen auf das heutige Datum).',
            confirmLabel: 'Zurücksetzen', danger: true,
          });
          if (!ok) return;
          const saved = await store.resetDemoData();
          toast(saved ? 'Demodaten wurden zurückgesetzt.' : 'Zurückgesetzt, aber der Browser-Speicher ist gesperrt.');
          await rerender();
        },
      }, 'Demodaten zurücksetzen')),
  );
}

function section(title, id, note, ...body) {
  const titleId = `set-${id}`;
  return h('section', { class: 'card settings-section', 'aria-labelledby': titleId },
    h('h2', { id: titleId, class: 'card__title', text: title }),
    ...body,
    note ? h('p', { class: 'card__foot', text: note }) : null);
}

function fact(label, value) {
  return h('div', { class: 'facts__row' }, h('dt', { text: label }), h('dd', { text: value || '–' }));
}
