/* =====================================================================
   pages/billing/closing.js – Monatsabschluss-Assistent (Runde 4, Schritt 3)
   Fünf Schritte: 1 Monat · 2 Prüfen · 3 Empfänger · 4 Erzeugen · 5 Ergebnis.
   Der Assistent erzeugt nur Entwürfe (nichts wird finalisiert) und
   rechnet bei jedem Schritt frisch aus den gespeicherten Daten.
   ===================================================================== */
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, dataTable, badge, link, emptyState, kpiStrip } from '../../ui/components.js';
import { confirmDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { todayISO, monthKeyOf, addMonths, formatMonth } from '../../core/dates.js';
import { formatCents, sumLines } from '../../core/money.js';
import { customerName } from '../../domain/labels.js';
import { ISSUE_LABEL } from '../../domain/closing.js';
import { analyze, monthsWithOpenEntries, createDrafts } from '../../services/closing.js';

const STEPS = ['Monat', 'Prüfen', 'Empfänger', 'Erzeugen', 'Ergebnis'];
const BACK = { label: 'Abrechnungen', href: '#/abrechnungen' };
const state = { step: 1, month: null, excluded: new Set(), results: null };

export async function render(main, { query, rerender }) {
  if (query.neu) { Object.assign(state, { step: 1, month: null, excluded: new Set(), results: null }); location.replace('#/abrechnungen/monatsabschluss'); return; }

  const months = await monthsWithOpenEntries();
  if (!state.month) state.month = months[0] ?? addMonths(monthKeyOf(todayISO()), -1);
  const go = (step) => { state.step = step; rerender(); };

  const stepper = h('ol', { class: 'stepper', 'aria-label': 'Schritte des Monatsabschlusses' }, STEPS.map((label, i) =>
    h('li', { class: `stepper__item${i + 1 < state.step ? ' is-done' : ''}`, 'aria-current': i + 1 === state.step ? 'step' : null },
      h('span', { class: 'stepper__no', text: String(i + 1) }), h('span', { class: 'stepper__label', text: label }))));

  const head = pageHead({ title: 'Monatsabschluss', sub: `${formatMonth(state.month)} · Schritt ${state.step} von 5: ${STEPS[state.step - 1]}`, back: BACK });
  const body = h('div', { class: 'stack' });
  mount(main, head, stepper, body);

  const nav = (...buttons) => h('div', { class: 'form-actions' }, buttons);
  const back = (to) => button({ label: 'Zurück', variant: 'ghost', onClick: () => go(to) });

  /* ---------- 1 Monat ---------- */
  if (state.step === 1) {
    const info = await analyze(state.month);
    const total = sumLines(info.recipients.flatMap((r) => r.entries));
    const count = info.recipients.reduce((n, r) => n + r.entries.length, 0);
    const select = h('select', { id: 'closing-month', class: 'input', onchange: (e) => { state.month = e.target.value; state.excluded = new Set(); rerender(); } },
      [...new Set([...months, state.month])].sort().reverse().map((m) => h('option', { value: m, selected: m === state.month ? true : null, text: formatMonth(m) })));
    mount(body,
      card({ title: 'Welchen Monat möchtest du abrechnen?', id: 'monat', foot: 'Zur Auswahl stehen Monate mit offenen Leistungen. Leistungen, die schon in einem Entwurf oder einer Rechnung stehen, zählen nicht mit.' },
        h('div', { class: 'field' }, h('label', { class: 'field__label', for: 'closing-month', text: 'Monat' }), select)),
      kpiStrip([
        { label: 'Offene Leistungen', value: String(count), sub: formatMonth(state.month) },
        { label: 'Netto', value: formatCents(total.net_cents), sub: 'ohne Steuer' },
        { label: 'Empfänger', value: String(info.recipients.length), sub: 'bekommen eine Rechnung' },
      ]),
      nav(button({ label: 'Weiter: Prüfen', variant: 'primary', onClick: () => go(2) })));
    return;
  }

  const info = await analyze(state.month);
  const issueCount = info.general.length + info.recipients.reduce((n, r) => n + r.issues.length, 0);

  /* ---------- 2 Prüfen ---------- */
  if (state.step === 2) {
    const issueList = (items) => h('ul', { class: 'plain-list' }, items.map((i) => h('li', {}, badge(ISSUE_LABEL[i.kind], i.level === 'warn' ? 'warn' : 'muted'), ' ', i.text)));
    mount(body,
      issueCount
        ? h('p', { class: 'notice', role: 'note' }, h('span', { text: `${issueCount} Hinweis(e) gefunden. Sie sperren nichts: Du entscheidest, ob du trotzdem abrechnest oder erst etwas korrigierst.` }))
        : h('p', { class: 'notice', role: 'note' }, h('span', { text: 'Keine Unstimmigkeiten gefunden.' })),
      info.general.length ? card({ title: 'Allgemein', id: 'allgemein' }, issueList(info.general)) : null,
      ...info.recipients.filter((r) => r.issues.length).map((r) => card({ title: customerName(r.customer), id: `r-${r.customer.id}`, actions: [button({ label: 'Kunde öffnen', small: true, variant: 'quiet', href: `#/kunden/${r.customer.id}` })] }, issueList(r.issues))),
      nav(back(1), button({ label: 'Weiter: Empfänger', variant: 'primary', onClick: () => go(3) })));
    return;
  }

  /* ---------- 3 Empfänger ---------- */
  if (state.step === 3) {
    const chosen = () => info.recipients.filter((r) => !state.excluded.has(r.customer.id));
    const sumSlot = h('p', { class: 'muted', 'aria-live': 'polite' });
    const next = button({ label: 'Weiter: Erzeugen', variant: 'primary', onClick: () => go(4) });
    const refresh = () => {
      const c = chosen(); const t = sumLines(c.flatMap((r) => r.entries));
      sumSlot.textContent = c.length ? `${c.length} von ${info.recipients.length} Empfängern ausgewählt: ${formatCents(t.net_cents)} netto, ${formatCents(t.gross_cents)} brutto.` : 'Kein Empfänger ausgewählt.';
      next.disabled = !c.length;
    };
    const checks = info.recipients.map((r) => h('input', {
      type: 'checkbox', class: 'checkbox', checked: state.excluded.has(r.customer.id) ? null : true, 'aria-label': `${customerName(r.customer)} abrechnen`,
      onchange: (e) => { if (e.target.checked) state.excluded.delete(r.customer.id); else state.excluded.add(r.customer.id); refresh(); },
    }));
    const setAll = (on) => { checks.forEach((c, i) => { c.checked = on; if (on) state.excluded.delete(info.recipients[i].customer.id); else state.excluded.add(info.recipients[i].customer.id); }); refresh(); };

    mount(body,
      card({ title: 'Wer bekommt eine Rechnung?', id: 'empfaenger', actions: [button({ label: 'Alle', small: true, variant: 'quiet', onClick: () => setAll(true) }), button({ label: 'Keine', small: true, variant: 'quiet', onClick: () => setAll(false) })],
        foot: 'Je Empfänger entsteht ein Entwurf mit allen offenen Leistungen des Monats, nach Pferd gruppiert.' },
        info.recipients.length
          ? dataTable({
            caption: `Empfänger ${formatMonth(state.month)}`,
            columns: [{ label: 'Abrechnen' }, { label: 'Empfänger' }, { label: 'Pferde', num: true, optional: true }, { label: 'Leistungen', num: true, optional: true }, { label: 'Netto', num: true }, { label: 'Brutto', num: true, optional: true }, { label: 'Hinweise', num: true }],
            rows: info.recipients.map((r, i) => [checks[i], link(customerName(r.customer), `#/kunden/${r.customer.id}`), String(r.horseCount), String(r.entries.length), formatCents(r.sum.net_cents), formatCents(r.sum.gross_cents), r.issues.length ? badge(String(r.issues.length), 'warn') : '–']),
          })
          : emptyState({ iconName: 'invoice', title: 'In diesem Monat gibt es nichts abzurechnen.', text: 'Wähle in Schritt 1 einen anderen Monat.' })),
      sumSlot,
      nav(back(2), next));
    refresh();
    return;
  }

  /* ---------- 4 Erzeugen ---------- */
  if (state.step === 4) {
    const chosen = info.recipients.filter((r) => !state.excluded.has(r.customer.id));
    const t = sumLines(chosen.flatMap((r) => r.entries));
    const create = async (event) => {
      event.currentTarget.disabled = true;
      const ok = await confirmDialog({
        title: chosen.length === 1 ? '1 Entwurf erzeugen?' : `${chosen.length} Entwürfe erzeugen?`,
        message: `Für ${formatMonth(state.month)} entstehen Rechnungsentwürfe (zusammen ${formatCents(t.gross_cents)} brutto). Die Leistungen darin sind danach nicht mehr offen. Finalisiert wird noch nichts.`,
        details: chosen.map((r) => `${customerName(r.customer)}: ${formatCents(r.sum.gross_cents)} brutto`), confirmLabel: 'Entwürfe erzeugen',
      });
      if (!ok) { rerender(); return; }
      state.results = await createDrafts(state.month, chosen.map((r) => r.customer.id));
      toast('Die Entwürfe wurden erzeugt.');
      go(5);
    };
    mount(body,
      chosen.length ? kpiStrip([
        { label: 'Entwürfe', value: String(chosen.length), sub: formatMonth(state.month) },
        { label: 'Netto', value: formatCents(t.net_cents), sub: `${chosen.reduce((n, r) => n + r.entries.length, 0)} Leistungen` },
        { label: 'Brutto', value: formatCents(t.gross_cents), sub: 'zusammen', accent: true },
      ]) : emptyState({ iconName: 'invoice', title: 'Kein Empfänger ausgewählt.', text: 'Gehe zurück und wähle mindestens einen Empfänger.' }),
      issueCount ? h('p', { class: 'notice', role: 'note' }, h('span', { text: `Es gab ${issueCount} Hinweis(e) in Schritt 2. Du kannst trotzdem fortfahren; die Entwürfe lassen sich danach noch anpassen.` })) : null,
      nav(back(3), button({ label: 'Entwürfe erzeugen', variant: 'primary', onClick: create })));
    if (!chosen.length) body.querySelector('.btn--primary')?.setAttribute('disabled', '');
    return;
  }

  /* ---------- 5 Ergebnis ---------- */
  const results = state.results ?? [];
  const byId = new Map(info.recipients.map((r) => [r.customer.id, r.customer]));
  const okCount = results.filter((r) => r.ok).length;
  mount(body,
    results.length
      ? card({ title: `${okCount} von ${results.length} Entwürfen erzeugt`, id: 'ergebnis', foot: 'Öffne jeden Entwurf, um die Positionen zu prüfen und Texte zu ergänzen. Danach kannst du ihn finalisieren.' },
        h('ul', { class: 'plain-list' }, results.map((r) => h('li', {},
          r.ok ? [badge('Entwurf', 'open'), ' ', link(r.invoice.recipient_snapshot.name, `#/abrechnungen/${r.invoice.id}`), ` – ${formatCents(r.invoice.gross_total_cents)} brutto`]
            : [badge('Fehler', 'warn'), ` ${r.customer_id}: ${r.message}`]))))
      : emptyState({ iconName: 'invoice', title: 'Es wurde nichts erzeugt.', text: 'Starte den Monatsabschluss neu.' }),
    nav(button({ label: 'Zu den Abrechnungen', variant: 'primary', href: '#/abrechnungen' }), button({ label: 'Neuer Monatsabschluss', variant: 'ghost', href: '#/abrechnungen/monatsabschluss?neu=1' })));
}
