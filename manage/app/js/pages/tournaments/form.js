/* =====================================================================
   pages/tournaments/form.js – Turnier anlegen und bearbeiten
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button } from '../../ui/components.js';
import { field, fieldset, errorSummary, readValues, showErrors } from '../../ui/form.js';
import { toast } from '../../ui/toast.js';
import { todayISO, addDays } from '../../core/dates.js';
import { TOURNAMENT_STATUS } from '../../domain/labels.js';
import { saveTournament } from '../../services/tournaments.js';
import { renderMissing } from '../shared/missing.js';

const FORM_ID = 'tournament-form';

export async function render(main, { id, navigate }) {
  const tournament = id ? await store.get('tournaments', id) : null;
  if (id && !tournament) return renderMissing(main, { what: 'Turnier', back: { label: 'Zur Turnierliste', href: '#/turniere' } });
  const start = addDays(todayISO(), 14);
  const v = tournament ?? { status: 'planned', start_date: start, end_date: start };
  const title = tournament ? `${tournament.name} bearbeiten` : 'Turnier hinzufügen';
  if (tournament) document.title = `${title} – EquiBill Manage (Demo)`;

  const summary = errorSummary();
  const f = (spec) => field(FORM_ID, spec);
  const form = h('form', { id: FORM_ID, class: 'card form-card', novalidate: true },
    h('p', { class: 'notice notice--info' }, 'Bitte nur erfundene Daten eingeben. Die Angaben bleiben in diesem Browser und werden nicht übertragen.'),
    summary,
    fieldset('Turnier',
      f({ name: 'name', label: 'Name', value: v.name, maxlength: 120, required: true, wide: true }),
      f({ name: 'location', label: 'Ort', value: v.location, maxlength: 120, required: true, wide: true }),
      f({ name: 'start_date', label: 'Beginn', type: 'date', value: v.start_date, required: true }),
      f({ name: 'end_date', label: 'Ende', type: 'date', value: v.end_date, required: true }),
      f({ name: 'status', label: 'Status', type: 'select', value: v.status, options: Object.entries(TOURNAMENT_STATUS).map(([value, label]) => ({ value, label })), hint: 'Abgesagte Turniere bleiben mit ihrer Historie erhalten.' }),
    ),
    fieldset('Notizen', f({ name: 'notes', label: 'Notizen', type: 'textarea', rows: 3, value: v.notes, maxlength: 2000, wide: true })),
    h('div', { class: 'form-actions' },
      h('button', { type: 'submit', class: 'btn btn--primary', text: tournament ? 'Änderungen speichern' : 'Turnier anlegen' }),
      button({ label: 'Abbrechen', href: tournament ? `#/turniere/${tournament.id}` : '#/turniere' })),
  );

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // nichts wird gesendet
    const result = await saveTournament(tournament?.id ?? null, readValues(form));
    if (result.errors) { showErrors(form, result.errors, summary); return; }
    toast(tournament ? 'Änderungen gespeichert.' : `${result.row.name} wurde angelegt.`);
    navigate(`turniere/${result.row.id}`);
  });

  mount(main,
    pageHead({ title, back: tournament ? { label: tournament.name, href: `#/turniere/${tournament.id}` } : { label: 'Turniere', href: '#/turniere' } }),
    form);
}
