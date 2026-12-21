import type { Entry, State } from "./merge";
import { dayKey } from "./schedule";

/** The day an entry counts for: a "yyyy-mm-dd" value (a back-dated tick) or the day it was written. */
export function entryDay(e: Entry): string {
  return typeof e.v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.v) ? e.v : dayKey(new Date(e.t));
}

/** What "Reset progress" leaves alone: notes, flashcard schedules, journals and study-rhythm settings. */
const KEPT_ON_RESET = /^(nb|nt|sk|fc|log|url|rh):|^cfg:(rhythm|miss)$/;
export const keptOnReset = (key: string) => KEPT_ON_RESET.test(key);

/** Schedule and list settings (day hours, session order, added problems), which aren't study either. */
const SETTINGS = /^(cfg|dh|so|cp):/;

/**
 * Study progress: ticks, parts, quizzes, problems. Everything kept on reset and every setting is left
 * out, so the study-day grid and streak start empty again after "Reset progress".
 */
export const isProgressKey = (key: string) => !keptOnReset(key) && !SETTINGS.test(key);

/** How many progress entries count for each day (local yyyy-mm-dd). */
export function studyDayCounts(s: State): Map<string, number> {
  const out = new Map<string, number>();
  for (const [k, e] of Object.entries(s.entries)) {
    if (!e.v || !isProgressKey(k)) continue;
    const d = entryDay(e);
    out.set(d, (out.get(d) ?? 0) + 1);
  }
  return out;
}
