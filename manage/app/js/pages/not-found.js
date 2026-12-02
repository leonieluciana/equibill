/* pages/not-found.js – unbekannte Adresse */
import { h, mount } from '../ui/dom.js';

export async function render(main) {
  mount(main,
    h('h1', { class: 'page-title', tabindex: '-1', text: 'Seite nicht gefunden' }),
    h('p', { class: 'muted', text: 'Diese Adresse gibt es in EquiBill Manage nicht.' }),
    h('p', {}, h('a', { class: 'btn btn--primary', href: '#/uebersicht', text: 'Zur Übersicht' })),
  );
}
