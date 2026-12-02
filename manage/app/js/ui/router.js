/* =====================================================================
   ui/router.js – Seitenwechsel über die Adresse (#/pferde)
   Vor/Zurück im Browser funktionieren, Lesezeichen auch.
   ===================================================================== */
import { NAV, NAV_FOOTER } from '../config.js';
import { setActiveRoute } from './layout.js';
import * as overview from '../pages/overview.js';
import * as settings from '../pages/settings.js';
import * as planned from '../pages/planned.js';
import * as notFound from '../pages/not-found.js';

/** Bereiche, die schon umgesetzt sind. Alle anderen zeigen „Geplant“. */
const PAGES = { uebersicht: overview, einstellungen: settings };
const ALL = [...NAV, ...NAV_FOOTER];

let firstRender = true;

async function render() {
  const route = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || 'uebersicht';
  const item = ALL.find((n) => n.route === route);
  const main = document.getElementById('main');

  setActiveRoute(route);
  document.title = `${item?.label ?? 'Nicht gefunden'} – EquiBill Manage (Demo)`;

  try {
    if (PAGES[route]) await PAGES[route].render(main, { rerender: render });
    else if (item) await planned.render(main, { item });
    else await notFound.render(main);
  } catch (error) {
    console.error(error);
    main.replaceChildren();
    const p = document.createElement('p');
    p.className = 'error-box';
    p.textContent = 'Beim Anzeigen ist ein Fehler aufgetreten. Bitte neu laden.';
    main.append(p);
  }

  // Nach einem Seitenwechsel: Fokus auf die Überschrift (Screenreader sagen die neue Seite an)
  if (!firstRender) main.querySelector('h1')?.focus();
  window.scrollTo(0, 0);
  firstRender = false;
}

export function startRouter() {
  window.addEventListener('hashchange', render);
  return render();
}
