# EquiBill Manage – Roadmap

Stand 02.12.2026. Runden des MVP 0.1 siehe `../CLAUDE.md`, Kap. 4. Freigabe für den Start von Manage im Weiterbildungsprojekt: 02.12.2026 (Teilnehmerin); in der zentralen `../../ROADMAP.md` vermerkt.

## MVP 0.1 (P0, lokal mit Demodaten)

Runde 1 Fundament ✔ · Runde 2 Kunden und Pferde ✔ · Runde 3 Leistungen ✔ · Runde 4 Monatsabschluss und Rechnungen ✔ · Runde 5 Turniere und Kalender ✔ · Runde 6 Dashboard, Auswertungen, Dokumente, Einstellungen ✔

## MVP 0.2 (P1)

Runde 7 Gesamttest und Doku

## Später (P2, architektonisch vorbereitet)

| Thema | Vorbereitung im Modell/Code |
|---|---|
| Supabase produktiv, Login, Rollen | Schema `manage`, `organization_members.role`, Adapter-Schnittstelle (ARCHITECTURE.md) |
| Softwareabonnements | `organizations.shop_customer_id` |
| Rechnungsversand, Zahlungserinnerungen | `invoices.sent_at`, berechneter Status „überfällig“ |
| E-Rechnung (XRechnung/ZUGFeRD) | Momentaufnahmen in `invoices`/`invoice_items` |
| OCR/KI-Belegimport | `documents`, `document_links`, `expenses.receipt_document_id` |
| Kilometerrechner, Standardrouten | Einheit `km` im Katalog |
| Bankabgleich, DATEV-Export | `payments` |
| NEON-Import (Turniere) | `tournaments`, `tournament_participants` |
| Kundenportal | eigene Rolle, RLS über `customers` |
| Mobile App/PWA | Browser-IDs (uuid) erlauben spätere Offline-Erfassung |
| Fachliche Prüfung UStG/GoBD | offene Fragen O1–O4 in DATA_MODEL.md |
