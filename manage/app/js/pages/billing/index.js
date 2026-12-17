/* pages/billing/index.js – verteilt #/abrechnungen und #/abrechnungen/<id> (Runde 4) */
import * as list from './list.js';
import * as detail from './detail.js';

export async function render(main, ctx) {
  const [id] = ctx.segments;
  if (id) return detail.render(main, { ...ctx, id });
  return list.render(main, ctx);
}
