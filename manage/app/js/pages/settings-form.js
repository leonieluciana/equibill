/* =====================================================================
   pages/settings-form.js – Betriebsprofil und Rechnungsvorgaben bearbeiten
   Nur erfundene Angaben (Hinweis im Formular). Änderungen gelten für neue
   Rechnungen; finalisierte Rechnungen behalten ihre eingefrorenen Daten.
   ===================================================================== */
import * as store from '../data/store.js';
import { h, mount } from '../ui/dom.js';
import { pageHead, button } from '../ui/components.js';
import { field, fieldset, errorSummary, readValues, showErrors } from '../ui/form.js';
import { toast } from '../ui/toast.js';
import { centsToInput } from '../core/money.js';
import { saveSettings } from '../services/settings.js';

const FORM_ID = 'settings-form';

export async function render(main, { navigate }) {
  const [s] = await store.list('organization_settings');
  const invoices = await store.list('invoices', (i) => i.status !== 'draft');
  const bpToPercent = (bp) => centsToInput(bp).replace(/,00$/, ''); // 1900 → „19“, 750 → „7,50“
  const summary = errorSummary();
  const f = (spec) => field(FORM_ID, spec);
  const form = h('form', { id: FORM_ID, class: 'card form-card', novalidate: true },
    h('p', { class: 'notice notice--info' }, 'Bitte nur erfundene Angaben eintragen (Platzhalter wie „DE00 0000 …“). Die Daten bleiben in diesem Browser. Das ist keine geprüfte Rechnungsvorlage.'),
    summary,
    fieldset('Betrieb',
      f({ name: 'legal_name', label: 'Name des Betriebs', value: s.legal_name, maxlength: 120, required: true, wide: true, hint: 'Erscheint als Aussteller auf Rechnungen.' }),
      f({ name: 'street', label: 'Straße und Hausnummer', value: s.street, maxlength: 120, required: true, wide: true, autocomplete: 'off' }),
      f({ name: 'postal_code', label: 'PLZ', value: s.postal_code, inputmode: 'numeric', maxlength: 5, required: true }),
      f({ name: 'city', label: 'Ort', value: s.city, maxlength: 80, required: true }),
      f({ name: 'country', label: 'Land', type: 'select', value: s.country, options: [{ value: 'DE', label: 'Deutschland' }, { value: 'AT', label: 'Österreich' }, { value: 'CH', label: 'Schweiz' }] })),
    fieldset('Kontakt',
      f({ name: 'email', label: 'E-Mail', type: 'email', value: s.email, inputmode: 'email', maxlength: 120 }),
      f({ name: 'phone', label: 'Telefon', type: 'tel', value: s.phone, maxlength: 30 }),
      f({ name: 'website', label: 'Website', value: s.website, maxlength: 120, wide: true })),
    fieldset('Steuer und Bank (nur Platzhalter)',
      f({ name: 'tax_number', label: 'Steuernummer / USt-IdNr.', value: s.tax_number, maxlength: 60, wide: true, hint: 'Nur ein Platzhalter, keine echte Nummer.' }),
      f({ name: 'small_business', label: 'Kleinunternehmerregelung (nur Merker, fachlich nicht geprüft)', type: 'checkbox', checked: s.small_business, wide: true }),
      f({ name: 'bank_account_holder', label: 'Kontoinhaber', value: s.bank_account_holder, maxlength: 120 }),
      f({ name: 'bank_iban', label: 'IBAN (Platzhalter)', value: s.bank_iban, maxlength: 40, hint: 'Echte IBANs werden abgelehnt.' }),
      f({ name: 'bank_bic', label: 'BIC (Platzhalter)', value: s.bank_bic, maxlength: 20 })),
    fieldset('Rechnungsvorgaben',
      f({ name: 'default_tax_rate', label: 'Standard-Steuersatz in %', value: bpToPercent(s.default_tax_rate_bp), inputmode: 'decimal', maxlength: 6, hint: 'Vorgabe für neue Ausgaben. Demo-Annahme, steuerlich nicht geprüft.' }),
      f({ name: 'default_payment_terms_days', label: 'Standard-Zahlungsziel in Tagen', value: s.default_payment_terms_days, inputmode: 'numeric', maxlength: 3, hint: 'Kunden können ein eigenes Zahlungsziel haben.' }),
      f({ name: 'invoice_number_prefix', label: 'Präfix der Rechnungsnummer', value: s.invoice_number_prefix, maxlength: 10, hint: invoices.length ? `Es gibt schon ${invoices.length} Rechnung(en). Ein neues Präfix gilt nur für neue Rechnungen; die Zählung läuft weiter (nächste Nummer: ${s.next_invoice_number}).` : `Beispiel: ${s.invoice_number_prefix || 'RE'}-2026-0001. Die laufende Nummer vergibt die Anwendung beim Finalisieren und lässt sich hier nicht ändern.` }),
      f({ name: 'invoice_footer_text', label: 'Text im Rechnungsfuß', type: 'textarea', rows: 3, value: s.invoice_footer_text, maxlength: 500, wide: true })),
    h('div', { class: 'form-actions' },
      h('button', { type: 'submit', class: 'btn btn--primary', text: 'Änderungen speichern' }),
      button({ label: 'Abbrechen', href: '#/einstellungen' })));

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // nichts wird gesendet
    const result = await saveSettings(readValues(form));
    if (result.errors) { showErrors(form, result.errors, summary); return; }
    toast('Die Einstellungen wurden gespeichert.');
    navigate('einstellungen');
  });

  mount(main, pageHead({ title: 'Betriebsprofil bearbeiten', back: { label: 'Einstellungen', href: '#/einstellungen' } }), form);
}
