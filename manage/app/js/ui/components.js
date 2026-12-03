/* =====================================================================
   ui/components.js – wiederverwendbare Bausteine für alle Seiten
   Jede Funktion gibt ein fertiges Element zurück. Gleiche Bausteine
   überall = einheitliches Aussehen (docs/DESIGN_SYSTEM.md).
   ===================================================================== */
import { h } from './dom.js';
import { icon } from './icons.js';

/** Seitenkopf mit optionalem Zurück-Link, Bild links und Schaltflächen rechts */
export function pageHead({ title, sub, eyebrow, back, lead, badges = [], actions = [] }) {
  return h('header', { class: 'page-head' },
    h('div', { class: 'page-head__main' },
      back ? h('a', { class: 'back-link', href: back.href }, icon('back'), back.label) : null,
      eyebrow ? h('p', { class: 'eyebrow', text: eyebrow }) : null,
      h('div', { class: 'page-head__title-row' },
        lead ?? null,
        h('div', { class: 'page-head__titles' },
          h('div', { class: 'page-head__title-line' },
            h('h1', { class: 'page-title', tabindex: '-1', text: title }),
            badges),
          sub ? h('p', { class: 'page-sub' }, sub) : null)),
    ),
    actions.length ? h('div', { class: 'page-head__actions' }, actions) : null,
  );
}

/** Schaltfläche; mit href wird ein Link daraus. variant: primary | ghost | danger | quiet */
export function button({ label, variant = 'ghost', iconName, href, onClick, type = 'button', small = false }) {
  const cls = `btn btn--${variant}${small ? ' btn--small' : ''}`;
  const content = [iconName ? icon(iconName) : null, label];
  return href
    ? h('a', { class: cls, href }, content)
    : h('button', { class: cls, type, onclick: onClick }, content);
}

/** Abzeichen; variant: ok | warn | muted | open | planned | accent */
export function badge(text, variant = 'muted') {
  return h('span', { class: `badge badge--${variant}`, text });
}

const STATUS_VARIANT = { active: 'ok', inactive: 'warn', archived: 'muted' };
export function statusBadge(status, labels) {
  return badge(labels[status] ?? status, STATUS_VARIANT[status] ?? 'muted');
}

/** Rundes Kürzel (Monogramm) statt Foto */
export function avatar(name, size = 'm') {
  const letters = String(name ?? '?').replace(/[^\p{L}\s-]/gu, '').split(/[\s-]+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return h('span', { class: `avatar avatar--${size}`, 'aria-hidden': 'true', text: letters || '?' });
}

/** Karte mit Überschrift, optional Schaltflächen rechts und Fußnote */
export function card({ title, id, actions = [], foot, focus = false, className = '' }, ...body) {
  const titleId = `card-${id}`;
  return h('section', { class: `card ${className}`.trim(), 'aria-labelledby': titleId },
    h('div', { class: 'card__head' },
      h('h2', { id: titleId, class: 'card__title', text: title, tabindex: focus ? '-1' : null, 'data-section-focus': focus ? true : null }),
      actions.length ? h('div', { class: 'card__actions' }, actions) : null),
    ...body,
    foot ? h('p', { class: 'card__foot', text: foot }) : null);
}

/**
 * Tabelle. columns: [{ label, num, optional }]; rows: Liste von Zellen
 * (Text oder Element). optional = wird auf schmalen Bildschirmen ausgeblendet.
 */
export function dataTable({ columns, rows, caption, rowClass }) {
  const cls = (c) => [c.num ? 'num' : '', c.optional ? 'col-optional' : ''].filter(Boolean).join(' ') || null;
  return h('div', { class: 'table-wrap' },
    h('table', { class: 'table' },
      caption ? h('caption', { class: 'visually-hidden', text: caption }) : null,
      h('thead', {}, h('tr', {}, columns.map((c) => h('th', { scope: 'col', class: cls(c), text: c.label })))),
      h('tbody', {}, rows.map((r, i) => h('tr', { class: rowClass?.(i) ?? null }, r.map((cell, j) => h('td', { class: cls(columns[j]) }, cell ?? '–')))))));
}

/** Leerzustand mit Erklärung und optionaler Aktion */
export function emptyState({ iconName = 'list', title, text, action }) {
  return h('div', { class: 'empty-inline' },
    h('span', { class: 'empty__icon' }, icon(iconName)),
    h('div', {},
      h('p', { class: 'empty-inline__title', text: title }),
      text ? h('p', { class: 'muted', text }) : null,
      action ?? null));
}

/** Kennzahlen-Zeile (kompakt) */
export function kpiStrip(items) {
  return h('section', { class: 'kpis', 'aria-label': 'Kennzahlen' }, items.map((k) =>
    h('div', { class: `kpi${k.accent ? ' kpi--accent' : ''}` },
      h('p', { class: 'kpi__label', text: k.label }),
      h('p', { class: 'kpi__value', text: k.value }),
      k.sub ? h('p', { class: 'kpi__sub', text: k.sub }) : null)));
}

/** Definitionsliste Bezeichnung → Wert (Wert darf ein Element sein) */
export function facts(rows, inline = false) {
  return h('dl', { class: `facts${inline ? ' facts--inline' : ''}` },
    rows.filter(Boolean).map(([label, value]) => h('div', { class: 'facts__row' },
      h('dt', { text: label }),
      h('dd', {}, value === null || value === undefined || value === '' ? '–' : value))));
}

/** Reiter-Navigation (als Links, damit jede Ansicht eine eigene Adresse hat) */
export function tabNav(label, items) {
  return h('nav', { class: 'tabs', 'aria-label': label },
    h('ul', { class: 'tabs__list' }, items.map((t) =>
      h('li', {}, h('a', { class: 'tabs__link', href: t.href, 'aria-current': t.current ? 'page' : null, text: t.label })))));
}

/** Link im Fließtext oder in Tabellen */
export function link(text, href) {
  return h('a', { class: 'link', href, text });
}

/** Zelle mit Hauptzeile und kleiner Zweitzeile */
export function twoLine(main, sub, lead) {
  return h('div', { class: 'cell-2' },
    lead ?? null,
    h('div', { class: 'cell-2__text' },
      main instanceof Node ? main : h('span', { class: 'cell-2__main', text: main }),
      sub ? h('span', { class: 'cell-2__sub', text: sub }) : null));
}

/** Suchfeld für Listen (Label nur für Screenreader sichtbar) */

export function searchField(id, label, placeholder, value, onInput) {
  return h('div', { class: 'toolbar__search' },
    h('label', { class: 'visually-hidden', for: id, text: label }),
    h('input', { id, class: 'input', type: 'search', value, placeholder, autocomplete: 'off', oninput: (e) => onInput(e.target.value) }));
}

/** Auswahlfilter für Listen */
export function selectFilter(id, label, value, options, onChange) {
  return h('div', { class: 'toolbar__filter' },
    h('label', { class: 'toolbar__label', for: id, text: label }),
    h('select', { id, class: 'input', onchange: (e) => onChange(e.target.value) },
      options.map(([v, l]) => h('option', { value: v, selected: v === value ? true : null, text: l }))));
}
