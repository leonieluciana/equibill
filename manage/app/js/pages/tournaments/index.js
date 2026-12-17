/* pages/tournaments/index.js – verteilt #/turniere/… auf Liste, Formular, Detail */
import * as list from './list.js';
import * as form from './form.js';
import * as detail from './detail.js';
import * as costs from './costs.js';

export async function render(main, ctx) {
  const [first, second] = ctx.segments;
  if (!first) return list.render(main, ctx);
  if (first === 'kosten') return costs.render(main, ctx);
  if (first === 'neu') return form.render(main, { ...ctx, id: null });
  if (second === 'bearbeiten') return form.render(main, { ...ctx, id: first });
  return detail.render(main, { ...ctx, id: first });
}
