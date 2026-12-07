"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useContent } from "@/lib/content";
import { getState, lastWriteStored, useStore, useSync } from "@/lib/store";
import { history, saveImage, snapshot, type Snapshot } from "@/lib/notes/assets";
import { extractCards } from "@/lib/notes/cards";
import { noteLinks } from "@/lib/notes/links";
import { displayTitle, findByTitle, getNote, newId, wordCount, type NoteView } from "@/lib/notes/model";
import { toggleTask } from "@/lib/notes/render";
import { FORMAT, isMac, keyLabel, withKey, type FormatId } from "@/lib/notes/shortcuts";
import { blankSketch, type Sketch } from "@/lib/notes/sketch";
import { SNIPPETS } from "@/lib/notes/snippets";
import { createNote, getSketch, purgeNote, restoreNote, saveSketch, trashNote, updateNote } from "@/lib/notes/use-notes";
import type { EditorApi } from "./editor";
import { ExportMenu } from "./export-menu";
import { NI, NIcon } from "./icons";
import { LinkChip } from "./link-chip";
import { LinkPicker } from "./link-picker";
import { NotePreview } from "./preview";
import { SketchPad } from "./sketch-pad";

// CodeMirror loads only when writing, so reading a note stays light.
const NoteEditor = dynamic(() => import("./editor").then((m) => m.NoteEditor), { ssr: false, loading: () => <div className="h-[60vh]" aria-busy="true" /> });

type Mode = "write" | "read";
const MODE_KEY = "ztd:nb-mode";
const noSub = () => () => {};

function Ico({ d, className = "size-[18px]" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export function NotePage({
  id,
  notes,
  onBack,
  onOpen,
  onStudy,
  onTrashed,
}: {
  id: string;
  notes: NoteView[];
  onBack: () => void;
  onOpen: (id: string) => void;
  onStudy: (n: NoteView) => void;
  onTrashed?: (n: NoteView) => void;
}) {
  const c = useContent();
  const s = useStore();
  const stored = useMemo(() => getNote(s, c, id), [s, c, id]);

  // Local draft of the text, saved after a short pause, so typing never waits on the store.
  const [title, setTitle] = useState(stored?.title ?? "");
  const [body, setBody] = useState(stored?.body ?? "");
  const pending = useRef<{ title?: string; body?: string }>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [save, setSave] = useState<"saved" | "saving" | "error">("saved");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const saved = save !== "saving";

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const p = pending.current;
    if (p.title === undefined && p.body === undefined) return;
    pending.current = {};
    try {
      updateNote(c, id, p);
      const n = getNote(getState(), c, id);
      if (n) void snapshot(id, n.title, n.body);
      // The note is in memory either way; this says whether it also reached the browser's storage.
      setSave(lastWriteStored() ? "saved" : "error");
      setSavedAt(Date.now());
    } catch {
      setSave("error");
    }
  }, [c, id]);

  const queue = (p: { title?: string; body?: string }) => {
    pending.current = { ...pending.current, ...p };
    setSave("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 600);
  };

  // Changes from elsewhere (sync, restore) when nothing is waiting to be saved.
  useEffect(() => {
    if (!stored) return;
    if (pending.current.body === undefined && stored.body !== body) setBody(stored.body);
    if (pending.current.title === undefined && stored.title !== title) setTitle(stored.title);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stored?.body, stored?.title]);

  useEffect(() => {
    const onHide = () => document.visibilityState === "hidden" && flush();
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        flush();
      }
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("keydown", onKey);
      flush();
    };
  }, [flush]);

  // Closing the tab mid-save asks first; going back in the app saves on the way out.
  useEffect(() => {
    if (saved) return;
    const warn = (e: BeforeUnloadEvent) => {
      flush();
      if (!lastWriteStored()) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saved, flush]);

  // Write or Read, remembered per device. A new, empty note always opens ready to type.
  const [mode, setModeState] = useState<Mode | null>(null);
  useEffect(() => {
    let m: Mode = "write";
    try {
      if (localStorage.getItem(MODE_KEY) === "read" && stored?.body.trim()) m = "read";
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setModeState(m);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const setMode = (m: Mode) => {
    flush();
    setModeState(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {}
  };

  const api = useRef<EditorApi | null>(null);
  // Shortcut labels follow the platform (⌘ on Mac); the server renders the Ctrl version.
  const mac = useSyncExternalStore(noSub, isMac, () => false);
  const insertItems = useMemo(
    () => [
      ...(["h1", "h3", "highlight", "quote", "wiki", "underline", "strike"] as FormatId[]).map((fid) => ({ label: FORMAT[fid].label, hint: keyLabel(FORMAT[fid].key, mac), format: fid })),
      ...SNIPPETS.filter((x) => !["todo", "h2", "code"].includes(x.id)).map((x) => ({ label: x.label, hint: x.hint, run: () => api.current?.insert(x.text, true) })),
    ],
    [mac],
  );
  const [sketch, setSketch] = useState<{ id: string; data: Sketch | null; isNew: boolean } | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [picking, setPicking] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const titles = useCallback(() => notes.filter((n) => !n.deleted && n.id !== id).map(displayTitle), [notes, id]);
  const allTags = useCallback(() => [...new Set(notes.flatMap((n) => n.allTags))].sort(), [notes]);
  const onFiles = useCallback(async (files: File[]) => {
    const out: string[] = [];
    for (const f of files) {
      const aid = await saveImage(f);
      out.push(`![${f.name.replace(/\.[^.]+$/, "").replace(/[[\]]/g, "") || "image"}](asset:${aid})`);
    }
    return out.join("\n\n");
  }, []);

  if (!stored)
    return (
      <div className="card p-6 text-center">
        <p>This note doesn&apos;t exist any more.</p>
        <button className="btn mt-3" onClick={onBack}>
          Back to notes
        </button>
      </div>
    );

  const n: NoteView = { ...stored, title, body };
  const links = noteLinks(c, n);
  const cards = extractCards(body).length;
  const words = wordCount(body);
  const set = (patch: Parameters<typeof updateNote>[2]) => {
    flush();
    updateNote(c, id, patch);
  };
  const toggleLink = (ref: string) => {
    const cur = getNote(getState(), c, id)?.refs ?? [];
    set({ refs: cur.includes(ref) ? cur.filter((r) => r !== ref) : [...cur, ref] });
  };
  const openByTitle = (t: string) => {
    const hit = findByTitle(notes, t);
    if (hit) onOpen(hit.id);
    else if (confirm(`Create a note called “${t}”?`)) onOpen(createNote({ title: t }));
  };
  const ed = () => api.current;
  const k = (f: FormatId) => withKey(f, mac);

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {/* top bar */}
      <div className="flex items-center gap-2">
        <button className="btn px-2.5" onClick={() => (flush(), onBack())}>
          <Ico d="M12 4l-6 6 6 6" className="size-4" /> Notes
        </button>
        <SaveState state={save} at={savedAt} />
        <div className="ml-auto flex items-center gap-1.5">
          <div className="flex rounded-lg border border-line p-0.5 text-xs" role="radiogroup" aria-label="View">
            {(["write", "read"] as Mode[]).map((m) => (
              <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`rounded-md px-2.5 py-1 ${mode === m ? "bg-panel-2 font-semibold text-fg" : "text-muted hover:text-fg"}`}>
                {m === "write" ? "Write" : "Read"}
              </button>
            ))}
          </div>
          <ExportMenu notes={[n]} className="chip py-1.5" />
          <MoreMenu
            items={[
              ...(cards ? [{ label: `Study ${cards} flashcard${cards === 1 ? "" : "s"}`, run: () => (flush(), onStudy(n)) }] : []),
              { label: "Version history", run: () => (flush(), setShowHistory(true)) },
              { label: "Duplicate", run: () => (flush(), onOpen(createNote({ title: `${displayTitle(n)} (copy)`, body: n.body, tags: n.tags, refs: n.refs }))) },
              n.deleted
                ? { label: "Restore from trash", run: () => restoreNote(c, id) }
                : { label: "Move to trash", run: () => (flush(), trashNote(c, id), onBack(), onTrashed?.(n)), danger: true },
              ...(n.deleted ? [{ label: "Delete forever", run: () => confirm("Delete this note for good? This can't be undone.") && (purgeNote(id), onBack()), danger: true }] : []),
            ]}
          />
        </div>
      </div>

      {n.deleted && (
        <div className="rounded-lg border border-warn bg-warn-soft px-3 py-2 text-sm">
          This note is in the trash.{" "}
          <button className="font-semibold underline" onClick={() => restoreNote(c, id)}>
            Restore it
          </button>
        </div>
      )}

      <input
        className="w-full bg-transparent text-2xl font-bold tracking-tight outline-none placeholder:text-muted/60 sm:text-3xl"
        value={title}
        placeholder={displayTitle({ title: "", body })}
        onChange={(e) => {
          setTitle(e.target.value);
          queue({ title: e.target.value });
        }}
        aria-label="Title"
      />

      {/* links to the plan: optional, any number, either track */}
      <div className="flex flex-wrap items-center gap-1.5">
        {links.map((l) => (
          <span key={l.ref} className="inline-flex max-w-full items-center">
            <Link href={l.href} className="min-w-0 hover:opacity-80">
              <LinkChip l={l} max={48} />
            </Link>
            <button className="ml-0.5 grid size-6 shrink-0 place-items-center rounded text-muted hover:text-danger" aria-label={`Remove link to ${l.label}`} onClick={() => toggleLink(l.ref)}>
              <NIcon d={NI.x} className="size-3" />
            </button>
          </span>
        ))}
        <button className="rounded-md border border-dashed border-line px-2 py-0.5 text-xs text-muted hover:border-accent hover:text-accent" onClick={() => setPicking(true)}>
          {links.length ? "+ Link more" : "+ Link to the plan"}
        </button>
        {n.allTags.map((t) => (
          <span key={t} className="text-xs text-muted">
            #{t}
          </span>
        ))}
      </div>

      {/* toolbar */}
      {mode === "write" && (
        <div className="sticky top-[49px] z-10 flex items-center gap-0.5 rounded-xl border border-line bg-panel p-1 lg:top-0">
          <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]">
            <Tool label={k("h2")} d="M5 4v12M15 4v12M5 10h10" onClick={() => ed()?.format("h2")} />
            <Tool label={k("bold")} d="M6 4h5a3 3 0 010 6H6zM6 10h6a3 3 0 010 6H6z" onClick={() => ed()?.format("bold")} />
            <Tool label={k("italic")} d="M12 4H8M12 16H8M11 4l-2 12" onClick={() => ed()?.format("italic")} />
            <Tool label={k("code")} d="M7 6l-4 4 4 4M13 6l4 4-4 4" onClick={() => ed()?.format("code")} />
            <Tool label={k("link")} d="M8 12l4-4M7 9l-2 2a3 3 0 004 4l2-2M13 11l2-2a3 3 0 00-4-4L9 7" onClick={() => ed()?.format("link")} />
            <span className="mx-0.5 h-5 w-px shrink-0 bg-line" />
            <Tool label={k("bullet")} d="M8 5h9M8 10h9M8 15h9M4 5h.01M4 10h.01M4 15h.01" onClick={() => ed()?.format("bullet")} />
            <Tool label={k("task")} d="M3 5l1.5 1.5L7 4M3 13l1.5 1.5L7 12M10 5h7M10 13h7" onClick={() => ed()?.format("task")} />
            <Tool label={k("codeblock")} d="M3 4h14v12H3zM6 8l2 2-2 2M10 12h4" onClick={() => ed()?.format("codeblock")} />
            <Tool label="Image (or paste / drop one)" d="M3 4h14v12H3zM3 13l4-4 3 3 2-2 5 5M13 8h.01" onClick={() => fileInput.current?.click()} />
            <Tool label="Sketch (draw by hand)" d="M3 17c3-1 4-6 7-6s2 4 5 4M14 3l3 3-7 7H7v-3z" onClick={() => setSketch({ id: newId(), data: null, isNew: true })} />
          </div>
          <InsertMenu api={api} items={insertItems} />
        </div>
      )}
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) ed()?.insert((await onFiles(files)) + "\n|", true);
        }}
      />

      {mode === "write" && (
        <div className="card min-h-[60vh] overflow-hidden">
          <NoteEditor
            key={id}
            value={body}
            onChange={(v) => {
              setBody(v);
              queue({ body: v });
            }}
            apiRef={api}
            titles={titles}
            tags={allTags}
            onFiles={onFiles}
            autoFocus={!body}
          />
        </div>
      )}
      {mode === "read" && (
        <div className="card min-h-[60vh] p-5 sm:p-7">
          {body.trim() ? (
            <NotePreview
              body={body}
              live
              onOpenNote={openByTitle}
              onEditSketch={(sid) => setSketch({ id: sid, data: getSketch(sid), isNew: false })}
              onToggleTask={(i) => {
                const nb = toggleTask(body, i);
                setBody(nb);
                queue({ body: nb });
              }}
            />
          ) : (
            <p className="text-sm text-muted">Nothing written yet.</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span>
          {words} word{words === 1 ? "" : "s"}
        </span>
        <span>Edited {new Date(n.updated).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</span>
        <Link href="/notes/guide" className="ml-auto hover:text-accent">
          Formatting guide
        </Link>
      </div>

      {picking && <LinkPicker refs={n.refs} onToggle={toggleLink} onClose={() => setPicking(false)} />}
      {sketch && (
        <SketchPad
          initial={sketch.data ?? blankSketch()}
          onClose={() => setSketch(null)}
          onSave={(data) => {
            saveSketch(sketch.id, data);
            if (sketch.isNew) {
              const md = `![sketch](sketch:${sketch.id})`;
              if (api.current && mode === "write") api.current.insert(md + "\n|", true);
              else {
                const nb = (body.trimEnd() ? body.trimEnd() + "\n\n" : "") + md + "\n";
                setBody(nb);
                queue({ body: nb });
              }
            }
            setSketch(null);
          }}
        />
      )}
      {showHistory && (
        <HistoryDialog
          noteId={id}
          onClose={() => setShowHistory(false)}
          onRestore={(snap) => {
            void snapshot(id, n.title, n.body, true);
            setTitle(snap.title);
            setBody(snap.body);
            updateNote(c, id, { title: snap.title, body: snap.body });
            setShowHistory(false);
          }}
        />
      )}
    </div>
  );
}

/** Saving, saved (and synced, when signed in), or a clear error with what to do about it. */
function SaveState({ state, at }: { state: "saved" | "saving" | "error"; at: number | null }) {
  const { status, user } = useSync();
  if (state === "error")
    return (
      <span className="flex items-center gap-1.5 rounded-md bg-warn-soft px-2 py-1 text-xs font-medium text-warn" role="alert">
        <NIcon d={NI.alert} className="size-3.5" />
        Not saved in this browser (storage full?). Download a backup from Notes.
      </span>
    );
  const sync = user ? ({ syncing: " · syncing", synced: " · synced", error: " · sync failed, will retry", local: "" } as const)[status] : "";
  return (
    <span className="flex items-center gap-1.5 text-xs text-muted" aria-live="polite">
      {state === "saving" ? (
        <>
          <span className="size-1.5 animate-pulse rounded-full bg-warn" aria-hidden /> Saving…
        </>
      ) : (
        <>
          <NIcon d={NI.check} className="size-3.5 text-ok" />
          Saved{at ? ` ${new Date(at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}` : ""}
          {sync}
        </>
      )}
    </span>
  );
}

function Tool({ label, d, onClick, extra = "" }: { label: string; d: string; onClick: () => void; extra?: string }) {
  return (
    <button type="button" title={label} aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={onClick} className={`grid size-8 shrink-0 place-items-center rounded-md text-muted hover:bg-panel-2 hover:text-fg ${extra}`}>
      <Ico d={d} />
    </button>
  );
}

export interface InsertItem {
  label: string;
  hint: string;
  run?: () => void;
  /** A formatting action, applied through the editor. */
  format?: FormatId;
}

/** Sits outside the toolbar's scrolling strip so the menu isn't clipped. */
function InsertMenu({ items, api }: { items: InsertItem[]; api: React.RefObject<EditorApi | null> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative shrink-0">
      <button type="button" className={`flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium hover:bg-panel-2 hover:text-fg ${open ? "bg-panel-2 text-fg" : "text-muted"}`} onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu">
        <Ico d="M10 4v12M4 10h12" className="size-4" /> Insert
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-40 mt-2 max-h-[60vh] w-64 max-w-[calc(100vw-2rem)] overflow-auto rounded-xl border border-line bg-panel p-1 shadow-xl">
          {items.map((s) => (
            <button
              key={s.label}
              role="menuitem"
              className="flex w-full items-baseline justify-between gap-3 rounded-lg px-3 py-1.5 text-left text-sm hover:bg-panel-2"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setOpen(false);
                if (s.format) api.current?.format(s.format);
                else s.run?.();
              }}
            >
              {s.label}
              <span className="shrink-0 text-xs text-muted">{s.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MoreMenu({ items }: { items: { label: string; run: () => void; danger?: boolean }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button className="chip py-1.5" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="More actions">
        •••
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-1 w-52 rounded-xl border border-line bg-panel p-1 shadow-xl" role="menu">
          {items.map((i) => (
            <button key={i.label} role="menuitem" className={`block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-panel-2 ${i.danger ? "text-danger" : ""}`} onClick={() => (setOpen(false), i.run())}>
              {i.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function HistoryDialog({ noteId, onClose, onRestore }: { noteId: string; onClose: () => void; onRestore: (s: Snapshot) => void }) {
  const [list, setList] = useState<Snapshot[] | null>(null);
  const [pick, setPick] = useState<Snapshot | null>(null);
  useEffect(() => {
    history(noteId).then((l) => {
      setList(l);
      setPick(l[0] ?? null);
    });
  }, [noteId]);
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-3" role="dialog" aria-modal="true" aria-label="Version history" onClick={onClose}>
      <div className="card flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="font-semibold">Version history</h2>
          <button className="text-muted hover:text-fg" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {list === null ? (
          <p className="p-4 text-sm text-muted">Loading…</p>
        ) : list.length === 0 ? (
          <p className="p-4 text-sm text-muted">No earlier versions on this device yet. A version is kept every few minutes while you write.</p>
        ) : (
          <div className="grid min-h-0 flex-1 sm:grid-cols-[14rem_1fr]">
            <ul className="max-h-40 overflow-auto border-b border-line p-1 sm:max-h-none sm:border-b-0 sm:border-r">
              {list.map((x) => (
                <li key={x.t}>
                  <button className={`w-full rounded-lg px-3 py-2 text-left text-sm ${pick?.t === x.t ? "bg-accent-soft text-accent" : "hover:bg-panel-2"}`} onClick={() => setPick(x)}>
                    {new Date(x.t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                    <span className="block text-xs text-muted">{wordCount(x.body)} words</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="min-h-0 overflow-auto p-4">
              {pick && (
                <>
                  <button className="btn btn-primary mb-3" onClick={() => onRestore(pick)}>
                    Restore this version
                  </button>
                  <h3 className="mb-2 text-lg font-bold">{pick.title || "Untitled"}</h3>
                  <NotePreview body={pick.body} />
                </>
              )}
            </div>
          </div>
        )}
        <p className="border-t border-line px-4 py-2 text-xs text-muted">Versions are kept in this browser (the last 50 per note). Restoring keeps the current text as a version too.</p>
      </div>
    </div>
  );
}
