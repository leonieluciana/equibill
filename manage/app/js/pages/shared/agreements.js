/* =====================================================================
   pages/shared/agreements.js – Preisvereinbarungen anzeigen und pflegen
   Wird auf der Pferde-Detailseite (Reiter „Preise“) und auf der
   Kunden-Detailseite genutzt.
   ===================================================================== */
import { h } from '../../ui/dom.js';
import { card, dataTable, badge, button, emptyState } from '../../ui/components.js';
import { field } from '../../ui/form.js';
import { formDialog, confirmDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { formatCents } from '../../core/money.js';
import { todayISO, formatDate } from '../../core/dates.js';
import { agreementState, AGREEMENT_STATE_LABEL } from '../../domain/agreements.js';
import { UNIT_LABEL } from '../../domain/entries.js';
import * as agreements from '../../services/agreements.js';

const STATE_VARIANT = { current: 'ok', future: 'warn', ended: 'muted' };

/** Auswahlliste der Leistungen (nur aktive) mit Einheit und Standardpreis */
export function serviceOptions(catalog) {
  return [{ value: '', label: 'Bitte wählen …' }, ...catalog.filter((s) => s.status === 'active').map((s) => ({
    value: s.id,
    label: `${s.name} (${UNIT_LABEL[s.unit]}${s.default_price_cents === null ? '' : `, Standard ${formatCents(s.default_price_cents)}`})`,
  }))];
}

/**
 * Karte „Preisvereinbarungen“.
 * @param {object} p
 * @param {string} p.title
 * @param {{horse_id?:string, customer_id?:string}} p.target
 * @param {string} p.targetName   z. B. „Herbstwind“ – für Texte
 * @param {Array} p.list          Vereinbarungen dieses Ziels
 * @param {Array} p.catalog       service_catalog
 * @param {Array} p.entries       service_entries (prüft „schon verwendet“)
 * @param {boolean} p.readOnly
 * @param {()=>Promise} p.onChange  danach neu zeichnen
 */
export function agreementsCard({ title, id, target, targetName, intro, list, catalog, entries, readOnly = false, focus = false, onChange }) {
  const today = todayISO();
  const services = new Map(catalog.map((s) => [s.id, s]));
  const sorted = [...list].sort((a, b) =>
    (services.get(a.service_id)?.name ?? '').localeCompare(services.get(b.service_id)?.name ?? '', 'de') || b.valid_from.localeCompare(a.valid_from));
  const used = (a) => entries.some((e) => e.price_agreement_id === a.id);

  const addButton = readOnly ? null : button({
    label: 'Vereinbarung hinzufügen', iconName: 'plus', variant: 'primary', small: true,
    onClick: async () => { if (await openAddDialog({ target, targetName, catalog })) await onChange(); },
  });

  const body = sorted.length
    ? dataTable({
      caption: title,
      columns: [{ label: 'Leistung' }, { label: 'Preis netto', num: true }, { label: 'Gültig ab' }, { label: 'Gültig bis' }, { label: 'Status' }, { label: 'Notiz', optional: true }, ...(readOnly ? [] : [{ label: 'Aktionen' }])],
      rows: sorted.map((a) => {
        const state = agreementState(a, today);
        const s = services.get(a.service_id);
        return [
          s?.name ?? '–',
          `${formatCents(a.price_cents)} / ${UNIT_LABEL[s?.unit] ?? ''}`,
          formatDate(a.valid_from),
          a.valid_to ? formatDate(a.valid_to) : 'offen',
          badge(AGREEMENT_STATE_LABEL[state], STATE_VARIANT[state]),
          a.note || '–',
          ...(readOnly ? [] : [h('div', { class: 'row-actions' },
            state !== 'ended' ? button({ label: 'Beenden', variant: 'quiet', small: true, onClick: async () => { if (await openEndDialog(a, s)) await onChange(); } }) : null,
            !used(a) ? button({ label: 'Löschen', variant: 'quiet', small: true, onClick: async () => { if (await confirmDelete(a, s)) await onChange(); } }) : null,
          )]),
        ];
      }),
    })
    : emptyState({ iconName: 'list', title: 'Keine individuellen Preise.', text: 'Es gelten die Standardpreise aus dem Leistungskatalog.' });

  return card({ title, id, focus, actions: addButton ? [addButton] : [], foot: intro }, body);
}

/** Dialog: neue Vereinbarung */
function openAddDialog({ target, targetName, catalog }) {
  const isHorse = Boolean(target.horse_id);
  return formDialog({
    title: 'Preisvereinbarung hinzufügen',
    intro: isHorse
      ? `Gilt nur für ${targetName} und hat Vorrang vor Kunden- und Standardpreisen. Bereits erfasste Leistungen ändern sich nicht.`
      : `Gilt für alle Pferde, für die ${targetName} Rechnungsempfänger ist – außer dort ist eine eigene Pferde-Vereinbarung hinterlegt. Bereits erfasste Leistungen ändern sich nicht.`,
    submitLabel: 'Vereinbarung speichern',
    fields: (formId) => [
      field(formId, { name: 'service_id', label: 'Leistung', type: 'select', required: true, wide: true, options: serviceOptions(catalog) }),
      field(formId, { name: 'price', label: 'Preis netto in €', required: true, inputmode: 'decimal', placeholder: 'z. B. 650,00', hint: 'Netto je Einheit, ohne Umsatzsteuer.' }),
      field(formId, { name: 'valid_from', label: 'Gültig ab', type: 'date', required: true, value: todayISO(), hint: 'Eine bisherige offene Vereinbarung endet automatisch am Vortag.' }),
      field(formId, { name: 'valid_to', label: 'Gültig bis', type: 'date', hint: 'Leer lassen, wenn sie bis auf Weiteres gilt.' }),
      field(formId, { name: 'note', label: 'Notiz', maxlength: 200, placeholder: 'z. B. Rahmenvereinbarung 2027' }),
    ],
    onSubmit: async (values) => {
      const result = await agreements.addAgreement(target, values);
      if (result.errors) return result;
      const ended = result.autoEnded[0];
      toast(ended
        ? `Vereinbarung gespeichert. Die bisherige (${formatCents(ended.price_cents)}) endet am ${formatDate(ended.valid_to)}.`
        : 'Vereinbarung gespeichert.');
      return undefined;
    },
  });
}

/** Dialog: Vereinbarung beenden */
function openEndDialog(a, service) {
  const today = todayISO();
  return formDialog({
    title: 'Vereinbarung beenden',
    intro: `${service?.name ?? 'Leistung'}: ${formatCents(a.price_cents)} ab ${formatDate(a.valid_from)}. Ab dem Folgetag gilt wieder der nächste Preis (Kunde oder Standard).`,
    submitLabel: 'Beenden',
    fields: (formId) => [
      field(formId, { name: 'valid_to', label: 'Letzter gültiger Tag', type: 'date', required: true, value: a.valid_from > today ? a.valid_from : today }),
    ],
    onSubmit: async (values) => {
      const result = await agreements.endAgreement(a.id, values.valid_to);
      if (result.errors) return result;
      toast(`Vereinbarung endet am ${formatDate(values.valid_to)}.`);
      return undefined;
    },
  });
}

async function confirmDelete(a, service) {
  if (await agreements.usageCount(a.id)) {
    await infoDialog({ title: 'Löschen nicht möglich', message: 'Diese Vereinbarung wurde schon für erfasste Leistungen verwendet. Sie kann beendet, aber nicht gelöscht werden.' });
    return false;
  }
  const ok = await confirmDialog({
    title: 'Vereinbarung löschen?',
    message: `${service?.name ?? 'Leistung'} zu ${formatCents(a.price_cents)} ab ${formatDate(a.valid_from)} wird entfernt. Sie wurde noch für keine Leistung verwendet.`,
    confirmLabel: 'Löschen', danger: true,
  });
  if (!ok) return false;
  await agreements.deleteAgreement(a.id);
  toast('Vereinbarung gelöscht.');
  return true;
}
