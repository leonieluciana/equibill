/* =====================================================================
   services/documents.js – Dokumente (nur Angaben) und Zuordnungen speichern
   Es wird keine Datei gelesen oder gespeichert (DATA_MODEL.md, Kap. 4.19).
   ===================================================================== */
import * as store from '../data/store.js';
import * as rules from '../domain/documents.js';
import { customerName } from '../domain/labels.js';

export async function loadDocumentData() {
  const d = await store.snapshot(['documents', 'document_links', 'horses', 'customers', 'tournaments', 'invoices', 'expenses', 'service_entries']);
  const targets = {
    horse: d.horses.map((x) => ({ id: x.id, label: x.name })),
    customer: d.customers.map((x) => ({ id: x.id, label: customerName(x) })),
    tournament: d.tournaments.map((x) => ({ id: x.id, label: x.name })),
    invoice: d.invoices.filter((x) => x.status !== 'draft').map((x) => ({ id: x.id, label: x.invoice_number })),
  };
  return { documents: d.documents, links: d.document_links, targets, expenses: d.expenses, horses: d.horses, entries: d.service_entries, allInvoices: d.invoices };
}

/** Dokument anlegen (id leer) oder ändern. @returns {{errors}|{row}} */
export async function saveDocument(id, values) {
  const errors = rules.validateDocument(values);
  if (Object.keys(errors).length) return { errors };
  if (id && !(await store.get('documents', id))) return { errors: { _form: 'Dieses Dokument gibt es nicht mehr.' } };
  const record = rules.buildDocumentRecord(values);
  const row = id ? await store.update('documents', id, record) : await store.insert('documents', { ...record, uploaded_at: new Date().toISOString() });
  return { row };
}

export async function addLink(documentId, values) {
  const d = await loadDocumentData();
  if (!d.documents.some((x) => x.id === documentId)) return { errors: { _form: 'Dieses Dokument gibt es nicht mehr.' } };
  const errors = rules.validateLink(values, { documentId, links: d.links, targets: d.targets });
  if (Object.keys(errors).length) return { errors };
  return { row: await store.insert('document_links', rules.linkRecord(documentId, values.kind, values.id)) };
}

export async function removeLink(linkId) {
  if (!(await store.get('document_links', linkId))) return { errors: { _form: 'Diese Zuordnung gibt es nicht mehr.' } };
  await store.remove('document_links', linkId);
  return { ok: true };
}

/** Dokument samt seiner Zuordnungen löschen (nur wenn kein Beleg/Profilbild verweist) */
export async function deleteDocument(id) {
  const d = await loadDocumentData();
  const check = rules.documentDeletability(id, d);
  if (!check.ok) return { errors: { _form: check.reason } };
  for (const l of d.links.filter((x) => x.document_id === id)) await store.remove('document_links', l.id);
  await store.remove('documents', id);
  return { ok: true };
}
