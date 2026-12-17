/* =====================================================================
   domain/tournaments.js – Regeln für Turniere (Runde 5)
   Rein: kein Speicher, kein DOM. Texte deutsch, Feldnamen wie im Formular.
   ===================================================================== */
import { TOURNAMENT_STATUS } from './labels.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const text = (v) => String(v ?? '').trim();

/** Turnier prüfen. today = heutiges Datum (ISO), nur für „abgeschlossen“ */
export function validateTournament(t, today) {
  const e = {};
  if (!text(t.name)) e.name = 'Bitte einen Namen eingeben.';
  else if (text(t.name).length > 120) e.name = 'Höchstens 120 Zeichen.';
  if (!text(t.location)) e.location = 'Bitte einen Ort eingeben.';
  else if (text(t.location).length > 120) e.location = 'Höchstens 120 Zeichen.';
  if (!ISO_DATE.test(text(t.start_date))) e.start_date = 'Bitte ein Startdatum wählen.';
  if (!ISO_DATE.test(text(t.end_date))) e.end_date = 'Bitte ein Enddatum wählen.';
  else if (!e.start_date && t.end_date < t.start_date) e.end_date = 'Das Ende darf nicht vor dem Start liegen.';
  if (!Object.keys(TOURNAMENT_STATUS).includes(t.status)) e.status = 'Bitte einen Status wählen.';
  else if (t.status === 'completed' && !e.start_date && t.start_date > today) e.status = 'Ein Turnier in der Zukunft kann noch nicht abgeschlossen sein.';
  if (text(t.notes).length > 2000) e.notes = 'Höchstens 2000 Zeichen.';
  return e;
}

/** Kommt das Turnier noch (Ende heute oder später) und ist nicht abgesagt/abgeschlossen? */
export const isUpcoming = (t, today) => t.end_date >= today && ['planned', 'entered'].includes(t.status);

/** Darf das Turnier gelöscht werden? Nur ohne Teilnehmer, Kosten und Leistungen (sonst absagen). */
export function deletability({ participants, expenses, entries }) {
  if (participants || expenses || entries) {
    const parts = [participants && `${participants} Teilnehmende`, expenses && `${expenses} Kosten`, entries && `${entries} Leistungen`].filter(Boolean);
    return { ok: false, reason: `Dieses Turnier hat noch ${parts.join(', ')}. Sage es stattdessen ab; so bleibt die Historie erhalten.` };
  }
  return { ok: true, reason: null };
}

/** Pferde, die zu einem Turnier hinzugefügt werden können: aktiv und noch nicht dabei */
export const candidateHorses = (horses, participantIds) => horses.filter((x) => x.status === 'active' && !participantIds.includes(x.id));

/** Darf dem Turnier ein Pferd hinzugefügt werden? */
export function canAddParticipants(tournament) {
  if (tournament.status === 'cancelled') return { ok: false, reason: 'Das Turnier ist abgesagt. Setze den Status zurück, um Pferde hinzuzufügen.' };
  return { ok: true, reason: null };
}

/**
 * Darf ein Pferd aus dem Turnier entfernt werden? Nicht, solange Kostenanteile oder
 * Leistungen dieses Pferdes zum Turnier gehören (sie wären sonst ohne Bezug).
 */
export function participantRemovability({ allocations, entries }) {
  if (allocations || entries) {
    const parts = [allocations && `${allocations} Kostenanteil(e)`, entries && `${entries} Leistung(en)`].filter(Boolean);
    return { ok: false, reason: `Zu diesem Pferd gehören bei diesem Turnier noch ${parts.join(' und ')}. Es kann nicht entfernt werden, damit nichts verloren geht.` };
  }
  return { ok: true, reason: null };
}
