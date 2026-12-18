/* =====================================================================
   core/lock.js – schreibende Abläufe nacheinander ausführen
   Warum: Abläufe wie „Entwurf erzeugen“ lesen erst die offenen Leistungen und
   schreiben dann. Laufen zwei gleichzeitig (Doppelklick, zwei Fenster), lesen
   beide den alten Stand und dieselbe Leistung landet in zwei Entwürfen.
   `exclusive` stellt sie in eine Warteschlange: der zweite Ablauf startet erst,
   wenn der erste fertig ist, und sieht dann den neuen Stand.
   Gilt nur innerhalb eines Browser-Tabs (zwei Tabs gleichzeitig: siehe README).
   ===================================================================== */
let tail = Promise.resolve();

/** @template T @param {() => Promise<T>} fn @returns {Promise<T>} */
export function exclusive(fn) {
  const run = tail.then(fn);
  tail = run.catch(() => {}); // ein Fehler blockiert die Warteschlange nicht
  return run;
}
