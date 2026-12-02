/* =====================================================================
   ui/layout.js – Sidebar und Kopfzeile
   - Desktop (ab 900 px): feste Sidebar, einklappbar (Zustand bleibt gemerkt)
   - darunter: Sidebar als Schublade, Menüknopf in der Kopfzeile
   ===================================================================== */
import { h, mount } from './dom.js';
import { icon } from './icons.js';
import { NAV, NAV_FOOTER, UI_KEY } from '../config.js';

const DESKTOP = window.matchMedia('(min-width: 900px)');

function readUi() {
  try { return JSON.parse(localStorage.getItem(UI_KEY)) ?? {}; } catch { return {}; }
}
function writeUi(state) {
  try { localStorage.setItem(UI_KEY, JSON.stringify(state)); } catch { /* nur Komfort */ }
}

function navLink(item) {
  return h('a', { class: 'nav__link', href: `#/${item.route}`, dataset: { route: item.route }, title: item.label },
    icon(item.icon),
    h('span', { class: 'nav__label', text: item.label }),
    item.round ? h('span', { class: 'nav__soon', text: 'geplant' }) : null,
  );
}

/**
 * Sidebar füllen und Bedienung anbinden.
 * @param {{organization:object, user:object}} ctx
 */
export function renderLayout({ organization, user }) {
  const app = document.querySelector('.app');
  const sidebar = document.getElementById('sidebar');

  mount(document.getElementById('nav'), NAV.map((item) => h('li', {}, navLink(item))));
  mount(document.getElementById('nav-footer'),
    NAV_FOOTER.filter((i) => i.route !== 'profil').map((item) => h('li', {}, navLink(item))),
    h('li', {},
      h('a', { class: 'profile', href: '#/profil', dataset: { route: 'profil' }, title: 'Benutzerprofil' },
        h('span', { class: 'profile__avatar', 'aria-hidden': 'true', text: initials(user.display_name) }),
        h('span', { class: 'profile__text' },
          h('span', { class: 'profile__name', text: user.display_name }),
          h('span', { class: 'profile__org', text: organization.name }),
        ),
      ),
    ),
  );

  // Einklappen (nur Desktop)
  const collapseBtn = document.getElementById('collapse');
  const setCollapsed = (collapsed) => {
    app.classList.toggle('is-collapsed', collapsed);
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    collapseBtn.setAttribute('aria-label', collapsed ? 'Navigation ausklappen' : 'Navigation einklappen');
    mount(collapseBtn, icon(collapsed ? 'expand' : 'collapse'));
  };
  setCollapsed(Boolean(readUi().collapsed));
  collapseBtn.addEventListener('click', () => {
    const collapsed = !app.classList.contains('is-collapsed');
    setCollapsed(collapsed);
    writeUi({ ...readUi(), collapsed });
  });

  // Schublade (Handy/Tablet hochkant)
  const menuBtn = document.getElementById('menu');
  const backdrop = document.getElementById('backdrop');
  const setOpen = (open) => {
    app.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    // geschlossene Schublade aus Tab-Reihenfolge und Vorlesen nehmen
    if (DESKTOP.matches) sidebar.removeAttribute('inert');
    else sidebar.toggleAttribute('inert', !open);
    if (open) sidebar.querySelector('a')?.focus({ preventScroll: true }); // ohne Mitscrollen, die Schublade fährt noch herein
  };
  setOpen(false);
  mount(menuBtn, icon('menu'));
  menuBtn.addEventListener('click', () => setOpen(!app.classList.contains('is-open')));
  backdrop.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && app.classList.contains('is-open')) { setOpen(false); menuBtn.focus(); }
  });
  sidebar.addEventListener('click', (e) => { if (e.target.closest('a') && !DESKTOP.matches) setOpen(false); });
  DESKTOP.addEventListener('change', () => setOpen(false));
}

/** Aktiven Menüpunkt markieren (aria-current) */
export function setActiveRoute(route) {
  document.querySelectorAll('[data-route]').forEach((a) => {
    if (a.dataset.route === route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function initials(name) {
  return name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}
