/* =====================================================================
   ui/form.js – Formularfelder mit verständlichen Fehlermeldungen
   - Jedes Feld hat ein sichtbares Label, optional einen Hinweis.
   - Fehler stehen direkt am Feld (aria-invalid, aria-describedby) und
     zusätzlich gesammelt oben im Formular; die Liste bekommt den Fokus.
   - Geprüft wird nicht vom Browser (novalidate), sondern mit unseren
     deutschen Regeln aus domain/validation.js.
   ===================================================================== */
import { h } from './dom.js';

const fieldId = (formId, name) => `${formId}-${name}`;

/**
 * Ein Feld erzeugen.
 * @param {string} formId
 * @param {object} f  { name, label, type: text|date|email|tel|select|textarea|checkbox,
 *                      value, checked, options:[{value,label}], required, hint,
 *                      inputmode, autocomplete, placeholder, maxlength, rows, wide }
 */
export function field(formId, f) {
  const id = fieldId(formId, f.name);
  const hintId = f.hint ? `${id}-hint` : null;
  const errorId = `${id}-error`;
  const common = {
    id, name: f.name, class: 'input',
    'aria-describedby': [hintId, errorId].filter(Boolean).join(' '),
    'aria-required': f.required ? 'true' : null,
    disabled: f.disabled ? true : null, // gesperrt, bleibt aber in form.elements lesbar
  };
  const hint = f.hint ? h('p', { id: hintId, class: 'field__hint', text: f.hint }) : null;
  const error = h('p', { id: errorId, class: 'field__error', hidden: true });
  const wrapClass = `field${f.wide ? ' field--full' : ''}${f.type === 'checkbox' ? ' field--check' : ''}`;

  if (f.type === 'checkbox') {
    return h('div', { class: wrapClass, dataset: { field: f.name } },
      h('input', { ...common, class: 'checkbox', type: 'checkbox', checked: f.checked ? true : null }),
      h('label', { class: 'field__label', for: id, text: f.label }),
      hint, error);
  }

  let control;
  if (f.type === 'select') {
    control = h('select', common, f.options.map((o) =>
      h('option', { value: o.value, selected: String(o.value) === String(f.value ?? '') ? true : null, text: o.label })));
  } else if (f.type === 'textarea') {
    control = h('textarea', { ...common, rows: f.rows ?? 4, maxlength: f.maxlength ?? null }, f.value ?? '');
  } else {
    control = h('input', {
      ...common, type: f.type ?? 'text', value: f.value ?? '',
      inputmode: f.inputmode ?? null, autocomplete: f.autocomplete ?? 'off',
      placeholder: f.placeholder ?? null, maxlength: f.maxlength ?? null,
    });
  }
  return h('div', { class: wrapClass, dataset: { field: f.name } },
    h('label', { class: 'field__label', for: id },
      f.label, f.required ? h('span', { class: 'field__req', 'aria-hidden': 'true', text: ' *' }) : null),
    control, hint, error);
}

/** Abschnitt im Formular (fieldset mit Überschrift) */
export function fieldset(legend, ...fields) {
  return h('fieldset', { class: 'form-section' },
    h('legend', { class: 'form-section__title', text: legend }),
    h('div', { class: 'form-grid' }, fields));
}

/** Leere Fehlerliste (wird bei Fehlern gefüllt und angezeigt) */
export function errorSummary() {
  return h('div', { class: 'form-errors', tabindex: '-1', hidden: true });
}

/** Alle Werte eines Formulars als Objekt (Texte ohne Leerzeichen am Rand) */
export function readValues(form) {
  const values = {};
  for (const el of form.elements) {
    if (!el.name || el.type === 'submit' || el.type === 'button') continue;
    values[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim();
  }
  return values;
}

/** Fehler entfernen */
export function clearErrors(form, summary) {
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  form.querySelectorAll('.field__error').forEach((el) => { el.hidden = true; el.textContent = ''; });
  if (summary) { summary.hidden = true; summary.replaceChildren(); }
}

/**
 * Fehler anzeigen. errors = { feldname: 'Meldung' }; der Schlüssel '_form'
 * steht nur in der Übersicht (Fehler, die kein einzelnes Feld betreffen).
 */
export function showErrors(form, errors, summary) {
  clearErrors(form, summary);
  const formId = form.id;
  const items = [];
  for (const [name, message] of Object.entries(errors)) {
    const control = form.querySelector(`#${CSS.escape(fieldId(formId, name))}`);
    const errorEl = form.querySelector(`#${CSS.escape(`${fieldId(formId, name)}-error`)}`);
    if (control && errorEl) {
      control.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.hidden = false;
      const label = form.querySelector(`label[for="${CSS.escape(control.id)}"]`)?.firstChild?.textContent ?? name;
      items.push(h('li', {}, h('button', {
        type: 'button', class: 'form-errors__link',
        onclick: () => control.focus(),
      }, `${label}: ${message}`)));
    } else {
      items.push(h('li', { text: message }));
    }
  }
  if (!summary) return;
  summary.append(
    h('p', { class: 'form-errors__title', text: items.length === 1 ? 'Bitte prüfe diese Angabe:' : `Bitte prüfe diese ${items.length} Angaben:` }),
    h('ul', {}, items));
  summary.hidden = false;
  summary.focus();
}

/** Feld nachträglich ein- oder ausblenden (z. B. abweichender Rechnungsempfänger) */
export function toggleField(form, name, visible) {
  const wrap = form.querySelector(`[data-field="${name}"]`);
  if (wrap) wrap.hidden = !visible;
}
