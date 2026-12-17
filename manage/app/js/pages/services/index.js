/* pages/services/index.js – verteilt #/leistungen/… auf Liste, Erfassung und Mehrfacherfassung */
import * as list from './list.js';
import * as form from './form.js';
import * as multi from './multi.js';

export async function render(main, ctx) {
  const [first] = ctx.segments;
  if (first === 'neu') return form.render(main, ctx);
  if (first === 'mehrfach') return multi.render(main, ctx);
  return list.render(main, ctx);
}
