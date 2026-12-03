/* =====================================================================
   pages/horses/form.js – Pferd anlegen und bearbeiten
   Eigentümer und Rechnungsempfänger können verschieden sein (z. B.
   Jugendliche besitzt das Pferd, ein Elternteil zahlt). Beim Bearbeiten
   wird ein Wechsel mit Datum gespeichert, die Historie bleibt erhalten.
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button } from '../../ui/components.js';
import { field, fieldset, errorSummary, readValues, showErrors, toggleField } from '../../ui/form.js';
import { toast } from '../../ui/toast.js';
import { todayISO } from '../../core/dates.js';
import { customerName, customerSortKey } from '../../domain/labels.js';
import { createHorse, updateHorse, currentRelations } from '../../services/horses.js';
import { renderMissing } from '../shared/missing.js';

const FORM_ID = 'horse-form';

export async function render(main, { id, query, navigate }) {
  const horse = id ? await store.get('horses', id) : null;
  if (id && !horse) return renderMissing(main, { what: 'Pferd', back: { label: 'Zur Pferdeübersicht', href: '#/pferde' } });

  const d = await store.snapshot(['customers', 'horse_customer_relationships']);
  const today = todayISO();
  const rel = horse ? currentRelations(d.horse_customer_relationships, horse.id, horse.status === 'archived' && horse.care_end < today ? horse.care_end : today) : { owner: null, billing: null };
  const ownerId = rel.owner?.customer_id ?? (query.kunde && d.customers.some((c) => c.id === query.kunde) ? query.kunde : '');
  const billingId = rel.billing?.customer_id ?? ownerId;

  // Auswahl: aktive Kunden + (beim Bearbeiten) die bisher eingetragenen, auch wenn archiviert
  const selectable = d.customers
    .filter((c) => c.status === 'active' || c.id === ownerId || c.id === billingId)
    .sort((a, b) => customerSortKey(a).localeCompare(customerSortKey(b), 'de'));
  const options = [{ value: '', label: 'Bitte wählen …' }, ...selectable.map((c) => ({ value: c.id, label: `${customerName(c)}${c.city ? ` (${c.city})` : ''}${c.status === 'archived' ? ' – archiviert' : ''}` }))];

  const v = horse ?? { care_start: today, status: 'active' };
  const title = horse ? `${horse.name} bearbeiten` : 'Pferd hinzufügen';
  if (horse) document.title = `${title} – EquiBill Manage (Demo)`;
  const summary = errorSummary();
  const f = (spec) => field(FORM_ID, spec);

  const form = h('form', { id: FORM_ID, class: 'card form-card', novalidate: true },
    summary,
    selectable.length ? null : h('p', { class: 'notice notice--warn' },
      'Es gibt noch keine aktiven Kunden. Lege zuerst den Eigentümer an: ',
      h('a', { class: 'link', href: '#/kunden/neu', text: 'Kunden hinzufügen' })),
    fieldset('Stammdaten',
      f({ name: 'name', label: 'Name des Pferdes', value: v.name, required: true, maxlength: 80, wide: true }),
      f({ name: 'birth_year', label: 'Geburtsjahr', value: v.birth_year ?? '', inputmode: 'numeric', maxlength: 4, placeholder: 'z. B. 2017' }),
      f({ name: 'sex', label: 'Geschlecht', type: 'select', value: v.sex ?? '', options: [{ value: '', label: 'keine Angabe' }, { value: 'mare', label: 'Stute' }, { value: 'gelding', label: 'Wallach' }, { value: 'stallion', label: 'Hengst' }] }),
      f({ name: 'breed', label: 'Rasse / Zuchtverband', value: v.breed, maxlength: 80 }),
      f({ name: 'location', label: 'Standort', value: v.location, maxlength: 120, placeholder: 'z. B. Beispielhof, Box 3' }),
    ),
    fieldset('Betreuung',
      f({ name: 'care_start', label: 'Betreuungsbeginn', type: 'date', value: v.care_start ?? '', required: true }),
      f({ name: 'care_end', label: 'Betreuungsende', type: 'date', value: v.care_end ?? '', hint: 'Leer lassen, solange das Pferd betreut wird.' }),
      horse?.status === 'archived'
        ? h('p', { class: 'field__hint field--full', text: 'Das Pferd ist archiviert. Zum Reaktivieren die Schaltfläche auf der Detailseite nutzen.' })
        : f({ name: 'status', label: 'Status', type: 'select', value: v.status, options: [{ value: 'active', label: 'aktiv' }, { value: 'inactive', label: 'inaktiv (z. B. Weidepause)' }] }),
    ),
    fieldset('Eigentümer und Rechnungsempfänger',
      f({ name: 'owner_id', label: 'Eigentümer', type: 'select', value: ownerId, options, required: true, wide: true }),
      f({ name: 'billing_same', label: 'Der Eigentümer erhält auch die Rechnungen', type: 'checkbox', checked: billingId === ownerId, wide: true }),
      f({ name: 'billing_id', label: 'Rechnungsempfänger', type: 'select', value: billingId, options, required: true, wide: true, hint: 'Z. B. ein Elternteil oder eine Firma, die für das Pferd zahlt.' }),
      horse ? f({ name: 'change_date', label: 'Wechsel gilt ab', type: 'date', value: today, required: true, hint: 'Bisherige Zuordnung endet am Vortag. Bereits erfasste Leistungen behalten ihren Rechnungsempfänger.' }) : null,
    ),
    horse ? null : fieldset('Notizen',
      f({ name: 'notes', label: 'Notizen', type: 'textarea', rows: 3, maxlength: 2000, wide: true })),
    h('p', { class: 'field__hint', text: 'Profilbild: folgt mit der Dokumentenverwaltung (Runde 6). Bis dahin zeigt EquiBill ein Monogramm.' }),
    h('div', { class: 'form-actions' },
      h('button', { type: 'submit', class: 'btn btn--primary', text: horse ? 'Änderungen speichern' : 'Pferd anlegen' }),
      button({ label: 'Abbrechen', href: horse ? `#/pferde/${horse.id}` : (query.kunde ? `#/kunden/${query.kunde}` : '#/pferde') })),
  );

  // Felder abhängig von der Auswahl ein-/ausblenden
  const sync = () => {
    const values = readValues(form);
    toggleField(form, 'billing_id', !values.billing_same);
    if (horse) {
      const newBilling = values.billing_same ? values.owner_id : values.billing_id;
      toggleField(form, 'change_date', values.owner_id !== (rel.owner?.customer_id ?? '') || newBilling !== (rel.billing?.customer_id ?? ''));
    }
  };
  form.addEventListener('change', sync);
  sync();

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // nichts wird gesendet
    const values = readValues(form);
    if (horse) values.notes = horse.notes; // Notizen werden auf der Detailseite gepflegt
    const result = horse ? await updateHorse(horse.id, values) : await createHorse(values);
    if (result.errors) {
      // verstecktes Feld mit Fehler sichtbar machen
      if (result.errors.billing_id) toggleField(form, 'billing_id', true);
      if (result.errors.change_date) toggleField(form, 'change_date', true);
      showErrors(form, result.errors, summary);
      return;
    }
    toast(horse ? 'Änderungen gespeichert.' : `${result.row.name} wurde angelegt.`);
    navigate(`pferde/${result.row.id}`);
  });

  mount(main,
    pageHead({ title, back: horse ? { label: horse.name, href: `#/pferde/${horse.id}` } : { label: 'Pferde', href: '#/pferde' } }),
    form);
}
