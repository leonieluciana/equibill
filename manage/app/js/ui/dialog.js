/* =====================================================================
   ui/dialog.js – Bestätigungsdialog mit dem eingebauten <dialog>-Element
   (Fokus bleibt im Dialog, Escape schließt – das kann der Browser selbst).
   confirmDialog({...}) gibt ein Promise<boolean> zurück.
   ===================================================================== */
import { h } from './dom.js';

export function confirmDialog({ title, message, confirmLabel = 'Bestätigen', danger = false }) {
  return new Promise((resolve) => {
    const titleId = `dlg-${Date.now()}`;
    const dialog = h('dialog', { class: 'dialog', 'aria-labelledby': titleId },
      h('form', { method: 'dialog', class: 'dialog__body' },
        h('h2', { id: titleId, class: 'dialog__title', text: title }),
        h('p', { class: 'dialog__text', text: message }),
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
