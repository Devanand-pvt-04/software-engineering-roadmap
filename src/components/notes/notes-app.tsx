"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { APP_SLUG } from "@/lib/brand";
import { useContent } from "@/lib/content";
import { dayKey } from "@/lib/schedule";
import { useHydrated, useStore, useToday } from "@/lib/store";
import { extractCards } from "@/lib/notes/cards";
import { linkView, noteLinks, type LinkView } from "@/lib/notes/links";
import { bodyAfterTitle, displayTitle, snippet, type NoteView } from "@/lib/notes/model";
import { createNote, purgeNote, restoreNote, trashNote, useNotes } from "@/lib/notes/use-notes";
import { JournalPanel } from "../journal-view";
import { NI, NIcon } from "./icons";
import { LinkChip } from "./link-chip";

// The editor and the flashcard player are the heavy parts; the list loads without them.
const Loading = () => <div className="h-[60vh] animate-pulse rounded-xl bg-panel-2/60" aria-busy="true" />;
const NotePage = dynamic(() => import("./note-page").then((m) => m.NotePage), { ssr: false, loading: Loading });
const Flashcards = dynamic(() => import("./flashcards").then((m) => m.Flashcards), { ssr: false, loading: Loading });

type Route = { kind: "list"; item?: string } | { kind: "note"; id: string } | { kind: "study"; noteId?: string };
type TrackFilter = "" | "main" | "java" | "none";
type Undo = { text: string; undo?: () => void };

function parseHash(): Route {
  const h = decodeURIComponent(window.location.hash.slice(1));
  if (h.startsWith("note=")) return { kind: "note", id: h.slice(5) };
  if (h.startsWith("study")) return { kind: "study", noteId: h.startsWith("study=note:") ? h.slice(11) : undefined };
  if (h.startsWith("item=")) return { kind: "list", item: h.slice(5) };
  return { kind: "list" };
}
function go(hash: string) {
  if (window.location.hash.slice(1) === hash) return;
  if (hash) window.location.hash = hash;
  else history.pushState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

function matches(n: NoteView, links: LinkView[], terms: string[]) {
  if (!terms.length) return true;
  const hay = `${displayTitle(n)}\n${n.body}\n${n.allTags.join(" ")}\n${links.map((l) => `${l.week} ${l.label}`).join("\n")}`.toLowerCase();
  return terms.every((t) => hay.includes(t));
}

export function NotesApp() {
  const c = useContent();
  const s = useStore();
  const hydrated = useHydrated();
  const notes = useNotes();
  const now = useToday();
  const today = now ? dayKey(now) : "";
  const [route, setRoute] = useState<Route>({ kind: "list" });
  const [trash, setTrash] = useState(false);
  const [q, setQ] = useState("");
  const [track, setTrack] = useState<TrackFilter>("");
  const [undo, setUndo] = useState<Undo | null>(null);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const on = () => {
      setRoute(parseHash());
      window.scrollTo(0, 0);
    };
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(t);
  }, [undo]);

  // "/" jumps to search while the list is showing.
  useEffect(() => {
    if (route.kind !== "list") return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== "/" || el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) return;
      e.preventDefault();
      search.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [route.kind]);

  const open = useCallback((id: string) => go(`note=${encodeURIComponent(id)}`), []);
  const live = useMemo(() => notes.filter((n) => !n.deleted), [notes]);
  const trashed = useMemo(() => notes.filter((n) => n.deleted), [notes]);
  const item = route.kind === "list" && route.item ? linkView(c, route.item) : null;

  const list = useMemo(() => {
    const terms = q.toLowerCase().replace(/(^|\s)#/g, "$1").split(/\s+/).filter(Boolean);
    return (trash ? trashed : live)
      .map((n) => ({ n, links: noteLinks(c, n) }))
      .filter(({ n, links }) => {
        if (item && !n.refs.includes(item.ref)) return false;
        if (track === "none" ? links.length > 0 : track && !links.some((l) => l.track === track)) return false;
        return matches(n, links, terms);
      });
  }, [c, live, trashed, trash, q, track, item]);

  const cardCount = useMemo(() => live.reduce((a, n) => a + extractCards(n.body).length, 0), [live]);

  if (!hydrated) return <Loading />;

  if (route.kind === "note")
    return (
      <NotePage
        key={route.id}
        id={route.id}
        notes={notes}
        onBack={() => go("")}
        onOpen={open}
        onStudy={(n) => go(`study=note:${n.id}`)}
        onTrashed={(n) => setUndo({ text: `“${displayTitle(n)}” moved to trash`, undo: () => restoreNote(c, n.id) })}
      />
    );
  if (route.kind === "study") {
    const one = route.noteId ? live.find((n) => n.id === route.noteId) : undefined;
    return <Flashcards notes={one ? [one] : live} title={one ? displayTitle(one) : "All notes"} onClose={() => go("")} onOpenNote={open} />;
  }

  const newNote = () => open(createNote(item ? { refs: [item.ref] } : {}));
  const filtered = !!(q || track || item);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Notes</h1>
        <button className="btn btn-primary" onClick={newNote}>
          <NIcon d={NI.plus} /> New note
        </button>
      </header>

      <div className="flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search notes</span>
          <NIcon d={NI.search} className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input ref={search} type="search" className="input pl-9" placeholder="Search notes" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {c.tracks.length > 1 && (
          <select className="input w-auto" value={track} onChange={(e) => setTrack(e.target.value as TrackFilter)} aria-label="Filter by track">
            <option value="">All tracks</option>
            <option value="main">Main</option>
            <option value="java">Java + DSA</option>
            <option value="none">Not linked</option>
          </select>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <div className="flex rounded-lg border border-line p-0.5" role="tablist" aria-label="Notes or trash">
          {[
            { on: !trash, label: "Notes", n: live.length, pick: () => setTrash(false) },
            { on: trash, label: "Trash", n: trashed.length, pick: () => setTrash(true) },
          ].map((t) => (
            <button key={t.label} role="tab" aria-selected={t.on} onClick={t.pick} className={`rounded-md px-3 py-1 ${t.on ? "bg-panel-2 font-medium text-fg" : "text-muted hover:text-fg"}`}>
              {t.label} <span className="tabular-nums opacity-60">{t.n}</span>
            </button>
          ))}
        </div>
        {item && (
          <button className="chip py-1.5" onClick={() => go("")} aria-label="Show all notes">
            {item.week}: {item.label.length > 40 ? item.label.slice(0, 40) + "…" : item.label}
            <NIcon d={NI.x} className="size-3" />
          </button>
        )}
        <span className="ml-auto flex gap-1.5">
          {trash && trashed.length > 0 && (
            <button className="chip py-1.5 text-danger" onClick={() => confirm(`Delete ${trashed.length} note${trashed.length === 1 ? "" : "s"} for good? This can't be undone.`) && trashed.forEach((n) => purgeNote(n.id))}>
              Empty trash
            </button>
          )}
          {!trash && cardCount > 0 && (
            <button className="chip py-1.5" onClick={() => go("study")}>
              <NIcon d={NI.cards} className="size-3.5" /> Flashcards <span className="tabular-nums opacity-60">{cardCount}</span>
            </button>
          )}
        </span>
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
          {trash ? "The trash is empty." : filtered ? "No notes match." : "No notes yet. Write one with New note, or from any week's page."}
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-panel">
          {list.map(({ n, links }) => (
            <li key={n.id}>
              <NoteRow
                n={n}
                links={links}
                today={today}
                onOpen={() => open(n.id)}
                onTrash={() => (trashNote(c, n.id), setUndo({ text: `“${displayTitle(n)}” moved to trash`, undo: () => restoreNote(c, n.id) }))}
                onRestore={() => restoreNote(c, n.id)}
                onPurge={() => confirm(`Delete “${displayTitle(n)}” for good? This can't be undone.`) && purgeNote(n.id)}
              />
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3 pt-4">
        <ImportBackup today={today} entries={s} onDone={(text) => setUndo({ text })} />
        <JournalPanel />
      </div>

      {undo && (
        <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-[60] flex justify-center px-4 lg:bottom-6" role="status">
          <div className="flex w-full max-w-md items-center gap-3 rounded-xl bg-fg px-4 py-3 text-sm text-bg shadow-2xl">
            <span className="min-w-0 flex-1">{undo.text}</span>
            {undo.undo && (
              <button className="font-semibold text-accent-soft hover:underline" onClick={() => (undo.undo!(), setUndo(null))}>
                Undo
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function edited(t: number, today: string) {
  const d = new Date(t);
  const day = dayKey(d);
  if (day === today) return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: day.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric" });
}

function NoteRow({ n, links, today, onOpen, onTrash, onRestore, onPurge }: { n: NoteView; links: LinkView[]; today: string; onOpen: () => void; onTrash: () => void; onRestore: () => void; onPurge: () => void }) {
  const text = snippet(bodyAfterTitle(n), 160);
  return (
    <div className="group flex items-start gap-3 px-4 py-3 hover:bg-panel-2/50">
      <button className="min-w-0 flex-1 text-left" onClick={onOpen}>
        <span className="flex items-baseline gap-3">
          <span className="min-w-0 flex-1 truncate font-medium">{displayTitle(n)}</span>
          <span className="shrink-0 text-xs text-muted">{edited(n.updated, today)}</span>
        </span>
        {text && <span className="mt-0.5 line-clamp-1 text-sm text-muted">{text}</span>}
        {(links.length > 0 || n.allTags.length > 0) && (
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {links.slice(0, 3).map((l) => (
              <LinkChip key={l.ref} l={l} />
            ))}
            {links.length > 3 && <span className="text-xs text-muted">+{links.length - 3} more</span>}
            {n.allTags.slice(0, 4).map((t) => (
              <span key={t} className="text-xs text-muted">
                #{t}
              </span>
            ))}
          </span>
        )}
      </button>
      {n.deleted ? (
        <span className="flex shrink-0 gap-1.5">
          <button className="chip py-1.5" onClick={onRestore}>
            Restore
          </button>
          <button className="chip py-1.5 text-danger" onClick={onPurge}>
            Delete
          </button>
        </span>
      ) : (
        <button className="grid size-8 shrink-0 place-items-center rounded-md text-muted hover:bg-panel-2 hover:text-danger sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100" onClick={onTrash} aria-label={`Move “${displayTitle(n)}” to trash`} title="Move to trash">
          <NIcon d={NI.trash} />
        </button>
      )}
    </div>
  );
}

function ImportBackup({ today, entries, onDone }: { today: string; entries: ReturnType<typeof useStore>; onDone: (text: string) => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  return (
    <details className="group card">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-sm font-medium text-muted hover:text-fg [&::-webkit-details-marker]:hidden">
        Import and backup
        <span className="transition-transform group-open:rotate-90" aria-hidden>
          ›
        </span>
      </summary>
      <div className="space-y-3 px-5 pb-5 text-sm">
        <p className="text-muted">Bring in Markdown files (.md, .txt), a zipped folder (.zip, images included), or a backup made here. A backup holds every note, sketch, image and flashcard schedule.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={() => file.current?.click()}>
            Import files
          </button>
          <button
            className="btn"
            onClick={async () => {
              const { download, exportBackup } = await import("@/lib/notes/export");
              download(`${APP_SLUG}-notes-backup-${today}.json`, await exportBackup(entries), "application/json");
              onDone("Backup downloaded");
            }}
          >
            Download backup (.json)
          </button>
        </div>
        {msg && <p>{msg}</p>}
        <input
          ref={file}
          type="file"
          hidden
          multiple
          accept=".md,.markdown,.txt,.json,.zip,text/markdown,text/plain,application/json,application/zip"
          onChange={async (e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            try {
              const { importFiles } = await import("@/lib/notes/import");
              const { made, restored } = await importFiles(files);
              const text = [made && `${made} note${made === 1 ? "" : "s"} imported`, restored && `${restored} note${restored === 1 ? "" : "s"} restored from backup`].filter(Boolean).join(", ") || "Nothing to import in those files.";
              setMsg(text);
              onDone(text);
            } catch (err) {
              setMsg(`Import failed: ${err instanceof Error ? err.message : String(err)}. Nothing was changed. Pick .md, .txt or .zip files, or a .json backup from this page.`);
            }
          }}
        />
      </div>
    </details>
  );
}
