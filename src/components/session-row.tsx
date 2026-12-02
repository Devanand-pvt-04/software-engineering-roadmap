"use client";

import Link from "next/link";
import { useContent, getWeek } from "@/lib/content";
import { keys } from "@/lib/roadmap";
import { sessionText, type Planned, type Session } from "@/lib/sessions";
import { CheckRow, TrackTag } from "./ui";
import { Specifics } from "./week-view";
import type { DayPlanView } from "@/lib/roadmap";

export const hoursLabel = (h: number) => (h === 1 ? "1 h" : `${h} h`);

/** "part 1 of 2 · 1.5 of 3 h" for a session split over days, else its hours. */
export function partHours(x: Session | Planned): string {
  const p = "part" in x ? x.part : undefined;
  return p ? `part ${p.i} of ${p.of} · ${x.hours} of ${hoursLabel(p.total)}` : hoursLabel(x.hours);
}

/** One session: its track and week, what to do, the box to tick, and optional actions underneath. */
export function SessionItem({ x, actions, detail = true }: { x: Session; actions?: React.ReactNode; detail?: boolean }) {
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
      <CheckRow k={x.key} color={color} links={detail ? links : undefined}>
        {text}
      </CheckRow>
      {detail && (item?.plan ?? x.plan) && <DayPlanBox plan={(item?.plan ?? x.plan)!} />}
      {detail && item && <Specifics specs={item.specs} />}
      {detail && x.track === "review" && <ReviewChecks n={x.n} />}
      {actions && <div className="ml-8 mt-1 flex flex-wrap gap-2">{actions}</div>}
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

/** The exact study list for a session: the concepts it covers, then each step with its links. Open by default. */
export function DayPlanBox({ plan }: { plan: DayPlanView }) {
  return (
    <details open className="group mb-2 min-w-0 sm:ml-8 rounded-lg bg-panel-2 px-3 py-2 text-[13px] leading-relaxed">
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
      <ol className="mt-2 min-w-0 list-decimal space-y-2 pl-5">
        {plan.steps.map((s, i) => (
          <li key={i}>
            <span>{s.t}</span>
            {s.links && s.links.length > 0 && (
              <span className="mt-1 flex flex-wrap gap-1.5">
                {s.links.map((l) => (
                  <a key={l.url + l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="chip !bg-panel max-w-full !whitespace-normal break-words text-left">
                    {l.label} <span className="opacity-60">↗</span>
                  </a>
                ))}
              </span>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
