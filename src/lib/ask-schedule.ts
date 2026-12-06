// Reworking the schedule from a typed request ("I can only do 1 hour on weekdays", "take Friday off",
// "I'm away 20 Dec to 3 Jan", "catch up on weekends"). The request becomes a proposal: the settings it
// would change and the finish date before and after. Nothing is saved until the person confirms.
// Content is never squeezed: changing days or hours only moves the finish date.
import type { ClientContent } from "./content";
import type { State } from "./merge";
import { buildPlan, dayHoursKey, rhythmChange, DEFAULT_MISS, MISS_KEY, missPolicyOf, RHYTHM_KEY, RHYTHM_PRESETS, rhythmOf, rhythmTotal, WEEKDAYS, weekdayIndex, type MissPolicy, type Rhythm } from "./sessions";
import { addDays, dayKey, fmt, parseDate } from "./schedule";

export interface Proposal {
  /** What changes, one line each. */
  changes: string[];
  entries: { key: string; v: unknown }[];
  /** The values those keys hold now, to undo the change. */
  undo: { key: string; v: unknown }[];
  finishBefore: string | null;
  finishAfter: string | null;
}
export interface ScheduleCtx {
  c: ClientContent;
  s: State;
  start: string;
  startSet: boolean;
  today: Date;
}
export type ScheduleReply = { kind: "proposal"; text: string; proposal: Proposal } | { kind: "info"; text: string; suggest?: string[] };

const DAY_NAMES = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_RE = "(mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)s?";
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_RE = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const NUM_WORDS: Record<string, number> = { half: 0.5, one: 1, an: 1, a: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20 };

const dayIdx = (w: string) => DAY_NAMES.findIndex((d) => d.startsWith(w.slice(0, 3)));
const hoursLabel = (h: number) => (h === 0 ? "no study" : `${+h.toFixed(2)} h`);
const dayList = (ix: number[]) => (ix.length === 7 ? "every day" : same(ix, [0, 1, 2, 3, 4]) ? "weekdays" : same(ix, [5, 6]) ? "weekends" : ix.map((i) => WEEKDAYS[i]).join(", "));
const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const round = (h: number) => Math.round(h * 2) / 2;

/** Hours named in the text: "2h", "1.5 hours", "90 min", "an hour", "half an hour". */
function hoursIn(q: string): number | undefined {
  let m = q.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)\b/);
  if (m) return Number(m[1]);
  m = q.match(/(\d+)\s*(?:m|min|mins|minutes)\b/);
  if (m) return Number(m[1]) / 60;
  if (/\bhalf an hour\b/.test(q)) return 0.5;
  m = q.match(/\b(an|a|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)(?: and a half)? hours?\b/);
  if (m) return NUM_WORDS[m[1]] + (/and a half/.test(m[0]) ? 0.5 : 0);
  return undefined;
}

/** Weekdays named as a repeating rule: "weekdays", "weekends", "mon to fri", "tuesdays and thursdays". */
function weeklyDays(q: string): number[] {
  const out = new Set<number>();
  if (/\b(every ?day|daily|all week|each day)\b/.test(q)) [0, 1, 2, 3, 4, 5, 6].forEach((i) => out.add(i));
  if (/\bweekdays?\b|\bwork ?days?\b/.test(q)) [0, 1, 2, 3, 4].forEach((i) => out.add(i));
  if (/\bweekends?\b/.test(q)) [5, 6].forEach((i) => out.add(i));
  const range = q.match(new RegExp(`\\b${DAY_RE}\\s*(?:to|-|–|through|thru|till|until)\\s*${DAY_RE}\\b`));
  let rest = q;
  if (range) {
    const a = dayIdx(range[1]);
    const b = dayIdx(range[2]);
    for (let i = a; ; i = (i + 1) % 7) {
      out.add(i);
      if (i === b) break;
    }
    rest = q.replace(range[0], " ");
  }
  for (const m of rest.matchAll(new RegExp(`\\b${DAY_RE}\\b`, "g"))) {
    // "this friday" / "next friday" is one date, not a weekly rule.
    const before = rest.slice(Math.max(0, m.index! - 6), m.index);
    if (!/\b(this|next)\s*$/.test(before)) out.add(dayIdx(m[1]));
  }
  return [...out].sort();
}

/** One date in the text: today, tomorrow, this/next friday, 25 dec, dec 25, 2027-01-05. */
function parseOneDate(s: string, today: Date): Date | undefined {
  s = s.trim();
  if (/^today|^tonight/.test(s)) return today;
  if (/^tomorrow/.test(s)) return addDays(today, 1);
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = s.match(new RegExp(`^(this|next)\\s+${DAY_RE}`));
  if (m) {
    const want = dayIdx(m[2]);
    let diff = (want - weekdayIndex(today) + 7) % 7;
    if (m[1] === "next" && diff === 0) diff = 7;
    return addDays(today, diff);
  }
  const dm = s.match(new RegExp(`^(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH_RE}`)) ?? s.match(new RegExp(`^${MONTH_RE}\\s+(\\d{1,2})(?:st|nd|rd|th)?`));
  if (dm) {
    const [d, mon] = /^\d/.test(dm[1]) ? [+dm[1], dm[2]] : [+dm[2], dm[1]];
    const mi = MONTHS.indexOf(mon.slice(0, 3));
    let x = new Date(today.getFullYear(), mi, d);
    if (dayKey(x) < dayKey(today)) x = new Date(today.getFullYear() + 1, mi, d);
    return x;
  }
  return undefined;
}

const DATE_RE = `(today|tonight|tomorrow|\\d{4}-\\d{2}-\\d{2}|(?:this|next)\\s+${DAY_RE}|\\d{1,2}(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH_RE}|${MONTH_RE}\\s+\\d{1,2}(?:st|nd|rd|th)?)`;

/** Dates named in the text: one date, or every day of "from 20 dec to 3 jan". */
function datesIn(q: string, today: Date): string[] {
  const r = q.match(new RegExp(`${DATE_RE}\\s*(?:to|-|–|until|till|through|thru)\\s*${DATE_RE}`));
  if (r) {
    const ends = [...r[0].matchAll(new RegExp(DATE_RE, "g"))].map((m) => parseOneDate(m[0], today));
    const a = ends[0];
    const b = ends[ends.length - 1];
    if (a && b && b >= a) {
      const out: string[] = [];
      for (let d = a; d <= b && out.length < 92; d = addDays(d, 1)) out.push(dayKey(d));
      return out;
    }
  }
  const out: string[] = [];
  for (const m of q.matchAll(new RegExp(DATE_RE, "g"))) {
    const d = parseOneDate(m[0], today);
    if (d) out.push(dayKey(d));
  }
  return [...new Set(out)];
}

const OFF = /\b(off|skip|skipping|busy|away|cant|cannot|can not|wont|unable|no study|not study|dont study|day off|days off|holiday|vacation|break|travel|travell?ing|sick)\b/;

function propose(ctx: ScheduleCtx, list: { key: string; v: unknown }[], changes: string[], startAfter = ctx.start): Proposal {
  // A new rhythm applies from today on; past days keep the rhythm they had.
  const r = list.find((x) => x.key === RHYTHM_KEY);
  if (r) list = [...list.filter((x) => x !== r), ...rhythmChange(ctx.s, r.v as Rhythm, dayKey(ctx.today))];
  const now = Date.now();
  const next: State = { ...ctx.s, entries: { ...ctx.s.entries } };
  for (const x of list) next.entries[x.key] = { v: x.v, t: now };
  const before = buildPlan(ctx.c, ctx.s, ctx.start, ctx.today).finish;
  const after = buildPlan(ctx.c, next, startAfter, ctx.today).finish;
  return { changes, entries: list, undo: list.map((x) => ({ key: x.key, v: ctx.s.entries[x.key]?.v ?? null })), finishBefore: before, finishAfter: after };
}

function reply(p: Proposal, lead = "Here's what I'd change:"): ScheduleReply {
  return { kind: "proposal", text: lead, proposal: p };
}

/** Undo text for after a change, and the "finish moves from X to Y" line for the card. */
export function finishLine(p: Proposal): string {
  const a = p.finishBefore ? fmt(parseDate(p.finishBefore)) : "now";
  const b = p.finishAfter ? fmt(parseDate(p.finishAfter)) : "now";
  if (p.finishBefore === p.finishAfter) return `Your finish date stays ${b}.`;
  const later = (p.finishAfter ?? "") > (p.finishBefore ?? "");
  return `Your finish date moves ${later ? "later" : "earlier"}, from ${a} to ${b}. The content stays the same; only the dates move.`;
}

/** Is this a request to change the schedule? Questions about it ("what's today?") are not. */
export function isScheduleRequest(q: string): boolean {
  if (/\b(reschedule|rework|re-?plan|rearrange|change|update|adjust|edit|set|switch|move)\b.*\b(schedule|plan|rhythm|study days?|hours|pace|start)\b/.test(q)) return true;
  if (/\b(catch up|missed|miss a day|push back|spread)\b/.test(q) && !/^(what|how|why) /.test(q)) return true;
  if ((new RegExp(`\\bstart(?:ing)?\\s+(?:on\\s+|from\\s+)?${DATE_RE}`).test(q) || /\bstart\s+(on|from|again|over)\b|\b(start date)\b/.test(q)) && !/^(when|what)\b/.test(q)) return true;
  const hasDay = new RegExp(`\\b${DAY_RE}\\b|\\b(weekdays?|weekends?|every ?day|daily|today|tomorrow|tonight)\\b|${DATE_RE}`).test(q);
  if (hasDay && OFF.test(q)) return true;
  if (hasDay && /\b(add|also|too|as well|include|study on)\b/.test(q) && !/^(what|which|when|where)\b/.test(q)) return true;
  if (hoursIn(q) !== undefined && (hasDay || /\b(a|per|each|every) week\b|\bweekly\b/.test(q)) && !/^(what|which|when|where|how many)\b/.test(q)) return true;
  if (/\b(weekend heavy|weekdays only|weekends only|light (plan|rhythm|pace)|lighter|heavier|more time|less time)\b/.test(q)) return true;
  return false;
}

const HELP: ScheduleReply = {
  kind: "info",
  text: "Tell me how you want to study and I'll show the new finish date before changing anything. For example: \"2 hours on weekdays and 5 on weekends\", \"take Fridays off\", \"I'm away from 20 Dec to 3 Jan\", \"I can do 10 hours a week\", \"catch up missed time on weekends\" or \"start next Monday\".",
  suggest: ["Take Fridays off", "I can do 10 hours a week", "Catch up missed time on weekends"],
};

/** Turns a request into a proposal, or explains what it can do. */
export function scheduleChange(ctx: ScheduleCtx, q: string): ScheduleReply {
  const { today, s } = ctx;
  const rhythm = rhythmOf(s);
  const h = hoursIn(q);

  // How missed time is handled.
  if (/\b(catch up|missed|miss|push back|push it back|spread)\b/.test(q) && !/\b(away|vacation|holiday)\b/.test(q)) {
    const cur = missPolicyOf(s);
    let next: MissPolicy | undefined;
    if (/\bpush\b|\bjust move\b|\bdont catch up\b|\bno catch ?up\b/.test(q)) next = { ...cur, mode: "push" };
    else if (/\bspread\b|\bevery day\b|\bnext (few|couple)/.test(q)) next = { ...cur, mode: "spread" };
    else {
      const days = weeklyDays(q);
      if (days.length) next = { ...cur, mode: "days", days };
    }
    if (next) {
      const extra = q.match(/(\d+(?:\.\d+)?)\s*(?:h|hours?)\s*(?:extra|more)|(?:at most|max(?:imum)?|up to)\s*(\d+(?:\.\d+)?)/);
      if (extra) next.extra = Math.max(0.5, Math.min(6, Number(extra[1] ?? extra[2])));
      const what =
        next.mode === "push" ? "Missed time just pushes the plan back (no catch-up)." :
        next.mode === "spread" ? `Missed time is spread over the coming study days, at most ${next.extra} h extra a day.` :
        `Missed time is caught up on ${dayList(next.days)}, at most ${next.extra} h extra a day.`;
      return reply(propose(ctx, [{ key: MISS_KEY, v: next }], [what]));
    }
  }

  // A new start date.
  const sm = q.match(new RegExp(`\\bstart(?:ing)?\\s+(?:the plan\\s+)?(?:on|from)?\\s*${DATE_RE}`)) ?? q.match(/\bstart(?:ing)?\s+(?:the plan\s+)?(over|again|today|now)\b/);
  if (sm) {
    const d = /^(over|again|now)$/.test(sm[1]) ? today : parseOneDate(sm[1], today);
    if (d) {
      const iso = dayKey(d);
      if (iso < dayKey(today)) return { kind: "info", text: "Pick a start date from today on. To mark weeks you've already done, use \"I'm on week N\" in Settings." };
      return reply(propose(ctx, [{ key: "cfg:start", v: iso }], [`The plan starts on ${fmt(d)}.`], iso));
    }
  }

  // One-off dates: "can't study tomorrow", "away 20 Dec to 3 Jan", "only 1 hour on 25 dec".
  const dates = datesIn(q, today).filter((d) => d >= dayKey(today));
  const oneOff = dates.length > 0 && (/\b(today|tonight|tomorrow|this|next)\b/.test(q) || new RegExp(`\\d{1,2}(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH_RE}|${MONTH_RE}\\s+\\d|\\d{4}-\\d{2}-\\d{2}`).test(q));
  if (oneOff) {
    const off = OFF.test(q) && !/\bonly\b/.test(q);
    const hours = off ? 0 : h;
    if (hours === undefined) return { kind: "info", text: `How many hours can you study on ${dates.length > 1 ? "those days" : fmt(parseDate(dates[0]))}? For example "only 1 hour tomorrow" or "I can't study tomorrow".` };
    const list = dates.map((d) => ({ key: dayHoursKey(d), v: hours }));
    const label = dates.length > 1 ? `${fmt(parseDate(dates[0]))} to ${fmt(parseDate(dates[dates.length - 1]))}` : fmt(parseDate(dates[0]));
    return reply(propose(ctx, list, [hours === 0 ? `No study on ${label}. Those sessions move to your next study days.` : `${hoursLabel(hours)} on ${label} (just ${dates.length > 1 ? "those days" : "that day"}; your weekly rhythm stays).`]));
  }

  // Presets by name.
  if (h === undefined) {
    const preset =
      /\bweekend heavy\b/.test(q) ? RHYTHM_PRESETS.find((p) => p.id === "weekend") :
      /\bweekdays only\b|\bonly (on )?weekdays\b|\bweekends? (off|free)\b/.test(q) ? RHYTHM_PRESETS.find((p) => p.id === "weekdays") :
      /\bweekends only\b|\bonly (on )?weekends\b|\bweekdays (off|free)\b/.test(q) ? RHYTHM_PRESETS.find((p) => p.id === "weekends") :
      /\blight(er)?\b/.test(q) ? RHYTHM_PRESETS.find((p) => p.id === "light") :
      undefined;
    if (preset) return reply(propose(ctx, [{ key: RHYTHM_KEY, v: preset.hours }], [`Switch to the ${preset.name} rhythm: ${describe(preset.hours)} (${rhythmTotal(preset.hours)} h a week).`]));
  }

  // Total hours a week: scale the current study days to fit.
  if (h !== undefined && /\b(a|per|each|every) week\b|\bweekly\b|\bin total\b/.test(q) && !weeklyDays(q).length) {
    const total = rhythmTotal(rhythm);
    const next = rhythm.map((x) => round((x / total) * h));
    if (!next.some((x) => x > 0)) return { kind: "info", text: "That's too little to schedule anything. Try at least an hour a week." };
    return reply(propose(ctx, [{ key: RHYTHM_KEY, v: next }], [`About ${rhythmTotal(next)} h a week, on the same days as now: ${describe(next)}.`]));
  }

  // Weekly rules, possibly several: "2 hours on weekdays and 5 on weekends", "take fridays off".
  const parts = q.split(/\b(?:and|but|,|;|also|plus)\b/).map((x) => x.trim()).filter(Boolean);
  const next = [...rhythm];
  const changes: string[] = [];
  let lastHours: number | undefined;
  for (const part of parts) {
    const days = weeklyDays(part);
    if (!days.length) continue;
    let hh = OFF.test(part) && !/\bonly\b/.test(part) ? 0 : (hoursIn(part) ?? (part.match(/\b(\d+(?:\.\d+)?)\b/) ? Number(part.match(/\b(\d+(?:\.\d+)?)\b/)![1]) : undefined));
    if (hh === undefined && /\b(add|also|too|as well|include|study on)\b/.test(part)) hh = lastHours ?? Math.min(...rhythm.filter((x) => x > 0));
    if (hh === undefined) hh = lastHours;
    if (hh === undefined || hh > 16) continue;
    lastHours = hh;
    for (const d of days) next[d] = hh;
    changes.push(`${dayList(days)[0].toUpperCase()}${dayList(days).slice(1)}: ${hoursLabel(hh)}${days.length > 1 && hh ? " each" : ""}.`);
  }
  if (changes.length) {
    if (!next.some((x) => x > 0)) return { kind: "info", text: "That leaves no study days at all. Keep at least one day with some hours." };
    if (same(next, rhythm)) return { kind: "info", text: `That's already your schedule: ${describe(rhythm)}.` };
    changes.push(`New week: ${describe(next)} (${rhythmTotal(next)} h, was ${rhythmTotal(rhythm)} h).`);
    return reply(propose(ctx, [{ key: RHYTHM_KEY, v: next }], changes));
  }

  return { ...HELP, text: `I can change your schedule, but I didn't catch what to change. ${HELP.text}` };
}

export function describe(r: Rhythm): string {
  const on = r.map((h, i) => ({ h, i })).filter((x) => x.h > 0);
  return on.map((x) => `${WEEKDAYS[x.i]} ${+x.h.toFixed(2)} h`).join(", ");
}

export const SCHEDULE_HELP = HELP;
export { DEFAULT_MISS };
