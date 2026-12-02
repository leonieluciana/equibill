/* =====================================================================
   domain/validation.js – Eingaben prüfen (deutsche Meldungen)
   Jede Prüffunktion gibt ein Objekt { feldname: 'Meldung' } zurück;
   leer = alles in Ordnung. Dieselben Regeln prüft später die Datenbank.
   ===================================================================== */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9 +()/-]{5,30}$/;
const PLZ = { DE: /^\d{5}$/, AT: /^\d{4}$/, CH: /^\d{4}$/ };

const text = (v) => String(v ?? '').trim();

export function validateCustomer(c) {
  const e = {};
  if (!text(c.last_name) && !text(c.company_name)) e.last_name = 'Bitte Nachname oder Firmenname angeben.';
  if (text(c.last_name).length > 80) e.last_name = 'Höchstens 80 Zeichen.';
  if (text(c.email) && !EMAIL.test(text(c.email))) e.email = 'Bitte eine gültige E-Mail-Adresse eingeben.';
  if (text(c.phone) && !PHONE.test(text(c.phone))) e.phone = 'Bitte nur Ziffern, Leerzeichen und + ( ) / - verwenden.';
  const country = c.country || 'DE';
  if (text(c.postal_code) && PLZ[country] && !PLZ[country].test(text(c.postal_code))) {
    e.postal_code = country === 'DE' ? 'Die PLZ muss 5 Ziffern haben.' : 'Die PLZ muss 4 Ziffern haben.';
  }
  if (c.payment_terms_days !== null && c.payment_terms_days !== undefined && c.payment_terms_days !== '') {
    const n = Number(c.payment_terms_days);
    if (!Number.isInteger(n) || n < 0 || n > 120) e.payment_terms_days = 'Bitte 0 bis 120 Tage eingeben.';
  }
  return e;
}

export function validateHorse(h, currentYear = new Date().getFullYear()) {
  const e = {};
  if (!text(h.name)) e.name = 'Bitte einen Namen eingeben.';
  else if (text(h.name).length > 80) e.name = 'Höchstens 80 Zeichen.';
  if (h.birth_year !== null && h.birth_year !== undefined && h.birth_year !== '') {
    const y = Number(h.birth_year);
    if (!Number.isInteger(y) || y < 1980 || y > currentYear) e.birth_year = `Bitte ein Jahr zwischen 1980 und ${currentYear} eingeben.`;
  }
  if (h.care_start && h.care_end && h.care_end < h.care_start) e.care_end = 'Das Ende liegt vor dem Beginn.';
  return e;
}

export const isValid = (errors) => Object.keys(errors).length === 0;
