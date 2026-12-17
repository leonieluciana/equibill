/* =====================================================================
   pages/services/recurring.js – wiederkehrende Leistungen (Runde 3, Schritt 5)
   Oben die Vorlagen (z. B. „Vollberitt monatlich“), unten das Erzeugen
   für einen Monat mit Vorschau. Je Vorlage und Monat entsteht höchstens
   eine Leistung; der Preis wird beim Erzeugen neu gefunden und eingefroren.
   ===================================================================== */
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, dataTable, badge, link, twoLine, emptyState, selectFilter } from '../../ui/components.js';
import { field } from '../../ui/form.js';
import { confirmDialog, formDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { todayISO, monthKeyOf, addMonths, formatMonth, formatDate } from '../../core/dates.js';
import { formatCents, formatQuantity, sumLines } from '../../core/money.js';
import { UNIT_LABEL } from '../../domain/entries.js';
import { RECURRING_STATUS_LABEL } from '../../domain/recurring.js';
import { PRICE_SOURCE_LABEL } from '../../domain/pricing.js';
import { loadRecurringContext, previewMonth, createRecurring, setRecurringStatus, generateMonth } from '../../services/recurring.js';

const STATUS_VARIANT = { active: 'ok', paused: 'warn', ended: 'muted' };
const state = { month: null };

export async function render(main, { rerender }) {
  const d = await loadRecurringContext();
  const horses = new Map(d.horses.map((x) => [x.id, x]));
  const services = new Map(d.catalog.map((x) => [x.id, x]));
  const thisMonth = monthKeyOf(todayISO());
  if (!state.month) state.month = thisMonth;

  const rows = [...d.recurring].sort((a, b) =>
    (a.status === 'ended') - (b.status === 'ended') || (horses.get(a.horse_id)?.name ?? '').localeCompare(horses.get(b.horse_id)?.name ?? '', 'de'));

  /* ---------- Aktionen ---------- */
  const newRecurring = () => formDialog({
    title: 'Neue wiederkehrende Leistung',
    intro: 'Aus dieser Vorlage entsteht jeden Monat eine Leistung. Der Preis wird erst beim Erzeugen gefunden, nicht jetzt.',
    submitLabel: 'Anlegen',
    fields: (id) => [
      field(id, { name: 'horse_id', label: 'Pferd', type: 'select', required: true, value: '', options: [{ value: '', label: 'Bitte wählen' },
        ...d.horses.filter((x) => x.status !== 'archived').sort((a, b) => a.name.localeCompare(b.name, 'de')).map((x) => ({ value: x.id, label: x.name }))] }),
      field(id, { name: 'service_id', label: 'Leistung', type: 'select', required: true, value: '', options: [{ value: '', label: 'Bitte wählen' },
        ...d.catalog.filter((x) => x.status === 'active').sort((a, b) => a.name.localeCompare(b.name, 'de')).map((x) => ({ value: x.id, label: x.name }))] }),
      field(id, { name: 'quantity', label: 'Menge je Monat', value: '1', required: true, inputmode: 'decimal' }),
      field(id, { name: 'day_of_month', label: 'Tag im Monat', value: '1', required: true, inputmode: 'numeric', hint: '1 bis 28' }),
      field(id, { name: 'start_date', label: 'Beginn', type: 'date', value: `${thisMonth}-01`, required: true }),
      field(id, { name: 'end_date', label: 'Ende (optional)', type: 'date', value: '' }),
    ],
    onSubmit: async (values) => createRecurring(values),
  }).then((saved) => { if (saved) { toast('Die wiederkehrende Leistung wurde angelegt.'); rerender(); } });

  const changeStatus = async (r, status) => {
    const horse = horses.get(r.horse_id)?.name ?? 'Pferd';
    const name = services.get(r.service_id)?.name ?? 'Leistung';
    if (status === 'ended') {
      const ok = await confirmDialog({
        title: 'Wiederkehrende Leistung beenden?', message: `${name} für ${horse} wird beendet. Das lässt sich nicht rückgängig machen.`,
        details: ['Bereits erzeugte Leistungen bleiben unverändert.', 'Für spätere Monate wird nichts mehr erzeugt.'], confirmLabel: 'Beenden', danger: true,
      });
      if (!ok) return;
    }
    const res = await setRecurringStatus(r.id, status);
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); return; }
    toast(status === 'ended' ? 'Beendet.' : status === 'paused' ? 'Pausiert.' : 'Wieder aktiv.');
    rerender();
  };

  /* ---------- Vorlagen ---------- */
  const templates = rows.length
    ? dataTable({
      caption: 'Wiederkehrende Leistungen',
      columns: [{ label: 'Pferd' }, { label: 'Leistung' }, { label: 'Menge', num: true, optional: true }, { label: 'Tag', num: true, optional: true }, { label: 'Zeitraum', optional: true }, { label: 'Status' }, { label: 'Aktion' }],
      rows: rows.map((r) => {
        const horse = horses.get(r.horse_id); const svc = services.get(r.service_id);
        const actions = r.status === 'ended' ? [] : [
          r.status === 'active' ? button({ label: 'Pausieren', small: true, onClick: () => changeStatus(r, 'paused') }) : button({ label: 'Fortsetzen', small: true, onClick: () => changeStatus(r, 'active') }),
          button({ label: 'Beenden', small: true, variant: 'quiet', onClick: () => changeStatus(r, 'ended') }),
        ];
        return [
          horse ? link(horse.name, `#/pferde/${horse.id}`) : '–',
          twoLine(svc?.name ?? '–', 'monatlich'),
          `${formatQuantity(r.quantity_milli)} ${UNIT_LABEL[svc?.unit] ?? ''}`.trim(),
          `${r.day_of_month}.`,
          `ab ${formatDate(r.start_date)}${r.end_date ? ` bis ${formatDate(r.end_date)}` : ''}`,
          badge(RECURRING_STATUS_LABEL[r.status] ?? r.status, STATUS_VARIANT[r.status] ?? 'muted'),
          h('div', { class: 'row-actions' }, actions),
        ];
      }),
    })
    : emptyState({ iconName: 'list', title: 'Noch keine wiederkehrenden Leistungen.', text: 'Lege z. B. Vollberitt monatlich für ein Pferd an.' });

  /* ---------- Monat erzeugen ---------- */
  const generateSlot = h('div');
  const months = Array.from({ length: 7 }, (_, i) => addMonths(thisMonth, -i));
  if (!months.includes(state.month)) state.month = thisMonth;

  const drawGenerate = async () => {
    const plan = await previewMonth(state.month);
    const create = plan.filter((p) => p.status === 'create');
    const other = plan.filter((p) => p.status !== 'create');
    const total = sumLines(create.map((p) => p.entry));
    mount(generateSlot,
      plan.length ? dataTable({
        caption: `Vorschau ${formatMonth(state.month)}`,
        columns: [{ label: 'Pferd' }, { label: 'Leistung' }, { label: 'Datum', optional: true }, { label: 'Preis', num: true, optional: true }, { label: 'Netto', num: true }, { label: 'Ergebnis' }],
        rows: plan.map((p) => [
          p.horse?.name ?? '–',
          p.service?.name ?? '–',
          formatDate(p.date),
          p.entry ? twoLine(formatCents(p.entry.unit_price_cents), PRICE_SOURCE_LABEL[p.entry.price_source]) : '–',
          p.entry ? formatCents(p.entry.net_cents) : '–',
          p.status === 'create' ? badge('wird erzeugt', 'open') : twoLine(badge(p.status === 'exists' ? 'schon erzeugt' : 'nicht möglich', p.status === 'exists' ? 'muted' : 'warn'), p.reason),
        ]),
      }) : emptyState({ iconName: 'list', title: `Für ${formatMonth(state.month)} ist nichts fällig.`, text: 'Es gibt keine aktive wiederkehrende Leistung, die in diesem Monat gilt.' }),
      h('div', { class: 'form-actions' },
        h('p', { class: 'muted', text: create.length ? `${create.length} Leistung(en), zusammen ${formatCents(total.net_cents)} netto${other.length ? `; ${other.length} übersprungen` : ''}.` : 'Nichts zu erzeugen.' }),
        button({
          label: create.length ? `${create.length} Leistung(en) erzeugen` : 'Nichts zu erzeugen', variant: 'primary',
          onClick: async (e) => {
            if (!create.length) return;
            e.currentTarget.disabled = true;
            const ok = await confirmDialog({
              title: `Leistungen für ${formatMonth(state.month)} erzeugen?`, message: `${create.length} Leistung(en) werden angelegt. Die Preise werden jetzt gefunden und eingefroren.`,
              details: create.map((p) => `${p.horse.name}: ${p.service.name}, ${formatCents(p.entry.net_cents)} netto`), confirmLabel: 'Erzeugen',
            });
            if (!ok) { drawGenerate(); return; }
            const res = await generateMonth(state.month);
            toast(`${res.created.length} Leistung(en) erzeugt.`);
            rerender();
          },
        })));
  };

  mount(main,
    pageHead({
      title: 'Wiederkehrende Leistungen', sub: 'Vorlagen, aus denen jeden Monat Leistungen entstehen',
      back: { href: '#/leistungen', label: 'Zu den Leistungen' },
      actions: [button({ label: 'Neue wiederkehrende Leistung', iconName: 'plus', variant: 'primary', onClick: newRecurring })],
    }),
    card({ title: 'Vorlagen', id: 'vorlagen', foot: 'Der Preis steht nicht in der Vorlage: Er wird bei jedem Erzeugen über die Preisfindung neu ermittelt. Eine Preisanpassung wirkt dadurch automatisch ab dem gültigen Monat.' }, templates),
    card({
      title: 'Monat erzeugen', id: 'erzeugen',
      foot: 'Je Vorlage und Monat entsteht höchstens eine Leistung. Ein zweites Erzeugen desselben Monats legt nichts doppelt an. Alle Daten sind erfunden.',
      actions: [selectFilter('rec-monat', 'Monat', state.month, months.map((m) => [m, formatMonth(m)]), (v) => { state.month = v; drawGenerate(); })],
    }, generateSlot));
  await drawGenerate();
}
