/* =====================================================================
   pages/catalog.js – Leistungskatalog verwalten (Runde 6, Schritt 2)
   Route #/einstellungen/katalog. Leistungen und Kategorien anlegen,
   ändern, deaktivieren, löschen (nur wenn unbenutzt). Preisänderungen
   gelten nur für neue Erfassungen: erfasste Leistungen sind eingefroren.
   ===================================================================== */
import { h, mount } from '../ui/dom.js';
import { pageHead, button, badge, card, dataTable, emptyState } from '../ui/components.js';
import { field } from '../ui/form.js';
import { formDialog, confirmDialog, infoDialog } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { formatCents, formatTaxRate, centsToInput } from '../core/money.js';
import { UNIT_LABEL } from '../domain/entries.js';
import { CATEGORY_KIND_LABEL, serviceUsage, usageText, unitLocked, categoryUsage } from '../domain/catalog.js';
import * as api from '../services/catalog.js';

const bpToPercent = (bp) => centsToInput(bp).replace(/,00$/, '');

export async function render(main, { rerender }) {
  const d = await api.loadCatalogData();
  const cats = [...d.categories].sort((a, b) => a.sort_order - b.sort_order);
  const catName = new Map(cats.map((c) => [c.id, c.name]));
  const services = [...d.services].sort((a, b) => (cats.findIndex((c) => c.id === a.category_id) - cats.findIndex((c) => c.id === b.category_id)) || a.name.localeCompare(b.name, 'de'));

  const fail = (res) => infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') });
  const done = (msg) => { toast(msg); rerender(); };

  /* ----- Leistung ----- */
  const editService = async (s) => {
    const used = s ? serviceUsage(s.id, d) : null;
    const locked = used ? unitLocked(used) : false;
    const v = s ? { name: s.name, category_id: s.category_id, unit: s.unit, price: s.default_price_cents === null ? '' : centsToInput(s.default_price_cents), tax_rate: bpToPercent(s.tax_rate_bp) }
      : { name: '', category_id: cats.find((c) => c.status === 'active' && c.kind === 'service')?.id ?? '', unit: 'session', price: '', tax_rate: '19' };
    const options = cats.filter((c) => c.status === 'active' || c.id === v.category_id).map((c) => ({ value: c.id, label: c.status === 'active' ? c.name : `${c.name} (deaktiviert)` }));
    const ok = await formDialog({
      title: s ? 'Leistung bearbeiten' : 'Leistung anlegen', submitLabel: s ? 'Speichern' : 'Anlegen',
      intro: s && used && (used.entries || used.agreements || used.recurring)
        ? `Wird verwendet (${usageText(used)}). Änderungen am Preis und an der Steuer gelten nur für neue Erfassungen; bereits erfasste Leistungen behalten ihre Werte.`
        : 'Der Preis ist ein Netto-Standardpreis (Demo). Individuelle Preise je Pferd oder Kunde haben Vorrang.',
      fields: (formId) => [
        field(formId, { name: 'name', label: 'Name', value: v.name, maxlength: 80, required: true, wide: true }),
        field(formId, { name: 'category_id', label: 'Kategorie', type: 'select', value: v.category_id, options, wide: true, required: true }),
        field(formId, { name: 'unit', label: 'Einheit', type: 'select', value: v.unit, disabled: locked, options: Object.entries(UNIT_LABEL).map(([value, label]) => ({ value, label })), hint: locked ? 'Gesperrt, weil die Leistung schon verwendet wird.' : null }),
        field(formId, { name: 'price', label: 'Standardpreis netto in €', value: v.price, inputmode: 'decimal', maxlength: 12, hint: 'Leer lassen: Der Preis wird beim Erfassen eingegeben.' }),
        field(formId, { name: 'tax_rate', label: 'Steuersatz in %', value: v.tax_rate, inputmode: 'decimal', maxlength: 6, hint: 'Demo-Annahme, steuerlich nicht geprüft.' }),
      ],
      onSubmit: (values) => api.saveService(s?.id ?? null, locked ? { ...values, unit: s.unit } : values),
    });
    if (ok) done(s ? 'Die Leistung wurde gespeichert.' : 'Die Leistung wurde angelegt.');
  };
  const toggleService = async (s) => {
    const res = await api.setServiceActive(s.id, s.status !== 'active');
    if (res.errors) return fail(res);
    done(s.status === 'active' ? `„${s.name}“ ist deaktiviert und erscheint nicht mehr in neuen Erfassungen.` : `„${s.name}“ ist wieder aktiv.`);
  };
  const removeService = async (s) => {
    const ok = await confirmDialog({ title: 'Leistung löschen?', message: `„${s.name}“ wird gelöscht. Das lässt sich nicht rückgängig machen.`, confirmLabel: 'Löschen', danger: true });
    if (!ok) return;
    const res = await api.deleteService(s.id);
    if (res.errors) return fail(res);
    done('Die Leistung wurde gelöscht.');
  };

  /* ----- Kategorie ----- */
  const editCategory = async (c) => {
    const u = c ? categoryUsage(c.id, d) : null;
    const locked = u ? u.services + u.entries + u.expenses > 0 : false;
    const ok = await formDialog({
      title: c ? 'Kategorie bearbeiten' : 'Kategorie anlegen', submitLabel: c ? 'Speichern' : 'Anlegen',
      fields: (formId) => [
        field(formId, { name: 'name', label: 'Name', value: c?.name ?? '', maxlength: 60, required: true, wide: true }),
        field(formId, { name: 'kind', label: 'Art', type: 'select', value: c?.kind ?? 'service', disabled: locked, options: Object.entries(CATEGORY_KIND_LABEL).map(([value, label]) => ({ value, label })), wide: true, hint: locked ? 'Gesperrt, weil die Kategorie schon verwendet wird.' : null }),
      ],
      onSubmit: (values) => api.saveCategory(c?.id ?? null, locked ? { ...values, kind: c.kind } : values),
    });
    if (ok) done(c ? 'Die Kategorie wurde gespeichert.' : 'Die Kategorie wurde angelegt.');
  };
  const toggleCategory = async (c) => {
    const res = await api.setCategoryActive(c.id, c.status !== 'active');
    if (res.errors) return fail(res);
    done(c.status === 'active' ? `„${c.name}“ ist deaktiviert.` : `„${c.name}“ ist wieder aktiv.`);
  };
  const removeCategory = async (c) => {
    const ok = await confirmDialog({ title: 'Kategorie löschen?', message: `„${c.name}“ wird gelöscht. Das lässt sich nicht rückgängig machen.`, confirmLabel: 'Löschen', danger: true });
    if (!ok) return;
    const res = await api.deleteCategory(c.id);
    if (res.errors) return fail(res);
    done('Die Kategorie wurde gelöscht.');
  };

  const statusBadge = (st) => badge(st === 'active' ? 'Aktiv' : 'Deaktiviert', st === 'active' ? 'ok' : 'muted');
  const actions = (name, o) => h('span', { class: 'row-actions' },
    button({ label: 'Bearbeiten', small: true, variant: 'quiet', onClick: o.edit }),
    button({ label: o.active ? 'Deaktivieren' : 'Aktivieren', small: true, variant: 'quiet', onClick: o.toggle }),
    button({ label: 'Löschen', small: true, variant: 'quiet', onClick: o.remove }));
  const aria = (btnRow, name) => { btnRow.querySelectorAll('button').forEach((b) => b.setAttribute('aria-label', `${b.textContent}: ${name}`)); return btnRow; };

  mount(main,
    pageHead({ title: 'Leistungskatalog', sub: 'Leistungen und Kategorien verwalten', back: { label: 'Einstellungen', href: '#/einstellungen' } }),
    card({ title: 'Leistungen', id: 'cat-services', className: 'card--row-actions', foot: 'Preisänderungen gelten nur für neue Erfassungen. Erfasste Leistungen, Rechnungen und Vereinbarungen bleiben unverändert. Verwendete Leistungen lassen sich deaktivieren, aber nicht löschen.',
      actions: [button({ label: 'Leistung anlegen', variant: 'primary', iconName: 'plus', onClick: () => editService(null) })] },
      services.length ? dataTable({
        caption: 'Leistungskatalog',
        columns: [{ label: 'Leistung' }, { label: 'Kategorie', optional: true }, { label: 'Einheit', optional: true }, { label: 'Preis netto', num: true }, { label: 'USt.', num: true, optional: true }, { label: 'Status' }, { label: 'Aktionen' }],
        rows: services.map((s) => [s.name, catName.get(s.category_id), UNIT_LABEL[s.unit], s.default_price_cents === null ? 'wird erfasst' : formatCents(s.default_price_cents), formatTaxRate(s.tax_rate_bp), statusBadge(s.status),
          aria(actions(s.name, { active: s.status === 'active', edit: () => editService(s), toggle: () => toggleService(s), remove: () => removeService(s) }), s.name)]),
        rowClass: (i) => (services[i].status === 'active' ? null : 'row--muted'),
      }) : emptyState({ title: 'Noch keine Leistungen', text: 'Lege die erste Leistung an.' })),
    card({ title: 'Kategorien', id: 'cat-categories', className: 'card--row-actions', foot: 'Kategorien mit Leistungen lassen sich erst deaktivieren, wenn alle ihre Leistungen deaktiviert oder verschoben sind.',
      actions: [button({ label: 'Kategorie anlegen', iconName: 'plus', onClick: () => editCategory(null) })] },
      dataTable({
        caption: 'Kategorien',
        columns: [{ label: 'Kategorie' }, { label: 'Art', optional: true }, { label: 'Leistungen', num: true, optional: true }, { label: 'Status' }, { label: 'Aktionen' }],
        rows: cats.map((c) => [c.name, CATEGORY_KIND_LABEL[c.kind], String(categoryUsage(c.id, d).services), statusBadge(c.status),
          aria(actions(c.name, { active: c.status === 'active', edit: () => editCategory(c), toggle: () => toggleCategory(c), remove: () => removeCategory(c) }), c.name)]),
        rowClass: (i) => (cats[i].status === 'active' ? null : 'row--muted'),
      })));
}
