/* =====================================================================
   pages/overview.js – Übersicht / Dashboard (Runde 1, vollständig in Runde 6)
   Alle Zahlen werden aus den gespeicherten Daten berechnet
   (domain/metrics.js, domain/reports.js, domain/payments.js).
   ===================================================================== */
import * as store from '../data/store.js';
import { h, mount } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { formatCents } from '../core/money.js';
import { todayISO, monthKeyOf, formatMonth, formatDate, formatShortDate, fromISODate } from '../core/dates.js';
import { countByStatus, entriesOfMonth, unbilled, latestEntries, upcomingTournaments, upcomingEvents, openExpenses } from '../domain/metrics.js';
import { customerName, TOURNAMENT_STATUS, EVENT_TYPE } from '../domain/labels.js';
import { receivables } from '../domain/payments.js';
import { revenueLines, revenueTrend, paymentsSummary } from '../domain/reports.js';

const LONG_DATE = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const TIME = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });

export async function render(main) {
  const today = todayISO();
  const month = monthKeyOf(today);
  const d = await store.snapshot(['organizations', 'horses', 'customers', 'service_entries', 'tournaments', 'tournament_participants', 'calendar_events', 'expenses', 'invoices', 'invoice_items', 'payments']);

  const byId = (rows) => new Map(rows.map((r) => [r.id, r]));
  const horses = byId(d.horses);
  const customers = byId(d.customers);

  const horseStatus = countByStatus(d.horses);
  const customerStatus = countByStatus(d.customers);
  const thisMonth = entriesOfMonth(d.service_entries, month);
  const open = unbilled(d.service_entries);
  const openExp = openExpenses(d.expenses);
  const claims = receivables(d.invoices, d.payments, today);
  const received = paymentsSummary(d.payments, d.invoices, month);
  const trend = revenueTrend(revenueLines({ invoices: d.invoices, items: d.invoice_items, entries: d.service_entries }), month, 6);
  const trendMax = Math.max(1, ...trend.map((x) => x.net_cents));

  mount(main,
    h('header', { class: 'page-head' },
      h('div', {},
        h('p', { class: 'eyebrow', text: LONG_DATE.format(fromISODate(today)) }),
        h('h1', { class: 'page-title', tabindex: '-1', text: 'Übersicht' }),
        h('p', { class: 'page-sub', text: d.organizations[0]?.name }),
      ),
    ),

    // Kennzahlen: bewusst kompakt in einer Zeile, keine großen Kacheln
    h('section', { class: 'kpis', 'aria-label': 'Kennzahlen' },
      kpi('Aktive Pferde', String(horseStatus.active ?? 0), `${horseStatus.inactive ?? 0} inaktiv · ${horseStatus.archived ?? 0} archiviert`),
      kpi('Aktive Kunden', String(customerStatus.active ?? 0), `${customerStatus.archived ?? 0} archiviert`),
      kpi(`Leistungen ${formatMonth(month)}`, formatCents(thisMonth.net_cents), `${thisMonth.count} Einträge · netto`),
      kpi('Noch nicht abgerechnet', formatCents(open.net_cents), open.count ? `${open.count} Leistungen seit ${formatDate(open.oldest)} · netto` : 'alles abgerechnet', open.count > 0),
      kpi('Offene Forderungen', formatCents(claims.open_cents), claims.count ? `${claims.count} Rechnung(en)${claims.overdue_count ? `, ${claims.overdue_count} überfällig` : ''} · brutto` : 'keine offenen Rechnungen', claims.overdue_count > 0),
      kpi(`Zahlungseingang ${formatMonth(month)}`, formatCents(received.received_cents), `${received.payment_count} Zahlung(en) · ${received.paid_invoices} Rechnung(en) bezahlt`),
    ),

    openExp.count
      ? h('p', { class: 'notice', role: 'note' }, icon('clock'),
        h('span', {}, `${openExp.count} Turnierausgabe${openExp.count > 1 ? 'n' : ''} über ${formatCents(openExp.net_cents)} noch nicht auf Pferde verteilt. Wird im Monatsabschluss gemeldet.`))
      : null,

    h('div', { class: 'grid-2' },
      card('Umsatzverlauf', 'trend',
        h('ul', { class: 'trend', 'aria-label': 'Umsatz netto der letzten sechs Monate' }, trend.map((x) => h('li', { class: 'trend__row' },
          h('span', { class: 'trend__label', text: formatMonth(x.key) }),
          h('meter', { class: 'trend__bar', min: 0, max: trendMax, value: Math.max(0, x.net_cents), 'aria-label': `${formatMonth(x.key)}: ${formatCents(x.net_cents)} netto` }),
          h('span', { class: 'trend__value', text: formatCents(x.net_cents) })))),
        'Netto, nach Rechnungsdatum, nur finalisierte Rechnungen (Stornos ziehen ab). Mehr unter „Auswertungen“.',
        h('p', { class: 'card__foot' }, h('a', { class: 'link', href: '#/auswertungen', text: 'Zu den Auswertungen' }))),

      card('Schnellaktionen', 'quick',
        h('div', { class: 'quick' }, [
          ['Leistung erfassen', '#/leistungen/neu', true], ['Mehrere Leistungen erfassen', '#/leistungen/mehrfach'], ['Monatsabschluss starten', '#/abrechnungen/monatsabschluss'],
          ['Termin ansehen oder anlegen', '#/kalender'], ['Neues Turnier', '#/turniere/neu'], ['Neues Pferd', '#/pferde/neu'], ['Neuer Kunde', '#/kunden/neu'],
        ].map(([label, href, primary]) => h('a', { class: `btn ${primary ? 'btn--primary' : 'btn--ghost'}`, href, text: label })))),

      card('Noch nicht abgerechnet je Rechnungsempfänger', 'unbilled',
        open.groups.length
          ? table(['Rechnungsempfänger', 'Pferde', 'Leistungen', 'Netto'], open.groups.map((g) => [
            customerName(customers.get(g.customer_id)), String(g.horseCount), String(g.count), formatCents(g.net_cents),
          ]), [false, true, true, true])
          : empty('Keine offenen Leistungen.'),
        'Rechnungsentwürfe erzeugst du unter „Abrechnungen“, am besten mit dem Monatsabschluss.',
        h('a', { class: 'link', href: '#/leistungen?status=unbilled&monat=all', text: 'Alle offenen Leistungen ansehen' })),

      card('Zuletzt erfasst', 'latest',
        table(['Datum', 'Pferd', 'Leistung', 'Netto'], latestEntries(d.service_entries, 7).map((e) => [
          formatShortDate(e.service_date), horses.get(e.horse_id)?.name ?? '–', e.description, formatCents(e.net_cents),
        ]), [false, false, false, true]),
        undefined,
        h('div', { class: 'row-actions' },
          h('a', { class: 'btn btn--ghost btn--small', href: '#/leistungen/neu', text: 'Leistung erfassen' }),
          h('a', { class: 'btn btn--quiet btn--small', href: '#/leistungen', text: 'Alle Leistungen' }))),

      card('Nächste Turniere', 'tournaments',
        listOrEmpty(upcomingTournaments(d.tournaments, today), (t) => {
          const count = d.tournament_participants.filter((p) => p.tournament_id === t.id).length;
          return h('li', { class: 'row-item' },
            h('span', { class: 'row-item__date', text: `${formatShortDate(t.start_date)}–${formatShortDate(t.end_date)}` }),
            h('span', { class: 'row-item__main' },
              h('strong', { text: t.name }),
              h('span', { class: 'muted', text: `${t.location} · ${count} Pferde` })),
            h('span', { class: 'badge', text: TOURNAMENT_STATUS[t.status] }));
        }, 'Keine Turniere geplant.')),

      card('Nächste Termine', 'events',
        listOrEmpty(upcomingEvents(d.calendar_events, today), (e) => h('li', { class: 'row-item' },
          h('span', { class: 'row-item__date', text: formatShortDate(e.starts_at.slice(0, 10)) }),
          h('span', { class: 'row-item__main' },
            h('strong', { text: e.title }),
            h('span', { class: 'muted', text: e.all_day ? 'ganztägig' : `${TIME.format(new Date(e.starts_at))} Uhr` })),
          h('span', { class: `badge badge--${e.type}`, text: EVENT_TYPE[e.type] })), 'Keine Termine.'), null, h('p', { class: 'card__foot' }, h('a', { class: 'link', href: '#/kalender', text: 'Zum Kalender' }))),
    ),

    h('p', { class: 'footnote', text: 'Alle Daten sind erfunden.' }),
  );
}

/* ---------- kleine Bausteine dieser Seite ---------- */

function kpi(label, value, sub, highlight = false) {
  return h('div', { class: `kpi${highlight ? ' kpi--accent' : ''}` },
    h('p', { class: 'kpi__label', text: label }),
    h('p', { class: 'kpi__value', text: value }),
    h('p', { class: 'kpi__sub', text: sub }));
}

function card(title, id, body, foot, extra) {
  const titleId = `card-${id}`;
  return h('section', { class: 'card', 'aria-labelledby': titleId },
    h('h2', { id: titleId, class: 'card__title', text: title }),
    body,
    foot ? h('p', { class: 'card__foot', text: foot }) : null,
    extra ?? null);
}

/** Einfache Tabelle; numeric[i] = rechtsbündig mit gleich breiten Ziffern */
function table(headers, rows, numeric) {
  return h('div', { class: 'table-wrap' },
    h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, headers.map((t, i) => h('th', { scope: 'col', class: numeric[i] ? 'num' : null, text: t })))),
      h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c, i) => h('td', { class: numeric[i] ? 'num' : null, text: c })))))));
}

function listOrEmpty(items, renderItem, emptyText) {
  return items.length ? h('ul', { class: 'rows' }, items.map(renderItem)) : empty(emptyText);
}

function empty(text) {
  return h('p', { class: 'muted', text });
}
