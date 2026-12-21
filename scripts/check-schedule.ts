// Regression check for the scheduler: runs the real plan through buildPlan with thousands of random
// progress states, rhythms and missed-day modes, and fails if any day is planned past its hours, or if
// the step hours Today shows for a day add up to more than the hours planned for it.
//
//   npm run check:schedule
import { clientContent } from "@/server/content";
import { allSessions, buildPlan, dayHoursKey, MISS_KEY, partKey, stepPartKey, RHYTHM_KEY, RHYTHM_PRESETS, rhythmOf, stepKey, weekdayIndex, type Planned } from "@/lib/sessions";
import { addDays, dayKey, parseDate } from "@/lib/schedule";
import type { State } from "@/lib/merge";

const RUNS = Number(process.env.RUNS ?? 2000);
const c = clientContent();
const sessions = allSessions(c);
let seed = Number(process.env.SEED ?? 1);
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];

/** Hours Today shows for a planned item: its steps for the day, or its own hours. */
function shown(p: Planned, done: Set<number> | undefined): number {
  if (!p.steps) return p.hours;
  return p.steps.reduce((a, h, i) => {
    if (done?.has(i)) return a;
    if (p.part && !p.todo?.includes(i)) return a;
    return a + (p.stepHours?.[i] ?? h);
  }, 0);
}

let failures = 0;
const fail = (msg: string) => {
  if (++failures <= 10) console.error("FAIL " + msg);
};
for (let run = 0; run < RUNS; run++) {
  const today = addDays(parseDate("2026-12-07"), Math.floor(rnd() * 14));
  const t = dayKey(today);
  const start = dayKey(addDays(today, -Math.floor(rnd() * 60)));
  const entries: State["entries"] = {};
  const put = (k: string, v: unknown) => (entries[k] = { v, t: 1 });
  put("cfg:start", start);
  put(RHYTHM_KEY, rnd() < 0.2 ? [0.5, 0.75, 1, 1.25, 2, 3, 6].map(() => pick([0, 0.5, 1, 1.5, 2, 3, 5.5])) : pick(RHYTHM_PRESETS).hours);
  if (!(entries[RHYTHM_KEY].v as number[]).some((x) => x > 0)) put(RHYTHM_KEY, RHYTHM_PRESETS[0].hours);
  put(MISS_KEY, { mode: pick(["push", "spread", "days"]), days: [5, 6], extra: pick([0.5, 1, 1.5, 3]) });
  const nDone = Math.floor(rnd() * 30);
  for (let i = 0; i < nDone; i++) put(sessions[i].key, dayKey(addDays(today, -1 - Math.floor(rnd() * 20))));
  for (let i = nDone; i < nDone + 6 && i < sessions.length; i++) {
    const x = sessions[i];
    if (x.steps) x.steps.forEach((_, j) => rnd() < 0.3 && put(stepKey(x.key, j), rnd() < 0.3 ? t : dayKey(addDays(today, -1 - Math.floor(rnd() * 5)))));
    // Part of a long step done (today or earlier), with or without the step ticked later.
    if (x.steps) x.steps.forEach((h, j) => h >= 0.5 && rnd() < 0.2 && put(stepPartKey(x.key, j), { [rnd() < 0.5 ? t : dayKey(addDays(today, -1))]: Math.floor(rnd() * (h / 0.25 - 1) + 1) * 0.25 }));
    else if (rnd() < 0.3) put(partKey(x.key), { h: Math.min(x.hours - 0.25, 1), d: dayKey(addDays(today, -1)), last: 1 });
  }
  for (let i = 0; i < 3; i++) if (rnd() < 0.3) put(dayHoursKey(dayKey(addDays(today, Math.floor(rnd() * 20) - 5))), pick([0, 0.5, 1, 2, 4]));
  const s: State = { version: 1, entries };
  const plan = buildPlan(c, s, start, today);
  const rhythm = rhythmOf(s);
  const doneToday = [...plan.credit.values()].reduce((a, cr) => a + (cr.byDay.get(t) ?? 0), 0);
  if (Math.abs(doneToday - plan.usedToday) > 0.01 && plan.from === t) fail(`run ${run}: done today ${doneToday} h but the plan counts ${plan.usedToday} h`);
  for (const [d, list] of plan.byDate) {
    const set = entries[dayHoursKey(d)]?.v;
    const base = typeof set === "number" ? set : rhythm[weekdayIndex(parseDate(d))];
    const budget = Math.max(0, base + (plan.catchUp.get(d) ?? 0) - (d === plan.from && plan.from === t ? doneToday : 0));
    const planned = list.reduce((a, p) => a + p.hours, 0);
    if (planned > budget + 0.01) fail(`run ${run}: ${d} planned ${planned} h over its ${budget} h: ${list.map((p) => `${p.key} ${p.hours}`).join(", ")}`);
    for (const p of list) {
      const h = shown(p, plan.credit.get(p.key)?.steps);
      if (Math.abs(h - p.hours) > 0.01) fail(`run ${run}: ${d} ${p.key} planned ${p.hours} h but its steps show ${h} h`);
    }
  }
  if (plan.planned.length && !plan.finish) fail(`run ${run}: no finish date`);
  const placed = new Set(plan.planned.map((p) => p.key));
  for (const x of sessions) if (!plan.doneKeys.has(x.key) && !placed.has(x.key)) { fail(`run ${run}: ${x.key} was never planned`); break; }
}
if (failures) {
  console.error(`${failures} problem(s) in ${RUNS} runs.`);
  process.exit(1);
}
console.log(`Scheduler check passed: ${RUNS} runs, no day over its hours.`);
