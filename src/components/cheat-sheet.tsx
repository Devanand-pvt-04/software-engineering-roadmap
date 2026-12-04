"use client";

import Link from "next/link";
import { useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import { headingId } from "@/lib/notes/render";
import { TRACK_LABEL, type Track } from "@/lib/roadmap";

// The Markdown renderer needs the browser (DOMPurify), so the sheet body renders on the client.
const NotePreview = dynamic(() => import("./notes/preview").then((m) => m.NotePreview), { ssr: false, loading: () => <div className="h-96" aria-busy="true" /> });

type Ref = { n: number; title: string } | null;

/** The level-2 headings of a sheet, with the ids the renderer gives them. */
function outline(md: string): { id: string; text: string }[] {
  const seen = new Map<string, number>();
  const out: { id: string; text: string }[] = [];
  let fence: string | null = null;
  for (const line of md.split("\n")) {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1][0];
      else if (f[1][0] === fence) fence = null;
      continue;
    }
    if (fence) continue;
    const h = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (!h) continue;
    let id = headingId(h[2]);
    const k = seen.get(id) ?? 0;
    seen.set(id, k + 1);
    if (k) id += `-${k}`;
    if (h[1].length === 2) out.push({ id, text: h[2].replace(/[`*_]/g, "") });
  }
  return out;
}

export function CheatSheet({ track, n, title, body, prev, next }: { track: Track; n: number; title: string; body: string; prev: Ref; next: Ref }) {
  const toc = useMemo(() => outline(body), [body]);
  const ref = useRef<HTMLDivElement>(null);
  const setAll = (open: boolean) => ref.current?.querySelectorAll("details.nb-card").forEach((d) => ((d as HTMLDetailsElement).open = open));
  const chip = track === "main" ? "bg-main-soft text-main" : "bg-java-soft text-java";
  return (
    <article className="space-y-6">
      <header>
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted">
          <Link href="/interview" className="hover:text-fg">
            Interview prep
          </Link>
          <span aria-hidden>›</span>
          <span className={`rounded-md px-2 py-0.5 font-semibold ${chip}`}>
            {TRACK_LABEL[track]} · week {n}
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Everything an interviewer can ask on this topic, from fresher basics to senior-level depth, plus niche topics and practice problems. Read the core ideas, then answer each question out loud before you open its model answer.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link href={`/${track}/${n}`} className="btn">
            Study this week →
          </Link>
          <button type="button" className="btn" onClick={() => setAll(true)}>
            Show all answers
          </button>
          <button type="button" className="btn" onClick={() => setAll(false)}>
            Hide all answers
          </button>
        </div>
      </header>

      {toc.length > 2 && (
        <details className="card group" open>
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted [&::-webkit-details-marker]:hidden">
            On this sheet
            <span className="transition-transform group-open:rotate-90" aria-hidden>
              ›
            </span>
          </summary>
          <ol className="grid gap-x-6 gap-y-1 px-5 pb-4 text-sm sm:grid-cols-2">
            {toc.map((h, i) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className="text-muted hover:text-fg">
                  <span className="mr-1.5 tabular-nums opacity-60">{i + 1}.</span>
                  {h.text}
                </a>
              </li>
            ))}
          </ol>
        </details>
      )}

      <div ref={ref} className="card scroll-mt-20 p-5 sm:p-7 [&_[id^=h-]]:scroll-mt-20">
        <NotePreview body={body} />
      </div>

      <nav className="flex flex-wrap justify-between gap-2 text-sm">
        {prev ? (
          <Link className="rounded-lg px-2.5 py-1.5 text-muted hover:bg-panel-2 hover:text-fg" href={`/interview/${track}/${prev.n}`}>
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link className="rounded-lg px-2.5 py-1.5 text-right text-muted hover:bg-panel-2 hover:text-fg" href={`/interview/${track}/${next.n}`}>
            {next.title} →
          </Link>
        )}
      </nav>
    </article>
  );
}
