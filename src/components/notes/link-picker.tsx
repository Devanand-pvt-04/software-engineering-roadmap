"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Track } from "@/lib/roadmap";
import { useContent } from "@/lib/content";
import { planItems, trackShort, type PlanItem } from "@/lib/notes/links";
import { NI, NIcon } from "./icons";

const MAX_RESULTS = 80;

/**
 * Pick any number of plan items to link a note to, from any week of either track. Ticking toggles a
 * link straight away; nothing is required.
 */
export function LinkPicker({ refs, onToggle, onClose }: { refs: string[]; onToggle: (ref: string) => void; onClose: () => void }) {
  const c = useContent();
  const items = planItems(c);
  const [q, setQ] = useState("");
  const [track, setTrack] = useState<Track | "">("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  // Searching lists matching items; otherwise it's one week at a time.
  const weeks = useMemo(() => {
    const m = new Map<string, PlanItem[]>();
    for (const it of items) if (!track || it.track === track) m.set(`${it.track}:${it.weekId}`, [...(m.get(`${it.track}:${it.weekId}`) ?? []), it]);
    return [...m.values()];
  }, [items, track]);
  const terms = useMemo(() => q.toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const hits = useMemo(
    () => (terms.length ? items.filter((it) => (!track || it.track === track) && terms.every((t) => `${trackShort(it.track)} w${it.n} ${it.weekTitle} ${it.session} ${it.text}`.toLowerCase().includes(t))).slice(0, MAX_RESULTS) : []),
    [items, track, terms],
  );
  const linked = new Set(refs);

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-3" role="dialog" aria-modal="true" aria-label="Link to the plan" onClick={onClose}>
      <div className="card flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="space-y-2 border-b border-line p-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Link to the plan</h2>
            <button className="btn btn-primary py-1.5" onClick={onClose}>
              Done
            </button>
          </div>
          <p className="text-xs text-muted">Optional. Tick any steps from any week, on either track.</p>
          <div className="flex gap-2">
            <input ref={input} type="search" className="input" placeholder="Search steps, e.g. hash map or W12" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the plan" />
            {c.tracks.length > 1 && (
              <select className="input w-auto" value={track} onChange={(e) => setTrack(e.target.value as Track | "")} aria-label="Track">
                <option value="">Both tracks</option>
                {c.tracks.map((t) => (
                  <option key={t} value={t}>
                    {t === "main" ? "Main" : "Java + DSA"}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {terms.length ? (
            hits.length ? (
              <ul>
                {hits.map((it) => (
                  <ItemRow key={it.ref} it={it} on={linked.has(it.ref)} onToggle={onToggle} showWeek />
                ))}
              </ul>
            ) : (
              <p className="p-4 text-center text-sm text-muted">Nothing in the plan matches.</p>
            )
          ) : (
            weeks.map((list) => {
              const w = list[0];
              const count = list.filter((x) => linked.has(x.ref)).length;
              return (
                <details key={`${w.track}:${w.weekId}`} className="group rounded-lg" open={count > 0 || undefined}>
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-panel-2 [&::-webkit-details-marker]:hidden">
                    <span className="text-muted transition-transform group-open:rotate-90" aria-hidden>
                      ›
                    </span>
                    <span className={`shrink-0 text-xs font-semibold ${w.track === "main" ? "text-main" : "text-java"}`}>
                      {trackShort(w.track)} W{w.n}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{w.weekTitle}</span>
                    {count > 0 && <span className="rounded-full bg-accent-soft px-1.5 text-xs font-semibold text-accent">{count}</span>}
                  </summary>
                  <ul className="pb-1 pl-5">
                    {list.map((it) => (
                      <ItemRow key={it.ref} it={it} on={linked.has(it.ref)} onToggle={onToggle} />
                    ))}
                  </ul>
                </details>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function ItemRow({ it, on, onToggle, showWeek }: { it: PlanItem; on: boolean; onToggle: (ref: string) => void; showWeek?: boolean }) {
  return (
    <li>
      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-panel-2">
        <input type="checkbox" className="mt-1 size-4 shrink-0 accent-[var(--accent)]" checked={on} onChange={() => onToggle(it.ref)} />
        <span className="min-w-0">
          <span className={on ? "font-medium" : ""}>{it.text}</span>
          <span className="block text-xs text-muted">
            {showWeek && `${trackShort(it.track)} W${it.n} · `}
            {it.session}
          </span>
        </span>
        {on && <NIcon d={NI.check} className="ml-auto mt-1 size-4 text-accent" />}
      </label>
    </li>
  );
}
