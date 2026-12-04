"use client";

import Link from "next/link";
import { useContent } from "@/lib/content";
import { TRACK_LABEL } from "@/lib/roadmap";

/** Every topic's interview cheat sheet, in roadmap order. Topics without one yet are listed, muted. */
export function InterviewIndex() {
  const c = useContent();
  const ready = new Set(c.interview);
  const total = c.tracks.reduce((s, t) => s + (c.weeks[t]?.length ?? 0), 0);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Interview prep</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
          One cheat sheet per topic: the core ideas, how they work underneath, trade-offs, rapid-fire basics for fresher rounds, core and senior-level questions with model answers, niche topics, practice problems, gotchas and how the topic shows up in system design. Each one stands on its own, so you can prepare a topic you haven&apos;t studied yet.
        </p>
        <p className="mt-2 text-sm text-muted">
          {ready.size} of {total} sheets ready. New ones are added in batches.
        </p>
      </header>
      {c.tracks.map((t) => (
        <section key={t} className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">{TRACK_LABEL[t]}</h2>
          {(c.groups[t] ?? []).map((g) => (
            <div key={g.id} className="card p-4">
              <div className="mb-2 text-sm font-semibold">
                {g.id}: {g.title}
              </div>
              <ul className="divide-y divide-line">
                {g.weeks.map((n) => {
                  const w = c.weeks[t]?.[n - 1];
                  if (!w) return null;
                  const has = ready.has(w.id);
                  return (
                    <li key={w.id} className="flex items-baseline gap-3 py-1.5 text-[15px]">
                      <span className="w-8 shrink-0 text-xs tabular-nums text-muted">W{n}</span>
                      {has ? (
                        <Link href={`/interview/${t}/${n}`} className="min-w-0 flex-1 font-medium hover:text-accent">
                          {w.title} <span className="text-accent" aria-hidden>→</span>
                        </Link>
                      ) : (
                        <span className="min-w-0 flex-1 text-muted">{w.title}</span>
                      )}
                      {!has && <span className="shrink-0 text-xs text-muted">soon</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
