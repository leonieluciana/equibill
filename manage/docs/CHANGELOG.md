# EquiBill Manage – Änderungsprotokoll

## 0.1.0-runde1 – 02.12.2026

**Neu**
- Ordner `manage/` als eigenständige Anwendung neben der Website (Website, Shop und Supabase unverändert).
- Dokumentation: README, CLAUDE.md, PRODUCT_VISION, REQUIREMENTS, DATA_MODEL (22 Tabellen, ER-Diagramm), ARCHITECTURE, DESIGN_SYSTEM, ROADMAP.
- App-Rahmen: einklappbare Sidebar mit 10 Bereichen, Profil/Einstellungen/Hilfe, Schublade am Handy, Hash-Router.
- Datenzugriffsschicht mit lokalem Adapter (localStorage, Versionsprüfung).
- Rechenkern: Cent-Rechnung, Euro-Eingabe ohne Gleitkomma, Steuer je Position, Preisfindung (Pferd → Kunde → Katalog), Kostenverteilung in Cent ohne Rundungsverlust.
- Demobetrieb (erfunden): 10 Pferde, 7 Kunden, Kategorien, Katalog, Preisvereinbarungen, wiederkehrende Leistungen, Leistungen der letzten Monate, 3 Turniere mit verteilten Kosten, Termine.
- Übersicht (einfach) aus echten Daten; Einstellungen mit „Demodaten zurücksetzen“; „Geplant“-Seiten für alle übrigen Bereiche.

**Bewusst noch nicht:** Rechnungen und Zahlungen in den Demodaten (kommen mit Runde 4, weil sie mit derselben Logik erzeugt werden sollen wie im Monatsabschluss).
