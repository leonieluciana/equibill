/* =====================================================================
   pages/services/form.js – Leistung schnell erfassen (Runde 3, Schritt 2)
   Pferd, Leistung, Datum und Menge wählen – Rechnungsempfänger und Preis
   findet die Anwendung selbst (Pferd → Kunde → Katalog) und zeigt sie in
   der Vorschau. Der Preis darf überschrieben werden („manuell“).
   „Speichern und nächste“ behält Pferd, Leistung und Datum: praktisch,
   wenn man abends mehrere Einheiten nacheinander einträgt.
   ===================================================================== */
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, facts } from '../../ui/components.js';
import { field, fieldset, errorSummary, readValues, showErrors } from '../../ui/form.js';
import { toast } from '../../ui/toast.js';
import { todayISO, monthKeyOf } from '../../core/dates.js';
import { calcLine, centsToInput, formatCents, formatTaxRate, parseEuroToCents, parseQuantityToMilli } from '../../core/money.js';
import { customerName } from '../../domain/labels.js';
import { UNIT_LABEL, lookupEntryContext } from '../../domain/entries.js';
import { PRICE_SOURCE_LABEL } from '../../domain/pricing.js';
import { loadEntryContext, createServiceEntry } from '../../services/entries.js';

const FORM_ID = 'entry-form';
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export async function render(main, { query, navigate }) {
  const d = await loadEntryContext();
  const horses = d.horses.filter((x) => x.status !== 'archived').sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const catSort = new Map(d.categories.map((c) => [c.id, c]));
  const services = d.catalog
    .filter((s) => s.status === 'active')
    .sort((a, b) => (catSort.get(a.category_id)?.sort_order ?? 99) - (catSort.get(b.category_id)?.sort_order ?? 99) || a.name.localeCompare(b.name, 'de'));

  // Vorbelegung über die Adresse (#/leistungen/neu?pferd=…&leistung=…&datum=…)
  const v = {
    horse_id: horses.some((x) => x.id === query.pferd) ? query.pferd : '',
    service_id: services.some((x) => x.id === query.leistung) ? query.leistung : '',
    service_date: ISO.test(query.datum ?? '') ? query.datum : todayISO(),
  };

  const summary = errorSummary();
  const f = (spec) => field(FORM_ID, spec);
  const horseOptions = [{ value: '', label: 'Bitte wählen …' }, ...horses.map((x) => ({ value: x.id, label: x.name }))];
  const serviceOptions = [{ value: '', label: 'Bitte wählen …' }, ...services.map((s) => ({ value: s.id, label: `${catSort.get(s.category_id)?.name ?? ''} · ${s.name}` }))];

  const previewBox = h('div', { class: 'entry-preview', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });

  const form = h('form', { id: FORM_ID, class: 'card form-card', novalidate: true },
    summary,
    horses.length ? null : h('p', { class: 'notice notice--warn' }, 'Es gibt noch kein aktives Pferd. Lege zuerst ein Pferd an: ', h('a', { class: 'link', href: '#/pferde/neu', text: 'Pferd hinzufügen' })),
    fieldset('Was wurde geleistet?',
      f({ name: 'horse_id', label: 'Pferd', type: 'select', value: v.horse_id, options: horseOptions, required: true }),
      f({ name: 'service_id', label: 'Leistung', type: 'select', value: v.service_id, options: serviceOptions, required: true }),
      f({ name: 'service_date', label: 'Datum', type: 'date', value: v.service_date, required: true }),
      f({ name: 'quantity', label: 'Menge', value: '1', inputmode: 'decimal', required: true, hint: 'Gezählt in: wähle zuerst eine Leistung.' }),
      f({ name: 'description', label: 'Bezeichnung (optional)', maxlength: 200, wide: true, hint: 'Leer lassen: Es gilt der Name der Leistung. Beispiel für Ergänzungen: „Springtraining mit Trainerin“.' }),
    ),
    fieldset('Preis',
      f({ name: 'price', label: 'Einzelpreis in Euro (netto)', inputmode: 'decimal', required: true, hint: 'Wird automatisch gefunden, sobald Pferd und Leistung gewählt sind.' }),
      h('div', { class: 'field field--full' }, previewBox),
    ),
    h('div', { class: 'form-actions' },
      h('button', { type: 'submit', class: 'btn btn--primary', name: 'after', value: 'list', text: 'Leistung speichern' }),
      h('button', { type: 'submit', class: 'btn btn--ghost', name: 'after', value: 'next', text: 'Speichern und nächste erfassen' }),
      button({ label: 'Abbrechen', href: '#/leistungen' })),
  );

  const el = (name) => form.querySelector(`#${FORM_ID}-${name}`);
  const setText = (id, text) => { const n = document.getElementById(id); if (n) n.textContent = text; };
  let priceTouched = false; // true, sobald jemand den Preis selbst eintippt

  /** Preisfeld mit dem gefundenen Preis füllen (außer jemand hat ihn selbst geändert) */
  function refreshFoundPrice() {
    const ctx = lookupEntryContext(readValues(form), d);
    if (ctx.service) setText(`${FORM_ID}-quantity-hint`, `Gezählt in: ${UNIT_LABEL[ctx.service.unit] ?? ctx.service.unit}`);
    if (priceTouched) return;
    const cents = ctx.price?.price_cents;
    el('price').value = Number.isInteger(cents) ? centsToInput(cents) : '';
  }

  /** Hinweis am Preisfeld und Vorschau der Beträge aktualisieren */
  function updatePreview() {
    const values = readValues(form);
    const ctx = lookupEntryContext(values, d);
    const found = ctx.price;
    const typed = parseEuroToCents(values.price);
    const qty = parseQuantityToMilli(values.quantity);

    let hint = 'Wird automatisch gefunden, sobald Pferd und Leistung gewählt sind.';
    if (ctx.horse && ctx.service && !ctx.customerId) hint = 'Für dieses Datum gibt es keinen Rechnungsempfänger, daher keinen gefundenen Preis.';
    else if (found && Number.isInteger(found.price_cents)) {
      hint = typed.ok && typed.value !== found.price_cents
        ? `Manuell geändert. Gefunden wurde ${formatCents(found.price_cents)} (${PRICE_SOURCE_LABEL[found.price_source]}).`
        : `Gefunden: ${PRICE_SOURCE_LABEL[found.price_source]}. Du kannst den Preis überschreiben.`;
    } else if (found) hint = 'Kein Preis hinterlegt. Bitte den Preis eingeben.';
    setText(`${FORM_ID}-price-hint`, hint);

    const priceKnown = typed.ok && typed.value >= 0;
    const qtyKnown = qty.ok && qty.value > 0;
    const sum = priceKnown && qtyKnown && ctx.service ? calcLine(qty.value, typed.value, ctx.service.tax_rate_bp) : null;
    const source = !found ? null : (typed.ok && typed.value === found.price_cents ? PRICE_SOURCE_LABEL[found.price_source] : 'manuell');
    const customer = ctx.customerId ? customerName(d.customers.find((c) => c.id === ctx.customerId)) : null;

    mount(previewBox,
      h('p', { class: 'entry-preview__title', text: 'Vorschau' }),
      facts([
        ['Rechnungsempfänger', ctx.horse && ctx.service ? (customer ?? 'keiner an diesem Datum') : 'wird nach Pferd und Datum gefunden'],
        ['Preisquelle', source && priceKnown ? source : '–'],
        ['Steuersatz', ctx.service ? formatTaxRate(ctx.service.tax_rate_bp) : '–'],
        ['Netto', sum ? formatCents(sum.net_cents) : '–'],
        ['Steuer', sum ? formatCents(sum.tax_cents) : '–'],
        ['Brutto', sum ? formatCents(sum.gross_cents) : '–'],
      ]),
      h('p', { class: 'field__hint', text: 'Mit dem Speichern wird der Preis in der Leistung eingefroren. Spätere Preisänderungen verändern sie nicht.' }));
  }

  form.addEventListener('input', (event) => {
    if (event.target.name === 'price') priceTouched = true;
    updatePreview();
  });
  form.addEventListener('change', (event) => {
    // Andere Pferde, Leistungen oder Tage können einen anderen Preis haben
    if (['horse_id', 'service_id', 'service_date'].includes(event.target.name)) { priceTouched = false; refreshFoundPrice(); }
    updatePreview();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // nichts wird gesendet
    const values = readValues(form);
    const result = await createServiceEntry(values);
    if (result.errors) { showErrors(form, result.errors, summary); return; }

    const { row } = result;
    const horseName = horses.find((x) => x.id === row.horse_id)?.name ?? '';
    toast(`Erfasst: ${row.description} für ${horseName}, ${formatCents(row.net_cents)} netto.`);
    if (event.submitter?.value === 'next') {
      navigate(`leistungen/neu?pferd=${encodeURIComponent(row.horse_id)}&leistung=${encodeURIComponent(row.service_id ?? '')}&datum=${row.service_date}`);
    } else {
      navigate(`leistungen?monat=${monthKeyOf(row.service_date)}`);
    }
  });

  mount(main,
    pageHead({ title: 'Leistung erfassen', back: { label: 'Leistungen & Kosten', href: '#/leistungen' } }),
    form);
  refreshFoundPrice();
  updatePreview();
}
