/* =====================================================================
   main.js – Start der Anwendung
   1. Daten laden (oder Demobetrieb erzeugen)  2. Rahmen zeichnen
   3. Router starten
   ===================================================================== */
import * as store from './data/store.js';
import { renderLayout } from './ui/layout.js';
import { startRouter } from './ui/router.js';
import { toast } from './ui/toast.js';

async function start() {
  await store.init();
  const organization = await store.get('organizations', store.currentOrganizationId());
  const [user] = await store.list('users');
  renderLayout({ organization, user });
  await startRouter();
  const notice = store.takeStartNotice();
  if (notice) toast(notice);
}

start().catch((error) => {
  console.error(error);
  const main = document.getElementById('main');
  if (main) main.textContent = 'Die Anwendung konnte nicht gestartet werden. Bitte die Seite neu laden.';
});
