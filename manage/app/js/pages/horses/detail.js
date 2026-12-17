/* =====================================================================
   pages/horses/detail.js – Pferde-Detailseite mit 8 Reitern
   Übersicht · Stammdaten · Leistungen & Kosten · Preise · Turniere ·
   Abrechnungen · Dokumente · Notizen
   Jeder Reiter hat eine eigene Adresse (#/pferde/<id>/preise).
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, dataTable, statusBadge, badge, avatar, link, facts, kpiStrip, emptyState, tabNav } from '../../ui/components.js';
import { confirmDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { formatCents, formatQuantity, formatTaxRate, sumLines } from '../../core/money.js';
import { todayISO, formatDate, formatMonth, monthKeyOf } from '../../core/dates.js';
import { customerName, HORSE_STATUS, HORSE_SEX, RELATION_ROLE, TOURNAMENT_STATUS } from '../../domain/labels.js';
import { resolvePrice, PRICE_SOURCE_LABEL } from '../../domain/pricing.js';
import { UNIT_LABEL, BILLING_STATUS_LABEL } from '../../domain/entries.js';
import { agreementState } from '../../domain/agreements.js';
import * as horses from '../../services/horses.js';
import { agreementsCard } from '../shared/agreements.js';
import { notesCard } from '../shared/notes.js';
import { renderMissing } from '../shared/missing.js';

const TABS = [
  ['', 'Übersicht'], ['stammdaten', 'Stammdaten'], ['leistungen', 'Leistungen & Kosten'], ['preise', 'Preise'],
  ['turniere', 'Turniere'], ['abrechnungen', 'Abrechnungen'], ['dokumente', 'Dokumente'], ['notizen', 'Notizen'],
];
const BILLING_VARIANT = { unbilled: 'open', drafted: 'warn', billed: 'ok', void: 'muted' };

export async function render(main, { id, tab, rerender }) {
  const horse = await store.get('horses', id);
  if (!horse) return renderMissing(main, { what: 'Pferd', back: { label: 'Zur Pferdeübersicht', href: '#/pferde' } });
  const tabInfo = TABS.find(([key]) => key === tab) ?? TABS[0];

  const today = todayISO();
  const d = await store.snapshot(['customers', 'horse_customer_relationships', 'service_entries', 'service_catalog', 'service_categories',
    'price_agreements', 'recurring_services', 'tournaments', 'tournament_participants', 'expenses']);
  const ctx = {
    horse, today, d, rerender,
    customers: new Map(d.customers.map((c) => [c.id, c])),
    catalog: new Map(d.service_catalog.map((s) => [s.id, s])),
    entries: d.service_entries.filter((e) => e.horse_id === id).sort((a, b) => b.service_date.localeCompare(a.service_date) || b.created_at.localeCompare(a.created_at)),
    relDate: horse.status === 'archived' && horse.care_end && horse.care_end < today ? horse.care_end : today,
  };
  ctx.rel = horses.currentRelations(d.horse_customer_relationships, id, ctx.relDate);
  ctx.owner = ctx.customers.get(ctx.rel.owner?.customer_id);
  ctx.billing = ctx.customers.get(ctx.rel.billing?.customer_id);
  document.title = `${horse.name}${tabInfo[0] ? ` – ${tabInfo[1]}` : ''} – EquiBill Manage (Demo)`;

  const archived = horse.status === 'archived';
  const actions = [
    button({ label: 'Bearbeiten', iconName: 'edit', href: `#/pferde/${id}/bearbeiten` }),
    archived
      ? button({ label: 'Reaktivieren', iconName: 'restore', onClick: () => restore(ctx) })
      : button({ label: 'Archivieren', iconName: 'archive', variant: 'quiet', onClick: () => archive(ctx) }),
  ];

  const SECTIONS = { '': overviewTab, stammdaten: masterTab, leistungen: entriesTab, preise: pricesTab, turniere: tournamentsTab, abrechnungen: billingTab, dokumente: documentsTab, notizen: notesTab };

  mount(main,
    pageHead({
      title: horse.name,
      sub: describe(horse),
      back: { label: 'Pferde', href: '#/pferde' },
      lead: avatar(horse.name, 'l'),
      badges: [statusBadge(horse.status, HORSE_STATUS)],
      actions,
    }),
    archived ? h('p', { class: 'notice' }, `Archiviert${horse.care_end ? ` (Betreuung bis ${formatDate(horse.care_end)})` : ''}: erscheint nicht mehr in Auswahllisten. Alle Leistungen und die Historie bleiben erhalten.`) : null,
    tabNav(`Bereiche zu ${horse.name}`, TABS.map(([key, label]) => ({ label, href: `#/pferde/${id}${key ? `/${key}` : ''}`, current: key === tabInfo[0] }))),
    h('div', { class: 'tab-panel' }, SECTIONS[tabInfo[0]](ctx)),
  );
}

/* ---------- Reiter ---------- */

function overviewTab({ horse, today, d, entries, owner, billing, catalog }) {
  const month = monthKeyOf(today);
  const thisMonth = entries.filter((e) => monthKeyOf(e.service_date) === month && e.billing_status !== 'void');
  const open = entries.filter((e) => e.billing_status === 'unbilled');
  const myTournaments = tournamentsOf(horse.id, d);
  const next = myTournaments.filter((t) => t.end_date >= today && t.status !== 'cancelled').sort((a, b) => a.start_date.localeCompare(b.start_date))[0];
  const agreementsNow = d.price_agreements.filter((a) => a.horse_id === horse.id && agreementState(a, today) === 'current');
  const recurring = d.recurring_services.filter((r) => r.horse_id === horse.id && r.status === 'active');

  return h('div', { class: 'stack' },
    kpiStrip([
      { label: `Leistungen ${formatMonth(month)}`, value: formatCents(sumLines(thisMonth).net_cents), sub: `${thisMonth.length} Einträge · netto` },
      { label: 'Nicht abgerechnet', value: formatCents(sumLines(open).net_cents), sub: `${open.length} Leistungen · netto`, accent: open.length > 0 },
      { label: 'Nächstes Turnier', value: next ? formatDate(next.start_date) : '–', sub: next ? next.name : 'keins geplant' },
      { label: 'Eigene Preise', value: String(agreementsNow.length), sub: agreementsNow.length === 1 ? 'Vereinbarung gilt' : 'Vereinbarungen gelten' },
    ]),
    h('div', { class: 'grid-2' },
      card({ title: 'Auf einen Blick', id: 'blick', focus: true },
        facts([
          ['Eigentümer', owner ? link(customerName(owner), `#/kunden/${owner.id}`) : h('span', { class: 'text-warn', text: 'fehlt' })],
          ['Rechnungsempfänger', billing ? link(customerName(billing), `#/kunden/${billing.id}`) : h('span', { class: 'text-warn', text: 'fehlt' })],
          ['Standort', horse.location],
          ['Betreuung', horse.care_end ? `${formatDate(horse.care_start)} – ${formatDate(horse.care_end)}` : `seit ${formatDate(horse.care_start)}`],
          ['Wiederkehrend', h('div', {},
            recurring.length ? h('ul', { class: 'plain-list' }, recurring.map((r) => h('li', { text: recurringText(r, horse, billing, d, catalog, today) }))) : h('span', { text: 'keine' }),
            link('Wiederkehrende Leistungen verwalten', '#/leistungen/wiederkehrend'))],
        ])),
      card({ title: 'Zuletzt erfasst', id: 'zuletzt', actions: [
        ...(horse.status === 'archived' ? [] : [button({ label: 'Leistung erfassen', small: true, iconName: 'plus', href: `#/leistungen/neu?pferd=${encodeURIComponent(horse.id)}` })]),
        button({ label: 'Alle Leistungen', small: true, variant: 'quiet', href: `#/pferde/${horse.id}/leistungen` })] },
        entries.length
          ? dataTable({ caption: 'Zuletzt erfasste Leistungen', columns: [{ label: 'Datum' }, { label: 'Leistung' }, { label: 'Netto', num: true }], rows: entries.slice(0, 6).map((e) => [formatDate(e.service_date), entryLink(e), formatCents(e.net_cents)]) })
          : emptyState({ title: 'Noch keine Leistungen erfasst.', text: 'Mit „Leistung erfassen“ legst du die erste Leistung für dieses Pferd an.' })),
    ),
  );
}

function masterTab({ horse, d, customers }) {
  const rels = d.horse_customer_relationships.filter((r) => r.horse_id === horse.id)
    .sort((a, b) => a.role.localeCompare(b.role) || b.valid_from.localeCompare(a.valid_from));
  return h('div', { class: 'grid-2' },
    card({ title: 'Stammdaten', id: 'stamm', focus: true, actions: [button({ label: 'Bearbeiten', iconName: 'edit', small: true, href: `#/pferde/${horse.id}/bearbeiten` })] },
      facts([
        ['Name', horse.name],
        ['Geburtsjahr', horse.birth_year ? `${horse.birth_year} (${new Date().getFullYear() - horse.birth_year} Jahre)` : null],
        ['Geschlecht', HORSE_SEX[horse.sex]],
        ['Rasse / Zuchtverband', horse.breed],
        ['Standort', horse.location],
        ['Betreuungsbeginn', formatDate(horse.care_start)],
        ['Betreuungsende', horse.care_end ? formatDate(horse.care_end) : 'offen'],
        ['Status', statusBadge(horse.status, HORSE_STATUS)],
        ['Profilbild', 'folgt mit der Dokumentenverwaltung (Runde 6)'],
      ])),
    card({ title: 'Eigentümer und Rechnungsempfänger', id: 'verlauf', foot: 'Ein Wechsel beendet die bisherige Zuordnung am Vortag. So bleibt nachvollziehbar, wer wann zuständig war.' },
      dataTable({
        caption: 'Verlauf der Zuordnungen',
        columns: [{ label: 'Rolle' }, { label: 'Kunde' }, { label: 'Von' }, { label: 'Bis' }],
        rows: rels.map((r) => {
          const c = customers.get(r.customer_id);
          return [RELATION_ROLE[r.role], c ? link(customerName(c), `#/kunden/${c.id}`) : '–', formatDate(r.valid_from), r.valid_to ? formatDate(r.valid_to) : 'offen'];
        }),
      })),
  );
}

/** Beschreibung einer Leistung als Link zum Bearbeiten (nur offene lassen sich ändern, die Seite erklärt es sonst) */
const entryLink = (e) => link(e.description, `#/leistungen/${e.id}/bearbeiten`);

function entriesTab({ horse, entries }) {
  const actions = [
    ...(horse.status === 'archived' ? [] : [button({ label: 'Leistung erfassen', small: true, iconName: 'plus', variant: 'primary', href: `#/leistungen/neu?pferd=${encodeURIComponent(horse.id)}` })]),
    button({ label: 'In der Gesamtliste', small: true, variant: 'quiet', href: `#/leistungen?pferd=${encodeURIComponent(horse.id)}&monat=all` }),
  ];
  if (!entries.length) {
    return card({ title: 'Leistungen und Kosten', id: 'leistungen', focus: true, actions },
      emptyState({ title: 'Noch keine Leistungen erfasst.', text: 'Mit „Leistung erfassen“ legst du die erste Leistung für dieses Pferd an.' }));
  }
  const months = [...new Set(entries.map((e) => monthKeyOf(e.service_date)))];
  return card({ title: 'Leistungen und Kosten', id: 'leistungen', focus: true, actions, foot: 'Preise sind beim Erfassen eingefroren: Spätere Preisänderungen verändern diese Beträge nicht. Klicke auf eine Leistung, um sie zu bearbeiten oder zu löschen (nur solange sie offen ist).' },
    months.map((m) => {
      const list = entries.filter((e) => monthKeyOf(e.service_date) === m);
      const sum = sumLines(list.filter((e) => e.billing_status !== 'void'));
      return h('div', { class: 'month-group' },
        h('h3', { class: 'month-group__title' }, h('span', { text: formatMonth(m) }), h('span', { class: 'month-group__sum', text: `${formatCents(sum.net_cents)} netto · ${formatCents(sum.gross_cents)} brutto` })),
        dataTable({
          caption: `Leistungen ${formatMonth(m)} für ${horse.name}`,
          columns: [{ label: 'Datum' }, { label: 'Leistung' }, { label: 'Menge', num: true, optional: true }, { label: 'Einzelpreis', num: true, optional: true }, { label: 'Netto', num: true }, { label: 'Preisquelle', optional: true }, { label: 'Status' }],
          rows: list.map((e) => [
            formatDate(e.service_date), entryLink(e), `${formatQuantity(e.quantity_milli)} ${UNIT_LABEL[e.unit] ?? ''}`,
            formatCents(e.unit_price_cents), formatCents(e.net_cents), PRICE_SOURCE_LABEL[e.price_source] ?? '–',
            badge(BILLING_STATUS_LABEL[e.billing_status], BILLING_VARIANT[e.billing_status]),
          ]),
        }));
    }));
}

function pricesTab({ horse, today, d, billing, rerender }) {
  const active = d.service_catalog.filter((s) => s.status === 'active');
  const cats = new Map(d.service_categories.map((c) => [c.id, c]));
  active.sort((a, b) => (cats.get(a.category_id)?.sort_order ?? 0) - (cats.get(b.category_id)?.sort_order ?? 0));
  const effective = active.map((s) => {
    const p = resolvePrice({ agreements: d.price_agreements, service: s, horseId: horse.id, customerId: billing?.id ?? null, date: today });
    return { s, p };
  });
  const viaCustomer = billing ? d.price_agreements.filter((a) => a.customer_id === billing.id) : [];

  return h('div', { class: 'stack' },
    card({ title: `Gültige Preise heute (${formatDate(today)})`, id: 'preise-heute', focus: true, foot: 'Reihenfolge der Preisfindung: 1. Vereinbarung für das Pferd · 2. Vereinbarung für den Rechnungsempfänger · 3. Standardpreis. Alle Preise netto.' },
      dataTable({
        caption: 'Gültige Preise',
        columns: [{ label: 'Leistung' }, { label: 'Einheit', optional: true }, { label: 'Preis netto', num: true }, { label: 'USt.', num: true, optional: true }, { label: 'Quelle' }],
        rows: effective.map(({ s, p }) => [
          s.name, UNIT_LABEL[s.unit], p.price_cents === null ? 'wird erfasst' : formatCents(p.price_cents), formatTaxRate(s.tax_rate_bp),
          p.price_source === 'catalog' || p.price_source === 'manual' ? h('span', { class: 'muted', text: p.price_source === 'manual' ? 'beim Erfassen' : 'Standardpreis' }) : badge(PRICE_SOURCE_LABEL[p.price_source], 'accent'),
        ]),
      })),
    agreementsCard({
      title: `Vereinbarungen für ${horse.name}`, id: 'vereinbarungen',
      target: { horse_id: horse.id }, targetName: horse.name,
      intro: 'Haben Vorrang vor Kunden- und Standardpreisen. Preisänderung: neue Vereinbarung mit neuem Startdatum anlegen – die bisherige endet automatisch am Vortag.',
      list: d.price_agreements.filter((a) => a.horse_id === horse.id),
      catalog: d.service_catalog, entries: d.service_entries, readOnly: horse.status === 'archived', onChange: rerender,
    }),
    billing ? agreementsCard({
      title: `Vereinbarungen über ${customerName(billing)}`, id: 'ueber-kunde',
      target: { customer_id: billing.id }, targetName: customerName(billing), readOnly: true,
      intro: 'Gelten, weil dieser Kunde Rechnungsempfänger ist. Ändern auf der Kundenseite.',
      list: viaCustomer, catalog: d.service_catalog, entries: d.service_entries, onChange: rerender,
    }) : null,
  );
}

function tournamentsTab({ horse, d, entries }) {
  const list = tournamentsOf(horse.id, d).sort((a, b) => b.start_date.localeCompare(a.start_date));
  return card({ title: 'Turnierhistorie', id: 'turniere', focus: true, foot: 'Kosten = diesem Pferd zugeordnete Leistungen und Kostenanteile (netto). Turniere und Teilnehmende verwaltest du unter „Turniere“.' },
    list.length
      ? dataTable({
        caption: `Turniere mit ${horse.name}`,
        columns: [{ label: 'Datum' }, { label: 'Turnier' }, { label: 'Ort', optional: true }, { label: 'Status' }, { label: 'Kosten', num: true }],
        rows: list.map((t) => {
          const cost = sumLines(entries.filter((e) => e.tournament_id === t.id && e.billing_status !== 'void'));
          const unallocated = d.expenses.some((x) => x.tournament_id === t.id && x.allocation_status === 'open');
          return [
            `${formatDate(t.start_date)} – ${formatDate(t.end_date)}`,
            h('span', {}, link(t.name, `#/turniere/${t.id}`), unallocated ? h('span', { class: 'cell-2__sub', text: 'Kosten noch nicht vollständig verteilt' }) : null),
            t.location, badge(TOURNAMENT_STATUS[t.status], t.status === 'completed' ? 'muted' : 'ok'),
            cost.net_cents ? formatCents(cost.net_cents) : '–',
          ];
        }),
      })
      : emptyState({ iconName: 'trophy', title: 'Noch keine Turniere.', text: 'Dieses Pferd ist bei keinem Turnier eingetragen. Die Zuordnung erfolgt auf der Turnierseite.', action: button({ label: 'Zu den Turnieren', href: '#/turniere' }) }));
}

function billingTab({ entries }) {
  const byStatus = ['unbilled', 'drafted', 'billed', 'void'].map((s) => {
    const list = entries.filter((e) => e.billing_status === s);
    return [BILLING_STATUS_LABEL[s], list.length ? `${list.length} Leistungen · ${formatCents(sumLines(list).net_cents)} netto` : '–'];
  });
  return h('div', { class: 'grid-2' },
    card({ title: 'Abrechnungsstand der Leistungen', id: 'abr-stand', focus: true }, facts(byStatus)),
    card({ title: 'Rechnungen', id: 'abr-rechnungen' },
      emptyState({ iconName: 'invoice', title: 'Noch keine Rechnungen.', text: 'Rechnungen mit Positionen für dieses Pferd erscheinen hier, sobald der Monatsabschluss umgesetzt ist (Runde 4).' })));
}

function documentsTab() {
  return card({ title: 'Dokumente', id: 'dokumente', focus: true },
    emptyState({ iconName: 'folder', title: 'Dokumente folgen in Runde 6.', text: 'Geplant: Belege, Verträge, Equidenpass-Kopien und Fotos diesem Pferd zuordnen; später Foto-/Belegimport mit Texterkennung.' }));
}

function notesTab({ horse }) {
  return notesCard({ id: `pferd-${horse.id}`, notes: horse.notes, focus: true, onSave: (notes) => horses.saveNotes(horse.id, notes) });
}

/* ---------- Hilfen ---------- */

function describe(horse) {
  return [horse.breed, HORSE_SEX[horse.sex], horse.birth_year ? `geb. ${horse.birth_year}` : null, horse.location].filter(Boolean).join(' · ');
}

function tournamentsOf(horseId, d) {
  const ids = new Set(d.tournament_participants.filter((p) => p.horse_id === horseId).map((p) => p.tournament_id));
  return d.tournaments.filter((t) => ids.has(t.id));
}

/** „Vollberitt monatlich am 1. · 690,00 € (Vereinbarung Pferd)“ */
function recurringText(r, horse, billing, d, catalog, today) {
  const s = catalog.get(r.service_id);
  if (!s) return '–';
  const p = resolvePrice({ agreements: d.price_agreements, service: s, horseId: horse.id, customerId: r.customer_id ?? billing?.id ?? null, date: today });
  const price = p.price_cents === null ? 'Preis fehlt' : `${formatCents(p.price_cents)} (${PRICE_SOURCE_LABEL[p.price_source]})`;
  return `${s.name} monatlich am ${r.day_of_month}. · ${price}`;
}

/* ---------- Archivieren / Reaktivieren ---------- */

async function archive({ horse, rerender }) {
  const check = await horses.archiveCheck(horse.id);
  const details = [
    check.recurringCount ? `${check.recurringCount} wiederkehrende Leistung(en) enden heute.` : null,
    check.unbilledCount ? `${check.unbilledCount} Leistungen über ${formatCents(check.unbilledNet)} (netto) sind noch nicht abgerechnet und bleiben abrechenbar.` : null,
    horse.care_end ? null : 'Als Betreuungsende wird das heutige Datum eingetragen.',
  ].filter(Boolean);
  const ok = await confirmDialog({
    title: `${horse.name} archivieren?`,
    message: 'Das Pferd erscheint nicht mehr in Auswahllisten. Nichts wird gelöscht: Leistungen, Preise, Turniere und Abrechnungen bleiben erhalten.',
    details, confirmLabel: 'Archivieren',
  });
  if (!ok) return;
  await horses.archiveHorse(horse.id);
  toast(`${horse.name} wurde archiviert.`);
  await rerender();
}

async function restore({ horse, rerender }) {
  const ok = await confirmDialog({
    title: `${horse.name} reaktivieren?`,
    message: 'Das Pferd wird wieder als aktiv geführt, das Betreuungsende wird entfernt. Wiederkehrende Leistungen bitte bei Bedarf neu anlegen (unter Leistungen & Kosten, Wiederkehrende).',
    confirmLabel: 'Reaktivieren',
  });
  if (!ok) return;
  await horses.restoreHorse(horse.id);
  toast(`${horse.name} ist wieder aktiv.`);
  await rerender();
}
