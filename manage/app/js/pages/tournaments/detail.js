/* =====================================================================
   pages/tournaments/detail.js – Turnierseite (Schritt 1: Stammdaten, Anzeige)
   Teilnehmende und gemeinsame Kosten werden hier schon angezeigt, aber noch
   nicht bearbeitet (kommt mit den nächsten Schritten von Runde 5).
   ===================================================================== */
import * as store from '../../data/store.js';
import { h, mount } from '../../ui/dom.js';
import { pageHead, button, card, dataTable, statusBadge, badge, facts, link, emptyState } from '../../ui/components.js';
import { confirmDialog, infoDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';
import { formatCents } from '../../core/money.js';
import { formatDate } from '../../core/dates.js';
import { TOURNAMENT_STATUS } from '../../domain/labels.js';
import { ALLOCATION_LABEL } from '../../domain/allocation.js';
import { deletability } from '../../domain/tournaments.js';
import { deleteTournament, tournamentUsage } from '../../services/tournaments.js';
import { renderMissing } from '../shared/missing.js';
import { formatRange } from './list.js';

export async function render(main, { id, navigate }) {
  const t = await store.get('tournaments', id);
  if (!t) return renderMissing(main, { what: 'Turnier', back: { label: 'Zur Turnierliste', href: '#/turniere' } });
  document.title = `${t.name} – Turniere – EquiBill Manage (Demo)`;
  const d = await store.snapshot(['tournament_participants', 'horses', 'expenses']);
  const horses = new Map(d.horses.map((x) => [x.id, x]));
  const participants = d.tournament_participants.filter((p) => p.tournament_id === id)
    .map((p) => horses.get(p.horse_id)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const expenses = d.expenses.filter((x) => x.tournament_id === id).sort((a, b) => a.expense_date.localeCompare(b.expense_date));
  const usage = await tournamentUsage(id);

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
    card({ title: 'Teilnehmende Pferde', id: 'teilnehmer', foot: 'Pferde zuordnen und entfernen folgt im nächsten Schritt.' },
      participants.length
        ? dataTable({ caption: 'Teilnehmende Pferde', columns: [{ label: 'Pferd' }, { label: 'Status', optional: true }], rows: participants.map((p) => [link(p.name, `#/pferde/${p.id}`), p.status === 'active' ? 'aktiv' : p.status === 'archived' ? 'archiviert' : 'inaktiv']) })
        : emptyState({ iconName: 'horse', title: 'Noch keine Pferde zugeordnet.', text: 'Teilnehmende Pferde kannst du im nächsten Schritt hinzufügen.' })),
    card({ title: 'Gemeinsame Kosten', id: 'kosten', foot: 'Kosten erfassen und verteilen folgt in den nächsten Schritten.' },
      expenses.length
        ? dataTable({
          caption: 'Gemeinsame Kosten des Turniers',
          columns: [{ label: 'Datum' }, { label: 'Beschreibung' }, { label: 'Verteilung', optional: true }, { label: 'Netto', num: true }, { label: 'Status' }],
          rows: expenses.map((x) => [formatDate(x.expense_date), x.description, ALLOCATION_LABEL[x.allocation_method] ?? x.allocation_method, formatCents(x.net_cents), x.allocation_status === 'allocated' ? badge('verteilt', 'ok') : badge('noch nicht verteilt', 'warn')]),
        })
        : emptyState({ iconName: 'list', title: 'Noch keine Kosten erfasst.', text: 'Transport, Startgelder und Übernachtung erscheinen hier.' })),
  );
}
