/* pages/services/index.js – verteilt #/leistungen/… auf Liste, Erfassung, Mehrfacherfassung und Bearbeiten */
import * as list from './list.js';
import * as form from './form.js';
import * as multi from './multi.js';
import * as recurring from './recurring.js';

export async function render(main, ctx) {
  const [first, second] = ctx.segments;
  if (!first) return list.render(main, ctx);
  if (first === 'neu') return form.render(main, { ...ctx, id: null });
  if (first === 'mehrfach') return multi.render(main, ctx);
  if (first === 'wiederkehrend') return recurring.render(main, ctx);
  if (second === 'bearbeiten') return form.render(main, { ...ctx, id: first });
  return list.render(main, ctx);
}
