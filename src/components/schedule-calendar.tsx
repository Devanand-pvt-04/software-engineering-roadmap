"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { setEntry, useStore } from "@/lib/store";
import type { LivePlan } from "@/lib/use-plan";
import {
  dayHoursKey,
  rhythmHistory,
  rhythmOf,
  weekdayIndex,
  type Planned,
  type Session,
} from "@/lib/sessions";
import { addDays, dayKey, parseDate } from "@/lib/schedule";
import { hoursLabel, partHours } from "./session-row";

/** `some`: only part of the session was done that day (some steps, or a part). */
type Item = { x: Session | Planned; done: boolean; some?: boolean };

const trackText = (t: Session["track"]) =>
  t === "main" ? "text-main" : t === "java" ? "text-java" : "text-ok";
const trackBg = (t: Session["track"]) =>
  t === "main" ? "bg-main" : t === "java" ? "bg-java" : "bg-ok";
const tag = (x: Session) =>
  `${x.track === "main" ? "Main" : x.track === "java" ? "Java" : "Review"} W${x.n}`;
const href = (x: Session) =>
  x.track === "review" ? `/main/${x.n}` : `/${x.track}/${x.n}`;
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Month calendar of the whole plan: what was done on each past day, what's planned on each coming day,
 * and study days that went by with nothing done. Tap a day to see its sessions.
 */
export function ScheduleCalendar({ live }: { live: LivePlan }) {
  const s = useStore();
  const { plan, today } = live;
  const t = dayKey(today);
  const rhythm = rhythmOf(s);
  const rhythmAt = useMemo(() => rhythmHistory(s), [s]);

  // Every day that has something: done sessions and parts on their day, planned ones on theirs.
  const byDay = useMemo(() => {
    const m = new Map<string, Item[]>();
    const add = (d: string, it: Item) => m.set(d, [...(m.get(d) ?? []), it]);
    // Each day gets the hours done on it: steps, parts, and the rest on the day a session was finished.
    for (const x of plan.sessions) {
      const cr = plan.credit.get(x.key);
      if (!cr) continue;
      const days = [...cr.byDay].sort(([a], [b]) => (a < b ? -1 : 1));
      for (const [d, h] of days)
        add(d, { x: days.length === 1 && cr.done ? x : { ...x, hours: h }, done: true, some: !(cr.done && d === cr.doneOn) });
    }
    for (const p of plan.planned) add(p.date, { x: p, done: false });
    return m;
  }, [plan]);

  const first = live.start < t ? live.start : t;
  const last = plan.finish && plan.finish > t ? plan.finish : t;
  const [month, setMonth] = useState(() => ({
    y: today.getFullYear(),
    m: today.getMonth(),
  }));
  const [sel, setSel] = useState(t);

  const firstMonth = parseDate(first);
  const lastMonth = parseDate(last);
  const canPrev =
    month.y * 12 + month.m >
    firstMonth.getFullYear() * 12 + firstMonth.getMonth();
  const canNext =
    month.y * 12 + month.m <
    lastMonth.getFullYear() * 12 + lastMonth.getMonth();
  const go = (delta: number) =>
    setMonth(({ y, m }) => ({
      y: y + Math.floor((m + delta) / 12),
      m: (((m + delta) % 12) + 12) % 12,
    }));

  const monthStart = new Date(month.y, month.m, 1);
  const gridStart = addDays(monthStart, -weekdayIndex(monthStart));
  const cells: string[] = [];
  for (
    let d = gridStart;
    d.getMonth() === month.m || cells.length % 7 !== 0 || cells.length === 0;
    d = addDays(d, 1)
  )
    cells.push(dayKey(d));

  const studyHours = (d: string) => {
    const v = s.entries[dayHoursKey(d)]?.v;
    return typeof v === "number" ? v : (d < t ? rhythmAt(d) : rhythm)[weekdayIndex(parseDate(d))];
  };
  const isSet = (d: string) => typeof s.entries[dayHoursKey(d)]?.v === "number";
  /** Hours a day can take: its own or the rhythm's, plus catch-up. */
  const budget = (d: string) => studyHours(d) + (plan.catchUp.get(d) ?? 0);
  const hoursIn = (d: string, done: boolean) =>
    (byDay.get(d) ?? []).filter((i) => i.done === done).reduce((a, i) => a + i.x.hours, 0);
  const num = (h: number) => +h.toFixed(2);
  const setHours = (d: string, h: number | null) => setEntry(dayHoursKey(d), h);
  const missed = (d: string) =>
    d < t && d >= live.start && studyHours(d) > 0 && !byDay.get(d)?.length;

  // Month totals for the header line.
  const inMonth = cells.filter((d) => parseDate(d).getMonth() === month.m);
  const doneN = inMonth.reduce(
    (a, d) => a + (byDay.get(d) ?? []).filter((i) => i.done).length,
    0,
  );
  const plannedN = inMonth.reduce(
    (a, d) => a + (byDay.get(d) ?? []).filter((i) => !i.done).length,
    0,
  );
  const missedN = inMonth.filter(missed).length;

  const selItems = byDay.get(sel) ?? [];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          className="btn px-2.5 py-1"
          onClick={() => go(-1)}
          disabled={!canPrev}
          aria-label="Previous month"
        >
          ‹
        </button>
        <div className="text-center">
          <div className="font-semibold">
            {monthStart.toLocaleDateString(undefined, {
              month: "long",
              year: "numeric",
            })}
          </div>
          <div className="text-xs text-muted">
            {doneN} done · {plannedN} planned
            {missedN ? ` · ${missedN} missed day${missedN > 1 ? "s" : ""}` : ""}
          </div>
        </div>
        <button
          className="btn px-2.5 py-1"
          onClick={() => go(1)}
          disabled={!canNext}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-line bg-line">
        {WD.map((w) => (
          <div
            key={w}
            className="bg-panel-2 py-1 text-center text-[11px] font-semibold uppercase tracking-wider text-muted"
          >
            <span className="sm:hidden">{w[0]}</span>
            <span className="hidden sm:inline">{w}</span>
          </div>
        ))}
        {cells.map((d) => {
          const items = byDay.get(d) ?? [];
          const out = parseDate(d).getMonth() !== month.m;
          const isToday = d === t;
          const rest = studyHours(d) === 0 && !items.length;
          const allDone = items.length > 0 && items.every((i) => i.done);
          return (
            <button
              key={d}
              onClick={() => setSel(d)}
              aria-label={`${parseDate(d).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}: ${items.length ? `${items.filter((i) => i.done).length} done, ${items.filter((i) => !i.done).length} planned` : missed(d) ? "missed" : rest ? "rest day" : "nothing planned"}`}
              className={`flex min-h-14 flex-col items-stretch gap-0.5 p-1 text-left align-top sm:min-h-24 sm:p-1.5 ${rest ? "bg-panel-2" : "bg-panel"} ${out ? "opacity-45" : ""} ${sel === d ? "outline-2 -outline-offset-2 outline-accent" : ""} hover:bg-accent-soft/50`}
            >
              <span
                className={`flex items-center justify-between text-[11px] tabular-nums sm:text-xs ${isToday ? "font-bold text-accent" : "text-muted"}`}
              >
                <span
                  className={
                    isToday
                      ? "grid size-5 place-items-center rounded-full bg-accent text-white"
                      : ""
                  }
                >
                  {parseDate(d).getDate()}
                </span>
                <span className="flex items-center gap-1">
                  {(d < t ? hoursIn(d, true) : hoursIn(d, false)) > 0 && (
                    <span className="text-[10px] font-normal text-muted sm:text-[11px]">
                      {num(d < t ? hoursIn(d, true) : hoursIn(d, false))}
                      <span className="hidden sm:inline">{d >= t && budget(d) > 0 ? ` of ${num(budget(d))}` : ""}</span>h
                    </span>
                  )}
                  {allDone && <span className="text-ok">✓</span>}
                </span>
              </span>
              {/* Phones: one dot per session. Wider screens: a short line per session. */}
              <span className="flex flex-wrap gap-0.5 sm:hidden">
                {items.map((i, k) => (
                  <span
                    key={k}
                    className={`size-1.5 rounded-full ${trackBg(i.x.track)} ${i.done ? "" : "opacity-40"}`}
                  />
                ))}
                {missed(d) && (
                  <span className="text-[10px] leading-none text-warn">
                    missed
                  </span>
                )}
              </span>
              <span className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                {items.slice(0, 3).map((i, k) => (
                  <span
                    key={k}
                    className={`truncate rounded px-1 text-[11px] leading-4 ${i.done ? "bg-ok-soft text-fg" : "bg-panel-2"}`}
                    title={`${tag(i.x)} ${i.x.label}`}
                  >
                    <span className={`font-semibold ${trackText(i.x.track)}`}>
                      {i.done ? "✓ " : ""}
                      {tag(i.x)}
                    </span>{" "}
                    {i.x.label}
                  </span>
                ))}
                {items.length > 3 && (
                  <span className="px-1 text-[11px] text-muted">
                    +{items.length - 3} more
                  </span>
                )}
                {missed(d) && (
                  <span className="px-1 text-[11px] text-warn">Missed</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        <span>
          <span className="mr-1 inline-block size-2 rounded-full bg-main" />
          Main
        </span>
        <span>
          <span className="mr-1 inline-block size-2 rounded-full bg-java" />
          Java
        </span>
        <span>
          <span className="mr-1 inline-block size-2 rounded-full bg-ok" />
          Review
        </span>
        <span>Solid: done · faded: planned</span>
        <span>
          <span className="mr-1 inline-block size-2 rounded-sm border border-line bg-panel-2" />
          Rest day
        </span>
      </div>

      <div className="mt-4 rounded-lg bg-panel-2 px-3 py-2">
        <div
          className={`text-sm font-semibold ${sel === t ? "text-accent" : ""}`}
        >
          {sel === t
            ? "Today"
            : parseDate(sel).toLocaleDateString(undefined, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
        </div>
        {selItems.length ? (
          selItems.map((i) => (
            <div key={`${i.x.key}${i.done}${i.some}`} className="py-1 text-[14px]">
              <Link
                href={href(i.x)}
                className={`mr-2 text-xs font-semibold ${trackText(i.x.track)}`}
              >
                {tag(i.x)}
              </Link>
              {i.x.label} <span className="text-muted">· {partHours(i.x)}</span>
              {i.done && (
                <span className="ml-2 text-xs font-semibold text-ok">{i.some ? "Did part" : "Done"}</span>
              )}
            </div>
          ))
        ) : (
          <p className="py-1 text-sm text-muted">
            {missed(sel)
              ? "A study day with nothing done."
              : studyHours(sel) === 0
                ? "Rest day."
                : sel < t
                  ? "Nothing done."
                  : "Nothing planned."}
          </p>
        )}
        <DayEditor
          key={sel}
          past={sel < t}
          missed={missed(sel)}
          rhythmHours={(sel < t ? rhythmAt(sel) : rhythm)[weekdayIndex(parseDate(sel))]}
          hours={studyHours(sel)}
          catchUp={plan.catchUp.get(sel) ?? 0}
          overridden={isSet(sel)}
          doneHours={hoursIn(sel, true)}
          onSet={(h) => setHours(sel, h)}
        />
      </div>
    </div>
  );
}

/**
 * Change one day: its hours or a day off for today and coming days, or excuse a past study day so it
 * doesn't count as missed. Writes the same per-date hours as "Not today" and the Ask chat.
 */
function DayEditor({
  past,
  missed,
  rhythmHours,
  hours,
  catchUp,
  overridden,
  doneHours,
  onSet,
}: {
  past: boolean;
  missed: boolean;
  rhythmHours: number;
  hours: number;
  catchUp: number;
  overridden: boolean;
  doneHours: number;
  onSet: (h: number | null) => void;
}) {
  const undo = overridden && (
    <button className="text-xs text-muted underline hover:text-fg" onClick={() => onSet(null)}>
      Back to {hoursLabel(rhythmHours)} from your rhythm
    </button>
  );
  if (past)
    return (
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-2 text-xs text-muted">
        {missed ? (
          <>
            <button className="btn py-1 text-[13px]" onClick={() => onSet(doneHours)}>
              Excuse this day
            </button>
            <span>Sick, travelling or busy: it stops counting as missed and isn&apos;t added to catch-up.</span>
          </>
        ) : overridden ? (
          <>
            <span>{doneHours > 0 ? `Set to ${hoursLabel(hours)} for this day.` : "Excused."}</span>
            {undo}
          </>
        ) : null}
      </div>
    );
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-2 text-sm">
      <label className="flex items-center gap-2">
        <span className="text-muted">Hours this day</span>
        <input
          type="number"
          min={0}
          max={16}
          step={0.5}
          inputMode="decimal"
          className="input w-20 px-2 py-1 tabular-nums"
          value={hours}
          onChange={(e) => onSet(Math.max(doneHours, Math.min(16, Math.round((Number(e.target.value) || 0) * 2) / 2)))}
          aria-label="Hours this day"
        />
      </label>
      {catchUp > 0 && <span className="text-xs text-muted">+ {hoursLabel(catchUp)} catch-up</span>}
      {hours > doneHours && (
        <button className="btn py-1 text-[13px]" onClick={() => onSet(doneHours)}>
          Day off
        </button>
      )}
      {undo}
    </div>
  );
}
