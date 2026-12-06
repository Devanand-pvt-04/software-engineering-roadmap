"use client";

import { useMemo } from "react";
import { useContent } from "@/lib/content";
import { addDays, dayKey, parseDate } from "@/lib/schedule";
import { isDue } from "@/lib/notes/cards";
import { displayTitle, refView, type NoteView } from "@/lib/notes/model";
import { deck } from "@/lib/notes/use-notes";
import { NI, NIcon } from "./icons";
import { StatusBadge } from "./note-card";

/** The four numbers that say what you have and what needs you. Each one opens the matching view. */
export function StatTiles({ tiles }: { tiles: { label: string; value: number; hint: string; d: string; tone: string; onClick: () => void }[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
      {tiles.map((t) => (
        <button key={t.label} onClick={t.onClick} className="group flex flex-col rounded-xl border border-line bg-panel p-3 text-left transition-colors hover:border-muted/60 sm:p-4">
          <span className="flex items-center justify-between text-xs font-medium text-muted">
            {t.label}
            <span className={`grid size-7 place-items-center rounded-lg ${t.tone}`}>
              <NIcon d={t.d} className="size-4" />
            </span>
          </span>
          <span className="mt-1 text-2xl font-bold tabular-nums tracking-tight sm:text-3xl">{t.value}</span>
          <span className="mt-0.5 truncate text-xs text-muted group-hover:text-fg">{t.hint}</span>
        </button>
      ))}
    </div>
  );
}

/** Where you left off: the notes edited most recently. */
export function ContinueLearning({ notes, onOpen, onAll }: { notes: NoteView[]; onOpen: (id: string) => void; onAll: () => void }) {
  const c = useContent();
  if (!notes.length) return null;
  return (
    <section className="rounded-xl border border-line bg-panel p-4" aria-labelledby="nb-continue">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="nb-continue" className="text-sm font-semibold">
          Continue where you left off
        </h2>
        <button className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline" onClick={onAll}>
          View all <NIcon d={NI.arrow} className="size-3.5" />
        </button>
      </div>
      <ul className="grid grid-cols-1 gap-2">
        {notes.map((n) => {
          const ref = n.refs.map((r) => refView(c, r)).find(Boolean);
          return (
            <li key={n.id}>
              <button onClick={() => onOpen(n.id)} className="flex w-full items-center gap-3 rounded-lg border border-transparent bg-panel-2/60 px-3 py-2.5 text-left hover:border-line hover:bg-panel-2">
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${ref?.track === "java" ? "bg-java-soft text-java" : "bg-main-soft text-main"}`}>
                  <NIcon d={ref?.track === "java" ? NI.java : NI.notes} className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{displayTitle(n)}</span>
                  <span className="block truncate text-xs text-muted">
                    {ref ? `${ref.track === "main" ? "Main" : "Java + DSA"} · Week ${ref.n} · ` : ""}
                    Edited {ago(n.updated)}
                  </span>
                </span>
                {n.status && (
                  <span className="max-sm:hidden">
                    <StatusBadge status={n.status} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ago(t: number) {
  const d = Math.floor((Date.now() - t) / 86_400_000);
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  if (d < 7) return `${d} days ago`;
  return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/**
 * Today's revision: how far through today's cards you are, what's up next, and how the next two weeks look.
 * No streaks or badges; the point is to know what to revise.
 */
export function TodayLearning({ notes, entries, today, onStudy, onStudyNote }: { notes: NoteView[]; entries: Record<string, { v: unknown }>; today: string; onStudy: () => void; onStudyNote: (id: string) => void }) {
  const d = useMemo(() => deck(notes, entries), [notes, entries]);
  if (!today) return null;
  const due = d.filter((x) => x.rec && isDue(x.rec, today));
  const fresh = d.filter((x) => !x.rec);
  const doneToday = d.filter((x) => x.rec?.last === today && !isDue(x.rec, today)).length;
  const goal = doneToday + due.length;
  const pct = goal ? Math.round((doneToday / goal) * 100) : 0;

  // The note with the most cards waiting (due first, then new).
  const byNote = new Map<string, { due: number; fresh: number }>();
  for (const x of due) byNote.set(x.noteId, { due: (byNote.get(x.noteId)?.due ?? 0) + 1, fresh: byNote.get(x.noteId)?.fresh ?? 0 });
  for (const x of fresh) byNote.set(x.noteId, { due: byNote.get(x.noteId)?.due ?? 0, fresh: (byNote.get(x.noteId)?.fresh ?? 0) + 1 });
  const next = [...byNote.entries()].sort((a, b) => b[1].due - a[1].due || b[1].fresh - a[1].fresh)[0];
  const nextNote = next && notes.find((n) => n.id === next[0]);
  const nextCount = next ? next[1].due + next[1].fresh : 0;

  // Two weeks ahead; anything overdue counts on today.
  const t0 = parseDate(today);
  const days = Array.from({ length: 14 }, (_, i) => dayKey(addDays(t0, i)));
  const counts = days.map((day, i) => d.filter((x) => x.rec && (i === 0 ? x.rec.due <= day : x.rec.due === day)).length);
  const max = Math.max(1, ...counts);

  return (
    <section className="flex flex-col rounded-xl border border-line bg-panel p-4" aria-labelledby="nb-today">
      <div className="flex items-center justify-between">
        <h2 id="nb-today" className="text-sm font-semibold">
          Today&apos;s revision
        </h2>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${due.length ? "bg-accent-soft text-accent" : "bg-ok-soft text-ok"}`}>{due.length ? `${due.length} due` : "All caught up"}</span>
      </div>
      {d.length === 0 ? (
        <p className="mt-2 text-sm text-muted">
          No flashcards yet. Write <code className="rounded bg-panel-2 px-1">Q:</code> and <code className="rounded bg-panel-2 px-1">A:</code> lines, or <code className="rounded bg-panel-2 px-1">term :: meaning</code>, in any note and
          they show up here.
        </p>
      ) : (
        <>
          <div className="mt-3">
            <div className="flex items-baseline justify-between text-xs text-muted">
              <span>
                <b className="text-base text-fg tabular-nums">{doneToday}</b> / {goal} cards reviewed today
              </span>
              <span>{fresh.length} new</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-panel-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Cards reviewed today">
              <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${goal ? pct : 0}%` }} />
            </div>
          </div>
          {nextNote && (
            <div className="mt-3 rounded-lg bg-panel-2/60 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Up next</p>
              <p className="mt-0.5 truncate text-sm font-medium">{displayTitle(nextNote)}</p>
              <p className="text-xs text-muted">
                {nextCount} card{nextCount === 1 ? "" : "s"} · about {Math.max(1, Math.round(nextCount * 0.4))} min
              </p>
              <button className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline" onClick={() => onStudyNote(nextNote.id)}>
                Study this note <NIcon d={NI.arrow} className="size-3.5" />
              </button>
            </div>
          )}
          <div className="mt-3 max-sm:hidden">
            <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
              <NIcon d={NI.calendar} className="size-3.5" /> Next 14 days
            </p>
            <div className="flex h-12 items-end gap-[3px]" aria-label={`Cards due over the next 14 days: ${counts.join(", ")}`} role="img">
              {counts.map((n, i) => (
                <div key={days[i]} className="flex h-full flex-1 flex-col justify-end" title={`${new Date(days[i] + "T00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}: ${n} due`}>
                  <div className={`w-full rounded-sm ${i === 0 ? "bg-accent" : "bg-accent/35"}`} style={{ height: n ? `${Math.max(12, (n / max) * 100)}%` : "2px" }} />
                </div>
              ))}
            </div>
            <div className="mt-0.5 flex justify-between text-[10px] text-muted">
              <span>Today</span>
              <span>{new Date(days[13] + "T00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
            </div>
          </div>
          <button className="btn btn-primary mt-3 w-full justify-center" onClick={onStudy} disabled={!due.length && !fresh.length}>
            {due.length ? `Study ${due.length} due card${due.length === 1 ? "" : "s"}` : fresh.length ? "Learn new cards" : "Nothing due"}
          </button>
        </>
      )}
    </section>
  );
}

/** How sure you are of what you've written, per track. */
export function TrackProgress({ notes, onPick }: { notes: NoteView[]; onPick: (track: "main" | "java", status?: "confident" | "learning" | "revise") => void }) {
  const c = useContent();
  const rows = c.tracks.map((t) => {
    const l = notes.filter((n) => n.refs.some((r) => r.startsWith(t + ":")));
    const k = (s: string) => l.filter((n) => n.status === s).length;
    return { t, total: l.length, confident: k("confident"), learning: k("learning"), revise: k("revise") };
  });
  if (!rows.some((r) => r.total)) return null;
  return (
    <section className="rounded-xl border border-line bg-panel p-4" aria-labelledby="nb-tracks">
      <h2 id="nb-tracks" className="text-sm font-semibold">
        Notes by track
      </h2>
      <div className="mt-2 space-y-3">
        {rows.map((r) => (
          <div key={r.t}>
            <button className="flex w-full items-baseline justify-between text-left text-sm hover:text-accent" onClick={() => onPick(r.t)}>
              <span className="font-medium">{r.t === "main" ? "Main track" : "Java + DSA"}</span>
              <span className="text-xs text-muted">
                {r.total} note{r.total === 1 ? "" : "s"}
              </span>
            </button>
            <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-panel-2">
              {(["confident", "learning", "revise"] as const).map((s) =>
                r[s] ? (
                  <button
                    key={s}
                    className={s === "confident" ? "bg-ok" : s === "learning" ? "bg-accent" : "bg-warn"}
                    style={{ width: `${(r[s] / r.total) * 100}%` }}
                    title={`${r[s]} ${s === "revise" ? "need revision" : s}`}
                    aria-label={`${r[s]} ${s === "revise" ? "need revision" : s}`}
                    onClick={() => onPick(r.t, s)}
                  />
                ) : null,
              )}
            </div>
          </div>
        ))}
        <p className="flex flex-wrap gap-x-3 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-ok" /> Confident
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-accent" /> Learning
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-warn" /> Needs revision
          </span>
        </p>
      </div>
    </section>
  );
}
