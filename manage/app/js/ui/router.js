/* =====================================================================
   ui/router.js – Seitenwechsel über die Adresse
   Aufbau einer Adresse:  #/pferde/<id>/preise?kunde=<id>
     route    = 'pferde'          (Bereich)
     segments = ['<id>', 'preise'] (Unterseiten)
     query    = { kunde: '<id>' }  (Zusatzangaben)
   Vor/Zurück im Browser funktionieren, Lesezeichen auch.
   ===================================================================== */
import { NAV, NAV_FOOTER } from '../config.js';
import { setActiveRoute } from './layout.js';
import * as overview from '../pages/overview.js';
import * as settings from '../pages/settings.js';
import * as horses from '../pages/horses/index.js';
import * as customers from '../pages/customers/index.js';
import * as services from '../pages/services/index.js';
import * as billing from '../pages/billing/index.js';
import * as tournaments from '../pages/tournaments/index.js';
import * as calendar from '../pages/calendar/index.js';
import * as documents from '../pages/documents.js';
import * as reports from '../pages/reports.js';
import * as planned from '../pages/planned.js';
import * as notFound from '../pages/not-found.js';

/** Bereiche, die schon umgesetzt sind. Alle anderen zeigen „Geplant“. */
const PAGES = { uebersicht: overview, pferde: horses, kunden: customers, leistungen: services, abrechnungen: billing, turniere: tournaments, kalender: calendar, dokumente: documents, auswertungen: reports, einstellungen: settings };
const ALL = [...NAV, ...NAV_FOOTER];

let firstRender = true;
let lastPageKey = '';

/** Adresse zerlegen */
function parseHash() {
  // Nur Adressen mit „#/“ sind Seiten; alles andere (z. B. „#main“) zeigt die Übersicht
  const raw = location.hash.startsWith('#/') ? location.hash.slice(2) : '';
  const [path, query = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map((p) => decodeURIComponent(p));
  return {
    route: parts[0] || 'uebersicht',
    segments: parts.slice(1),
    query: Object.fromEntries(new URLSearchParams(query)),
  };
}

/** Zu einer Adresse wechseln, z. B. navigate('pferde/neu') */
export function navigate(path) {
  const target = `#/${path}`;
  if (location.hash === target) render();
  else location.hash = target;
}

async function render() {
  const { route, segments, query } = parseHash();
  const item = ALL.find((n) => n.route === route);
  const main = document.getElementById('main');
  // Gleiche „Seite“, anderer Reiter (z. B. Pferd → Preise): Fokus auf den Abschnitt statt auf die Seite
  const pageKey = `${route}/${segments[0] ?? ''}`;
  const sameSubPage = !firstRender && pageKey === lastPageKey;

  setActiveRoute(route);
  document.title = `${item?.label ?? 'Nicht gefunden'} – EquiBill Manage (Demo)`;

  try {
    const ctx = { segments, query, rerender: render, navigate };
    if (PAGES[route]) await PAGES[route].render(main, ctx);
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
  if (!firstRender) {
    const target = (sameSubPage && main.querySelector('[data-section-focus]')) || main.querySelector('h1');
    target?.focus({ preventScroll: sameSubPage });
  }
  if (!sameSubPage) window.scrollTo(0, 0);
  lastPageKey = pageKey;
  firstRender = false;
}

export function startRouter() {
  window.addEventListener('hashchange', () => {
    // Sprungmarken wie „#main“ (Zum Inhalt springen) sind keine Seiten → nicht neu zeichnen
    if (location.hash && !location.hash.startsWith('#/')) return;
    render();
  });
  return render();
}
