/* pages/tournaments/index.js – verteilt #/turniere/… auf Liste, Formular, Detail */
import * as list from './list.js';
import * as form from './form.js';
import * as detail from './detail.js';
import * as costs from './costs.js';
import * as allocate from './allocate.js';

export async function render(main, ctx) {
  const [first, second] = ctx.segments;
  if (!first) return list.render(main, ctx);
  if (first === 'kosten' && second && ctx.segments[2] === 'verteilen') return allocate.render(main, { ...ctx, id: second });
  if (first === 'kosten') return costs.render(main, ctx);
  if (first === 'neu') return form.render(main, { ...ctx, id: null });
  if (second === 'bearbeiten') return form.render(main, { ...ctx, id: first });
  return detail.render(main, { ...ctx, id: first });
}
