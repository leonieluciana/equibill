/* =====================================================================
   data/store.js – Datenzugriffsschicht (die einzige Tür zu den Daten)
   Seiten rufen nur diese Funktionen auf. Alle sind asynchron (Promise),
   damit später ein Supabase-Adapter (Netzwerk) ohne Umbau der Seiten
   passt. Rückgaben sind Kopien: Wer ein Ergebnis verändert, verändert
   nicht versehentlich den gespeicherten Bestand.
   ===================================================================== */
import { TABLES, DATA_VERSION } from '../config.js';
import { loadDb, saveDb, clearDb } from './local-adapter.js';
import { createDemoData } from './seed.js';
import { newId } from '../core/ids.js';

let db = null;              // Datenbestand im Arbeitsspeicher
let persistent = true;      // false, wenn der Browser-Speicher gesperrt/voll ist
let startNotice = null;     // Hinweis für die Oberfläche nach dem Start

const copy = (value) => structuredClone(value);
const now = () => new Date().toISOString();

function assertTable(table) {
  if (!TABLES.includes(table)) throw new Error(`Unbekannte Tabelle: ${table}`);
}

function persist() {
  persistent = saveDb(db);
  return persistent;
}

/** Beim Start aufrufen: lädt Daten oder erzeugt den Demobetrieb. */
export async function init() {
  const result = loadDb();
  if (result.status === 'ok') {
    db = result.db;
    return;
  }
  db = createDemoData(new Date());
  if (result.status === 'outdated') startNotice = 'Die Demodaten wurden auf die neue Version aktualisiert.';
  if (result.status === 'invalid') startNotice = 'Die gespeicherten Daten waren beschädigt und wurden durch die Demodaten ersetzt.';
  if (!persist() || result.status === 'blocked') {
    persistent = false;
    startNotice = 'Der Browser-Speicher ist gesperrt. Änderungen gehen beim Neuladen verloren.';
  }
}

export const takeStartNotice = () => { const n = startNotice; startNotice = null; return n; };
export const isPersistent = () => persistent;

/** Der (eine) Demo-Betrieb. Später: der Betrieb der angemeldeten Person. */
export function currentOrganizationId() {
  return db.tables.organizations[0]?.id;
}

/** Alle Zeilen einer Tabelle, optional gefiltert. */
export async function list(table, predicate = () => true) {
  assertTable(table);
  return copy(db.tables[table].filter(predicate));
}

/** Eine Zeile nach id (oder null). */
export async function get(table, id) {
  assertTable(table);
  const row = db.tables[table].find((r) => r.id === id);
  return row ? copy(row) : null;
}

/** Mehrere Tabellen auf einmal lesen (für Auswertungen und Übersicht). */
export async function snapshot(tables) {
  const out = {};
  for (const t of tables) { assertTable(t); out[t] = copy(db.tables[t]); }
  return out;
}

/** Neue Zeile anlegen. id, organization_id und Zeitstempel setzt der Store. */
export async function insert(table, record) {
  assertTable(table);
  const row = {
    id: newId(),
    organization_id: currentOrganizationId(),
    ...copy(record),
    created_at: now(),
    updated_at: now(),
  };
  db.tables[table].push(row);
  log('create', table, row.id, null);
  persist();
  return copy(row);
}

/** Felder einer Zeile ändern. id und organization_id bleiben geschützt. */
export async function update(table, id, patch) {
  assertTable(table);
  const row = db.tables[table].find((r) => r.id === id);
  if (!row) throw new Error('Datensatz nicht gefunden.');
  const { id: _i, organization_id: _o, created_at: _c, ...safe } = copy(patch);
  const before = {};
  for (const key of Object.keys(safe)) before[key] = row[key];
  Object.assign(row, safe, { updated_at: now() });
  log('update', table, id, { before, after: safe });
  persist();
  return copy(row);
}

/** Zeile löschen – nur, wenn nichts mehr darauf verweist (prüft die Fachlogik). */
export async function remove(table, id) {
  assertTable(table);
  const index = db.tables[table].findIndex((r) => r.id === id);
  if (index === -1) return false;
  db.tables[table].splice(index, 1);
  log('delete', table, id, null);
  persist();
  return true;
}

/** Demodaten neu erzeugen (Einstellungen → „Demodaten zurücksetzen“). */
export async function resetDemoData() {
  clearDb();
  db = createDemoData(new Date());
  return persist();
}

/** Kennzahlen zum Datenbestand (Einstellungen → Demodaten). */
export async function stats() {
  const counts = {};
  for (const t of TABLES) counts[t] = db.tables[t].length;
  return { version: DATA_VERSION, created_at: db.created_at, counts, persistent };
}

/* Änderungsprotokoll (audit_logs): nur anhängen. */
function log(action, entityType, entityId, changes) {
  if (entityType === 'audit_logs') return;
  db.tables.audit_logs.push({
    id: newId(),
    organization_id: currentOrganizationId(),
    user_id: db.tables.users[0]?.id ?? null,
    occurred_at: now(),
    action,
    entity_type: entityType,
    entity_id: entityId,
    changes,
    created_at: now(),
    updated_at: now(),
  });
}
