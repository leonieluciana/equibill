/* =====================================================================
   pages/tournaments/detail.js – Turnierseite (Schritt 1: Stammdaten, Anzeige)
   Teilnehmende und gemeinsame Kosten werden hier schon angezeigt, aber noch
   nicht bearbeitet (kommt mit den nächsten Schritten von Runde 5).
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, dataTable, statusBadge, badge, facts, link, emptyState } from '../../ui/components.js';
import { field } from '../../ui/form.js';
import { confirmDialog, infoDialog, formDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { formatCents } from '../../core/money.js';
import { formatDate } from '../../core/dates.js';
import { TOURNAMENT_STATUS } from '../../domain/labels.js';
import { ALLOCATION_LABEL } from '../../domain/allocation.js';
import { deletability, candidateHorses, canAddParticipants } from '../../domain/tournaments.js';
import { deleteTournament, tournamentUsage, addParticipants, removeParticipant } from '../../services/tournaments.js';
import { renderMissing } from '../shared/missing.js';
import { documentsCard } from '../shared/documents.js';
import { formatRange } from './list.js';
import { openExpenseDialog, confirmDeleteExpense } from './expense-dialog.js';

export async function render(main, { id, navigate, rerender }) {
  const t = await store.get('tournaments', id);
  if (!t) return renderMissing(main, { what: 'Turnier', back: { label: 'Zur Turnierliste', href: '#/turniere' } });
  document.title = `${t.name} – Turniere – EquiBill Manage (Demo)`;
  const d = await store.snapshot(['tournament_participants', 'horses', 'expenses']);
  const horses = new Map(d.horses.map((x) => [x.id, x]));
  const participants = d.tournament_participants.filter((p) => p.tournament_id === id)
    .map((p) => horses.get(p.horse_id)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const expenses = d.expenses.filter((x) => x.tournament_id === id).sort((a, b) => a.expense_date.localeCompare(b.expense_date));
  const usage = await tournamentUsage(id);
  const docsCard = await documentsCard({ kind: 'tournament', id, name: t.name, onChange: rerender });

  const candidates = candidateHorses(d.horses, participants.map((p) => p.id)).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const addCheck = canAddParticipants(t);

  const add = async () => {
    if (!addCheck.ok) { await infoDialog({ title: 'Hinzufügen nicht möglich', message: addCheck.reason }); return; }
    if (!candidates.length) { await infoDialog({ title: 'Keine Pferde mehr verfügbar', message: 'Alle aktiven Pferde nehmen schon teil. Archivierte oder inaktive Pferde lassen sich nicht hinzufügen.' }); return; }
    const done = await formDialog({
      title: 'Pferde hinzufügen', intro: `Welche Pferde starten bei ${t.name}? Nur aktive Pferde stehen zur Auswahl.`, submitLabel: 'Hinzufügen',
      fields: (formId) => candidates.map((x) => field(formId, { name: `horse_${x.id}`, label: x.name, type: 'checkbox', wide: true })),
      onSubmit: async (values) => addParticipants(id, candidates.filter((x) => values[`horse_${x.id}`] === true || values[`horse_${x.id}`] === 'on').map((x) => x.id)),
    });
    if (done) { toast('Die Pferde wurden hinzugefügt.'); rerender(); }
  };

  const drop = async (horse) => {
    const ok = await confirmDialog({ title: 'Pferd entfernen?', message: `${horse.name} nimmt nicht mehr an ${t.name} teil. Das Pferd selbst bleibt unverändert.`, confirmLabel: 'Entfernen', danger: true });
    if (!ok) return;
    const res = await removeParticipant(id, horse.id);
    if (res.errors) { await infoDialog({ title: 'Entfernen nicht möglich', message: Object.values(res.errors).join(' ') }); return; }
    toast(`${horse.name} wurde entfernt.`);
    rerender();
  };

  const remove = async () => {
    const check = deletability(usage);
    if (!check.ok) { await infoDialog({ title: 'Löschen nicht möglich', message: check.reason }); return; }
    const ok = await confirmDialog({ title: 'Turnier löschen?', message: `${t.name} wird gelöscht. Das lässt sich nicht rückgängig machen.`, confirmLabel: 'Löschen', danger: true });
    if (!ok) return;
    const res = await deleteTournament(id);
    if (res.errors) { await infoDialog({ title: 'Das hat nicht geklappt', message: Object.values(res.errors).join(' ') }); return; }
    toast('Das Turnier wurde gelöscht.');
    navigate('turniere');
  };

  mount(main,
    pageHead({
      title: t.name, sub: t.location, back: { label: 'Turniere', href: '#/turniere' },
      badges: [statusBadge(t.status, TOURNAMENT_STATUS)],
      actions: [button({ label: 'Bearbeiten', variant: 'primary', href: `#/turniere/${id}/bearbeiten` }), button({ label: 'Löschen', variant: 'quiet', onClick: remove })],
    }),
    card({ title: 'Angaben', id: 'angaben' },
      facts([['Ort', t.location], ['Zeitraum', formatRange(t)], ['Status', TOURNAMENT_STATUS[t.status]], ['Notizen', t.notes || '–']])),
    card({ title: 'Teilnehmende Pferde', id: 'teilnehmer', actions: [button({ label: 'Pferde hinzufügen', small: true, variant: 'primary', iconName: 'plus', onClick: add })], foot: 'Ein Pferd lässt sich nur entfernen, solange keine Kostenanteile oder Leistungen dieses Turniers zu ihm gehören.' },
      participants.length
        ? dataTable({ caption: 'Teilnehmende Pferde', columns: [{ label: 'Pferd' }, { label: 'Status', optional: true }, { label: 'Aktion' }], rows: participants.map((p) => [link(p.name, `#/pferde/${p.id}`), p.status === 'active' ? 'aktiv' : p.status === 'archived' ? 'archiviert' : 'inaktiv', button({ label: 'Entfernen', small: true, variant: 'quiet', onClick: () => drop(p) })]) })
        : emptyState({ iconName: 'horse', title: 'Noch keine Pferde zugeordnet.', text: 'Füge die Pferde hinzu, die bei diesem Turnier starten.' })),
    card({ title: 'Gemeinsame Kosten', id: 'kosten', actions: [button({ label: 'Kosten erfassen', small: true, variant: 'primary', iconName: 'plus', onClick: async () => { if (await openExpenseDialog({ tournamentId: id, lockTournament: true })) rerender(); } })], foot: 'Verteilen legt Anteile je Pferd an, die im Monatsabschluss abgerechnet werden. Verteilte Kosten sind gesperrt, bis die Verteilung aufgehoben wird.' },
      expenses.length
        ? dataTable({
          caption: 'Gemeinsame Kosten des Turniers',
          columns: [{ label: 'Datum' }, { label: 'Beschreibung' }, { label: 'Verteilung', optional: true }, { label: 'Netto', num: true }, { label: 'Status' }, { label: 'Aktion' }],
          rows: expenses.map((x) => {
            const locked = x.allocation_status === 'allocated';
            return [formatDate(x.expense_date), x.description, locked ? (ALLOCATION_LABEL[x.allocation_method] ?? x.allocation_method) : '–', formatCents(x.net_cents), locked ? badge('verteilt', 'ok') : badge('noch nicht verteilt', 'warn'),
              h('span', { class: 'row-actions' }, button({ label: locked ? 'Anteile' : 'Verteilen', small: true, variant: locked ? 'quiet' : 'primary', href: `#/turniere/kosten/${x.id}/verteilen` }), ...(locked ? [] : [button({ label: 'Bearbeiten', small: true, variant: 'quiet', onClick: async () => { if (await openExpenseDialog({ expense: x, lockTournament: true })) rerender(); } }), button({ label: 'Löschen', small: true, variant: 'quiet', onClick: async () => { if (await confirmDeleteExpense(x)) rerender(); } })]))];
          }),
        })
        : emptyState({ iconName: 'list', title: 'Noch keine Kosten erfasst.', text: 'Transport, Startgelder und Übernachtung erscheinen hier.' })),
    docsCard,
  );
}
