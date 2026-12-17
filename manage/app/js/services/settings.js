/* =====================================================================
   services/settings.js – Betriebseinstellungen speichern
   Der nächste Rechnungsnummer-Zähler wird hier NIE geändert (nur beim
   Finalisieren), damit keine Nummer doppelt oder übersprungen wird.
   Finalisierte Rechnungen behalten ihre eingefrorenen Betriebsdaten.
   ===================================================================== */
import * as store from '../data/store.js';
import { validateSettings, percentToBp } from '../domain/settings.js';

const str = (x) => String(x ?? '').trim();

/** @returns {{errors}|{row}} */
export async function saveSettings(values) {
  const errors = validateSettings(values);
  if (Object.keys(errors).length) return { errors };
  const [current] = await store.list('organization_settings');
  if (!current) return { errors: { _form: 'Es gibt noch keine Einstellungen.' } };
  const row = await store.update('organization_settings', current.id, {
    legal_name: str(values.legal_name), street: str(values.street), postal_code: str(values.postal_code), city: str(values.city), country: values.country,
    email: str(values.email), phone: str(values.phone), website: str(values.website), tax_number: str(values.tax_number),
    small_business: values.small_business === true,
    bank_account_holder: str(values.bank_account_holder), bank_iban: str(values.bank_iban), bank_bic: str(values.bank_bic),
    default_tax_rate_bp: percentToBp(values.default_tax_rate), default_payment_terms_days: Number(str(values.default_payment_terms_days)),
    invoice_number_prefix: str(values.invoice_number_prefix).toUpperCase(), invoice_footer_text: str(values.invoice_footer_text),
  });
  return { row };
}
