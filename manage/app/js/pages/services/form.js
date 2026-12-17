/* =====================================================================
   pages/services/form.js – Leistung erfassen und bearbeiten (Runde 3)
   NEU:  Pferd, Leistung, Datum und Menge wählen – Rechnungsempfänger und
         Preis findet die Anwendung selbst (Pferd → Kunde → Katalog) und zeigt
         sie in der Vorschau. Der Preis darf überschrieben werden („manuell“).
         „Speichern und nächste“ behält Pferd, Leistung und Datum.
   BEARBEITEN: nur solange die Leistung „offen“ ist (domain/entries.js,
         entryEditability). Der gespeicherte (eingefrorene) Preis bleibt, bis
         jemand ihn ändert oder Pferd, Leistung oder Datum wechselt – dann wird
         neu gesucht. Abgerechnete Leistungen zeigt eine gesperrte Ansicht.
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, facts, badge } from '../../ui/components.js';
import { field, fieldset, errorSummary, readValues, showErrors } from '../../ui/form.js';
import { confirmDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { todayISO, monthKeyOf, formatDate } from '../../core/dates.js';
import { calcLine, centsToInput, formatCents, formatQuantity, formatTaxRate, parseEuroToCents, parseQuantityToMilli } from '../../core/money.js';
import { customerName } from '../../domain/labels.js';
import { UNIT_LABEL, BILLING_STATUS_LABEL, lookupEntryContext, entryEditability } from '../../domain/entries.js';
import { PRICE_SOURCE_LABEL } from '../../domain/pricing.js';
import { loadEntryContext, createServiceEntry, updateServiceEntry, deleteServiceEntry } from '../../services/entries.js';
import { renderMissing } from '../shared/missing.js';

const FORM_ID = 'entry-form';
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const BACK = { label: 'Leistungen & Kosten', href: '#/leistungen' };

export async function render(main, { id, query, navigate }) {
  const entry = id ? await store.get('service_entries', id) : null;
  if (id && !entry) return renderMissing(main, { what: 'Leistung', back: BACK });

  const d = await loadEntryContext();
  const rule = entry ? entryEditability(entry) : { canEdit: true, lockedFields: [], reason: null };
  if (entry && !rule.canEdit) return renderLocked(main, entry, rule, d);

  // Auswahl: aktive Pferde/Leistungen + (beim Bearbeiten) die bisher gewählten, auch wenn archiviert
  const horses = d.horses.filter((x) => x.status !== 'archived' || x.id === entry?.horse_id).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const catSort = new Map(d.categories.map((c) => [c.id, c]));
  const services = d.catalog
    .filter((s) => s.status === 'active' || s.id === entry?.service_id)
    .sort((a, b) => (catSort.get(a.category_id)?.sort_order ?? 99) - (catSort.get(b.category_id)?.sort_order ?? 99) || a.name.localeCompare(b.name, 'de'));

  // Neu: Vorbelegung über die Adresse (#/leistungen/neu?pferd=…&leistung=…&datum=…)
  const v = entry
    ? { horse_id: entry.horse_id ?? '', service_id: entry.service_id, service_date: entry.service_date, quantity: formatQuantity(entry.quantity_milli), price: centsToInput(entry.unit_price_cents), description: entry.description }
    : {
      horse_id: horses.some((x) => x.id === query.pferd) ? query.pferd : '',
      service_id: services.some((x) => x.id === query.leistung) ? query.leistung : '',
      service_date: ISO.test(query.datum ?? '') ? query.datum : todayISO(),
      quantity: '1', price: '', description: '',
    };

  const summary = errorSummary();
  const f = (spec) => field(FORM_ID, spec);
  const horseOptions = [{ value: '', label: 'Bitte wählen …' }, ...horses.map((x) => ({ value: x.id, label: x.status === 'archived' ? `${x.name} – archiviert` : x.name }))];
  const serviceOptions = [{ value: '', label: 'Bitte wählen …' }, ...services.map((s) => ({ value: s.id, label: `${catSort.get(s.category_id)?.name ?? ''} · ${s.name}` }))];
  const previewBox = h('div', { class: 'entry-preview', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });

  const form = h('form', { id: FORM_ID, class: 'card form-card', novalidate: true },
    summary,
    horses.length ? null : h('p', { class: 'notice notice--warn' }, 'Es gibt noch kein aktives Pferd. Lege zuerst ein Pferd an: ', h('a', { class: 'link', href: '#/pferde/neu', text: 'Pferd hinzufügen' })),
    rule.lockedFields.length ? h('p', { class: 'notice notice--info' }, 'Diese Leistung wurde aus einer wiederkehrenden Leistung erzeugt. Pferd, Leistung und Datum bleiben deshalb fest; Menge, Bezeichnung und Preis kannst du ändern.') : null,
    fieldset('Was wurde geleistet?',
      f({ name: 'horse_id', label: 'Pferd', type: 'select', value: v.horse_id, options: horseOptions, required: true }),
      f({ name: 'service_id', label: 'Leistung', type: 'select', value: v.service_id, options: serviceOptions, required: true }),
      f({ name: 'service_date', label: 'Datum', type: 'date', value: v.service_date, required: true }),
      f({ name: 'quantity', label: 'Menge', value: v.quantity, inputmode: 'decimal', required: true, hint: 'Gezählt in: wähle zuerst eine Leistung.' }),
      f({ name: 'description', label: entry ? 'Bezeichnung' : 'Bezeichnung (optional)', value: v.description, maxlength: 200, wide: true, hint: 'Leer lassen: Es gilt der Name der Leistung. Beispiel für Ergänzungen: „Springtraining mit Trainerin“.' }),
    ),
    fieldset('Preis',
      f({ name: 'price', label: 'Einzelpreis in Euro (netto)', value: v.price, inputmode: 'decimal', required: true, hint: 'Wird automatisch gefunden, sobald Pferd und Leistung gewählt sind.' }),
      h('div', { class: 'field field--full' }, previewBox),
    ),
    h('div', { class: 'form-actions' },
      entry
        ? h('button', { type: 'submit', class: 'btn btn--primary', text: 'Änderungen speichern' })
        : [
          h('button', { type: 'submit', class: 'btn btn--primary', name: 'after', value: 'list', text: 'Leistung speichern' }),
          h('button', { type: 'submit', class: 'btn btn--ghost', name: 'after', value: 'next', text: 'Speichern und nächste erfassen' }),
        ],
      button({ label: 'Abbrechen', href: entry ? `#/leistungen?monat=${monthKeyOf(entry.service_date)}` : '#/leistungen' }),
      entry ? button({ label: 'Leistung löschen', variant: 'danger', onClick: onDelete }) : null),
  );

  const el = (name) => form.querySelector(`#${FORM_ID}-${name}`);
  const setText = (elId, text) => { const n = document.getElementById(elId); if (n) n.textContent = text; };
  for (const name of rule.lockedFields) el(name).disabled = true;
  let priceTouched = Boolean(entry); // beim Bearbeiten bleibt der gespeicherte Preis, bis etwas wechselt

  /** Sind Pferd/Datum bzw. Leistung noch wie gespeichert? (Dann gelten die eingefrorenen Werte.) */
  const unchangedAs = (values) => ({
    service: Boolean(entry) && values.service_id === entry.service_id,
    horseDate: Boolean(entry) && values.horse_id === entry.horse_id && values.service_date === entry.service_date,
  });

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
    const same = unchangedAs(values);
    const found = ctx.price;
    const typed = parseEuroToCents(values.price);
    const qty = parseQuantityToMilli(values.quantity);

    // Gespeicherte (eingefrorene) Werte gelten, solange sich Leistung bzw. Pferd und Datum nicht ändern
    const taxBp = same.service && same.horseDate ? entry.tax_rate_bp : ctx.service?.tax_rate_bp;
    const customerId = same.horseDate ? entry.customer_id : ctx.customerId;
    const isStoredPrice = same.horseDate && same.service && typed.ok && typed.value === entry.unit_price_cents;

    let hint = 'Wird automatisch gefunden, sobald Pferd und Leistung gewählt sind.';
    if (isStoredPrice) hint = `Gespeicherter Preis (${PRICE_SOURCE_LABEL[entry.price_source]}). Er bleibt eingefroren, bis du ihn änderst oder Pferd, Leistung oder Datum wechselst.`;
    else if (ctx.horse && ctx.service && !customerId) hint = 'Für dieses Datum gibt es keinen Rechnungsempfänger, daher keinen gefundenen Preis.';
    else if (found && Number.isInteger(found.price_cents)) {
      hint = typed.ok && typed.value !== found.price_cents
        ? `Manuell geändert. Gefunden wurde ${formatCents(found.price_cents)} (${PRICE_SOURCE_LABEL[found.price_source]}).`
        : `Gefunden: ${PRICE_SOURCE_LABEL[found.price_source]}. Du kannst den Preis überschreiben.`;
    } else if (found) hint = 'Kein Preis hinterlegt. Bitte den Preis eingeben.';
    setText(`${FORM_ID}-price-hint`, hint);

    const priceKnown = typed.ok && typed.value >= 0;
    const qtyKnown = qty.ok && qty.value > 0;
    const sum = priceKnown && qtyKnown && Number.isInteger(taxBp) ? calcLine(qty.value, typed.value, taxBp) : null;
    const source = isStoredPrice ? PRICE_SOURCE_LABEL[entry.price_source]
      : (!found ? null : (typed.ok && typed.value === found.price_cents ? PRICE_SOURCE_LABEL[found.price_source] : 'manuell'));
    const customer = customerId ? customerName(d.customers.find((c) => c.id === customerId)) : null;

    mount(previewBox,
      h('p', { class: 'entry-preview__title', text: 'Vorschau' }),
      facts([
        ['Rechnungsempfänger', ctx.horse && ctx.service ? (customer ?? 'keiner an diesem Datum') : 'wird nach Pferd und Datum gefunden'],
        ['Preisquelle', source && priceKnown ? source : '–'],
        ['Steuersatz', Number.isInteger(taxBp) ? formatTaxRate(taxBp) : '–'],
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
    const result = entry ? await updateServiceEntry(entry.id, values) : await createServiceEntry(values);
    if (result.errors) { showErrors(form, result.errors, summary); return; }

    const { row } = result;
    const horseName = d.horses.find((x) => x.id === row.horse_id)?.name ?? '';
    if (entry) {
      toast(`Gespeichert: ${row.description} für ${horseName}, ${formatCents(row.net_cents)} netto.`);
      navigate(`leistungen?monat=${monthKeyOf(row.service_date)}`);
      return;
    }
    toast(`Erfasst: ${row.description} für ${horseName}, ${formatCents(row.net_cents)} netto.`);
    if (event.submitter?.value === 'next') {
      navigate(`leistungen/neu?pferd=${encodeURIComponent(row.horse_id)}&leistung=${encodeURIComponent(row.service_id ?? '')}&datum=${row.service_date}`);
    } else {
      navigate(`leistungen?monat=${monthKeyOf(row.service_date)}`);
    }
  });

  /** Löschen: erst nachfragen, dann endgültig entfernen */
  async function onDelete() {
    const horseName = d.horses.find((x) => x.id === entry.horse_id)?.name ?? 'Betrieb';
    const ok = await confirmDialog({
      title: 'Leistung löschen?',
      message: 'Diese Leistung wird endgültig gelöscht. Das lässt sich nicht rückgängig machen.',
      details: [
        `${entry.description} · ${horseName}`,
        `${formatDate(entry.service_date)} · ${formatCents(entry.net_cents)} netto`,
        ...(entry.recurring_service_id ? ['Die wiederkehrende Leistung selbst bleibt bestehen.'] : []),
      ],
      confirmLabel: 'Endgültig löschen',
      danger: true,
    });
    if (!ok) return;
    const result = await deleteServiceEntry(entry.id);
    if (result.errors) { showErrors(form, result.errors, summary); return; }
    toast('Die Leistung wurde gelöscht.');
    navigate(`leistungen?monat=${monthKeyOf(entry.service_date)}`);
  }

  if (entry) document.title = `Leistung bearbeiten – EquiBill Manage (Demo)`;
  mount(main,
    pageHead({ title: entry ? 'Leistung bearbeiten' : 'Leistung erfassen', back: BACK }),
    form);
  refreshFoundPrice();
  updatePreview();
}

/** Gesperrte Ansicht: abgerechnete oder fest verknüpfte Leistungen werden nur angezeigt */
function renderLocked(main, entry, rule, d) {
  const horse = d.horses.find((x) => x.id === entry.horse_id);
  const customer = d.customers.find((c) => c.id === entry.customer_id);
  const category = d.categories.find((c) => c.id === entry.category_id);
  mount(main,
    pageHead({ title: 'Leistung', sub: entry.description, back: BACK, badges: [badge(BILLING_STATUS_LABEL[entry.billing_status] ?? entry.billing_status, entry.billing_status === 'billed' ? 'ok' : 'muted')] }),
    h('section', { class: 'card', 'aria-labelledby': 'locked-title' },
      h('h2', { id: 'locked-title', class: 'card__title', text: 'Nur ansehen' }),
      h('p', { class: 'notice notice--info' }, rule.reason),
      facts([
        ['Datum', formatDate(entry.service_date)],
        ['Pferd', horse?.name ?? 'Betrieb'],
        ['Rechnungsempfänger', customer ? customerName(customer) : '–'],
        ['Kategorie', category?.name],
        ['Menge', `${formatQuantity(entry.quantity_milli)} ${UNIT_LABEL[entry.unit] ?? entry.unit}`],
        ['Einzelpreis', `${formatCents(entry.unit_price_cents)} (${PRICE_SOURCE_LABEL[entry.price_source] ?? entry.price_source})`],
        ['Netto', formatCents(entry.net_cents)],
        [`Steuer (${formatTaxRate(entry.tax_rate_bp)})`, formatCents(entry.tax_cents)],
        ['Brutto', formatCents(entry.gross_cents)],
      ]),
      h('p', {}, button({ label: 'Zurück zur Liste', href: `#/leistungen?monat=${monthKeyOf(entry.service_date)}`, variant: 'primary' }))));
}
