/* =====================================================================
   ui/dialog.js – Dialoge mit dem eingebauten <dialog>-Element
   (Fokus bleibt im Dialog, Escape schließt – das kann der Browser selbst).
   confirmDialog → Promise<boolean>   (Ja/Nein-Frage)
   formDialog    → Promise<boolean>   (kleines Formular, true = gespeichert)
   ===================================================================== */
import { h } from './dom.js';
import { readValues, showErrors, errorSummary } from './form.js';

let counter = 0;

export function confirmDialog({ title, message, details = [], confirmLabel = 'Bestätigen', danger = false }) {
  return new Promise((resolve) => {
    const titleId = `dlg-${++counter}`;
    const dialog = h('dialog', { class: 'dialog', 'aria-labelledby': titleId },
      h('form', { method: 'dialog', class: 'dialog__body' },
        h('h2', { id: titleId, class: 'dialog__title', text: title }),
        h('p', { class: 'dialog__text', text: message }),
        details.length ? h('ul', { class: 'dialog__list' }, details.map((d) => h('li', { text: d }))) : null,
        h('div', { class: 'dialog__actions' },
          h('button', { class: 'btn btn--ghost', value: 'cancel', text: 'Abbrechen' }),
          h('button', { class: `btn ${danger ? 'btn--danger' : 'btn--primary'}`, value: 'ok', text: confirmLabel }),
        ),
      ),
    );
    dialog.addEventListener('close', () => {
      resolve(dialog.returnValue === 'ok');
      dialog.remove();
    });
    document.body.append(dialog);
    dialog.showModal();
    dialog.querySelector('button[value="cancel"]').focus(); // sichere Wahl vorauswählen
  });
}

/** Nur eine Information mit „OK“ (z. B. warum etwas gerade nicht geht) */
export function infoDialog({ title, message, details = [] }) {
  return new Promise((resolve) => {
    const titleId = `dlg-${++counter}`;
    const dialog = h('dialog', { class: 'dialog', 'aria-labelledby': titleId },
      h('form', { method: 'dialog', class: 'dialog__body' },
        h('h2', { id: titleId, class: 'dialog__title', text: title }),
        h('p', { class: 'dialog__text', text: message }),
        details.length ? h('ul', { class: 'dialog__list' }, details.map((d) => h('li', { text: d }))) : null,
        h('div', { class: 'dialog__actions' }, h('button', { class: 'btn btn--primary', value: 'ok', text: 'Verstanden' }))));
    dialog.addEventListener('close', () => { resolve(); dialog.remove(); });
    document.body.append(dialog);
    dialog.showModal();
  });
}

/**
 * Formular im Dialog.
 * @param {object} p
 * @param {string} p.title
 * @param {string} [p.intro]   Erklärsatz unter der Überschrift
 * @param {(formId:string)=>Node[]} p.fields  erzeugt die Felder (mit ui/form.js)
 * @param {string} p.submitLabel
 * @param {(values:object)=>Promise<{errors?:object}|void>} p.onSubmit
 *        gibt Fehler zurück (Dialog bleibt offen) oder nichts (Dialog schließt)
 */
export function formDialog({ title, intro, fields, submitLabel = 'Speichern', onSubmit }) {
  return new Promise((resolve) => {
    const formId = `dlgform-${++counter}`;
    const titleId = `${formId}-title`;
    const summary = errorSummary();
    let saved = false;
    const form = h('form', { id: formId, class: 'dialog__body', novalidate: true },
      h('h2', { id: titleId, class: 'dialog__title', text: title }),
      intro ? h('p', { class: 'dialog__text', text: intro }) : null,
      summary,
      h('div', { class: 'form-grid' }, fields(formId)),
      h('div', { class: 'dialog__actions' },
        h('button', { type: 'button', class: 'btn btn--ghost', text: 'Abbrechen', onclick: () => dialog.close() }),
        h('button', { type: 'submit', class: 'btn btn--primary', text: submitLabel })));
    const dialog = h('dialog', { class: 'dialog dialog--form', 'aria-labelledby': titleId }, form);

    form.addEventListener('submit', async (event) => {
      event.preventDefault(); // nichts wird gesendet – alles bleibt im Browser
      const result = await onSubmit(readValues(form));
      if (result?.errors && Object.keys(result.errors).length) {
        showErrors(form, result.errors, summary);
        return;
      }
      saved = true;
      dialog.close();
    });
    dialog.addEventListener('close', () => { resolve(saved); dialog.remove(); });
    document.body.append(dialog);
    dialog.showModal();
    form.querySelector('.input')?.focus();
  });
}
