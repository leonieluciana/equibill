/* =====================================================================
   data/local-adapter.js – Speicherung im Browser (localStorage)
   Der Adapter kennt nur „ganzen Datenbestand laden/speichern/löschen“.
   Alles Fachliche passiert in store.js. Ein späterer Supabase-Adapter
   arbeitet stattdessen je Tabelle über das Netz.
   ===================================================================== */
import { STORAGE_KEY, DATA_VERSION, TABLES } from '../config.js';

/**
 * Gespeicherte Daten lesen und prüfen.
 * @returns {{status:'ok', db:object}|{status:'empty'|'outdated'|'invalid'|'blocked'}}
 */
export function loadDb() {
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { status: 'blocked' }; // z. B. Speicher im privaten Modus gesperrt
  }
  if (raw === null) return { status: 'empty' };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { status: 'invalid' };
    if (parsed.version !== DATA_VERSION) return { status: 'outdated' };
    // Nur bekannte Tabellen übernehmen, jede muss eine Liste von Objekten sein
    const tables = {};
    for (const name of TABLES) {
      const rows = parsed.tables?.[name];
      if (!Array.isArray(rows) || rows.some((r) => !r || typeof r !== 'object' || typeof r.id !== 'string')) {
        return { status: 'invalid' };
      }
      tables[name] = rows;
    }
    return { status: 'ok', db: { version: DATA_VERSION, created_at: String(parsed.created_at ?? ''), tables } };
  } catch {
    return { status: 'invalid' };
  }
}

/** Ganzen Datenbestand speichern. @returns {boolean} erfolgreich? */
export function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return true;
  } catch {
    return false; // Speicher voll oder gesperrt
  }
}

export function clearDb() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch { /* gesperrt: nichts zu löschen */ }
}
