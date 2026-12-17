/* =====================================================================
   pages/services/multi.js – eine Leistung für mehrere Pferde (Runde 3, Schritt 3)
   Beispiel: Trainingstag mit vier Pferden. Leistung, Datum und Menge gelten
   für alle; Rechnungsempfänger und Preis findet die Anwendung je Pferd
   (jeder kann einen anderen Preis oder Empfänger haben) und der Preis darf
   je Zeile überschrieben werden. Gespeichert wird alles oder nichts.
   ===================================================================== */
import { h, mount } from '../../ui/dom.js';
import { pageHead, button } from '../../ui/components.js';
import { field, fieldset, errorSummary, readValues, showErrors } from '../../ui/form.js';
import { infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { todayISO, monthKeyOf } from '../../core/dates.js';
import { calcLine, centsToInput, formatCents, parseEuroToCents, parseQuantityToMilli, sumLines } from '../../core/money.js';
import { customerName } from '../../domain/labels.js';
import { UNIT_LABEL, lookupEntryContext } from '../../domain/entries.js';
import { billingCustomerId } from '../../domain/pricing.js';
import { validateSharedEntryInput } from '../../domain/validation.js';
import { loadEntryContext, createServiceEntries } from '../../services/entries.js';

const FORM_ID = 'multi-form';
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export async function render(main, { query, navigate }) {
  const d = await loadEntryContext();
  const horses = d.horses.filter((x) => x.status !== 'archived').sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const catSort = new Map(d.categories.map((c) => [c.id, c]));
  const services = d.catalog
    .filter((s) => s.status === 'active')
    .sort((a, b) => (catSort.get(a.category_id)?.sort_order ?? 99) - (catSort.get(b.category_id)?.sort_order ?? 99) || a.name.localeCompare(b.name, 'de'));

  const v = {
    service_id: services.some((x) => x.id === query.leistung) ? query.leistung : '',
    service_date: ISO.test(query.datum ?? '') ? query.datum : todayISO(),
  };
  const summary = errorSummary();
  const f = (spec) => field(FORM_ID, spec);

  /* ---------- eine Zeile je Pferd ---------- */
  const rows = horses.map((horse) => {
    const pickId = `${FORM_ID}-pick-${horse.id}`;
    const priceId = `${FORM_ID}-price-${horse.id}`;
    const errorId = `${FORM_ID}-rowerror-${horse.id}`;
    const pick = h('input', { id: pickId, class: 'checkbox', type: 'checkbox' });
    const sub = h('span', { class: 'multi-row__sub' });
    const price = h('input', { id: priceId, class: 'input', type: 'text', inputmode: 'decimal', disabled: true, autocomplete: 'off', 'aria-describedby': errorId });
    const net = h('span', { class: 'multi-row__net' });
    const note = h('p', { class: 'field__hint multi-row__note', hidden: true });
    const error = h('p', { id: errorId, class: 'field__error multi-row__error', hidden: true });
    const el = h('div', { class: 'multi-row' },
      h('label', { class: 'multi-row__pick', for: pickId }, pick, h('span', {}, h('span', { class: 'multi-row__name', text: horse.name }), sub)),
      h('div', { class: 'multi-row__price' },
        h('label', { class: 'visually-hidden', for: priceId, text: `Einzelpreis in Euro für ${horse.name}` }), price),
      h('div', { class: 'multi-row__netcell' }, net),
      note, error);
    return { horse, el, pick, price, sub, net, note, error, touched: false };
  });

  const summaryLine = h('p', { class: 'multi-summary', 'aria-live': 'polite' });
  const form = h('form', { id: FORM_ID, class: 'card form-card', novalidate: true },
    summary,
    horses.length ? null : h('p', { class: 'notice notice--warn' }, 'Es gibt noch kein aktives Pferd. ', h('a', { class: 'link', href: '#/pferde/neu', text: 'Pferd hinzufügen' })),
    fieldset('Was wurde geleistet?',
      f({ name: 'service_id', label: 'Leistung', type: 'select', value: v.service_id, required: true, wide: true,
        options: [{ value: '', label: 'Bitte wählen …' }, ...services.map((s) => ({ value: s.id, label: `${catSort.get(s.category_id)?.name ?? ''} · ${s.name}` }))] }),
      f({ name: 'service_date', label: 'Datum', type: 'date', value: v.service_date, required: true }),
      f({ name: 'quantity', label: 'Menge je Pferd', value: '1', inputmode: 'decimal', required: true, hint: 'Gezählt in: wähle zuerst eine Leistung.' }),
      f({ name: 'description', label: 'Bezeichnung (optional)', maxlength: 200, wide: true, hint: 'Leer lassen: Es gilt der Name der Leistung. Gilt für alle gewählten Pferde.' }),
    ),
    h('fieldset', { class: 'form-section' },
      h('legend', { class: 'form-section__title', text: 'Für welche Pferde?' }),
      h('div', { class: 'multi-tools' },
        button({ label: 'Alle auswählen', variant: 'quiet', small: true, onClick: () => setAll(true) }),
        button({ label: 'Keine', variant: 'quiet', small: true, onClick: () => setAll(false) })),
      h('div', { class: 'multi-list' }, rows.map((r) => r.el)),
      summaryLine),
    h('div', { class: 'form-actions' },
      h('button', { type: 'submit', class: 'btn btn--primary', text: 'Leistungen speichern' }),
      button({ label: 'Abbrechen', href: '#/leistungen' })),
  );

  const setText = (id, text) => { const n = document.getElementById(id); if (n) n.textContent = text; };

  /** Alle Zeilen neu berechnen (Empfänger, gefundener Preis, Netto, Hinweise) */
  function update({ refill = false } = {}) {
    const shared = readValues(form);
    const date = ISO.test(shared.service_date) ? shared.service_date : null;
    const qty = parseQuantityToMilli(shared.quantity);
    const qtyOk = qty.ok && qty.value > 0;
    const service = d.catalog.find((s) => s.id === shared.service_id) ?? null;
    if (service) setText(`${FORM_ID}-quantity-hint`, `Gezählt in: ${UNIT_LABEL[service.unit] ?? service.unit}`);

    const picked = [];
    for (const r of rows) {
      const customerId = date ? billingCustomerId(d.relationships, r.horse.id, date) : null;
      const noRecipient = date && !customerId;
      const ctx = lookupEntryContext({ horse_id: r.horse.id, service_id: shared.service_id, service_date: shared.service_date }, d);

      // Pferd ohne Rechnungsempfänger an diesem Tag (z. B. vor Betreuungsbeginn) kann nicht gewählt werden
      r.pick.disabled = Boolean(noRecipient);
      if (noRecipient) r.pick.checked = false;
      r.price.disabled = !r.pick.checked;
      r.el.classList.toggle('is-off', !r.pick.checked);
      r.sub.textContent = noRecipient ? 'Kein Rechnungsempfänger an diesem Datum' : (customerId ? `Rechnung an ${customerName(d.customers.find((c) => c.id === customerId))}` : '');

      if (refill) r.touched = false;
      if (!r.touched && (refill || r.price.value === '')) {
        r.price.value = Number.isInteger(ctx.price?.price_cents) ? centsToInput(ctx.price.price_cents) : '';
      }

      const typed = parseEuroToCents(r.price.value);
      const line = r.pick.checked && service && typed.ok && typed.value >= 0 && qtyOk ? calcLine(qty.value, typed.value, service.tax_rate_bp) : null;
      r.net.textContent = r.pick.checked ? (line ? formatCents(line.net_cents) : '–') : '';
      if (r.pick.checked && line) picked.push(line);

      // Hinweis (kein Fehler): dieselbe Leistung gibt es für das Pferd an diesem Tag schon
      const dup = service && date && qtyOk && d.entries.some((e) => e.horse_id === r.horse.id && e.service_id === service.id && e.service_date === date && e.quantity_milli === qty.value);
      r.note.hidden = !(dup && r.pick.checked);
      r.note.textContent = 'Hinweis: Diese Leistung ist für dieses Pferd an diesem Tag schon erfasst (mögliche Doppelerfassung).';
    }
    const count = rows.filter((r) => r.pick.checked).length;
    const total = sumLines(picked);
    summaryLine.textContent = count
      ? `${count} ${count === 1 ? 'Pferd' : 'Pferde'} ausgewählt · Summe netto ${formatCents(total.net_cents)}, brutto ${formatCents(total.gross_cents)}`
      : 'Noch kein Pferd ausgewählt.';
  }

  function setAll(on) {
    for (const r of rows) if (!r.pick.disabled) r.pick.checked = on;
    update();
  }

  form.addEventListener('change', (event) => {
    if (['service_id', 'service_date'].includes(event.target.name)) update({ refill: true });
    else update();
  });
  form.addEventListener('input', (event) => {
    const row = rows.find((r) => r.price === event.target);
    if (row) row.touched = true;
    update();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // nichts wird gesendet
    const values = readValues(form);
    const shared = { service_id: values.service_id, service_date: values.service_date, quantity: values.quantity, description: values.description };
    const picked = rows.filter((r) => r.pick.checked);

    const errors = validateSharedEntryInput(shared);
    if (!picked.length) errors._form = 'Bitte mindestens ein Pferd auswählen.';
    if (Object.keys(errors).length) { showErrors(form, errors, summary); rows.forEach((r) => { r.error.hidden = true; }); return; }

    const result = await createServiceEntries(shared, picked.map((r) => ({ horse_id: r.horse.id, price: r.price.value.trim() })));
    if (result.rowErrors) {
      showErrors(form, { _form: 'Es wurde nichts gespeichert. Bitte die markierten Pferde prüfen.' }, summary);
      for (const r of rows) {
        const msg = result.rowErrors[r.horse.id];
        r.error.hidden = !msg;
        r.error.textContent = msg ?? '';
        if (msg) r.price.setAttribute('aria-invalid', 'true');
      }
      return;
    }

    const total = sumLines(result.rows);
    toast(`${result.rows.length} Leistungen erfasst.`);
    await infoDialog({
      title: `${result.rows.length} ${result.rows.length === 1 ? 'Leistung' : 'Leistungen'} erfasst`,
      message: `${result.rows[0].description}, ${shared.service_date.split('-').reverse().join('.')} · Summe netto ${formatCents(total.net_cents)}, brutto ${formatCents(total.gross_cents)}.`,
      details: result.rows.map((row) => `${horses.find((x) => x.id === row.horse_id)?.name ?? ''}: ${formatCents(row.net_cents)} netto`),
    });
    navigate(`leistungen?monat=${monthKeyOf(shared.service_date)}`);
  });

  mount(main,
    pageHead({ title: 'Leistung für mehrere Pferde', sub: 'Eine Leistung, ein Datum, mehrere Pferde in einem Schritt', back: { label: 'Leistungen & Kosten', href: '#/leistungen' } }),
    form);
  update({ refill: true });
}
