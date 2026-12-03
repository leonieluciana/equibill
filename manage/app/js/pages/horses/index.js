/* pages/horses/index.js – verteilt #/pferde/… auf Liste, Formular, Detail */
import * as list from './list.js';
import * as form from './form.js';
import * as detail from './detail.js';

export async function render(main, ctx) {
  const [first, second] = ctx.segments;
  if (!first) return list.render(main, ctx);
  if (first === 'neu') return form.render(main, { ...ctx, id: null });
  if (second === 'bearbeiten') return form.render(main, { ...ctx, id: first });
  return detail.render(main, { ...ctx, id: first, tab: second ?? '' });
}
