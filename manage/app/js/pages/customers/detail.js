/* =====================================================================
   pages/customers/detail.js – Kunden-Detailseite
   Stammdaten · Pferde (als Eigentümer/Rechnungsempfänger) · nicht
   abgerechnete Leistungen · Preisvereinbarungen · Abrechnungshistorie ·
   Notizen. Archivieren statt Löschen.
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, dataTable, statusBadge, badge, avatar, link, facts, kpiStrip, emptyState } from '../../ui/components.js';
import { confirmDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { formatCents, sumLines } from '../../core/money.js';
import { INVOICE_STATUS_LABEL } from '../../domain/invoices.js';
import { displayStatus, receivables, openAmount, isPayable } from '../../domain/payments.js';
import { UNIT_LABEL, BILLING_STATUS_LABEL } from '../../domain/entries.js';
import { todayISO, formatDate, isWithin } from '../../core/dates.js';
import { customerName, contactPerson, CUSTOMER_STATUS, HORSE_STATUS, RELATION_ROLE, COUNTRY } from '../../domain/labels.js';
import * as customers from '../../services/customers.js';
import { agreementsCard } from '../shared/agreements.js';
import { notesCard } from '../shared/notes.js';
import { renderMissing } from '../shared/missing.js';
import { documentsCard } from '../shared/documents.js';

export async function render(main, { id, rerender }) {
  const customer = await store.get('customers', id);
  if (!customer) return renderMissing(main, { what: 'Kunde', back: { label: 'Zur Kundenliste', href: '#/kunden' } });

  const today = todayISO();
  const d = await store.snapshot(['horses', 'horse_customer_relationships', 'service_entries', 'price_agreements', 'service_catalog', 'organization_settings', 'invoices', 'payments']);
  const name = customerName(customer);
  document.title = `${name} – Kunden – EquiBill Manage (Demo)`;
  const horses = new Map(d.horses.map((x) => [x.id, x]));
  const settings = d.organization_settings[0];
  const archived = customer.status === 'archived';

  // Pferde, mit denen der Kunde verbunden ist/war
  const rels = d.horse_customer_relationships.filter((r) => r.customer_id === id);
  const horseIds = [...new Set(rels.map((r) => r.horse_id))];
  const open = d.service_entries.filter((e) => e.customer_id === id && e.billing_status === 'unbilled');
  const openSum = sumLines(open);
  const myInvoices = d.invoices.filter((i) => i.customer_id === id && i.status !== 'draft').sort((a, b) => (b.issue_date ?? '').localeCompare(a.issue_date ?? '') || (b.invoice_number ?? '').localeCompare(a.invoice_number ?? ''));
  const claims = receivables(d.invoices, d.payments, today, id);
  const recentEntries = d.service_entries.filter((e) => e.customer_id === id)
    .sort((a, b) => b.service_date.localeCompare(a.service_date) || b.created_at.localeCompare(a.created_at)).slice(0, 8);
  const currentHorseCount = horseIds.filter((hid) => horses.get(hid)?.status !== 'archived'
    && rels.some((r) => r.horse_id === hid && isWithin(today, r.valid_from, r.valid_to))).length;
  const missing = customers.missingInvoiceData(customer);
  const terms = customer.payment_terms_days ?? settings?.default_payment_terms_days ?? 14;

  const horseRows = horseIds
    .map((hid) => horses.get(hid)).filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name, 'de'))
    .map((horse) => {
      const hr = rels.filter((r) => r.horse_id === horse.id);
      const current = hr.filter((r) => isWithin(today, r.valid_from, r.valid_to));
      const roles = (current.length ? current : hr).map((r) => RELATION_ROLE[r.role]);
      const since = hr.reduce((m, r) => (!m || r.valid_from < m ? r.valid_from : m), null);
      const ended = !current.length ? hr.reduce((m, r) => (r.valid_to && (!m || r.valid_to > m) ? r.valid_to : m), null) : null;
      const horseOpen = sumLines(open.filter((e) => e.horse_id === horse.id));
      return [
        link(horse.name, `#/pferde/${horse.id}`),
        [...new Set(roles)].join(' · '),
        ended ? `${formatDate(since)} – ${formatDate(ended)}` : `seit ${formatDate(since)}`,
        statusBadge(horse.status, HORSE_STATUS),
        horseOpen.net_cents ? formatCents(horseOpen.net_cents) : '–',
      ];
    });

  const actions = [
    button({ label: 'Bearbeiten', iconName: 'edit', href: `#/kunden/${id}/bearbeiten` }),
    archived ? null : button({ label: 'Pferd hinzufügen', iconName: 'plus', href: `#/pferde/neu?kunde=${encodeURIComponent(id)}` }),
    archived
      ? button({ label: 'Reaktivieren', iconName: 'restore', onClick: () => restore() })
      : button({ label: 'Archivieren', iconName: 'archive', variant: 'quiet', onClick: () => archive() }),
  ].filter(Boolean);

  async function archive() {
    const check = await customers.archiveCheck(id);
    if (check.blockedHorses.length) {
      await infoDialog({
        title: 'Archivieren noch nicht möglich',
        message: `${name} ist noch Eigentümer oder Rechnungsempfänger dieser Pferde. Bitte dort zuerst einen anderen Kunden eintragen oder das Pferd archivieren:`,
        details: check.blockedHorses,
      });
      return;
    }
    const ok = await confirmDialog({
      title: `${name} archivieren?`,
      message: 'Der Kunde erscheint nicht mehr in Auswahllisten. Alle Daten und die Historie bleiben erhalten; du kannst ihn jederzeit reaktivieren.',
      details: check.unbilledCount ? [`${check.unbilledCount} Leistungen über ${formatCents(check.unbilledNet)} (netto) sind noch nicht abgerechnet und bleiben abrechenbar.`] : [],
      confirmLabel: 'Archivieren',
    });
    if (!ok) return;
    await customers.archiveCustomer(id);
    toast(`${name} wurde archiviert.`);
    await rerender();
  }

  async function restore() {
    await customers.restoreCustomer(id);
    toast(`${name} ist wieder aktiv.`);
    await rerender();
  }

  const address = [customer.street, [customer.postal_code, customer.city].filter(Boolean).join(' '), customer.country !== 'DE' ? COUNTRY[customer.country] : ''].filter(Boolean).join('\n');

  const docsCard = await documentsCard({ kind: 'customer', id, name, onChange: rerender, cardId: 'dokumente' });

  mount(main,
    pageHead({
      title: name,
      sub: contactPerson(customer) ? `Ansprechperson: ${contactPerson(customer)}` : (customer.company_name ? '' : 'Privatperson'),
      back: { label: 'Kunden', href: '#/kunden' },
      lead: avatar(name, 'l'),
      badges: [statusBadge(customer.status, CUSTOMER_STATUS)],
      actions,
    }),
    archived ? h('p', { class: 'notice' }, 'Archiviert: erscheint nicht mehr in Auswahllisten. Historie und Daten bleiben erhalten.') : null,

    kpiStrip([
      { label: 'Nicht abgerechnet', value: formatCents(openSum.net_cents), sub: `${open.length} Leistungen · netto`, accent: open.length > 0 },
      { label: 'Pferde', value: String(currentHorseCount), sub: 'aktuell betreut' },
      { label: 'Zahlungsziel', value: `${terms} Tage`, sub: customer.payment_terms_days === null ? 'Standard aus den Einstellungen' : 'individuell' },
      { label: 'Offene Forderungen', value: formatCents(claims.open_cents), sub: claims.count ? `${claims.count} Rechnung(en)${claims.overdue_count ? `, ${claims.overdue_count} überfällig` : ''}` : 'keine offenen Rechnungen', accent: claims.overdue_count > 0 },
    ]),

    h('div', { class: 'grid-2' },
      card({ title: 'Stammdaten', id: 'stamm' },
        facts([
          customer.company_name ? ['Firma', customer.company_name] : null,
          ['Name', [customer.first_name, customer.last_name].filter(Boolean).join(' ')],
          ['Rechnungsanschrift', address ? h('span', { class: 'pre-line', text: address }) : null],
          ['E-Mail', customer.email ? link(customer.email, `mailto:${customer.email}`) : null],
          ['Telefon', customer.phone],
          ['Zahlungsziel', `${terms} Tage${customer.payment_terms_days === null ? ' (Standard)' : ''}`],
        ]),
        missing.length ? h('p', { class: 'notice notice--warn' }, `Für Rechnungen fehlt: ${missing.join(', ')}.`) : null),

      card({ title: 'Pferde', id: 'pferde', actions: archived ? [] : [button({ label: 'Pferd hinzufügen', iconName: 'plus', small: true, href: `#/pferde/neu?kunde=${encodeURIComponent(id)}` })] },
        horseRows.length
          ? dataTable({ caption: 'Pferde des Kunden', columns: [{ label: 'Pferd' }, { label: 'Rolle' }, { label: 'Zeitraum', optional: true }, { label: 'Status' }, { label: 'Nicht abgerechnet', num: true }], rows: horseRows })
          : emptyState({ iconName: 'horse', title: 'Noch keine Pferde zugeordnet.', text: 'Lege ein Pferd an und wähle diesen Kunden als Eigentümer oder Rechnungsempfänger.' })),
    ),

    card({ title: 'Leistungen für diesen Kunden', id: 'leistungen',
      actions: [button({ label: 'Alle ansehen', small: true, variant: 'quiet', href: `#/leistungen?kunde=${encodeURIComponent(id)}&monat=all` })],
      foot: 'Zeigt die zuletzt erfassten Leistungen, bei denen dieser Kunde Rechnungsempfänger ist.' },
      recentEntries.length
        ? dataTable({
          caption: 'Zuletzt erfasste Leistungen für diesen Kunden',
          columns: [{ label: 'Datum' }, { label: 'Pferd' }, { label: 'Leistung' }, { label: 'Netto', num: true }, { label: 'Status' }],
          rows: recentEntries.map((e) => [
            formatDate(e.service_date),
            horses.get(e.horse_id) ? link(horses.get(e.horse_id).name, `#/pferde/${e.horse_id}`) : '–',
            link(e.description, `#/leistungen/${e.id}/bearbeiten`),
            formatCents(e.net_cents),
            BILLING_STATUS_LABEL[e.billing_status] ?? e.billing_status,
          ]),
        })
        : emptyState({ iconName: 'list', title: 'Noch keine Leistungen.', text: 'Sobald für ein Pferd dieses Kunden eine Leistung erfasst wird, erscheint sie hier.' })),

    agreementsCard({
      title: 'Preisvereinbarungen des Kunden', id: 'preise',
      target: { customer_id: id }, targetName: name,
      intro: 'Gelten für alle Pferde, für die der Kunde Rechnungsempfänger ist. Eine Vereinbarung direkt am Pferd hat Vorrang.',
      list: d.price_agreements.filter((a) => a.customer_id === id),
      catalog: d.service_catalog, entries: d.service_entries, readOnly: archived, onChange: rerender,
    }),

    card({ title: 'Abrechnungshistorie und offene Forderungen', id: 'rechnungen' },
      myInvoices.length
        ? dataTable({
          caption: 'Rechnungen des Kunden',
          columns: [{ label: 'Nummer' }, { label: 'Datum', optional: true }, { label: 'Brutto', num: true }, { label: 'Noch offen', num: true, optional: true }, { label: 'Status' }],
          rows: myInvoices.map((i) => {
            const st = displayStatus(i, d.payments, today);
            return [link(`${i.kind === 'cancellation' ? 'Storno ' : ''}${i.invoice_number}`, `#/abrechnungen/${i.id}`), formatDate(i.issue_date), formatCents(i.gross_total_cents),
              isPayable(i) ? formatCents(openAmount(i, d.payments)) : '–', badge(INVOICE_STATUS_LABEL[st] ?? st, ['overdue', 'partially_paid'].includes(st) ? 'warn' : (st === 'cancelled' ? 'muted' : 'ok'))];
          }),
        })
        : emptyState({ iconName: 'invoice', title: 'Noch keine Rechnungen.', text: 'Sobald für diesen Kunden eine Rechnung finalisiert wird, erscheint sie hier. Entwürfe stehen unter „Abrechnungen“.' })),

    docsCard,
    notesCard({ id: `kunde-${id}`, notes: customer.notes, onSave: (notes) => customers.saveNotes(id, notes) }),
  );
}
