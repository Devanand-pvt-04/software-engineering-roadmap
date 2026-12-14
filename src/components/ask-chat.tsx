"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ask, STARTERS, type Answer } from "@/lib/ask";
import { finishLine } from "@/lib/ask-schedule";
import { useContent } from "@/lib/content";
import { setEntries, useStore } from "@/lib/store";
import { usePlan } from "@/lib/use-plan";
import { TrackTag } from "./ui";

type Msg = { id: number; who: "me"; text: string } | { id: number; who: "bot"; a: Answer; status?: "applied" | "cancelled" | "undone" };

/** "Ask the plan": a floating chat that answers questions from the plan and reworks the schedule on request. */
export function AskChat() {
  const path = usePathname();
  const c = useContent();
  const s = useStore();
  const live = usePlan();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const nextId = useRef(1);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs, open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // The notebook has its own toolbar in that corner.
  if (path.startsWith("/notes")) return null;

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const a = ask({ c, plan: live?.plan ?? null, today: live?.today ?? null, s, start: live?.start ?? "", startSet: live?.startSet ?? false }, t);
    setMsgs((m) => [...m, { id: nextId.current++, who: "me", text: t }, { id: nextId.current++, who: "bot", a }]);
    setQ("");
  };
  const setStatus = (id: number, status: "applied" | "cancelled" | "undone") => setMsgs((m) => m.map((x) => (x.id === id && x.who === "bot" ? { ...x, status } : x)));
  const closeOnPhone = () => {
    if (window.innerWidth < 1024) setOpen(false);
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] right-3 z-40 flex items-center gap-2 rounded-full bg-accent p-3 text-sm font-semibold text-white shadow-lg hover:brightness-110 sm:right-4 sm:px-4 lg:bottom-6 lg:right-6"
          aria-label="Ask about the plan"
        >
          <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 4h12a1 1 0 011 1v8a1 1 0 01-1 1H9l-4 3v-3H4a1 1 0 01-1-1V5a1 1 0 011-1z" />
          </svg>
          <span className="hidden sm:inline">Ask</span>
        </button>
      )}
      {open && (
        <section
          role="dialog"
          aria-label="Ask about the plan"
          className="card fixed inset-x-2 bottom-[calc(env(safe-area-inset-bottom)+4rem)] top-16 z-[45] flex flex-col overflow-hidden shadow-2xl sm:inset-x-auto sm:right-4 sm:top-auto sm:h-[min(36rem,calc(100vh-6rem))] sm:w-[25rem] lg:bottom-6 lg:right-6"
        >
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <div className="text-sm font-semibold">Ask the plan</div>
              <div className="text-xs text-muted">Topics, weeks, your dates, and schedule changes</div>
            </div>
            <div className="flex items-center gap-1">
              {msgs.length > 0 && (
                <button className="rounded-md px-2 py-1 text-xs text-muted hover:bg-panel-2 hover:text-fg" onClick={() => setMsgs([])}>
                  Clear
                </button>
              )}
              <button className="grid size-8 place-items-center rounded-md text-muted hover:bg-panel-2 hover:text-fg" onClick={() => setOpen(false)} aria-label="Close">
                ✕
              </button>
            </div>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3" aria-live="polite">
            {msgs.length === 0 && (
              <div className="space-y-3 text-sm">
                <p className="text-muted">
                  Ask which week covers a topic, what a week teaches, or when it lands on your schedule. You can also change your schedule in plain words: I&apos;ll show the new finish date before saving anything.
                </p>
                <Suggest list={STARTERS} onPick={send} />
              </div>
            )}
            {msgs.map((m) =>
              m.who === "me" ? (
                <div key={m.id} className="ml-8 rounded-2xl rounded-br-md bg-accent px-3 py-2 text-sm text-white">
                  {m.text}
                </div>
              ) : (
                <BotMsg
                  key={m.id}
                  m={m}
                  onPick={send}
                  onLink={closeOnPhone}
                  onApply={() => {
                    setEntries(m.a.proposal!.entries);
                    setStatus(m.id, "applied");
                  }}
                  onCancel={() => setStatus(m.id, "cancelled")}
                  onUndo={() => {
                    setEntries(m.a.proposal!.undo);
                    setStatus(m.id, "undone");
                  }}
                />
              ),
            )}
            <div ref={end} />
          </div>
          <form
            className="flex gap-2 border-t border-line p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(q);
            }}
          >
            <input ref={input} className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Which week covers Docker?" aria-label="Your question" />
            <button className="btn btn-primary shrink-0" disabled={!q.trim()}>
              Ask
            </button>
          </form>
        </section>
      )}
    </>
  );
}

function Suggest({ list, onPick }: { list: string[]; onPick: (q: string) => void }) {
  if (!list.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map((x) => (
        <button key={x} className="chip hover:!border-accent hover:!text-accent" onClick={() => onPick(x)}>
          {x}
        </button>
      ))}
    </div>
  );
}

function BotMsg({ m, onPick, onLink, onApply, onCancel, onUndo }: { m: Extract<Msg, { who: "bot" }>; onPick: (q: string) => void; onLink: () => void; onApply: () => void; onCancel: () => void; onUndo: () => void }) {
  const { a, status } = m;
  return (
    <div className="mr-4 space-y-2 text-sm">
      <p className="leading-relaxed">{a.text}</p>
      {a.blocks?.map((b, i) => (
        <div key={i} className="rounded-xl border border-line bg-panel-2/60 p-3">
          <div className="flex flex-wrap items-center gap-2">
            {b.track && <TrackTag track={b.track} n={b.n} link={false} />}
            {b.href ? (
              <Link href={b.href} onClick={onLink} className="font-semibold hover:text-accent hover:underline">
                {b.title}
              </Link>
            ) : (
              <span className="font-semibold">{b.title}</span>
            )}
          </div>
          {b.sub && <div className="mt-1 text-xs text-muted">{b.sub}</div>}
          {b.bullets && b.bullets.length > 0 && (
            <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-[13px] leading-snug">
              {b.bullets.map((x, j) => (
                <li key={j}>{x}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
      {a.proposal && (
        <div className="rounded-xl border border-accent/50 bg-accent-soft/40 p-3">
          <ul className="list-disc space-y-0.5 pl-5 text-[13px]">
            {a.proposal.changes.map((x, j) => (
              <li key={j}>{x}</li>
            ))}
          </ul>
          <p className="mt-2 text-[13px] font-medium">{finishLine(a.proposal)}</p>
          {!status && (
            <div className="mt-3 flex gap-2">
              <button className="btn btn-primary py-1.5 text-[13px]" onClick={onApply}>
                Apply
              </button>
              <button className="btn py-1.5 text-[13px]" onClick={onCancel}>
                Cancel
              </button>
            </div>
          )}
          {status === "applied" && (
            <p className="mt-2 flex items-center gap-3 text-[13px] text-ok">
              Saved. Your schedule has been updated.
              <button className="text-muted underline hover:text-fg" onClick={onUndo}>
                Undo
              </button>
            </p>
          )}
          {status === "cancelled" && <p className="mt-2 text-[13px] text-muted">Cancelled. Nothing changed.</p>}
          {status === "undone" && <p className="mt-2 text-[13px] text-muted">Undone. Your schedule is back as it was.</p>}
        </div>
      )}
      {a.more && (
        <Link href={a.more.href} onClick={onLink} className="inline-block text-[13px] text-accent hover:underline">
          {a.more.label} →
        </Link>
      )}
      {a.suggest && <Suggest list={a.suggest} onPick={onPick} />}
    </div>
  );
}
