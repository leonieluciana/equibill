/* pages/services/index.js – verteilt #/leistungen/… auf Liste und Erfassung */
import * as list from './list.js';
import * as form from './form.js';

export async function render(main, ctx) {
  const [first] = ctx.segments;
  if (first === 'neu') return form.render(main, ctx);
  return list.render(main, ctx);
}
