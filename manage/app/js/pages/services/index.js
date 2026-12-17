/* pages/services/index.js – verteilt #/leistungen/… (bisher nur die Liste) */
import * as list from './list.js';

export async function render(main, ctx) {
  return list.render(main, ctx);
}
