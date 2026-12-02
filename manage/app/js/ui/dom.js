/* =====================================================================
   ui/dom.js – Elemente sicher erzeugen
   h('p', { class: 'x' }, 'Text') erzeugt <p class="x">Text</p>.
   Texte werden IMMER als Textknoten eingesetzt (nie innerHTML), damit
   eingegebene Daten nicht als HTML ausgeführt werden können.
   ===================================================================== */

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'text') el.textContent = value;
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else el.setAttribute(key, value === true ? '' : String(value));
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/** Inhalt eines Elements vollständig ersetzen */
export function mount(el, ...children) {
  el.replaceChildren();
  append(el, children);
}
