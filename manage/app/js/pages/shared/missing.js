/* pages/shared/missing.js – Datensatz nicht gefunden (z. B. nach Zurücksetzen der Demodaten) */
import { h, mount } from '../../ui/dom.js';
import { pageHead, button } from '../../ui/components.js';

export function renderMissing(main, { what, back }) {
  mount(main,
    pageHead({ title: `${what} nicht gefunden`, back }),
    h('p', { class: 'muted', text: 'Der Eintrag existiert nicht (mehr). Das passiert zum Beispiel nach dem Zurücksetzen der Demodaten.' }),
    h('p', {}, button({ label: back.label, href: back.href, variant: 'primary' })));
}
