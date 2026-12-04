"use client";

import Link from "next/link";
import { TRACK_LABEL, keys, type Brief, type SpecView, type Track } from "@/lib/roadmap";
import { getWeek, groupOf, useContent } from "@/lib/content";
import { weekProgress } from "@/lib/progress";
import { useHydrated, useStore } from "@/lib/store";
import { dayKey, fmtShort, parseDate } from "@/lib/schedule";
import { usePlan } from "@/lib/use-plan";
import { DayPlanBox, SessionItem } from "./session-row";
import { SESSION_TEMPLATE } from "@/lib/sessions";
import { Bar, CheckRow, SectionTitle } from "./ui";
import { ProblemRow } from "./problem-row";
import dynamic from "next/dynamic";
import { QuizCard } from "./quiz";
import { Explain } from "./explain";

// The editor is heavy; load it only on the client when a week page opens.
const WeekNotes = dynamic(() => import("./notes/week-notes").then((m) => m.WeekNotes), { ssr: false, loading: () => <div className="h-40 rounded-xl border border-line" /> });

export function WeekView({ track, n }: { track: Track; n: number }) {
  const c = useContent();
  const w = getWeek(c, track, n)!;
  const s = useStore();
  const hydrated = useHydrated();
  const p = weekProgress(s, track, w);
  const group = groupOf(c, track, n);
  const isLastOfGroup = group && group.weeks[group.weeks.length - 1] === n;
  const live = usePlan();
  const planned = live?.plan.plannedOn ?? new Map<string, string>();
  const mine = live ? live.plan.sessions.filter((x) => x.n === n && (x.track === track || x.track === "review")) : [];
  const dates = mine.map((x) => live!.plan.doneOn.get(x.key) ?? planned.get(x.key)).filter(Boolean).sort() as string[];
  const todayKey = live ? dayKey(live.today) : "";
  const inThisWeek = live?.plan.planned.find((x) => x.track === track)?.n === n;
  const other: Track | undefined = c.tracks.find((t) => t !== track);
  const color = track;

  return (
    <article className="space-y-6">
      {/* header */}
      <header>
        <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <span className={`rounded-md px-2 py-0.5 font-semibold ${track === "main" ? "bg-main-soft text-main" : "bg-java-soft text-java"}`}>{TRACK_LABEL[track]}</span>
          {group && <span>{group.id}: {group.title.replace(/\s*\(Weeks.*\)$/, "")}</span>}
          {hydrated && dates.length > 0 && (
            <span>
              · {fmtShort(parseDate(dates[0]))} – {fmtShort(parseDate(dates[dates.length - 1]))}
            </span>
          )}
          {inThisWeek && <span className="rounded-md bg-accent-soft px-2 py-0.5 font-semibold text-accent">You are here</span>}
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          <span className="text-muted">Week {n}.</span> {w.title}
        </h1>
        {w.why && <p className="mt-2 text-[15px] leading-relaxed text-muted">{w.why.charAt(0).toUpperCase() + w.why.slice(1)}</p>}
        <div className="mt-4 flex items-center gap-3">
          <Bar value={hydrated ? p.ratio : 0} track={p.passed ? "ok" : track} className="max-w-xs" />
          <span className="shrink-0 text-xs tabular-nums text-muted">
            {hydrated ? `${p.done} of ${p.total} required` : " "}
            {hydrated && p.passed && <span className="ml-1 font-semibold text-ok">· passed</span>}
          </span>
        </div>
      </header>

      <nav className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex gap-1">
          {n > 1 && (
            <Link className="rounded-lg px-2.5 py-1.5 text-muted hover:bg-panel-2 hover:text-fg" href={`/${track}/${n - 1}`}>
              ← Week {n - 1}
            </Link>
          )}
          {n < (c.weeks[track]?.length ?? 0) && (
            <Link className="rounded-lg px-2.5 py-1.5 text-muted hover:bg-panel-2 hover:text-fg" href={`/${track}/${n + 1}`}>
              Week {n + 1} →
            </Link>
          )}
        </div>
        {other && (
          <Link className="rounded-lg px-2.5 py-1.5 text-muted hover:bg-panel-2 hover:text-fg" href={`/${other}/${n}`}>
            {TRACK_LABEL[other]}, week {n} →
          </Link>
        )}
      </nav>

      {c.interview.includes(w.id) && (
        <Link href={`/interview/${track}/${n}`} className="card flex items-center justify-between gap-3 px-5 py-3 text-sm hover:border-muted">
          <span>
            <span className="font-semibold">Interview cheat sheet</span>
            <span className="text-muted"> · questions, model answers and gotchas for this topic</span>
          </span>
          <span className="text-muted" aria-hidden>→</span>
        </Link>
      )}

      {/* sessions */}
      <section className="card p-5">
        <SectionTitle hint="Planned from your weekly rhythm">Sessions</SectionTitle>
        <div className="divide-y divide-line">
          {mine.map((x) => {
            const doneOn = live?.plan.doneOn.get(x.key);
            const on = planned.get(x.key);
            return (
              <div key={x.key} className={`-mx-2 flex gap-3 rounded-lg px-2 ${on === todayKey ? "bg-accent-soft/60" : ""}`}>
                <div className="w-14 shrink-0 pt-3 text-xs text-muted">
                  {hydrated && (doneOn ? <span className="font-semibold text-ok">Done {fmtShort(parseDate(doneOn))}</span> : on ? (on === todayKey ? <span className="font-semibold text-accent">Today</span> : fmtShort(parseDate(on))) : null)}
                </div>
                <div className="min-w-0 flex-1">
                  <SessionItem x={x} />
                </div>
              </div>
            );
          })}
          {/* Before the plan is set up there are no scheduled sessions: show the week's own list. */}
          {!mine.length &&
            (w.sessions?.length ? w.sessions.map((d) => ({ label: d.label, text: d.text, plan: d.plan })) : w.checklist.map((d) => ({ label: SESSION_TEMPLATE.find((x) => x.from === d.day)?.label ?? d.day, text: d.text, plan: d.plan }))).map((d, i) => (
              <div key={i} className="py-2">
                <div className="mb-0.5 text-xs font-medium">{d.label}</div>
                <p className="text-[15px] leading-relaxed">{d.text}</p>
                {d.plan && <div className="-ml-8 mt-1"><DayPlanBox plan={d.plan} /></div>}
              </div>
            ))}
        </div>
        {w.problemNote && <p className="mt-3 text-sm text-muted">{w.problemNote}</p>}
      </section>

      {/* must know */}
      {w.mustKnow.length > 0 && (
        <section className="card p-5">
          <SectionTitle hint="Learn all of it">Must know</SectionTitle>
          <div className="space-y-1">
            {w.mustKnow.map((m, i) =>
              m.c.length ? (
                <div key={i} className="pt-2">
                  <div className="text-[15px] font-semibold">{m.t}</div>
                  <Explain x={m.x} />
                  <div className="ml-1 border-l border-line pl-4">
                    {m.c.map((c, j) => (
                      <CheckRow key={j} k={keys.must(w.id, i, j)} color={color}>
                        {c}
                      </CheckRow>
                    ))}
                  </div>
                </div>
              ) : (
                <div key={i}>
                  <CheckRow k={keys.must(w.id, i)} color={color}>
                    {m.t}
                  </CheckRow>
                  <Explain x={m.x} />
                </div>
              ),
            )}
          </div>
        </section>
      )}

      {/* build */}
      {w.build && (
        <section className="card p-5">
          <SectionTitle hint="Build session">Build it yourself</SectionTitle>
          <CheckRow k={keys.build(w.id)} color={color}>
            {w.build.charAt(0).toUpperCase() + w.build.slice(1)}
          </CheckRow>
          {w.brief && <BriefView brief={w.brief} />}
        </section>
      )}

      {/* Main-track builds live in the build sessions; their brief gets its own card. */}
      {!w.build && w.brief && (
        <section className="card p-5">
          <SectionTitle hint="Build sessions">Build brief</SectionTitle>
          {w.checklist.find((d) => d.day === "Sat") && <p className="text-[15px] leading-relaxed">{w.checklist.find((d) => d.day === "Sat")?.text}</p>}
          <BriefView brief={w.brief} />
        </section>
      )}

      {/* problems */}
      {w.problems.length > 0 && (
        <section className="card p-5">
          <SectionTitle hint={<Link href="/problems" className="hover:text-fg">All problems →</Link>}>Practice problems ({w.problems.length})</SectionTitle>
          <p className="mb-1 text-xs text-muted">Links open LeetCode. If one is locked, Striver&apos;s A2Z sheet has the same pattern. Marking “Needed help” schedules re-solves in 3 days and 2 weeks.</p>
          {w.problems.map((pr) => (
            <ProblemRow key={pr.slug} {...pr} />
          ))}
          {track === "java" &&
            c.phase2
              .filter((set) => set.week === w.n)
              .map((set) => (
                <Link key={set.id} href={`/problems#p2-${set.id}`} className="mt-3 block text-sm text-muted hover:text-fg">
                  Phase 2: {set.problems.length} harder problems on this topic, for later →
                </Link>
              ))}
        </section>
      )}

      {/* done when */}
      {w.doneWhen && (
        <section className="card border-2 p-5" style={{ borderColor: p.passed ? "var(--ok)" : undefined }}>
          <SectionTitle hint="Pass it and move on">Done when</SectionTitle>
          <CheckRow k={keys.done(w.id)} color="ok">
            {"You can " + w.doneWhen.replace(/^you can /i, "")}
          </CheckRow>
        </section>
      )}

      {/* self-check */}
      {w.quiz.length > 0 && (
        <Fold title={`Self-check (${w.quiz.length} questions)`} hint="Test yourself">
          <p className="text-xs text-muted">Answer from memory first, out loud or on paper. Then reveal and rate yourself; anything shaky comes back for review.</p>
          {w.quiz.map((q, i) => (
            <QuizCard key={i} k={keys.quiz(w.id, i)} q={q.q} a={q.a} />
          ))}
          <Link href="/review" className="mt-2 inline-block text-sm text-muted hover:text-fg">
            Review due questions →
          </Link>
        </Fold>
      )}

      {/* resources */}
      {w.resources.length > 0 && (
        <Fold title={`All resources (${w.resources.length})`} hint="⭐ = do this one first">
          {w.resources.map((r, i) => (
            <div key={i}>
              <CheckRow k={keys.res(w.id, i)} color="ok" links={r.links}>
                {(r.core ? "⭐ " : "") + r.text}
              </CheckRow>
              <Specifics specs={r.specs} />
              {(r.time || r.free) && (
                <div className="mb-2 ml-8 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                  {r.time && <span className="chip">⏱ {r.time}</span>}
                  {r.free && (
                    <>
                      <span>Paid book. Free alternative:</span>
                      {r.free.map((l) => (
                        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="chip">
                          {l.label} <span className="opacity-60">↗</span>
                        </a>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </Fold>
      )}

      {/* niche */}
      {w.niche.length > 0 && (
        <Fold title={`Overlooked / niche (${w.niche.length})`} hint="Optional now">
          <p className="mb-1 text-xs text-muted">Read, note, come back later.</p>
          {w.niche.map((t, i) => (
            <CheckRow key={i} k={keys.niche(w.id, i)} color="ok" muted>
              {t}
            </CheckRow>
          ))}
        </Fold>
      )}

      {/* milestone */}
      {isLastOfGroup && group && (group.milestone || c.phaseSummary[group.id]) && (
        <section className="card bg-panel-2 p-5">
          <SectionTitle>{group.id} milestone</SectionTitle>
          <p className="text-[15px] leading-relaxed">{group.milestone || c.phaseSummary[group.id]?.milestone}</p>
          <div className="mt-3">
            <CheckRow k={`ms:${track}:${group.id}`} color="ok">
              Milestone complete
            </CheckRow>
          </div>
        </section>
      )}

      {/* notes */}
      <section className="card p-5">
        <SectionTitle hint={<Link href="/notes" className="hover:text-accent">All notes →</Link>}>Your notes</SectionTitle>
        <p className="mb-3 text-xs text-muted">“Today I learned X. It exists because Y. It works by Z. I&apos;m still confused about W.”</p>
        <WeekNotes track={track} w={w} placeholder={track === "main" ? "Explain this week to a junior…" : "What clicked, what didn't, patterns you noticed…"} />
      </section>

      {w.after.length > 0 && (
        <section className="card p-5">
          <SectionTitle>After the last week</SectionTitle>
          {track === "main" && <p className="mb-2 text-sm text-muted">Pick 1-2 per quarter, not all at once.</p>}
          {w.after.map((a, i) => (
            <CheckRow key={i} k={`af:${track}:${i}`} color="ok" links={a.links}>
              {a.text}
            </CheckRow>
          ))}
        </section>
      )}

      {w.extra.length > 0 && (
        <section className="card p-5 text-sm text-muted">
          {w.extra.map((e, i) => (
            <p key={i}>{e}</p>
          ))}
        </section>
      )}

    </article>
  );
}

/** A card that stays folded until you want it: optional or reference material. */
function Fold({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <details className="group card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted group-hover:text-fg">{title}</span>
        <span className="flex items-center gap-2 text-xs text-muted">
          {hint}
          <span className="inline-block transition-transform group-open:rotate-90" aria-hidden>
            ›
          </span>
        </span>
      </summary>
      <div className="px-5 pb-4">{children}</div>
    </details>
  );
}

/** Exact chapters/sections for a resource or day, shown under the item. */
export function Specifics({ specs }: { specs: SpecView[] }) {
  if (!specs.length) return null;
  return (
    <div className="mb-2 ml-8 rounded-lg bg-panel-2 px-3 py-2 text-[13px] leading-relaxed">
      {specs.map((s, i) => (
        <div key={i}>
          {s.detail && (
            <p>
              <span className="mr-1" aria-hidden>
                📖
              </span>
              {s.detail}
            </p>
          )}
          {s.links && s.links.length > 0 && (
            <div className={`flex flex-wrap gap-1.5 ${s.detail ? "mt-1.5" : ""}`}>
              {!s.detail && (
                <span className="mr-0.5 self-center" aria-hidden>
                  📖
                </span>
              )}
              {s.links.map((l) => (
                <a key={l.url + l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="chip !bg-panel">
                  {l.label} <span className="opacity-60">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** What "done" means for a build, plus one stretch goal. */
function BriefView({ brief }: { brief: Brief }) {
  return (
    <div className="mt-3 rounded-lg bg-panel-2 px-4 py-3 text-[14px] leading-relaxed">
      <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Done means</div>
      <ul className="list-disc space-y-1 pl-5">
        {brief.done.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {brief.stretch && (
        <p className="mt-2">
          <span className="font-semibold">Stretch:</span> {brief.stretch}
        </p>
      )}
    </div>
  );
}
