// The plan as a queue of sessions, scheduled into the person's weekly rhythm.
//
// Each plan week is a list of sessions with hour estimates, plus a review. Nothing is tied to a weekday: the
// scheduler takes the sessions that aren't done yet, in order, and fills each coming day up to that
// day's hours. Doing a session early, missing a day, swapping two sessions or changing the rhythm
// all just reflow the queue, so the plan never piles up as "overdue".
import type { ClientContent } from "./content";
import type { State } from "./merge";
import { entryDay } from "./day";
import { keys, type DayPlanView, type LinkRef, type Track } from "./roadmap";
import { addDays, dayKey, parseDate } from "./schedule";
import type { Day } from "./constants";

export type SessionTrack = Track | "review";

export interface Session {
  /** Stable progress key that marks it done. */
  key: string;
  track: SessionTrack;
  /** Week position (from 1). */
  n: number;
  /** Stable id of the week it belongs to. */
  weekId: string;
  /** For weeks still on the original weekday checklist: which day's item this is. */
  from?: Day;
  label: string;
  hours: number;
  text?: string;
  links?: LinkRef[];
  plan?: DayPlanView;
  /**
   * Hours of each step of "Exactly what to do", when the session has two or more. Each step has its
   * own checkbox, so finishing some steps leaves only the rest to be planned.
   */
  steps?: number[];
  /** Default position in the queue. */
  base: number;
}

/** Progress key of one step of a session: `ss:M1:0` -> `sp:M1:0.2`, `cl:M4:Mon` -> `sp:M4:Mon.2`. */
export const stepKey = (k: string, i: number) => `${k.replace(/^[a-z]{2}:/, "sp:")}.${i}`;
/**
 * Hours done on a step that isn't finished yet, per day (`sq:M1:0.2` -> { "2026-12-21": 0.5 }). A long step
 * (a 2 h lecture) can be cut over several days; this keeps what was done of it on each day.
 */
export const stepPartKey = (k: string, i: number) => stepKey(k, i).replace(/^sp:/, "sq:");
/** Hours a step has been partly done, per day, from its stored value. */
export function stepPartDays(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (v && typeof v === "object") for (const [d, h] of Object.entries(v)) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && typeof h === "number" && h > 0) out[d] = h;
  return out;
}

/** Time a step names for itself, like "(about 2 hours" or "about 30 minutes". */
function namedHours(t: string): number | undefined {
  const m = t.match(/\b(?:about|around|roughly|~)\s*(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?)\b/i);
  if (!m) return undefined;
  const n = Number(m[1]);
  return /^m/i.test(m[2]) ? n / 60 : n;
}

/**
 * Split a session's hours over its steps: a step that names its own time ("about 2 hours") gets that,
 * the rest share what's left evenly. In quarter hours, adding up to the session's hours exactly.
 */
export function splitHours(total: number, steps: string[]): number[] {
  const named = steps.map(namedHours);
  let fixed = named.reduce<number>((a, x) => a + (x ?? 0), 0);
  const free = named.filter((x) => x === undefined).length;
  // Leave at least a quarter hour for every other step; scale named times down if they'd take it all.
  const room = Math.max(0, total - free * 0.25);
  const scale = fixed > room ? room / fixed : free ? 1 : fixed ? total / fixed : 1;
  fixed *= scale;
  const each = free ? (total - fixed) / free : 0;
  // In quarter hours: round down, then hand the quarters left to the steps that lost the most.
  const q = named.map((x) => Math.max(1, (x === undefined ? each : x * scale) * 4));
  const out = q.map(Math.floor);
  let left = Math.round(total * 4) - out.reduce((a, x) => a + x, 0);
  const byLoss = q.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let j = 0; left > 0; j = (j + 1) % out.length, left--) out[byLoss[j][1]]++;
  for (let j = out.length - 1; left < 0 && j >= 0; j--)
    while (left < 0 && out[j] > 1) {
      out[j]--;
      left++;
    }
  return out.map((x) => x / 4);
}

/**
 * For weeks without their own session list: the original weekday checklist as sessions. The order is
 * chosen so the weekend-heavy preset fits exactly one week into each calendar week.
 */
export const SESSION_TEMPLATE: { track: SessionTrack; from?: Day; label: string; hours: number }[] = [
  { track: "main", from: "Mon", label: "Read: first core resource", hours: 1.5 },
  { track: "java", from: "Tue", label: "Learn the concept", hours: 1.5 },
  { track: "main", from: "Wed", label: "Read + experiment", hours: 1.5 },
  { track: "main", from: "Fri", label: "Start the build", hours: 1.5 },
  { track: "main", from: "Sat", label: "Finish the build + write the note", hours: 4 },
  { track: "java", from: "Thu", label: "Implement it from scratch", hours: 1.5 },
  { track: "java", from: "Sun", label: "Practice problems", hours: 3 },
  { track: "review", label: "Weekly review: Done-when tests", hours: 1 },
];
const REVIEW = SESSION_TEMPLATE[SESSION_TEMPLATE.length - 1];

export const reviewKey = (weekId: string) => `rv:${weekId}`;
export const orderKey = (k: string) => `so:${k}`;
export const dayHoursKey = (d: string) => `dh:${d}`;
/** Hours already done on a session that was split over several days: { h: total, d: day of the last part, last: its hours }. */
export const partKey = (k: string) => `pd:${k}`;
export interface PartDone {
  h: number;
  d: string;
  last: number;
  /** Hours done on each day (newer entries; older ones only know the last day). */
  days?: Record<string, number>;
}
/** Rhythm in force from a date on (`rh:yyyy-mm-dd`), so a change of rhythm doesn't rewrite past days. */
export const rhythmFromKey = (d: string) => `rh:${d}`;
const EARLIEST = "0000-01-01";
export const RHYTHM_KEY = "cfg:rhythm";
export const MISS_KEY = "cfg:miss";

export const WEEKDAYS: Day[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export type Rhythm = number[]; // hours, Mon..Sun

export const RHYTHM_PRESETS: { id: string; name: string; hours: Rhythm; note: string }[] = [
  { id: "weekend", name: "Weekend-heavy", hours: [1.5, 1.5, 1.5, 0, 0, 5.5, 5.5], note: "15.5 h. Three short weekday sessions, Thursday and Friday free, the deep work on the weekend." },
  { id: "even", name: "Every day", hours: [1.5, 1.5, 1.5, 1.5, 1.5, 4, 4], note: "15.5 h. The plan's original rhythm, a session every day." },
  { id: "weekdays", name: "Weekdays only", hours: [2, 2, 2, 2, 2, 0, 0], note: "10 h. Weekends free." },
  { id: "weekends", name: "Weekends only", hours: [0, 0, 0, 0, 0, 5, 5], note: "10 h. Weekdays free." },
  { id: "light", name: "Light", hours: [1, 1, 1, 0, 0, 4, 4], note: "11 h." },
];
export const DEFAULT_RHYTHM: Rhythm = RHYTHM_PRESETS[0].hours;

// ---------- what happens when you miss ----------

export type MissMode = "push" | "spread" | "days";
export interface MissPolicy {
  mode: MissMode;
  /** Weekday indexes (0 = Mon) that take catch-up time, for mode "days". */
  days: number[];
  /** Most extra hours a day takes for catching up. */
  extra: number;
}
export const DEFAULT_MISS: MissPolicy = { mode: "push", days: [5, 6], extra: 1.5 };

export function missPolicyOf(s: State): MissPolicy {
  const v = s.entries[MISS_KEY]?.v as Partial<MissPolicy> | null | undefined;
  if (!v || typeof v !== "object") return DEFAULT_MISS;
  return {
    mode: v.mode === "spread" || v.mode === "days" ? v.mode : "push",
    days: Array.isArray(v.days) ? v.days.filter((d) => Number.isInteger(d) && d >= 0 && d < 7) : DEFAULT_MISS.days,
    extra: typeof v.extra === "number" && v.extra > 0 ? Math.min(6, v.extra) : DEFAULT_MISS.extra,
  };
}

/** Number of weeks in the longest track. */
export function planLength(c: ClientContent): number {
  return Math.max(0, ...c.tracks.map((t) => c.weeks[t]?.length ?? 0));
}

const withPlan = (plan: DayPlanView | undefined, hours: number): Pick<Session, "plan" | "steps"> =>
  !plan ? {} : plan.steps.length >= 2 ? { plan, steps: splitHours(hours, plan.steps.map((x) => x.t)) } : { plan };

export function allSessions(c: ClientContent): Session[] {
  const out: Session[] = [];
  const len = planLength(c);
  for (let n = 1; n <= len; n++) {
    // Each session gets a slot in [0, 1) within its week; tracks interleave by slot.
    const week: (Session & { slot: number })[] = [];
    let firstId = "";
    for (const t of c.tracks) {
      const w = c.weeks[t]?.[n - 1];
      if (!w) continue;
      firstId ||= w.id;
      if (w.sessions?.length) {
        const total = w.sessions.reduce((a, x) => a + x.hours, 0) || 1;
        let cum = 0;
        w.sessions.forEach((d, i) => {
          week.push({ key: keys.session(w.id, i), track: t, n, weekId: w.id, label: d.label, hours: d.hours, text: d.text, links: d.links, ...withPlan(d.plan, d.hours), base: 0, slot: ((cum + d.hours / 2) / total) * 0.99 });
          cum += d.hours;
        });
      } else
        SESSION_TEMPLATE.forEach((d, i) => {
          if (d.track !== t || !d.from) return;
          const plan = w.checklist.find((x) => x.day === d.from)?.plan;
          week.push({ key: keys.day(w.id, d.from), track: t, n, weekId: w.id, from: d.from, label: d.label, hours: d.hours, ...withPlan(plan, d.hours), base: 0, slot: i / SESSION_TEMPLATE.length });
        });
    }
    if (!firstId) continue;
    week.sort((a, b) => a.slot - b.slot || (a.track === "main" ? -1 : 1));
    week.forEach((x, i) => {
      const { slot, ...rest } = x;
      void slot;
      out.push({ ...rest, base: n * 1000 + i });
    });
    out.push({ key: reviewKey(firstId), track: "review", n, weekId: firstId, label: REVIEW.label, hours: REVIEW.hours, base: n * 1000 + 999 });
  }
  return out;
}

export function sessionText(c: ClientContent, x: Session): string {
  if (x.track === "review") return "Run this week's Done-when test on both tracks, tick what you passed, and glance at next week.";
  if (x.text !== undefined) return x.text;
  return c.weeks[x.track]?.[x.n - 1]?.checklist.find((d) => d.day === x.from)?.text ?? "";
}

export function rhythmOf(s: State): Rhythm {
  const v = s.entries[RHYTHM_KEY]?.v;
  if (Array.isArray(v) && v.length === 7 && v.every((x) => typeof x === "number" && x >= 0) && v.some((x) => x > 0)) return v as Rhythm;
  return DEFAULT_RHYTHM;
}
export const weekdayIndex = (d: Date) => (d.getDay() + 6) % 7;
export const rhythmTotal = (r: Rhythm) => r.reduce((a, b) => a + b, 0);

/** Rhythm on any date: the `rh:` entry in force then, or the current rhythm when there's no history. */
export function rhythmHistory(s: State): (d: string) => Rhythm {
  const list = Object.entries(s.entries)
    .filter(([k, e]) => k.startsWith("rh:") && Array.isArray(e.v) && e.v.length === 7)
    .map(([k, e]) => [k.slice(3), e.v as Rhythm] as const)
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const cur = rhythmOf(s);
  return (d) => {
    let r: Rhythm | undefined;
    for (const [from, v] of list) {
      if (from > d) break;
      r = v;
    }
    return r ?? cur;
  };
}

/** The entries that change the rhythm from today on, keeping past days on the rhythm they had. */
export function rhythmChange(s: State, next: Rhythm, todayKey: string): { key: string; v: unknown }[] {
  const out: { key: string; v: unknown }[] = [{ key: RHYTHM_KEY, v: next }];
  if (!Object.keys(s.entries).some((k) => k.startsWith("rh:") && s.entries[k]?.v)) out.push({ key: rhythmFromKey(EARLIEST), v: rhythmOf(s) });
  out.push({ key: rhythmFromKey(todayKey), v: next });
  return out;
}

/** What's been done on a session: ticked steps, parts, or all of it. */
export interface Credit {
  /** Hours done (the session's hours once it's done). */
  hours: number;
  /** Hours done on each day, where the day is known. */
  byDay: Map<string, number>;
  /** Steps ticked. */
  steps: Set<number>;
  /** Hours done on steps that aren't ticked yet (a long step done over several days). */
  stepPart: Map<number, number>;
  done: boolean;
  doneOn?: string;
}

/**
 * Progress on one session. A session is done when its own box is ticked or every step is. Hours count on
 * the day they were done: each step on its day, each part on its day, and only what's left on the day the
 * session was finished (so finishing the last part doesn't use up the whole session's hours that day).
 */
export function creditOf(s: State, x: Session): Credit | undefined {
  const byDay = new Map<string, number>();
  const add = (d: string, h: number) => {
    if (h > 0.001) byDay.set(d, (byDay.get(d) ?? 0) + h);
  };
  let hours = 0;
  const steps = new Set<number>();
  const stepPart = new Map<number, number>();
  let lastStep = "";
  x.steps?.forEach((h, i) => {
    // Hours done of this step on earlier days, before it was finished (or so far, if it isn't).
    let p = 0;
    for (const [d, ph] of Object.entries(stepPartDays(s.entries[stepPartKey(x.key, i)]?.v))) {
      const take = Math.min(ph, h - p);
      if (take <= 0) break;
      add(d, take);
      p += take;
    }
    hours += p;
    const e = s.entries[stepKey(x.key, i)];
    if (!e?.v) {
      if (p > 0.001) stepPart.set(i, p);
      return;
    }
    const d = entryDay(e);
    steps.add(i);
    add(d, h - p);
    hours += h - p;
    if (d > lastStep) lastStep = d;
  });
  const v = s.entries[partKey(x.key)]?.v as Partial<PartDone> | null | undefined;
  if (v && typeof v === "object" && typeof v.h === "number" && v.h > 0 && typeof v.d === "string") {
    const days = v.days && typeof v.days === "object" ? v.days : { [v.d]: typeof v.last === "number" ? v.last : v.h };
    for (const [d, h] of Object.entries(days)) if (typeof h === "number") add(d, h);
    hours += v.h;
  }
  const e = s.entries[x.key];
  if (e?.v || (x.steps && steps.size === x.steps.length)) {
    const d = e?.v ? entryDay(e) : lastStep;
    add(d, x.hours - Math.min(x.hours, hours));
    return { hours: x.hours, byDay, steps, stepPart, done: true, doneOn: d };
  }
  if (hours <= 0) return undefined;
  return { hours: Math.min(hours, x.hours), byDay, steps, stepPart, done: false };
}
const order = (s: State, x: Session) => {
  const v = s.entries[orderKey(x.key)]?.v;
  return typeof v === "number" ? v : x.base;
};

export interface Planned extends Session {
  date: string;
  /**
   * Set when a session is longer than the time left on a day and gets split over several days.
   * `hours` is then this part's hours; `total` is the whole session.
   */
  part?: { i: number; of: number; total: number };
  /** For a session with steps: the steps not done yet that this day covers. */
  todo?: number[];
  /**
   * For a part that starts or ends inside a step: the hours of each step in `todo` that fall on this
   * day, so a step cut over two days shows only its share on each.
   */
  stepHours?: Record<number, number>;
}

/** Shortest part worth splitting a session into: less time than this on a day isn't used for a long session. */
export const MIN_PART = 0.5;
export interface Plan {
  sessions: Session[];
  /** Pending sessions with the day each is planned for, in order. */
  planned: Planned[];
  byDate: Map<string, Planned[]>;
  /** First planned day of each pending session. */
  plannedOn: Map<string, string>;
  /** Hours already done on sessions split over several days with "Done with this part". */
  partDone: Map<string, PartDone>;
  /** Progress on every session that has some: steps, parts, or done. */
  credit: Map<string, Credit>;
  /** The plan as it would have run from the start date with nothing missed (past days on the rhythm they had). */
  baseline: Planned[];
  doneKeys: Set<string>;
  doneOn: Map<string, string>;
  /** First day the queue fills from. */
  from: string;
  finish: string | null;
  /** Hours behind the plan since the start, and the extra time given to each coming day to catch up. */
  missed: number;
  catchUp: Map<string, number>;
  /** Hours done today, on any session (whole sessions, steps, parts). */
  usedToday: number;
}

interface FillOpts {
  rhythm: Rhythm;
  /** Per-date hours that replace the rhythm for that date. */
  hoursOn: (d: string) => number | undefined;
  /** Hours already used on the first day (sessions done today). */
  usedFirst: number;
  /** Hours already done on a session, so only the rest is planned. */
  doneHours?: (k: string) => number;
  /** Steps of a session not done yet, in order, with the hours left on each (`part` when some is done). */
  stepsLeft?: (k: string) => { i: number; h: number; part?: boolean }[];
  /** Extra catch-up hours to hand out, and the rule for which days take them. */
  catchUp?: { hours: number; policy: MissPolicy; given: Map<string, number> };
}

/**
 * Fill days with sessions in order, keeping each track's own order and every review after its week.
 *
 * A session that doesn't fit whole in the time left on a day is split: the day takes a part of it and
 * the rest goes on the next study day. Without this, a day shorter than every next session (a 1.5 h
 * weekday when the next sessions are a 3 h lecture and a 3 h problem set) would stay empty.
 *
 * A day's hours (its rhythm or the hours set for that date, plus any catch-up, minus what's already
 * done today) are a hard limit: nothing is planned past them. What doesn't fit moves to the next study
 * day, so the finish date moves instead.
 */
function fill(pending: Session[], fromDay: string, o: FillOpts): Planned[] {
  // Shortest part worth splitting off; on a rhythm whose days are all shorter, a whole day.
  const minPart = Math.min(MIN_PART, Math.max(0.25, ...o.rhythm));
  const left = [...pending];
  const out: Planned[] = [];
  const rest = new Map<string, number>(); // hours still to plan, per session
  for (const x of left) rest.set(x.key, Math.max(0.25, x.hours - (o.doneHours?.(x.key) ?? 0)));
  const first = new Map(rest);
  /**
   * Hours of a part: it ends where a step ends when that wastes at most half an hour of the day,
   * otherwise it uses the whole room and the step it stops in carries over to the next part.
   */
  const cut = (k: string, r: number, room: number) => {
    const steps = o.stepsLeft?.(k);
    if (!steps?.length) return room;
    const doneHere = first.get(k)! - r;
    let cum = 0;
    let best = 0;
    for (const st of steps) {
      cum += st.h;
      const t = cum - doneHere;
      if (t > room + 0.01) break;
      if (t > 0.01) best = t;
    }
    return best >= minPart - 0.01 && room - best <= 0.5 + 0.01 ? best : room;
  };
  const unplannedWeek = new Map<number, number>(); // week -> non-review sessions not yet placed
  for (const x of left) if (x.track !== "review") unplannedWeek.set(x.n, (unplannedWeek.get(x.n) ?? 0) + 1);
  const finish = (i: number) => {
    const x = left[i];
    left.splice(i, 1);
    if (x.track !== "review") unplannedWeek.set(x.n, unplannedWeek.get(x.n)! - 1);
  };
  let d = parseDate(fromDay);
  for (let guard = 0; left.length && guard < 3650; guard++, d = addDays(d, 1)) {
    const key = dayKey(d);
    const wd = weekdayIndex(d);
    const set = o.hoursOn(key);
    let extra = 0;
    const cu = o.catchUp;
    if (cu && cu.hours > 0.01 && set === undefined) {
      const ok = cu.policy.mode === "spread" ? o.rhythm[wd] > 0 : cu.policy.mode === "days" && cu.policy.days.includes(wd);
      if (ok) {
        extra = Math.min(cu.hours, cu.policy.extra);
        cu.hours -= extra;
        cu.given.set(key, extra);
      }
    }
    const cap = Math.max(0, (set ?? o.rhythm[wd]) + extra - (guard === 0 ? o.usedFirst : 0));
    let used = 0;
    let placed = true;
    const splitToday = new Set<string>(); // sessions already given a part of this day
    while (placed && used < cap - 0.01) {
      placed = false;
      const seen = new Set<SessionTrack>();
      let splitAt = -1; // first candidate that could take a part of the day instead
      let reviewAt = -1; // a review is split only when nothing else can be
      for (let i = 0; i < left.length; i++) {
        const x = left[i];
        if (seen.has(x.track)) continue; // only the next session of each track is a candidate
        seen.add(x.track);
        if (x.track === "review" && (unplannedWeek.get(x.n) ?? 0) > 0) continue;
        if (splitToday.has(x.key)) continue;
        const r = rest.get(x.key)!;
        if (used + r > cap + 0.01) {
          if (x.track === "review") reviewAt = i;
          else if (splitAt < 0) splitAt = i;
          continue;
        }
        used += r;
        out.push({ ...x, hours: r, date: key });
        finish(i);
        placed = true;
        break;
      }
      // Nothing fits whole: give what's left of the day to a part of the first session that's next.
      const room = Math.floor((cap - used + 0.01) * 4) / 4;
      const at = splitAt >= 0 ? splitAt : reviewAt;
      if (!placed && at >= 0 && room >= minPart - 0.01) {
        const x = left[at];
        const r = rest.get(x.key)!;
        const take = cut(x.key, r, room);
        out.push({ ...x, hours: take, date: key, part: { i: 0, of: 0, total: x.hours } });
        rest.set(x.key, r - take);
        splitToday.add(x.key);
        used += take;
        placed = true; // a part that ends at a step can leave room for a short session after it
      }
    }
  }
  // Number the parts of each split session; a part already done counts as part 1.
  const parts = new Map<string, Planned[]>();
  for (const p of out) parts.set(p.key, [...(parts.get(p.key) ?? []), p]);
  for (const [k, list] of parts) {
    // (Steps ticked don't count as a part: the session shows how many steps are done instead.)
    const before = (o.doneHours?.(k) ?? 0) > 0 && !o.stepsLeft?.(k).length ? 1 : 0;
    if (list.length + before < 2) continue;
    list.forEach((p, i) => (p.part = { i: before + i + 1, of: before + list.length, total: p.part?.total ?? pending.find((x) => x.key === k)!.hours }));
  }
  // Which of the steps left each day covers, by hours.
  if (o.stepsLeft)
    for (const [k, list] of parts) {
      const steps = o.stepsLeft(k);
      if (!steps.length) continue;
      let at = 0;
      for (const p of list) {
        const to = at + p.hours;
        let cum = 0;
        p.todo = [];
        const share: Record<number, number> = {};
        let cutStep = false;
        for (const st of steps) {
          const a = cum;
          cum += st.h;
          if (cum > at + 0.01 && a < to - 0.01) {
            p.todo.push(st.i);
            share[st.i] = Math.min(cum, to) - Math.max(a, at);
            if (share[st.i] < st.h - 0.01 || st.part) cutStep = true;
          }
        }
        if (cutStep) p.stepHours = share;
        at = to;
      }
    }
  return out;
}

/** The live plan: what's left, from today (or the start date) onward. */
export function buildPlan(c: ClientContent, s: State, start: string, today: Date): Plan {
  const sessions = allSessions(c);
  const rhythm = rhythmOf(s);
  const todayKey = dayKey(today);
  const from = start > todayKey ? start : todayKey;
  const doneKeys = new Set<string>();
  const doneOn = new Map<string, string>();
  const partDone = new Map<string, PartDone>();
  const credit = new Map<string, Credit>();
  let usedToday = 0;
  let doneBefore = 0;
  for (const x of sessions) {
    const cr = creditOf(s, x);
    if (!cr) continue;
    credit.set(x.key, cr);
    if (cr.done) {
      doneKeys.add(x.key);
      doneOn.set(x.key, cr.doneOn!);
    } else {
      const v = s.entries[partKey(x.key)]?.v as Partial<PartDone> | null | undefined;
      if (v && typeof v === "object" && typeof v.h === "number" && v.h > 0 && typeof v.d === "string")
        partDone.set(x.key, { h: Math.min(v.h, x.hours), d: v.d, last: typeof v.last === "number" ? v.last : v.h, ...(v.days ? { days: v.days } : {}) });
    }
    if (from === todayKey) usedToday += cr.byDay.get(todayKey) ?? 0;
    let known = 0;
    for (const [d, h] of cr.byDay) {
      known += h;
      if (d < todayKey) doneBefore += h;
    }
    // Earlier parts of an older split session whose day wasn't kept: done before today.
    doneBefore += Math.max(0, cr.hours - known);
  }
  const pending = sessions.filter((x) => !doneKeys.has(x.key)).sort((a, b) => order(s, a) - order(s, b) || a.base - b.base);
  const hoursOn = (d: string) => {
    const v = s.entries[dayHoursKey(d)]?.v;
    return typeof v === "number" ? v : undefined;
  };
  const rhythmAt = rhythmHistory(s);
  // The plan as it would have run with nothing missed: past days on the rhythm you had then, with the
  // days you changed by hand (a skipped day, a holiday) as you set them.
  const baseline = fill(sessions, start, { rhythm, hoursOn: (d) => (d < todayKey ? (hoursOn(d) ?? rhythmAt(d)[weekdayIndex(parseDate(d))]) : undefined), usedFirst: 0 });
  // Behind: what that plan had done before today, minus what you did. No time limit: everything missed counts.
  let missed = 0;
  if (from === todayKey) {
    const expected = baseline.reduce((a, p) => a + (p.date < todayKey ? p.hours : 0), 0);
    missed = Math.max(0, expected - doneBefore);
  }
  const policy = missPolicyOf(s);
  const catchUp = new Map<string, number>();
  const stepsLeft = (k: string) => {
    const x = sessions.find((y) => y.key === k);
    const cr = credit.get(k);
    return (x?.steps ?? [])
      .map((h, i) => {
        const p = cr?.stepPart.get(i) ?? 0;
        return p > 0 ? { i, h: Math.max(0.25, h - p), part: true } : { i, h };
      })
      .filter((st) => !cr?.steps.has(st.i));
  };
  const planned = fill(pending, from, {
    rhythm,
    hoursOn,
    usedFirst: usedToday,
    doneHours: (k) => credit.get(k)?.hours ?? 0,
    stepsLeft,
    catchUp: policy.mode === "push" ? undefined : { hours: missed, policy, given: catchUp },
  });
  const byDate = new Map<string, Planned[]>();
  const plannedOn = new Map<string, string>();
  for (const p of planned) {
    byDate.set(p.date, [...(byDate.get(p.date) ?? []), p]);
    if (!plannedOn.has(p.key)) plannedOn.set(p.key, p.date);
  }
  return { sessions, planned, byDate, plannedOn, partDone, credit, baseline, doneKeys, doneOn, from, finish: planned.length ? planned[planned.length - 1].date : null, missed, catchUp, usedToday };
}

/**
 * The plan as it would run with nothing missed, from the start date: on the current rhythm, or with
 * `today`, past days on the rhythm they had then.
 */
export function baselinePlan(c: ClientContent, s: State, start: string, today?: Date): Planned[] {
  const t = today ? dayKey(today) : "";
  const at = rhythmHistory(s);
  return fill(allSessions(c), start, { rhythm: rhythmOf(s), hoursOn: (d) => (d < t ? at(d)[weekdayIndex(parseDate(d))] : undefined), usedFirst: 0 });
}

export interface Pace {
  done: number;
  total: number;
  /** Sessions that should be done before today, on the baseline. */
  expected: number;
  /** Positive: ahead by this many sessions. Negative: behind. */
  diff: number;
  baselineFinish: string | null;
}
export function pace(c: ClientContent, s: State, start: string, today: Date, plan: Plan): Pace {
  const t = dayKey(today);
  // A split session counts once, on the day of its last part.
  const expected = plan.baseline.filter((p) => p.date < t && (!p.part || p.part.i === p.part.of)).length;
  const base = baselinePlan(c, s, start, today);
  const doneCount = plan.doneKeys.size;
  return { done: doneCount, total: plan.sessions.length, expected, diff: doneCount - expected, baselineFinish: base.length ? base[base.length - 1].date : null };
}

/**
 * Start date for "I'm on week N": the earliest start (so the most of weeks 1 to N-1 falls before today)
 * at which week N still starts today or later on your rhythm. Weeks differ in length, so this is
 * searched rather than assumed to be one plan week per calendar week; that way Pace and catch-up start
 * at zero instead of showing you behind straight away.
 */
export function startForPlanWeek(c: ClientContent, s: State, today: Date, week: number): string {
  const t = dayKey(today);
  const firstOf = (k: number) => baselinePlan(c, s, dayKey(addDays(today, -k))).find((p) => p.n >= week)?.date ?? "9999-12-31";
  if (week <= 1) return t;
  let lo = 0; // week N starts today or later from here
  let hi = (week - 1) * 7 * 4; // and before today from here (a light rhythm is at least a quarter as fast)
  if (firstOf(hi) >= t) return dayKey(addDays(today, -hi));
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (firstOf(mid) >= t) lo = mid;
    else hi = mid;
  }
  return dayKey(addDays(today, -lo));
}

/** The plan week you're working on: the week of the first session not done yet. */
export function currentWeek(plan: Plan, track?: SessionTrack): number {
  const first = plan.planned.find((p) => !track || p.track === track);
  if (first) return first.n;
  return Math.max(1, ...plan.sessions.filter((x) => !track || x.track === track).map((x) => x.n));
}

// ---------- streaks ----------

export const MIN_WEEK_SESSIONS = 2;

export interface WeekStat {
  monday: string;
  sessions: number;
  hours: number;
}
/** Sessions done per calendar week (Mon-Sun), keyed by that week's Monday. */
export function weekStats(plan: Plan): Map<string, WeekStat> {
  const out = new Map<string, WeekStat>();
  const hours = new Map(plan.sessions.map((x) => [x.key, x.hours]));
  for (const [k, d] of plan.doneOn) {
    const dt = parseDate(d);
    const mon = dayKey(addDays(dt, -weekdayIndex(dt)));
    const w = out.get(mon) ?? { monday: mon, sessions: 0, hours: 0 };
    w.sessions++;
    w.hours += hours.get(k) ?? 0;
    out.set(mon, w);
  }
  return out;
}

/**
 * Weeks in a row with at least the minimum week (two sessions). A weekend-heavy rhythm has quiet
 * weekdays, so the streak counts weeks rather than days; this week only counts once it's hit, and
 * doesn't break the streak until it's over.
 */
export function weekStreak(plan: Plan, today: Date): { current: number; best: number; thisWeek: WeekStat } {
  const stats = weekStats(plan);
  const mon = addDays(today, -weekdayIndex(today));
  const thisKey = dayKey(mon);
  const thisWeek = stats.get(thisKey) ?? { monday: thisKey, sessions: 0, hours: 0 };
  const ok = (k: string) => (stats.get(k)?.sessions ?? 0) >= MIN_WEEK_SESSIONS;
  let current = ok(thisKey) ? 1 : 0;
  for (let d = addDays(mon, -7); ok(dayKey(d)); d = addDays(d, -7)) current++;
  let best = 0;
  if (stats.size) {
    const first = [...stats.keys()].sort()[0];
    let run = 0;
    for (let d = parseDate(first); dayKey(d) <= thisKey; d = addDays(d, 7)) {
      run = ok(dayKey(d)) ? run + 1 : 0;
      best = Math.max(best, run);
    }
  }
  return { current, best: Math.max(best, current), thisWeek };
}
