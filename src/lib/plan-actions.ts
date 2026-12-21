"use client";
// Edits to the live plan. Each one writes a few small entries (session order, hours for a date),
// so it syncs like any tick and can be undone by writing the old value back.
import { getState, setEntries, setEntry } from "./store";
import { entryDay } from "./day";
import { dayHoursKey, orderKey, partKey, rhythmChange, rhythmOf, stepKey, stepPartDays, stepPartKey, weekdayIndex, type PartDone, type Plan, type Planned, type Rhythm, type Session } from "./sessions";
import { dayKey, parseDate } from "./schedule";

const orderOf = (x: Session) => {
  const v = getState().entries[orderKey(x.key)]?.v;
  return typeof v === "number" ? v : x.base;
};

/** Hours planned for a date before any change: its override, or the rhythm. */
export function hoursFor(date: string): number {
  const s = getState();
  const v = s.entries[dayHoursKey(date)]?.v;
  return typeof v === "number" ? v : rhythmOf(s)[weekdayIndex(parseDate(date))];
}

/** Swap two sessions' places in the queue (e.g. do tomorrow's today and today's tomorrow). */
export function swapSessions(a: Session, b: Session) {
  const oa = orderOf(a);
  const ob = orderOf(b);
  setEntry(orderKey(a.key), ob === oa ? ob + 0.5 : ob);
  setEntry(orderKey(b.key), oa);
}

/** Not today: today gets no more sessions, and everything moves back to the next study day. */
export function skipDay(plan: Plan, date: string) {
  setEntry(dayHoursKey(date), doneOnDay(plan, date));
}

/** Hours done on a date: whole sessions, ticked steps, parts and part-done steps. */
export function doneOnDay(plan: Plan, date: string): number {
  let h = 0;
  for (const cr of plan.credit.values()) h += cr.byDay.get(date) ?? 0;
  return Math.round(h * 100) / 100;
}

/** Pull a session into today: it moves to the front of the queue and today gets room for it. */
export function doToday(plan: Plan, x: Planned, today: Date) {
  const t = dayKey(today);
  const planned = (plan.byDate.get(t) ?? []).reduce((a, p) => a + p.hours, 0);
  const doneHours = doneOnDay(plan, t);
  const min = Math.min(...plan.planned.map(orderOf));
  setEntry(orderKey(x.key), min - 1);
  setEntry(dayHoursKey(t), doneHours + planned + x.hours);
}

/** Put a date back on the weekly rhythm. */
export function resetDay(date: string) {
  setEntry(dayHoursKey(date), null);
}

/** Change the weekly rhythm from today on; past days keep the rhythm they had. */
export function setRhythm(next: Rhythm, today: Date = new Date()) {
  setEntries(rhythmChange(getState(), next, dayKey(today)));
}

/** Finished today's part of a session split over several days: the rest is planned from the next study day. */
export function donePart(x: Planned, date: string) {
  const v = getState().entries[partKey(x.key)]?.v as PartDone | null | undefined;
  const prev = v && typeof v.h === "number" ? v : null;
  const last = (prev?.d === date ? prev.last : 0) + x.hours;
  const days = { ...(prev?.days ?? (prev ? { [prev.d]: prev.last } : {})), [date]: last };
  setEntry(partKey(x.key), { h: (prev?.h ?? 0) + x.hours, d: date, last, days } satisfies PartDone);
}

/** Take back the part(s) marked done today. */
export function undoPart(x: Session, plan: Plan) {
  const pd = plan.partDone.get(x.key);
  if (!pd) return;
  const h = pd.h - pd.last;
  const days = { ...pd.days };
  delete days[pd.d];
  setEntry(partKey(x.key), h > 0.01 ? ({ h, d: pd.d, last: 0, days } satisfies PartDone) : null);
}

/**
 * Tick or untick one step of a session. Ticking the last step ticks the session; unticking a step of a
 * done session unticks the session but keeps its other steps ticked, on the day the session was done.
 */
export function setStep(x: Session, i: number, on: boolean) {
  const s = getState();
  const n = x.steps?.length ?? 0;
  const own = s.entries[x.key];
  const ticked = (j: number) => !!s.entries[stepKey(x.key, j)]?.v;
  const list: { key: string; v: unknown }[] = [];
  if (on) {
    list.push({ key: stepKey(x.key, i), v: true });
    if (!own?.v && Array.from({ length: n }, (_, j) => j === i || ticked(j)).every(Boolean)) list.push({ key: x.key, v: true });
  } else {
    if (own?.v) {
      list.push({ key: x.key, v: null });
      const day = entryDay(own);
      for (let j = 0; j < n; j++) if (j !== i && !ticked(j)) list.push({ key: stepKey(x.key, j), v: day });
    }
    list.push({ key: stepKey(x.key, i), v: null });
  }
  setEntries(list);
}

/** Tick or untick a whole session. Unticking also clears its steps, so it's fully back on the plan. */
export function setSession(x: Session, on: boolean) {
  if (on) return setEntry(x.key, true);
  setEntries([{ key: x.key, v: null }, ...(x.steps ?? []).flatMap((_, j) => [{ key: stepKey(x.key, j), v: null }, { key: stepPartKey(x.key, j), v: null }])]);
}

/**
 * Did part of a long step on a date (today's share of a 2 h lecture cut over several days): saves those
 * hours, and only the rest of the step is planned from the next study day. Ticking the step finishes it.
 */
export function doneStepPart(x: Session, i: number, date: string, hours: number) {
  const days = stepPartDays(getState().entries[stepPartKey(x.key, i)]?.v);
  days[date] = (days[date] ?? 0) + hours;
  setEntry(stepPartKey(x.key, i), days);
}

/** Take back the steps of a session ticked on a date, and the parts of steps done that day. */
export function undoSteps(x: Session, date: string) {
  const s = getState();
  const list: { key: string; v: unknown }[] = [];
  (x.steps ?? []).forEach((_, j) => {
    const k = stepKey(x.key, j);
    if (s.entries[k]?.v && entryDay(s.entries[k]!) === date) list.push({ key: k, v: null });
    const days = stepPartDays(s.entries[stepPartKey(x.key, j)]?.v);
    if (days[date] !== undefined) {
      delete days[date];
      list.push({ key: stepPartKey(x.key, j), v: Object.keys(days).length ? days : null });
    }
  });
  if (list.length) setEntries(list);
}
