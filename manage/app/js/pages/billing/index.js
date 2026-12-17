/* pages/billing/index.js – verteilt #/abrechnungen/… (Runde 4) */
import * as list from './list.js';

export async function render(main, ctx) {
  return list.render(main, ctx);
}
