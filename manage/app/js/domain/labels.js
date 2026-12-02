/* domain/labels.js – Anzeigenamen und deutsche Bezeichnungen für Statuswerte */

/** Firma vor Person: „Gestüt Sonnenwiese GmbH“ bzw. „Johanna Beispiel“ */
export function customerName(c) {
  if (!c) return '–';
  if (c.company_name) return c.company_name;
  return [c.first_name, c.last_name].filter(Boolean).join(' ');
}

export const HORSE_STATUS = { active: 'aktiv', inactive: 'inaktiv', archived: 'archiviert' };
export const HORSE_SEX = { mare: 'Stute', gelding: 'Wallach', stallion: 'Hengst' };
export const CUSTOMER_STATUS = { active: 'aktiv', archived: 'archiviert' };
export const TOURNAMENT_STATUS = { planned: 'geplant', entered: 'genannt', completed: 'abgeschlossen', cancelled: 'abgesagt' };
export const EVENT_TYPE = { training: 'Training', appointment: 'Termin', deadline: 'Frist', other: 'Sonstiges' };
export const INVOICE_STATUS = { draft: 'Entwurf', finalized: 'finalisiert', sent: 'versendet', partially_paid: 'teilweise bezahlt', paid: 'bezahlt', overdue: 'überfällig', cancelled: 'storniert' };
