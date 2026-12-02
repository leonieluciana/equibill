/* =====================================================================
   config.js – zentrale Einstellungen der Anwendung
   ===================================================================== */

/** Speicherschlüssel im Browser. Nur erfundene Demodaten, nichts wird übertragen. */
export const STORAGE_KEY = 'equibill-manage-demo';
/** Bedienzustand (z. B. Sidebar eingeklappt) – reine Komfortfunktion */
export const UI_KEY = 'equibill-manage-ui';

/**
 * Version der Datenstruktur. Erhöhen, wenn sich Tabellen oder Demodaten
 * ändern: Ältere gespeicherte Daten werden dann neu erzeugt (mit Hinweis).
 */
export const DATA_VERSION = 1;

/** Welche Datenquelle genutzt wird. Später: 'supabase' (eigener Adapter). */
export const DATA_SOURCE = 'local';

/** Alle Tabellen laut docs/DATA_MODEL.md (gleiche Namen). */
export const TABLES = [
  'organizations', 'users', 'organization_members', 'organization_settings',
  'customers', 'horses', 'horse_customer_relationships',
  'service_categories', 'service_catalog', 'price_agreements', 'service_entries', 'recurring_services',
  'tournaments', 'tournament_participants', 'expenses', 'expense_allocations',
  'calendar_events', 'invoices', 'invoice_items', 'payments',
  'documents', 'document_links', 'audit_logs',
];

/**
 * Hauptnavigation (Reihenfolge laut Projektauftrag, Kap. 4).
 * round = Runde, in der der Bereich vollständig kommt (null = verfügbar).
 * plan  = was dort entstehen wird (für die „Geplant“-Seite).
 */
export const NAV = [
  { route: 'uebersicht', label: 'Übersicht', icon: 'home', round: null },
  { route: 'pferde', label: 'Pferde', icon: 'horse', round: 2,
    plan: ['Übersicht mit Suche, Filter und Sortierung', 'Anlegen, Bearbeiten, Archivieren (Historie bleibt)', 'Detailseite: Stammdaten, Leistungen, Preise, Turniere, Abrechnungen, Dokumente, Notizen', 'Eigentümer und Rechnungsempfänger getrennt'] },
  { route: 'kunden', label: 'Kunden', icon: 'users', round: 2,
    plan: ['Kundenliste mit Suche', 'Rechnungsanschrift, Kontakt, Zahlungsziel', 'Zugeordnete Pferde, Preisvereinbarungen, offene Forderungen, Abrechnungshistorie'] },
  { route: 'leistungen', label: 'Leistungen & Kosten', icon: 'list', round: 3,
    plan: ['Schnelle Erfassung, auch am Handy im Stall', 'Mehrfacherfassung für mehrere Pferde', 'Preis wird automatisch gefunden (Pferd → Kunde → Katalog) und eingefroren', 'Wiederkehrende Leistungen, Filter nach Monat, Pferd, Kunde, Kategorie'] },
  { route: 'turniere', label: 'Turniere', icon: 'trophy', round: 5,
    plan: ['Liste und Kalender', 'Teilnehmende Pferde, Startgelder, Transport, Übernachtung', 'Gemeinsame Kosten verteilen: gleichmäßig, individuell oder auf ein Pferd – ohne Doppelabrechnung'] },
  { route: 'kalender', label: 'Kalender', icon: 'calendar', round: 5,
    plan: ['Monats- und Wochenansicht', 'Turniere, Trainings, wiederkehrende Leistungen, Termine, Abrechnungsfristen'] },
  { route: 'abrechnungen', label: 'Abrechnungen', icon: 'invoice', round: 4,
    plan: ['Monatsabschluss-Assistent in 5 Schritten', 'Unstimmigkeiten erkennen (fehlende Preise, Empfänger, unverteilte Turnierkosten, mögliche Doppelungen)', 'Einzel- und Sammelrechnungen, nach Pferd gruppiert', 'Rechnungsvorschau als PDF (Druck), Statusverlauf bis bezahlt'] },
  { route: 'dokumente', label: 'Dokumente', icon: 'folder', round: 6,
    plan: ['Belege und Dokumente Pferden, Kunden, Turnieren, Leistungen und Rechnungen zuordnen', 'Vorbereitet: Foto-/Belegimport, Texterkennung (OCR), automatische Zuordnung'] },
  { route: 'auswertungen', label: 'Auswertungen', icon: 'chart', round: 6,
    plan: ['Umsatz nach Monat, Kunde, Pferd und Kategorie', 'Offene Forderungen, nicht abgerechnete Leistungen, Auslagen – alles aus echten Anwendungsdaten berechnet'] },
  { route: 'einstellungen', label: 'Einstellungen', icon: 'settings', round: null },
];

/** Unterer Bereich der Sidebar */
export const NAV_FOOTER = [
  { route: 'hilfe', label: 'Hilfe & Support', icon: 'help', round: 6,
    plan: ['Kurzanleitungen zu den wichtigsten Abläufen', 'Kontakt zum Support (in der Demo nicht verfügbar)'] },
  { route: 'profil', label: 'Benutzerprofil', icon: 'user', round: 6,
    plan: ['Name, E-Mail, Passwort ändern (mit Supabase-Login, P2)', 'Mitglieder und Rollen des Betriebs (P2)'] },
];
