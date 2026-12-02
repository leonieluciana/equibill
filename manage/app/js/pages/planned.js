/* pages/planned.js – Platzhalter für Bereiche, die noch nicht umgesetzt sind.
   Klar als „Geplant“ gekennzeichnet, damit nichts als verfügbar erscheint. */
import { h, mount } from '../ui/dom.js';
import { icon } from '../ui/icons.js';

export async function render(main, { item }) {
  mount(main,
    h('header', { class: 'page-head' },
      h('div', {},
        h('p', { class: 'eyebrow' }, h('span', { class: 'badge badge--planned', text: `Geplant · Runde ${item.round}` })),
        h('h1', { class: 'page-title', tabindex: '-1', text: item.label }),
      ),
    ),
    h('section', { class: 'empty card', 'aria-labelledby': 'planned-title' },
      h('span', { class: 'empty__icon' }, icon(item.icon)),
      h('h2', { id: 'planned-title', class: 'empty__title', text: 'Dieser Bereich ist noch nicht umgesetzt.' }),
      h('p', { class: 'empty__text', text: 'Geplant für diesen Bereich:' }),
      h('ul', { class: 'empty__list' }, item.plan.map((p) => h('li', { text: p }))),
      h('a', { class: 'btn btn--ghost', href: '#/uebersicht' }, 'Zur Übersicht', icon('arrow')),
    ),
  );
}
