/* =====================================================================
   domain/documents.js – Regeln für Dokumente (nur Angaben, keine Dateien)
   Rein: kein Speicher, kein DOM (DATA_MODEL.md, Kap. 4.19).
   ===================================================================== */
import { parseDecimal } from '../core/money.js';

export const DOC_TYPE = { receipt: 'Beleg', contract: 'Vertrag', photo: 'Foto', invoice_pdf: 'Rechnungs-PDF', other: 'Sonstiges' };
export const LINK_KIND = { horse: 'Pferd', customer: 'Kunde', tournament: 'Turnier', invoice: 'Rechnung' };
const LINK_FIELD = { horse: 'horse_id', customer: 'customer_id', tournament: 'tournament_id', invoice: 'invoice_id' };
export const LINK_FIELDS = Object.values(LINK_FIELD).concat('service_entry_id');
export const MAX_SIZE_KB = 10 * 1024;
const MIME = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', txt: 'text/plain' };
const text = (v) => String(v ?? '').trim();

/** Endung aus dem Dateinamen (klein) oder null */
export const extensionOf = (name) => { const m = /\.([A-Za-z0-9]{1,5})$/.exec(text(name)); return m ? m[1].toLowerCase() : null; };
export const mimeFor = (name) => MIME[extensionOf(name)] ?? null;

/** KB-Eingabe („240“ oder „1,5“) → Bytes; sonst null */
export function kbToBytes(input) {
  const r = parseDecimal(text(input), 1);
  return r.ok && r.value > 0 ? Math.round((r.value / 10) * 1024) : null;
}
export function formatSize(bytes) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toLocaleString('de-DE', { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(bytes / 1024)).toLocaleString('de-DE')} KB`;
}

export function validateDocument(v) {
  const e = {};
  if (!text(v.title)) e.title = 'Bitte einen Titel eingeben.';
  else if (text(v.title).length > 120) e.title = 'Höchstens 120 Zeichen.';
  if (!DOC_TYPE[v.doc_type]) e.doc_type = 'Bitte eine Art wählen.';
  const name = text(v.file_name);
  if (!name) e.file_name = 'Bitte den Dateinamen eingeben, z. B. beleg-tierarzt.pdf.';
  else if (name.length > 120 || /[\\/:*?"<>|]/.test(name)) e.file_name = 'Bitte einen gültigen Dateinamen ohne Sonderzeichen wie / \\ : * ? " < > | eingeben (höchstens 120 Zeichen).';
  else if (!mimeFor(name)) e.file_name = 'Diese Endung wird nicht unterstützt. Erlaubt: pdf, jpg, jpeg, png, webp, docx, xlsx, txt.';
  const bytes = kbToBytes(v.size_kb);
  if (bytes === null) e.size_kb = 'Bitte die Größe in KB eingeben, z. B. 240.';
  else if (bytes > MAX_SIZE_KB * 1024) e.size_kb = 'Höchstens 10 MB (10240 KB).';
  return e;
}

export function buildDocumentRecord(v) {
  return { title: text(v.title), doc_type: v.doc_type, file_name: text(v.file_name), mime_type: mimeFor(v.file_name), size_bytes: kbToBytes(v.size_kb), storage_path: null };
}

/** Ziel einer Zuordnung: { kind, id } aus einer document_links-Zeile */
export function linkTarget(link) {
  for (const [kind, f] of Object.entries(LINK_FIELD)) if (link[f]) return { kind, id: link[f] };
  return link.service_entry_id ? { kind: 'service_entry', id: link.service_entry_id } : null;
}
export const linkRecord = (documentId, kind, id) => ({ document_id: documentId, horse_id: null, customer_id: null, tournament_id: null, service_entry_id: null, invoice_id: null, [LINK_FIELD[kind]]: id });

/** Zuordnung prüfen: Ziel muss existieren, doppelt verboten */
export function validateLink({ kind, id }, { documentId, links, targets }) {
  if (!LINK_KIND[kind]) return { kind: 'Bitte wählen, wozu das Dokument gehört.' };
  if (!id || !targets[kind]?.some((t) => t.id === id)) return { target: 'Bitte auswählen.' };
  if (links.some((l) => l.document_id === documentId && linkTarget(l)?.kind === kind && linkTarget(l).id === id)) return { target: 'Diese Zuordnung gibt es schon.' };
  return {};
}

/** Darf das Dokument gelöscht werden? refs: Zeilen, die per Spalte darauf verweisen */
export function documentDeletability(documentId, { expenses, horses, entries }) {
  const n = expenses.filter((x) => x.receipt_document_id === documentId).length + entries.filter((x) => x.receipt_document_id === documentId).length + horses.filter((x) => x.photo_document_id === documentId).length;
  return n ? { ok: false, reason: 'Das Dokument wird als Beleg oder Profilbild verwendet und lässt sich nicht löschen.' } : { ok: true };
}
