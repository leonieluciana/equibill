/* pages/shared/notes.js – Notizen zu Pferd oder Kunde bearbeiten */
import { h } from '../../ui/dom.js';
import { card } from '../../ui/components.js';
import { field, errorSummary, readValues, showErrors, clearErrors } from '../../ui/form.js';
import { toast } from '../../ui/toast.js';

/**
 * @param {object} p
 * @param {string} p.id       eindeutiger Name für das Formular
 * @param {string} p.notes
 * @param {(notes:string)=>Promise<{errors?:object}>} p.onSave
 */
export function notesCard({ id, notes, onSave, focus = false, hint }) {
  const formId = `notes-${id}`;
  const summary = errorSummary();
  const form = h('form', { id: formId, class: 'notes-form', novalidate: true },
    summary,
    field(formId, { name: 'notes', label: 'Notizen', type: 'textarea', rows: 8, value: notes, maxlength: 2000, wide: true, hint: hint ?? 'Nur für dich sichtbar, erscheint nicht auf Rechnungen. Höchstens 2000 Zeichen.' }),
    h('div', { class: 'form-actions' }, h('button', { type: 'submit', class: 'btn btn--primary', text: 'Notizen speichern' })));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const result = await onSave(readValues(form).notes);
    if (result?.errors) { showErrors(form, result.errors, summary); return; }
    clearErrors(form, summary);
    toast('Notizen gespeichert.');
  });
  return card({ title: 'Notizen', id: `notes-${id}`, focus }, form);
}
