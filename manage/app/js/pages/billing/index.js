/* pages/billing/index.js – verteilt #/abrechnungen und #/abrechnungen/<id> (Runde 4) */
import * as list from './list.js';
import * as detail from './detail.js';
import * as closing from './closing.js';
import * as preview from './preview.js';

export async function render(main, ctx) {
  const [id] = ctx.segments;
  if (id === 'monatsabschluss') return closing.render(main, ctx);
  if (id && ctx.segments[1] === 'vorschau') return preview.render(main, { ...ctx, id });
  if (id) return detail.render(main, { ...ctx, id });
  return list.render(main, ctx);
}
