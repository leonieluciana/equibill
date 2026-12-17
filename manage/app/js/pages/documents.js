/* =====================================================================
   pages/documents.js – Dokumente (Runde 6, Schritt 3)
   NUR ANGABEN: Titel, Art, Dateiname, Größe und Zuordnungen. Es wird keine
   Datei hochgeladen, gelesen oder gespeichert (echte Dateien: spätere Version).
   ===================================================================== */
import { h, mount } from '../ui/dom.js';
import { pageHead, button, badge, card, dataTable, emptyState, searchField, selectFilter } from '../ui/components.js';
import { field } from '../ui/form.js';
import { formDialog, confirmDialog, infoDialog } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { formatDate } from '../core/dates.js';
import { DOC_TYPE, LINK_KIND, formatSize, linkTarget } from '../domain/documents.js';
import * as api from '../services/documents.js';

const state = { q: '', type: '', link: '' }; // Filter bleiben beim Neuzeichnen erhalten

export async function render(main, { rerender }) {
  const d = await api.loadDocumentData();
  const labelOf = (link) => {
    const t = linkTarget(link);
    if (!t) return null;
    if (t.kind === 'service_entry') return { kind: 'Leistung', label: 'Leistung' };
    const hit = d.targets[t.kind]?.find((x) => x.id === t.id);
    return { kind: LINK_KIND[t.kind], label: hit ? hit.label : 'nicht mehr vorhanden', gone: !hit };
  };
  const linksOf = (doc) => d.links.filter((l) => l.document_id === doc.id).map((l) => ({ link: l, ...labelOf(l) })).filter((x) => x.kind);

  const fail = (res) => infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') });
  const done = (msg) => { toast(msg); rerender(); };

  const editDoc = async (doc) => {
    const v = doc ? { title: doc.title, doc_type: doc.doc_type, file_name: doc.file_name, size_kb: String(Math.round(doc.size_bytes / 1024)) } : { title: '', doc_type: 'receipt', file_name: '', size_kb: '' };
    const ok = await formDialog({
      title: doc ? 'Dokument bearbeiten' : 'Dokument anlegen', submitLabel: doc ? 'Speichern' : 'Anlegen',
      intro: 'Es werden nur Angaben gespeichert. Die Datei selbst wird nicht hochgeladen (Demo).',
      fields: (formId) => [
        field(formId, { name: 'title', label: 'Titel', value: v.title, maxlength: 120, required: true, wide: true }),
        field(formId, { name: 'doc_type', label: 'Art', type: 'select', value: v.doc_type, options: Object.entries(DOC_TYPE).map(([value, label]) => ({ value, label })) }),
        field(formId, { name: 'file_name', label: 'Dateiname', value: v.file_name, maxlength: 120, required: true, hint: 'z. B. beleg-tierarzt.pdf' }),
        field(formId, { name: 'size_kb', label: 'Größe in KB', value: v.size_kb, inputmode: 'decimal', maxlength: 7, required: true, hint: 'Höchstens 10 MB (10240 KB).' }),
      ],
      onSubmit: (values) => api.saveDocument(doc?.id ?? null, values),
    });
    if (ok) done(doc ? 'Das Dokument wurde gespeichert.' : 'Das Dokument wurde angelegt.');
  };

  const addLink = async (doc) => {
    const ok = await formDialog({
      title: `Zuordnung hinzufügen: ${doc.title}`, submitLabel: 'Zuordnen',
      fields: (formId) => [
        field(formId, { name: 'target', label: 'Gehört zu', type: 'select', value: '', wide: true, required: true, options: [{ value: '', label: 'Bitte wählen' }, ...flat(d.targets)], hint: 'Pferde, Kunden, Turniere und fertige Rechnungen' }),
      ],
      onSubmit: async (values) => {
        const [kind, ...rest] = values.target.split(':');
        const res = await api.addLink(doc.id, { kind, id: rest.join(':') });
        return res.errors ? { errors: { target: Object.values(res.errors)[0] } } : res;
      },
    });
    if (ok) done('Die Zuordnung wurde hinzugefügt.');
  };
  const removeDoc = async (doc) => {
    const ok = await confirmDialog({ title: 'Dokument löschen?', message: `„${doc.title}“ und seine Zuordnungen werden gelöscht. Das lässt sich nicht rückgängig machen.`, confirmLabel: 'Löschen', danger: true });
    if (!ok) return;
    const res = await api.deleteDocument(doc.id);
    if (res.errors) return fail(res);
    done('Das Dokument wurde gelöscht.');
  };
  const dropLink = async (doc, l) => {
    const res = await api.removeLink(l.link.id);
    if (res.errors) return fail(res);
    done(`Zuordnung zu ${l.kind} „${l.label}“ entfernt.`);
  };

  /* ----- Liste mit Filtern ----- */
  const rows = d.documents.map((doc) => ({ doc, links: linksOf(doc) })).sort((a, b) => b.doc.uploaded_at.localeCompare(a.doc.uploaded_at));
  const list = h('div', {});
  const draw = () => {
    const q = state.q.trim().toLocaleLowerCase('de');
    const shown = rows.filter(({ doc, links }) =>
      (!state.type || doc.doc_type === state.type)
      && (!state.link || (state.link === 'none' ? !links.length : links.some((l) => l.kind === LINK_KIND[state.link])))
      && (!q || `${doc.title} ${doc.file_name}`.toLocaleLowerCase('de').includes(q)));
    list.replaceChildren(shown.length ? dataTable({
      caption: 'Dokumente',
      columns: [{ label: 'Dokument' }, { label: 'Art', optional: true }, { label: 'Zuordnung' }, { label: 'Angelegt', optional: true }, { label: 'Aktionen' }],
      rows: shown.map(({ doc, links }) => [
        h('span', {}, h('strong', { text: doc.title }), h('br'), h('span', { class: 'muted', text: `${doc.file_name} · ${formatSize(doc.size_bytes)}` })),
        DOC_TYPE[doc.doc_type],
        links.length ? h('span', { class: 'chip-list' }, links.map((l) => h('span', { class: 'chip' },
          `${l.kind}: ${l.label}`,
          h('button', { type: 'button', class: 'chip__x', 'aria-label': `Zuordnung zu ${l.kind} ${l.label} entfernen`, onclick: () => dropLink(doc, l) }, '×')))) : badge('Nicht zugeordnet', 'warn'),
        formatDate(doc.uploaded_at.slice(0, 10)),
        h('span', { class: 'row-actions' },
          ...[['Zuordnen', () => addLink(doc)], ['Bearbeiten', () => editDoc(doc)], ['Löschen', () => removeDoc(doc)]].map(([label, fn]) => {
            const b = button({ label, small: true, variant: 'quiet', onClick: fn }); b.setAttribute('aria-label', `${label}: ${doc.title}`); return b; })),
      ]),
    }) : emptyState({ iconName: 'folder', title: rows.length ? 'Keine Treffer' : 'Noch keine Dokumente', text: rows.length ? 'Ändere die Suche oder die Filter.' : 'Lege das erste Dokument an: Belege, Verträge, Fotos. Es werden nur Angaben gespeichert, keine Dateien.' }));
  };

  mount(main,
    pageHead({ title: 'Dokumente', sub: 'Belege, Verträge und Fotos Pferden, Kunden, Turnieren und Rechnungen zuordnen', actions: [button({ label: 'Dokument anlegen', variant: 'primary', iconName: 'plus', onClick: () => editDoc(null) })] }),
    h('p', { class: 'notice notice--info' }, 'Demo: Hier werden nur Angaben zu Dokumenten verwaltet (Titel, Art, Dateiname, Größe, Zuordnung). Es wird keine Datei hochgeladen oder gespeichert. Echte Dateien, Texterkennung und automatische Zuordnung sind für eine spätere Version geplant.'),
    card({ title: 'Alle Dokumente', id: 'doc-list' },
      h('div', { class: 'toolbar' },
        searchField('doc-q', 'Dokumente suchen', 'Titel oder Dateiname', state.q, (v) => { state.q = v; draw(); }),
        selectFilter('doc-type', 'Art', state.type, [['', 'Alle Arten'], ...Object.entries(DOC_TYPE)], (v) => { state.type = v; draw(); }),
        selectFilter('doc-link', 'Zuordnung', state.link, [['', 'Alle'], ['none', 'Nicht zugeordnet'], ...Object.entries(LINK_KIND)], (v) => { state.link = v; draw(); })),
      list));
  draw();
}

/** Alle Ziele für die Auswahl: „Pferd: Amira“ usw. */
function flat(targets) {
  return Object.entries(targets).flatMap(([kind, list]) => list.map((t) => ({ value: `${kind}:${t.id}`, label: `${LINK_KIND[kind]}: ${t.label}` }))).sort((a, b) => a.label.localeCompare(b.label, 'de'));
}
