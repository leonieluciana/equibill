/* =====================================================================
   pages/shared/documents.js – Karte „Dokumente“ für Pferd, Kunde, Turnier
   und gemeinsame Formularfelder. Nur Angaben, keine Dateien (Runde 6).
   Entfernen löst nur die Zuordnung; gelöscht wird auf #/dokumente.
   ===================================================================== */
import { h } from '../../ui/dom.js';
import { button, card, dataTable, emptyState } from '../../ui/components.js';
import { field } from '../../ui/form.js';
import { formDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { DOC_TYPE, LINK_KIND, formatSize, linkTarget } from '../../domain/documents.js';
import * as api from '../../services/documents.js';

/** Felder Titel, Art, Dateiname, Größe (auch für #/dokumente) */
export function documentFields(formId, v) {
  return [
    field(formId, { name: 'title', label: 'Titel', value: v.title, maxlength: 120, required: true, wide: true }),
    field(formId, { name: 'doc_type', label: 'Art', type: 'select', value: v.doc_type, options: Object.entries(DOC_TYPE).map(([value, label]) => ({ value, label })) }),
    field(formId, { name: 'file_name', label: 'Dateiname', value: v.file_name, maxlength: 120, required: true, hint: 'z. B. beleg-tierarzt.pdf' }),
    field(formId, { name: 'size_kb', label: 'Größe in KB', value: v.size_kb, inputmode: 'decimal', maxlength: 7, required: true, hint: 'Höchstens 10 MB (10240 KB).' }),
  ];
}
export const EMPTY_DOC = { title: '', doc_type: 'receipt', file_name: '', size_kb: '' };

/**
 * @param {object} p
 * @param {'horse'|'customer'|'tournament'} p.kind
 * @param {string} p.id        Id des Pferdes, Kunden oder Turniers
 * @param {string} p.name      Anzeigename für Texte
 * @param {Function} p.onChange  neu zeichnen
 */
export async function documentsCard({ kind, id, name, onChange, focus = false, cardId = 'dokumente' }) {
  const d = await api.loadDocumentData();
  const mine = d.links.filter((l) => { const t = linkTarget(l); return t && t.kind === kind && t.id === id; });
  const docs = mine.map((l) => ({ link: l, doc: d.documents.find((x) => x.id === l.document_id) })).filter((x) => x.doc)
    .sort((a, b) => b.doc.uploaded_at.localeCompare(a.doc.uploaded_at));
  const linkedIds = new Set(mine.map((l) => l.document_id));
  const free = d.documents.filter((x) => !linkedIds.has(x.id)).sort((a, b) => a.title.localeCompare(b.title, 'de'));
  const done = (msg) => { toast(msg); onChange(); };

  const create = async () => {
    const ok = await formDialog({
      title: 'Dokument anlegen', submitLabel: 'Anlegen',
      intro: `Wird ${LINK_KIND[kind]} „${name}“ zugeordnet. Es werden nur Angaben gespeichert, keine Datei (Demo).`,
      fields: (formId) => documentFields(formId, EMPTY_DOC),
      onSubmit: async (values) => {
        const res = await api.saveDocument(null, values);
        if (res.errors) return res;
        const link = await api.addLink(res.row.id, { kind, id });
        return link.errors ? { errors: { _form: Object.values(link.errors)[0] } } : link;
      },
    });
    if (ok) done('Das Dokument wurde angelegt und zugeordnet.');
  };
  const assign = async () => {
    if (!free.length) { await infoDialog({ title: 'Keine weiteren Dokumente', message: 'Alle vorhandenen Dokumente sind schon zugeordnet. Lege ein neues Dokument an.' }); return; }
    const ok = await formDialog({
      title: 'Vorhandenes Dokument zuordnen', submitLabel: 'Zuordnen',
      fields: (formId) => [field(formId, { name: 'document_id', label: 'Dokument', type: 'select', value: '', required: true, wide: true, options: [{ value: '', label: 'Bitte wählen' }, ...free.map((x) => ({ value: x.id, label: `${x.title} (${x.file_name})` }))] })],
      onSubmit: async (values) => {
        if (!values.document_id) return { errors: { document_id: 'Bitte ein Dokument wählen.' } };
        const res = await api.addLink(values.document_id, { kind, id });
        return res.errors ? { errors: { document_id: Object.values(res.errors)[0] } } : res;
      },
    });
    if (ok) done('Das Dokument wurde zugeordnet.');
  };
  const unlink = async (x) => {
    const res = await api.removeLink(x.link.id);
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); return; }
    done(`Zuordnung zu „${x.doc.title}“ entfernt. Das Dokument selbst bleibt erhalten.`);
  };

  return card({ title: 'Dokumente', id: cardId, focus,
    actions: [button({ label: 'Dokument anlegen', small: true, variant: 'primary', iconName: 'plus', onClick: create }), button({ label: 'Vorhandenes zuordnen', small: true, onClick: assign })],
    foot: 'Demo: Es werden nur Angaben gespeichert, keine Dateien. Alle Dokumente verwaltest du unter „Dokumente“.' },
    docs.length ? dataTable({
      caption: `Dokumente zu ${name}`,
      columns: [{ label: 'Dokument' }, { label: 'Art', optional: true }, { label: 'Aktion' }],
      rows: docs.map((x) => [
        h('span', {}, h('strong', { text: x.doc.title }), h('br'), h('span', { class: 'muted', text: `${x.doc.file_name} · ${formatSize(x.doc.size_bytes)}` })),
        DOC_TYPE[x.doc.doc_type],
        (() => { const b = button({ label: 'Zuordnung entfernen', small: true, variant: 'quiet', onClick: () => unlink(x) }); b.setAttribute('aria-label', `Zuordnung entfernen: ${x.doc.title}`); return b; })(),
      ]),
    }) : emptyState({ iconName: 'folder', title: 'Noch keine Dokumente', text: `Ordne Belege, Verträge oder Fotos zu ${name} zu.` }));
}
