"use client";

import Link from "next/link";
import { useContent, getWeek } from "@/lib/content";
import { keys } from "@/lib/roadmap";
import { sessionText, stepKey, stepPartDays, stepPartKey, type Planned, type Session } from "@/lib/sessions";
import { dayKey } from "@/lib/schedule";
import { doneStepPart, setSession, setStep } from "@/lib/plan-actions";
import { useStore } from "@/lib/store";
import { CheckBox, CheckRow, LinkChips, TrackTag } from "./ui";
import { Specifics } from "./week-view";
import { ItemNotes } from "./notes/item-notes";
import type { DayPlanView, LinkRef } from "@/lib/roadmap";

export const hoursLabel = (h: number) => (h === 1 ? "1 h" : `${h} h`);

/** "1.5 h · part 1 of 2 (3 h in all)" for a session split over days, else its hours. */
export function partHours(x: Session | Planned): string {
  const p = "part" in x ? x.part : undefined;
  return p ? `${hoursLabel(x.hours)} · part ${p.i} of ${p.of} (${hoursLabel(p.total)} in all)` : hoursLabel(x.hours);
}

/** One session: its track and week, what to do, the box to tick, and optional actions underneath. */
export function SessionItem({ x, actions, detail = true, open = true }: { x: Session; actions?: React.ReactNode; detail?: boolean; open?: boolean }) {
  const c = useContent();
  const text = sessionText(c, x);
  const item = x.track === "review" || !x.from ? undefined : getWeek(c, x.track, x.n)?.checklist.find((d) => d.day === x.from);
  const links = item?.links ?? x.links;
  const color = x.track === "review" ? "ok" : x.track;
  return (
    <div className="py-2">
      <div className="mb-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
        {x.track === "review" ? (
          <span className="inline-flex items-center rounded-md bg-ok-soft px-2 py-0.5 text-xs font-semibold text-ok">Review · W{x.n}</span>
        ) : (
          <TrackTag track={x.track} n={x.n} />
        )}
        <span className="font-medium text-fg">{x.label}</span>
        <span>· {partHours(x)}</span>
      </div>
      {x.steps ? (
        <SessionCheck x={x} color={color} links={detail ? links : undefined}>
          {text}
        </SessionCheck>
      ) : (
        <CheckRow k={x.key} color={color} links={detail ? links : undefined}>
          {text}
        </CheckRow>
      )}
      {x.track !== "review" && !x.steps && <ItemNotes itemRef={x.key} className="ml-8" />}
      {detail && (item?.plan ?? x.plan) && <DayPlanBox plan={(item?.plan ?? x.plan)!} session={x.steps ? x : undefined} open={open} />}
      {detail && item && <Specifics specs={item.specs} />}
      {detail && x.track === "review" && <ReviewChecks n={x.n} />}
      {actions && <div className="ml-8 mt-1 flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** The box for a whole session that has steps: ticks it all, or unticks it and its steps. Shows steps done. */
function SessionCheck({ x, color, links, children }: { x: Session; color: "main" | "java" | "ok"; links?: LinkRef[]; children: React.ReactNode }) {
  const s = useStore();
  const own = !!s.entries[x.key]?.v;
  const n = x.steps!.length;
  const doneSteps = x.steps!.filter((_, i) => !!s.entries[stepKey(x.key, i)]?.v).length;
  const v = own || doneSteps === n;
  const text = typeof children === "string" ? children : "";
  return (
    <div className="flex gap-3 py-1.5">
      <CheckBox checked={v} onChange={(on) => setSession(x, on)} label={text || x.key} color={color} />
      <div className={`min-w-0 flex-1 text-[15px] leading-relaxed ${v ? "text-muted line-through decoration-1" : ""}`}>
        <span className="cursor-pointer" onClick={() => setSession(x, !v)}>
          {children}
        </span>
        {!v && doneSteps > 0 && (
          <span className="ml-2 whitespace-nowrap rounded-md bg-ok-soft px-1.5 py-0.5 text-xs font-medium text-ok no-underline">
            {doneSteps} of {n} steps done
          </span>
        )}
        {links && <LinkChips links={links} className="mt-1.5" />}
      </div>
    </div>
  );
}

function ReviewChecks({ n }: { n: number }) {
  const c = useContent();
  return (
    <div className="mb-1 ml-8 rounded-lg bg-panel-2 px-3 py-1">
      {c.tracks.map((t) => {
        const w = getWeek(c, t, n);
        if (!w?.doneWhen) return null;
        return (
          <CheckRow key={t} k={keys.done(w.id)} color="ok">
            <span className="mr-1 font-medium">{t === "main" ? "Main" : "Java"}:</span>
            {"you can " + w.doneWhen.replace(/^you can /i, "")}
          </CheckRow>
        );
      })}
      <p className="pb-1 text-xs text-muted">
        Didn&apos;t pass one? Reopen{" "}
        {c.tracks.map((t, i) => (
          <span key={t}>
            {i > 0 && " or "}
            <Link className="underline hover:text-fg" href={`/${t}/${n}`}>
              {t === "main" ? "Main" : "Java"} week {n}
            </Link>
          </span>
        ))}
        , and tick the review once you have.
      </p>
    </div>
  );
}

/**
 * The exact study list for a session: the concepts it covers, then each step with its links. Open by
 * default. With `session`, each step has its own box, so a session can be done a step at a time.
 */
export function DayPlanBox({ plan, session, open = true }: { plan: DayPlanView; session?: Session | Planned; open?: boolean }) {
  const s = useStore();
  const todo = session && "todo" in session && session.part ? session.todo : undefined;
  const share = session && "stepHours" in session ? session.stepHours : undefined;
  // A step cut over days can have today's share saved on its own, without finishing the step.
  const date = session && "date" in session ? session.date : undefined;
  const isToday = date !== undefined && date === dayKey(new Date());
  return (
    <details open={open} className="group mb-2 min-w-0 sm:ml-8 rounded-lg bg-panel-2 px-3 py-2 text-[13px] leading-relaxed">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-muted hover:text-fg [&::-webkit-details-marker]:hidden">
        <span>Exactly what to do</span>
        <span className="inline-block transition-transform group-open:rotate-90" aria-hidden>
          ›
        </span>
      </summary>
      {plan.learn.length > 0 && (
        <div className="mt-2">
          <span className="font-medium">You&apos;ll learn: </span>
          <span className="text-muted">{plan.learn.join(" · ")}</span>
        </div>
      )}
      <ol className={`mt-2 min-w-0 space-y-2 ${session ? "list-none pl-0" : "list-decimal pl-5"}`}>
        {plan.steps.map((st, i) => {
          if (!session) return <StepBody key={i} st={st} />;
          const own = !!s.entries[session.key]?.v;
          const on = own || !!s.entries[stepKey(session.key, i)]?.v;
          const later = !on && todo && !todo.includes(i);
          const h = session.steps?.[i];
          const partDone = h === undefined ? 0 : Math.min(h, Object.values(stepPartDays(s.entries[stepPartKey(session.key, i)]?.v)).reduce((a, x) => a + x, 0));
          const cut = !later && !on && h !== undefined && share?.[i] !== undefined && share[i] < h - partDone - 0.01 ? share[i] : undefined;
          return (
            <li key={i} className="flex gap-2.5">
              <CheckBox checked={on} onChange={(v) => setStep(session, i, v)} label={`Step ${i + 1}: ${st.t}`} color={session.track === "review" ? "ok" : session.track} />
              <div className={`min-w-0 flex-1 ${on ? "text-muted line-through decoration-1" : later ? "text-muted" : ""}`}>
                <span className="cursor-pointer" onClick={() => setStep(session, i, !on)}>
                  <span className="mr-1 font-medium">{i + 1}.</span>
                  {st.t}
                </span>
                {h !== undefined && (
                  <span className="ml-1.5 whitespace-nowrap text-xs text-muted no-underline">
                    · {cut !== undefined ? `${+cut.toFixed(2)} of ${hoursLabel(h)} this time` : hoursLabel(h)}
                    {!on && partDone > 0 ? ` · ${hoursLabel(+partDone.toFixed(2))} done` : ""}
                    {later ? " · another day" : ""}
                  </span>
                )}
                {cut !== undefined && isToday && (
                  <span className="mt-1 block text-xs text-muted">
                    <button
                      className="rounded-md border border-line px-2 py-0.5 font-medium text-fg hover:bg-panel"
                      onClick={() => doneStepPart(session, i, date!, cut)}
                      title="Saves these hours; the rest of this step stays on your next study day"
                    >
                      ✓ Did today&apos;s {hoursLabel(+cut.toFixed(2))}
                    </button>{" "}
                    Tick the box only when the whole step is finished.
                  </span>
                )}
                <StepLinks st={st} />
                <ItemNotes itemRef={stepKey(session.key, i)} className="mt-0.5" />
              </div>
            </li>
          );
        })}
      </ol>
    </details>
  );
}

function StepBody({ st }: { st: DayPlanView["steps"][number] }) {
  return (
    <li>
      <span>{st.t}</span>
      <StepLinks st={st} />
    </li>
  );
}

function StepLinks({ st }: { st: DayPlanView["steps"][number] }) {
  if (!st.links?.length) return null;
  return (
    <span className="mt-1 flex flex-wrap gap-1.5">
      {st.links.map((l) => (
        <a key={l.url + l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="chip bg-panel max-w-full whitespace-normal break-words text-left">
          {l.label} <span className="opacity-60">↗</span>
        </a>
      ))}
    </span>
  );
}
