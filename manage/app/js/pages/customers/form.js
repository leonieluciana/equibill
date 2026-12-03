/* =====================================================================
   pages/customers/form.js – Kunden anlegen und bearbeiten
   Nur erfundene Testdaten eingeben (Hinweis im Formular, Knopf
   „Testdaten einfügen“). Gespeichert wird nur im Browser.
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button } from '../../ui/components.js';
import { field, fieldset, errorSummary, readValues, showErrors } from '../../ui/form.js';
import { toast } from '../../ui/toast.js';
import { customerName } from '../../domain/labels.js';
import { saveCustomer } from '../../services/customers.js';
import { renderMissing } from '../shared/missing.js';

const FORM_ID = 'customer-form';

/** Erfundene Beispieldaten (example.com, Nullen in der Telefonnummer) */
const TEST_DATA = {
  company_name: '', first_name: 'Erika', last_name: 'Probe', street: 'Testweg 5', postal_code: '12345',
  city: 'Musterstadt', country: 'DE', email: 'erika.probe@example.com', phone: '+49 000 0000199', payment_terms_days: '',
  notes: 'Testkundin (erfunden).',
};

export async function render(main, { id, navigate }) {
  const customer = id ? await store.get('customers', id) : null;
  if (id && !customer) return renderMissing(main, { what: 'Kunde', back: { label: 'Zur Kundenliste', href: '#/kunden' } });
  const [settings] = await store.list('organization_settings');
  const v = customer ?? { country: 'DE' };
  const title = customer ? `${customerName(customer)} bearbeiten` : 'Kunden hinzufügen';
  if (customer) document.title = `${title} – EquiBill Manage (Demo)`;

  const summary = errorSummary();
  const f = (spec) => field(FORM_ID, spec);
  const form = h('form', { id: FORM_ID, class: 'card form-card', novalidate: true },
    h('p', { class: 'notice notice--info' }, 'Bitte nur erfundene Testdaten eingeben. Die Angaben bleiben in diesem Browser und werden nicht übertragen.'),
    summary,
    fieldset('Name',
      f({ name: 'company_name', label: 'Firma', value: v.company_name, maxlength: 120, autocomplete: 'organization', hint: 'Leer lassen bei Privatpersonen.', wide: true }),
      f({ name: 'first_name', label: 'Vorname', value: v.first_name, maxlength: 80, autocomplete: 'given-name' }),
      f({ name: 'last_name', label: 'Nachname', value: v.last_name, maxlength: 80, autocomplete: 'family-name', hint: 'Pflicht, wenn keine Firma angegeben ist.' }),
    ),
    fieldset('Rechnungsanschrift',
      f({ name: 'street', label: 'Straße und Hausnummer', value: v.street, maxlength: 120, autocomplete: 'street-address', wide: true }),
      f({ name: 'postal_code', label: 'PLZ', value: v.postal_code, inputmode: 'numeric', maxlength: 5, autocomplete: 'postal-code' }),
      f({ name: 'city', label: 'Ort', value: v.city, maxlength: 80, autocomplete: 'address-level2' }),
      f({ name: 'country', label: 'Land', type: 'select', value: v.country, options: [{ value: 'DE', label: 'Deutschland' }, { value: 'AT', label: 'Österreich' }, { value: 'CH', label: 'Schweiz' }] }),
      h('p', { class: 'field__hint field--full', text: 'Für Rechnungen werden Straße, PLZ und Ort gebraucht. Fehlen sie, meldet der Monatsabschluss das später.' }),
    ),
    fieldset('Kontakt und Zahlung',
      f({ name: 'email', label: 'E-Mail', type: 'email', value: v.email, inputmode: 'email', maxlength: 120, autocomplete: 'email' }),
      f({ name: 'phone', label: 'Telefon', type: 'tel', value: v.phone, maxlength: 30, autocomplete: 'tel' }),
      f({ name: 'payment_terms_days', label: 'Zahlungsziel in Tagen', value: v.payment_terms_days ?? '', inputmode: 'numeric', maxlength: 3, placeholder: `Standard: ${settings?.default_payment_terms_days ?? 14}`, hint: 'Leer lassen für das Standard-Zahlungsziel aus den Einstellungen.' }),
    ),
    customer ? null : fieldset('Notizen',
      f({ name: 'notes', label: 'Notizen', type: 'textarea', rows: 3, value: v.notes, maxlength: 2000, wide: true })),
    h('div', { class: 'form-actions' },
      h('button', { type: 'submit', class: 'btn btn--primary', text: customer ? 'Änderungen speichern' : 'Kunden anlegen' }),
      button({ label: 'Abbrechen', href: customer ? `#/kunden/${customer.id}` : '#/kunden' }),
      customer ? null : button({ label: 'Testdaten einfügen', variant: 'quiet', onClick: () => fillTestData(form) })),
  );

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // nichts wird gesendet
    const values = readValues(form);
    if (customer) values.notes = customer.notes; // Notizen werden auf der Detailseite gepflegt
    const result = await saveCustomer(customer?.id ?? null, values);
    if (result.errors) { showErrors(form, result.errors, summary); return; }
    toast(customer ? 'Änderungen gespeichert.' : `${customerName(result.row)} wurde angelegt.`);
    navigate(`kunden/${result.row.id}`);
  });

  mount(main,
    pageHead({ title, back: customer ? { label: customerName(customer), href: `#/kunden/${customer.id}` } : { label: 'Kunden', href: '#/kunden' } }),
    form);
}

function fillTestData(form) {
  for (const [name, value] of Object.entries(TEST_DATA)) {
    const el = form.elements.namedItem(name);
    if (el) el.value = value;
  }
  toast('Erfundene Testdaten eingefügt.');
}
