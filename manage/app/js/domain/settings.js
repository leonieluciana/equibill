/* =====================================================================
   domain/settings.js – Betriebseinstellungen prüfen (Runde 6, Schritt 1)
   Rein: kein Speicher, kein DOM. Feldnamen wie im Formular und in
   organization_settings (DATA_MODEL.md, Kap. 4.4).
   ===================================================================== */
import { parseDecimal } from '../core/money.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9 +()/-]{5,30}$/;
const PLZ = { DE: /^\d{5}$/, AT: /^\d{4}$/, CH: /^\d{4}$/ };
const PREFIX = /^[A-Za-z0-9]{1,10}$/;
const text = (v) => String(v ?? '').trim();

/**
 * Besteht die IBAN die Prüfsumme (Modulo 97)? Dann sieht sie echt aus.
 * Platzhalter wie „DE00 0000 …“ bestehen sie nicht.
 */
export function looksLikeRealIban(value) {
  const iban = text(value).replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return false;
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const ch of digits) rest = (rest * 10 + Number(ch)) % 97;
  return rest === 1;
}

/** „19“ oder „7,5“ (Prozent) → Basispunkte (1900, 750); sonst null */
export function percentToBp(input) {
  const r = parseDecimal(String(input ?? '').replace('%', ''), 2);
  return r.ok && r.value >= 0 && r.value <= 10000 ? r.value : null;
}

/** Eingaben prüfen; gibt { feld: 'Meldung' } zurück, leer = in Ordnung */
export function validateSettings(v) {
  const e = {};
  if (!text(v.legal_name)) e.legal_name = 'Bitte den Namen des Betriebs eingeben (steht auf Rechnungen).';
  else if (text(v.legal_name).length > 120) e.legal_name = 'Höchstens 120 Zeichen.';
  if (!text(v.street)) e.street = 'Bitte Straße und Hausnummer eingeben.';
  else if (text(v.street).length > 120) e.street = 'Höchstens 120 Zeichen.';
  const country = ['DE', 'AT', 'CH'].includes(v.country) ? v.country : null;
  if (!country) e.country = 'Bitte ein Land wählen.';
  if (!text(v.postal_code)) e.postal_code = 'Bitte die PLZ eingeben.';
  else if (country && !PLZ[country].test(text(v.postal_code))) e.postal_code = country === 'DE' ? 'Die PLZ muss 5 Ziffern haben.' : 'Die PLZ muss 4 Ziffern haben.';
  if (!text(v.city)) e.city = 'Bitte den Ort eingeben.';
  else if (text(v.city).length > 80) e.city = 'Höchstens 80 Zeichen.';
  if (text(v.email) && !EMAIL.test(text(v.email))) e.email = 'Bitte eine gültige E-Mail-Adresse eingeben.';
  if (text(v.phone) && !PHONE.test(text(v.phone))) e.phone = 'Bitte nur Ziffern, Leerzeichen und + ( ) / - verwenden.';
  if (text(v.website).length > 120) e.website = 'Höchstens 120 Zeichen.';
  if (text(v.tax_number).length > 60) e.tax_number = 'Höchstens 60 Zeichen.';
  if (text(v.bank_account_holder).length > 120) e.bank_account_holder = 'Höchstens 120 Zeichen.';
  if (text(v.bank_iban) && !/^[A-Za-z0-9 ]{5,40}$/.test(text(v.bank_iban))) e.bank_iban = 'Bitte nur Buchstaben, Ziffern und Leerzeichen verwenden.';
  else if (looksLikeRealIban(v.bank_iban)) e.bank_iban = 'Das sieht nach einer echten IBAN aus. Bitte nur eine erfundene Platzhalter-IBAN eintragen, z. B. DE00 0000 0000 0000 0000 00.';
  if (text(v.bank_bic).length > 20) e.bank_bic = 'Höchstens 20 Zeichen.';
  if (percentToBp(v.default_tax_rate) === null) e.default_tax_rate = 'Bitte einen Steuersatz zwischen 0 und 100 % eingeben, z. B. 19.';
  const days = text(v.default_payment_terms_days);
  if (!/^\d{1,3}$/.test(days) || Number(days) > 120) e.default_payment_terms_days = 'Bitte 0 bis 120 Tage eingeben.';
  if (!PREFIX.test(text(v.invoice_number_prefix))) e.invoice_number_prefix = 'Bitte 1 bis 10 Buchstaben oder Ziffern eingeben, z. B. RE.';
  if (text(v.invoice_footer_text).length > 500) e.invoice_footer_text = 'Höchstens 500 Zeichen.';
  return e;
}
